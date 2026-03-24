<?php

namespace App\Http\Controllers;

use App\Models\Ejercicio;
use App\Models\EntrenoEjercicio;
use Carbon\Carbon;
use Illuminate\Http\Request;
use Illuminate\Support\Collection;

class EjercicioController extends Controller
{
    public function index()
    {
        $ejercicios = Ejercicio::with(['musculoPrincipal', 'equipamiento'])->get();

        return response()->json($ejercicios);
    }

    public function show(Request $request, $id)
    {
        $validated = $request->validate([
            'range' => ['nullable', 'in:7d,30d,3m,all'],
        ]);

        $range = $validated['range'] ?? 'all';
        $ejercicio = Ejercicio::with(['musculoPrincipal', 'equipamiento'])->findOrFail($id);

        $rowsQuery = EntrenoEjercicio::query()
            ->where('ejercicio_id', $ejercicio->id)
            ->whereHas('entreno', function ($q) use ($request) {
                $q->where('user_id', $request->user()->id)
                    ->where('estado', 'completado')
                    ->whereNotNull('fecha_inicio');
            })
            ->with([
                'entreno:id,fecha_inicio,fecha_fin,duracion,volumen_total,series_totales,estado',
                'series:id,entreno_ejercicio_id,peso,repeticiones,orden,created_at',
            ])
            ->orderByDesc('id');

        $this->applyRangeFilter($rowsQuery, $range);

        $rows = $rowsQuery->get();

        $sessionSummaries = $this->buildSessionSummaries($rows);
        $history = $this->buildHistory($sessionSummaries);
        $records = $this->buildRecords($sessionSummaries);
        $latestSession = $sessionSummaries->last();

        $payload = [
            'id' => $ejercicio->id,
            'nombre' => $ejercicio->nombre,
            'descripcion' => null,
            'instrucciones' => $ejercicio->instrucciones,
            'imagen' => $ejercicio->miniatura,
            'gif' => $ejercicio->gif,
            'musculo_principal' => [
                'id' => $ejercicio->musculoPrincipal?->id,
                'nombre' => $ejercicio->musculoPrincipal?->nombre,
            ],
            'historial' => [
                'peso' => $history->pluck('peso')->values(),
                'volumen' => $history->pluck('volumen')->values(),
                'series' => $history->pluck('series')->values(),
                'reps' => $history->pluck('reps')->values(),
            ],
            'historial_labels' => $history->pluck('label')->values(),
            'record_dates' => [
                'peso' => $records['peso']['date'],
                'volumen' => $records['volumen']['date'],
                'series' => $records['series']['date'],
                'reps' => $records['reps']['date'],
            ],
            'record' => [
                'mayor_peso' => $this->formatWeight($records['peso']['value']),
                'mejor_1rm' => $this->formatWeight($records['one_rm']['value']),
                'mejor_volumen_serie' => $this->formatWeight($records['best_set_volume']['value']),
                'mejor_volumen_total' => $this->formatWeight($records['volumen']['value']),
            ],
            'series_record' => $this->buildSeriesRecord($rows),
            'historial_detalle' => $this->buildLatestSessionDetail($latestSession),
            'ultima_fecha' => $latestSession['date_iso'] ?? null,
            'range' => $range,
        ];

        return response()->json($payload);
    }

    private function applyRangeFilter($query, string $range): void
    {
        if ($range === 'all') {
            return;
        }

        $from = match ($range) {
            '7d' => now()->subDays(7)->startOfDay(),
            '30d' => now()->subDays(30)->startOfDay(),
            '3m' => now()->subMonths(3)->startOfDay(),
            default => null,
        };

        if (! $from) {
            return;
        }

        $query->whereHas('entreno', function ($q) use ($from) {
            $q->where('fecha_inicio', '>=', $from);
        });
    }

