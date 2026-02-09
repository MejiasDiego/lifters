import { useState } from 'react';

export default function CrearRutinaApp() {
    const [nombre, setNombre] = useState('');

    const irAgregarEjercicio = () => {
        window.location.href = `/agregar-ejercicio?nombre=${encodeURIComponent(nombre)}`;
    };

    const crearRutina = () => {
        fetch('http://127.0.0.1:8000/api/rutinas', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                nombre: nombre,
                descripcion: '',
                user_id: 1, // luego lo haremos dinámico
            }),
        })
            .then((res) => res.json())
            .then((data) => {
                console.log('Rutina creada', data);

                // Redirigir a agregar ejercicios con el ID
                window.location.href = `/agregar-ejercicio?rutina=${data.rutina_id}`;
            });
    };

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="d-flex justify-content-between align-items-center w-100 px-3 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <span className="text-white">Cancelar</span>
                <h2 className="m-0 text-white" style={{ fontSize: '1.2rem' }}>
                    Crear Rutina
                </h2>

                <button
                    className="btn btn-primary px-3 py-1"
                    onClick={crearRutina}
                >
                    Guardar
                </button>
            </div>

            <div className="container py-4 text-center">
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
        </div>
    );
}
