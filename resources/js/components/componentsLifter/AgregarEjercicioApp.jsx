import { useEffect, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

export default function AgregarEjercicioApp() {
    const [ejercicios, setEjercicios] = useState([]);
    const [seleccionados, setSeleccionados] = useState([]);

    // 🟩 LEER EL NOMBRE DE LA RUTINA DESDE LA URL
    const params = new URLSearchParams(window.location.search);
    const nombreRutina = params.get('nombre'); // ← ESTA ES LA VARIABLE CORRECTA

    useEffect(() => {
        fetch('/api/ejercicios')
            .then((res) => res.json())
            .then((data) => setEjercicios(data));
    }, []);

    const toggleSeleccion = (id) => {
        setSeleccionados((prev) =>
            prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
        );
    };

    const crearRutina = async () => {
        // 1. Crear la rutina
        const resRutina = await fetch('/api/rutinas', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            credentials: 'same-origin',
            body: JSON.stringify({
                nombre: nombreRutina,
                descripcion: '',
            }),
        });

        const dataRutina = await resRutina.json();
        const rutinaId = dataRutina.rutina_id;

        // 2. Añadir ejercicios a esa rutina
        await fetch(`/api/rutinas/${rutinaId}/ejercicios`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            credentials: 'same-origin',
            body: JSON.stringify({
                ejercicios: seleccionados,
            }),
        });

        alert('Rutina creada correctamente');
        window.location.href = '/entrenamiento';
    };

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="d-flex justify-content-between align-items-center w-100 px-3 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <span>Cancelar</span>
                <h2 className="m-0" style={{ fontSize: '1.2rem' }}>
                    Agregar Ejercicio a {nombreRutina}
                </h2>

                <button
                    className="btn btn-primary btn-sm"
                    onClick={crearRutina}
                >
                    Crear ({seleccionados.length})
                </button>
            </div>

            <div className="container py-3 pb-5">
                <input
                    type="text"
                    className="form-control mb-3"
                    placeholder="Buscar ejercicio..."
                />

                <div className="d-flex mb-3 gap-2">
                    <button className="btn btn-outline-light btn-sm flex-fill">
                        Todo Equipamiento
                    </button>
                    <button className="btn btn-outline-light btn-sm flex-fill">
                        Todos Músculos
                    </button>
                </div>

                <div className="list-group">
                    {ejercicios.map((ej) => (
                        <div
                            key={ej.id}
                            className="list-group-item d-flex justify-content-between align-items-center border-secondary bg-black text-white"
                        >
                            <div>
                                <div>{ej.nombre}</div>
                                <small className="text-secondary">
                                    {ej.musculo_principal?.nombre ?? '—'}
                                </small>
                            </div>

                            <button
                                className={`btn btn-sm ${
                                    seleccionados.includes(ej.id)
                                        ? 'btn-success'
                                        : 'btn-outline-light'
                                }`}
                                onClick={() => toggleSeleccion(ej.id)}
                            >
                                {seleccionados.includes(ej.id)
                                    ? 'Añadido'
                                    : 'Añadir'}
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <BottomNav active="entrenamiento" />
        </div>
    );
}
