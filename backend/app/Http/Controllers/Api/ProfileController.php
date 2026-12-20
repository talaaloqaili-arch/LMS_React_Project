<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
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
                'instructor' => $this->instructorStats($user),
                'admin' => $this->adminStats(),
            },
        ]);
    }

    public function update(Request $request): JsonResponse
    {
        $user = $request->user();
        $rules = ['name' => ['required', 'string', 'max:255']];

        // Only instructors have a public page with a position and a bio
        if ($user->role === 'instructor') {
            $rules['headline'] = ['required', 'string', 'max:120'];
            $rules['bio'] = ['nullable', 'string', 'max:1000'];
        }

        $user->update($request->validate($rules));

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

    private function instructorStats(User $instructor): array
    {
        $rating = $instructor->instructorReviews()->avg('rating');

        return [
            ['label' => 'Published courses', 'value' => $instructor->courses()->where('is_published', true)->count()],
            ['label' => 'Drafts', 'value' => $instructor->courses()->where('is_published', false)->count()],
            ['label' => 'Students', 'value' => User::whereHas('enrollments.course', fn ($query) => $query->where('instructor_id', $instructor->id))->count()],
            ['label' => 'Rating', 'value' => $rating === null ? 'New' : round($rating, 1)],
        ];
    }

    private function adminStats(): array
    {
        return [
            ['label' => 'Students', 'value' => User::where('role', 'student')->count()],
            ['label' => 'Instructors', 'value' => User::where('role', 'instructor')->where('status', 'active')->count()],
            ['label' => 'Waiting for approval', 'value' => User::where('status', 'pending')->count()],
            ['label' => 'Blocked accounts', 'value' => User::where('status', 'blocked')->count()],
        ];
    }
}
