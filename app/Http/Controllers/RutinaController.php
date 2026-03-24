<?php

namespace App\Http\Controllers;

use App\Models\Rutina;
use Illuminate\Http\Request;

class RutinaController extends Controller
{
    private function demoRutinas()
    {
        return Rutina::withCount('ejercicios')
            ->where('user_id', 1)
            ->latest()
            ->take(8)
            ->get();
    }

    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
        ]);

        $rutina = Rutina::create([
            'nombre' => $request->nombre,
            'descripcion' => $request->descripcion,
            'user_id' => $request->user()->id,
        ]);

        return response()->json([
            'ok' => true,
            'rutina_id' => $rutina->id,
        ]);
    }

    public function update(Request $request, $id)
    {
        $rutina = Rutina::where('user_id', $request->user()->id)->findOrFail($id);

        $data = $request->validate([
            'nombre' => ['required', 'string', 'max:255'],
            'descripcion' => ['nullable', 'string'],
        ]);

        $rutina->update($data);

        return response()->json([
            'ok' => true,
            'rutina' => $rutina,
        ]);
    }

    public function destroy(Request $request, $id)
    {
        $rutina = Rutina::where('user_id', $request->user()->id)->findOrFail($id);

        $rutina->delete();

        return response()->json(['ok' => true]);
    }

    public function index(Request $request)
    {
        if (! $request->user()) {
            return $this->demoRutinas();
        }

        return Rutina::where('user_id', $request->user()->id)
            ->withCount('ejercicios')
            ->latest()
            ->get();
    }

    public function show(Request $request, $id)
    {
        if (! $request->user()) {
            $rutina = Rutina::where('user_id', 1)
                ->with([
                    'ejercicios.ejercicio',
                    'ejercicios.ejercicio.musculoPrincipal',
                    'ejercicios.ejercicio.equipamiento',
                ])
                ->findOrFail($id);

            return response()->json($rutina);
        }

        $rutina = Rutina::where('user_id', $request->user()->id)
            ->with([
                'ejercicios.ejercicio',
                'ejercicios.ejercicio.musculoPrincipal',
                'ejercicios.ejercicio.equipamiento',
            ])
            ->findOrFail($id);

        return response()->json($rutina);
    }
}
