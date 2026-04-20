export default function BottomNav({ active = 'entrenamiento' }) {
    const isAuthenticated = Boolean(window.__LIFTER_AUTH);

    const items = [
        {
            key: 'entrenamiento',
            href: '/entrenamiento',
            icon: 'bi-heart-pulse',
            label: 'Entrenamiento',
        },
        {
            key: 'perfil',
            href: isAuthenticated ? '/perfil' : '/login',
            icon: 'bi-person',
            label: isAuthenticated ? 'Perfil' : 'Iniciar sesion',
        },
    ];

    return (
        <>
            <div style={{ height: '74px' }} />

            <nav
                className="navbar fixed-bottom border-top bg-black"
                style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}
            >
                <div className="d-flex justify-content-around container">
                    {items.map((item) => {
                        const isActive = active === item.key;
                        const color = isActive ? '#0d6efd' : '#ffffff';

                        return (
                            <a
                                key={item.key}
                                href={item.href}
                                className="text-decoration-none text-center"
                                style={{ color }}
                            >
                                <i className={`bi ${item.icon} fs-4`} />
                                <br />
                                <small>{item.label}</small>
                            </a>
                        );
                    })}
                </div>
            </nav>
        </>
    );
}
