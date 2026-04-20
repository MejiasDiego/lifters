<?php

use App\Models\Ejercicio;
use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\Equipamiento;
use App\Models\Musculo;
use App\Models\SeriesEntreno;
use App\Models\User;

test('series can be updated and completion flag is persisted', function () {
    $user = User::factory()->create();
    $musculo = Musculo::query()->create(['nombre' => 'Pierna test']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Mancuerna test']);
    $ejercicio = Ejercicio::query()->create([
        'nombre' => 'Zancadas test',
        'slug' => 'zancadas-test',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $entreno = Entreno::query()->create([
        'user_id' => $user->id,
        'rutina_id' => null,
        'fecha_inicio' => now()->subMinutes(10),
        'estado' => 'en_progreso',
    ]);

    $entrenoEjercicio = EntrenoEjercicio::query()->create([
        'entreno_id' => $entreno->id,
        'ejercicio_id' => $ejercicio->id,
        'orden' => 1,
    ]);

    $serie = SeriesEntreno::query()->create([
        'entreno_ejercicio_id' => $entrenoEjercicio->id,
        'peso' => 40,
        'repeticiones' => 10,
        'orden' => 1,
        'completada' => false,
    ]);

    $response = $this->actingAs($user)->patchJson(
        "/api/entrenos/{$entreno->id}/series/{$serie->id}",
        [
            'peso' => 42.5,
            'repeticiones' => 9,
            'completada' => true,
        ],
    );

    $response->assertOk();
    $response->assertJsonPath('peso', 42.5);
    $response->assertJsonPath('repeticiones', 9);
    $response->assertJsonPath('completada', true);
});

test('cannot mark completed if peso or repeticiones are missing', function () {
    $user = User::factory()->create();
    $musculo = Musculo::query()->create(['nombre' => 'Espalda test']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Polea test']);
    $ejercicio = Ejercicio::query()->create([
        'nombre' => 'Remo test',
        'slug' => 'remo-test',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $entreno = Entreno::query()->create([
        'user_id' => $user->id,
        'rutina_id' => null,
        'fecha_inicio' => now()->subMinutes(10),
        'estado' => 'en_progreso',
    ]);

    $entrenoEjercicio = EntrenoEjercicio::query()->create([
        'entreno_id' => $entreno->id,
        'ejercicio_id' => $ejercicio->id,
        'orden' => 1,
    ]);

    $serie = SeriesEntreno::query()->create([
        'entreno_ejercicio_id' => $entrenoEjercicio->id,
        'peso' => null,
        'repeticiones' => 10,
        'orden' => 1,
        'completada' => false,
    ]);

    $response = $this->actingAs($user)->patchJson(
        "/api/entrenos/{$entreno->id}/series/{$serie->id}",
        [
            'completada' => true,
        ],
    );

    $response->assertStatus(422);
});
