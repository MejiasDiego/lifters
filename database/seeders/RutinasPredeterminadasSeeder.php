<?php

namespace Database\Seeders;

use App\Models\Ejercicio;
use App\Models\Rutina;
use App\Models\RutinaEjercicio;
use Illuminate\Database\Seeder;

class RutinasPredeterminadasSeeder extends Seeder
{
    public function run(): void
    {
        $ejercicios = Ejercicio::query()->pluck('id', 'slug');

        // Marcar todas las rutinas de user_id=1 como recomendadas
        Rutina::where('user_id', 1)->update(['is_recomendada' => false]);

        $rutinas = [
            [
                'nombre' => 'Full Body Principiante',
                'descripcion' => 'Rutina completa para principiantes. Enfocada en técnica básica y movimiento natural.',
                'ejercicios' => [
                    ['sentadilla-trasera', 3, '8-12', 90],
                    ['press-banca-barra', 3, '8-12', 90],
                    ['remo-con-barra', 3, '8-12', 90],
                    ['press-militar-mancuernas', 3, '8-12', 90],
                    ['curl-barra', 2, '10-12', 60],
                    ['plancha-frontal', 3, '30-60seg', 60],
                ],
            ],
            [
                'nombre' => 'Upper Body',
                'descripcion' => 'Rutina específica para tren superior. Pecho, espalda y hombros.',
                'ejercicios' => [
                    ['press-banca-barra', 4, '8-12', 120],
                    ['aperturas-mancuernas', 3, '10-12', 60],
                    ['remo-con-barra', 3, '8-12', 90],
                    ['jalon-al-pecho', 3, '10-12', 90],
                    ['press-militar-barra', 3, '8-12', 90],
                    ['face-pull', 3, '15-20', 60],
                    ['curl-barra', 3, '10-12', 60],
                    ['press-frances', 3, '10-12', 60],
                ],
            ],
            [
                'nombre' => 'Lower Body',
                'descripcion' => 'Rutina para tren inferior. Cuadriceps, isquios y glúteos.',
                'ejercicios' => [
                    ['sentadilla-trasera', 4, '8-12', 120],
                    ['peso-muerto-rumano', 3, '8-12', 90],
                    ['prensa-de-piernas', 3, '10-12', 90],
                    ['curl-femoral-tumbado', 3, '10-12', 60],
                    ['hip-thrust-barra', 3, '10-12', 90],
                    ['elevacion-de-gemelos', 4, '12-15', 60],
                ],
            ],
            [
                'nombre' => 'CORE + Full Body',
                'descripcion' => 'Rutina combinada. Full body con énfasis en core y estabilidad.',
                'ejercicios' => [
                    ['sentadilla-trasera', 3, '8-12', 90],
                    ['press-banca-barra', 3, '8-12', 90],
                    ['remo-con-barra', 3, '8-12', 90],
                    ['plancha-frontal', 3, '45seg', 60],
                    ['crunch-en-suelo', 3, '15-20', 60],
                    ['elevaciones-de-piernas', 3, '12-15', 60],
                ],
            ],
            [
                'nombre' => 'HIIT Rápido',
                'descripcion' => 'Entrenamiento Intervalado de Alta Intensidad. Rápido y efectivo.',
                'ejercicios' => [
                    ['sentadilla-trasera', 4, '12-15', 45],
                    ['press-banca-mancuernas', 4, '12-15', 45],
                    ['remo-con-barra', 4, '12-15', 45],
                    ['zancadas-mancuernas', 3, '12-15', 45],
                    ['plancha-frontal', 4, '45seg', 30],
                ],
            ],
        ];

        foreach ($rutinas as $rutinaData) {
            $rutina = Rutina::updateOrCreate(
                [
                    'user_id' => 1,
                    'nombre' => $rutinaData['nombre'],
                ],
                [
                    'descripcion' => $rutinaData['descripcion'],
                    'is_recomendada' => true,
                ],
            );

            $rutina->ejercicios()->delete();

            foreach ($rutinaData['ejercicios'] as $index => [$slug, $series, $reps, $descanso]) {
                if (! isset($ejercicios[$slug])) {
                    continue;
                }

                RutinaEjercicio::create([
                    'rutina_id' => $rutina->id,
                    'ejercicio_id' => $ejercicios[$slug],
                    'orden' => $index + 1,
                    'series' => $series,
                    'repeticiones' => $reps,
                    'peso' => null,
                    'descanso' => $descanso,
                    'notas' => null,
                ]);
            }
        }
    }
}
