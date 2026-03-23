<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use Laravel\Socialite\Facades\Socialite;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;

class GoogleController extends Controller
{
    public function redirect()
    {
        return Socialite::driver('google')->redirect();
    }

    public function callback()
    {
        $googleUser = Socialite::driver('google')->stateless()->user();

        $user = User::where('email', $googleUser->getEmail())->first();

        if (!$user) {
            $email = $googleUser->getEmail();
            $base = strstr($email, '@', true) ?: 'user';
            $baseUsername = preg_replace('/[^A-Za-z0-9._-]/', '', $base);
            $username = $baseUsername;
            $counter = 1;

            while (User::where('username', $username)->exists()) {
                $username = $baseUsername . $counter;
                $counter++;
            }

            $rawPassword = $baseUsername;
            $hashedPassword = Hash::make($rawPassword);

            $user = User::create([
                'name' => $googleUser->getName() ?? $baseUsername,
                'username' => $username,
                'email' => $googleUser->getEmail(),
                'password' => $hashedPassword,
                'must_change_password' => true,
            ]);
        }

        Auth::login($user);

        return redirect()->intended(route('dashboard'));
    }
}
