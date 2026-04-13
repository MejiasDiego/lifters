<?php

use App\Models\Ejercicio;
use App\Models\Equipamiento;
use App\Models\Musculo;
use App\Models\Rutina;
use App\Models\RutinaEjercicio;
use App\Models\User;

test('starting workout from routine copies objective fields into entreno exercises', function () {
    $user = User::factory()->create();

    $musculo = Musculo::query()->create(['nombre' => 'Pecho Test']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Barra Test']);

    $ejercicioA = Ejercicio::query()->create([
        'nombre' => 'Press banca test',
        'slug' => 'press-banca-test',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $ejercicioB = Ejercicio::query()->create([
        'nombre' => 'Aperturas test',
        'slug' => 'aperturas-test',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $rutina = Rutina::query()->create([
        'nombre' => 'Rutina objetivos',
        'descripcion' => 'Rutina para validar objetivos',
        'user_id' => $user->id,
    ]);

    RutinaEjercicio::query()->create([
        'rutina_id' => $rutina->id,
        'ejercicio_id' => $ejercicioA->id,
        'orden' => 1,
        'series' => 4,
        'repeticiones' => '10',
        'peso' => null,
        'descanso' => 90,
    ]);

    RutinaEjercicio::query()->create([
        'rutina_id' => $rutina->id,
        'ejercicio_id' => $ejercicioB->id,
        'orden' => 2,
        'series' => 3,
        'repeticiones' => '12',
        'peso' => null,
        'descanso' => 120,
    ]);

    $createResponse = $this->actingAs($user)->postJson('/api/entrenos', [
        'rutina_id' => $rutina->id,
        'ejercicios' => [$ejercicioA->id],
    ]);

    $createResponse->assertOk();

    $entrenoId = $createResponse->json('entreno_id');

    $showResponse = $this->actingAs($user)->getJson("/api/entrenos/{$entrenoId}");
    $showResponse->assertOk();

    $items = collect($showResponse->json('ejercicios'))->sortBy('orden')->values();

    expect($items)->toHaveCount(2);

    expect($items[0]['objetivo_series'])->toBe(4);
    expect($items[0]['objetivo_repeticiones'])->toBe('10');
    expect($items[0]['objetivo_descanso_s'])->toBe(90);

    expect($items[1]['objetivo_series'])->toBe(3);
    expect($items[1]['objetivo_repeticiones'])->toBe('12');
    expect($items[1]['objetivo_descanso_s'])->toBe(120);
});
