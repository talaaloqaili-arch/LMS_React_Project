<?php

namespace App\Http\Controllers\Api\Admin;

use App\Http\Controllers\Controller;
use App\Models\User;
use App\Support\PageSize;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class InstructorApprovalController extends Controller
{
    private const APPLICATION_FIELDS = ['id', 'name', 'email', 'headline', 'bio', 'created_at', 'status'];

    public function index(Request $request): JsonResponse
    {
        $filters = $request->validate(['page' => ['sometimes', 'required', 'integer', 'min:1']]);
        $pending = User::query()->where('role', 'instructor')->where('status', 'pending');
        $total = $pending->count();
        $pageSize = PageSize::for($total);
        $lastPage = max(1, (int) ceil($total / $pageSize));
        $page = min((int) ($filters['page'] ?? 1), $lastPage);

        return response()->json([
            'applications' => $pending->latest()->orderByDesc('id')->forPage($page, $pageSize)->get(self::APPLICATION_FIELDS),
            'page' => $page,
            'last_page' => $lastPage,
            'total' => $total,
        ])->header('Cache-Control', 'no-store');
    }

    public function show(User $user): JsonResponse
    {
        $this->ensurePendingInstructor($user);

        return response()->json($user->only(self::APPLICATION_FIELDS))->header('Cache-Control', 'no-store');
    }

    public function decide(Request $request, User $user): JsonResponse
    {
        $data = $request->validate(['decision' => ['required', 'in:approve,reject']]);

        $application = DB::transaction(function () use ($user, $data) {
            $application = User::query()->lockForUpdate()->findOrFail($user->getKey());
            $this->ensurePendingInstructor($application);

            $application->status = $data['decision'] === 'approve' ? 'active' : 'rejected';
            $application->save();

            return $application;
        }, attempts: 3);

        return response()->json($application->only(self::APPLICATION_FIELDS))->header('Cache-Control', 'no-store');
    }

    private function ensurePendingInstructor(User $user): void
    {
        abort_unless($user->role === 'instructor', 404);
        abort_unless($user->status === 'pending', 409, 'This application is no longer pending.');
    }
}
