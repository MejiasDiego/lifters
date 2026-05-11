import { useState } from 'react';
import ActiveWorkoutBanner from './shared/ActiveWorkoutBanner.jsx';
import BottomNav from './shared/BottomNav.jsx';
import { ssrDynamicImportKey } from 'vite/module-runner';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

export default function EntrenamientoApp() {
    const isAuthenticated = Boolean(window.__LIFTER_AUTH);
    const [busy, setBusy] = useState(false);

    const empezarEntreno = async () => {
        setBusy(true);

        if (!isAuthenticated) {
            const entrenoDemo = {
                startTime: Date.now(),
                ejercicios: [],
            };
            localStorage.setItem('entreno_demo', JSON.stringify(entrenoDemo));
            window.location.href = '/entreno-temporal';
            return;
        }

        try {
            const res = await fetch('/api/entrenos', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify({}),
            });

            if (!res.ok) {
                throw new Error('No se pudo iniciar entreno');
            }

            const data = await res.json();
            window.location.href = `/entreno/${data.entreno_id}`;
        } catch {
            alert('No se pudo iniciar el entrenamiento.');
            setBusy(false);
        }
    };

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <link
                href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css"
                rel="stylesheet"
            />

            <div
                className="w-100 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0 text-white">Entrenamiento</h2>
            </div>

            <div className="container py-4 pb-5">
                <ActiveWorkoutBanner />

                {!isAuthenticated && (
                    <div className="alert alert-warning mb-4 py-2">
                        Modo prueba: puedes entrenar sin cuenta, pero no se
                        guardaran los datos.
                    </div>
                )}

                <div className="mb-4">
                    <h4 className="text-white">Inicio Rapido</h4>
                    <button
                        className="btn btn-primary w-100 py-3"
                        onClick={empezarEntreno}
                        disabled={busy}
                    >
                        {busy ? 'Iniciando...' : '+ Empezar Entrenamiento'}
                    </button>   
                </div>

                <div className="mb-5">
                    <h4 className="text-white">Rutinas</h4>
                    <div className="d-flex gap-2">
                        <a
                            href="/crear-rutina"
                            className="btn btn-primary flex-fill py-3"
                        >
                            <i className="bi bi-clipboard me-2" /> Nueva Rutina
                        </a>
                        <a
                            href="/explorar-rutinas"
                            className="btn btn-primary flex-fill py-3"
                        >
                            <i className="bi bi-search me-2" /> Explorar Rutinas
                        </a>
                    </div>
                </div>
            </div>

            <BottomNav active="entrenamiento" />
        </div>
    );
}
