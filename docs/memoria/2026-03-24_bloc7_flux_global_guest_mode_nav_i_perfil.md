# Bloc 7 - Flux global, guest mode, nav reutilitzable i perfil

## Objectiu

Millorar el flux principal de l'aplicacio amb:

- home de `entrenamiento` funcional,
- guest mode amb entreno de prova no persistent,
- navegacio inferior reutilitzable,
- perfil d'usuari amb unitats i avatar,
- unificacio de lectura de preferencies d'unitats a la UI.

## Canvis principals

### 1) Flux global de rutes

- `routes/web.php`
    - `/` ara redirigeix sempre a `/entrenamiento`.
    - `/entrenamiento`, `/explorar-rutinas` i `/detalle-ejercicio/{id}` accessibles en guest.
    - `/calendario`, `/perfil` i fluxos de creacio/entreno real continuen sota `auth`.
    - nou `/entreno-demo` per mode prova.
    - API de perfil sota `auth`:
        - `GET /api/profile`
        - `PATCH /api/profile`
        - `POST /api/profile/avatar`
        - `DELETE /api/profile/avatar`

### 2) Home `entrenamiento` funcional

- `resources/js/components/componentsLifter/EntrenamientoApp.jsx`
    - boto `+ Empezar Entrenamiento` funcional:
        - auth: crea entreno real (`/api/entrenos`) i navega a `/entreno/{id}`.
        - guest: envia a `/entreno-demo`.
    - `Nueva Rutina` ara enllaca a `/crear-rutina`.
    - resum mensual visible per usuaris autenticats.

### 3) Guest mode d'entreno demo

- nous fitxers:
    - `resources/js/components/componentsLifter/EntrenoDemoApp.jsx`
    - `resources/js/entreno-demo.jsx`
    - `resources/views/entreno-demo.blade.php`
- emmagatzema series/volum/duracio a `sessionStorage` (no BD).

### 4) Nav inferior reutilitzable

- nou component:
    - `resources/js/components/componentsLifter/shared/BottomNav.jsx`
- integrat a:
    - `EntrenamientoApp`
    - `CalendarioApp`
    - `ExplorarRutinasApp`
    - `EntrenoApp`
- comportament guest/auth:
    - guest: `Perfil` passa a `Iniciar sesion`.

### 5) Perfil d'usuari

- nova API:
    - `app/Http/Controllers/ProfileApiController.php`
- nova pantalla:
    - `resources/js/components/componentsLifter/PerfilApp.jsx`
    - `resources/js/perfil.jsx`
    - `resources/views/perfil.blade.php`
- funcionalitats:
    - editar `name`, `username`, `email`, unitats.
    - pujar/eliminar foto de perfil.
    - acces a calendari i tancar sessio.

### 6) Avatar a model de dades

- nova migracio:
    - `database/migrations/2026_03_24_210100_add_avatar_path_to_users_table.php`
- `app/Models/User.php`: afegit `avatar_path` a `fillable`.

### 7) Unificacio de preferencies d'unitats al frontend

- nou helper:
    - `resources/js/components/componentsLifter/shared/units.js`
- usat a:
    - `EntrenoApp`
    - `CalendarioApp`
    - `DetalleEjercicioApp` (records de serie)
    - `EntrenamientoApp` (resum mensual)

### 8) Bridge de context auth/unitats a vistes Blade

- injectat `window.__LIFTER_AUTH` i `window.__LIFTER_UNITS` a vistes clau:
    - `entrenamiento.blade.php`
    - `calendario.blade.php`
    - `explorar-rutinas.blade.php`
    - `ver-rutina.blade.php`
    - `entreno.blade.php`
    - `entreno-agregar-ejercicio.blade.php`
    - `detalle-ejercicio.blade.php`
    - `seleccionarUnidades.blade.php`
    - `perfil.blade.php`
    - `entreno-demo.blade.php`

### 9) Persistencia unitats en login/registre

- `app/Http/Responses/LoginResponse.php`
- `app/Http/Responses/RegisterResponse.php`
- al completar auth, sincronitza unitats de sessio cap a usuari.

## Validacio tecnica

- `php artisan migrate`: OK
- `php artisan test --filter=AuthenticationTest`: OK
- `php artisan test --filter=DashboardTest`: OK
- `php artisan test --filter=EjercicioMetricasTest`: OK
- `npm run build`: OK

## Notes

- S'ha mantingut `detalle-ejercicio` sense nav inferior per focus, tal com s'ha acordat.
- El guest mode prova entreno sense persistencia a BD i amb CTA implícita a login en finalitzar.
