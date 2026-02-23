export default function EntrenamientoApp() {
    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <link
                href="https://cdn.jsdelivr.net/npm/bootstrap-icons@1.10.5/font/bootstrap-icons.css"
                rel="stylesheet"
            ></link>
            {/* HEADER AMB COLOR PERSONALITZAT */}
            <div
                className="w-100 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0 text-white">Entrenamiento</h2>
            </div>

            <div className="container py-4">
                {/* Inicio Rápido */}
                <div className="mb-4">
                    <h4 className="text-white">Inicio Rápido</h4>
                    <button className="btn btn-primary w-100">
                        + Empezar Entrenamiento
                    </button>
                </div>

                {/* Rutinas */}
                <div className="mb-5">
                    <h4 className="text-white">Rutinas</h4>
                    <div className="d-flex gap-2">
                        <button className="btn btn-primary flex-fill py-3">
                            <i className="bi bi-clipboard me-2"></i> Nueva
                            Rutina
                        </button>
                        <a
                            href="/explorar-rutinas"
                            className="btn btn-primary flex-fill py-3"
                        >
                            <i className="bi bi-search me-2"></i> Explorar
                            Rutinas
                        </a>
                    </div>
                </div>
            </div>

            {/* Navegació inferior */}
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
