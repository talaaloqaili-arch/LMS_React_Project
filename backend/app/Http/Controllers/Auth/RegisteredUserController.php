<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\Registered;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;

class RegisteredUserController extends Controller
{
    /**
     * Handle an incoming registration request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): JsonResponse
    {
        if (is_string($request->email)) {
            $request->merge(['email' => mb_strtolower($request->email)]);
        }
        $request->validate([
            'role' => ['sometimes', 'in:student,instructor'],
            'status' => ['missing'],
            'name' => ['required', 'string', 'max:255'],
            'email' => ['required', 'string', 'lowercase', 'email', 'max:255', 'unique:'.User::class],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
            // The admin reads these two before he approves an instructor
            'headline' => ['nullable', 'string', 'max:120'],
            'bio' => ['nullable', 'string', 'max:1000'],
        ]);

        $user = new User([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->string('password')),
            'headline' => $request->headline,
            'bio' => $request->bio,
        ]);

        $user->role = $request->input('role', 'student');
        $user->status = $user->role === 'instructor' ? 'pending' : 'active';
        $user->save();

        event(new Registered($user));

        return response()->json(['user' => $user->refresh()], 201);
    }
}
