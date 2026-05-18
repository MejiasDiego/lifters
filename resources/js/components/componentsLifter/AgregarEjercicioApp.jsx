import { useEffect, useMemo, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

export default function AgregarEjercicioApp() {
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [creating, setCreating] = useState(false);
    const [search, setSearch] = useState('');
    const [equipamientoFilter, setEquipamientoFilter] = useState('all');
    const [musculoFilter, setMusculoFilter] = useState('all');
    const [showEquipamientoModal, setShowEquipamientoModal] = useState(false);
    const [showMusculoModal, setShowMusculoModal] = useState(false);
    const [rawEjercicios, setRawEjercicios] = useState([]);
    const [selectedIds, setSelectedIds] = useState([]);

    const params = new URLSearchParams(window.location.search);
    const nombreParam = (params.get('nombre') || '').trim();
    const nombreRutina = nombreParam || 'Rutina sin nombre';

    useEffect(() => {
        fetch('/api/ejercicios')
            .then((res) => {
                if (!res.ok)
                    throw new Error('No se pudieron cargar ejercicios');
                return res.json();
            })
            .then((data) => {
                setRawEjercicios(Array.isArray(data) ? data : []);
                setLoading(false);
            })
            .catch(() => {
                setError('No se pudieron cargar los ejercicios.');
                setLoading(false);
            });
    }, []);

    const equipamientos = useMemo(
        () => [
            ...new Map(
                rawEjercicios
                    .filter((item) => item.equipamiento)
                    .map((item) => [item.equipamiento.id, item.equipamiento]),
            ).values(),
        ],
        [rawEjercicios],
    );

    const musculos = useMemo(
        () => [
            ...new Map(
                rawEjercicios
                    .filter((item) => item.musculo_principal)
                    .map((item) => [
                        item.musculo_principal.id,
                        item.musculo_principal,
                    ]),
            ).values(),
        ],
        [rawEjercicios],
    );

    const ejercicios = useMemo(() => {
        const q = search.trim().toLowerCase();
        return rawEjercicios.filter((item) => {
            if (
                q &&
                !String(item.nombre || '')
                    .toLowerCase()
                    .includes(q)
            ) {
                return false;
            }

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

            return true;
        });
    }, [rawEjercicios, search, equipamientoFilter, musculoFilter]);

    const toggleSeleccion = (id) => {
        setSelectedIds((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    const crearRutinaConSeleccion = async () => {
        setCreating(true);
        setError('');

        try {
            const rutinaRes = await fetch('/api/rutinas', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    nombre: nombreRutina,
                    descripcion: '',
                }),
            });

            if (!rutinaRes.ok) throw new Error('No se pudo crear la rutina');
            const rutinaData = await rutinaRes.json();
            const rutinaId = rutinaData.rutina_id;

            await fetch(`/api/rutinas/${rutinaId}/ejercicios`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({
                    ejercicios: selectedIds,
                }),
            });

            window.location.href = `/rutina/${rutinaId}`;
        } catch {
            setError('No se pudo crear la rutina con los ejercicios elegidos.');
            setCreating(false);
        }
    };

    const equipamientoLabel =
        equipamientoFilter === 'all'
            ? 'Todo Equipamiento'
            : equipamientos.find(
                  (item) => String(item.id) === equipamientoFilter,
              )?.nombre || 'Equipamiento';

    const musculoLabel =
        musculoFilter === 'all'
            ? 'Todos Músculos'
            : musculos.find((item) => String(item.id) === musculoFilter)
                  ?.nombre || 'Músculo';

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="d-flex align-items-center justify-content-between px-3 py-3"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <button
                    className="btn btn-link text-decoration-none p-0 text-white"
                    onClick={() => (window.location.href = '/crear-rutina')}
                >
                    Cancelar
                </button>

                <h2 className="m-0" style={{ fontSize: '1.1rem' }}>
                    Agregar ejercicio
                </h2>

                <button
                    className="btn btn-primary btn-sm"
                    onClick={crearRutinaConSeleccion}
                    disabled={creating}
                >
                    {creating ? 'Creando...' : `Crear (${selectedIds.length})`}
                </button>
            </div>

            <div className="container py-3 pb-5">
                <div className="fw-semibold mb-2 text-center">
                    {nombreRutina}
                </div>

                {error && (
                    <div className="alert alert-danger py-2">{error}</div>
                )}

                <div className="mb-3">
                    <input
                        type="text"
                        className="form-control text-white"
                        style={{
                            backgroundColor: '#212529',
                            borderColor: '#343a40',
                        }}
                        placeholder="Buscar por nombre de ejercicio..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />
                </div>

                <div className="row g-2 mb-3">
                    <div className="col-6">
                        <button
                            className="btn btn-dark w-100 border border-secondary"
                            style={{ backgroundColor: '#212529' }}
                            onClick={() => setShowEquipamientoModal(true)}
                        >
                            <i className="bi bi-filter-circle me-1" />
                            {equipamientoLabel}
                        </button>
                    </div>
                    <div className="col-6">
                        <button
                            className="btn btn-dark w-100 border border-secondary"
                            style={{ backgroundColor: '#212529' }}
                            onClick={() => setShowMusculoModal(true)}
                        >
                            <i className="bi bi-filter-circle me-1" />
                            {musculoLabel}
                        </button>
                    </div>
                </div>

                {loading ? (
                    <div className="text-secondary">Cargando ejercicios...</div>
                ) : (
                    <div className="list-group">
                        {ejercicios.map((ej) => (
                            <div
                                key={ej.id}
                                className="list-group-item d-flex justify-content-between align-items-center border-secondary bg-black text-white"
                            >
                                <div>
                                    <div className="fw-semibold">
                                        {ej.nombre}
                                    </div>
                                    <small className="text-secondary">
                                        {ej.musculo_principal?.nombre ?? '—'} ·{' '}
                                        {ej.equipamiento?.nombre ??
                                            'Sin equipamiento'}
                                    </small>
                                </div>

                                <button
                                    className={`btn btn-sm ${
                                        selectedIds.includes(ej.id)
                                            ? 'btn-success'
                                            : 'btn-outline-light'
                                    }`}
                                    onClick={() => toggleSeleccion(ej.id)}
                                >
                                    {selectedIds.includes(ej.id)
                                        ? 'Añadido'
                                        : 'Añadir'}
                                </button>
                            </div>
                        ))}

                        {ejercicios.length === 0 && (
                            <div className="small py-3 text-secondary">
                                No hay ejercicios con estos filtros.
                            </div>
                        )}
                    </div>
                )}
            </div>

            {showEquipamientoModal && (
                <>
                    <div
                        className="modal fade show d-block"
                        tabIndex="-1"
                        role="dialog"
                    >
                        <div
                            className="modal-dialog modal-dialog-scrollable modal-dialog-centered"
                            role="document"
                        >
                            <div className="modal-content bg-dark border-secondary text-white">
                                <div className="modal-header border-secondary">
                                    <h5 className="modal-title">
                                        Equipamiento
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close btn-close-white"
                                        onClick={() =>
                                            setShowEquipamientoModal(false)
                                        }
                                    />
                                </div>
                                <div className="modal-body">
                                    <div className="row g-2">
                                        <div className="col-6">
                                            <button
                                                className={`btn w-100 ${
                                                    equipamientoFilter === 'all'
                                                        ? 'btn-primary'
                                                        : 'btn-outline-light'
                                                }`}
                                                onClick={() => {
                                                    setEquipamientoFilter(
                                                        'all',
                                                    );
                                                    setShowEquipamientoModal(
                                                        false,
                                                    );
                                                }}
                                            >
                                                Todo
                                            </button>
                                        </div>
                                        {equipamientos.map((item) => (
                                            <div
                                                className="col-6"
                                                key={item.id}
                                            >
                                                <button
                                                    className={`btn w-100 ${
                                                        equipamientoFilter ===
                                                        String(item.id)
                                                            ? 'btn-primary'
                                                            : 'btn-outline-light'
                                                    }`}
                                                    onClick={() => {
                                                        setEquipamientoFilter(
                                                            String(item.id),
                                                        );
                                                        setShowEquipamientoModal(
                                                            false,
                                                        );
                                                    }}
                                                >
                                                    {item.nombre}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show" />
                </>
            )}

            {showMusculoModal && (
                <>
                    <div
                        className="modal fade show d-block"
                        tabIndex="-1"
                        role="dialog"
                    >
                        <div
                            className="modal-dialog modal-dialog-scrollable modal-dialog-centered"
                            role="document"
                        >
                            <div className="modal-content bg-dark border-secondary text-white">
                                <div className="modal-header border-secondary">
                                    <h5 className="modal-title">Músculos</h5>
                                    <button
                                        type="button"
                                        className="btn-close btn-close-white"
                                        onClick={() =>
                                            setShowMusculoModal(false)
                                        }
                                    />
                                </div>
                                <div className="modal-body">
                                    <div className="row g-2">
                                        <div className="col-6">
                                            <button
                                                className={`btn w-100 ${
                                                    musculoFilter === 'all'
                                                        ? 'btn-primary'
                                                        : 'btn-outline-light'
                                                }`}
                                                onClick={() => {
                                                    setMusculoFilter('all');
                                                    setShowMusculoModal(false);
                                                }}
                                            >
                                                Todo
                                            </button>
                                        </div>
                                        {musculos.map((item) => (
                                            <div
                                                className="col-6"
                                                key={item.id}
                                            >
                                                <button
                                                    className={`btn w-100 ${
                                                        musculoFilter ===
                                                        String(item.id)
                                                            ? 'btn-primary'
                                                            : 'btn-outline-light'
                                                    }`}
                                                    onClick={() => {
                                                        setMusculoFilter(
                                                            String(item.id),
                                                        );
                                                        setShowMusculoModal(
                                                            false,
                                                        );
                                                    }}
                                                >
                                                    {item.nombre}
                                                </button>
                                            </div>
                                        ))}
                                    </div>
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
