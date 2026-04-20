<?php

namespace Database\Seeders;

use App\Models\Musculo;
use Illuminate\Database\Seeder;

class MusculosSeeder extends Seeder
{
    public function run(): void
    {
        $musculos = [
            'Pectoral',
            'Espalda',
            'Cuadriceps',
            'Isquios',
            'Gluteo',
            'Hombros',
            'Biceps',
            'Triceps',
            'Core',
            'Gemelos',
        ];

        foreach ($musculos as $nombre) {
            Musculo::updateOrCreate(['nombre' => $nombre], ['nombre' => $nombre]);
        }
    }
}
