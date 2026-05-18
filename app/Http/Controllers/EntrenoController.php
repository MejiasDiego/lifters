<?php

namespace App\Http\Controllers;

use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\Rutina;
use App\Models\RutinaEjercicio;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class EntrenoController extends Controller
{
    public function activo(Request $request)
    {
        $entreno = Entreno::query()
            ->where('user_id', $request->user()->id)
            ->where('estado', 'en_progreso')
            ->latest('fecha_inicio')
            ->first();

        if (! $entreno) {
            return response()->json([
                'entreno' => null,
            ]);
        }

        return response()->json([
            'entreno' => [
                'id' => $entreno->id,
                'fecha_inicio' => $entreno->fecha_inicio,
                'estado' => $entreno->estado,
            ],
        ]);
    }

    // Crear entreno (libre o desde rutina)
    public function store(Request $request)
    {
        $request->validate([
            'rutina_id' => 'nullable|integer|exists:rutinas,id',
            'ejercicios' => 'nullable|array',
            'ejercicios.*' => 'integer|exists:ejercicios,id',
        ]);

        if ($request->filled('rutina_id')) {
            Rutina::where('user_id', $request->user()->id)
                ->findOrFail($request->integer('rutina_id'));
        }

        $entreno = DB::transaction(function () use ($request) {
            $entreno = Entreno::create([
                'user_id' => $request->user()->id,
                'rutina_id' => $request->rutina_id,
                'fecha_inicio' => now(),
                'estado' => 'en_progreso',
            ]);

            if ($request->filled('rutina_id')) {
                $rutinaEjercicios = RutinaEjercicio::query()
                    ->where('rutina_id', $request->integer('rutina_id'))
                    ->orderBy('orden')
                    ->get();

                foreach ($rutinaEjercicios as $index => $item) {
                    EntrenoEjercicio::create([
                        'entreno_id' => $entreno->id,
                        'ejercicio_id' => $item->ejercicio_id,
                        'orden' => $index + 1,
                        'objetivo_series' => $item->series,
                        'objetivo_repeticiones' => $item->repeticiones,
                        'objetivo_descanso_s' => $item->descanso,
                    ]);
                }
            } elseif ($request->filled('ejercicios')) {
                foreach (array_values($request->ejercicios) as $index => $ejercicioId) {
                    EntrenoEjercicio::create([
                        'entreno_id' => $entreno->id,
                        'ejercicio_id' => $ejercicioId,
                        'orden' => $index + 1,
                        'objetivo_series' => null,
                        'objetivo_repeticiones' => null,
                        'objetivo_descanso_s' => null,
                    ]);
                }
            }

            return $entreno;
        });

        return response()->json([
            'entreno_id' => $entreno->id,
        ]);
    }

    // Obtener entreno con ejercicios y series
    public function show(Request $request, $id)
    {
        $entreno = Entreno::where('user_id', $request->user()->id)
            ->with([
                'ejercicios.series',
                'ejercicios.ejercicio',
                'ejercicios.ejercicio.musculoPrincipal',
            ])
            ->findOrFail($id);

        $entreno->volumen_total = $entreno->ejercicios
            ->flatMap(fn ($ejercicio) => $ejercicio->series)
            ->sum(fn ($serie) => (float) ($serie->peso ?? 0) * (int) ($serie->repeticiones ?? 0));

        $entreno->series_totales = $entreno->ejercicios
            ->sum(fn ($ejercicio) => $ejercicio->series->count());

        return response()->json($entreno);
    }

    public function resumen(Request $request, $id)
    {
        $entreno = Entreno::where('user_id', $request->user()->id)
            ->where('estado', 'completado')
            ->with([
                'rutina:id,nombre',
                'ejercicios.series',
                'ejercicios.ejercicio',
                'ejercicios.ejercicio.musculoPrincipal',
            ])
            ->findOrFail($id);

        $duracionSeg = $entreno->duracion !== null
            ? max(0, (int) $entreno->duracion)
            : (
                $entreno->fecha_inicio && $entreno->fecha_fin
                    ? max(
                        0,
                        Carbon::parse($entreno->fecha_inicio)
                            ->diffInSeconds(Carbon::parse($entreno->fecha_fin), false),
                    )
                    : 0
            );

        $payload = [
            'id' => $entreno->id,
            'fecha_inicio' => $entreno->fecha_inicio,
            'fecha_fin' => $entreno->fecha_fin,
            'duracion' => $entreno->duracion,
            'duracion_seg' => $duracionSeg,
            'volumen_total' => (int) ($entreno->volumen_total ?? 0),
            'series_totales' => (int) ($entreno->series_totales ?? 0),
            'rutina' => $entreno->rutina
                ? [
                    'id' => $entreno->rutina->id,
                    'nombre' => $entreno->rutina->nombre,
                ]
                : null,
            'ejercicios' => $entreno->ejercicios
                ->sortBy('orden')
                ->values()
                ->map(function ($item) {
                    return [
                        'id' => $item->id,
                        'orden' => (int) $item->orden,
                        'objetivo_series' => $item->objetivo_series,
                        'objetivo_repeticiones' => $item->objetivo_repeticiones,
                        'objetivo_descanso_s' => $item->objetivo_descanso_s,
                        'ejercicio_id' => $item->ejercicio_id,
                        'ejercicio' => [
                            'id' => $item->ejercicio?->id,
                            'nombre' => $item->ejercicio?->nombre,
                            'musculo_principal' => [
                                'id' => $item->ejercicio?->musculoPrincipal?->id,
                                'nombre' => $item->ejercicio?->musculoPrincipal?->nombre,
                            ],
                        ],
                        'series' => $item->series
                            ->sortBy('orden')
                            ->values()
                            ->map(fn ($serie) => [
                                'id' => $serie->id,
                                'orden' => (int) $serie->orden,
                                'peso' => $serie->peso,
                                'repeticiones' => $serie->repeticiones,
                                'completada' => (bool) $serie->completada,
                            ]),
                    ];
                }),
        ];

        return response()->json($payload);
    }

    // Añadir ejercicio durante el entreno
    public function addEjercicio(Request $request, $id)
    {
        $request->validate([
            'ejercicio_id' => 'required|integer|exists:ejercicios,id',
        ]);

        $entreno = Entreno::where('user_id', $request->user()->id)->findOrFail($id);

        $orden = $entreno->ejercicios()->count() + 1;

        $nuevo = EntrenoEjercicio::create([
            'entreno_id' => $entreno->id,
            'ejercicio_id' => $request->ejercicio_id,
            'orden' => $orden,
            'objetivo_series' => null,
            'objetivo_repeticiones' => null,
            'objetivo_descanso_s' => null,
        ]);

        return response()->json($nuevo);
    }

    // Terminar entreno
    public function terminar(Request $request, $id)
    {
        $entreno = Entreno::where('user_id', $request->user()->id)
            ->with('ejercicios.series')
            ->findOrFail($id);

        $volumen = 0;
        $seriesTotales = 0;

        foreach ($entreno->ejercicios as $ej) {
            foreach ($ej->series as $serie) {
                $volumen += ($serie->peso ?? 0) * ($serie->repeticiones ?? 0);
                $seriesTotales++;
            }
        }

        $entreno->update([
            'fecha_fin' => now(),
            'duracion' => max(0, now()->diffInSeconds($entreno->fecha_inicio, false)),
            'volumen_total' => $volumen,
            'series_totales' => $seriesTotales,
            'estado' => 'completado',
        ]);

        return response()->json(['status' => 'ok']);
    }

    // Cancelar entreno
    public function cancelar(Request $request, $id)
    {
        $entreno = Entreno::where('user_id', $request->user()->id)->findOrFail($id);

        $entreno->update([
            'estado' => 'cancelado',
            'fecha_fin' => now(),
        ]);

        return response()->json(['status' => 'cancelado']);
    }

    public function destroy(Request $request, $id)
    {
        $entreno = Entreno::where('user_id', $request->user()->id)->findOrFail($id);

        $entreno->delete();

        return response()->json(['ok' => true]);
    }
}
