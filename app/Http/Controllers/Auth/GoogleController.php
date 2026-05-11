<?php

namespace App\Http\Controllers\Auth;

use App\Http\Controllers\Controller;
use App\Models\Entreno;
use App\Models\Rutina;
use App\Models\RutinaEjercicio;
use App\Models\User;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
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

        $request = request();

        $this->procesarRutinaPendiente($request, $user);
        $this->procesarEntrenoPendiente($request, $user);

        return redirect()->intended('/entrenamiento');
    }

    private function procesarRutinaPendiente($request, $user)
    {
        $rutinaId = $request->session()->pull('rutina_para_copiar');
        if (! $rutinaId) {
            return;
        }

        $rutinaFuente = Rutina::where('user_id', 1)->find($rutinaId);
        if (! $rutinaFuente) {
            return;
        }

        $yaTiene = Rutina::where('user_id', $user->id)
            ->where('nombre', $rutinaFuente->nombre)
            ->exists();

        if ($yaTiene) {
            return;
        }

        DB::transaction(function () use ($user, $rutinaFuente) {
            $nueva = Rutina::create([
                'nombre' => $rutinaFuente->nombre,
                'descripcion' => $rutinaFuente->descripcion,
                'user_id' => $user->id,
            ]);

            $ejercicios = RutinaEjercicio::where('rutina_id', $rutinaFuente->id)
                ->orderBy('orden')
                ->get();

            foreach ($ejercicios as $index => $ej) {
                RutinaEjercicio::create([
                    'rutina_id' => $nueva->id,
                    'ejercicio_id' => $ej->ejercicio_id,
                    'orden' => $index + 1,
                    'series' => $ej->series,
                    'repeticiones' => $ej->repeticiones,
                    'peso' => $ej->peso,
                    'descanso' => $ej->descanso,
                    'notas' => $ej->notas,
                ]);
            }
        });
    }

    private function procesarEntrenoPendiente($request, $user)
    {
        $entrenoId = $request->session()->pull('entreno_para_guardar');
        if (! $entrenoId) {
            return;
        }

        Entreno::where('id', $entrenoId)
            ->whereNull('user_id')
            ->update(['user_id' => $user->id]);
    }
}
