export default function CalendarioApp() {
    const meses = [
        { nombre: 'Enero 2026', dias: 31 },
        { nombre: 'Febrero 2026', dias: 28 },
        { nombre: 'Marzo 2026', dias: 31 },
        { nombre: 'Abril 2026', dias: 30 },
        { nombre: 'Mayo 2026', dias: 31 },
        { nombre: 'Junio 2026', dias: 30 },
        { nombre: 'Julio 2026', dias: 31 },
        { nombre: 'Agosto 2026', dias: 31 },
        { nombre: 'Septiembre 2026', dias: 30 },
        { nombre: 'Octubre 2026', dias: 31 },
        { nombre: 'Noviembre 2026', dias: 30 },
        { nombre: 'Diciembre 2026', dias: 31 },
    ];

    return (
        <div className="container-fluid min-vh-100 overflow-auto bg-black px-0 text-white">
            {/* HEADER */}
            <div
                className="w-100 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0 text-white">Calendario</h2>
            </div>

            <div className="container py-4">
                {/* Indicadores */}
                <div className="d-flex justify-content-between mb-4">
                    <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-fire text-warning fs-4 text-white"></i>
                        <span>0 semanas Racha</span>
                    </div>
                    <div className="d-flex align-items-center gap-2">
                        <i className="bi bi-moon text-info fs-4 text-white"></i>
                        <span>0 días Descanso</span>
                    </div>
                </div>

                {/* Meses */}
                {meses.map((mes, index) => (
                    <div key={index} className="mb-5">
                        {/* NOM DEL MES CENTRAT */}
                        <h4 className="mb-3 text-center">{mes.nombre}</h4>

                        {/* DIES SENSE QUADRÍCULA */}
                        <div
                            className="d-grid"
                            style={{ gridTemplateColumns: 'repeat(7, 1fr)' }}
                        >
                            {[...Array(mes.dias)].map((_, i) => (
                                <div
                                    key={i}
                                    className="py-2 text-center"
                                    style={{
                                        minHeight: '50px',
                                        border: 'none', // elimina quadrícula
                                    }}
                                >
                                    {i + 1}
                                </div>
                            ))}
                        </div>
                    </div>
                ))}
            </div>

            {/* Footer */}
            <nav className="navbar fixed-bottom border-top bg-black">
                <div className="d-flex justify-content-around container">
                    <a
                        href="#"
                        className="text-decoration-none text-center text-white"
                    >
                        <i className="bi bi-heart-pulse fs-4 text-white"></i>
                        <br />
                        Entrenamiento
                    </a>
                    <a
                        href="#"
                        className="text-decoration-none text-center text-white"
                    >
                        <i className="bi bi-person fs-4"></i>
                        <br />
                        Perfil
                    </a>
                </div>
            </nav>
        </div>
    );
}
