<?php

namespace App\Http\Controllers;

use App\Models\Rutina;
use App\Models\RutinaEjercicio;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class RutinaController extends Controller
{
    private function predeterminadas()
    {
        return \App\Models\Rutina::where('is_recomendada', true)
            ->withCount('ejercicios')
            ->latest()
            ->get()
            ->map(function ($r) {
                return [
                    'id' => $r->id,
                    'nombre' => $r->nombre,
                    'descripcion' => $r->descripcion,
                    'user_id' => $r->user_id,
                    'ejercicios_count' => $r->ejercicios_count,
                    'es_recomendada' => true,
                ];
            });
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

    public function copy(Request $request, $id)
    {
        $rutinaFuente = Rutina::where('user_id', 1)->findOrFail($id);

        if (! $request->user()) {
            $request->session()->put('rutina_para_copiar', $id);

            return response()->json([
                'ok' => true,
                'redirigir_login' => true,
            ]);
        }

        $nuevaRutina = DB::transaction(function () use ($request, $rutinaFuente) {
            $rutina = Rutina::create([
                'nombre' => $rutinaFuente->nombre,
                'descripcion' => $rutinaFuente->descripcion,
                'user_id' => $request->user()->id,
            ]);

            $ejerciciosFuente = RutinaEjercicio::where('rutina_id', $rutinaFuente->id)
                ->orderBy('orden')
                ->get();

            foreach ($ejerciciosFuente as $index => $ejercicio) {
                RutinaEjercicio::create([
                    'rutina_id' => $rutina->id,
                    'ejercicio_id' => $ejercicio->ejercicio_id,
                    'orden' => $index + 1,
                    'series' => $ejercicio->series,
                    'repeticiones' => $ejercicio->repeticiones,
                    'peso' => $ejercicio->peso,
                    'descanso' => $ejercicio->descanso,
                    'notas' => $ejercicio->notas,
                ]);
            }

            return $rutina;
        });

        return response()->json([
            'ok' => true,
            'rutina_id' => $nuevaRutina->id,
        ]);
    }

    public function copyFromDemo(Request $request)
    {
        $data = $request->validate([
            'rutinaId' => 'required|integer',
        ]);

        $request->session()->put('rutina_demo_data', $data);

        return response()->json([
            'ok' => true,
            'redirigir_login' => true,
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
        try {
            $rutina = Rutina::where('user_id', $request->user()->id)->findOrFail($id);

            \DB::transaction(function () use ($rutina) {
                \App\Models\Entreno::where('rutina_id', $rutina->id)
                    ->update(['rutina_id' => $rutina->nombre]);

                $rutina->ejercicios()->delete();
                $rutina->delete();
            });

            return response()->json(['ok' => true]);
        } catch (\Exception $e) {
            \Log::error('Error borrando rutina: '.$e->getMessage());

            return response()->json([
                'ok' => false,
                'message' => 'Error al borrar la rutina',
            ], 500);
        }
    }

    public function index(Request $request)
    {
        if (! $request->user()) {
            return $this->predeterminadas();
        }

        $rutinasUsuario = Rutina::where('user_id', $request->user()->id)
            ->withCount('ejercicios')
            ->latest()
            ->get();

        $nombresUsuario = $rutinasUsuario->pluck('nombre')->toArray();

        $predeterminadas = \App\Models\Rutina::where('is_recomendada', true)
            ->whereNotIn('nombre', $nombresUsuario)
            ->withCount('ejercicios')
            ->latest()
            ->get()
            ->map(function ($r) {
                return [
                    'id' => $r->id,
                    'nombre' => $r->nombre,
                    'descripcion' => $r->descripcion,
                    'user_id' => $r->user_id,
                    'ejercicios_count' => $r->ejercicios_count,
                    'es_recomendada' => true,
                ];
            })
            ->values();

        return response()->json([
            'rutinas' => $rutinasUsuario,
            'rutinas_predeterminadas' => $predeterminadas,
        ]);
    }

    public function show(Request $request, $id)
    {
        if (! $request->user()) {
            $rutina = Rutina::where(function ($q) {
                $q->where('user_id', 1)
                    ->orWhere('is_recomendada', true);
            })
                ->with([
                    'ejercicios.ejercicio',
                    'ejercicios.ejercicio.musculoPrincipal',
                    'ejercicios.ejercicio.equipamiento',
                ])
                ->findOrFail($id);

            $data = $rutina->toArray();
            $data['es_recomendada'] = (bool) $rutina->is_recomendada;

            return response()->json($data);
        }

        $rutina = Rutina::where('user_id', $request->user()->id)
            ->with([
                'ejercicios.ejercicio',
                'ejercicios.ejercicio.musculoPrincipal',
                'ejercicios.ejercicio.equipamiento',
            ])
            ->findOrFail($id);

        $data = $rutina->toArray();
        $data['es_recomendada'] = (bool) $rutina->is_recomendada;

        return response()->json($data);
    }
}
