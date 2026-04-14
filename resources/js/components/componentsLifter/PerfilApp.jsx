import { useEffect, useMemo, useState } from 'react';
import ActiveWorkoutBanner from './shared/ActiveWorkoutBanner.jsx';
import BottomNav from './shared/BottomNav.jsx';

function getCsrfToken() {
    const tag = document.querySelector('meta[name="csrf-token"]');
    return tag ? tag.getAttribute('content') : '';
}

export default function PerfilApp() {
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');
    const [form, setForm] = useState({
        name: '',
        username: '',
        email: '',
        unidad_peso: 'kg',
        unidad_distancia: 'km',
        unidad_medida: 'cm',
        aviso_sonoro: true,
        aviso_vibracion: false,
        aviso_visual: true,
        descanso_auto_inicio: true,
    });
    const [avatarUrl, setAvatarUrl] = useState(null);
    const [passwordForm, setPasswordForm] = useState({
        current_password: '',
        password: '',
        password_confirmation: '',
    });
    const [savingPassword, setSavingPassword] = useState(false);
    const [sectionsOpen, setSectionsOpen] = useState({
        profile: true,
        prefs: false,
        password: false,
    });
    const changedUnits = new URLSearchParams(window.location.search).get(
        'units',
    );

    const userName = useMemo(
        () => form.name || form.username || 'Usuario',
        [form.name, form.username],
    );

    const loadProfile = () => {
        setLoading(true);
        fetch('/api/profile')
            .then((res) => {
                if (!res.ok) {
                    throw new Error('No se pudo cargar el perfil');
                }
                return res.json();
            })
            .then((data) => {
                setForm({
                    name: data.name || '',
                    username: data.username || '',
                    email: data.email || '',
                    unidad_peso: data.unidad_peso || 'kg',
                    unidad_distancia: data.unidad_distancia || 'km',
                    unidad_medida: data.unidad_medida || 'cm',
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
                setAvatarUrl(data.avatar_url || null);
            })
            .catch(() => setError('No se pudo cargar el perfil.'))
            .finally(() => setLoading(false));
    };

    useEffect(() => {
        loadProfile();

        if (changedUnits === 'updated') {
            setSuccess('Unidades actualizadas correctamente.');
        }
    }, []);

    const saveProfile = async () => {
        setSaving(true);
        setError('');
        setSuccess('');

        try {
            const res = await fetch('/api/profile', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify(form),
            });

            if (!res.ok) {
                throw new Error('No se pudo guardar');
            }

            const data = await res.json();
            setSuccess(data.message || 'Perfil actualizado correctamente.');

            window.__LIFTER_UNITS = {
                unidad_peso: form.unidad_peso,
                unidad_distancia: form.unidad_distancia,
                unidad_medida: form.unidad_medida,
            };
        } catch {
            setError('No se pudo guardar el perfil. Revisa los campos.');
        } finally {
            setSaving(false);
        }
    };

    const onAvatarSelected = async (event) => {
        const file = event.target.files?.[0];

        if (!file) return;

        setUploading(true);
        setError('');
        setSuccess('');

        try {
            const formData = new FormData();
            formData.append('avatar', file);

            const res = await fetch('/api/profile/avatar', {
                method: 'POST',
                headers: {
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: formData,
            });

            if (!res.ok) {
                throw new Error('No se pudo subir avatar');
            }

            const data = await res.json();
            setAvatarUrl(data.avatar_url || null);
            setSuccess(data.message || 'Foto de perfil actualizada.');
        } catch {
            setError('No se pudo subir la foto de perfil.');
        } finally {
            setUploading(false);
            event.target.value = '';
        }
    };

    const removeAvatar = async () => {
        setUploading(true);
        setError('');
        setSuccess('');

        try {
            const res = await fetch('/api/profile/avatar', {
                method: 'DELETE',
                headers: {
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
            });

            if (!res.ok) {
                throw new Error('No se pudo eliminar avatar');
            }

            const data = await res.json();
            setAvatarUrl(data.avatar_url || null);
            setSuccess(data.message || 'Foto de perfil eliminada.');
        } catch {
            setError('No se pudo eliminar la foto de perfil.');
        } finally {
            setUploading(false);
        }
    };

    const logout = async () => {
        await fetch('/logout', {
            method: 'POST',
            headers: {
                'X-CSRF-TOKEN': getCsrfToken(),
            },
            credentials: 'same-origin',
        });

        window.location.href = '/login';
    };

    const toggleSection = (key) => {
        setSectionsOpen((prev) => ({
            ...prev,
            [key]: !prev[key],
        }));
    };

    const savePassword = async () => {
        setSavingPassword(true);
        setError('');
        setSuccess('');

        try {
            const res = await fetch('/api/profile/password', {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    'X-CSRF-TOKEN': getCsrfToken(),
                },
                credentials: 'same-origin',
                body: JSON.stringify(passwordForm),
            });

            const data = await res.json();

            if (!res.ok) {
                throw new Error(
                    data?.message || 'No se pudo actualizar la contraseña.',
                );
            }

            setSuccess(data.message || 'Contraseña actualizada correctamente.');
            setPasswordForm({
                current_password: '',
                password: '',
                password_confirmation: '',
            });
        } catch (e) {
            setError(e.message || 'No se pudo actualizar la contraseña.');
        } finally {
            setSavingPassword(false);
        }
    };

    return (
        <div className="container-fluid min-vh-100 bg-black px-0 text-white">
            <div
                className="w-100 py-3 text-center"
                style={{ backgroundColor: '#2D2D2D' }}
            >
                <h2 className="m-0">Perfil</h2>
            </div>

            <div className="container py-3 pb-5">
                <ActiveWorkoutBanner />

                {error && (
                    <div className="alert alert-danger py-2">{error}</div>
                )}
                {success && (
                    <div className="alert alert-success py-2">{success}</div>
                )}

                {loading ? (
                    <div className="py-3 text-center text-secondary">
                        Cargando perfil...
                    </div>
                ) : (
                    <>
                        <div className="card mb-3 border-secondary bg-black">
                            <div className="card-body text-center">
                                <div className="mb-2">
                                    <img
                                        src={
                                            avatarUrl ||
                                            'https://ui-avatars.com/api/?background=1f1f1f&color=ffffff&name=' +
                                                encodeURIComponent(userName)
                                        }
                                        alt="avatar"
                                        style={{
                                            width: 96,
                                            height: 96,
                                            borderRadius: '50%',
                                            objectFit: 'cover',
                                        }}
                                    />
                                </div>

                                <div className="d-flex justify-content-center mt-3 gap-2">
                                    <label className="btn btn-outline-light btn-sm mb-0">
                                        {uploading
                                            ? 'Subiendo...'
                                            : 'Cambiar foto'}
                                        <input
                                            type="file"
                                            accept="image/*"
                                            hidden
                                            onChange={onAvatarSelected}
                                            disabled={uploading}
                                        />
                                    </label>
                                    <button
                                        className="btn btn-outline-danger btn-sm"
                                        onClick={removeAvatar}
                                        disabled={uploading}
                                    >
                                        Eliminar foto
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="card mb-3 border-secondary bg-black">
                            <div className="card-body">
                                <button
                                    className="btn btn-dark d-flex align-items-center justify-content-between w-100 border border-secondary"
                                    onClick={() => toggleSection('profile')}
                                >
                                    <span className="fw-semibold text-white">
                                        Datos de perfil
                                    </span>
                                    <i
                                        className={`bi ${
                                            sectionsOpen.profile
                                                ? 'bi-chevron-up'
                                                : 'bi-chevron-down'
                                        } text-white`}
                                    />
                                </button>

                                <div
                                    style={{
                                        maxHeight: sectionsOpen.profile
                                            ? '500px'
                                            : '0',
                                        overflow: 'hidden',
                                        opacity: sectionsOpen.profile ? 1 : 0,
                                        transition:
                                            'max-height 260ms ease, opacity 220ms ease',
                                        marginTop: sectionsOpen.profile
                                            ? '0.75rem'
                                            : '0',
                                    }}
                                >
                                    <div className="mb-2">
                                        <label className="form-label text-light">
                                            Nombre
                                        </label>
                                        <input
                                            className="form-control text-white"
                                            style={{
                                                backgroundColor: '#1f1f1f',
                                                borderColor: '#3a3a3a',
                                            }}
                                            value={form.name}
                                            onChange={(e) =>
                                                setForm((p) => ({
                                                    ...p,
                                                    name: e.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="mb-2">
                                        <label className="form-label text-light">
                                            Nombre de usuario
                                        </label>
                                        <input
                                            className="form-control text-white"
                                            style={{
                                                backgroundColor: '#1f1f1f',
                                                borderColor: '#3a3a3a',
                                            }}
                                            value={form.username}
                                            onChange={(e) =>
                                                setForm((p) => ({
                                                    ...p,
                                                    username: e.target.value,
                                                }))
                                            }
                                        />
                                    </div>
                                    <div className="mb-3">
                                        <label className="form-label text-light">
                                            Email
                                        </label>
                                        <input
                                            className="form-control text-white"
                                            style={{
                                                backgroundColor: '#1f1f1f',
                                                borderColor: '#3a3a3a',
                                            }}
                                            type="email"
                                            value={form.email}
                                            onChange={(e) =>
                                                setForm((p) => ({
                                                    ...p,
                                                    email: e.target.value,
                                                }))
                                            }
                                        />
                                    </div>

                                    <button
                                        className="btn btn-primary w-100"
                                        onClick={saveProfile}
                                        disabled={saving}
                                    >
                                        {saving
                                            ? 'Guardando...'
                                            : 'Guardar cambios'}
                                    </button>
                                </div>

                                <button
                                    className="btn btn-outline-light mt-3 w-100"
                                    onClick={() =>
                                        (window.location.href =
                                            '/seleccionarUnidades?from=perfil')
                                    }
                                >
                                    Cambiar unidades
                                </button>

                                <button
                                    className="btn btn-dark d-flex align-items-center justify-content-between mt-3 w-100 border border-secondary"
                                    onClick={() => toggleSection('prefs')}
                                >
                                    <span className="fw-semibold text-white">
                                        Preferencias de entrenamiento
                                    </span>
                                    <i
                                        className={`bi ${
                                            sectionsOpen.prefs
                                                ? 'bi-chevron-up'
                                                : 'bi-chevron-down'
                                        } text-white`}
                                    />
                                </button>

                                <div
                                    style={{
                                        maxHeight: sectionsOpen.prefs
                                            ? '420px'
                                            : '0',
                                        overflow: 'hidden',
                                        opacity: sectionsOpen.prefs ? 1 : 0,
                                        transition:
                                            'max-height 260ms ease, opacity 220ms ease',
                                        marginTop: sectionsOpen.prefs
                                            ? '0.75rem'
                                            : '0',
                                    }}
                                >
                                    <div className="mb-3 rounded border border-secondary p-3 text-white">
                                        <div className="form-check form-switch mb-2">
                                            <input
                                                id="pref-sonido"
                                                className="form-check-input"
                                                type="checkbox"
                                                checked={form.aviso_sonoro}
                                                onChange={(e) =>
                                                    setForm((p) => ({
                                                        ...p,
                                                        aviso_sonoro:
                                                            e.target.checked,
                                                    }))
                                                }
                                            />
                                            <label
                                                className="form-check-label text-white"
                                                htmlFor="pref-sonido"
                                            >
                                                Aviso sonoro al terminar el
                                                descanso
                                            </label>
                                        </div>

                                        <div className="form-check form-switch mb-2">
                                            <input
                                                id="pref-vibracion"
                                                className="form-check-input"
                                                type="checkbox"
                                                checked={form.aviso_vibracion}
                                                onChange={(e) =>
                                                    setForm((p) => ({
                                                        ...p,
                                                        aviso_vibracion:
                                                            e.target.checked,
                                                    }))
                                                }
                                            />
                                            <label
                                                className="form-check-label text-white"
                                                htmlFor="pref-vibracion"
                                            >
                                                Vibración al terminar el
                                                descanso
                                            </label>
                                        </div>

                                        <div className="form-check form-switch mb-2">
                                            <input
                                                id="pref-visual"
                                                className="form-check-input"
                                                type="checkbox"
                                                checked={form.aviso_visual}
                                                onChange={(e) =>
                                                    setForm((p) => ({
                                                        ...p,
                                                        aviso_visual:
                                                            e.target.checked,
                                                    }))
                                                }
                                            />
                                            <label
                                                className="form-check-label text-white"
                                                htmlFor="pref-visual"
                                            >
                                                Aviso visual al terminar el
                                                descanso
                                            </label>
                                        </div>

                                        <div className="form-check form-switch mb-3">
                                            <input
                                                id="pref-auto-descanso"
                                                className="form-check-input"
                                                type="checkbox"
                                                checked={
                                                    form.descanso_auto_inicio
                                                }
                                                onChange={(e) =>
                                                    setForm((p) => ({
                                                        ...p,
                                                        descanso_auto_inicio:
                                                            e.target.checked,
                                                    }))
                                                }
                                            />
                                            <label
                                                className="form-check-label text-white"
                                                htmlFor="pref-auto-descanso"
                                            >
                                                Iniciar descanso automáticamente
                                                al guardar serie
                                            </label>
                                        </div>

                                        <button
                                            className="btn btn-primary w-100"
                                            onClick={saveProfile}
                                            disabled={saving}
                                        >
                                            {saving
                                                ? 'Guardando...'
                                                : 'Guardar preferencias'}
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="card mb-3 border-secondary bg-black text-white">
                            <div className="card-body">
                                <button
                                    className="btn btn-dark d-flex align-items-center justify-content-between w-100 border border-secondary"
                                    onClick={() => toggleSection('password')}
                                >
                                    <span className="fw-semibold text-white">
                                        Cambiar contraseña
                                    </span>
                                    <i
                                        className={`bi ${
                                            sectionsOpen.password
                                                ? 'bi-chevron-up'
                                                : 'bi-chevron-down'
                                        } text-white`}
                                    />
                                </button>

                                <div
                                    style={{
                                        maxHeight: sectionsOpen.password
                                            ? '360px'
                                            : '0',
                                        overflow: 'hidden',
                                        opacity: sectionsOpen.password ? 1 : 0,
                                        transition:
                                            'max-height 260ms ease, opacity 220ms ease',
                                        marginTop: sectionsOpen.password
                                            ? '0.75rem'
                                            : '0',
                                    }}
                                >
                                    <div className="mb-2">
                                        <label className="form-label text-light">
                                            Contraseña actual
                                        </label>
                                        <input
                                            type="password"
                                            className="form-control text-white"
                                            style={{
                                                backgroundColor: '#1f1f1f',
                                                borderColor: '#3a3a3a',
                                            }}
                                            value={
                                                passwordForm.current_password
                                            }
                                            onChange={(e) =>
                                                setPasswordForm((p) => ({
                                                    ...p,
                                                    current_password:
                                                        e.target.value,
                                                }))
                                            }
                                        />
                                    </div>

                                    <div className="mb-2">
                                        <label className="form-label text-light">
                                            Nueva contraseña
                                        </label>
                                        <input
                                            type="password"
                                            className="form-control text-white"
                                            style={{
                                                backgroundColor: '#1f1f1f',
                                                borderColor: '#3a3a3a',
                                            }}
                                            value={passwordForm.password}
                                            onChange={(e) =>
                                                setPasswordForm((p) => ({
                                                    ...p,
                                                    password: e.target.value,
                                                }))
                                            }
                                        />
                                    </div>

                                    <div className="mb-3">
                                        <label className="form-label text-light">
                                            Confirmar nueva contraseña
                                        </label>
                                        <input
                                            type="password"
                                            className="form-control text-white"
                                            style={{
                                                backgroundColor: '#1f1f1f',
                                                borderColor: '#3a3a3a',
                                            }}
                                            value={
                                                passwordForm.password_confirmation
                                            }
                                            onChange={(e) =>
                                                setPasswordForm((p) => ({
                                                    ...p,
                                                    password_confirmation:
                                                        e.target.value,
                                                }))
                                            }
                                        />
                                    </div>

                                    <button
                                        className="btn btn-outline-light w-100"
                                        onClick={savePassword}
                                        disabled={savingPassword}
                                    >
                                        {savingPassword
                                            ? 'Actualizando...'
                                            : 'Actualizar contraseña'}
                                    </button>
                                </div>
                            </div>
                        </div>

                        <div className="d-grid mb-5 gap-2">
                            <a
                                href="/calendario"
                                className="btn btn-outline-light"
                            >
                                Ir a Calendario
                            </a>
                            <button className="btn btn-danger" onClick={logout}>
                                Cerrar sesión
                            </button>
                        </div>
                    </>
                )}
            </div>

            <BottomNav active="perfil" />
        </div>
    );
}
