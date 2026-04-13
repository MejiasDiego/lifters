import { useEffect, useState } from 'react';

export default function ActiveWorkoutBanner() {
    const isAuthenticated = Boolean(window.__LIFTER_AUTH);
    const [activeEntrenoId, setActiveEntrenoId] = useState(null);

    useEffect(() => {
        if (!isAuthenticated) {
            return;
        }

        let mounted = true;

        fetch('/api/entrenos/activo', {
            credentials: 'same-origin',
        })
            .then((res) => {
                if (!res.ok) {
                    throw new Error('No se pudo cargar entreno activo');
                }

                return res.json();
            })
            .then((data) => {
                if (!mounted) {
                    return;
                }

                const id = data?.entreno?.id ?? null;

                if (id) {
                    sessionStorage.setItem('active_entreno_id', String(id));
                    setActiveEntrenoId(id);
                    return;
                }

                sessionStorage.removeItem('active_entreno_id');
                setActiveEntrenoId(null);
            })
            .catch(() => {
                if (!mounted) {
                    return;
                }

                const fallback = sessionStorage.getItem('active_entreno_id');
                setActiveEntrenoId(fallback ? Number(fallback) : null);
            });

        return () => {
            mounted = false;
        };
    }, [isAuthenticated]);

    if (!isAuthenticated || !activeEntrenoId) {
        return null;
    }

    return (
        <div className="alert alert-info d-flex align-items-center justify-content-between py-2">
            <span>Tienes un entrenamiento en curso.</span>
            <a
                className="btn btn-sm btn-primary"
                href={`/entreno/${activeEntrenoId}`}
            >
                Volver al entreno
            </a>
        </div>
    );
}
