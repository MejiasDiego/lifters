<?php

namespace App\Http\Controllers;

use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\SeriesEntreno;
use Illuminate\Http\Request;

class SerieEntrenoController extends Controller
{
    public function store(Request $request, $entrenoId)
    {
        $entreno = Entreno::where('user_id', $request->user()->id)->findOrFail($entrenoId);

        $request->validate([
            'entreno_ejercicio_id' => 'required|integer',
            'peso' => 'nullable|numeric',
            'repeticiones' => 'nullable|integer',
        ]);

        $entrenoEjercicio = EntrenoEjercicio::where('entreno_id', $entreno->id)
            ->findOrFail($request->entreno_ejercicio_id);

        // Obtener orden de la serie
        $orden = SeriesEntreno::where('entreno_ejercicio_id', $entrenoEjercicio->id)->count() + 1;

        $serie = SeriesEntreno::create([
            'entreno_ejercicio_id' => $entrenoEjercicio->id,
            'peso' => $request->peso,
            'repeticiones' => $request->repeticiones,
            'orden' => $orden,
        ]);

        return response()->json($serie);
    }
}
