<?php

namespace App\Http\Controllers;

use App\Models\Rutina;
use Illuminate\Http\Request;

class RutinaController extends Controller
{
    public function store(Request $request)
    {
        $request->validate([
            'nombre' => 'required|string|max:255',
            'descripcion' => 'nullable|string',
            'user_id' => 'required|integer'
        ]);

        $rutina = Rutina::create([
            'nombre' => $request->nombre,
            'descripcion' => $request->descripcion,
            'user_id' => $request->user_id
        ]);

        return response()->json([
            'ok' => true,
            'rutina_id' => $rutina->id
        ]);
    }
    public function index()
{
    return Rutina::withCount('ejercicios')->get();
}


public function show($id)
{
    $rutina = Rutina::with([
        'ejercicios.ejercicio',
        'ejercicios.ejercicio.musculoPrincipal'
    ])->findOrFail($id);

    return response()->json($rutina);
}

}
