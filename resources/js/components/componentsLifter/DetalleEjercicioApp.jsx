import { useEffect, useRef, useState } from 'react';
import { formatWeightFromKg } from './shared/units.js';

export default function DetalleEjercicioApp() {
    const [activeTab, setActiveTab] = useState('resumen');
    const [isPlaying, setIsPlaying] = useState(true);
    const [ejercicio, setEjercicio] = useState(null);
    const [selectedGraph, setSelectedGraph] = useState('peso');
    const [selectedRange, setSelectedRange] = useState('all');
    const [selectedPointIndex, setSelectedPointIndex] = useState(null);
    const chartContainerRef = useRef(null);

    // Obtener ID desde la URL
    const ejercicioId = window.location.pathname.split('/').pop();

    const pasos = ejercicio?.instrucciones
        ?.split(/\d+\.\s*/g)
        ?.map((p) => p.replace(/^[.;\s]+/, '').trim())
        ?.filter((p) => p.length > 0);

    // Fetch ejercicio desde la API
    useEffect(() => {
        let mounted = true;
        fetch(`/api/ejercicios/${ejercicioId}?range=${selectedRange}`)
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
    }, [ejercicioId, selectedRange]);

    // Seleccionar datos para el gráfico (solo datos reales)
    const graphData = ejercicio?.historial ?? {
        peso: [],
        volumen: [],
        series: [],
        reps: [],
    };
    const labels = ejercicio?.historial_labels ?? [];

    // Cálculos para el gráfico (con protecciones)
    const currentSeries = graphData[selectedGraph] ?? [];
    const maxValue = currentSeries.length ? Math.max(...currentSeries) : 0;
    const minValue = currentSeries.length ? Math.min(...currentSeries) : 0;

    const metricLabel = {
        peso: 'Peso',
        volumen: 'Volumen',
        series: 'Series',
        reps: 'Repeticiones',
    };

    const metricUnit = {
        peso: 'kg',
        volumen: 'kg',
        series: 'series',
        reps: 'reps',
    };

    const CHART_MIN_X = 24;
    const CHART_MAX_X = 276;
    const CHART_WIDTH = CHART_MAX_X - CHART_MIN_X;

    const chartPoints = (() => {
        if (!currentSeries.length) return [];

        return currentSeries.map((v, i) => {
            const x =
                currentSeries.length === 1
                    ? 150
                    : CHART_MIN_X +
                      (i / (currentSeries.length - 1)) * CHART_WIDTH;

            const y =
                maxValue === minValue
                    ? 65
                    : 110 - ((v - minValue) / (maxValue - minValue)) * 90;

            return { x, y, value: v, label: labels[i] ?? '—' };
        });
    })();

    const points = chartPoints.map((p) => `${p.x},${p.y}`).join(' ');

    const xMarkers = (() => {
        if (!labels.length) return [];

        const indexes =
            labels.length <= 3
                ? labels.map((_, i) => i)
                : [0, Math.floor((labels.length - 1) / 2), labels.length - 1];

        return Array.from(new Set(indexes)).map((index) => ({
            index,
            x:
                labels.length === 1
                    ? 150
                    : CHART_MIN_X + (index / (labels.length - 1)) * CHART_WIDTH,
            label: labels[index],
        }));
    })();

    const selectedPoint =
        selectedPointIndex === null
            ? null
            : (chartPoints[selectedPointIndex] ?? null);

    const selectedPointLeftPercent = selectedPoint
        ? Math.max(18, Math.min(82, (selectedPoint.x / 300) * 100))
        : 0;
    const selectedPointTopPx = selectedPoint
        ? Math.max(18, Math.min(120, selectedPoint.y * 1.2))
        : 0;

    useEffect(() => {
        setSelectedPointIndex(null);
    }, [selectedGraph, selectedRange, ejercicioId]);

    useEffect(() => {
        if (selectedPointIndex === null) {
            return;
        }

        const handleDocumentClick = (event) => {
            const node = chartContainerRef.current;

            if (!node) {
                return;
            }

            if (!node.contains(event.target)) {
                setSelectedPointIndex(null);
            }
        };

        document.addEventListener('click', handleDocumentClick);

        return () => {
            document.removeEventListener('click', handleDocumentClick);
        };
    }, [selectedPointIndex]);

    const recordText = {
        peso:
            graphData.peso && graphData.peso.length
                ? `${Math.max(...graphData.peso)} kg`
                : '—',
        volumen:
            graphData.volumen && graphData.volumen.length
                ? `${Math.max(...graphData.volumen)} kg`
                : '—',
        series:
            graphData.series && graphData.series.length
                ? `${Math.max(...graphData.series)} series`
                : '—',
        reps:
            graphData.reps && graphData.reps.length
                ? `${Math.max(...graphData.reps)} reps`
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

                        <div className="d-flex mb-3 gap-2">
                            {[
                                ['all', 'Todo'],
                                ['3m', '3M'],
                                ['30d', '30D'],
                                ['7d', '7D'],
                            ].map(([value, label]) => (
                                <button
                                    key={value}
                                    className={`btn btn-sm ${selectedRange === value ? 'btn-primary' : 'btn-outline-light'}`}
                                    onClick={() => setSelectedRange(value)}
                                >
                                    {label}
                                </button>
                            ))}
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
                            ref={chartContainerRef}
                            className="mb-3 rounded"
                            style={{
                                backgroundColor: '#1f1f1f',
                                height: '180px',
                                padding: '10px',
                                position: 'relative',
                            }}
                            onClick={() => setSelectedPointIndex(null)}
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
                                {chartPoints.map((point, i) => {
                                    return (
                                        <circle
                                            key={i}
                                            cx={point.x}
                                            cy={point.y}
                                            r={
                                                selectedPointIndex === i
                                                    ? '5'
                                                    : '3.5'
                                            }
                                            fill={
                                                selectedPointIndex === i
                                                    ? '#4ea2ff'
                                                    : '#0d6efd'
                                            }
                                            style={{ cursor: 'pointer' }}
                                            onClick={(event) => {
                                                event.stopPropagation();
                                                setSelectedPointIndex(i);
                                            }}
                                        />
                                    );
                                })}

                                {xMarkers.map((marker) => (
                                    <text
                                        key={marker.index}
                                        x={marker.x}
                                        y="116"
                                        fill="gray"
                                        fontSize="8"
                                        textAnchor={
                                            marker.index === 0
                                                ? 'start'
                                                : marker.index ===
                                                    labels.length - 1
                                                  ? 'end'
                                                  : 'middle'
                                        }
                                    >
                                        {marker.label}
                                    </text>
                                ))}
                            </svg>

                            {selectedPoint && (
                                <div
                                    className="position-absolute rounded border border-primary p-2"
                                    style={{
                                        left: `${selectedPointLeftPercent}%`,
                                        transform: 'translateX(-50%)',
                                        top: `${selectedPointTopPx - 52}px`,
                                        width: '112px',
                                        backgroundColor: 'rgba(0,0,0,0.85)',
                                        fontSize: '0.75rem',
                                        zIndex: 20,
                                        pointerEvents: 'none',
                                    }}
                                >
                                    <div className="text-secondary">
                                        {selectedPoint.label}
                                    </div>
                                    <div className="fw-semibold text-white">
                                        {metricLabel[selectedGraph]}:{' '}
                                        {selectedPoint.value}{' '}
                                        {metricUnit[selectedGraph]}
                                    </div>
                                </div>
                            )}

                            {currentSeries.length === 0 && (
                                <div className="small mt-2 text-secondary">
                                    No hay datos en este rango temporal.
                                </div>
                            )}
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
                                                {formatWeightFromKg(
                                                    row.peso,
                                                    undefined,
                                                    1,
                                                )}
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
                                <div className="py-2 text-secondary">
                                    No hay records de serie para este ejercicio.
                                </div>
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
                            <div className="fw-bold fs-5 mb-1">
                                {ejercicio?.musculo_principal?.nombre ||
                                    'Grupo muscular'}
                            </div>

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
                                    <div className="py-2 text-secondary">
                                        No hay historial de series para este
                                        ejercicio.
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
}
