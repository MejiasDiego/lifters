<?php

namespace App\Http\Controllers;

use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\Rutina;
use App\Models\RutinaEjercicio;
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

    // Iniciar entreno sin auth (crea entreno con user_id temporal)
    public function iniciarParaGuest(Request $request)
    {
        $data = $request->validate([
            'rutina_id' => 'nullable|integer|exists:rutinas,id',
            'ejercicios' => 'nullable|array',
            'ejercicios.*.ejercicio_id' => 'required|integer|exists:ejercicios,id',
            'ejercicios.*.series' => 'nullable|integer|min:1|max:20',
            'ejercicios.*.repeticiones' => 'nullable|integer|min:1|max:999',
            'ejercicios.*.descanso' => 'nullable|integer|min:0|max:1200',
        ]);

        $entreno = Entreno::create([
            'rutina_id' => $data['rutina_id'] ?? null,
            'fecha_inicio' => now(),
            'estado' => 'en_progreso',
        ]);

        if (! empty($data['ejercicios'])) {
            foreach (array_values($data['ejercicios']) as $i => $ej) {
                EntrenoEjercicio::create([
                    'entreno_id' => $entreno->id,
                    'ejercicio_id' => $ej['ejercicio_id'],
                    'orden' => $i + 1,
                    'objetivo_series' => $ej['series'] ?? null,
                    'objetivo_repeticiones' => $ej['repeticiones'] ?? null,
                    'objetivo_descanso_s' => $ej['descanso'] ?? null,
                ]);
            }
        }

        $request->session()->put('entreno_temporal_id', $entreno->id);

        if (! empty($data['rutina_id'])) {
            $request->session()->put('rutina_para_copiar', $data['rutina_id']);
        }

        return response()->json([
            'ok' => true,
            'entreno_id' => $entreno->id,
        ]);
    }

    private function findEntrenoForRequest(Request $request, $id)
    {
        if ($request->user()) {
            return Entreno::where('user_id', $request->user()->id)->findOrFail($id);
        }

        $sessionId = $request->session()->get('entreno_temporal_id');
        if ((string) $sessionId !== (string) $id) {
            abort(404);
        }

        return Entreno::where('id', $id)->whereNull('user_id')->findOrFail($id);
    }

    // Terminar entreno sin auth (guardar ID para después de login)
    public function terminarParaGuest(Request $request, $id)
    {
        $entreno = $this->findEntrenoForRequest($request, $id)
            ->load('ejercicios.series');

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

        $request->session()->put('entreno_para_guardar', $id);

        return response()->json([
            'ok' => true,
            'redirigir_login' => true,
        ]);
    }

    // Guardar entreno demo desde localStorage y redirigir a login
    public function guardarDesdeDemo(Request $request)
    {
        $data = $request->validate([
            'startTime' => 'required|integer',
            'ejercicios' => 'nullable|array',
        ]);

        $request->session()->put('entreno_demo_data', $data);

        return response()->json([
            'ok' => true,
            'redirigir_login' => true,
        ]);
    }

    // Obtener entreno con ejercicios y series
    public function show(Request $request, $id)
    {
        $entreno = $this->findEntrenoForRequest($request, $id)
            ->load([
                'ejercicios.series',
                'ejercicios.ejercicio',
                'ejercicios.ejercicio.musculoPrincipal',
            ]);

        $entreno->volumen_total = $entreno->ejercicios
            ->flatMap(fn ($ejercicio) => $ejercicio->series)
            ->sum(fn ($serie) => (float) ($serie->peso ?? 0) * (int) ($serie->repeticiones ?? 0));

        $entreno->series_totales = $entreno->ejercicios
            ->sum(fn ($ejercicio) => $ejercicio->series->count());

        return response()->json($entreno);
    }

    // Añadir ejercicio durante el entreno
    public function addEjercicio(Request $request, $id)
    {
        $request->validate([
            'ejercicio_id' => 'required|integer|exists:ejercicios,id',
        ]);

        $entreno = $this->findEntrenoForRequest($request, $id);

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
        $entreno = $this->findEntrenoForRequest($request, $id);

        $entreno->update([
            'estado' => 'cancelado',
            'fecha_fin' => now(),
        ]);

        return response()->json(['status' => 'cancelado']);
    }

    public function destroy(Request $request, $id)
    {
        $entreno = $this->findEntrenoForRequest($request, $id);

        $entreno->delete();

        return response()->json(['ok' => true]);
    }
}
