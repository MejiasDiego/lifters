<?php

use App\Models\Entreno;
use App\Models\User;
use Carbon\Carbon;

test('calendario daily totals fallback to fecha inicio/fin when duracion is null', function () {
    $user = User::factory()->create();

    Entreno::query()->create([
        'user_id' => $user->id,
        'rutina_id' => null,
        'fecha_inicio' => Carbon::create(2026, 4, 10, 10, 0, 0),
        'fecha_fin' => Carbon::create(2026, 4, 10, 10, 45, 0),
        'duracion' => null,
        'estado' => 'completado',
    ]);

    $entreno = Entreno::query()
        ->where('user_id', $user->id)
        ->whereDate('fecha_inicio', '2026-04-10')
        ->first();

    expect($entreno)->not->toBeNull();
    expect($entreno->duracion)->toBeNull();

    $response = $this->actingAs($user)->getJson('/api/calendario/dia/2026-04-10');

    $response->assertOk();
    $response->assertJsonPath('totals.duracion_seg', 2700);
    $response->assertJsonPath('entrenos.0.duracion', 2700);
});

test('calendario uses stored duracion when available', function () {
    $user = User::factory()->create();

    Entreno::query()->create([
        'user_id' => $user->id,
        'rutina_id' => null,
        'fecha_inicio' => Carbon::create(2026, 4, 12, 12, 0, 0),
        'fecha_fin' => Carbon::create(2026, 4, 12, 12, 10, 0),
        'duracion' => 1234,
        'estado' => 'completado',
    ]);

    $response = $this->actingAs($user)->getJson('/api/calendario/dia/2026-04-12');

    $response->assertOk();
    $response->assertJsonPath('totals.duracion_seg', 1234);
    $response->assertJsonPath('entrenos.0.duracion', 1234);
});
