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

Route::get('/elegirnuevoejercicio', function () {
    return view('elegirnuevoejercicio');
});

Route::get('/detalleEjercicio', function () {
    return view('detalleEjercicio');
});



require __DIR__.'/settings.php';
