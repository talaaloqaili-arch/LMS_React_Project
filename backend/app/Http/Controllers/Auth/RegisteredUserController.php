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
        ]);

        $user = new User([
            'name' => $request->name,
            'email' => $request->email,
            'password' => Hash::make($request->string('password')),
        ]);

        $user->role = $request->input('role', 'student');
        $user->status = $user->role === 'instructor' ? 'pending' : 'active';
        $user->save();

        event(new Registered($user));

        return response()->json(['user' => $user->refresh()], 201);
    }
}
