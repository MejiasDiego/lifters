<?php

namespace App\Http\Responses;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\RegisterResponse as RegisterResponseContract;

class RegisterResponse implements RegisterResponseContract
{
    public function toResponse($request)
    {
        /** @var Request $request */
        $target = '/entrenamiento';
        $rutinaIdParaCopiar = session('rutina_para_copiar');

        if ($request->user()) {
            $request->user()->update([
                'unidad_peso' => session('unidad_peso', $request->user()->unidad_peso ?? 'kg'),
                'unidad_distancia' => session('unidad_distancia', $request->user()->unidad_distancia ?? 'km'),
                'unidad_medida' => session('unidad_medida', $request->user()->unidad_medida ?? 'cm'),
            ]);

            if ($rutinaIdParaCopiar) {
                $rutinaFuente = \App\Models\Rutina::where('user_id', 1)->find($rutinaIdParaCopiar);

                if ($rutinaFuente) {
                    $nuevaRutina = \App\Models\Rutina::create([
                        'nombre' => $rutinaFuente->nombre,
                        'descripcion' => $rutinaFuente->descripcion,
                        'user_id' => $request->user()->id,
                    ]);

                    $ejerciciosFuente = \App\Models\RutinaEjercicio::where('rutina_id', $rutinaFuente->id)
                        ->orderBy('orden')
                        ->get();

                    foreach ($ejerciciosFuente as $index => $ejercicio) {
                        \App\Models\RutinaEjercicio::create([
                            'rutina_id' => $nuevaRutina->id,
                            'ejercicio_id' => $ejercicio->ejercicio_id,
                            'orden' => $index + 1,
                            'series' => $ejercicio->series,
                            'repeticiones' => $ejercicio->repeticiones,
                            'peso' => $ejercicio->peso,
                            'descanso' => $ejercicio->descanso,
                            'notas' => $ejercicio->notas,
                        ]);
                    }

                    $target = '/rutina/'.$nuevaRutina->id;
                }

                $request->session()->forget('rutina_para_copiar');
            }

            $entrenoParaIniciar = session('entreno_para_iniciar');

            if ($entrenoParaIniciar) {
                $entreno = \App\Models\Entreno::create([
                    'user_id' => $request->user()->id,
                    'rutina_id' => null,
                    'fecha_inicio' => now(),
                    'estado' => 'en_progreso',
                ]);

                $target = '/entreno/'.$entreno->id;
                $request->session()->forget('entreno_para_iniciar');
            }
        }

        if ($request->header('X-Inertia')) {
            return Inertia::location($target);
        }

        return redirect()->intended($target);
    }
}
