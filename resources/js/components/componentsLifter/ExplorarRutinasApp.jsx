import { useEffect, useState } from 'react';

export default function ExplorarRutinasApp() {
    const [rutinas, setRutinas] = useState([]);

    useEffect(() => {
        fetch('/api/rutinas')
            .then((res) => res.json())
            .then((data) => setRutinas(data));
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

            <div className="container py-3">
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

                            <button className="btn btn-outline-light btn-sm">
                                Ver
                            </button>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
}
