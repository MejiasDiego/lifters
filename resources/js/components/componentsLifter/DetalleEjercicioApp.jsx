export default function DetalleEjercicioApp() {
    return (
        <div className="text-white">

            {/* HEADER */}
            <div
                className="d-flex justify-content-between align-items-center px-3 py-3 mb-3"
                style={{ backgroundColor: "#1c1c1e" }}
            >
                <span className="text-primary fs-5 fw-normal" style={{ cursor: "pointer" }}>
                    Volver
                </span>

                <span className="text-white fs-5 fw-normal">
                    Detalle del Ejercicio
                </span>

                <span className="text-primary fs-5 fw-normal" style={{ opacity: 0 }}>
                    .
                </span>
            </div>

            {/* CONTENIDO */}
            <div className="container">

                <h3 className="mb-3">Nombre del ejercicio</h3>

                <div className="mb-4">
                    <img
                        src="https://via.placeholder.com/400x250"
                        alt="Ejercicio"
                        className="img-fluid rounded"
                    />
                </div>

                <h5 className="mb-2">Músculos trabajados</h5>
                <p className="text-secondary">Pecho, tríceps, hombros</p>

                <h5 className="mb-2">Equipamiento</h5>
                <p className="text-secondary">Mancuernas</p>

                <h5 className="mb-2">Descripción</h5>
                <p className="text-secondary">
                    Aquí irá la explicación del ejercicio, cómo se realiza, consejos, etc.
                </p>

            </div>

        </div>
    );
}
