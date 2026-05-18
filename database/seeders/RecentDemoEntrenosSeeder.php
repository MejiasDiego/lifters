<?php

namespace Database\Seeders;

use App\Models\Ejercicio;
use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\SeriesEntreno;
use App\Models\User;
use Illuminate\Database\Seeder;

class RecentDemoEntrenosSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->where('email', 'test@example.com')->first();

        if (! $user) {
            return;
        }

        $exercisePool = Ejercicio::query()
            ->whereIn('slug', [
                'sentadilla-trasera',
                'press-banca-barra',
                'remo-con-barra',
                'press-militar-mancuernas',
                'curl-barra',
                'plancha-frontal',
                'peso-muerto-rumano',
                'dominadas-pronas',
            ])
            ->get();

        if ($exercisePool->isEmpty()) {
            return;
        }

        $startDate = now()->subDays(50)->startOfDay();

        Entreno::query()
            ->where('user_id', $user->id)
            ->where('estado', 'completado')
            ->where('fecha_inicio', '>=', $startDate)
            ->delete();

        $seedIndex = 0;

        for ($i = 0; $i < 18; $i++) {
            $day = now()->subDays($i * 2)->setTime(18, 0, 0)->addMinutes(($i % 4) * 7);
            $duration = 35 * 60 + (($i % 5) * 7 * 60);
            $end = $day->copy()->addSeconds($duration);

            $entreno = Entreno::create([
                'user_id' => $user->id,
                'rutina_id' => null,
                'fecha_inicio' => $day,
                'fecha_fin' => $end,
                'duracion' => $duration,
                'volumen_total' => 0,
                'series_totales' => 0,
                'estado' => 'completado',
            ]);

            $picked = $exercisePool->shuffle()->take(4 + ($i % 2))->values();

            $volumen = 0;
            $seriesTotales = 0;

            foreach ($picked as $idx => $exercise) {
                $entrenoEjercicio = EntrenoEjercicio::create([
                    'entreno_id' => $entreno->id,
                    'ejercicio_id' => $exercise->id,
                    'orden' => $idx + 1,
                    'objetivo_series' => 3,
                    'objetivo_repeticiones' => '10',
                    'objetivo_descanso_s' => 90,
                ]);

                $seriesCount = 3 + (($seedIndex + $idx) % 2);
                $baseWeight = 22 + (($seedIndex + $idx) * 2);

                for ($serieOrden = 1; $serieOrden <= $seriesCount; $serieOrden++) {
                    $reps = max(5, 12 - $serieOrden - (($seedIndex + $idx) % 3));
                    $weight = $baseWeight + (($serieOrden - 1) * 2.5);

                    SeriesEntreno::create([
                        'entreno_ejercicio_id' => $entrenoEjercicio->id,
                        'peso' => round($weight, 2),
                        'repeticiones' => $reps,
                        'orden' => $serieOrden,
                        'completada' => true,
                    ]);

                    $volumen += $weight * $reps;
                    $seriesTotales++;
                }
            }

            $entreno->update([
                'volumen_total' => (int) round($volumen),
                'series_totales' => $seriesTotales,
            ]);

            $seedIndex++;
        }
    }
}
