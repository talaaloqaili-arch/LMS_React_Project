<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Course;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

// The account page. Every user sees and changes only his own account.
class ProfileController extends Controller
{
    public function show(Request $request): JsonResponse
    {
        $user = $request->user();

        return response()->json([
            'user' => $user,
            'stats' => match ($user->role) {
                'student' => $this->studentStats($user),
                'admin' => $this->adminStats(),
            },
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $user = $request->user();
        $user->update($request->validate(['name' => ['required', 'string', 'max:255']]));

        return response()->json(['user' => $user]);
    }

    private function studentStats(User $student): array
    {
        return [
            ['label' => 'My courses', 'value' => $student->enrollments()->count()],
            ['label' => 'Finished courses', 'value' => $student->enrollments()->whereNotNull('completed_at')->count()],
            ['label' => 'Points', 'value' => $student->points],
            ['label' => 'Badges', 'value' => count($student->badges ?? [])],
        ];
    }

    private function adminStats(): array
    {
        return [
            ['label' => 'Employees', 'value' => User::where('role', 'student')->count()],
            ['label' => 'Published courses', 'value' => Course::where('is_published', true)->count()],
            ['label' => 'Drafts', 'value' => Course::where('is_published', false)->count()],
            ['label' => 'Blocked accounts', 'value' => User::where('status', 'blocked')->count()],
        ];
    }
}
