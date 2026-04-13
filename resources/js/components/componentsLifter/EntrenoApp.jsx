import { useEffect, useRef, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';
import { formatWeightFromKg } from './shared/units.js';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

export default function EntrenoApp() {
    const entrenoId = window.location.pathname.split('/').pop();

    const [entreno, setEntreno] = useState(null);
    const [tiempo, setTiempo] = useState(0);
    const [serieForm, setSerieForm] = useState({});
    const [savingSerieByEjercicio, setSavingSerieByEjercicio] = useState({});
    const [error, setError] = useState('');
    const intervalRef = useRef(null);

    const getElapsedSeconds = (startAt, endAt = null) => {
        if (!startAt) {
            return 0;
        }

        const startTs = new Date(startAt).getTime();
        const endTs = endAt ? new Date(endAt).getTime() : Date.now();

        if (Number.isNaN(startTs) || Number.isNaN(endTs)) {
            return 0;
        }

        return Math.max(0, Math.floor((endTs - startTs) / 1000));
    };

    const stopTimer = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };

    const loadEntreno = () => {
        stopTimer();

        fetch(`/api/entrenos/${entrenoId}`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error("No s'ha pogut carregar l'entreno");
                }

                return res.json();
            })
            .then((data) => {
                setEntreno(data);
                setSerieForm((prev) => {
                    const next = {};

                    for (const item of data.ejercicios ?? []) {
                        next[item.id] = prev[item.id] || {
                            peso: '',
                            repeticiones: '',
                        };
                    }

                    return next;
                });

                const initialSeconds = getElapsedSeconds(
                    data.fecha_inicio,
                    data.estado === 'en_progreso' ? null : data.fecha_fin,
                );

                setTiempo(initialSeconds);

                if (data.estado === 'en_progreso') {
                    intervalRef.current = setInterval(() => {
                        setTiempo(getElapsedSeconds(data.fecha_inicio));
                    }, 1000);
                }
            })
            .catch(() => {
                setError("No s'ha pogut carregar l'entreno.");
            });
    };

    // Cargar entreno y mantener cronometro sincronizado con fecha_inicio
    useEffect(() => {
        loadEntreno();

        return () => {
            stopTimer();
        };
    }, [entrenoId]);

    const formatearTiempo = (segundos) => {
        const m = Math.floor(segundos / 60);
        const s = segundos % 60;
        return `${m}m ${s}s`;
    };

    // Terminar entreno
    const terminarEntreno = async () => {
        const res = await fetch(`/api/entrenos/${entrenoId}/terminar`, {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            credentials: 'same-origin',
        });

        if (!res.ok) {
            alert("No s'ha pogut finalitzar l'entreno.");
            return;
        }

        alert('Entreno completado');
        window.location.href = '/entrenamiento';
    };

    // Cancelar entreno
    const cancelarEntreno = async () => {
        const res = await fetch(`/api/entrenos/${entrenoId}/cancelar`, {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            credentials: 'same-origin',
        });

        if (!res.ok) {
            alert("No s'ha pogut cancel\u00b7lar l'entreno.");
            return;
        }

        alert('Entreno cancelado');
        window.location.href = '/entrenamiento';
    };

    const setSerieField = (entrenoEjercicioId, field, value) => {
        setSerieForm((prev) => ({
            ...prev,
            [entrenoEjercicioId]: {
                ...(prev[entrenoEjercicioId] || { peso: '', repeticiones: '' }),
                [field]: value,
            },
        }));
    };

    const guardarSerie = async (entrenoEjercicioId) => {
        const form = serieForm[entrenoEjercicioId] || {};
        const peso = form.peso;
        const repeticiones = form.repeticiones;

        if (repeticiones === '') {
            alert('Debes indicar repeticiones para guardar la serie.');
            return;
        }

        setSavingSerieByEjercicio((prev) => ({
            ...prev,
            [entrenoEjercicioId]: true,
        }));

        try {
            const res = await fetch(`/api/entrenos/${entrenoId}/series`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    entreno_ejercicio_id: entrenoEjercicioId,
                    peso: peso === '' ? null : Number(peso),
                    repeticiones: Number(repeticiones),
                }),
            });

            if (!res.ok) {
                throw new Error('No se pudo guardar la serie');
            }

            setSerieForm((prev) => ({
                ...prev,
                [entrenoEjercicioId]: {
                    ...prev[entrenoEjercicioId],
                    repeticiones: '',
                },
            }));

            loadEntreno();
        } catch {
            alert('No se pudo guardar la serie.');
        } finally {
            setSavingSerieByEjercicio((prev) => ({
                ...prev,
                [entrenoEjercicioId]: false,
            }));
        }
    };

    if (!entreno && error) {
        return <div className="text-danger p-4 text-center">{error}</div>;
    }

    if (!entreno) {
        return <div className="p-4 text-center">Cargando entreno...</div>;
    }

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            {/* HEADER */}
            <div
                className="d-flex justify-content-between align-items-center px-3 py-3"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h4 className="m-0">Entreno</h4>
                <button
                    className="btn btn-danger btn-sm"
                    onClick={terminarEntreno}
                >
                    Terminar
                </button>
            </div>

            {/* MÉTRICAS */}
            <div className="container py-3 pb-5">
                <div className="row mb-4 text-center">
                    {error && (
                        <div className="col-12 mb-2">
                            <div className="alert alert-danger py-2">
                                {error}
                            </div>
                        </div>
                    )}
                    <div className="col">
                        <h5>Duración</h5>
                        <p>{formatearTiempo(tiempo)}</p>
                    </div>
                    <div className="col">
                        <h5>Volumen</h5>
                        <p>{formatWeightFromKg(entreno.volumen_total ?? 0)}</p>
                    </div>
                    <div className="col">
                        <h5>Series</h5>
                        <p>{entreno.series_totales ?? 0}</p>
                    </div>
                </div>

                {/* LISTA DE EJERCICIOS */}
                <h5 className="mb-3">Ejercicios</h5>

                <div className="list-group">
                    {entreno.ejercicios.map((ej) => (
                        <div
                            key={ej.id}
                            className="list-group-item border-secondary bg-black text-white"
                        >
                            <div className="d-flex justify-content-between">
                                <div>
                                    <strong>{ej.ejercicio.nombre}</strong>
                                    <br />
                                    <small className="text-secondary">
                                        {ej.ejercicio.musculo_principal
                                            ?.nombre ?? '—'}
                                    </small>
                                </div>

                                <a
                                    href={`/detalle-ejercicio/${ej.ejercicio_id}`}
                                    className="btn btn-outline-light btn-sm"
                                >
                                    Ver
                                </a>
                            </div>

                            {/* SERIES */}
                            <div className="mt-2">
                                {(ej.objetivo_series !== null ||
                                    ej.objetivo_repeticiones !== null ||
                                    ej.objetivo_descanso_s !== null) && (
                                    <div className="small text-info mb-1">
                                        Objetivo: {ej.objetivo_series ?? '-'}{' '}
                                        series ·{' '}
                                        {ej.objetivo_repeticiones ?? '-'} reps ·{' '}
                                        {ej.objetivo_descanso_s ?? '-'} s de
                                        descanso
                                    </div>
                                )}

                                {ej.objetivo_series !== null && (
                                    <div className="small mb-1 text-secondary">
                                        Series realizadas: {ej.series.length} /{' '}
                                        {ej.objetivo_series}
                                    </div>
                                )}

                                {ej.series.map((s) => (
                                    <div
                                        key={s.id}
                                        className="small text-secondary"
                                    >
                                        Serie {s.orden}:{' '}
                                        {formatWeightFromKg(s.peso ?? 0)} ×{' '}
                                        {s.repeticiones}
                                    </div>
                                ))}
                            </div>

                            <div className="row g-2 mt-3">
                                <div className="col-4">
                                    <input
                                        type="number"
                                        inputMode="decimal"
                                        min="0"
                                        className="form-control form-control-sm"
                                        placeholder="Peso"
                                        value={serieForm[ej.id]?.peso ?? ''}
                                        onChange={(e) =>
                                            setSerieField(
                                                ej.id,
                                                'peso',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-4">
                                    <input
                                        type="number"
                                        inputMode="numeric"
                                        min="1"
                                        className="form-control form-control-sm"
                                        placeholder="Reps"
                                        value={
                                            serieForm[ej.id]?.repeticiones ?? ''
                                        }
                                        onChange={(e) =>
                                            setSerieField(
                                                ej.id,
                                                'repeticiones',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="d-grid col-4">
                                    <button
                                        className="btn btn-success btn-sm"
                                        onClick={() => guardarSerie(ej.id)}
                                        disabled={
                                            savingSerieByEjercicio[ej.id] ===
                                            true
                                        }
                                    >
                                        {savingSerieByEjercicio[ej.id]
                                            ? 'Guardando...'
                                            : 'Guardar serie'}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* BOTONES */}
                <button
                    className="btn btn-primary mt-4 w-100 py-2"
                    onClick={() =>
                        (window.location.href = `/entreno/${entrenoId}/agregar-ejercicio`)
                    }
                >
                    + Agregar Ejercicio
                </button>

                <button
                    className="btn btn-danger mt-3 w-100 py-2"
                    onClick={cancelarEntreno}
                >
                    Descartar Entreno
                </button>
            </div>

            <BottomNav active="entrenamiento" />
        </div>
    );
}
