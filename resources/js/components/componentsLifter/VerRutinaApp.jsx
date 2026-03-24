import { useEffect, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

export default function VerRutinaApp() {
    const rutinaId = window.location.pathname.split('/').pop();

    const [rutina, setRutina] = useState(null);
    const [ejercicios, setEjercicios] = useState([]);
    const [editingMeta, setEditingMeta] = useState(false);
    const [nombre, setNombre] = useState('');
    const [descripcion, setDescripcion] = useState('');
    const [savingMeta, setSavingMeta] = useState(false);
    const [savingList, setSavingList] = useState(false);
    const [error, setError] = useState('');

    const loadRutina = () => {
        fetch(`/api/rutinas/${rutinaId}`)
            .then((res) => {
                if (!res.ok) {
                    throw new Error('No se pudo cargar la rutina');
                }

                return res.json();
            })
            .then((data) => {
                setRutina(data);
                setEjercicios(data.ejercicios || []);
                setNombre(data.nombre || '');
                setDescripcion(data.descripcion || '');
            })
            .catch(() => {
                setError('No se pudo cargar la rutina.');
            });
    };

    useEffect(() => {
        loadRutina();
    }, []);

    const moveEjercicio = (index, direction) => {
        const newIndex = index + direction;

        if (newIndex < 0 || newIndex >= ejercicios.length) {
            return;
        }

        const next = [...ejercicios];
        const [item] = next.splice(index, 1);
        next.splice(newIndex, 0, item);
        setEjercicios(next);
    };

    const removeEjercicio = (index) => {
        setEjercicios((prev) => prev.filter((_, i) => i !== index));
    };

    const updateEjercicioField = (index, field, value) => {
        setEjercicios((prev) => {
            const next = [...prev];
            next[index] = { ...next[index], [field]: value };
            return next;
        });
    };

    const saveMetadata = async () => {
        setSavingMeta(true);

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

            if (!res.ok) {
                throw new Error('No se pudo guardar');
            }

            setRutina((prev) => ({ ...prev, nombre, descripcion }));
            setEditingMeta(false);
        } catch {
            setError('No se pudo guardar el nombre o la descripcion.');
        } finally {
            setSavingMeta(false);
        }
    };

    const saveEjercicios = async () => {
        setSavingList(true);

        try {
            const payload = ejercicios.map((ej) => ({
                ejercicio_id: ej.ejercicio_id,
                series: Number(ej.series || 3),
                repeticiones: String(ej.repeticiones || '10'),
                peso:
                    ej.peso === '' || ej.peso === null
                        ? null
                        : Number(ej.peso || 0),
                descanso: Number(ej.descanso || 90),
                notas: ej.notas || null,
            }));

            const res = await fetch(`/api/rutinas/${rutinaId}/ejercicios`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({ ejercicios: payload }),
            });

            if (!res.ok) {
                throw new Error('No se pudo guardar la configuracion');
            }

            loadRutina();
        } catch {
            setError('No se pudo guardar la configuracion de ejercicios.');
        } finally {
            setSavingList(false);
        }
    };

    const deleteRutina = async () => {
        const confirmed = window.confirm(
            'Seguro que quieres eliminar esta rutina?',
        );

        if (!confirmed) {
            return;
        }

        try {
            const res = await fetch(`/api/rutinas/${rutinaId}`, {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
            });

            if (!res.ok) {
                throw new Error('No se pudo eliminar');
            }

            window.location.href = '/explorar-rutinas';
        } catch {
            setError('No se pudo eliminar la rutina.');
        }
    };

    const empezarEntreno = async () => {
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
                className="w-100 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0">{rutina.nombre}</h2>
            </div>

            <div className="container py-3 pb-5">
                <div className="d-flex mb-3 gap-2">
                    <button
                        className="btn btn-outline-light btn-sm"
                        onClick={() => setEditingMeta((v) => !v)}
                    >
                        {editingMeta ? 'Cancelar' : 'Editar rutina'}
                    </button>
                    <button
                        className="btn btn-outline-danger btn-sm"
                        onClick={deleteRutina}
                    >
                        Eliminar
                    </button>
                </div>

                {editingMeta && (
                    <div className="card bg-dark mb-3 border-secondary">
                        <div className="card-body">
                            <div className="mb-2">
                                <label className="form-label">Nombre</label>
                                <input
                                    className="form-control"
                                    value={nombre}
                                    onChange={(e) => setNombre(e.target.value)}
                                />
                            </div>
                            <div className="mb-3">
                                <label className="form-label">
                                    Descripcion
                                </label>
                                <textarea
                                    className="form-control"
                                    rows={2}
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

                <h4 className="mb-3">Ejercicios</h4>

                {error && (
                    <div className="alert alert-danger py-2">{error}</div>
                )}

                <div className="list-group">
                    {ejercicios.map((ej, index) => (
                        <div
                            key={ej.id}
                            className="list-group-item border-secondary bg-black text-white"
                        >
                            <div className="d-flex justify-content-between align-items-start gap-2">
                                <div>
                                    <div className="fw-bold">
                                        {index + 1}. {ej.ejercicio?.nombre}
                                    </div>
                                    <small className="text-secondary">
                                        {ej.ejercicio?.musculo_principal
                                            ?.nombre ?? '—'}
                                    </small>
                                </div>

                                <div className="d-flex gap-1">
                                    <button
                                        className="btn btn-outline-light btn-sm"
                                        onClick={() => moveEjercicio(index, -1)}
                                        disabled={index === 0}
                                    >
                                        ↑
                                    </button>
                                    <button
                                        className="btn btn-outline-light btn-sm"
                                        onClick={() => moveEjercicio(index, 1)}
                                        disabled={
                                            index === ejercicios.length - 1
                                        }
                                    >
                                        ↓
                                    </button>
                                    <button
                                        className="btn btn-outline-danger btn-sm"
                                        onClick={() => removeEjercicio(index)}
                                    >
                                        x
                                    </button>
                                    <a
                                        href={`/detalle-ejercicio/${ej.ejercicio_id}`}
                                        className="btn btn-outline-light btn-sm"
                                    >
                                        Ver
                                    </a>
                                </div>
                            </div>

                            <div className="row g-2 mt-2">
                                <div className="col-4">
                                    <label className="form-label small mb-1">
                                        Series
                                    </label>
                                    <input
                                        type="number"
                                        className="form-control form-control-sm"
                                        min="1"
                                        value={ej.series ?? 3}
                                        onChange={(e) =>
                                            updateEjercicioField(
                                                index,
                                                'series',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-4">
                                    <label className="form-label small mb-1">
                                        Reps
                                    </label>
                                    <input
                                        className="form-control form-control-sm"
                                        value={ej.repeticiones ?? ''}
                                        onChange={(e) =>
                                            updateEjercicioField(
                                                index,
                                                'repeticiones',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                                <div className="col-4">
                                    <label className="form-label small mb-1">
                                        Descanso (s)
                                    </label>
                                    <input
                                        type="number"
                                        className="form-control form-control-sm"
                                        min="0"
                                        value={ej.descanso ?? 90}
                                        onChange={(e) =>
                                            updateEjercicioField(
                                                index,
                                                'descanso',
                                                e.target.value,
                                            )
                                        }
                                    />
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                <button
                    className="btn btn-outline-info mt-3 w-100 py-2"
                    onClick={saveEjercicios}
                    disabled={savingList || ejercicios.length === 0}
                >
                    {savingList
                        ? 'Guardando configuracion...'
                        : 'Guardar orden y parametros'}
                </button>

                <button
                    className="btn btn-primary mt-4 w-100 py-2"
                    onClick={empezarEntreno}
                    disabled={ejercicios.length === 0}
                >
                    Empezar Entreno
                </button>
            </div>

            <BottomNav active="entrenamiento" />
        </div>
    );
}
