<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cookie;
use Symfony\Component\HttpFoundation\Response;

/**
 * Keeps the refresh token of the React app in an httpOnly cookie, so JavaScript cannot read it.
 * The React app asks for this with the X-Refresh-Cookie header.
 * Other clients (Postman, mobile) still get the token in the JSON, as AUTH_API.md says.
 */
class RefreshTokenCookie
{
    private const COOKIE = 'refresh_token';

    private const MINUTES = 60 * 24 * 30;

    public function handle(Request $request, Closure $next): Response
    {
        $useCookie = $request->hasHeader('X-Refresh-Cookie');
        $cookieRefresh = false;

        // The refresh route reads a bearer token, so put the cookie there
        if ($request->is('api/refresh') && ! $request->bearerToken()) {
            $refreshToken = $request->cookie(self::COOKIE);

            // A missing browser refresh cookie means the visitor is signed out.
            if (! is_string($refreshToken) || $refreshToken === '') {
                return response()->noContent();
            }

            $request->headers->set('Authorization', 'Bearer '.$refreshToken);
            $useCookie = true;
            $cookieRefresh = true;
        }

        $response = $next($request);

        if ($cookieRefresh && $response->getStatusCode() === 401) {
            $response = response()->noContent();
            $response->headers->setCookie(Cookie::make(self::COOKIE, '', -1, '/api', null, $request->isSecure(), true, false, 'lax'));
        }

        if ($request->is('api/logout') && $response->isSuccessful()) {
            $response->headers->setCookie(Cookie::make(self::COOKIE, '', -1, '/api', null, $request->isSecure(), true, false, 'lax'));
        }

        if ($useCookie && $response instanceof JsonResponse && $response->isSuccessful()) {
            $data = $response->getData(true);

            if (isset($data['refresh_token'])) {
                $response->headers->setCookie(Cookie::make(self::COOKIE, $data['refresh_token'], self::MINUTES, '/api', null, $request->isSecure(), true, false, 'lax'));
                unset($data['refresh_token']);
                $response->setData($data);
            }
        }

        return $response;
    }
}
