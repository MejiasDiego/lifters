<?php

use App\Models\Ejercicio;
use App\Models\Equipamiento;
use App\Models\Musculo;
use App\Models\Rutina;
use App\Models\RutinaEjercicio;
use App\Models\User;

test('rutina ejercicios can be reordered with granular endpoint', function () {
    $user = User::factory()->create();

    $musculo = Musculo::query()->create(['nombre' => 'Hombro test']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Mancuerna test']);

    $ejercicioA = Ejercicio::query()->create([
        'nombre' => 'Press A',
        'slug' => 'press-a',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $ejercicioB = Ejercicio::query()->create([
        'nombre' => 'Press B',
        'slug' => 'press-b',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $rutina = Rutina::query()->create([
        'nombre' => 'Rutina reorder',
        'descripcion' => null,
        'user_id' => $user->id,
    ]);

    $a = RutinaEjercicio::query()->create([
        'rutina_id' => $rutina->id,
        'ejercicio_id' => $ejercicioA->id,
        'orden' => 1,
        'series' => 3,
        'repeticiones' => '10',
        'descanso' => 90,
    ]);

    $b = RutinaEjercicio::query()->create([
        'rutina_id' => $rutina->id,
        'ejercicio_id' => $ejercicioB->id,
        'orden' => 2,
        'series' => 3,
        'repeticiones' => '10',
        'descanso' => 90,
    ]);

    $response = $this->actingAs($user)->patchJson(
        "/api/rutinas/{$rutina->id}/ejercicios/reorder",
        [
            'orden' => [$b->id, $a->id],
        ],
    );

    $response->assertOk();

    $ordered = $rutina->ejercicios()->orderBy('orden')->pluck('id')->all();
    expect($ordered)->toBe([$b->id, $a->id]);
});

test('rutina ejercicio update converts legacy reps range into first integer', function () {
    $user = User::factory()->create();

    $musculo = Musculo::query()->create(['nombre' => 'Pecho test']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Barra test']);

    $ejercicio = Ejercicio::query()->create([
        'nombre' => 'Press test',
        'slug' => 'press-test',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $rutina = Rutina::query()->create([
        'nombre' => 'Rutina reps',
        'descripcion' => null,
        'user_id' => $user->id,
    ]);

    $item = RutinaEjercicio::query()->create([
        'rutina_id' => $rutina->id,
        'ejercicio_id' => $ejercicio->id,
        'orden' => 1,
        'series' => 3,
        'repeticiones' => '8-10',
        'descanso' => 90,
    ]);

    $response = $this->actingAs($user)->patchJson(
        "/api/rutinas/{$rutina->id}/ejercicios/{$item->id}",
        [
            'repeticiones' => '8-10',
            'series' => 4,
            'descanso' => 120,
        ],
    );

    $response->assertOk();

    $item->refresh();
    expect($item->repeticiones)->toBe('8');
    expect($item->series)->toBe(4);
    expect($item->descanso)->toBe(120);
});

test('rutina ejercicio can be deleted and remaining items are reordered', function () {
    $user = User::factory()->create();

    $musculo = Musculo::query()->create(['nombre' => 'Pierna test']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Maquina test']);

    $ejercicioA = Ejercicio::query()->create([
        'nombre' => 'Ej A',
        'slug' => 'ej-a',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $ejercicioB = Ejercicio::query()->create([
        'nombre' => 'Ej B',
        'slug' => 'ej-b',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $rutina = Rutina::query()->create([
        'nombre' => 'Rutina delete',
        'descripcion' => null,
        'user_id' => $user->id,
    ]);

    $a = RutinaEjercicio::query()->create([
        'rutina_id' => $rutina->id,
        'ejercicio_id' => $ejercicioA->id,
        'orden' => 1,
        'series' => 3,
        'repeticiones' => '10',
        'descanso' => 90,
    ]);

    $b = RutinaEjercicio::query()->create([
        'rutina_id' => $rutina->id,
        'ejercicio_id' => $ejercicioB->id,
        'orden' => 2,
        'series' => 3,
        'repeticiones' => '10',
        'descanso' => 90,
    ]);

    $response = $this->actingAs($user)->deleteJson(
        "/api/rutinas/{$rutina->id}/ejercicios/{$a->id}",
    );

    $response->assertOk();

    expect(RutinaEjercicio::query()->find($a->id))->toBeNull();

    $b->refresh();
    expect($b->orden)->toBe(1);
});
