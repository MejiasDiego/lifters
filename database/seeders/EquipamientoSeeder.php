<?php

namespace Database\Seeders;

use App\Models\Equipamiento;
use Illuminate\Database\Seeder;

class EquipamientoSeeder extends Seeder
{
    public function run(): void
    {
        $equipamiento = [
            'Barra',
            'Mancuernas',
            'Maquina',
            'Cable',
            'Kettlebell',
            'Banco',
            'Banda elastica',
            'Peso corporal',
        ];

        foreach ($equipamiento as $nombre) {
            Equipamiento::updateOrCreate(['nombre' => $nombre], ['nombre' => $nombre]);
        }
    }
}
