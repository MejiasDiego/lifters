import { useState } from "react";

export default function DetalleEjercicioApp() {
    const [activeTab, setActiveTab] = useState("resumen");
    const [isPlaying, setIsPlaying] = useState(true);

    const GIF_URL =
        "https://fitcron.com/wp-content/uploads/2021/04/16271301-EZ-Barbell-Close-Grip-Preacher-Curl_Upper-Arms-FIX_720.gif";

    const STATIC_URL =
        "https://www.lyfta.app/thumbnails/16271201.jpg";



            const [selectedGraph, setSelectedGraph] = useState("peso");

            const graphData = {
                peso: [18, 22, 20, 24, 28, 30, 32],
                volumen: [4000, 5200, 4800, 6000, 7000, 7800, 8200],
                series: [6, 8, 7, 10, 12, 13, 14],
                reps: [60, 72, 68, 80, 95, 102, 112]
            };

            const labels = ["Nov", "Dic", "Ene 1", "Ene 5", "Ene 8", "Ene 10", "Ene 12"];

            const recordText = {
                peso: "32 kg",
                volumen: "8200 kg",
                series: "14 series",
                reps: "112 reps"
            };

            const recordDate = {
                peso: "Ene 12",
                volumen: "Ene 08",
                series: "Ene 03",
                reps: "Dic 29"
            };

            // Cálculo dinámico para el gráfico
            const maxValue = Math.max(...graphData[selectedGraph]);
            const minValue = Math.min(...graphData[selectedGraph]);

            const points = graphData[selectedGraph]
                .map((v, i) => {
                    const x = (i / (graphData[selectedGraph].length - 1)) * 300;
                    const y = 110 - ((v - minValue) / (maxValue - minValue)) * 90;
                    return `${x},${y}`;
                })
                .join(" ");


    return (
        <div className="text-white">

            {/* HEADER */}
            <div
                className="d-flex justify-content-between align-items-center px-3 py-3"
                style={{ backgroundColor: "#1c1c1e" }}
            >
                <span style={{ cursor: "pointer" }}>
                    <i className="bi bi-chevron-left text-white fs-4"></i>
                </span>

                <span className="text-white fw-bold fs-5 text-center">
                    Curl predicador (barra)
                </span>

                <span style={{ opacity: 0 }}>
                    <i className="bi bi-chevron-left fs-4"></i>
                </span>
            </div>

            {/* TABS */}
            <div
                className="d-flex justify-content-around px-3"
                style={{
                    backgroundColor: "#1c1c1e",
                    position: "sticky",
                    top: 0,
                    zIndex: 10
                }}
            >
                {["resumen", "historia", "indicaciones"].map((tab) => (
                    <div
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className="text-center pb-2"
                        style={{
                            cursor: "pointer",
                            color: activeTab === tab ? "#0d6efd" : "gray",
                            borderBottom:
                                activeTab === tab
                                    ? "3px solid #0d6efd"
                                    : "3px solid transparent",
                            fontWeight: activeTab === tab ? "bold" : "normal",
                            textTransform: "capitalize"
                        }}
                    >
                        {tab}
                    </div>
                ))}
            </div>

            {/* CONTENIDO */}
            <div className="container py-4">

                {/* RESUMEN */}
{activeTab === "resumen" && (
    <div>

        {/* IMAGEN */}
        <div className="position-relative mb-3">
            <div
                className="w-100 rounded d-flex justify-content-center align-items-center"
                style={{
                    backgroundColor: "#ffffff",
                    height: "260px",
                    overflow: "hidden"
                }}
            >
                <img
                    key={isPlaying ? "gif" : "static"}
                    src={isPlaying ? GIF_URL : STATIC_URL}
                    alt="ejercicio"
                    className="h-100"
                    style={{ objectFit: "contain" }}
                />
            </div>

            {/* BOTÓN PAUSA/PLAY */}
            <button
                onClick={() => setIsPlaying(!isPlaying)}
                className="position-absolute d-flex justify-content-center align-items-center"
                style={{
                    top: "10px",
                    right: "10px",
                    width: "36px",
                    height: "36px",
                    borderRadius: "50%",
                    backgroundColor: "rgba(200,200,200,0.4)",
                    border: "none",
                    backdropFilter: "blur(4px)",
                    color: isPlaying ? "gray" : "black",
                    fontSize: "18px",
                    fontWeight: "bold"
                }}
            >
                {isPlaying ? "❚❚" : "▶"}
            </button>
        </div>

        {/* TÍTULO */}
        <h4 className="fw-bold mb-1">
            Curl predicador (barra)
        </h4>

        {/* MÚSCULO */}
        <div style={{ color: "gray", fontSize: "0.9rem" }}>
            Bíceps
        </div>

        {/* MIS GRÁFICOS */}
        <div className="d-flex align-items-center gap-2 mt-3 mb-3">
            <i className="bi bi-graph-up-arrow" style={{ color: "#0d6efd", fontSize: "1.3rem" }}></i>
            <span className="fw-bold" style={{ fontSize: "1.1rem" }}>
                Mis Gráficos
            </span>
        </div>

        {/* RÉCORD + FECHA */}
        <div className="d-flex justify-content-between mb-2">
            <span className="fw-bold" style={{ fontSize: "1.2rem" }}>
                {recordText[selectedGraph]}
            </span>

            <span style={{ color: "#0d6efd", fontSize: "0.9rem" }}>
                {recordDate[selectedGraph]}
            </span>
        </div>

        {/* GRÁFICO LINEAL */}
        <div
            className="rounded mb-3"
            style={{
                backgroundColor: "#1f1f1f",
                height: "180px",
                padding: "10px"
            }}
        >
            <svg width="100%" height="100%" viewBox="0 0 300 120">

                {/* Valores a la izquierda */}
                <text x="0" y="20" fill="gray" fontSize="10">
                    {maxValue}
                </text>
                <text x="0" y="65" fill="gray" fontSize="10">
                    {Math.round((maxValue + minValue) / 2)}
                </text>
                <text x="0" y="110" fill="gray" fontSize="10">
                    {minValue}
                </text>

                {/* Línea base */}
                <line x1="0" y1="110" x2="300" y2="110" stroke="#333" strokeWidth="2" />

                {/* Línea del gráfico */}
                <polyline
                    fill="none"
                    stroke="#0d6efd"
                    strokeWidth="3"
                    points={points}
                />

                {/* Puntos */}
                {graphData[selectedGraph].map((v, i) => {
                    const x = (i / (graphData[selectedGraph].length - 1)) * 300;
                    const y = 110 - ((v - minValue) / (maxValue - minValue)) * 90;
                    return (
                        <circle key={i} cx={x} cy={y} r="3" fill="#0d6efd" />
                    );
                })}
            </svg>
        </div>

            {/* BOTONES */}
            <div className="d-flex justify-content-between gap-2">
                <button
                    onClick={() => setSelectedGraph("peso")}
                    className="btn btn-outline-primary flex-fill"
                    style={{ fontSize: "0.8rem" }}
                >
                    Mayor Peso
                </button>

                <button
                    onClick={() => setSelectedGraph("volumen")}
                    className="btn btn-outline-primary flex-fill"
                    style={{ fontSize: "0.8rem" }}
                >
                    Mejor Volumen
                </button>

                <button
                    onClick={() => setSelectedGraph("series")}
                    className="btn btn-outline-primary flex-fill"
                    style={{ fontSize: "0.8rem" }}
                >
                    Serie Total
                </button>

                <button
                    onClick={() => setSelectedGraph("reps")}
                    className="btn btn-outline-primary flex-fill"
                    style={{ fontSize: "0.8rem" }}
                >
                    Repeticiones
                </button>
            </div>
    {/* RECORDS PERSONALES */}
    <div className="mt-4 mb-2 d-flex align-items-center gap-2">
        <i className="bi bi-award-fill" style={{ color: "#0d6efd", fontSize: "1.3rem" }}></i>
        <span className="fw-bold" style={{ fontSize: "1.1rem" }}>
            Records personales
        </span>
    </div>

    {/* LISTA DE RECORDS */}
    <div style={{ marginLeft: "10px", marginRight: "10px" }}>

        {/* Mayor Peso */}
        <div className="d-flex justify-content-between align-items-center py-2">
            <span className="text-white">Mayor Peso</span>
            <span style={{ color: "#0d6efd" }}>32 kg</span>
        </div>
        <div style={{ height: "1px", backgroundColor: "#333", width: "100%" }}></div>

        {/* Mejor 1RM */}
        <div className="d-flex justify-content-between align-items-center py-2">
            <span className="text-white">Mejor 1RM</span>
            <span style={{ color: "#0d6efd" }}>38 kg</span>
        </div>
        <div style={{ height: "1px", backgroundColor: "#333", width: "100%" }}></div>

        {/* Mejor Volumen (Serie) */}
        <div className="d-flex justify-content-between align-items-center py-2">
            <span className="text-white">Mejor Volumen (Serie)</span>
            <span style={{ color: "#0d6efd" }}>820 kg</span>
        </div>
        <div style={{ height: "1px", backgroundColor: "#333", width: "100%" }}></div>

        {/* Mejor Volumen Total */}
        <div className="d-flex justify-content-between align-items-center py-2">
            <span className="text-white">Mejor Volumen Total</span>
            <span style={{ color: "#0d6efd" }}>8200 kg</span>
        </div>
        <div style={{ height: "1px", backgroundColor: "#333", width: "100%" }}></div>

    </div>
    {/* RECORDS DE SERIE */}
<div className="mt-4 mb-2 d-flex align-items-center gap-2">
    <i className="bi bi-list-ol" style={{ color: "#0d6efd", fontSize: "1.3rem" }}></i>
    <span className="fw-bold" style={{ fontSize: "1.1rem" }}>
        Records de Serie
    </span>
</div>

{/* TABLA DE SERIES */}
<div style={{ marginLeft: "10px", marginRight: "10px" }}>

    {/* ENCABEZADOS */}
    <div className="d-flex justify-content-between align-items-center py-1">
        <span className="text-secondary" style={{ fontSize: "0.9rem" }}>Reps</span>
        <span className="text-secondary" style={{ fontSize: "0.9rem" }}>Peso</span>
    </div>
    <div style={{ height: "1px", backgroundColor: "#333", width: "100%" }}></div>

    {/* FILA 1 */}
    <div className="d-flex justify-content-between align-items-center py-2">
        <span className="text-white">12</span>
        <span style={{ color: "#0d6efd" }}>28 kg</span>
    </div>
    <div style={{ height: "1px", backgroundColor: "#333", width: "100%" }}></div>

    {/* FILA 2 */}
    <div className="d-flex justify-content-between align-items-center py-2">
        <span className="text-white">10</span>
        <span style={{ color: "#0d6efd" }}>30 kg</span>
    </div>
    <div style={{ height: "1px", backgroundColor: "#333", width: "100%" }}></div>

    {/* FILA 3 */}
    <div className="d-flex justify-content-between align-items-center py-2">
        <span className="text-white">8</span>
        <span style={{ color: "#0d6efd" }}>32 kg</span>
    </div>
    <div style={{ height: "1px", backgroundColor: "#333", width: "100%" }}></div>

    {/* FILA 4 */}
    <div className="d-flex justify-content-between align-items-center py-2">
        <span className="text-white">6</span>
        <span style={{ color: "#0d6efd" }}>34 kg</span>
    </div>
    <div style={{ height: "1px", backgroundColor: "#333", width: "100%" }}></div>

</div>


    </div>
)}

                {/* INDICACIONES */}
                {activeTab === "indicaciones" && (
                    <div>

                        {/* IMAGEN GRANDE */}
                        <div className="position-relative mb-3">
                            <div
                                className="w-100 rounded d-flex justify-content-center align-items-center"
                                style={{
                                    backgroundColor: "#ffffff",
                                    height: "260px",
                                    overflow: "hidden"
                                }}
                            >
                                <img
                                    key={isPlaying ? "gif" : "static"}
                                    src={isPlaying ? GIF_URL : STATIC_URL}
                                    alt="ejercicio"
                                    className="h-100"
                                    style={{ objectFit: "contain" }}
                                />
                            </div>

                            {/* BOTÓN PAUSA/PLAY */}
                            <button
                                onClick={() => setIsPlaying(!isPlaying)}
                                className="position-absolute d-flex justify-content-center align-items-center"
                                style={{
                                    top: "10px",
                                    right: "10px",
                                    width: "36px",
                                    height: "36px",
                                    borderRadius: "50%",
                                    backgroundColor: "rgba(200,200,200,0.4)",
                                    border: "none",
                                    backdropFilter: "blur(4px)",
                                    color: isPlaying ? "gray" : "black",
                                    fontSize: "18px",
                                    fontWeight: "bold"
                                }}
                            >
                                {isPlaying ? "❚❚" : "▶"}
                            </button>
                        </div>

                        {/* TÍTULO */}
                        <h4 className="fw-bold mb-3">
                            Curl predicador (barra)
                        </h4>

                        {/* PASOS */}
                        <div className="d-flex flex-column gap-2">
                            <div><span className="fw-bold">1.</span> Ajusta el banco predicador para que tus axilas queden apoyadas en la parte superior del soporte.</div>
                            <div><span className="fw-bold">2.</span> Sujeta la barra con agarre supino y brazos casi extendidos.</div>
                            <div><span className="fw-bold">3.</span> Flexiona los codos levantando la barra de forma controlada.</div>
                            <div><span className="fw-bold">4.</span> Aprieta el bíceps arriba del movimiento.</div>
                            <div><span className="fw-bold">5.</span> Baja lentamente sin bloquear los codos.</div>
                            <div><span className="fw-bold">6.</span> Mantén el torso quieto sin impulsarte.</div>
                        </div>
                    </div>
                )}

                {/* HISTORIA */}
                {activeTab === "historia" && (
                    <div className="d-flex flex-column gap-4">

                        <div>
                            <div className="fw-bold fs-5 mb-1">Brazo</div>

                            <div className="text-secondary mb-1" style={{ fontSize: "0.85rem" }}>
                                9 diciembre 2025 · 13:01
                            </div>

                            <div className="d-flex align-items-center gap-2 mb-2">
                                <div
                                    className="rounded-circle overflow-hidden"
                                    style={{ width: "38px", height: "38px" }}
                                >
                                    <img
                                        src={GIF_URL}
                                        alt="ejercicio"
                                        className="w-100 h-100 object-fit-cover"
                                    />
                                </div>
                                <span className="fw-bold" style={{ fontSize: "1rem" }}>
                                    Curl predicador (barra)
                                </span>
                            </div>

                            <div className="d-flex justify-content-between text-secondary mb-2" style={{ fontSize: "0.85rem" }}>
                                <span>SERIE</span>
                                <span>PESO</span>
                                <span>REPS</span>
                            </div>

                            <div className="d-flex flex-column">
                                <div className="d-flex justify-content-between py-2" style={{ backgroundColor: "#000000" }}>
                                    <span>1</span><span>25 kg</span><span>10</span>
                                </div>
                                <div className="d-flex justify-content-between py-2" style={{ backgroundColor: "#1f1f1f" }}>
                                    <span>2</span><span>25 kg</span><span>10</span>
                                </div>
                                <div className="d-flex justify-content-between py-2" style={{ backgroundColor: "#000000" }}>
                                    <span>3</span><span>25 kg</span><span>8</span>
                                </div>
                            </div>
                        </div>

                    </div>
                )}

            </div>
        </div>
    );
}
