<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\EjercicioController;
use App\Http\Controllers\RutinaEjercicioController;
use App\Http\Controllers\RutinaController;
use App\Http\Controllers\EntrenoController;
use App\Http\Controllers\SerieEntrenoController;


Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/ejercicios', [EjercicioController::class, 'index']);

Route::post('/rutinas/{rutina}/ejercicios', [RutinaEjercicioController::class, 'store']);

Route::post('/rutinas/{rutina}/ejercicios', [RutinaEjercicioController::class, 'store']);

Route::get('/rutinas', [RutinaController::class, 'index']);

Route::post('/rutinas', [RutinaController::class, 'store']);

Route::get('/rutinas/{id}', [RutinaController::class, 'show']);

Route::post('/entrenos', [EntrenoController::class, 'store']); 

Route::get('/entrenos/{id}', [EntrenoController::class, 'show']); 

Route::post('/entrenos/{id}/ejercicios', [EntrenoController::class, 'addEjercicio']); Route::post('/entrenos/{id}/series', [SerieEntrenoController::class, 'store']); Route::post('/entrenos/{id}/terminar', [EntrenoController::class, 'terminar']); Route::post('/entrenos/{id}/cancelar', [EntrenoController::class, 'cancelar']);

Route::get('/ejercicios/{id}', [EjercicioController::class, 'show']);

Route::post('/user/unidades', [UserController::class, 'guardarUnidades'])
    ->middleware('auth:sanctum');

    Route::middleware('auth:sanctum')->post('/entrenos', [EntrenoController::class, 'store']);
