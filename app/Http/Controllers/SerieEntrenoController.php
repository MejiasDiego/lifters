<?php

namespace App\Http\Controllers;

use App\Models\SerieEntreno;
use Illuminate\Http\Request;

class SerieEntrenoController extends Controller
{
    public function store(Request $request, $entrenoId)
    {
        $request->validate([
            'entreno_ejercicio_id' => 'required|integer',
            'peso' => 'nullable|numeric',
            'repeticiones' => 'nullable|integer'
        ]);

        // Obtener orden de la serie
        $orden = SerieEntreno::where('entreno_ejercicio_id', $request->entreno_ejercicio_id)->count() + 1;

        $serie = SerieEntreno::create([
            'entreno_ejercicio_id' => $request->entreno_ejercicio_id,
            'peso' => $request->peso,
            'repeticiones' => $request->repeticiones,
            'orden' => $orden
        ]);

        return response()->json($serie);
    }
}
