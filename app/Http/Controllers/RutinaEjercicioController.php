<?php

namespace App\Http\Controllers;

use App\Models\Rutina;
use Illuminate\Http\Request;

class RutinaEjercicioController extends Controller
{
    public function store(Request $request, Rutina $rutina)
    {
        $request->validate([
            'ejercicios' => 'required|array',
            'ejercicios.*' => 'exists:ejercicios,id'
        ]);

        foreach ($request->ejercicios as $id) {
            $rutina->ejercicios()->create([
                'ejercicio_id' => $id,
                'orden' => 1,
                'series' => 3,
                'repeticiones' => '10',
            ]);
        }

        return response()->json(['ok' => true]);
    }
}
