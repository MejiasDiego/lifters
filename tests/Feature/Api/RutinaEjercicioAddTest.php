<?php

use App\Models\Ejercicio;
use App\Models\Equipamiento;
use App\Models\Musculo;
use App\Models\Rutina;
use App\Models\RutinaEjercicio;
use App\Models\User;

test('exercise can be appended to routine with granular add endpoint', function () {
    $user = User::factory()->create();

    $musculo = Musculo::query()->create(['nombre' => 'Biceps test']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Mancuerna test']);

    $ejercicioA = Ejercicio::query()->create([
        'nombre' => 'Curl A',
        'slug' => 'curl-a-add',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $ejercicioB = Ejercicio::query()->create([
        'nombre' => 'Curl B',
        'slug' => 'curl-b-add',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $rutina = Rutina::query()->create([
        'nombre' => 'Rutina add',
        'descripcion' => null,
        'user_id' => $user->id,
    ]);

    RutinaEjercicio::query()->create([
        'rutina_id' => $rutina->id,
        'ejercicio_id' => $ejercicioA->id,
        'orden' => 1,
        'series' => 3,
        'repeticiones' => '10',
        'descanso' => 90,
    ]);

    $response = $this->actingAs($user)->postJson(
        "/api/rutinas/{$rutina->id}/ejercicios/add",
        ['ejercicio_id' => $ejercicioB->id],
    );

    $response->assertOk();

    $last = $rutina->ejercicios()->orderByDesc('orden')->first();
    expect($last->ejercicio_id)->toBe($ejercicioB->id);
    expect($last->orden)->toBe(2);
    expect($last->series)->toBe(3);
    expect($last->repeticiones)->toBe('10');
    expect($last->descanso)->toBe(90);
});
