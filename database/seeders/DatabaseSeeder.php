<?php

namespace Database\Seeders;

use App\Models\User;
// use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        User::firstOrCreate(
            ['email' => 'test@example.com'],
            [
                'name' => 'Test User',
                'username' => 'testuser',
                'password' => 'password',
                'must_change_password' => false,
                'unidad_peso' => 'kg',
                'unidad_distancia' => 'km',
                'unidad_medida' => 'cm',
                'email_verified_at' => now(),
            ]
        );

        $this->call([
            MusculosSeeder::class,
            EquipamientoSeeder::class,
            EjerciciosSeeder::class,
            RutinasPredeterminadasSeeder::class,
            DemoFlowSeeder::class,
            MarzoDemoEntrenosSeeder::class,
        ]);
    }
}
