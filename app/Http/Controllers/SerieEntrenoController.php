<?php

namespace App\Http\Controllers;

use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\SeriesEntreno;
use Illuminate\Http\Request;

class SerieEntrenoController extends Controller
{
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

    public function store(Request $request, $entrenoId)
    {
        $entreno = $this->findEntrenoForRequest($request, $entrenoId);

        $data = $request->validate([
            'entreno_ejercicio_id' => 'required|integer',
            'peso' => 'nullable|numeric',
            'repeticiones' => 'nullable|integer',
            'completada' => 'nullable|boolean',
        ]);

        $entrenoEjercicio = EntrenoEjercicio::where('entreno_id', $entreno->id)
            ->findOrFail($request->entreno_ejercicio_id);

        // Obtener orden de la serie
        $orden = SeriesEntreno::where('entreno_ejercicio_id', $entrenoEjercicio->id)->count() + 1;

        $serie = SeriesEntreno::create([
            'entreno_ejercicio_id' => $entrenoEjercicio->id,
            'peso' => $data['peso'] ?? null,
            'repeticiones' => $data['repeticiones'] ?? null,
            'orden' => $orden,
            'completada' => (bool) ($data['completada'] ?? false),
        ]);

        if ($serie->completada && ($serie->peso === null || $serie->repeticiones === null)) {
            $serie->delete();

            return response()->json([
                'message' => 'Para marcar una serie como completada debes indicar peso y repeticiones.',
            ], 422);
        }

        return response()->json($serie);
    }

    public function update(Request $request, $entrenoId, $serieId)
    {
        $entreno = $this->findEntrenoForRequest($request, $entrenoId);

        $data = $request->validate([
            'peso' => 'nullable|numeric',
            'repeticiones' => 'nullable|integer|min:1',
            'completada' => 'nullable|boolean',
        ]);

        $serie = SeriesEntreno::query()
            ->whereHas('entrenoEjercicio', function ($query) use ($entreno) {
                $query->where('entreno_id', $entreno->id);
            })
            ->findOrFail($serieId);

        $payload = [
            'peso' => array_key_exists('peso', $data) ? $data['peso'] : $serie->peso,
            'repeticiones' => array_key_exists('repeticiones', $data) ? $data['repeticiones'] : $serie->repeticiones,
            'completada' => array_key_exists('completada', $data) ? (bool) $data['completada'] : (bool) $serie->completada,
        ];

        if ($payload['completada'] && ($payload['peso'] === null || $payload['repeticiones'] === null)) {
            return response()->json([
                'message' => 'Para marcar una serie como completada debes indicar peso y repeticiones.',
            ], 422);
        }

        $serie->update($payload);

        return response()->json($serie->fresh());
    }

    public function destroy(Request $request, $entrenoId, $serieId)
    {
        $entreno = $this->findEntrenoForRequest($request, $entrenoId);

        $serie = SeriesEntreno::query()
            ->whereHas('entrenoEjercicio', function ($query) use ($entreno) {
                $query->where('entreno_id', $entreno->id);
            })
            ->findOrFail($serieId);

        $entrenoEjercicioId = $serie->entreno_ejercicio_id;
        $serie->delete();

        $remaining = SeriesEntreno::query()
            ->where('entreno_ejercicio_id', $entrenoEjercicioId)
            ->orderBy('orden')
            ->get();

        foreach ($remaining as $index => $item) {
            $newOrder = $index + 1;
            if ((int) $item->orden !== $newOrder) {
                $item->update(['orden' => $newOrder]);
            }
        }

        return response()->json([
            'ok' => true,
            'message' => 'Serie eliminada correctamente.',
        ]);
    }
}
