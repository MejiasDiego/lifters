<?php

namespace App\Http\Controllers;

use App\Models\Entreno;
use Carbon\Carbon;
use Illuminate\Http\Request;

class CalendarioController extends Controller
{
    private function safeDurationSeconds($row): int
    {
        if ($row->duracion !== null) {
            $duracion = (int) $row->duracion;

            if ($duracion > 0) {
                return $duracion;
            }
        }

        if (! $row->fecha_inicio || ! $row->fecha_fin) {
            return max(0, (int) ($row->duracion ?? 0));
        }

        return max(0, Carbon::parse($row->fecha_inicio)->diffInSeconds(Carbon::parse($row->fecha_fin), false));
    }

    public function resumen(Request $request)
    {
        $validated = $request->validate([
            'year' => ['required', 'integer', 'min:2000', 'max:2100'],
            'month' => ['required', 'integer', 'min:1', 'max:12'],
        ]);

        $start = Carbon::create($validated['year'], $validated['month'], 1)
            ->startOfDay();
        $end = $start->copy()->endOfMonth()->endOfDay();

        $entrenos = Entreno::query()
            ->where('user_id', $request->user()->id)
            ->where('estado', 'completado')
            ->whereNotNull('fecha_inicio')
            ->whereBetween('fecha_inicio', [$start, $end])
            ->orderBy('fecha_inicio')
            ->get([
                'id',
                'fecha_inicio',
                'fecha_fin',
                'duracion',
                'volumen_total',
                'series_totales',
            ]);

        $grouped = $entrenos->groupBy(function ($entreno) {
            return Carbon::parse($entreno->fecha_inicio)->toDateString();
        });

        $days = [];
        $cursor = $start->copy();

        while ($cursor->lte($end)) {
            $date = $cursor->toDateString();
            $list = $grouped->get($date, collect());

            $days[] = [
                'date' => $date,
                'has_training' => $list->isNotEmpty(),
                'entrenos' => $list->count(),
                'duracion_seg' => (int) $list->sum(fn ($row) => $this->safeDurationSeconds($row)),
                'volumen' => (int) $list->sum(fn ($row) => (int) ($row->volumen_total ?? 0)),
                'series' => (int) $list->sum(fn ($row) => (int) ($row->series_totales ?? 0)),
            ];

            $cursor->addDay();
        }

        $summary = [
            'total_entrenos' => (int) $entrenos->count(),
            'total_duracion_seg' => (int) $entrenos->sum(fn ($row) => $this->safeDurationSeconds($row)),
            'total_volumen' => (int) $entrenos->sum(fn ($row) => (int) ($row->volumen_total ?? 0)),
            'total_series' => (int) $entrenos->sum(fn ($row) => (int) ($row->series_totales ?? 0)),
            'active_days' => count(array_filter($days, fn ($day) => $day['has_training'])),
        ];

        return response()->json([
            'year' => (int) $validated['year'],
            'month' => (int) $validated['month'],
            'summary' => $summary,
            'days' => $days,
        ]);
    }

    public function dia(Request $request, string $date)
    {
        try {
            $day = Carbon::createFromFormat('Y-m-d', $date)->startOfDay();
        } catch (\Throwable $e) {
            return response()->json([
                'message' => 'Formato de fecha invalido. Usa YYYY-MM-DD.',
            ], 422);
        }

        $end = $day->copy()->endOfDay();

        $entrenos = Entreno::query()
            ->where('user_id', $request->user()->id)
            ->where('estado', 'completado')
            ->whereNotNull('fecha_inicio')
            ->whereBetween('fecha_inicio', [$day, $end])
            ->with('rutina:id,nombre')
            ->orderBy('fecha_inicio')
            ->get([
                'id',
                'rutina_id',
                'estado',
                'fecha_inicio',
                'fecha_fin',
                'duracion',
                'volumen_total',
                'series_totales',
            ]);

        return response()->json([
            'date' => $day->toDateString(),
            'totals' => [
                'entrenos' => (int) $entrenos->count(),
                'duracion_seg' => (int) $entrenos->sum(fn ($row) => $this->safeDurationSeconds($row)),
                'volumen' => (int) $entrenos->sum(fn ($row) => (int) ($row->volumen_total ?? 0)),
                'series' => (int) $entrenos->sum(fn ($row) => (int) ($row->series_totales ?? 0)),
            ],
            'entrenos' => $entrenos->map(function ($row) {
                return [
                    'id' => $row->id,
                    'estado' => $row->estado,
                    'fecha_inicio' => $row->fecha_inicio,
                    'fecha_fin' => $row->fecha_fin,
                    'duracion' => $this->safeDurationSeconds($row),
                    'volumen_total' => (int) ($row->volumen_total ?? 0),
                    'series_totales' => (int) ($row->series_totales ?? 0),
                    'rutina' => $row->rutina
                        ? [
                            'id' => $row->rutina->id,
                            'nombre' => $row->rutina->nombre,
                        ]
                        : null,
                ];
            })->values(),
        ]);
    }
}
