<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\EjercicioController;
use App\Http\Controllers\RutinaEjercicioController;
use App\Http\Controllers\RutinaController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

Route::get('/ejercicios', [EjercicioController::class, 'index']);

Route::post('/rutinas/{rutina}/ejercicios', [RutinaEjercicioController::class, 'store']);

Route::post('/rutinas/{rutina}/ejercicios', [RutinaEjercicioController::class, 'store']);

Route::get('/rutinas', [RutinaController::class, 'index']);

Route::post('/rutinas', [RutinaController::class, 'store']);