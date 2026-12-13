<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Symfony\Component\HttpFoundation\Response;

class EnsureAccountIsActive
{
    /**
     * Immediately terminate active sessions for accounts deactivated by an administrator.
     */
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();

        if ($user && $user->status !== 'active') {
            Auth::guard('web')->logout();
            $request->session()->invalidate();
            $request->session()->regenerateToken();

            if ($request->expectsJson() && ! $request->header('X-Inertia')) {
                return response()->json([
                    'message' => 'Akaun anda telah dinyahaktifkan. Sila hubungi pentadbir sistem.',
                ], 403);
            }

            return redirect()->route('login')->withErrors([
                'email' => 'Akaun anda telah dinyahaktifkan. Sila hubungi pentadbir sistem.',
            ]);
        }

        return $next($request);
    }
}
