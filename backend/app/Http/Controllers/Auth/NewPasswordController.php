<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Auth\Events\PasswordReset;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Password;
use Illuminate\Validation\Rules;
use Illuminate\Validation\ValidationException;

class NewPasswordController extends Controller
{
    /**
     * Handle an incoming new password request.
     *
     * @throws ValidationException
     */
    public function store(Request $request): JsonResponse
    {
        $request->validate([
            'token' => ['required', 'string'],
            'email' => ['required', 'email'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        $request->merge(['email' => mb_strtolower($request->email)]);
        $status = DB::transaction(function () use ($request) {
            User::where('email', $request->email)->lockForUpdate()->first();

            return Password::reset(
                $request->only('email', 'password', 'password_confirmation', 'token'),
                function (User $user, string $password) {
                    $user->update(['password' => $password]);
                    $user->tokens()->delete();
                    event(new PasswordReset($user));
                }
            );
        });

        if ($status != Password::PASSWORD_RESET) {
            throw ValidationException::withMessages([
                'email' => [__('passwords.token')],
            ]);
        }

        return response()->json(['status' => __($status)]);
    }

    public function update(Request $request): Response
    {
        $request->validate([
            'current_password' => ['required', 'string'],
            'password' => ['required', 'confirmed', Rules\Password::defaults()],
        ]);

        DB::transaction(function () use ($request) {
            $user = User::lockForUpdate()->findOrFail($request->user()->id);
            if (! Hash::check($request->current_password, $user->password)) {
                throw ValidationException::withMessages(['current_password' => __('auth.password')]);
            }
            $user->update(['password' => $request->password]);
            $user->tokens()->delete();
            Password::deleteToken($user);
        });

        return response()->noContent();
    }
}
