import { useEffect, useState } from 'react';

export default function VerRutinaApp() {
    const [rutina, setRutina] = useState(null);
    const [ejercicios, setEjercicios] = useState([]);

    const params = new URLSearchParams(window.location.search);
    const rutinaId = window.location.pathname.split('/').pop();

    useEffect(() => {
        fetch(`/api/rutinas/${rutinaId}`)
            .then((res) => res.json())
            .then((data) => {
                setRutina(data);
                setEjercicios(data.ejercicios || []);
            });
    }, []);

    const empezarEntreno = async () => {
        const res = await fetch('/api/entrenos', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            credentials: 'include', // ← CLAU ABSOLUTA
            body: JSON.stringify({
                rutina_id: rutinaId,
                ejercicios: ejercicios.map((e) => e.id),
            }),
        });

        const data = await res.json();

        window.location.href = `/entreno/${data.entreno_id}`;
    };

    if (!rutina) {
        return <div className="p-4 text-center">Cargando rutina...</div>;
    }

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            {/* HEADER */}
            <div
                className="w-100 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0">{rutina.nombre}</h2>
            </div>

            <div className="container py-3">
                <h4 className="mb-3">Ejercicios</h4>

                <div className="list-group">
                    {ejercicios.map((ej) => (
                        <div
                            key={ej.id}
                            className="list-group-item d-flex justify-content-between align-items-center border-secondary bg-black text-white"
                        >
                            <div>
                                <div className="fw-bold">
                                    {ej.ejercicio?.nombre}
                                </div>

                                <small className="text-secondary">
                                    {ej.ejercicio?.musculo_principal?.nombre ??
                                        '—'}
                                </small>
                            </div>

                            <a
                                href={`/detalle-ejercicio/${ej.ejercicio_id}`}
                                className="btn btn-outline-light btn-sm"
                            >
                                Ver
                            </a>
                        </div>
                    ))}
                </div>

                <button
                    className="btn btn-primary mt-4 w-100 py-2"
                    onClick={empezarEntreno}
                >
                    Empezar Entreno
                </button>
            </div>
        </div>
    );
}
