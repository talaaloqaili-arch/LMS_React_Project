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
use Illuminate\Validation\Rules\Password;

class UserController extends Controller
{
    private const LIST_COLUMNS = ['id', 'name', 'email', 'role', 'status', 'created_at'];

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate([
            'search' => ['nullable', 'string', 'max:100'],
            'role' => ['nullable', 'in:student,admin'],
            'status' => ['nullable', 'in:active,blocked'],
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

    // The admin adds the account of a new employee and gives him his first password
    public function store(Request $request): JsonResponse
    {
        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:users,email'],
            'password' => ['required', Password::defaults()],
            'role' => ['sometimes', 'in:student,admin'],
        ]);

        $user = new User(['name' => $data['name'], 'email' => $data['email'], 'password' => $data['password']]);
        $user->role = $data['role'] ?? 'student';
        $user->status = 'active';
        $user->email_verified_at = now();
        $user->save();

        return response()->json($user->only(self::LIST_COLUMNS), 201);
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

                $account->status = 'active';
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
