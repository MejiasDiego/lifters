<?php

use App\Models\Ejercicio;
use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\Equipamiento;
use App\Models\Musculo;
use App\Models\SeriesEntreno;
use App\Models\User;
use Carbon\Carbon;

test('ejercicio metrics endpoint requires authentication', function () {
    $musculo = Musculo::query()->create(['nombre' => 'Test Musculo']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Test Equip']);
    $ejercicio = Ejercicio::query()->create([
        'nombre' => 'Test Ejercicio',
        'slug' => 'test-ejercicio-auth',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $response = $this->getJson("/api/ejercicios/{$ejercicio->id}");

    $response->assertStatus(401);
});

test('ejercicio metrics only include data from authenticated user', function () {
    $userA = User::factory()->create();
    $userB = User::factory()->create();
    $musculo = Musculo::query()->create(['nombre' => 'Test Musculo']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Test Equip']);
    $ejercicio = Ejercicio::query()->create([
        'nombre' => 'Test Ejercicio',
        'slug' => 'test-ejercicio-ownership',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $createData = function (User $user, float $peso) use ($ejercicio) {
        $start = Carbon::now()->subDays(2);

        $entreno = Entreno::create([
            'user_id' => $user->id,
            'rutina_id' => null,
            'fecha_inicio' => $start,
            'fecha_fin' => $start->copy()->addMinutes(40),
            'duracion' => 2400,
            'volumen_total' => 0,
            'series_totales' => 0,
            'estado' => 'completado',
        ]);

        $entrenoEjercicio = EntrenoEjercicio::create([
            'entreno_id' => $entreno->id,
            'ejercicio_id' => $ejercicio->id,
            'orden' => 1,
        ]);

        SeriesEntreno::create([
            'entreno_ejercicio_id' => $entrenoEjercicio->id,
            'peso' => $peso,
            'repeticiones' => 8,
            'orden' => 1,
        ]);

        $entreno->update([
            'volumen_total' => (int) ($peso * 8),
            'series_totales' => 1,
        ]);
    };

    $createData($userA, 50);
    $createData($userB, 120);

    $response = $this->actingAs($userA)->getJson("/api/ejercicios/{$ejercicio->id}");
    $response->assertOk();

    $json = $response->json();

    expect($json['record']['mayor_peso'])->toContain('50');
    expect($json['record']['mayor_peso'])->not->toContain('120');
});

test('ejercicio metrics range filter works', function () {
    $user = User::factory()->create();
    $musculo = Musculo::query()->create(['nombre' => 'Test Musculo']);
    $equipamiento = Equipamiento::query()->create(['nombre' => 'Test Equip']);
    $ejercicio = Ejercicio::query()->create([
        'nombre' => 'Test Ejercicio',
        'slug' => 'test-ejercicio-range',
        'musculo_principal_id' => $musculo->id,
        'equipamiento_id' => $equipamiento->id,
    ]);

    $recentStart = Carbon::now()->subDays(3);
    $oldStart = Carbon::now()->subDays(45);

    $recentEntreno = Entreno::create([
        'user_id' => $user->id,
        'rutina_id' => null,
        'fecha_inicio' => $recentStart,
        'fecha_fin' => $recentStart->copy()->addMinutes(30),
        'duracion' => 1800,
        'volumen_total' => 0,
        'series_totales' => 0,
        'estado' => 'completado',
    ]);

    $oldEntreno = Entreno::create([
        'user_id' => $user->id,
        'rutina_id' => null,
        'fecha_inicio' => $oldStart,
        'fecha_fin' => $oldStart->copy()->addMinutes(30),
        'duracion' => 1800,
        'volumen_total' => 0,
        'series_totales' => 0,
        'estado' => 'completado',
    ]);

    $recentEE = EntrenoEjercicio::create([
        'entreno_id' => $recentEntreno->id,
        'ejercicio_id' => $ejercicio->id,
        'orden' => 1,
    ]);

    $oldEE = EntrenoEjercicio::create([
        'entreno_id' => $oldEntreno->id,
        'ejercicio_id' => $ejercicio->id,
        'orden' => 1,
    ]);

    SeriesEntreno::create([
        'entreno_ejercicio_id' => $recentEE->id,
        'peso' => 60,
        'repeticiones' => 8,
        'orden' => 1,
    ]);

    SeriesEntreno::create([
        'entreno_ejercicio_id' => $oldEE->id,
        'peso' => 40,
        'repeticiones' => 10,
        'orden' => 1,
    ]);

    $recentResponse = $this->actingAs($user)->getJson("/api/ejercicios/{$ejercicio->id}?range=7d");
    $recentResponse->assertOk();

    $allResponse = $this->actingAs($user)->getJson("/api/ejercicios/{$ejercicio->id}?range=all");
    $allResponse->assertOk();

    $recentPesoMax = max($recentResponse->json('historial.peso') ?: [0]);
    $allPesoMax = max($allResponse->json('historial.peso') ?: [0]);

    expect((float) $recentPesoMax)->toBe(60.0);
    expect((float) $allPesoMax)->toBe(60.0);
    expect(count($allResponse->json('historial_labels')))
        ->toBeGreaterThanOrEqual(count($recentResponse->json('historial_labels')));
});
