<?php

namespace App\Http\Controllers;

use App\Models\Rutina;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RutinaEjercicioController extends Controller
{
    private function normalizeRepeticionesToString(mixed $value): string
    {
        if (is_int($value)) {
            return (string) max(1, $value);
        }

        if (is_string($value) && preg_match('/\d+/', $value, $matches)) {
            return (string) max(1, (int) $matches[0]);
        }

        return '10';
    }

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
                    'repeticiones' => $this->normalizeRepeticionesToString($item['repeticiones'] ?? 10),
                    'peso' => $item['peso'] ?? null,
                    'descanso' => $item['descanso'] ?? 90,
                    'notas' => $item['notas'] ?? null,
                ]);
            }
        });

        return response()->json(['ok' => true]);
    }

    public function reorder(Request $request, Rutina $rutina)
    {
        abort_unless($rutina->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'orden' => ['required', 'array', 'min:1'],
            'orden.*' => ['required', 'integer'],
        ]);

        $targetOrder = array_values($data['orden']);
        $existingIds = $rutina->ejercicios()->orderBy('orden')->pluck('id')->values()->all();

        $sortedTarget = $targetOrder;
        sort($sortedTarget);

        $sortedExisting = $existingIds;
        sort($sortedExisting);

        if ($sortedTarget !== $sortedExisting) {
            return response()->json([
                'message' => 'El orden enviado no coincide con los ejercicios de la rutina.',
            ], 422);
        }

        DB::transaction(function () use ($rutina, $targetOrder) {
            foreach ($targetOrder as $index => $rutinaEjercicioId) {
                $rutina->ejercicios()
                    ->where('id', $rutinaEjercicioId)
                    ->update(['orden' => $index + 1]);
            }
        });

        return response()->json(['ok' => true]);
    }

    public function update(Request $request, Rutina $rutina, $rutinaEjercicioId)
    {
        abort_unless($rutina->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'series' => ['nullable', 'integer', 'min:1', 'max:20'],
            'repeticiones' => ['nullable'],
            'descanso' => ['nullable', 'integer', 'min:0', 'max:1200'],
        ]);

        $item = $rutina->ejercicios()->findOrFail($rutinaEjercicioId);

        $payload = [];

        if (array_key_exists('series', $data)) {
            $payload['series'] = $data['series'] ?? 3;
        }

        if (array_key_exists('repeticiones', $data)) {
            $payload['repeticiones'] = $this->normalizeRepeticionesToString($data['repeticiones']);
        }

        if (array_key_exists('descanso', $data)) {
            $payload['descanso'] = $data['descanso'] ?? 90;
        }

        if ($payload !== []) {
            $item->update($payload);
        }

        return response()->json([
            'ok' => true,
            'ejercicio' => $item->fresh(),
        ]);
    }

    public function destroy(Request $request, Rutina $rutina, $rutinaEjercicioId)
    {
        abort_unless($rutina->user_id === $request->user()->id, 403);

        $item = $rutina->ejercicios()->findOrFail($rutinaEjercicioId);
        $item->delete();

        $remaining = $rutina->ejercicios()->orderBy('orden')->get();

        foreach ($remaining as $index => $row) {
            $newOrder = $index + 1;
            if ((int) $row->orden !== $newOrder) {
                $row->update(['orden' => $newOrder]);
            }
        }

        return response()->json(['ok' => true]);
    }

    public function add(Request $request, Rutina $rutina)
    {
        abort_unless($rutina->user_id === $request->user()->id, 403);

        $data = $request->validate([
            'ejercicio_id' => ['required', 'integer', 'exists:ejercicios,id'],
        ]);

        $lastOrder = (int) $rutina->ejercicios()->max('orden');

        $item = $rutina->ejercicios()->create([
            'ejercicio_id' => $data['ejercicio_id'],
            'orden' => $lastOrder + 1,
            'series' => 3,
            'repeticiones' => '10',
            'peso' => null,
            'descanso' => 90,
            'notas' => null,
        ]);

        return response()->json([
            'ok' => true,
            'ejercicio' => $item,
        ]);
    }
}
