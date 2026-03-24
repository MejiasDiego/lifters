import { useEffect, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';

export default function ExplorarRutinasApp() {
    const [rutinas, setRutinas] = useState([]);
    const [error, setError] = useState('');

    useEffect(() => {
        fetch('/api/rutinas')
            .then((res) => {
                if (!res.ok) {
                    throw new Error('No se pudieron cargar las rutinas');
                }

                return res.json();
            })
            .then((data) => setRutinas(data))
            .catch(() => setError('No se pudieron cargar las rutinas.'));
    }, []);

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            {/* HEADER */}
            <div
                className="w-100 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0">Explorar Rutinas</h2>
            </div>

            <div className="container py-3 pb-5">
                <button
                    className="btn btn-link text-decoration-none mb-3 p-0 text-white"
                    onClick={() => (window.location.href = '/entrenamiento')}
                >
                    ← Volver
                </button>

                {error && (
                    <div className="alert alert-danger py-2">{error}</div>
                )}

                {rutinas.length === 0 && (
                    <p className="text-secondary">
                        Todavía no has creado ninguna rutina.
                    </p>
                )}

                <div className="list-group">
                    {rutinas.map((r) => (
                        <div
                            key={r.id}
                            className="list-group-item d-flex justify-content-between align-items-center border-secondary bg-black text-white"
                        >
                            <div>
                                <div className="fw-bold">{r.nombre}</div>
                                <small className="text-secondary">
                                    {r.ejercicios_count} ejercicios
                                </small>
                            </div>

                            <button
                                className="btn btn-outline-light btn-sm"
                                onClick={() =>
                                    (window.location.href = `/rutina/${r.id}`)
                                }
                            >
                                Ver
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <BottomNav active="entrenamiento" />
        </div>
    );
}
