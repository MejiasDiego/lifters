<?php

namespace App\Http\Controllers;

use App\Models\Rutina;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RutinaEjercicioController extends Controller
{
    public function store(Request $request, Rutina $rutina)
    {
        abort_unless($rutina->user_id === $request->user()->id, 403);

        $base = $request->validate([
            'ejercicios' => 'required|array|min:1',
        ]);

        $firstItem = $base['ejercicios'][0] ?? null;

        if (is_array($firstItem)) {
            $validated = $request->validate([
                'ejercicios' => 'required|array|min:1',
                'ejercicios.*.ejercicio_id' => 'required|integer|exists:ejercicios,id',
                'ejercicios.*.series' => 'nullable|integer|min:1|max:20',
                'ejercicios.*.repeticiones' => 'nullable|string|max:20',
                'ejercicios.*.peso' => 'nullable|numeric|min:0|max:2000',
                'ejercicios.*.descanso' => 'nullable|integer|min:0|max:1200',
                'ejercicios.*.notas' => 'nullable|string|max:1000',
            ]);

            $items = $validated['ejercicios'];
        } else {
            $validated = $request->validate([
                'ejercicios' => 'required|array|min:1',
                'ejercicios.*' => 'required|integer|exists:ejercicios,id',
            ]);

            $items = array_map(
                fn ($ejercicioId) => ['ejercicio_id' => $ejercicioId],
                $validated['ejercicios'],
            );
        }

        DB::transaction(function () use ($rutina, $items) {
            $rutina->ejercicios()->delete();

            foreach (array_values($items) as $index => $item) {
                $rutina->ejercicios()->create([
                    'ejercicio_id' => $item['ejercicio_id'],
                    'orden' => $index + 1,
                    'series' => $item['series'] ?? 3,
                    'repeticiones' => $item['repeticiones'] ?? '10',
                    'peso' => $item['peso'] ?? null,
                    'descanso' => $item['descanso'] ?? 90,
                    'notas' => $item['notas'] ?? null,
                ]);
            }
        });

        return response()->json(['ok' => true]);
    }
}
