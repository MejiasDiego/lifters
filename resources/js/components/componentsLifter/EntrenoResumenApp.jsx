import { useEffect, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';
import { formatWeightFromKg } from './shared/units.js';

function formatDuration(totalSeconds) {
    const safe = Math.max(0, Number(totalSeconds || 0));
    const h = Math.floor(safe / 3600);
    const m = Math.floor((safe % 3600) / 60);
    const s = safe % 60;

    if (h > 0) {
        return `${h}h ${m}m`;
    }

    if (m > 0) {
        return `${m}m ${s}s`;
    }

    return `${s}s`;
}

export default function EntrenoResumenApp() {
    const entrenoId = window.location.pathname.split('/')[2];
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [resumen, setResumen] = useState(null);

    useEffect(() => {
        fetch(`/api/entrenos/${entrenoId}/resumen`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error('No se pudo cargar el resumen');
                }

                return res.json();
            })
            .then((data) => setResumen(data))
            .catch(() => setError('No se pudo cargar el resumen del entreno.'))
            .finally(() => setLoading(false));
    }, [entrenoId]);

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="w-100 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0">Resumen del entreno</h2>
            </div>

            <div className="container py-3 pb-5">
                {loading && (
                    <div className="text-secondary">Cargando resumen...</div>
                )}
                {error && (
                    <div className="alert alert-danger py-2">{error}</div>
                )}

                {!loading && !error && resumen && (
                    <>
                        <div className="card bg-dark mb-3 border-secondary">
                            <div className="card-body">
                                <div className="fw-semibold mb-1">
                                    {resumen.rutina?.nombre || 'Entreno libre'}
                                </div>
                                <div className="small text-secondary">
                                    Duración:{' '}
                                    {formatDuration(resumen.duracion_seg)} ·
                                    Volumen:{' '}
                                    {formatWeightFromKg(
                                        resumen.volumen_total,
                                        undefined,
                                        0,
                                    )}{' '}
                                    · Series: {resumen.series_totales}
                                </div>
                            </div>
                        </div>

                        {resumen.ejercicios.map((item) => (
                            <div
                                key={item.id}
                                className="card bg-dark mb-3 border-secondary"
                            >
                                <div className="card-body">
                                    <div className="d-flex align-items-start justify-content-between mb-2">
                                        <div>
                                            <div className="fw-bold text-white">
                                                {item.orden}.{' '}
                                                {item.ejercicio?.nombre}
                                            </div>
                                            <small className="text-secondary">
                                                {item.ejercicio
                                                    ?.musculo_principal
                                                    ?.nombre ?? '—'}
                                            </small>
                                        </div>

                                        <a
                                            href={`/detalle-ejercicio/${item.ejercicio_id}`}
                                            className="btn btn-outline-light btn-sm"
                                        >
                                            Ver detalle
                                        </a>
                                    </div>

                                    <div className="small text-info mb-2">
                                        Objetivo: {item.objetivo_series ?? '-'}{' '}
                                        series ·{' '}
                                        {item.objetivo_repeticiones ?? '-'} reps
                                        · {item.objetivo_descanso_s ?? '-'} s
                                        descanso
                                    </div>

                                    <div className="table-responsive">
                                        <table className="table-dark table-sm mb-0 table align-middle">
                                            <thead>
                                                <tr>
                                                    <th>Serie</th>
                                                    <th>Peso</th>
                                                    <th>Reps</th>
                                                    <th>OK</th>
                                                </tr>
                                            </thead>
                                            <tbody>
                                                {item.series.map((serie) => (
                                                    <tr key={serie.id}>
                                                        <td>{serie.orden}</td>
                                                        <td>
                                                            {serie.peso ?? '-'}
                                                        </td>
                                                        <td>
                                                            {serie.repeticiones ??
                                                                '-'}
                                                        </td>
                                                        <td>
                                                            {serie.completada ? (
                                                                <i className="bi bi-check-circle-fill text-success" />
                                                            ) : (
                                                                <i className="bi bi-dash-circle text-secondary" />
                                                            )}
                                                        </td>
                                                    </tr>
                                                ))}
                                                {item.series.length === 0 && (
                                                    <tr>
                                                        <td
                                                            colSpan={4}
                                                            className="text-secondary"
                                                        >
                                                            No hay series
                                                            registradas.
                                                        </td>
                                                    </tr>
                                                )}
                                            </tbody>
                                        </table>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </>
                )}
            </div>

            <BottomNav active="calendario" />
        </div>
    );
}
