<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;
use Laravel\Socialite\Facades\Socialite;
use Throwable;

class GoogleController extends Controller
{
    public function redirect()
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback()
    {
        try {
            $googleUser = Socialite::driver('google')->stateless()->user();
        } catch (Throwable $e) {
            return redirect('/login')->withErrors([
                'email' => 'No s\'ha pogut iniciar sessio amb Google. Torna-ho a provar.',
            ]);
        }

        $user = User::where('email', $googleUser->getEmail())->first();

        if (! $user) {
            $email = $googleUser->getEmail();
            $base = strstr($email, '@', true) ?: 'user';
            $baseUsername = preg_replace('/[^A-Za-z0-9._-]/', '', Str::lower($base)) ?: 'user';
            $username = $baseUsername;
            $counter = 1;

            while (User::where('username', $username)->exists()) {
                $username = $baseUsername.$counter;
                $counter++;
            }

            $user = User::create([
                'name' => $googleUser->getName() ?? $baseUsername,
                'username' => $username,
                'email' => $googleUser->getEmail(),
                'password' => Hash::make(str()->random(32)),
                'must_change_password' => false,
                'unidad_peso' => 'kg',
                'unidad_distancia' => 'km',
                'unidad_medida' => 'cm',
            ]);
        }

        Auth::login($user);

        return redirect()->intended('/entrenamiento');
    }
}
