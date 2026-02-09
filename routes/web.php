<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    return Inertia::render('welcome', [
        'canRegister' => Features::enabled(Features::registration()),
    ]);
})->name('home');

Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

Route::get('/entrenamiento', function () {
    return view('entrenamiento');
});

Route::get('/seleccionarUnidades', function () {
    return view('seleccionarUnidades');
});

Route::get('/calendario', function () {
    return view('calendario');
});

Route::get('/crear-rutina', function () {
    return view('crearrutina');
});


Route::get('/agregar-ejercicio', function () {
    return view('agregar-ejercicio');
});


require __DIR__.'/settings.php';
