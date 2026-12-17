<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureActiveRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user = $request->user();

        abort_unless($user, 401);
        abort_unless(
            $user->status === 'active' && in_array($user->role, $roles, true) && $user->tokenCan('access'),
            403,
            'You do not have access to this page.'
        );

        return $next($request);
    }
}
