import { useEffect, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

export default function ExplorarRutinasApp() {
    const [rutinas, setRutinas] = useState([]);
    const [rutinasPredeterminadas, setRutinasPredeterminadas] = useState([]);
    const [loadingCopy, setLoadingCopy] = useState(null);
    const [error, setError] = useState('');

    const isLoggedIn = window.__LIFTER_AUTH === true;

    useEffect(() => {
        fetch('/api/rutinas')
            .then((res) => {
                if (!res.ok) {
                    throw new Error('No se pudieron cargar las rutinas');
                }

                return res.json();
            })
            .then((data) => {
                if (Array.isArray(data)) {
                    setRutinas([]);
                    setRutinasPredeterminadas(data);
                } else {
                    setRutinas(data.rutinas || []);
                    setRutinasPredeterminadas(
                        data.rutinas_predeterminadas || [],
                    );
                }
            })
            .catch(() => setError('No se pudieron cargar las rutinas.'));
    }, []);

    const copyRutina = async (rutinaId) => {
        setLoadingCopy(rutinaId);
        setError('');

        try {
            const res = await fetch(`/api/rutinas/${rutinaId}/copy`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
            });

            if (!res.ok) {
                throw new Error('No se pudo copiar la rutina');
            }

            const data = await res.json();

            if (data.redirigir_login) {
                window.location.href = '/login?copiar_rutina=' + rutinaId;
                return;
            }

            window.location.href = `/rutina/${data.rutina_id}`;
        } catch {
            setError('No se pudo copiar la rutina.');
            setLoadingCopy(null);
        }
    };

    const tieneRutinasPropias = rutinas.length > 0;
    const tienePredeterminadas = rutinasPredeterminadas.length > 0;
    const todasPredeterminadasCopiadas =
        tieneRutinasPropias &&
        rutinasPredeterminadas.length === 0 &&
        rutinas.some((r) => r.es_predeterminada);

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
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

                {rutinasPredeterminadas.length > 0 &&
                    !todasPredeterminadasCopiadas && (
                        <>
                            <h5 className="text-light mb-3">
                                Rutinas recomendadas
                            </h5>
                            <div className="list-group mb-4">
                                {rutinasPredeterminadas.map((r) => (
                                    <div
                                        key={r.id}
                                        className="list-group-item d-flex justify-content-between align-items-center border-secondary bg-black text-white"
                                    >
                                        <div>
                                            <div className="fw-bold">
                                                {r.nombre}
                                            </div>
                                            <small className="text-secondary">
                                                {r.ejercicios_count} ejercicios
                                            </small>
                                        </div>

                                        <button
                                            className="btn btn-outline-light btn-sm"
                                            disabled={loadingCopy === r.id}
                                            onClick={() => {
                                                if (isLoggedIn) {
                                                    copyRutina(r.id);
                                                } else {
                                                    window.location.href = `/rutina/${r.id}`;
                                                }
                                            }}
                                        >
                                            {loadingCopy === r.id
                                                ? 'Copiando...'
                                                : isLoggedIn
                                                  ? 'Usar esta rutina'
                                                  : 'Usar esta rutina'}
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </>
                    )}

                {isLoggedIn && rutinas.length === 0 && (
                    <div className="text-center">
                        <p className="mb-3 text-secondary">
                            No tienes ninguna rutina todavía.
                        </p>
                        <button
                            className="btn btn-primary"
                            onClick={() =>
                                (window.location.href = '/crear-rutina')
                            }
                        >
                            Crear tu propia rutina
                        </button>
                    </div>
                )}

                {!isLoggedIn && rutinas.length === 0 && (
                    <p className="text-secondary">
                        Inicia sesión para crear tu propia rutina.
                    </p>
                )}

                {rutinas.length > 0 && (
                    <>
                        <h5 className="text-light mb-3">Tus rutinas</h5>
                        <div className="list-group">
                            {rutinas.map((r) => (
                                <div
                                    key={r.id}
                                    className="list-group-item d-flex justify-content-between align-items-center border-secondary bg-black text-white"
                                >
                                    <div>
                                        <div className="fw-bold">
                                            {r.nombre}
                                        </div>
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
                    </>
                )}
            </div>

            <BottomNav active="entrenamiento" />
        </div>
    );
}
