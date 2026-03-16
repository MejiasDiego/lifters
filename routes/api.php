<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\EjercicioController;
use App\Http\Controllers\RutinaEjercicioController;
use App\Http\Controllers\RutinaController;
use App\Http\Controllers\ListaDeEjerciciosController;
use App\Http\Controllers\EntrenoController;
use App\Http\Controllers\SerieEntrenoController;
use App\Http\Controllers\UserController;
use App\Models\RutinaEjercicio;
use App\Models\Rutina;

// Auth
Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::middleware('auth:sanctum')->group(function () {
    Route::post('/user/unidades', [UserController::class, 'guardarUnidades']);
    Route::post('/entrenos', [EntrenoController::class, 'store']);
});

// Ejercicios
Route::get('/ejercicios', [EjercicioController::class, 'index']);
Route::get('/ejercicios/{id}', [EjercicioController::class, 'show']);

// Músculos
Route::get('/musculos/{id}', function ($id) {
    return \App\Models\Musculo::findOrFail($id);
});

// Rutinas
Route::get('/rutinas', [RutinaController::class, 'index']);
Route::post('/rutinas', [RutinaController::class, 'store']);
Route::get('/rutinas/{id}', [RutinaController::class, 'show']);
Route::post('/rutinas/{rutina}/ejercicios', [RutinaEjercicioController::class, 'store']);

// Entrenos
Route::get('/entrenos/{id}', [EntrenoController::class, 'show']);
Route::post('/entrenos/{id}/ejercicios', [EntrenoController::class, 'addEjercicio']);
Route::post('/entrenos/{id}/series', [SerieEntrenoController::class, 'store']);
Route::post('/entrenos/{id}/terminar', [EntrenoController::class, 'terminar']);
Route::post('/entrenos/{id}/cancelar', [EntrenoController::class, 'cancelar']);

// Historial y progreso
Route::get('/historial-ejercicio/{id}', function ($id) {
    return RutinaEjercicio::where('ejercicio_id', $id)
        ->orderBy('created_at', 'desc')
        ->get();
});

Route::get('/progreso-ejercicio/{id}', function ($id) {
    return \App\Models\RutinaEjercicio::where('ejercicio_id', $id)
        ->orderBy('created_at')
        ->get();
});