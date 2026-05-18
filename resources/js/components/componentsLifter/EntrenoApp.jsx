import { useEffect, useMemo, useRef, useState } from 'react';
import BottomNav from './shared/BottomNav.jsx';
import { formatWeightFromKg } from './shared/units.js';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

function asRowId(seed) {
    return `row_${seed}_${Math.random().toString(36).slice(2, 8)}`;
}

export default function EntrenoApp() {
    const entrenoId = window.location.pathname.split('/').pop();

    const [entreno, setEntreno] = useState(null);
    const [tiempo, setTiempo] = useState(0);
    const [error, setError] = useState('');
    const [rowsByEjercicio, setRowsByEjercicio] = useState({});
    const [savingRow, setSavingRow] = useState({});
    const [dirtyRowsByEjercicio, setDirtyRowsByEjercicio] = useState({});
    const [prefs, setPrefs] = useState({
        aviso_sonoro: true,
        aviso_vibracion: false,
        aviso_visual: true,
        descanso_auto_inicio: true,
    });
    const [restState, setRestState] = useState({
        active: false,
        remaining: 0,
        ejercicioNombre: '',
        endsAt: null,
    });
    const [restNotice, setRestNotice] = useState('');
    const [showResultModal, setShowResultModal] = useState({
        open: false,
        title: '',
        message: '',
    });
    const [showDeleteSerieModal, setShowDeleteSerieModal] = useState({
        open: false,
        ejercicio: null,
        row: null,
    });
    const [showCheckValidationModal, setShowCheckValidationModal] =
        useState(false);
    const intervalRef = useRef(null);
    const restIntervalRef = useRef(null);

    const getElapsedSeconds = (startAt, endAt = null) => {
        if (!startAt) return 0;

        const startTs = new Date(startAt).getTime();
        const endTs = endAt ? new Date(endAt).getTime() : Date.now();

        if (Number.isNaN(startTs) || Number.isNaN(endTs)) return 0;

        return Math.max(0, Math.floor((endTs - startTs) / 1000));
    };

    const stopTimer = () => {
        if (intervalRef.current) {
            clearInterval(intervalRef.current);
            intervalRef.current = null;
        }
    };

    const stopRestTimer = () => {
        if (restIntervalRef.current) {
            clearInterval(restIntervalRef.current);
            restIntervalRef.current = null;
        }
    };

    const restStorageKey = `active_entreno_rest_${entrenoId}`;

    const clearPersistedRest = () => {
        sessionStorage.removeItem(restStorageKey);
    };

    const persistRest = (payload) => {
        sessionStorage.setItem(restStorageKey, JSON.stringify(payload));
    };

    const playRestSound = () => {
        const AudioContextClass =
            window.AudioContext || window.webkitAudioContext;
        if (!AudioContextClass) return;

        const context = new AudioContextClass();
        const oscillator = context.createOscillator();
        const gainNode = context.createGain();

        oscillator.type = 'sine';
        oscillator.frequency.setValueAtTime(880, context.currentTime);
        gainNode.gain.setValueAtTime(0.001, context.currentTime);
        gainNode.gain.exponentialRampToValueAtTime(
            0.2,
            context.currentTime + 0.02,
        );
        gainNode.gain.exponentialRampToValueAtTime(
            0.001,
            context.currentTime + 0.25,
        );

        oscillator.connect(gainNode);
        gainNode.connect(context.destination);
        oscillator.start();
        oscillator.stop(context.currentTime + 0.25);
    };

    const notifyRestFinished = () => {
        if (prefs.aviso_sonoro) playRestSound();
        if (prefs.aviso_vibracion && navigator.vibrate)
            navigator.vibrate([120, 70, 120]);
        if (prefs.aviso_visual) {
            setRestNotice(
                'Descanso completado. Ya puedes continuar con la siguiente serie.',
            );
        }
    };

    const openResultModal = (title, message) => {
        setShowResultModal({ open: true, title, message });
    };

    const onCloseResultModal = () => {
        const shouldReturn =
            showResultModal.title === 'Entreno completado' ||
            showResultModal.title === 'Entreno descartado';

        setShowResultModal({ open: false, title: '', message: '' });

        if (shouldReturn) {
            window.location.href = '/entrenamiento';
        }
    };

    const startRestCountdown = (
        seconds,
        ejercicioNombre,
        restoredEndsAt = null,
    ) => {
        if (!Number.isFinite(seconds) || seconds <= 0) return;

        const endsAt = restoredEndsAt ?? Date.now() + seconds * 1000;

        stopRestTimer();
        setRestNotice('');
        setRestState({
            active: true,
            remaining: seconds,
            ejercicioNombre,
            endsAt,
        });
        persistRest({
            endsAt,
            ejercicioNombre,
        });

        restIntervalRef.current = setInterval(() => {
            setRestState((prev) => {
                if (!prev.active) return prev;

                const nextRemaining = Math.max(
                    0,
                    Math.ceil((prev.endsAt - Date.now()) / 1000),
                );

                if (nextRemaining <= 0) {
                    stopRestTimer();
                    clearPersistedRest();
                    notifyRestFinished();
                    return {
                        ...prev,
                        active: false,
                        remaining: 0,
                        endsAt: null,
                    };
                }

                return { ...prev, remaining: nextRemaining };
            });
        }, 1000);
    };

    const restoreRestCountdown = () => {
        const raw = sessionStorage.getItem(restStorageKey);
        if (!raw) {
            return;
        }

        try {
            const parsed = JSON.parse(raw);
            const endsAt = Number(parsed?.endsAt);
            const ejercicioNombre = parsed?.ejercicioNombre || 'Ejercicio';

            if (!Number.isFinite(endsAt)) {
                clearPersistedRest();
                return;
            }

            const secondsLeft = Math.max(
                0,
                Math.ceil((endsAt - Date.now()) / 1000),
            );

            if (secondsLeft <= 0) {
                clearPersistedRest();
                return;
            }

            startRestCountdown(secondsLeft, ejercicioNombre, endsAt);
        } catch {
            clearPersistedRest();
        }
    };

    const mapEntrenoToRows = (
        data,
        previousRowsByEjercicio = {},
        previousDirtyRowsByEjercicio = {},
    ) => {
        const mapped = {};

        for (const ejercicio of data.ejercicios ?? []) {
            const sorted = [...(ejercicio.series ?? [])].sort(
                (a, b) => a.orden - b.orden,
            );
            const objetivo = Number.isInteger(ejercicio.objetivo_series)
                ? ejercicio.objetivo_series
                : null;
            const minRows = objetivo !== null ? objetivo : sorted.length;
            const previousRows = previousRowsByEjercicio[ejercicio.id] || null;
            const baseCount = previousRows
                ? Math.max(sorted.length, previousRows.length)
                : Math.max(minRows, sorted.length);

            const rows = [];
            for (let i = 0; i < baseCount; i += 1) {
                const serie = sorted[i] ?? null;
                const previousDirty = previousRows?.[i]
                    ? previousDirtyRowsByEjercicio?.[ejercicio.id]?.[
                          previousRows[i].localId
                      ]
                    : null;

                const currentPeso = serie?.peso ?? '';
                const currentReps = serie?.repeticiones ?? '';

                rows.push({
                    localId: asRowId(`${ejercicio.id}_${i + 1}`),
                    serieId: serie?.id ?? null,
                    orden: i + 1,
                    peso:
                        previousDirty && previousDirty.peso !== undefined
                            ? previousDirty.peso
                            : currentPeso,
                    repeticiones:
                        previousDirty &&
                        previousDirty.repeticiones !== undefined
                            ? previousDirty.repeticiones
                            : currentReps,
                    completada: Boolean(serie?.completada ?? false),
                    extra: objetivo !== null ? i + 1 > objetivo : false,
                });
            }

            if (rows.length === 0) {
                rows.push({
                    localId: asRowId(`${ejercicio.id}_1`),
                    serieId: null,
                    orden: 1,
                    peso: '',
                    repeticiones: '',
                    completada: false,
                    extra: false,
                });
            }

            mapped[ejercicio.id] = rows;
        }

        return mapped;
    };

    const loadEntreno = () => {
        stopTimer();

        fetch(`/api/entrenos/${entrenoId}`)
            .then((res) => {
                if (!res.ok) throw new Error('No se pudo cargar el entreno');
                return res.json();
            })
            .then((data) => {
                setEntreno(data);
                setRowsByEjercicio((prev) =>
                    mapEntrenoToRows(data, prev, dirtyRowsByEjercicio),
                );

                const initialSeconds = getElapsedSeconds(
                    data.fecha_inicio,
                    data.estado === 'en_progreso' ? null : data.fecha_fin,
                );

                setTiempo(initialSeconds);

                if (data.estado === 'en_progreso') {
                    intervalRef.current = setInterval(() => {
                        setTiempo(getElapsedSeconds(data.fecha_inicio));
                    }, 1000);
                }
            })
            .catch(() => {
                setError('No se pudo cargar el entreno.');
            });
    };

    useEffect(() => {
        loadEntreno();
        restoreRestCountdown();

        fetch('/api/profile')
            .then((res) => {
                if (!res.ok)
                    throw new Error('No se pudieron cargar preferencias');
                return res.json();
            })
            .then((data) => {
                setPrefs({
                    aviso_sonoro:
                        data.aviso_sonoro === undefined
                            ? true
                            : Boolean(data.aviso_sonoro),
                    aviso_vibracion:
                        data.aviso_vibracion === undefined
                            ? false
                            : Boolean(data.aviso_vibracion),
                    aviso_visual:
                        data.aviso_visual === undefined
                            ? true
                            : Boolean(data.aviso_visual),
                    descanso_auto_inicio:
                        data.descanso_auto_inicio === undefined
                            ? true
                            : Boolean(data.descanso_auto_inicio),
                });
            })
            .catch(() => {
                // Usar defaults.
            });

        return () => {
            stopTimer();
            stopRestTimer();
        };
    }, [entrenoId]);

    const formatearTiempo = (segundos) => {
        const m = Math.floor(segundos / 60);
        const s = segundos % 60;
        return `${m}m ${s}s`;
    };

    const terminarEntreno = async () => {
        const res = await fetch(`/api/entrenos/${entrenoId}/terminar`, {
            method: 'POST',
            headers: { 'X-CSRF-TOKEN': getCsrfToken() },
            credentials: 'same-origin',
        });

        if (!res.ok) {
            openResultModal(
                'No se pudo terminar',
                'No se pudo finalizar el entreno.',
            );
            return;
        }

        openResultModal('Entreno completado', 'Has finalizado tu entreno.');
        clearPersistedRest();
        sessionStorage.removeItem('active_entreno_id');
    };

    const cancelarEntreno = async () => {
        const res = await fetch(`/api/entrenos/${entrenoId}/cancelar`, {
            method: 'POST',
            headers: { 'X-CSRF-TOKEN': getCsrfToken() },
            credentials: 'same-origin',
        });

        if (!res.ok) {
            openResultModal(
                'No se pudo descartar',
                'No se pudo descartar el entreno.',
            );
            return;
        }

        openResultModal('Entreno descartado', 'El entreno se ha descartado.');
        clearPersistedRest();
        sessionStorage.removeItem('active_entreno_id');
    };

    const setRowField = (ejercicioId, localId, field, value) => {
        setRowsByEjercicio((prev) => ({
            ...prev,
            [ejercicioId]: (prev[ejercicioId] || []).map((row) =>
                row.localId === localId ? { ...row, [field]: value } : row,
            ),
        }));

        setDirtyRowsByEjercicio((prev) => ({
            ...prev,
            [ejercicioId]: {
                ...(prev[ejercicioId] || {}),
                [localId]: {
                    ...((prev[ejercicioId] || {})[localId] || {}),
                    [field]: value,
                },
            },
        }));
    };

    const setRowSaving = (localId, value) => {
        setSavingRow((prev) => ({ ...prev, [localId]: value }));
    };

    const saveOrUpdateRow = async (ejercicio, row, overrides = {}) => {
        const payload = {
            peso:
                overrides.peso !== undefined
                    ? overrides.peso
                    : row.peso === ''
                      ? null
                      : Number(row.peso),
            repeticiones:
                overrides.repeticiones !== undefined
                    ? overrides.repeticiones
                    : row.repeticiones === ''
                      ? null
                      : Number(row.repeticiones),
            completada:
                overrides.completada !== undefined
                    ? overrides.completada
                    : Boolean(row.completada),
        };

        const isCreate = !row.serieId;
        const url = isCreate
            ? `/api/entrenos/${entrenoId}/series`
            : `/api/entrenos/${entrenoId}/series/${row.serieId}`;
        const method = isCreate ? 'POST' : 'PATCH';

        const body = isCreate
            ? {
                  entreno_ejercicio_id: ejercicio.id,
                  ...payload,
              }
            : payload;

        const res = await fetch(url, {
            method,
            headers: {
                'Content-Type': 'application/json',
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            credentials: 'same-origin',
            body: JSON.stringify(body),
        });

        if (!res.ok) {
            let message = 'No se pudo guardar la serie.';
            try {
                const json = await res.json();
                if (json?.message) message = json.message;
            } catch {
                // noop
            }
            throw new Error(message);
        }

        return res.json();
    };

    const syncRowFromServer = (ejercicioId, localId, saved) => {
        setRowsByEjercicio((prev) => ({
            ...prev,
            [ejercicioId]: (prev[ejercicioId] || []).map((row) =>
                row.localId === localId
                    ? {
                          ...row,
                          serieId: saved.id,
                          orden: saved.orden,
                          peso: saved.peso ?? '',
                          repeticiones: saved.repeticiones ?? '',
                          completada: Boolean(saved.completada),
                      }
                    : row,
            ),
        }));

        setDirtyRowsByEjercicio((prev) => {
            const byEjercicio = { ...(prev[ejercicioId] || {}) };
            delete byEjercicio[localId];

            return {
                ...prev,
                [ejercicioId]: byEjercicio,
            };
        });
    };

    const onCellBlur = async (ejercicio, row) => {
        if (!row.serieId) return;

        setRowSaving(row.localId, true);
        try {
            const saved = await saveOrUpdateRow(ejercicio, row);
            syncRowFromServer(ejercicio.id, row.localId, saved);
        } catch (e) {
            setError(e.message || 'No se pudo actualizar la serie.');
        } finally {
            setRowSaving(row.localId, false);
        }
    };

    const toggleCompleted = async (ejercicio, row) => {
        const nextCompleted = !row.completada;
        const hasPeso = row.peso !== '' && row.peso !== null;
        const hasReps = row.repeticiones !== '' && row.repeticiones !== null;

        if (nextCompleted && (!hasPeso || !hasReps)) {
            setShowCheckValidationModal(true);
            return;
        }

        setRowSaving(row.localId, true);
        setError('');

        try {
            const saved = await saveOrUpdateRow(ejercicio, row, {
                completada: nextCompleted,
            });

            syncRowFromServer(ejercicio.id, row.localId, saved);

            if (
                nextCompleted &&
                prefs.descanso_auto_inicio &&
                ejercicio.objetivo_descanso_s > 0
            ) {
                startRestCountdown(
                    Number(ejercicio.objetivo_descanso_s),
                    ejercicio?.ejercicio?.nombre || 'Ejercicio',
                );
            }
        } catch (e) {
            setError(e.message || 'No se pudo actualizar la serie.');
        } finally {
            setRowSaving(row.localId, false);
        }
    };

    const addExtraRow = (ejercicio) => {
        setRowsByEjercicio((prev) => {
            const list = [...(prev[ejercicio.id] || [])];
            const nextOrden = list.length + 1;

            list.push({
                localId: asRowId(`${ejercicio.id}_${nextOrden}`),
                serieId: null,
                orden: nextOrden,
                peso: '',
                repeticiones: '',
                completada: false,
                extra: true,
            });

            return {
                ...prev,
                [ejercicio.id]: list,
            };
        });
    };

    const removeRowLocally = (ejercicioId, localId) => {
        setRowsByEjercicio((prev) => {
            const filtered = (prev[ejercicioId] || []).filter(
                (item) => item.localId !== localId,
            );

            const objetivoSeries =
                entreno?.ejercicios?.find((item) => item.id === ejercicioId)
                    ?.objetivo_series ?? null;

            const reindexed = filtered.map((item, index) => ({
                ...item,
                orden: index + 1,
                extra: Number.isInteger(objetivoSeries)
                    ? index + 1 > objetivoSeries
                    : Boolean(item.extra),
            }));

            return {
                ...prev,
                [ejercicioId]: reindexed,
            };
        });
    };

    const deleteSerie = async (ejercicio, row) => {
        setShowDeleteSerieModal({
            open: true,
            ejercicio,
            row,
        });
    };

    const confirmDeleteSerie = async () => {
        const ejercicio = showDeleteSerieModal.ejercicio;
        const row = showDeleteSerieModal.row;

        if (!ejercicio || !row) {
            return;
        }

        setShowDeleteSerieModal({ open: false, ejercicio: null, row: null });

        setError('');
        setRowSaving(row.localId, true);

        try {
            if (!row.serieId) {
                removeRowLocally(ejercicio.id, row.localId);
                return;
            }

            const res = await fetch(
                `/api/entrenos/${entrenoId}/series/${row.serieId}`,
                {
                    method: 'DELETE',
                    headers: {
                        'X-CSRF-TOKEN': getCsrfToken(),
                    },
                    credentials: 'same-origin',
                },
            );

            if (!res.ok) {
                throw new Error('No se pudo eliminar la serie.');
            }

            removeRowLocally(ejercicio.id, row.localId);
        } catch (e) {
            setError(e.message || 'No se pudo eliminar la serie.');
        } finally {
            setRowSaving(row.localId, false);
        }
    };

    const completedCount = useMemo(() => {
        return Object.values(rowsByEjercicio)
            .flat()
            .filter((row) => row.completada).length;
    }, [rowsByEjercicio]);

    const hasRestBanner = restState.active || Boolean(restNotice);

    useEffect(() => {
        sessionStorage.setItem('active_entreno_id', String(entrenoId));
    }, [entrenoId]);

    if (!entreno && error) {
        return <div className="text-danger p-4 text-center">{error}</div>;
    }

    if (!entreno) {
        return <div className="p-4 text-center">Cargando entreno...</div>;
    }

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="d-flex align-items-center justify-content-between px-3 py-3"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h4 className="m-0">Entreno</h4>
                <button
                    className="btn btn-sm"
                    style={{
                        backgroundColor: '#9EF01A',
                        borderColor: '#9EF01A',
                        color: '#0b0f08',
                        fontWeight: 700,
                    }}
                    onClick={terminarEntreno}
                >
                    Terminar
                </button>
            </div>

            <div
                style={{
                    position: 'fixed',
                    top: 70,
                    left: 0,
                    right: 0,
                    zIndex: 1050,
                    padding: '0 12px',
                }}
            >
                {restState.active && (
                    <div className="alert alert-warning d-flex align-items-center justify-content-between mb-2 py-2">
                        <div>
                            Descanso en curso ({restState.ejercicioNombre}):{' '}
                            <strong>{restState.remaining}s</strong>
                        </div>
                        <button
                            type="button"
                            className="btn btn-outline-dark btn-sm"
                            onClick={() => {
                                stopRestTimer();
                                clearPersistedRest();
                                setRestState((prev) => ({
                                    ...prev,
                                    active: false,
                                    remaining: 0,
                                    endsAt: null,
                                }));
                            }}
                        >
                            Omitir
                        </button>
                    </div>
                )}

                {!restState.active && restNotice && (
                    <div className="alert alert-success mb-2 py-2">
                        {restNotice}
                    </div>
                )}
            </div>

            <div
                className="container py-3 pb-5"
                style={{ marginTop: hasRestBanner ? 72 : 0 }}
            >
                <div className="row mb-4 text-center">
                    {error && (
                        <div className="col-12 mb-2">
                            <div className="alert alert-danger py-2">
                                {error}
                            </div>
                        </div>
                    )}

                    <div className="col">
                        <h5>Duracion</h5>
                        <p>{formatearTiempo(tiempo)}</p>
                    </div>
                    <div className="col">
                        <h5>Volumen</h5>
                        <p>{formatWeightFromKg(entreno.volumen_total ?? 0)}</p>
                    </div>
                    <div className="col">
                        <h5>Series OK</h5>
                        <p>{completedCount}</p>
                    </div>
                </div>

                <h5 className="mb-3">Ejercicios</h5>

                {entreno.ejercicios.map((ej) => {
                    const rows = rowsByEjercicio[ej.id] || [];
                    return (
                        <section key={ej.id} className="mb-4">
                            <div className="d-flex justify-content-between align-items-start mb-2">
                                <div>
                                    <h5 className="fw-semibold mb-1">
                                        {ej.ejercicio.nombre}
                                    </h5>
                                    <small className="text-secondary">
                                        {ej.ejercicio.musculo_principal
                                            ?.nombre ?? '-'}
                                    </small>
                                </div>

                                <a
                                    href={`/detalle-ejercicio/${ej.ejercicio_id}`}
                                    className="btn btn-outline-light btn-sm"
                                >
                                    Ver
                                </a>
                            </div>

                            {(ej.objetivo_series !== null ||
                                ej.objetivo_repeticiones !== null ||
                                ej.objetivo_descanso_s !== null) && (
                                <div className="small text-info mb-2">
                                    Objetivo: {ej.objetivo_series ?? '-'} series
                                    · {ej.objetivo_repeticiones ?? '-'} reps ·{' '}
                                    {ej.objetivo_descanso_s ?? '-'} s de
                                    descanso
                                </div>
                            )}

                            <div
                                className="table-responsive"
                                style={{
                                    marginLeft: '-12px',
                                    marginRight: '-12px',
                                }}
                            >
                                <table
                                    className="table-sm mb-2 table align-middle"
                                    style={{
                                        '--bs-table-bg': 'transparent',
                                        '--bs-table-color': '#dce2ef',
                                        '--bs-table-border-color': '#222836',
                                        marginBottom: 0,
                                    }}
                                >
                                    <thead>
                                        <tr>
                                            <th
                                                style={{
                                                    color: '#9da3af',
                                                    fontWeight: 700,
                                                }}
                                            >
                                                Serie
                                            </th>
                                            <th
                                                style={{
                                                    color: '#9da3af',
                                                    fontWeight: 700,
                                                }}
                                            >
                                                Anterior
                                            </th>
                                            <th
                                                style={{
                                                    color: '#9da3af',
                                                    fontWeight: 700,
                                                }}
                                            >
                                                KG
                                            </th>
                                            <th
                                                style={{
                                                    color: '#9da3af',
                                                    fontWeight: 700,
                                                }}
                                            >
                                                Reps
                                            </th>
                                            <th
                                                className="text-center"
                                                style={{
                                                    color: '#9da3af',
                                                    fontWeight: 700,
                                                }}
                                            >
                                                OK
                                            </th>
                                            <th
                                                className="text-center"
                                                style={{
                                                    color: '#9da3af',
                                                    fontWeight: 700,
                                                }}
                                            >
                                                <i className="bi bi-trash" />
                                            </th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {rows.map((row, index) => (
                                            <tr
                                                key={row.localId}
                                                style={{
                                                    backgroundColor:
                                                        row.completada
                                                            ? 'rgba(25, 135, 84, 0.28)'
                                                            : index % 2 === 0
                                                              ? '#0f1218'
                                                              : '#181c25',
                                                }}
                                            >
                                                <td>
                                                    {row.orden}
                                                    {row.extra ? (
                                                        <span className="badge text-bg-primary ms-2">
                                                            Extra
                                                        </span>
                                                    ) : null}
                                                </td>
                                                <td
                                                    style={{
                                                        color: '#8f95a3',
                                                        fontWeight: 600,
                                                    }}
                                                >
                                                    {index > 0 &&
                                                    rows[index - 1]?.peso !==
                                                        '' &&
                                                    rows[index - 1]
                                                        ?.repeticiones !== ''
                                                        ? `${rows[index - 1].peso}kg x ${rows[index - 1].repeticiones}`
                                                        : '-'}
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        inputMode="decimal"
                                                        min="0"
                                                        className="form-control form-control-sm"
                                                        value={row.peso}
                                                        style={{
                                                            backgroundColor:
                                                                index % 2 === 0
                                                                    ? '#0f1218'
                                                                    : '#181c25',
                                                            border: '1px solid #3a4355',
                                                            color: '#dce2ef',
                                                            fontWeight: 700,
                                                            fontFamily:
                                                                'inherit',
                                                        }}
                                                        onChange={(e) =>
                                                            setRowField(
                                                                ej.id,
                                                                row.localId,
                                                                'peso',
                                                                e.target.value,
                                                            )
                                                        }
                                                        onBlur={() =>
                                                            onCellBlur(ej, row)
                                                        }
                                                    />
                                                </td>
                                                <td>
                                                    <input
                                                        type="number"
                                                        inputMode="numeric"
                                                        min="1"
                                                        className="form-control form-control-sm"
                                                        value={row.repeticiones}
                                                        style={{
                                                            backgroundColor:
                                                                index % 2 === 0
                                                                    ? '#0f1218'
                                                                    : '#181c25',
                                                            border: '1px solid #3a4355',
                                                            color: '#dce2ef',
                                                            fontWeight: 700,
                                                            fontFamily:
                                                                'inherit',
                                                        }}
                                                        onChange={(e) =>
                                                            setRowField(
                                                                ej.id,
                                                                row.localId,
                                                                'repeticiones',
                                                                e.target.value,
                                                            )
                                                        }
                                                        onBlur={() =>
                                                            onCellBlur(ej, row)
                                                        }
                                                    />
                                                </td>
                                                <td className="text-center">
                                                    <button
                                                        type="button"
                                                        className="btn border-0 p-0"
                                                        onClick={() =>
                                                            toggleCompleted(
                                                                ej,
                                                                row,
                                                            )
                                                        }
                                                        disabled={
                                                            savingRow[
                                                                row.localId
                                                            ] === true
                                                        }
                                                        aria-label="Marcar serie completada"
                                                        title="Marcar serie completada"
                                                        style={{
                                                            width: 34,
                                                            height: 34,
                                                            borderRadius: 10,
                                                            backgroundColor:
                                                                row.completada
                                                                    ? '#5fbd84'
                                                                    : '#7b8493',
                                                        }}
                                                    >
                                                        <i
                                                            className={`bi ${
                                                                row.completada
                                                                    ? 'bi-check-lg text-dark'
                                                                    : 'bi-check-lg text-light'
                                                            }`}
                                                            style={{
                                                                fontSize:
                                                                    '1.25rem',
                                                            }}
                                                        />
                                                    </button>
                                                </td>
                                                <td className="text-center">
                                                    <button
                                                        type="button"
                                                        className="btn border-0 p-0"
                                                        onClick={() =>
                                                            deleteSerie(ej, row)
                                                        }
                                                        disabled={
                                                            savingRow[
                                                                row.localId
                                                            ] === true
                                                        }
                                                        aria-label="Eliminar serie"
                                                        title="Eliminar serie"
                                                        style={{
                                                            width: 34,
                                                            height: 34,
                                                            borderRadius: 10,
                                                            backgroundColor:
                                                                '#8b3b47',
                                                        }}
                                                    >
                                                        <i className="bi bi-trash text-light" />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>

                            <div className="text-center">
                                <button
                                    className="btn btn-primary px-4"
                                    style={{ fontWeight: 700 }}
                                    onClick={() => addExtraRow(ej)}
                                >
                                    + Anadir serie extra
                                </button>
                            </div>
                        </section>
                    );
                })}

                <button
                    className="btn btn-primary mt-4 w-100 py-2"
                    onClick={() =>
                        (window.location.href = `/entreno/${entrenoId}/agregar-ejercicio`)
                    }
                >
                    + Agregar ejercicio
                </button>

                <button
                    className="btn btn-danger mt-3 w-100 py-2"
                    onClick={cancelarEntreno}
                >
                    Descartar entreno
                </button>
            </div>

            {showDeleteSerieModal.open && (
                <>
                    <div
                        className="modal fade show d-block"
                        tabIndex="-1"
                        role="dialog"
                    >
                        <div
                            className="modal-dialog modal-dialog-centered"
                            role="document"
                        >
                            <div className="modal-content bg-dark border-secondary text-white">
                                <div className="modal-header border-secondary">
                                    <h5 className="modal-title">
                                        Eliminar serie
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close btn-close-white"
                                        onClick={() =>
                                            setShowDeleteSerieModal({
                                                open: false,
                                                ejercicio: null,
                                                row: null,
                                            })
                                        }
                                    />
                                </div>
                                <div className="modal-body">
                                    ¿Quieres eliminar esta serie?
                                </div>
                                <div className="modal-footer border-secondary">
                                    <button
                                        className="btn btn-outline-light"
                                        onClick={() =>
                                            setShowDeleteSerieModal({
                                                open: false,
                                                ejercicio: null,
                                                row: null,
                                            })
                                        }
                                    >
                                        Cancelar
                                    </button>
                                    <button
                                        className="btn btn-danger"
                                        onClick={confirmDeleteSerie}
                                    >
                                        Eliminar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show" />
                </>
            )}

            {showCheckValidationModal && (
                <>
                    <div
                        className="modal fade show d-block"
                        tabIndex="-1"
                        role="dialog"
                    >
                        <div
                            className="modal-dialog modal-dialog-centered"
                            role="document"
                        >
                            <div className="modal-content bg-dark border-secondary text-white">
                                <div className="modal-header border-secondary">
                                    <h5 className="modal-title">
                                        Completar serie
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close btn-close-white"
                                        onClick={() =>
                                            setShowCheckValidationModal(false)
                                        }
                                    />
                                </div>
                                <div className="modal-body">
                                    Para marcar una serie como completada debes
                                    indicar peso y repeticiones.
                                </div>
                                <div className="modal-footer border-secondary">
                                    <button
                                        className="btn btn-primary"
                                        onClick={() =>
                                            setShowCheckValidationModal(false)
                                        }
                                    >
                                        Entendido
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show" />
                </>
            )}

            {showResultModal.open && (
                <>
                    <div
                        className="modal fade show d-block"
                        tabIndex="-1"
                        role="dialog"
                    >
                        <div
                            className="modal-dialog modal-dialog-centered"
                            role="document"
                        >
                            <div className="modal-content bg-dark border-secondary text-white">
                                <div className="modal-header border-secondary">
                                    <h5 className="modal-title">
                                        {showResultModal.title}
                                    </h5>
                                    <button
                                        type="button"
                                        className="btn-close btn-close-white"
                                        onClick={onCloseResultModal}
                                    />
                                </div>
                                <div className="modal-body">
                                    {showResultModal.message}
                                </div>
                                <div className="modal-footer border-secondary">
                                    <button
                                        className="btn btn-primary"
                                        onClick={onCloseResultModal}
                                    >
                                        Aceptar
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="modal-backdrop fade show" />
                </>
            )}

            <BottomNav active="entrenamiento" />
        </div>
    );
}
