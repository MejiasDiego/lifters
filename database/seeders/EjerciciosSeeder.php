<?php

namespace Database\Seeders;

use App\Models\Ejercicio;
use App\Models\Equipamiento;
use App\Models\Musculo;
use Illuminate\Database\Seeder;
use Illuminate\Support\Str;

class EjerciciosSeeder extends Seeder
{
    public function run(): void
    {
        $musculos = Musculo::query()->pluck('id', 'nombre');
        $equipamiento = Equipamiento::query()->pluck('id', 'nombre');

        $ejercicios = [
            ['Press banca barra', 'Pectoral', 'Barra', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Bench-Press.gif'],
            ['Press banca mancuernas', 'Pectoral', 'Mancuernas', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Bench-Press.gif'],
            ['Aperturas mancuernas', 'Pectoral', 'Mancuernas', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Fly.gif'],
            ['Fondos en paralelas', 'Pectoral', 'Peso corporal', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Chest-Dips.gif'],
            ['Dominadas pronas', 'Espalda', 'Peso corporal', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Pull-up.gif'],
            ['Remo con barra', 'Espalda', 'Barra', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Bent-Over-Row.gif'],
            ['Jalon al pecho', 'Espalda', 'Maquina', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Lat-Pulldown.gif'],
            ['Remo en cable sentado', 'Espalda', 'Cable', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Seated-Cable-Row.gif'],
            ['Face pull', 'Hombros', 'Cable', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Face-Pull.gif'],
            ['Press militar barra', 'Hombros', 'Barra', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Overhead-Press.gif'],
            ['Press militar mancuernas', 'Hombros', 'Mancuernas', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Shoulder-Press.gif'],
            ['Elevaciones laterales', 'Hombros', 'Mancuernas', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Lateral-Raise.gif'],
            ['Pajaro mancuernas', 'Hombros', 'Mancuernas', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Bent-Over-Rear-Delt-Raise.gif'],
            ['Curl barra', 'Biceps', 'Barra', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Curl.gif'],
            ['Curl martillo', 'Biceps', 'Mancuernas', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Hammer-Curl.gif'],
            ['Curl inclinado', 'Biceps', 'Mancuernas', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Incline-Dumbbell-Curl.gif'],
            ['Curl en polea', 'Biceps', 'Cable', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Cable-Curl.gif'],
            ['Press frances', 'Triceps', 'Barra', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Lying-Triceps-Extension.gif'],
            ['Extension triceps polea', 'Triceps', 'Cable', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Triceps-Pushdown.gif'],
            ['Extension triceps cuerda', 'Triceps', 'Cable', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Rope-Triceps-Pushdown.gif'],
            ['Sentadilla trasera', 'Cuadriceps', 'Barra', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Squat.gif'],
            ['Sentadilla frontal', 'Cuadriceps', 'Barra', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Front-Squat.gif'],
            ['Prensa de piernas', 'Cuadriceps', 'Maquina', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Leg-Press.gif'],
            ['Zancadas mancuernas', 'Cuadriceps', 'Mancuernas', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Dumbbell-Lunge.gif'],
            ['Peso muerto rumano', 'Isquios', 'Barra', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Romanian-Deadlift.gif'],
            ['Curl femoral tumbado', 'Isquios', 'Maquina', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Lying-Leg-Curl.gif'],
            ['Hip thrust barra', 'Gluteo', 'Barra', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Barbell-Hip-Thrust.gif'],
            ['Patada gluteo polea', 'Gluteo', 'Cable', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Cable-Glute-Kickback.gif'],
            ['Elevacion de gemelos', 'Gemelos', 'Maquina', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Standing-Calf-Raise.gif'],
            ['Plancha frontal', 'Core', 'Peso corporal', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Plank.gif'],
            ['Crunch en suelo', 'Core', 'Peso corporal', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Crunch.gif'],
            ['Elevaciones de piernas', 'Core', 'Peso corporal', 'https://fitnessprogramer.com/wp-content/uploads/2021/02/Lying-Leg-Raise.gif'],
        ];

        foreach ($ejercicios as [$nombre, $musculoNombre, $equipoNombre, $gif]) {
            $slug = Str::slug($nombre);

            Ejercicio::updateOrCreate(
                ['slug' => $slug],
                [
                    'nombre' => $nombre,
                    'slug' => $slug,
                    'musculo_principal_id' => $musculos[$musculoNombre] ?? null,
                    'equipamiento_id' => $equipamiento[$equipoNombre] ?? null,
                    'miniatura' => null,
                    'gif' => $gif,
                    'instrucciones' => '1. Controla la tecnica. 2. Manten el rango completo. 3. Respira de forma estable.',
                ],
            );
        }
    }
}
