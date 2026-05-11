import { useEffect, useRef, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

function normalizeRepsValue(raw) {
    const str = String(raw ?? '').trim();
    const match = str.match(/\d+/);

    if (!match) {
        return '10';
    }

    const n = Number(match[0]);
    return String(Number.isFinite(n) && n > 0 ? n : 10);
}

export default function VerRutinaApp() {
    const rutinaId = window.location.pathname.split('/').pop();

    const [rutina, setRutina] = useState(null);
    const [ejercicios, setEjercicios] = useState([]);
    const [editingMeta, setEditingMeta] = useState(false);
    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [savingMeta, setSavingMeta] = useState(false);
    const [savingId, setSavingId] = useState(null);
    const [reordering, setReordering] = useState(false);
    const [startingEntreno, setStartingEntreno] = useState(false);
    const [error, setError] = useState('');
    const [deleteTarget, setDeleteTarget] = useState(null);
    const pendingRequestsRef = useRef(new Set());

    const isLoggedIn = window.__LIFTER_AUTH === true;

    const loadRutina = () => {
        fetch(`/api/rutinas/${rutinaId}`, {
            cache: 'no-store',
        })
            .then((res) => {
                if (!res.ok) throw new Error('No se pudo cargar la rutina');
                return res.json();
            })
            .then((data) => {
                const normalized = (data.ejercicios || []).map((item) => ({
                    ...item,
                    series: Number(item.series ?? 3),
                    repeticiones: normalizeRepsValue(item.repeticiones),
                    descanso: Number(item.descanso ?? 90),
                    savedSeries: Number(item.series ?? 3),
                    savedRepeticiones: normalizeRepsValue(item.repeticiones),
                    savedDescanso: Number(item.descanso ?? 90),
                }));

                setRutina(data);
                setEjercicios(normalized);
                setNombre(data.nombre || '');
                setDescripcion(data.descripcion || '');
            })
            .catch(() => setError('No se pudo cargar la rutina.'));
    };

    const guardAction = (actionName) => {
        if (!isLoggedIn) {
            alert(`Inicia sesión para ${actionName || 'realizar esta acción'}`);
            return false;
        }
        return true;
    };

    useEffect(() => {
        loadRutina();
    }, []);

    useEffect(() => {
        const onPageShow = () => {
            loadRutina();
        };

        window.addEventListener('pageshow', onPageShow);

        return () => {
            window.removeEventListener('pageshow', onPageShow);
        };
    }, []);

    const trackRequest = (promise) => {
        pendingRequestsRef.current.add(promise);
        promise.finally(() => {
            pendingRequestsRef.current.delete(promise);
        });
        return promise;
    };

    const waitPendingRequests = async () => {
        while (pendingRequestsRef.current.size > 0) {
            await Promise.all(Array.from(pendingRequestsRef.current));
        }
    };

    const saveMetadata = async () => {
        setSavingMeta(true);
        setError('');

        try {
            const res = await fetch(`/api/rutinas/${rutinaId}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({ nombre, descripcion }),
            });

            if (!res.ok) throw new Error('No se pudo guardar');

            setRutina((prev) => ({ ...prev, nombre, descripcion }));
            setEditingMeta(false);
        } catch {
            setError('No se pudo guardar el nombre o la descripción.');
        } finally {
            setSavingMeta(false);
        }
    };

    const persistOrder = async (nextList) => {
        if (!guardAction('reordenar ejercicios')) return;

        setReordering(true);
        setError('');

        try {
            const res = await fetch(
                `/api/rutinas/${rutinaId}/ejercicios/reorder`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': getCsrfToken(),
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        orden: nextList.map((it) => it.id),
                    }),
                },
            );

            if (!res.ok) throw new Error('No se pudo guardar el orden');
        } catch {
            setError('No se pudo guardar el orden.');
            loadRutina();
        } finally {
            setReordering(false);
        }
    };

    const moveEjercicio = async (index, direction) => {
        const newIndex = index + direction;
        if (newIndex < 0 || newIndex >= ejercicios.length) return;

        const next = [...ejercicios];
        const [item] = next.splice(index, 1);
        next.splice(newIndex, 0, item);

        setEjercicios(next);
        await trackRequest(persistOrder(next));
    };

    const updateEjercicioField = (id, field, value) => {
        if (!isLoggedIn) {
            alert('Inicia sesión para editar los objetivos de la rutina');
            return;
        }
        setEjercicios((prev) =>
            prev.map((item) =>
                item.id === id
                    ? {
                          ...item,
                          [field]: value,
                      }
                    : item,
            ),
        );
    };

    const saveEjercicioField = async (ejercicio, { force = false } = {}) => {
        if (!isLoggedIn) {
            return false;
        }

        const normalizedPayload = {
            series: Number(ejercicio.series || 3),
            repeticiones: Number(normalizeRepsValue(ejercicio.repeticiones)),
            descanso: Number(ejercicio.descanso || 90),
        };

        const hasChanged =
            normalizedPayload.series !== Number(ejercicio.savedSeries ?? 3) ||
            String(normalizedPayload.repeticiones) !==
                normalizeRepsValue(ejercicio.savedRepeticiones ?? 10) ||
            normalizedPayload.descanso !==
                Number(ejercicio.savedDescanso ?? 90);

        if (!force && !hasChanged) {
            return true;
        }

        setSavingId(ejercicio.id);
        setError('');

        try {
            const res = await fetch(
                `/api/rutinas/${rutinaId}/ejercicios/${ejercicio.id}`,
                {
                    method: 'PUT',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': getCsrfToken(),
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify(normalizedPayload),
                },
            );

            if (!res.ok) throw new Error('No se pudo guardar');

            setEjercicios((prev) =>
                prev.map((item) =>
                    item.id === ejercicio.id
                        ? {
                              ...item,
                              series: normalizedPayload.series,
                              repeticiones: String(
                                  normalizedPayload.repeticiones,
                              ),
                              descanso: normalizedPayload.descanso,
                              savedSeries: normalizedPayload.series,
                              savedRepeticiones: String(
                                  normalizedPayload.repeticiones,
                              ),
                              savedDescanso: normalizedPayload.descanso,
                          }
                        : item,
                ),
            );
            return true;
        } catch {
            setError('No se pudo guardar el ejercicio.');
            loadRutina();
            return false;
        } finally {
            setSavingId(null);
        }
    };

    const saveAllDirtyEjercicios = async () => {
        const current = [...ejercicios];
        for (const ejercicio of current) {
            const ok = await trackRequest(saveEjercicioField(ejercicio));
            if (!ok) {
                return false;
            }
        }

        return true;
    };

    const confirmDeleteEjercicio = async () => {
        if (!deleteTarget) return;

        setSavingId(deleteTarget.id);
        setError('');

        try {
            const res = await fetch(
                `/api/rutinas/${rutinaId}/ejercicios/${deleteTarget.id}`,
                {
                    method: 'DELETE',
                    headers: {
                        'X-CSRF-TOKEN': getCsrfToken(),
                    },
                    credentials: 'same-origin',
                },
            );

            if (!res.ok && res.status !== 404) {
                throw new Error('No se pudo eliminar');
            }

            setEjercicios((prev) =>
                prev.filter((item) => item.id !== deleteTarget.id),
            );
            setDeleteTarget(null);
            loadRutina();
        } catch {
            setError('No se pudo eliminar el ejercicio.');
        } finally {
            setSavingId(null);
        }
    };

    const deleteRutina = async () => {
        const confirmed = window.confirm(
            '¿Seguro que quieres eliminar esta rutina?',
        );
        if (!confirmed) return;

        try {
            const res = await fetch(`/api/rutinas/${rutinaId}`, {
                method: 'DELETE',
                headers: { 'X-CSRF-TOKEN': getCsrfToken() },
                credentials: 'same-origin',
            });

            if (!res.ok) throw new Error('No se pudo eliminar');
            window.location.href = '/explorar-rutinas';
        } catch {
            setError('No se pudo eliminar la rutina.');
        }
    };

    const empezarEntreno = async () => {
        if (startingEntreno) {
            return;
        }

        setStartingEntreno(true);
        setError('');

        if (!isLoggedIn) {
            try {
                const res = await fetch('/api/entrenos/iniciar', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'X-CSRF-TOKEN': getCsrfToken(),
                    },
                    credentials: 'same-origin',
                    body: JSON.stringify({
                        rutina_id: Number(rutinaId),
                        ejercicios: ejercicios.map((ej) => ({
                            ejercicio_id: ej.ejercicio_id ?? ej.id,
                            series: Number(ej.series ?? 3),
                            repeticiones: Number(
                                normalizeRepsValue(ej.repeticiones),
                            ),
                            descanso: Number(ej.descanso ?? 90),
                        })),
                    }),
                });

                if (!res.ok) {
                    throw new Error('No se pudo iniciar');
                }

                const data = await res.json();
                window.location.href = `/entreno/${data.entreno_id}`;
            } catch {
                alert('No se pudo iniciar el entreno.');
                setStartingEntreno(false);
            }
            return;
        }

        await waitPendingRequests();

        const saved = await saveAllDirtyEjercicios();
        if (!saved) {
            setStartingEntreno(false);
            return;
        }

        await waitPendingRequests();

        const res = await fetch('/api/entrenos', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            credentials: 'same-origin',
            body: JSON.stringify({
                rutina_id: rutinaId,
                ejercicios: ejercicios.map((e) => e.ejercicio_id ?? e.id),
            }),
        });

        if (!res.ok) {
            alert('No se pudo iniciar el entreno.');
            setStartingEntreno(false);
            return;
        }

        const data = await res.json();
        window.location.href = `/entreno/${data.entreno_id}`;
    };

    if (!rutina) {
        return <div className="p-4 text-center">Cargando rutina...</div>;
    }

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0">{rutina.nombre}</h2>
                <small className="text-secondary">
                    Configura objetivos para tu entreno
                </small>
            </div>

            <div className="container py-3 pb-5">
                <div className="d-flex align-items-center justify-content-between mb-3">
                    {isLoggedIn && (
                        <button
                            className="btn btn-outline-light btn-sm"
                            onClick={() => setEditingMeta((v) => !v)}
                        >
                            <i className="bi bi-pencil-square me-1" />
                            {editingMeta ? 'Cerrar editor' : 'Editar rutina'}
                        </button>
                    )}

                    {!isLoggedIn && (
                        <span className="small text-secondary">
                            Ajusta los objetivos y empieza tu entreno de prueba
                        </span>
                    )}

                    {isLoggedIn && (
                        <button
                            className="btn btn-outline-danger btn-sm"
                            onClick={deleteRutina}
                        >
                            <i className="bi bi-trash me-1" />
                            Eliminar rutina
                        </button>
                    )}
                </div>

                {editingMeta && (
                    <div className="card bg-dark mb-3 border-secondary">
                        <div className="card-body">
                            <div className="mb-2">
                                <label className="form-label">Nombre</label>
                                <input
                                    className="form-control text-white"
                                    style={{
                                        backgroundColor: '#1f1f1f',
                                        borderColor: '#3a3a3a',
                                    }}
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">
                                    Descripción
                                </label>
                                <textarea
                                    className="form-control text-white"
                                    rows={2}
                                    style={{
                                        backgroundColor: '#1f1f1f',
                                        borderColor: '#3a3a3a',
                                    }}
                                    value={descripcion}
                                    onChange={(e) =>
                                        setDescripcion(e.target.value)
                                    }
                                />
                            </div>
                            <button
                                className="btn btn-primary btn-sm"
                                disabled={savingMeta}
                                onClick={saveMetadata}
                            >
                                {savingMeta ? 'Guardando...' : 'Guardar datos'}
                            </button>
                        </div>
                    </div>
                )}

                {error && (
                    <div className="mb-3">
                        <div className="alert alert-danger mb-2 py-2">
                            {error}
                        </div>
                    </div>
                )}

                <h4 className="mb-3">Ejercicios</h4>

                {ejercicios.map((ej, index) => (
                    <div
                        key={ej.id}
                        className="card bg-dark mb-3 border-secondary"
                    >
                        <div className="card-body">
                            <div className="d-flex justify-content-between align-items-start mb-2 gap-2">
                                <div>
                                    <div className="fw-bold text-white">
                                        {index + 1}. {ej.ejercicio?.nombre}
                                    </div>
                                    <small className="text-secondary">
                                        {ej.ejercicio?.musculo_principal
                                            ?.nombre ?? '—'}
                                    </small>
                                </div>

                                <div className="d-flex gap-1">
                                    {isLoggedIn && (
                                        <>
                                            <button
                                                className="btn btn-outline-light btn-sm"
                                                onClick={() =>
                                                    moveEjercicio(index, -1)
                                                }
                                                disabled={
                                                    index === 0 || reordering
                                                }
                                                title="Subir"
                                            >
                                                <i className="bi bi-arrow-up" />
                                            </button>
                                            <button
                                                className="btn btn-outline-light btn-sm"
                                                onClick={() =>
                                                    moveEjercicio(index, 1)
                                                }
                                                disabled={
                                                    index ===
                                                        ejercicios.length - 1 ||
                                                    reordering
                                                }
                                                title="Bajar"
                                            >
                                                <i className="bi bi-arrow-down" />
                                            </button>
                                            <button
                                                className="btn btn-outline-danger btn-sm"
                                                onClick={() =>
                                                    setDeleteTarget(ej)
                                                }
                                                title="Eliminar"
                                            >
                                                <i className="bi bi-x-lg" />
                                            </button>
                                        </>
                                    )}
                                    <a
                                        href={`/detalle-ejercicio/${ej.ejercicio_id}`}
                                        className="btn btn-outline-light btn-sm"
                                    >
                                        Ver
                                    </a>
                                </div>
                            </div>

                            <div className="row g-2">
                                <div className="col-4">
                                    <label className="form-label small mb-1 text-white">
                                        Series
                                    </label>
                                    <input
                                        type="number"
                                        className="form-control form-control-sm text-white"
                                        style={{
                                            backgroundColor: '#12151d',
                                            borderColor: '#2d3342',
                                        }}
                                        min="1"
                                        value={ej.series ?? 3}
                                        onChange={(e) =>
                                            updateEjercicioField(
                                                ej.id,
                                                'series',
                                                e.target.value,
                                            )
                                        }
                                        onBlur={() => {
                                            trackRequest(
                                                saveEjercicioField(ej),
                                            );
                                        }}
                                    />
                                </div>
                                <div className="col-4">
                                    <label className="form-label small mb-1 text-white">
                                        Reps
                                    </label>
                                    <input
                                        type="number"
                                        className="form-control form-control-sm text-white"
                                        style={{
                                            backgroundColor: '#12151d',
                                            borderColor: '#2d3342',
                                        }}
                                        min="1"
                                        step="1"
                                        value={ej.repeticiones ?? ''}
                                        onChange={(e) =>
                                            updateEjercicioField(
                                                ej.id,
                                                'repeticiones',
                                                e.target.value,
                                            )
                                        }
                                        onBlur={() => {
                                            trackRequest(
                                                saveEjercicioField(ej),
                                            );
                                        }}
                                    />
                                </div>
                                <div className="col-4">
                                    <label className="form-label small mb-1 text-white">
                                        Descanso (s)
                                    </label>
                                    <input
                                        type="number"
                                        className="form-control form-control-sm text-white"
                                        style={{
                                            backgroundColor: '#12151d',
                                            borderColor: '#2d3342',
                                        }}
                                        min="0"
                                        value={ej.descanso ?? 90}
                                        onChange={(e) =>
                                            updateEjercicioField(
                                                ej.id,
                                                'descanso',
                                                e.target.value,
                                            )
                                        }
                                        onBlur={() => {
                                            trackRequest(
                                                saveEjercicioField(ej),
                                            );
                                        }}
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                ))}

                <button
                    className="btn btn-primary mt-3 w-100 py-2"
                    onClick={empezarEntreno}
                    disabled={ejercicios.length === 0 || startingEntreno}
                >
                    {startingEntreno
                        ? 'Preparando entreno...'
                        : 'Empezar entreno'}
                </button>
            </div>

            {deleteTarget && (
                <>
                    <div
                        className="modal fade show d-block"
                        tabIndex="-1"
                        role="dialog"
                    >
                        <div
                            className="modal-dialog modal-dialog-centered"
                            role="document"
                        >
                            <div className="modal-content bg-dark border-secondary text-white">
                                <div className="modal-header border-secondary">
                                    <h5 className="modal-title">
                                        Eliminar ejercicio
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close btn-close-white"
                                        onClick={() => setDeleteTarget(null)}
                                    />
                                </div>
                                <div className="modal-body">
                                    ¿Quieres eliminar este ejercicio de la
                                    rutina?
                                </div>
                                <div className="modal-footer border-secondary">
                                    <button
                                        type="button"
                                        className="btn btn-outline-light"
                                        onClick={() => setDeleteTarget(null)}
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-danger"
                                        onClick={confirmDeleteEjercicio}
                                        disabled={savingId === deleteTarget.id}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show" />
                </>
            )}

            <BottomNav active="entrenamiento" />
        </div>
    );
}
