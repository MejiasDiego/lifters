import { useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';

export default function CrearRutinaApp() {
    const [nombre, setNombre] = useState('');

    const irAgregarEjercicio = () => {
        const safeName = nombre.trim() || 'Rutina sin nombre';
        window.location.href = `/agregar-ejercicio?nombre=${encodeURIComponent(safeName)}`;
    };

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="d-flex justify-content-between align-items-center w-100 px-3 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <button
                    className="btn btn-link text-decoration-none p-0 text-white"
                    onClick={() => (window.location.href = '/entrenamiento')}
                >
                    Cancelar
                </button>
                <h2 className="m-0 text-white" style={{ fontSize: '1.2rem' }}>
                    Crear Rutina
                </h2>

                <div style={{ width: 74 }} />
            </div>

            <div className="container py-4 pb-5 text-center">
                <h4 className="mb-4 text-white">Título de la Rutina</h4>

                <input
                    type="text"
                    className="form-control mb-4 text-center"
                    placeholder="Ej: Pecho y tríceps"
                    value={nombre}
                    onChange={(e) => setNombre(e.target.value)}
                />

                <i
                    className="bi bi-barbell text-white"
                    style={{ fontSize: '4rem' }}
                ></i>

                <p className="text-white-50 mt-3">
                    Empieza agregando un ejercicio a tu rutina
                </p>

                <div className="d-grid mt-4">
                    <button
                        className="btn btn-primary py-3"
                        onClick={irAgregarEjercicio}
                    >
                        + Agregar Ejercicio
                    </button>
                </div>
            </div>

            <BottomNav active="entrenamiento" />
        </div>
    );
}
