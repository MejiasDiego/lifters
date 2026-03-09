<?php

namespace App\Http\Controllers;

use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\Ejercicio;
use Illuminate\Http\Request;

class EntrenoController extends Controller
{
    // Crear entreno (libre o desde rutina)
    public function store(Request $request)
    {
        $request->validate([
            'user_id' => 'required|integer',
            'rutina_id' => 'nullable|integer',
            'ejercicios' => 'nullable|array'
        ]);

        $entreno = Entreno::create([
            'user_id' => $request->user_id,
            'rutina_id' => $request->rutina_id,
            'fecha_inicio' => now(),
            'estado' => 'en_progreso'
        ]);

        // Si viene de una rutina → añadir ejercicios automáticamente
        if ($request->ejercicios) {
            foreach ($request->ejercicios as $index => $ejercicioId) {
                EntrenoEjercicio::create([
                    'entreno_id' => $entreno->id,
                    'ejercicio_id' => $ejercicioId,
                    'orden' => $index + 1
                ]);
            }
        }

        return response()->json([
            'entreno_id' => $entreno->id
        ]);
    }

    // Obtener entreno con ejercicios y series
    public function show($id)
    {
        $entreno = Entreno::with([
            'ejercicios.series',
            'ejercicios.ejercicio'
        ])->findOrFail($id);

        return response()->json($entreno);
    }

    // Añadir ejercicio durante el entreno
    public function addEjercicio(Request $request, $id)
    {
        $request->validate([
            'ejercicio_id' => 'required|integer'
        ]);

        $entreno = Entreno::findOrFail($id);

        $orden = $entreno->ejercicios()->count() + 1;

        $nuevo = EntrenoEjercicio::create([
            'entreno_id' => $entreno->id,
            'ejercicio_id' => $request->ejercicio_id,
            'orden' => $orden
        ]);

        return response()->json($nuevo);
    }

    // Terminar entreno
    public function terminar($id)
    {
        $entreno = Entreno::with('ejercicios.series')->findOrFail($id);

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
            'duracion' => now()->diffInSeconds($entreno->fecha_inicio),
            'volumen_total' => $volumen,
            'series_totales' => $seriesTotales,
            'estado' => 'completado'
        ]);

        return response()->json(['status' => 'ok']);
    }

    // Cancelar entreno
    public function cancelar($id)
    {
        $entreno = Entreno::findOrFail($id);

        $entreno->update([
            'estado' => 'cancelado',
            'fecha_fin' => now()
        ]);

        return response()->json(['status' => 'cancelado']);
    }
}
