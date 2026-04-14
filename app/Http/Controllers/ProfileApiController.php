<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Support\Facades\File;
use Illuminate\Support\Facades\Hash;
use Illuminate\Validation\Rule;
use Illuminate\Validation\Rules\Password;

class ProfileApiController extends Controller
{
    public function show(Request $request)
    {
        return response()->json($this->profilePayload($request->user()));
    }

    public function update(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'name' => ['required', 'string', 'max:255'],
            'username' => [
                'required',
                'string',
                'min:3',
                'max:50',
                'regex:/^[A-Za-z0-9._-]+$/',
                Rule::unique('users', 'username')->ignore($user->id),
            ],
            'email' => [
                'required',
                'string',
                'email',
                'max:255',
                Rule::unique('users', 'email')->ignore($user->id),
            ],
            'unidad_peso' => ['required', 'in:kg,lbs'],
            'unidad_distancia' => ['required', 'in:km,millas'],
            'unidad_medida' => ['required', 'in:cm,inches'],
            'aviso_sonoro' => ['required', 'boolean'],
            'aviso_vibracion' => ['required', 'boolean'],
            'aviso_visual' => ['required', 'boolean'],
            'descanso_auto_inicio' => ['required', 'boolean'],
        ]);

        $data['username'] = strtolower(trim($data['username']));

        $user->update($data);

        return response()->json([
            'ok' => true,
            'message' => 'Perfil actualizado correctamente.',
            'profile' => $this->profilePayload($user->fresh()),
        ]);
    }

    public function uploadAvatar(Request $request)
    {
        $user = $request->user();

        $request->validate([
            'avatar' => ['required', 'image', 'mimes:jpg,jpeg,png,webp', 'max:2048'],
        ]);

        if ($user->avatar_path) {
            $oldPath = public_path($user->avatar_path);
            if (File::exists($oldPath)) {
                File::delete($oldPath);
            }
        }

        $directory = public_path('avatars');
        if (! File::exists($directory)) {
            File::makeDirectory($directory, 0755, true);
        }

        $filename = 'user_'.$user->id.'_'.time().'.'.$request->file('avatar')->getClientOriginalExtension();
        $request->file('avatar')->move($directory, $filename);
        $path = 'avatars/'.$filename;
        $user->update(['avatar_path' => $path]);

        return response()->json([
            'ok' => true,
            'message' => 'Foto de perfil actualizada.',
            'avatar_url' => '/'.$path,
        ]);
    }

    public function deleteAvatar(Request $request)
    {
        $user = $request->user();

        if ($user->avatar_path) {
            $oldPath = public_path($user->avatar_path);
            if (File::exists($oldPath)) {
                File::delete($oldPath);
            }
        }

        $user->update(['avatar_path' => null]);

        return response()->json([
            'ok' => true,
            'message' => 'Foto de perfil eliminada.',
            'avatar_url' => null,
        ]);
    }

    public function updatePassword(Request $request)
    {
        $user = $request->user();

        $data = $request->validate([
            'current_password' => ['required', 'current_password'],
            'password' => ['required', Password::defaults(), 'confirmed'],
        ]);

        $user->update([
            'password' => Hash::make($data['password']),
        ]);

        return response()->json([
            'ok' => true,
            'message' => 'Contraseña actualizada correctamente.',
        ]);
    }

    private function profilePayload($user): array
    {
        return [
            'id' => $user->id,
            'name' => $user->name,
            'username' => $user->username,
            'email' => $user->email,
            'avatar_url' => $user->avatar_path ? '/'.$user->avatar_path : null,
            'unidad_peso' => $user->unidad_peso,
            'unidad_distancia' => $user->unidad_distancia,
            'unidad_medida' => $user->unidad_medida,
            'aviso_sonoro' => (bool) ($user->aviso_sonoro ?? true),
            'aviso_vibracion' => (bool) ($user->aviso_vibracion ?? false),
            'aviso_visual' => (bool) ($user->aviso_visual ?? true),
            'descanso_auto_inicio' => (bool) ($user->descanso_auto_inicio ?? true),
            'created_at' => $user->created_at,
            'updated_at' => $user->updated_at,
        ];
    }
}
