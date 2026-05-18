import { useEffect, useMemo, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

export default function RutinaAgregarEjercicioApp() {
    const rutinaId = window.location.pathname.split('/')[2];
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [adding, setAdding] = useState(null);
    const [search, setSearch] = useState('');
    const [equipamientoFilter, setEquipamientoFilter] = useState('all');
    const [musculoFilter, setMusculoFilter] = useState('all');
    const [allEjercicios, setAllEjercicios] = useState([]);
    const [rutinaEjercicioIds, setRutinaEjercicioIds] = useState(new Set());

    useEffect(() => {
        Promise.all([
            fetch('/api/ejercicios').then((res) => {
                if (!res.ok) {
                    throw new Error('No se pudieron cargar ejercicios');
                }

                return res.json();
            }),
            fetch(`/api/rutinas/${rutinaId}`).then((res) => {
                if (!res.ok) {
                    throw new Error('No se pudo cargar la rutina');
                }

                return res.json();
            }),
        ])
            .then(([ejerciciosData, rutinaData]) => {
                setAllEjercicios(
                    Array.isArray(ejerciciosData) ? ejerciciosData : [],
                );
                const currentIds = new Set(
                    (rutinaData?.ejercicios || []).map(
                        (item) => item.ejercicio_id,
                    ),
                );
                setRutinaEjercicioIds(currentIds);
            })
            .catch(() =>
                setError('No se pudieron cargar los ejercicios de la rutina.'),
            )
            .finally(() => setLoading(false));
    }, [rutinaId]);

    const equipamientos = useMemo(() => {
        return [
            ...new Map(
                allEjercicios
                    .filter((item) => item.equipamiento)
                    .map((item) => [item.equipamiento.id, item.equipamiento]),
            ).values(),
        ];
    }, [allEjercicios]);

    const musculos = useMemo(() => {
        return [
            ...new Map(
                allEjercicios
                    .filter((item) => item.musculo_principal)
                    .map((item) => [
                        item.musculo_principal.id,
                        item.musculo_principal,
                    ]),
            ).values(),
        ];
    }, [allEjercicios]);

    const ejercicios = useMemo(() => {
        const q = search.trim().toLowerCase();
        return allEjercicios.filter((item) => {
            if (rutinaEjercicioIds.has(item.id)) return false;

            if (equipamientoFilter !== 'all') {
                if (
                    String(item.equipamiento?.id || '') !== equipamientoFilter
                ) {
                    return false;
                }
            }

            if (musculoFilter !== 'all') {
                if (
                    String(item.musculo_principal?.id || '') !== musculoFilter
                ) {
                    return false;
                }
            }

            if (
                q &&
                !String(item.nombre || '')
                    .toLowerCase()
                    .includes(q)
            ) {
                return false;
            }

            return true;
        });
    }, [
        allEjercicios,
        search,
        equipamientoFilter,
        musculoFilter,
        rutinaEjercicioIds,
    ]);

    const addToRutina = async (ejercicioId) => {
        setAdding(ejercicioId);
        setError('');

        try {
            const res = await fetch(`/api/rutinas/${rutinaId}/ejercicios/add`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({ ejercicio_id: ejercicioId }),
            });

            if (!res.ok) {
                throw new Error('No se pudo añadir');
            }

            setRutinaEjercicioIds((prev) => new Set([...prev, ejercicioId]));
            window.location.href = `/rutina/${rutinaId}`;
        } catch {
            setError('No se pudo añadir el ejercicio a la rutina.');
        } finally {
            setAdding(null);
        }
    };

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="d-flex align-items-center justify-content-between px-3 py-3"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <button
                    className="btn btn-link p-0 text-white"
                    onClick={() =>
                        (window.location.href = `/rutina/${rutinaId}`)
                    }
                >
                    <i className="bi bi-chevron-left fs-4" />
                </button>
                <h5 className="m-0">Añadir ejercicio</h5>
                <div style={{ width: 26 }} />
            </div>

            <div className="container py-3 pb-5">
                {error && (
                    <div className="alert alert-danger py-2">{error}</div>
                )}

                <div className="mb-3">
                    <input
                        type="text"
                        className="form-control"
                        placeholder="Buscar ejercicio..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="row g-2 mb-3">
                    <div className="col-md-6 col-12">
                        <label className="form-label small mb-1 text-secondary">
                            Equipamiento
                        </label>
                        <select
                            className="form-select"
                            value={equipamientoFilter}
                            onChange={(e) =>
                                setEquipamientoFilter(e.target.value)
                            }
                        >
                            <option value="all">Todo Equipamiento</option>
                            {equipamientos.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                    <div className="col-md-6 col-12">
                        <label className="form-label small mb-1 text-secondary">
                            Músculo
                        </label>
                        <select
                            className="form-select"
                            value={musculoFilter}
                            onChange={(e) => setMusculoFilter(e.target.value)}
                        >
                            <option value="all">Todos Músculos</option>
                            {musculos.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.nombre}
                                </option>
                            ))}
                        </select>
                    </div>
                </div>

                {loading ? (
                    <div className="text-secondary">Cargando ejercicios...</div>
                ) : (
                    <div className="list-group">
                        {ejercicios.map((ej) => (
                            <div
                                key={ej.id}
                                className="list-group-item d-flex align-items-center justify-content-between border-secondary bg-black text-white"
                            >
                                <div>
                                    <div className="fw-bold">{ej.nombre}</div>
                                    <small className="text-secondary">
                                        {ej.musculo_principal?.nombre ?? '—'} ·{' '}
                                        {ej.equipamiento?.nombre ??
                                            'Sin equipamiento'}
                                    </small>
                                </div>
                                <button
                                    className="btn btn-sm btn-primary"
                                    onClick={() => addToRutina(ej.id)}
                                    disabled={adding !== null}
                                >
                                    {adding === ej.id
                                        ? 'Añadiendo...'
                                        : 'Añadir'}
                                </button>
                            </div>
                        ))}

                        {ejercicios.length === 0 && (
                            <div className="small py-2 text-secondary">
                                No hay ejercicios disponibles con estos filtros.
                            </div>
                        )}
                    </div>
                )}
            </div>

            <BottomNav active="entrenamiento" />
        </div>
    );
}
