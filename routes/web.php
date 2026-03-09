<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;
use Laravel\Fortify\Features;

Route::get('/', function () {
    if (!auth()->check()) {
        return redirect('/seleccionarUnidades');
    }

    return redirect('/entrenamiento');
});


Route::middleware(['auth', 'verified'])->group(function () {
    Route::get('dashboard', function () {
        return Inertia::render('dashboard');
    })->name('dashboard');
});

Route::get('/entrenamiento', function () {
    return view('entrenamiento');
});

Route::get('/seleccionarUnidades', function () {
    if (auth()->check()) {
        return redirect('/entrenamiento');
    }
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

Route::get('/elegirnuevoejercicio', function () {
    return view('elegirnuevoejercicio');
});

Route::get('/explorar-rutinas', function () {
    return view('explorar-rutinas');
});

Route::get('/detalleEjercicio', function () {
    return view('detalleEjercicio');
});

Route::get('/rutina/{id}', function () {
    return view('ver-rutina');
});

Route::get('/entreno/{id}', function () {
    return view('entreno');
});

Route::get('/detalle-ejercicio/{id}', function () {
    return view('detalle-ejercicio');
});

Route::get('/entreno/{id}/agregar-ejercicio', function () {
    return view('entreno-agregar-ejercicio');
});


require __DIR__.'/settings.php';
