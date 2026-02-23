import { useEffect, useState } from 'react';

export default function ExplorarRutinasApp() {
    const [rutinas, setRutinas] = useState([]);

    useEffect(() => {
        fetch('/api/rutinas')
            .then((res) => res.json())
            .then((data) => setRutinas(data));
    }, []);

    return (
        <div className="container-fluid min-vh-100 bg-black px-3 py-4 text-white">
            <h2 className="mb-4">Explorar Rutinas</h2>

            {rutinas.length === 0 && (
                <p className="text-secondary">
                    Todavía no has creado ninguna rutina.
                </p>
            )}

            <div className="list-group">
                {rutinas.map((r) => (
                    <div
                        key={r.id}
                        className="list-group-item bg-dark mb-2 text-white"
                    >
                        <h5>{r.nombre}</h5>
                        <small className="text-secondary">
                            {r.ejercicios_count} ejercicios
                        </small>
                    </div>
                ))}
            </div>
        </div>
    );
}
