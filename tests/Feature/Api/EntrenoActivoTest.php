<?php

use App\Models\Entreno;
use App\Models\User;

test('active workout endpoint returns latest in progress workout for authenticated user', function () {
    $user = User::factory()->create();
    $otherUser = User::factory()->create();

    Entreno::query()->create([
        'user_id' => $user->id,
        'rutina_id' => null,
        'fecha_inicio' => now()->subHours(2),
        'estado' => 'en_progreso',
    ]);

    $latest = Entreno::query()->create([
        'user_id' => $user->id,
        'rutina_id' => null,
        'fecha_inicio' => now()->subMinutes(30),
        'estado' => 'en_progreso',
    ]);

    Entreno::query()->create([
        'user_id' => $user->id,
        'rutina_id' => null,
        'fecha_inicio' => now()->subMinutes(10),
        'estado' => 'completado',
    ]);

    Entreno::query()->create([
        'user_id' => $otherUser->id,
        'rutina_id' => null,
        'fecha_inicio' => now()->subMinutes(5),
        'estado' => 'en_progreso',
    ]);

    $response = $this->actingAs($user)->getJson('/api/entrenos/activo');

    $response->assertOk();
    $response->assertJsonPath('entreno.id', $latest->id);
    $response->assertJsonPath('entreno.estado', 'en_progreso');
});

test('active workout endpoint returns null when there is no in progress workout', function () {
    $user = User::factory()->create();

    Entreno::query()->create([
        'user_id' => $user->id,
        'rutina_id' => null,
        'fecha_inicio' => now()->subMinutes(45),
        'fecha_fin' => now()->subMinutes(10),
        'estado' => 'completado',
    ]);

    $response = $this->actingAs($user)->getJson('/api/entrenos/activo');

    $response->assertOk();
    $response->assertJsonPath('entreno', null);
});
