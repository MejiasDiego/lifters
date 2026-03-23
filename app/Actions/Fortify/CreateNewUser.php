<?php

namespace App\Actions\Fortify;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules;

    public function create(array $input): User
    {
        Validator::make($input, [
            'name' => ['required', 'string', 'max:255'],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique(User::class),
            ],
            // mantenemos la regla de password para compatibilidad con Fortify UI
            'password' => $this->passwordRules(),
        ])->validate();

        $email = $input['email'];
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

        return User::create([
            'name' => $input['name'],
            'username' => $username,
            'email' => $input['email'],
            'password' => $hashedPassword,
            'must_change_password' => true,
        ]);
    }
}
