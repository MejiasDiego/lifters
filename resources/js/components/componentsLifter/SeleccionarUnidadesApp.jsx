import { useState } from 'react';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

export default function SeleccionarUnidadesApp() {
    const from = new URLSearchParams(window.location.search).get('from');
    const initial = window.__LIFTER_UNITS || {
        unidad_peso: 'kg',
        unidad_distancia: 'km',
        unidad_medida: 'cm',
    };

    const [unidadPeso, setUnidadPeso] = useState(initial.unidad_peso);
    const [unidadDistancia, setUnidadDistancia] = useState(
        initial.unidad_distancia,
    );
    const [unidadMedida, setUnidadMedida] = useState(initial.unidad_medida);

    const getButtonClass = (activo) =>
        activo ? 'btn btn-primary w-100 py-3' : 'btn btn-dark w-100 py-3';

    const handleConfirmar = async () => {
        const unidades = {
            unidad_peso: unidadPeso,
            unidad_distancia: unidadDistancia,
            unidad_medida: unidadMedida,
        };

        await fetch('/guardar-unidades', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            body: JSON.stringify(unidades),
            credentials: 'same-origin',
        });

        window.__LIFTER_UNITS = unidades;

        if (window.__LIFTER_AUTH) {
            const target =
                from === 'perfil' ? '/perfil?units=updated' : '/perfil';
            window.location.href = target;
        } else {
            window.location.href = '/login';
        }
    };

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="w-100 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0 text-white">Selecciona Unidades</h2>
            </div>

            <div className="container py-4">
                {/* Peso */}
                <div className="mb-4">
                    <h4 className="mb-3 text-white">Peso</h4>
                    <div className="d-flex gap-2">
                        <button
                            type="button"
                            className={getButtonClass(unidadPeso === 'kg')}
                            onClick={() => setUnidadPeso('kg')}
                        >
                            Kg
                        </button>
                        <button
                            type="button"
                            className={getButtonClass(unidadPeso === 'lbs')}
                            onClick={() => setUnidadPeso('lbs')}
                        >
                            lbs
                        </button>
                    </div>
                </div>

                {/* Distancia */}
                <div className="mb-4">
                    <h4 className="mb-3 text-white">Distancia</h4>
                    <div className="d-flex gap-2">
                        <button
                            type="button"
                            className={getButtonClass(unidadDistancia === 'km')}
                            onClick={() => setUnidadDistancia('km')}
                        >
                            Km
                        </button>
                        <button
                            type="button"
                            className={getButtonClass(
                                unidadDistancia === 'millas',
                            )}
                            onClick={() => setUnidadDistancia('millas')}
                        >
                            Millas
                        </button>
                    </div>
                </div>

                {/* Medidas corporales */}
                <div className="mb-5">
                    <h4 className="mb-3 text-white">Medidas Corporales</h4>
                    <div className="d-flex gap-2">
                        <button
                            type="button"
                            className={getButtonClass(unidadMedida === 'cm')}
                            onClick={() => setUnidadMedida('cm')}
                        >
                            Cm
                        </button>
                        <button
                            type="button"
                            className={getButtonClass(
                                unidadMedida === 'inches',
                            )}
                            onClick={() => setUnidadMedida('inches')}
                        >
                            Pulgadas
                        </button>
                    </div>
                </div>

                <div className="d-grid">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={handleConfirmar}
                    >
                        Confirmar Unidades
                    </button>
                </div>
            </div>
        </div>
    );
}
