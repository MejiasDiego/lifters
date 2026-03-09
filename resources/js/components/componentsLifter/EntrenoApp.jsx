import { useEffect, useState } from 'react';

export default function EntrenoApp() {
    const entrenoId = window.location.pathname.split('/').pop();

    const [entreno, setEntreno] = useState(null);
    const [tiempo, setTiempo] = useState(0);
    const [intervalo, setIntervalo] = useState(null);

    // Cargar entreno
    useEffect(() => {
        fetch(`/api/entrenos/${entrenoId}`)
            .then((res) => res.json())
            .then((data) => {
                setEntreno(data);
                iniciarCronometro();
            });

        return () => clearInterval(intervalo);
    }, []);

    // Cronómetro
    const iniciarCronometro = () => {
        const int = setInterval(() => {
            setTiempo((prev) => prev + 1);
        }, 1000);
        setIntervalo(int);
    };

    const formatearTiempo = (segundos) => {
        const m = Math.floor(segundos / 60);
        const s = segundos % 60;
        return `${m}m ${s}s`;
    };

    // Terminar entreno
    const terminarEntreno = async () => {
        await fetch(`/api/entrenos/${entrenoId}/terminar`, {
            method: 'POST',
        });

        alert('Entreno completado');
        window.location.href = '/entrenamiento';
    };

    // Cancelar entreno
    const cancelarEntreno = async () => {
        await fetch(`/api/entrenos/${entrenoId}/cancelar`, {
            method: 'POST',
        });

        alert('Entreno cancelado');
        window.location.href = '/entrenamiento';
    };

    if (!entreno) {
        return <div className="p-4 text-center">Cargando entreno...</div>;
    }

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            {/* HEADER */}
            <div
                className="d-flex justify-content-between align-items-center px-3 py-3"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h4 className="m-0">Entreno</h4>
                <button
                    className="btn btn-danger btn-sm"
                    onClick={terminarEntreno}
                >
                    Terminar
                </button>
            </div>

            {/* MÉTRICAS */}
            <div className="container py-3">
                <div className="row mb-4 text-center">
                    <div className="col">
                        <h5>Duración</h5>
                        <p>{formatearTiempo(tiempo)}</p>
                    </div>
                    <div className="col">
                        <h5>Volumen</h5>
                        <p>{entreno.volumen_total ?? 0} kg</p>
                    </div>
                    <div className="col">
                        <h5>Series</h5>
                        <p>{entreno.series_totales ?? 0}</p>
                    </div>
                </div>

                {/* LISTA DE EJERCICIOS */}
                <h5 className="mb-3">Ejercicios</h5>

                <div className="list-group">
                    {entreno.ejercicios.map((ej) => (
                        <div
                            key={ej.id}
                            className="list-group-item border-secondary bg-black text-white"
                        >
                            <div className="d-flex justify-content-between">
                                <div>
                                    <strong>{ej.ejercicio.nombre}</strong>
                                    <br />
                                    <small className="text-secondary">
                                        {ej.ejercicio.musculo_principal
                                            ?.nombre ?? '—'}
                                    </small>
                                </div>

                                <a
                                    href={`/detalle-ejercicio/${ej.ejercicio_id}`}
                                    className="btn btn-outline-light btn-sm"
                                >
                                    Ver
                                </a>
                            </div>

                            {/* SERIES */}
                            <div className="mt-2">
                                {ej.series.map((s) => (
                                    <div
                                        key={s.id}
                                        className="small text-secondary"
                                    >
                                        Serie {s.orden}: {s.peso}kg ×{' '}
                                        {s.repeticiones}
                                    </div>
                                ))}
                            </div>
                        </div>
                    ))}
                </div>

                {/* BOTONES */}
                <button
                    className="btn btn-primary mt-4 w-100 py-2"
                    onClick={() =>
                        (window.location.href = `/entreno/${entrenoId}/agregar-ejercicio`)
                    }
                >
                    + Agregar Ejercicio
                </button>

                <button
                    className="btn btn-danger mt-3 w-100 py-2"
                    onClick={cancelarEntreno}
                >
                    Descartar Entreno
                </button>
            </div>
        </div>
    );
}
