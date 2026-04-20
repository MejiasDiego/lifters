<?php

use App\Models\User;
use Illuminate\Support\Facades\Hash;

test('authenticated user can change password from profile api', function () {
    $user = User::factory()->create([
        'password' => Hash::make('password'),
    ]);

    $response = $this->actingAs($user)->patchJson('/api/profile/password', [
        'current_password' => 'password',
        'password' => 'new-password-123',
        'password_confirmation' => 'new-password-123',
    ]);

    $response->assertOk();
    $response->assertJsonPath('ok', true);

    $user->refresh();
    expect(Hash::check('new-password-123', $user->password))->toBeTrue();
});

test('profile api password change requires correct current password', function () {
    $user = User::factory()->create([
        'password' => Hash::make('password'),
    ]);

    $response = $this->actingAs($user)->patchJson('/api/profile/password', [
        'current_password' => 'invalid-current',
        'password' => 'new-password-123',
        'password_confirmation' => 'new-password-123',
    ]);

    $response->assertStatus(422);

    $user->refresh();
    expect(Hash::check('password', $user->password))->toBeTrue();
});
