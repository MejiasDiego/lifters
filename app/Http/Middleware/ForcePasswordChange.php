<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class ForcePasswordChange
{
    public function handle(Request $request, Closure $next)
    {
        $user = Auth::user();

        if (!$user) {
            return $next($request);
        }

        $allowed = [
            route('user-password.edit'),
            route('user-password.update'),
            route('logout'),
        ];

        if ($user->must_change_password && !in_array($request->url(), $allowed)) {
            return redirect()->route('user-password.edit')->with('info', 'Debes cambiar tu contraseña antes de continuar.');
        }

        return $next($request);
    }
}
