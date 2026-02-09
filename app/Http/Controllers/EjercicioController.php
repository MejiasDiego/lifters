<?php

namespace App\Http\Controllers;

use App\Models\Ejercicio;

class EjercicioController extends Controller
{
    public function index()
    {
        $ejercicios = Ejercicio::with(['musculoPrincipal', 'equipamiento'])->get();

        return response()->json($ejercicios);
    }
}
