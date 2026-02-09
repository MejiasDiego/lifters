export default function CrearRutinaApp() {
    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            {/* ICONOS */}
            <link
                href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css"
                rel="stylesheet"
            ></link>

            {/* HEADER */}
            <div
                className="d-flex justify-content-between align-items-center w-100 px-3 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <span className="text-white">Cancelar</span>
                <h2 className="m-0 text-white" style={{ fontSize: '1.2rem' }}>
                    Crear Rutina
                </h2>
                <button className="btn btn-primary px-3 py-1">Guardar</button>
            </div>

            {/* CONTENIDO */}
            <div className="container py-4 text-center">
                {/* Título */}
                <h4 className="mb-4 text-white">Título de la Rutina</h4>

                {/* Icono grande */}
                <i
                    className="bi bi-barbell text-white"
                    style={{ fontSize: '4rem' }}
                ></i>

                {/* Texto guía */}
                <p className="text-white-50 mt-3">
                    Empieza agregando un ejercicio a tu rutina
                </p>

                {/* Botón agregar ejercicio */}
                <div className="d-grid mt-4">
                    <button className="btn btn-primary py-3">
                        + Agregar Ejercicio
                    </button>
                </div>
            </div>

            {/* FOOTER */}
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
                        <i className="bi bi-person fs-4 text-white"></i>
                        <br />
                        Perfil
                    </a>
                </div>
            </nav>
        </div>
    );
}
