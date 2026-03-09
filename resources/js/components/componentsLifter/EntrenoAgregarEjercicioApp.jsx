import { useEffect, useState } from 'react';

export default function EntrenoAgregarEjercicioApp() {
    const entrenoId = window.location.pathname.split('/')[2]; // /entreno/{id}/agregar-ejercicio
    const [ejercicios, setEjercicios] = useState([]);
    const [loading, setLoading] = useState(true);
    const [adding, setAdding] = useState(null); // id del ejercicio que se está añadiendo

    useEffect(() => {
        fetch('/api/ejercicios')
            .then((res) => res.json())
            .then((data) => {
                setEjercicios(data);
                setLoading(false);
            })
            .catch(() => {
                setEjercicios([]);
                setLoading(false);
            });
    }, []);

    const addToEntreno = async (ejercicioId) => {
        setAdding(ejercicioId);
        try {
            const res = await fetch(`/api/entrenos/${entrenoId}/ejercicios`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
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

            <div className="container py-3">
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Buscar ejercicio..."
                    onChange={(e) => {
                        const q = e.target.value.toLowerCase();
                        setEjercicios((prev) =>
                            prev.map((item) => ({
                                ...item,
                                _visible: item.nombre.toLowerCase().includes(q),
                            })),
                        );
                    }}
                />

                {loading ? (
                    <div className="text-center text-secondary">
                        Cargando ejercicios...
                    </div>
                ) : (
                    <div className="list-group">
                        {ejercicios
                            .filter((e) => e._visible !== false)
                            .map((ej) => (
                                <div
                                    key={ej.id}
                                    className="list-group-item d-flex justify-content-between align-items-center border-secondary bg-black text-white"
                                >
                                    <div>
                                        <div className="fw-bold">
                                            {ej.nombre}
                                        </div>
                                        <small className="text-secondary">
                                            {ej.musculo_principal?.nombre ??
                                                '—'}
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
        </div>
    );
}
