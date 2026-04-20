<?php

namespace Database\Seeders;

use App\Models\Ejercicio;
use App\Models\Rutina;
use App\Models\User;
use Illuminate\Database\Seeder;

class DemoFlowSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::where('email', 'test@example.com')->first();

        if (! $user) {
            return;
        }

        $rutina = Rutina::updateOrCreate(
            [
                'user_id' => $user->id,
                'nombre' => 'Rutina Demo Full Body',
            ],
            [
                'descripcion' => 'Rutina de prova per validar el flux complet.',
            ],
        );

        $slugs = [
            'sentadilla-trasera',
            'press-banca-barra',
            'remo-con-barra',
            'press-militar-mancuernas',
            'curl-barra',
            'plancha-frontal',
        ];

        $ejercicios = Ejercicio::whereIn('slug', $slugs)->get()->keyBy('slug');

        $rutina->ejercicios()->delete();

        foreach ($slugs as $index => $slug) {
            if (! isset($ejercicios[$slug])) {
                continue;
            }

            $rutina->ejercicios()->create([
                'ejercicio_id' => $ejercicios[$slug]->id,
                'orden' => $index + 1,
                'series' => 3,
                'repeticiones' => '8-12',
                'peso' => null,
                'descanso' => 90,
                'notas' => null,
            ]);
        }
    }
}
