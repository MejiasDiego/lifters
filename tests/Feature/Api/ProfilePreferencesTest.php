<?php

use App\Models\User;

test('profile api saves and returns training notification preferences', function () {
    $user = User::factory()->create([
        'name' => 'Usuario Test',
        'username' => 'usuario_test',
        'email' => 'usuario_test@example.com',
    ]);

    $payload = [
        'name' => 'Usuario Test',
        'username' => 'usuario_test',
        'email' => 'usuario_test@example.com',
        'unidad_peso' => 'kg',
        'unidad_distancia' => 'km',
        'unidad_medida' => 'cm',
        'aviso_sonoro' => false,
        'aviso_vibracion' => true,
        'aviso_visual' => true,
        'descanso_auto_inicio' => false,
    ];

    $update = $this->actingAs($user)->patchJson('/api/profile', $payload);
    $update->assertOk();

    $update->assertJsonPath('profile.aviso_sonoro', false);
    $update->assertJsonPath('profile.aviso_vibracion', true);
    $update->assertJsonPath('profile.aviso_visual', true);
    $update->assertJsonPath('profile.descanso_auto_inicio', false);

    $show = $this->actingAs($user)->getJson('/api/profile');
    $show->assertOk();

    $show->assertJsonPath('aviso_sonoro', false);
    $show->assertJsonPath('aviso_vibracion', true);
    $show->assertJsonPath('aviso_visual', true);
    $show->assertJsonPath('descanso_auto_inicio', false);
});