    private function buildSessionSummaries(Collection $rows): Collection
    {
        return $rows
            ->map(function ($row) {
                $series = $row->series->sortBy('orden')->values();
                $date = Carbon::parse($row->entreno->fecha_inicio);

                $maxWeight = (float) $series->max(fn ($s) => (float) ($s->peso ?? 0));
                $totalVolume = (float) $series->sum(fn ($s) => ((float) ($s->peso ?? 0)) * ((int) ($s->repeticiones ?? 0)));
                $seriesCount = (int) $series->count();
                $totalReps = (int) $series->sum(fn ($s) => (int) ($s->repeticiones ?? 0));

                return [
                    'entreno_ejercicio_id' => $row->id,
                    'date_iso' => $date->toDateString(),
                    'label' => $date->translatedFormat('d M'),
                    'timestamp' => $date->timestamp,
                    'max_weight' => $maxWeight,
                    'volume' => $totalVolume,
                    'series' => $seriesCount,
                    'reps' => $totalReps,
                    'one_rm' => $this->estimateOneRm($series),
                    'best_set_volume' => $series->max(fn ($s) => ((float) ($s->peso ?? 0)) * ((int) ($s->repeticiones ?? 0))),
                    'series_rows' => $series,
                ];
            })
            ->filter(fn ($item) => $item['series'] > 0)
            ->sortBy('timestamp')
            ->values();
    }

    private function buildHistory(Collection $sessionSummaries): Collection
    {
        return $sessionSummaries
            ->groupBy('date_iso')
            ->map(function ($group, $dateIso) {
                $maxWeight = (float) $group->max('max_weight');
                $volume = (float) $group->sum('volume');
                $series = (int) $group->sum('series');
                $reps = (int) $group->sum('reps');
                $date = Carbon::parse($dateIso);

                return [
                    'date' => $dateIso,
                    'label' => $date->translatedFormat('d M'),
                    'peso' => round($maxWeight, 2),
                    'volumen' => round($volume, 2),
                    'series' => $series,
                    'reps' => $reps,
                ];
            })
            ->values();
    }

    private function buildRecords(Collection $sessionSummaries): array
    {
        $default = [
            'value' => 0,
            'date' => '—',
        ];

        if ($sessionSummaries->isEmpty()) {
            return [
                'peso' => $default,
                'volumen' => $default,
                'series' => $default,
                'reps' => $default,
                'one_rm' => $default,
                'best_set_volume' => $default,
            ];
        }

        $pick = function (string $key) use ($sessionSummaries) {
            $best = $sessionSummaries
                ->sortByDesc($key)
                ->first();

            return [
                'value' => (float) ($best[$key] ?? 0),
                'date' => Carbon::parse($best['date_iso'])->translatedFormat('d M Y'),
            ];
        };

        return [
            'peso' => $pick('max_weight'),
            'volumen' => $pick('volume'),
            'series' => $pick('series'),
            'reps' => $pick('reps'),
            'one_rm' => $pick('one_rm'),
            'best_set_volume' => $pick('best_set_volume'),
        ];
    }

    private function buildSeriesRecord(Collection $rows): array
    {
        $bestByReps = [];

        foreach ($rows as $row) {
            foreach ($row->series as $serie) {
                $reps = (int) ($serie->repeticiones ?? 0);
                $peso = (float) ($serie->peso ?? 0);

                if ($reps <= 0) {
                    continue;
                }

                if (! isset($bestByReps[$reps]) || $peso > $bestByReps[$reps]) {
                    $bestByReps[$reps] = $peso;
                }
            }
        }

        krsort($bestByReps);

        return collect($bestByReps)
            ->take(8)
            ->map(fn ($peso, $reps) => [
                'reps' => (int) $reps,
                'peso' => round((float) $peso, 2),
            ])
            ->values()
            ->toArray();
    }

    private function buildLatestSessionDetail(?array $latestSession): array
    {
        if (! $latestSession) {
            return [];
        }

        return collect($latestSession['series_rows'])
            ->sortBy('orden')
            ->values()
            ->map(fn ($row) => [
                'orden' => (int) ($row->orden ?? 0),
                'peso' => round((float) ($row->peso ?? 0), 2),
                'reps' => (int) ($row->repeticiones ?? 0),
            ])
            ->toArray();
    }

    private function estimateOneRm(Collection $series): float
    {
        $best = 0.0;

        foreach ($series as $serie) {
            $weight = (float) ($serie->peso ?? 0);
            $reps = (int) ($serie->repeticiones ?? 0);

            if ($weight <= 0 || $reps <= 0) {
                continue;
            }

            $oneRm = $weight * (1 + ($reps / 30));

            if ($oneRm > $best) {
                $best = $oneRm;
            }
        }

        return round($best, 2);
    }

    private function formatWeight(float $value): string
    {
        if ($value <= 0) {
            return '—';
        }

        return number_format($value, 2).' kg';
    }
}
