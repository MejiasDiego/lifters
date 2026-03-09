<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;

class UserController extends Controller
{
   public function guardarUnidades(Request $request)
{
    $user = auth()->user();

    $user->update([
        'unidad_peso' => $request->unidad_peso,
        'unidad_distancia' => $request->unidad_distancia,
        'unidad_medida' => $request->unidad_medida,
    ]);

    return response()->json(['ok' => true]);
}

}
