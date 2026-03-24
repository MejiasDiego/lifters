<?php

namespace Database\Seeders;

use App\Models\Ejercicio;
use App\Models\Entreno;
use App\Models\EntrenoEjercicio;
use App\Models\SeriesEntreno;
use App\Models\User;
use Carbon\Carbon;
use Illuminate\Database\Seeder;

class MarzoDemoEntrenosSeeder extends Seeder
{
    public function run(): void
    {
        $user = User::query()->where('email', 'test@example.com')->first();

        if (! $user) {
            return;
        }

        $year = now()->year;
        $month = now()->month;

        if ($month !== 3) {
            return;
        }

        $endDay = min(23, now()->day - 1);

        if ($endDay < 1) {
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

        Entreno::query()
            ->where('user_id', $user->id)
            ->where('estado', 'completado')
            ->whereYear('fecha_inicio', $year)
            ->whereMonth('fecha_inicio', $month)
            ->whereDay('fecha_inicio', '<=', $endDay)
            ->delete();

        $day = 1;
        $seedIndex = 0;

        while ($day <= $endDay) {
            if ($day % 2 === 0 || $day % 5 === 0) {
                $day++;

                continue;
            }

            $start = Carbon::create($year, $month, $day, 18, 0, 0)
                ->addMinutes(($day % 3) * 10);
            $duration = 45 * 60 + (($day % 4) * 6 * 60);
            $end = $start->copy()->addSeconds($duration);

            $entreno = Entreno::create([
                'user_id' => $user->id,
                'rutina_id' => null,
                'fecha_inicio' => $start,
                'fecha_fin' => $end,
                'duracion' => $duration,
                'volumen_total' => 0,
                'series_totales' => 0,
                'estado' => 'completado',
            ]);

            $exerciseCount = 4 + ($day % 2);
            $picked = $exercisePool->shuffle()->take($exerciseCount)->values();

            $volumen = 0;
            $seriesTotales = 0;

            foreach ($picked as $idx => $exercise) {
                $entrenoEjercicio = EntrenoEjercicio::create([
                    'entreno_id' => $entreno->id,
                    'ejercicio_id' => $exercise->id,
                    'orden' => $idx + 1,
                ]);

                $seriesCount = 3 + (($seedIndex + $idx) % 2);
                $baseWeight = 25 + (($seedIndex + $idx) * 2);

                for ($serieOrden = 1; $serieOrden <= $seriesCount; $serieOrden++) {
                    $reps = max(5, 12 - $serieOrden - (($seedIndex + $idx) % 3));
                    $weight = $baseWeight + (($serieOrden - 1) * 2.5);

                    SeriesEntreno::create([
                        'entreno_ejercicio_id' => $entrenoEjercicio->id,
                        'peso' => round($weight, 2),
                        'repeticiones' => $reps,
                        'orden' => $serieOrden,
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
            $day += 2;
        }
    }
}
