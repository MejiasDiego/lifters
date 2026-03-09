import { useState } from 'react';

export default function SeleccionarUnidadesApp() {
    const [unidadPeso, setUnidadPeso] = useState('kg');
    const [unidadDistancia, setUnidadDistancia] = useState('km');
    const [unidadMedida, setUnidadMedida] = useState('cm');

    const getButtonClass = (activo) =>
        activo ? 'btn btn-primary w-100 py-3' : 'btn btn-dark w-100 py-3';

    const handleConfirmar = () => {
        const unidades = {
            unidad_peso: unidadPeso,
            unidad_distancia: unidadDistancia,
            unidad_medida: unidadMedida,
        };

        // Guardar en localStorage
        localStorage.setItem('unidades', JSON.stringify(unidades));

        // Redirigir a login
        window.location.href = '/login';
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
