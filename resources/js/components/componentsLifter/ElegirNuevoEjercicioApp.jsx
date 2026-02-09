export default function ElegirNuevoEjercicioApp() {
    return (
        <div className="text-white">

            {/* HEADER */}
            <div
                className="d-flex justify-content-between align-items-center px-3 py-3 mb-3"
                style={{ backgroundColor: "#1c1c1e" }}
            >
                <span className="text-primary fs-5 fw-normal" style={{ cursor: "pointer" }}>
                    Cancelar
                </span>

                <span className="text-white fs-5 fw-normal">
                    Agregar Ejercicio
                </span>

                <span className="text-primary fs-5 fw-normal" style={{ cursor: "pointer" }}>
                    Crear
                </span>
            </div>

            {/* BUSCADOR */}
            <div className="d-flex justify-content-center mb-3">
                <div className="input-group w-75 rounded-pill overflow-hidden bg-dark">
                    <span className="input-group-text border-0 bg-dark">
                        <i className="bi bi-search text-secondary"></i>
                    </span>

                    <input
                        type="text"
                        className="form-control border-0 bg-dark text-secondary"
                        placeholder="Buscar ejercicio"
                    />
                </div>
            </div>

            {/* FILTROS */}
            <div className="d-flex justify-content-center mb-3">
                <div className="d-flex w-100 gap-2">
                    <button className="btn bg-dark text-white border-0 rounded-pill flex-fill py-2">
                        Todo Equipamiento
                    </button>

                    <button className="btn bg-dark text-white border-0 rounded-pill flex-fill py-2">
                        Todos Músculos
                    </button>
                </div>
            </div>

            {/* TEXTO */}
            <div className="container py-4">
                <h5 className="mb-3">Elige un ejercicio</h5>
            </div>

            {/* Aquí irán los ejercicios */}

            {/* BOTÓN FIJO */}
            <div className="position-fixed bottom-0 start-50 translate-middle-x mb-3 w-75">
                <button className="btn btn-primary w-100 rounded-pill py-3">
                    Agregar 1 ejercicio
                </button>
            </div>

        </div>
    );
}
