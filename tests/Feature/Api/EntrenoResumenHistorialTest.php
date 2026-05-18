<?php

use App\Models\Ejercicio;
use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\Equipamiento;
use App\Models\Musculo;
use App\Models\Rutina;
use App\Models\RutinaEjercicio;
use App\Models\SeriesEntreno;
use App\Models\User;

test('workout summary keeps historical exercises even if routine is modified later', function () {
    $user = User::factory()->create();

    $musculo = Musculo::query()->create(['nombre' => 'Pecho hist']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Banco hist']);

    $ejercicio = Ejercicio::query()->create([
        'nombre' => 'Press historial',
        'slug' => 'press-historial-test',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $rutina = Rutina::query()->create([
        'nombre' => 'Rutina historial',
        'descripcion' => null,
        'user_id' => $user->id,
    ]);

    RutinaEjercicio::query()->create([
        'rutina_id' => $rutina->id,
        'ejercicio_id' => $ejercicio->id,
        'orden' => 1,
        'series' => 4,
        'repeticiones' => '8',
        'descanso' => 120,
    ]);

    $entreno = Entreno::query()->create([
        'user_id' => $user->id,
        'rutina_id' => $rutina->id,
        'fecha_inicio' => now()->subHours(2),
        'fecha_fin' => now()->subHour(),
        'duracion' => 3600,
        'volumen_total' => 1000,
        'series_totales' => 1,
        'estado' => 'completado',
    ]);

    $snapshot = EntrenoEjercicio::query()->create([
        'entreno_id' => $entreno->id,
        'ejercicio_id' => $ejercicio->id,
        'orden' => 1,
        'objetivo_series' => 4,
        'objetivo_repeticiones' => '8',
        'objetivo_descanso_s' => 120,
    ]);

    SeriesEntreno::query()->create([
        'entreno_ejercicio_id' => $snapshot->id,
        'peso' => 50,
        'repeticiones' => 8,
        'orden' => 1,
        'completada' => true,
    ]);

    $rutina->ejercicios()->delete();

    $response = $this->actingAs($user)->getJson("/api/entrenos/{$entreno->id}/resumen");

    $response->assertOk();
    $response->assertJsonPath('ejercicios.0.ejercicio_id', $ejercicio->id);
    $response->assertJsonPath('ejercicios.0.objetivo_series', 4);
    $response->assertJsonPath('ejercicios.0.series.0.peso', 50);
});
