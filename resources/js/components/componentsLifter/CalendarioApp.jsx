import { useEffect, useMemo, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';
import { formatWeightFromKg } from './shared/units.js';

const monthNames = [
    'Enero',
    'Febrero',
    'Marzo',
    'Abril',
    'Mayo',
    'Junio',
    'Julio',
    'Agosto',
    'Septiembre',
    'Octubre',
    'Noviembre',
    'Diciembre',
];

const weekDays = ['L', 'M', 'X', 'J', 'V', 'S', 'D'];

function formatDuration(totalSeconds) {
    const safe = Math.max(0, Number(totalSeconds || 0));
    const days = Math.floor(safe / 86400);
    const hours = Math.floor((safe % 86400) / 3600);
    const minutes = Math.floor((safe % 3600) / 60);
    const seconds = Math.floor(safe % 60);

    if (days > 0) {
        return `${days}d ${hours}h ${minutes}m`;
    }

    if (hours > 0) {
        return `${hours}h ${minutes}m`;
    }

    if (minutes > 0) {
        return `${minutes}m ${seconds}s`;
    }

    return `${seconds}s`;
}

function parseIsoDay(dateString) {
    const [year, month, day] = dateString.split('-').map(Number);
    return new Date(year, month - 1, day);
}

export default function CalendarioApp() {
    const today = new Date();
    const [year, setYear] = useState(today.getFullYear());
    const [month, setMonth] = useState(today.getMonth() + 1);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [summary, setSummary] = useState({
        total_entrenos: 0,
        total_duracion_seg: 0,
        total_volumen: 0,
        total_series: 0,
        active_days: 0,
    });
    const [days, setDays] = useState([]);
    const [selectedDate, setSelectedDate] = useState('');
    const [dayDetail, setDayDetail] = useState(null);
    const [loadingDay, setLoadingDay] = useState(false);

    useEffect(() => {
        setLoading(true);
        setError('');

        fetch(`/api/calendario/resumen?year=${year}&month=${month}`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error('No se pudo cargar el calendario');
                }

                return res.json();
            })
            .then((data) => {
                setSummary(
                    data.summary || {
                        total_entrenos: 0,
                        total_duracion_seg: 0,
                        total_volumen: 0,
                        total_series: 0,
                        active_days: 0,
                    },
                );
                setDays(data.days || []);
                setSelectedDate('');
                setDayDetail(null);
            })
            .catch(() => {
                setError('No se pudo cargar el calendario.');
            })
            .finally(() => {
                setLoading(false);
            });
    }, [year, month]);

    const dayMap = useMemo(() => {
        const map = new Map();

        for (const day of days) {
            map.set(day.date, day);
        }

        return map;
    }, [days]);

    const firstWeekDay = useMemo(() => {
        const first = new Date(year, month - 1, 1);
        return (first.getDay() + 6) % 7;
    }, [year, month]);

    const totalDays = useMemo(() => {
        return new Date(year, month, 0).getDate();
    }, [year, month]);

    const changeMonth = (delta) => {
        const current = new Date(year, month - 1, 1);
        current.setMonth(current.getMonth() + delta);
        setYear(current.getFullYear());
        setMonth(current.getMonth() + 1);
    };

    const openDay = async (dayNumber) => {
        const date = new Date(year, month - 1, dayNumber);
        const iso = date.toISOString().slice(0, 10);

        setSelectedDate(iso);
        setLoadingDay(true);

        try {
            const res = await fetch(`/api/calendario/dia/${iso}`);

            if (!res.ok) {
                throw new Error('No se pudo cargar el dia');
            }

            const data = await res.json();
            setDayDetail(data);
        } catch {
            setDayDetail(null);
        } finally {
            setLoadingDay(false);
        }
    };

    const selectedLabel = selectedDate
        ? parseIsoDay(selectedDate).toLocaleDateString('es-ES', {
              day: '2-digit',
              month: 'long',
              year: 'numeric',
          })
        : '';

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="w-100 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0">Calendario</h2>
            </div>

            <div className="container py-3">
                <div className="d-flex justify-content-between align-items-center mb-3">
                    <button
                        className="btn btn-outline-light btn-sm"
                        onClick={() => changeMonth(-1)}
                    >
                        ← Mes anterior
                    </button>
                    <h5 className="m-0 text-center">
                        {monthNames[month - 1]} {year}
                    </h5>
                    <button
                        className="btn btn-outline-light btn-sm"
                        onClick={() => changeMonth(1)}
                    >
                        Mes siguiente →
                    </button>
                </div>

                {error && (
                    <div className="alert alert-danger py-2">{error}</div>
                )}

                {loading && (
                    <div className="small mb-2 text-secondary">
                        Cargando calendario...
                    </div>
                )}

                <div className="row g-2 mb-3 text-center">
                    <div className="col-6">
                        <div className="rounded border border-secondary p-2">
                            <div className="small text-secondary">Entrenos</div>
                            <div className="fw-bold">
                                {summary.total_entrenos}
                            </div>
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="rounded border border-secondary p-2">
                            <div className="small text-secondary">
                                Dias activos
                            </div>
                            <div className="fw-bold">{summary.active_days}</div>
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="rounded border border-secondary p-2">
                            <div className="small text-secondary">Duracion</div>
                            <div className="fw-bold">
                                {formatDuration(summary.total_duracion_seg)}
                            </div>
                        </div>
                    </div>
                    <div className="col-6">
                        <div className="rounded border border-secondary p-2">
                            <div className="small text-secondary">Volumen</div>
                            <div className="fw-bold">
                                {formatWeightFromKg(
                                    summary.total_volumen,
                                    undefined,
                                    0,
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div
                    className="rounded border border-secondary p-2"
                    style={{ backgroundColor: '#101010' }}
                >
                    <div
                        className="d-grid mb-2"
                        style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}
                    >
                        {weekDays.map((wd) => (
                            <div
                                key={wd}
                                className="small text-center text-secondary"
                            >
                                {wd}
                            </div>
                        ))}
                    </div>

                    <div
                        className="d-grid"
                        style={{
                            gridTemplateColumns: 'repeat(7, 1fr)',
                            gap: '6px',
                        }}
                    >
                        {Array.from({ length: firstWeekDay }).map((_, i) => (
                            <div
                                key={`empty-${i}`}
                                style={{ minHeight: '44px' }}
                            />
                        ))}

                        {Array.from({ length: totalDays }).map((_, idx) => {
                            const dayNumber = idx + 1;
                            const date = new Date(year, month - 1, dayNumber)
                                .toISOString()
                                .slice(0, 10);
                            const info = dayMap.get(date);
                            const hasTraining = info?.has_training === true;
                            const isSelected = selectedDate === date;

                            return (
                                <button
                                    key={date}
                                    className="btn btn-sm p-1 text-white"
                                    style={{
                                        minHeight: '44px',
                                        backgroundColor: isSelected
                                            ? '#0d6efd'
                                            : hasTraining
                                              ? '#14532d'
                                              : '#1f1f1f',
                                        border: '1px solid #333',
                                    }}
                                    onClick={() => openDay(dayNumber)}
                                >
                                    <div>{dayNumber}</div>
                                    {hasTraining && (
                                        <div style={{ fontSize: '10px' }}>
                                            ●
                                        </div>
                                    )}
                                </button>
                            );
                        })}
                    </div>
                </div>

                <div className="mt-4">
                    <h6 className="mb-2">Detalle del dia</h6>

                    {!selectedDate && (
                        <div className="small text-secondary">
                            Selecciona un dia para ver los entrenos.
                        </div>
                    )}

                    {selectedDate && loadingDay && (
                        <div className="small text-secondary">
                            Cargando detalle...
                        </div>
                    )}

                    {selectedDate && !loadingDay && dayDetail && (
                        <div className="rounded border border-secondary p-3">
                            <div className="fw-bold text-capitalize mb-2">
                                {selectedLabel}
                            </div>

                            <div className="small mb-2 text-secondary">
                                {dayDetail.totals.entrenos} entreno(s) ·{' '}
                                {formatDuration(dayDetail.totals.duracion_seg)}{' '}
                                ·{' '}
                                {formatWeightFromKg(
                                    dayDetail.totals.volumen,
                                    undefined,
                                    0,
                                )}{' '}
                                · {dayDetail.totals.series} series
                            </div>

                            {dayDetail.entrenos.length === 0 && (
                                <div className="small text-secondary">
                                    No hay entrenos en este dia.
                                </div>
                            )}

                            <div className="d-flex flex-column gap-2">
                                {dayDetail.entrenos.map((item) => (
                                    <a
                                        key={item.id}
                                        href={`/entreno/${item.id}/resumen`}
                                        className="text-decoration-none rounded border border-secondary p-2 text-white"
                                    >
                                        <div className="fw-semibold">
                                            {item.rutina?.nombre ||
                                                'Entreno libre'}
                                        </div>
                                        <div className="small text-secondary">
                                            {item.series_totales} series ·{' '}
                                            {formatWeightFromKg(
                                                item.volumen_total,
                                                undefined,
                                                0,
                                            )}{' '}
                                            · {formatDuration(item.duracion)}
                                        </div>
                                        <div className="small text-info mt-1">
                                            Ver ejercicios del entreno
                                        </div>
                                    </a>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </div>

            <BottomNav active="calendario" />
        </div>
    );
}
