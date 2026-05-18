<?php

use App\Models\Ejercicio;
use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\Equipamiento;
use App\Models\Musculo;
use App\Models\Rutina;
use App\Models\SeriesEntreno;
use App\Models\User;

test('completed workout summary endpoint returns exercise snapshot and series', function () {
    $user = User::factory()->create();

    $musculo = Musculo::query()->create(['nombre' => 'Espalda test']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Barra test']);

    $ejercicio = Ejercicio::query()->create([
        'nombre' => 'Remo test',
        'slug' => 'remo-resumen-test',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $rutina = Rutina::query()->create([
        'nombre' => 'Rutina resumen',
        'descripcion' => null,
        'user_id' => $user->id,
    ]);

    $entreno = Entreno::query()->create([
        'user_id' => $user->id,
        'rutina_id' => $rutina->id,
        'fecha_inicio' => now()->subHour(),
        'fecha_fin' => now()->subMinutes(10),
        'duracion' => 3000,
        'volumen_total' => 1200,
        'series_totales' => 3,
        'estado' => 'completado',
    ]);

    $entrenoEjercicio = EntrenoEjercicio::query()->create([
        'entreno_id' => $entreno->id,
        'ejercicio_id' => $ejercicio->id,
        'orden' => 1,
        'objetivo_series' => 3,
        'objetivo_repeticiones' => '10',
        'objetivo_descanso_s' => 90,
    ]);

    SeriesEntreno::query()->create([
        'entreno_ejercicio_id' => $entrenoEjercicio->id,
        'peso' => 40,
        'repeticiones' => 10,
        'orden' => 1,
        'completada' => true,
    ]);

    $response = $this->actingAs($user)->getJson("/api/entrenos/{$entreno->id}/resumen");

    $response->assertOk();
    $response->assertJsonPath('id', $entreno->id);
    $response->assertJsonPath('rutina.id', $rutina->id);
    $response->assertJsonPath('ejercicios.0.ejercicio_id', $ejercicio->id);
    $response->assertJsonPath('ejercicios.0.objetivo_series', 3);
    $response->assertJsonPath('ejercicios.0.series.0.peso', 40);
    $response->assertJsonPath('ejercicios.0.series.0.completada', true);
});
