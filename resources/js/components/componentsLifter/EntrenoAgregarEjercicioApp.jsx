import { useEffect, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

export default function EntrenoAgregarEjercicioApp() {
    const entrenoId = window.location.pathname.split('/')[2]; // /entreno/{id}/agregar-ejercicio
    const [ejercicios, setEjercicios] = useState([]);
    const [rawEjercicios, setRawEjercicios] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [adding, setAdding] = useState(null); // id del ejercicio que se está añadiendo
    const [equipamientoFilter, setEquipamientoFilter] = useState('all');
    const [musculoFilter, setMusculoFilter] = useState('all');

    useEffect(() => {
        fetch('/api/ejercicios')
            .then((res) => {
                if (!res.ok) {
                    throw new Error("No s'han pogut carregar els exercicis");
                }

                return res.json();
            })
            .then((data) => {
                setRawEjercicios(data);
                setEjercicios(data);
                setLoading(false);
            })
            .catch(() => {
                setEjercicios([]);
                setError("No s'han pogut carregar els exercicis.");
                setLoading(false);
            });
    }, []);

    useEffect(() => {
        const q = search.trim().toLowerCase();

        if (!q) {
            setEjercicios(rawEjercicios);
            return;
        }

        setEjercicios(
            rawEjercicios.filter((item) => {
                if (!item.nombre.toLowerCase().includes(q)) {
                    return false;
                }

                if (equipamientoFilter !== 'all') {
                    if (
                        String(item.equipamiento?.id || '') !==
                        equipamientoFilter
                    ) {
                        return false;
                    }
                }

                if (musculoFilter !== 'all') {
                    if (
                        String(item.musculo_principal?.id || '') !==
                        musculoFilter
                    ) {
                        return false;
                    }
                }

                return true;
            }),
        );
    }, [search, rawEjercicios, equipamientoFilter, musculoFilter]);

    const equipamientos = [
        ...new Map(
            rawEjercicios
                .filter((item) => item.equipamiento)
                .map((item) => [item.equipamiento.id, item.equipamiento]),
        ).values(),
    ];

    const musculos = [
        ...new Map(
            rawEjercicios
                .filter((item) => item.musculo_principal)
                .map((item) => [
                    item.musculo_principal.id,
                    item.musculo_principal,
                ]),
        ).values(),
    ];

    const addToEntreno = async (ejercicioId) => {
        setAdding(ejercicioId);
        try {
            const res = await fetch(`/api/entrenos/${entrenoId}/ejercicios`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({ ejercicio_id: ejercicioId }),
            });

            if (!res.ok) throw new Error('Error añadiendo ejercicio');

            // redirigir de vuelta al entreno
            window.location.href = `/entreno/${entrenoId}`;
        } catch (err) {
            alert('No se pudo añadir el ejercicio. Intenta de nuevo.');
            setAdding(null);
        }
    };

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="d-flex justify-content-between align-items-center px-3 py-3"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <button
                    className="btn btn-link text-white"
                    onClick={() => window.history.back()}
                >
                    <i className="bi bi-chevron-left fs-4"></i>
                </button>
                <h5 className="m-0">Agregar ejercicio</h5>
                <div style={{ width: 36 }}></div>
            </div>

            <div className="container py-3 pb-5">
                {error && (
                    <div className="alert alert-danger py-2">{error}</div>
                )}

                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Buscar ejercicio..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                />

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
                    <div className="text-center text-secondary">
                        Cargando ejercicios...
                    </div>
                ) : (
                    <div className="list-group">
                        {ejercicios.map((ej) => (
                            <div
                                key={ej.id}
                                className="list-group-item d-flex justify-content-between align-items-center border-secondary bg-black text-white"
                            >
                                <div>
                                    <div className="fw-bold">{ej.nombre}</div>
                                    <small className="text-secondary">
                                        {ej.musculo_principal?.nombre ?? '—'}
                                    </small>
                                </div>

                                <button
                                    className="btn btn-sm btn-outline-light"
                                    onClick={() => addToEntreno(ej.id)}
                                    disabled={adding !== null}
                                >
                                    {adding === ej.id
                                        ? 'Añadiendo...'
                                        : 'Añadir'}
                                </button>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            <BottomNav active="entrenamiento" />
        </div>
    );
}
