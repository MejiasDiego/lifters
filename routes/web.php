<?php

use App\Http\Controllers\Auth\GoogleController;
use App\Http\Controllers\CalendarioController;
use App\Http\Controllers\EjercicioController;
use App\Http\Controllers\EntrenoController;
use App\Http\Controllers\ProfileApiController;
use App\Http\Controllers\RutinaController;
use App\Http\Controllers\RutinaEjercicioController;
use App\Http\Controllers\SerieEntrenoController;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;

Route::get('/auth/google', [GoogleController::class, 'redirect']);
Route::get('/auth/google/callback', [GoogleController::class, 'callback']);

Route::get('/', function () {
    return redirect('/entrenamiento');
})->name('home');

Route::get('/entrenamiento', function () {
    return view('entrenamiento');
});

Route::get('/calendario', function () {
    return view('calendario');
})->middleware('auth');

Route::get('/explorar-rutinas', function () {
    return view('explorar-rutinas');
});

Route::get('/rutina/{id}', function () {
    return view('ver-rutina');
});

Route::get('/detalle-ejercicio/{id}', function () {
    return view('detalle-ejercicio');
});

Route::get('/entreno-demo', function () {
    return view('entreno-demo');
});

Route::prefix('api')->group(function () {
    Route::get('/rutinas', [RutinaController::class, 'index']);
    Route::get('/rutinas/{id}', [RutinaController::class, 'show']);
    Route::post('/rutinas/{id}/copy', [RutinaController::class, 'copy']);
    Route::post('/rutinas/desde-demo', [RutinaController::class, 'copyFromDemo']);
    Route::post('/entrenos/iniciar', [EntrenoController::class, 'iniciarParaGuest']);
    Route::post('/entrenos/{id}/terminar-para-guest', [EntrenoController::class, 'terminarParaGuest']);
    Route::post('/entrenos/desde-demo', [EntrenoController::class, 'guardarDesdeDemo']);
    Route::get('/entrenos/{id}', [EntrenoController::class, 'show']);
    Route::post('/entrenos/{id}/ejercicios', [EntrenoController::class, 'addEjercicio']);
    Route::post('/entrenos/{id}/series', [SerieEntrenoController::class, 'store']);
    Route::patch('/entrenos/{id}/series/{serieId}', [SerieEntrenoController::class, 'update']);
    Route::delete('/entrenos/{id}/series/{serieId}', [SerieEntrenoController::class, 'destroy']);
    Route::post('/entrenos/{id}/terminar', [EntrenoController::class, 'terminar']);
    Route::post('/entrenos/{id}/cancelar', [EntrenoController::class, 'cancelar']);
    Route::delete('/entrenos/{id}', [EntrenoController::class, 'destroy']);
});

Route::get('/entreno/{id}', function () {
    return view('entreno');
});

Route::get('/entreno/{id}/agregar-ejercicio', function () {
    return view('entreno-agregar-ejercicio');
});

Route::middleware('auth')->group(function () {
    Route::get('dashboard', fn () => redirect('/entrenamiento'))->name('dashboard');

    Route::get('/perfil', function () {
        return view('perfil');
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

    Route::get('/detalleEjercicio', function () {
        return view('detalle-ejercicio');
    });

    Route::get('/entreno-temporal', function () {
        return view('entreno-temporal');
    });

    Route::get('/api/profile', [ProfileApiController::class, 'show']);
    Route::patch('/api/profile', [ProfileApiController::class, 'update']);
    Route::patch('/api/profile/password', [ProfileApiController::class, 'updatePassword']);
    Route::post('/api/profile/avatar', [ProfileApiController::class, 'uploadAvatar']);
    Route::delete('/api/profile/avatar', [ProfileApiController::class, 'deleteAvatar']);

    Route::prefix('api')->group(function () {
        Route::get('/ejercicios', [EjercicioController::class, 'index']);
        Route::get('/ejercicios/{id}', [EjercicioController::class, 'show']);

        Route::post('/rutinas', [RutinaController::class, 'store']);
        Route::post('/rutinas/{id}/copy', [RutinaController::class, 'copy']);
        Route::put('/rutinas/{id}', [RutinaController::class, 'update']);
        Route::delete('/rutinas/{id}', [RutinaController::class, 'destroy']);
        Route::post('/rutinas/{rutina}/ejercicios', [RutinaEjercicioController::class, 'store']);
        Route::put('/rutinas/{rutina}/ejercicios/reorder', [RutinaEjercicioController::class, 'reorder']);
        Route::patch('/rutinas/{rutina}/ejercicios/reorder', [RutinaEjercicioController::class, 'reorder']);
        Route::put('/rutinas/{rutina}/ejercicios/{rutinaEjercicioId}', [RutinaEjercicioController::class, 'update']);
        Route::patch('/rutinas/{rutina}/ejercicios/{rutinaEjercicioId}', [RutinaEjercicioController::class, 'update']);
        Route::delete('/rutinas/{rutina}/ejercicios/{rutinaEjercicioId}', [RutinaEjercicioController::class, 'destroy']);

        Route::post('/entrenos', [EntrenoController::class, 'store']);
        Route::get('/entrenos/activo', [EntrenoController::class, 'activo']);

        Route::get('/calendario/resumen', [CalendarioController::class, 'resumen']);
        Route::get('/calendario/dia/{date}', [CalendarioController::class, 'dia']);
    });
});

Route::get('/seleccionarUnidades', function () {
    return view('seleccionarUnidades');
});

Route::post('/guardar-unidades', function (Request $request) {
    $request->validate([
        'unidad_peso' => ['required', 'in:kg,lbs'],
        'unidad_distancia' => ['required', 'in:km,millas'],
        'unidad_medida' => ['required', 'in:cm,inches'],
    ]);

    $values = $request->only([
        'unidad_peso',
        'unidad_distancia',
        'unidad_medida',
    ]);

    session($values);

    if ($request->user()) {
        $request->user()->update($values);
    }

    return response()->json(['ok' => true]);
});

require __DIR__.'/settings.php';
