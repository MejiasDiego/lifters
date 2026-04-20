<?php

namespace App\Actions\Fortify;

use App\Models\User;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;
use Laravel\Fortify\Contracts\CreatesNewUsers;

class CreateNewUser implements CreatesNewUsers
{
    use PasswordValidationRules;

    public function create(array $input): User
    {
        Validator::make($input, [
            'name' => ['required', 'string', 'max:255'],
            'username' => [
                'required',
                'string',
                'min:3',
                'max:50',
                'regex:/^[A-Za-z0-9._-]+$/',
                Rule::unique(User::class),
            ],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique(User::class),
            ],
            'password' => $this->passwordRules(),
        ], [
            'username.regex' => 'El nom d\'usuari nomes pot contenir lletres, numeros, punts, guions o guio baix.',
        ])->validate();

        $username = Str::lower(trim((string) $input['username']));

        return User::create([
            'name' => $input['name'],
            'username' => $username,
            'email' => $input['email'],
            'password' => Hash::make($input['password']),
            'must_change_password' => false,
            'unidad_peso' => session('unidad_peso', 'kg'),
            'unidad_distancia' => session('unidad_distancia', 'km'),
            'unidad_medida' => session('unidad_medida', 'cm'),
        ]);
    }
}
