import { useEffect, useRef, useState } from 'react';

const DEMO_STORAGE_KEY = 'lifter_demo_entreno';

function loadState() {
    try {
        const raw = sessionStorage.getItem(DEMO_STORAGE_KEY);
        if (!raw) {
            return {
                startedAt: Date.now(),
                volumen: 0,
                series: 0,
                logs: [],
            };
        }

        return JSON.parse(raw);
    } catch {
        return {
            startedAt: Date.now(),
            volumen: 0,
            series: 0,
            logs: [],
        };
    }
}

function saveState(state) {
    sessionStorage.setItem(DEMO_STORAGE_KEY, JSON.stringify(state));
}

export default function EntrenoDemoApp() {
    const [state, setState] = useState(loadState());
    const [seconds, setSeconds] = useState(0);
    const [peso, setPeso] = useState('');
    const [reps, setReps] = useState('');
    const timerRef = useRef(null);

    useEffect(() => {
        timerRef.current = setInterval(() => {
            setSeconds(
                Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000)),
            );
        }, 1000);

        return () => clearInterval(timerRef.current);
    }, [state.startedAt]);

    useEffect(() => {
        setSeconds(
            Math.max(0, Math.floor((Date.now() - state.startedAt) / 1000)),
        );
    }, [state.startedAt]);

    const addSerie = () => {
        const p = Number(peso || 0);
        const r = Number(reps || 0);

        if (r <= 0) {
            alert('Indica repeticiones validas.');
            return;
        }

        const next = {
            ...state,
            volumen: state.volumen + p * r,
            series: state.series + 1,
            logs: [
                ...state.logs,
                { orden: state.series + 1, peso: p, reps: r },
            ],
        };

        setState(next);
        saveState(next);
        setPeso('');
        setReps('');
    };

    const finishDemo = () => {
        sessionStorage.removeItem(DEMO_STORAGE_KEY);
        alert(
            'Entreno demo finalizado. Inicia sesion para guardar tu progreso.',
        );
        window.location.href = '/login';
    };

    const backHome = () => {
        saveState(state);
        window.location.href = '/entrenamiento';
    };

    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="d-flex justify-content-between align-items-center w-100 px-3 py-3"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <button className="btn btn-link text-white" onClick={backHome}>
                    ← Volver
                </button>
                <h5 className="m-0">Entreno demo</h5>
                <button className="btn btn-danger btn-sm" onClick={finishDemo}>
                    Finalizar
                </button>
            </div>

            <div className="container py-3">
                <div className="alert alert-warning py-2">
                    Modo prueba: este entreno no se guarda en tu historial.
                </div>

                <div className="row mb-3 text-center">
                    <div className="col-4">
                        <div className="small text-secondary">Duracion</div>
                        <div className="fw-bold">
                            {mins}m {secs}s
                        </div>
                    </div>
                    <div className="col-4">
                        <div className="small text-secondary">Volumen</div>
                        <div className="fw-bold">{state.volumen} kg</div>
                    </div>
                    <div className="col-4">
                        <div className="small text-secondary">Series</div>
                        <div className="fw-bold">{state.series}</div>
                    </div>
                </div>

                <div className="card bg-dark mb-3 border-secondary">
                    <div className="card-body">
                        <h6>Añadir serie demo</h6>
                        <div className="row g-2 mt-2">
                            <div className="col-4">
                                <input
                                    type="number"
                                    className="form-control"
                                    placeholder="Peso"
                                    value={peso}
                                    onChange={(e) => setPeso(e.target.value)}
                                />
                            </div>
                            <div className="col-4">
                                <input
                                    type="number"
                                    className="form-control"
                                    placeholder="Reps"
                                    value={reps}
                                    onChange={(e) => setReps(e.target.value)}
                                />
                            </div>
                            <div className="d-grid col-4">
                                <button
                                    className="btn btn-success"
                                    onClick={addSerie}
                                >
                                    Guardar
                                </button>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="list-group mb-5">
                    {state.logs.map((row) => (
                        <div
                            key={row.orden}
                            className="list-group-item d-flex justify-content-between border-secondary bg-black text-white"
                        >
                            <span>Serie {row.orden}</span>
                            <span>
                                {row.peso} kg x {row.reps}
                            </span>
                        </div>
                    ))}
                    {state.logs.length === 0 && (
                        <div className="small text-secondary">
                            Aun no has guardado series demo.
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
}
