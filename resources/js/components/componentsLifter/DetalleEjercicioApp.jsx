import { useEffect, useState } from 'react';

export default function DetalleEjercicioApp() {
    const [activeTab, setActiveTab] = useState('resumen');
    const [isPlaying, setIsPlaying] = useState(true);
    const [ejercicio, setEjercicio] = useState(null);
    const [selectedGraph, setSelectedGraph] = useState('peso');

    // Obtener ID desde la URL
    const ejercicioId = window.location.pathname.split('/').pop();

    const pasos = ejercicio?.instrucciones
        ?.split(/\d+\.\s*/g)
        ?.map((p) => p.replace(/^[.;\s]+/, '').trim())
        ?.filter((p) => p.length > 0);

    // Datos de ejemplo (se usan si la API no devuelve historial)
    const placeholderGraphData = {
        peso: [18, 22, 20, 24, 28, 30, 32],
        volumen: [4000, 5200, 4800, 6000, 7000, 7800, 8200],
        series: [6, 8, 7, 10, 12, 13, 14],
        reps: [60, 72, 68, 80, 95, 102, 112],
    };

    const placeholderLabels = [
        'Nov',
        'Dic',
        'Ene 1',
        'Ene 5',
        'Ene 8',
        'Ene 10',
        'Ene 12',
    ];

    // Fetch ejercicio desde la API
    useEffect(() => {
        let mounted = true;
        fetch(`/api/ejercicios/${ejercicioId}`)
            .then((res) => {
                if (!res.ok) throw new Error('No se pudo cargar el ejercicio');
                return res.json();
            })
            .then((data) => {
                if (!mounted) return;
                // Esperamos que la API devuelva algo como:
                // { id, nombre, descripcion, imagen, gif, musculo_principal, historial: { peso: [...], volumen: [...], ... } }
                setEjercicio(data);
            })
            .catch(() => {
                // En caso de error, dejamos ejercicio en null (se muestra mensaje)
                setEjercicio(null);
            });

        return () => {
            mounted = false;
        };
    }, [ejercicioId]);

    // Seleccionar datos para el gráfico: preferimos historial real si existe
    const graphData = ejercicio?.historial ?? placeholderGraphData;
    const labels = ejercicio?.historial_labels ?? placeholderLabels;

    // Cálculos para el gráfico (con protecciones)
    const currentSeries = graphData[selectedGraph] ?? [];
    const maxValue = currentSeries.length ? Math.max(...currentSeries) : 0;
    const minValue = currentSeries.length ? Math.min(...currentSeries) : 0;

    // Evitar división por cero: si max==min, dibujamos una línea plana en la mitad
    const points = (() => {
        if (!currentSeries.length) return '';
        if (maxValue === minValue) {
            // todos iguales: dibujar puntos en la mitad vertical
            return currentSeries
                .map((_, i) => {
                    const x = (i / (currentSeries.length - 1)) * 300;
                    const y = 110 - 45; // centro aproximado
                    return `${x},${y}`;
                })
                .join(' ');
        }
        return currentSeries
            .map((v, i) => {
                const x = (i / (currentSeries.length - 1)) * 300;
                const y = 110 - ((v - minValue) / (maxValue - minValue)) * 90;
                return `${x},${y}`;
            })
            .join(' ');
    })();

    const recordText = {
        peso: currentSeries.length
            ? `${Math.max(...(graphData.peso ?? []))} kg`
            : '—',
        volumen: currentSeries.length
            ? `${Math.max(...(graphData.volumen ?? []))} kg`
            : '—',
        series: currentSeries.length
            ? `${Math.max(...(graphData.series ?? []))} series`
            : '—',
        reps: currentSeries.length
            ? `${Math.max(...(graphData.reps ?? []))} reps`
            : '—',
    };

    const recordDate = {
        peso: ejercicio?.record_dates?.peso ?? labels[labels.length - 1] ?? '—',
        volumen:
            ejercicio?.record_dates?.volumen ??
            labels[labels.length - 1] ??
            '—',
        series:
            ejercicio?.record_dates?.series ?? labels[labels.length - 1] ?? '—',
        reps: ejercicio?.record_dates?.reps ?? labels[labels.length - 1] ?? '—',
    };

    // URLs de imagen/GIF: preferimos campos devueltos por la API, si no, placeholders
    const GIF_URL =
        ejercicio?.gif ??
        ejercicio?.imagen ??
        'https://fitcron.com/wp-content/uploads/2021/04/16271301-EZ-Barbell-Close-Grip-Preacher-Curl_Upper-Arms-FIX_720.gif';
    const STATIC_URL =
        ejercicio?.imagen ?? 'https://www.lyfta.app/thumbnails/16271201.jpg';

    // Formato de fecha/hora simple (si lo necesitas)
    const formatDate = (iso) => {
        if (!iso) return '—';
        try {
            const d = new Date(iso);
            return d.toLocaleString();
        } catch {
            return iso;
        }
    };

    // Render
    return (
        <div className="text-white">
            {/* HEADER */}
            <div
                className="d-flex justify-content-between align-items-center px-3 py-3"
                style={{ backgroundColor: '#1c1c1e' }}
            >
                <span
                    style={{ cursor: 'pointer' }}
                    onClick={() => window.history.back()}
                >
                    <i className="bi bi-chevron-left fs-4 text-white"></i>
                </span>

                <span className="fw-bold fs-5 text-center text-white">
                    {ejercicio?.nombre ?? 'Detalle de ejercicio'}
                </span>

                <span style={{ opacity: 0 }}>
                    <i className="bi bi-chevron-left fs-4"></i>
                </span>
            </div>

            {/* TABS */}
            <div
                className="d-flex justify-content-around px-3"
                style={{
                    backgroundColor: '#1c1c1e',
                    position: 'sticky',
                    top: 0,
                    zIndex: 10,
                }}
            >
                {['resumen', 'historia', 'indicaciones'].map((tab) => (
                    <div
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className="pb-2 text-center"
                        style={{
                            cursor: 'pointer',
                            color: activeTab === tab ? '#0d6efd' : 'gray',
                            borderBottom:
                                activeTab === tab
                                    ? '3px solid #0d6efd'
                                    : '3px solid transparent',
                            fontWeight: activeTab === tab ? 'bold' : 'normal',
                            textTransform: 'capitalize',
                        }}
                    >
                        {tab}
                    </div>
                ))}
            </div>

            {/* CONTENIDO */}
            <div className="container py-4">
                {/* RESUMEN */}
                {activeTab === 'resumen' && (
                    <div>
                        {/* IMAGEN */}
                        <div className="position-relative mb-3">
                            <div
                                className="d-flex justify-content-center align-items-center w-100 rounded"
                                style={{
                                    backgroundColor: '#ffffff',
                                    height: '260px',
                                    overflow: 'hidden',
                                }}
                            >
                                <img
                                    key={isPlaying ? 'gif' : 'static'}
                                    src={isPlaying ? GIF_URL : STATIC_URL}
                                    alt={ejercicio?.nombre ?? 'ejercicio'}
                                    className="h-100"
                                    style={{ objectFit: 'contain' }}
                                />
                            </div>

                            {/* BOTÓN PAUSA/PLAY */}
                            <button
                                onClick={() => setIsPlaying(!isPlaying)}
                                className="position-absolute d-flex justify-content-center align-items-center"
                                style={{
                                    top: '10px',
                                    right: '10px',
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '50%',
                                    backgroundColor: 'rgba(200,200,200,0.4)',
                                    border: 'none',
                                    backdropFilter: 'blur(4px)',
                                    color: isPlaying ? 'gray' : 'black',
                                    fontSize: '18px',
                                    fontWeight: 'bold',
                                }}
                            >
                                {isPlaying ? '❚❚' : '▶'}
                            </button>
                        </div>

                        {/* TÍTULO */}
                        <h4 className="fw-bold mb-1">
                            {ejercicio?.nombre ?? '—'}
                        </h4>

                        {/* MÚSCULO */}
                        <div style={{ color: 'gray', fontSize: '0.9rem' }}>
                            {ejercicio?.musculo_principal?.nombre ?? '—'}
                        </div>

                        {/* MIS GRÁFICOS */}
                        <div className="d-flex align-items-center mt-3 mb-3 gap-2">
                            <i
                                className="bi bi-graph-up-arrow"
                                style={{ color: '#0d6efd', fontSize: '1.3rem' }}
                            ></i>
                            <span
                                className="fw-bold"
                                style={{ fontSize: '1.1rem' }}
                            >
                                Mis Gráficos
                            </span>
                        </div>

                        {/* RÉCORD + FECHA */}
                        <div className="d-flex justify-content-between mb-2">
                            <span
                                className="fw-bold"
                                style={{ fontSize: '1.2rem' }}
                            >
                                {recordText[selectedGraph]}
                            </span>

                            <span
                                style={{ color: '#0d6efd', fontSize: '0.9rem' }}
                            >
                                {recordDate[selectedGraph]}
                            </span>
                        </div>

                        {/* GRÁFICO LINEAL */}
                        <div
                            className="mb-3 rounded"
                            style={{
                                backgroundColor: '#1f1f1f',
                                height: '180px',
                                padding: '10px',
                            }}
                        >
                            <svg
                                width="100%"
                                height="100%"
                                viewBox="0 0 300 120"
                            >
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
                                <line
                                    x1="0"
                                    y1="110"
                                    x2="300"
                                    y2="110"
                                    stroke="#333"
                                    strokeWidth="2"
                                />

                                {/* Línea del gráfico */}
                                <polyline
                                    fill="none"
                                    stroke="#0d6efd"
                                    strokeWidth="3"
                                    points={points}
                                />

                                {/* Puntos */}
                                {currentSeries.map((v, i) => {
                                    const x =
                                        (i / (currentSeries.length - 1)) * 300;
                                    const y =
                                        currentSeries.length &&
                                        maxValue !== minValue
                                            ? 110 -
                                              ((v - minValue) /
                                                  (maxValue - minValue)) *
                                                  90
                                            : 110 - 45;
                                    return (
                                        <circle
                                            key={i}
                                            cx={x}
                                            cy={y}
                                            r="3"
                                            fill="#0d6efd"
                                        />
                                    );
                                })}
                            </svg>
                        </div>

                        {/* BOTONES DE SELECCIÓN DE GRÁFICO */}
                        <div className="d-flex justify-content-between mb-3 gap-2">
                            <button
                                onClick={() => setSelectedGraph('peso')}
                                className="btn btn-outline-primary flex-fill"
                                style={{ fontSize: '0.8rem' }}
                            >
                                Mayor Peso
                            </button>

                            <button
                                onClick={() => setSelectedGraph('volumen')}
                                className="btn btn-outline-primary flex-fill"
                                style={{ fontSize: '0.8rem' }}
                            >
                                Mejor Volumen
                            </button>

                            <button
                                onClick={() => setSelectedGraph('series')}
                                className="btn btn-outline-primary flex-fill"
                                style={{ fontSize: '0.8rem' }}
                            >
                                Serie Total
                            </button>

                            <button
                                onClick={() => setSelectedGraph('reps')}
                                className="btn btn-outline-primary flex-fill"
                                style={{ fontSize: '0.8rem' }}
                            >
                                Repeticiones
                            </button>
                        </div>

                        {/* RECORDS PERSONALES */}
                        <div className="d-flex align-items-center mt-4 mb-2 gap-2">
                            <i
                                className="bi bi-award-fill"
                                style={{ color: '#0d6efd', fontSize: '1.3rem' }}
                            ></i>
                            <span
                                className="fw-bold"
                                style={{ fontSize: '1.1rem' }}
                            >
                                Records personales
                            </span>
                        </div>

                        {/* LISTA DE RECORDS */}
                        <div
                            style={{ marginLeft: '10px', marginRight: '10px' }}
                        >
                            {/* Mayor Peso */}
                            <div className="d-flex justify-content-between align-items-center py-2">
                                <span className="text-white">Mayor Peso</span>
                                <span style={{ color: '#0d6efd' }}>
                                    {ejercicio?.record?.mayor_peso ?? '—'}
                                </span>
                            </div>
                            <div
                                style={{
                                    height: '1px',
                                    backgroundColor: '#333',
                                    width: '100%',
                                }}
                            ></div>

                            {/* Mejor 1RM */}
                            <div className="d-flex justify-content-between align-items-center py-2">
                                <span className="text-white">Mejor 1RM</span>
                                <span style={{ color: '#0d6efd' }}>
                                    {ejercicio?.record?.mejor_1rm ?? '—'}
                                </span>
                            </div>
                            <div
                                style={{
                                    height: '1px',
                                    backgroundColor: '#333',
                                    width: '100%',
                                }}
                            ></div>

                            {/* Mejor Volumen (Serie) */}
                            <div className="d-flex justify-content-between align-items-center py-2">
                                <span className="text-white">
                                    Mejor Volumen (Serie)
                                </span>
                                <span style={{ color: '#0d6efd' }}>
                                    {ejercicio?.record?.mejor_volumen_serie ??
                                        '—'}
                                </span>
                            </div>
                            <div
                                style={{
                                    height: '1px',
                                    backgroundColor: '#333',
                                    width: '100%',
                                }}
                            ></div>

                            {/* Mejor Volumen Total */}
                            <div className="d-flex justify-content-between align-items-center py-2">
                                <span className="text-white">
                                    Mejor Volumen Total
                                </span>
                                <span style={{ color: '#0d6efd' }}>
                                    {ejercicio?.record?.mejor_volumen_total ??
                                        '—'}
                                </span>
                            </div>
                            <div
                                style={{
                                    height: '1px',
                                    backgroundColor: '#333',
                                    width: '100%',
                                }}
                            ></div>
                        </div>

                        {/* RECORDS DE SERIE */}
                        <div className="d-flex align-items-center mt-4 mb-2 gap-2">
                            <i
                                className="bi bi-list-ol"
                                style={{ color: '#0d6efd', fontSize: '1.3rem' }}
                            ></i>
                            <span
                                className="fw-bold"
                                style={{ fontSize: '1.1rem' }}
                            >
                                Records de Serie
                            </span>
                        </div>

                        {/* TABLA DE SERIES */}
                        <div
                            style={{ marginLeft: '10px', marginRight: '10px' }}
                        >
                            {/* ENCABEZADOS */}
                            <div className="d-flex justify-content-between align-items-center py-1">
                                <span
                                    className="text-secondary"
                                    style={{ fontSize: '0.9rem' }}
                                >
                                    Reps
                                </span>
                                <span
                                    className="text-secondary"
                                    style={{ fontSize: '0.9rem' }}
                                >
                                    Peso
                                </span>
                            </div>
                            <div
                                style={{
                                    height: '1px',
                                    backgroundColor: '#333',
                                    width: '100%',
                                }}
                            ></div>

                            {/* Si la API devuelve series_record, las mostramos; si no, mostramos placeholders */}
                            {(ejercicio?.series_record?.length ?? 0) > 0 ? (
                                ejercicio.series_record.map((row, idx) => (
                                    <div key={idx}>
                                        <div className="d-flex justify-content-between align-items-center py-2">
                                            <span className="text-white">
                                                {row.reps}
                                            </span>
                                            <span style={{ color: '#0d6efd' }}>
                                                {row.peso} kg
                                            </span>
                                        </div>
                                        <div
                                            style={{
                                                height: '1px',
                                                backgroundColor: '#333',
                                                width: '100%',
                                            }}
                                        ></div>
                                    </div>
                                ))
                            ) : (
                                <>
                                    <div className="d-flex justify-content-between align-items-center py-2">
                                        <span className="text-white">12</span>
                                        <span style={{ color: '#0d6efd' }}>
                                            28 kg
                                        </span>
                                    </div>
                                    <div
                                        style={{
                                            height: '1px',
                                            backgroundColor: '#333',
                                            width: '100%',
                                        }}
                                    ></div>

                                    <div className="d-flex justify-content-between align-items-center py-2">
                                        <span className="text-white">10</span>
                                        <span style={{ color: '#0d6efd' }}>
                                            30 kg
                                        </span>
                                    </div>
                                    <div
                                        style={{
                                            height: '1px',
                                            backgroundColor: '#333',
                                            width: '100%',
                                        }}
                                    ></div>

                                    <div className="d-flex justify-content-between align-items-center py-2">
                                        <span className="text-white">8</span>
                                        <span style={{ color: '#0d6efd' }}>
                                            32 kg
                                        </span>
                                    </div>
                                    <div
                                        style={{
                                            height: '1px',
                                            backgroundColor: '#333',
                                            width: '100%',
                                        }}
                                    ></div>
                                </>
                            )}
                        </div>
                    </div>
                )}

                {/* INDICACIONES */}
                {activeTab === 'indicaciones' && (
                    <div>
                        {/* IMAGEN GRANDE */}
                        <div className="position-relative mb-3">
                            <div
                                className="d-flex justify-content-center align-items-center w-100 rounded"
                                style={{
                                    backgroundColor: '#ffffff',
                                    height: '260px',
                                    overflow: 'hidden',
                                }}
                            >
                                <img
                                    key={isPlaying ? 'gif' : 'static'}
                                    src={isPlaying ? GIF_URL : STATIC_URL}
                                    alt={ejercicio?.nombre ?? 'ejercicio'}
                                    className="h-100"
                                    style={{ objectFit: 'contain' }}
                                />
                            </div>

                            {/* BOTÓN PAUSA/PLAY */}
                            <button
                                onClick={() => setIsPlaying(!isPlaying)}
                                className="position-absolute d-flex justify-content-center align-items-center"
                                style={{
                                    top: '10px',
                                    right: '10px',
                                    width: '36px',
                                    height: '36px',
                                    borderRadius: '50%',
                                    backgroundColor: 'rgba(200,200,200,0.4)',
                                    border: 'none',
                                    backdropFilter: 'blur(4px)',
                                    color: isPlaying ? 'gray' : 'black',
                                    fontSize: '18px',
                                    fontWeight: 'bold',
                                }}
                            >
                                {isPlaying ? '❚❚' : '▶'}
                            </button>
                        </div>

                        {/* TÍTULO */}
                        <h4 className="fw-bold mb-3">
                            {ejercicio?.nombre ?? '—'}
                        </h4>

                        {/* PASOS */}
                        <div className="d-flex flex-column gap-2">
                            {pasos && pasos.length > 0 ? (
                                pasos.map((p, i) => (
                                    <div key={i}>
                                        <span className="fw-bold">
                                            {i + 1}.
                                        </span>{' '}
                                        {p}
                                    </div>
                                ))
                            ) : (
                                <div className="text-secondary">
                                    No hay indicaciones disponibles.
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* HISTORIA */}
                {activeTab === 'historia' && (
                    <div className="d-flex flex-column gap-4">
                        <div>
                            <div className="fw-bold fs-5 mb-1">Brazo</div>

                            <div
                                className="mb-1 text-secondary"
                                style={{ fontSize: '0.85rem' }}
                            >
                                {ejercicio?.ultima_fecha
                                    ? formatDate(ejercicio.ultima_fecha)
                                    : '—'}
                            </div>

                            <div className="d-flex align-items-center mb-2 gap-2">
                                <div
                                    className="rounded-circle overflow-hidden"
                                    style={{ width: '38px', height: '38px' }}
                                >
                                    <img
                                        src={GIF_URL}
                                        alt={ejercicio?.nombre ?? 'ejercicio'}
                                        className="object-fit-cover h-100 w-100"
                                    />
                                </div>
                                <span
                                    className="fw-bold"
                                    style={{ fontSize: '1rem' }}
                                >
                                    {ejercicio?.nombre ?? '—'}
                                </span>
                            </div>

                            <div
                                className="d-flex justify-content-between mb-2 text-secondary"
                                style={{ fontSize: '0.85rem' }}
                            >
                                <span>SERIE</span>
                                <span>PESO</span>
                                <span>REPS</span>
                            </div>

                            <div className="d-flex flex-column">
                                {ejercicio?.historial_detalle &&
                                ejercicio.historial_detalle.length ? (
                                    ejercicio.historial_detalle.map(
                                        (row, idx) => (
                                            <div
                                                key={idx}
                                                className="d-flex justify-content-between py-2"
                                                style={{
                                                    backgroundColor:
                                                        idx % 2
                                                            ? '#1f1f1f'
                                                            : '#000000',
                                                }}
                                            >
                                                <span>{row.orden}</span>
                                                <span>{row.peso} kg</span>
                                                <span>{row.reps}</span>
                                            </div>
                                        ),
                                    )
                                ) : (
                                    <>
                                        <div
                                            className="d-flex justify-content-between py-2"
                                            style={{
                                                backgroundColor: '#000000',
                                            }}
                                        >
                                            <span>1</span>
                                            <span>25 kg</span>
                                            <span>10</span>
                                        </div>
                                        <div
                                            className="d-flex justify-content-between py-2"
                                            style={{
                                                backgroundColor: '#1f1f1f',
                                            }}
                                        >
                                            <span>2</span>
                                            <span>25 kg</span>
                                            <span>10</span>
                                        </div>
                                        <div
                                            className="d-flex justify-content-between py-2"
                                            style={{
                                                backgroundColor: '#000000',
                                            }}
                                        >
                                            <span>3</span>
                                            <span>25 kg</span>
                                            <span>8</span>
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
