<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\BoardPost;
use App\Models\User;
use App\Support\PageSize;
use Illuminate\Database\Eloquent\Builder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class UserController extends Controller
{
    private const LIST_COLUMNS = ['id', 'name', 'email', 'role', 'status', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'role' => ['nullable', 'in:student,instructor,admin'],
            'status' => ['nullable', 'in:active,pending,rejected,blocked'],
            'page' => ['sometimes', 'required', 'integer', 'min:1'],
        ]);

        $query = User::query()
            ->when($filters['role'] ?? null, fn (Builder $query, string $role) => $query->where('role', $role))
            ->when($filters['status'] ?? null, fn (Builder $query, string $status) => $query->where('status', $status));

        $search = $filters['search'] ?? '';
        if ($search !== '') {
            $pattern = '%'.strtr(mb_strtolower($search), ['!' => '!!', '%' => '!%', '_' => '!_']).'%';
            $query->where(fn (Builder $query) => $query
                ->whereRaw("LOWER(name) LIKE ? ESCAPE '!'", [$pattern])
                ->orWhereRaw("LOWER(email) LIKE ? ESCAPE '!'", [$pattern]));
        }

        $total = $query->count();
        $pageSize = PageSize::for($total);
        $lastPage = max(1, (int) ceil($total / $pageSize));
        $page = min((int) ($filters['page'] ?? 1), $lastPage);

        return response()->json([
            'users' => $query->latest()->orderByDesc('id')->forPage($page, $pageSize)->get(self::LIST_COLUMNS),
            'page' => $page,
            'last_page' => $lastPage,
            'total' => $total,
        ])->header('Cache-Control', 'no-store');
    }

    public function updateStatus(Request $request, User $user): JsonResponse
    {
        $data = $request->validate(['action' => ['required', 'in:block,unblock']]);

        $account = DB::transaction(function () use ($request, $user, $data) {
            $account = $this->lockManagedAccount($request, $user);

            if ($data['action'] === 'block') {
                $account->status = 'blocked';
            } else {
                abort_unless($account->status === 'blocked', 409, 'Only blocked accounts can be unblocked.');

                // Blocking replaces the previous status. An instructor needs approval again.
                $account->status = $account->role === 'instructor' ? 'pending' : 'active';
            }

            $account->save();
            $account->tokens()->delete();

            return $account;
        }, attempts: 3);

        return response()->json($account->only(self::LIST_COLUMNS))->header('Cache-Control', 'no-store');
    }

    public function destroy(Request $request, User $user): JsonResponse
    {
        DB::transaction(function () use ($request, $user) {
            $account = $this->lockManagedAccount($request, $user);

            // Lock enrollment records so a payment update cannot race account deletion.
            $paymentRecords = $account->enrollments()->lockForUpdate()->get(['paid_at', 'stripe_session_id']);
            abort_if(
                $paymentRecords->contains(fn ($enrollment) => $enrollment->paid_at !== null || $enrollment->stripe_session_id !== null)
                || $account->courses()->exists(),
                409,
                'This user has courses or payment records. Block the account instead.'
            );
            $postIds = $account->boardPosts()->lockForUpdate()->pluck('id');
            abort_if(
                BoardPost::whereIn('parent_id', $postIds)->lockForUpdate()->first(['id']) !== null,
                409,
                'This user has discussion posts with replies. Block the account instead.'
            );

            $account->tokens()->delete();
            $account->delete();
        }, attempts: 3);

        return response()->json(['message' => 'User deleted.']);
    }

    private function lockManagedAccount(Request $request, User $target): User
    {
        $account = User::query()->lockForUpdate()->findOrFail($target->getKey());

        abort_if($request->user()->is($account), 403, 'You cannot change or delete your own account.');
        abort_if($account->role === 'admin', 403, 'Administrator accounts are protected.');

        return $account;
    }
}
