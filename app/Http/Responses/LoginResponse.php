<?php

namespace App\Http\Responses;

use Illuminate\Http\Request;
use Inertia\Inertia;
use Laravel\Fortify\Contracts\LoginResponse as LoginResponseContract;

class LoginResponse implements LoginResponseContract
{
    public function toResponse($request)
    {
        /** @var Request $request */
        $target = '/entrenamiento';

        if ($request->user()) {
            $request->user()->update([
                'unidad_peso' => session('unidad_peso', $request->user()->unidad_peso ?? 'kg'),
                'unidad_distancia' => session('unidad_distancia', $request->user()->unidad_distancia ?? 'km'),
                'unidad_medida' => session('unidad_medida', $request->user()->unidad_medida ?? 'cm'),
            ]);

            // Caso 1: Usuario vino de "Usar esta rutina" (rutina demo)
            $rutinaDemoData = session('rutina_demo_data');
            if ($rutinaDemoData) {
                $rutinaFuente = \App\Models\Rutina::where('user_id', 1)
                    ->where('id', $rutinaDemoData['rutinaId'])
                    ->first();

                if ($rutinaFuente) {
                    $nuevaRutina = \App\Models\Rutina::create([
                        'nombre' => $rutinaFuente->nombre,
                        'descripcion' => $rutinaFuente->descripcion,
                        'user_id' => $request->user()->id,
                        'is_recomendada' => false,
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

                $request->session()->forget('rutina_demo_data');
            }

            // Caso 2: Usuario vino de copiar rutina recomendada (método antiguo)
            $rutinaIdParaCopiar = session('rutina_para_copiar');
            if (! $rutinaIdParaCopiar && $request->session()->has('rutina_para_copiar')) {
                $rutinaIdParaCopiar = session('rutina_para_copiar');
            }

            if ($rutinaIdParaCopiar && ! session('rutina_demo_data')) {
                $rutinaFuente = \App\Models\Rutina::where('user_id', 1)->find($rutinaIdParaCopiar);

                if ($rutinaFuente) {
                    $nuevaRutina = \App\Models\Rutina::create([
                        'nombre' => $rutinaFuente->nombre,
                        'descripcion' => $rutinaFuente->descripcion,
                        'user_id' => $request->user()->id,
                        'is_recomendada' => false,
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

            // Caso 3: Usuario inició entrenamiento demo y terminó
            $entrenoDemoData = session('entreno_demo_data');
            if ($entrenoDemoData) {
                $entreno = \App\Models\Entreno::create([
                    'user_id' => $request->user()->id,
                    'rutina_id' => null,
                    'fecha_inicio' => now()->setTimestamp($entrenoDemoData['startTime'] / 1000),
                    'fecha_fin' => now(),
                    'duracion' => max(0, now()->diffInSeconds(\Carbon\Carbon::createFromTimestamp($entrenoDemoData['startTime'] / 1000), false)),
                    'volumen_total' => 0,
                    'series_totales' => 0,
                    'estado' => 'completado',
                ]);

                if (! empty($entrenoDemoData['ejercicios'])) {
                    foreach ($entrenoDemoData['ejercicios'] as $ejData) {
                        $entrenoEjercicio = \App\Models\EntrenoEjercicio::create([
                            'entreno_id' => $entreno->id,
                            'ejercicio_id' => $ejData['ejercicio_id'],
                            'orden' => $ejData['orden'] ?? 1,
                        ]);

                        if (! empty($ejData['series'])) {
                            foreach ($ejData['series'] as $serieData) {
                                \App\Models\SeriesEntreno::create([
                                    'entreno_ejercicio_id' => $entrenoEjercicio->id,
                                    'peso' => $serieData['peso'] ?? null,
                                    'repeticiones' => $serieData['repeticiones'] ?? null,
                                    'completada' => $serieData['completada'] ?? false,
                                ]);
                            }
                        }
                    }
                }

                $target = '/entreno/'.$entreno->id;
                $request->session()->forget('entreno_demo_data');
            }

            // Caso 4: Entreno temporal (guest usó "Empezar entrenamiento" sin rutina)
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

            // Caso 5: Entreno de guest con user_id=0
            $entrenoIdParaGuardar = session('entreno_para_guardar');
            if ($entrenoIdParaGuardar && $entrenoIdParaGuardar !== 'demo') {
                $entreno = \App\Models\Entreno::with('ejercicios.series')
                    ->find($entrenoIdParaGuardar);

                if ($entreno) {
                    $volumen = 0;
                    $seriesTotales = 0;

                    if ($entreno->ejercicios) {
                        foreach ($entreno->ejercicios as $ej) {
                            if ($ej->series) {
                                foreach ($ej->series as $serie) {
                                    $volumen += ($serie->peso ?? 0) * ($serie->repeticiones ?? 0);
                                    $seriesTotales++;
                                }
                            }
                        }
                    }

                    $entreno->update([
                        'user_id' => $request->user()->id,
                        'fecha_fin' => now(),
                        'duracion' => max(0, now()->diffInSeconds($entreno->fecha_inicio, false)),
                        'volumen_total' => $volumen,
                        'series_totales' => $seriesTotales,
                        'estado' => 'completado',
                    ]);

                    $target = '/entreno/'.$entreno->id;
                }

                $request->session()->forget('entreno_para_guardar');
            }
        }

        if ($request->header('X-Inertia')) {
            return Inertia::location($target);
        }

        return redirect()->intended($target);
    }
}
