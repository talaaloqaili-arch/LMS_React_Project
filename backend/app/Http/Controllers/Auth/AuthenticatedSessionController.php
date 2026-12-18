<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Http\Requests\Auth\LoginRequest;
use App\Models\User;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class AuthenticatedSessionController extends Controller
{
    public function store(LoginRequest $request): JsonResponse
    {
        $request->authenticate();
        $authenticated = $request->user('web');
        $this->checkLoginPage($authenticated, $request->routeIs('admin.login'));

        return DB::transaction(function () use ($authenticated) {
            $user = User::lockForUpdate()->findOrFail($authenticated->id);
            abort_unless(hash_equals($authenticated->password, $user->password), 401);

            return $this->issueTokens($user);
        });
    }

    public function refresh(Request $request): JsonResponse
    {
        $token = $request->user()->currentAccessToken();
        abort_unless($token->abilities === ['refresh'], 403);

        return DB::transaction(function () use ($request, $token) {
            $user = User::lockForUpdate()->findOrFail($request->user()->id);
            abort_unless($user->tokens()->whereKey($token->id)->delete(), 401);
            $user->tokens()->where('name', $token->name)->delete();

            return $this->issueTokens($user);
        });
    }

    public function destroy(Request $request): Response
    {
        $token = $request->user()->currentAccessToken();
        $request->user()->tokens()->where('name', $token->name)->delete();

        return response()->noContent();
    }

    // Admins use /admin/login, and everybody else uses /login
    private function checkLoginPage(User $user, bool $isAdminPage): void
    {
        if (($user->role === 'admin') === $isAdminPage) {
            return;
        }

        throw ValidationException::withMessages([
            'email' => $isAdminPage ? 'This page is only for admins.' : 'Admins log in from the admin page.',
        ]);
    }

    private function issueTokens(User $user): JsonResponse
    {
        abort_unless($user->status === 'active', 403, match ($user->status) {
            'pending' => 'An admin has not approved your request yet.',
            'rejected' => 'Your request to teach was not approved.',
            'blocked' => 'Your account is blocked. Contact your administrator.',
            default => 'Account is not active.',
        });

        // Both tokens share a unique name so logout affects just this login.
        $session = 'session:'.Str::uuid();
        $access = $user->createToken($session, ['access'], now()->addMinutes(15));
        $refresh = $user->createToken($session, ['refresh'], now()->addDays(30));

        return response()->json([
            'user' => $user,
            'token_type' => 'Bearer',
            'access_token' => $access->plainTextToken,
            'expires_in' => 900,
            'refresh_token' => $refresh->plainTextToken,
        ])->header('Cache-Control', 'no-store');
    }
}
