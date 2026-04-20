# Bloc 1 - Integracio OAuth Google i estabilitzacio base

## Objectiu

Integrar els canvis de `origin/suli_branch` sobre `integracion`, activar autenticacio amb Google OAuth i estabilitzar errors critics de backend/frontend per deixar una base funcional i validable.

## RF afectats

- RF-01: seleccio i persistencia d'unitats.
- RF-02: autenticacio (registre/login) i OAuth Google.
- RF-04/RF-05: coherencia de flux API de rutines i entrenos.

## Decisions tecniques

- Login amb email o username mitjancant `Fortify::authenticateUsing(...)`.
- Registre local amb `username` opcional: si no arriba, es genera automaticament des de l'email.
- OAuth Google via Socialite amb creacio d'usuari si no existeix per email.
- Unificacio d'endpoints de domini dins `routes/web.php` sota `auth` + prefix `/api` per coherencia amb frontend Blade+React existent.
- Persistencia d'unitats a `users` (i suport de sessio per al pas pre-login).

## Canvis principals

- Integracio de branca: merge de `origin/suli_branch` a `integracion`.
- Autenticacio:
    - `app/Providers/FortifyServiceProvider.php`
    - `app/Actions/Fortify/CreateNewUser.php`
    - `app/Http/Controllers/auth/GoogleController.php`
    - `config/services.php`
    - `composer.json`, `composer.lock` (afegit `laravel/socialite`)
    - `resources/js/pages/auth/login.tsx`
    - `resources/js/pages/auth/register.tsx`
- Correccions de domini i seguretat:
    - `routes/web.php`
    - `routes/api.php` (neteja)
    - `app/Http/Controllers/RutinaController.php`
    - `app/Http/Controllers/RutinaEjercicioController.php`
    - `app/Http/Controllers/EntrenoController.php`
    - `app/Http/Controllers/SerieEntrenoController.php`
- Unitats i usuaris:
    - `app/Models/User.php`
    - `database/migrations/0001_01_01_000000_create_users_table.php`
    - `database/migrations/2026_03_09_183857_add_unidades_to_users_table.php`
    - `database/factories/UserFactory.php`
- Frontend LIFTER (fetch relatiu + CSRF):
    - `resources/js/components/componentsLifter/SeleccionarUnidadesApp.jsx`
    - `resources/js/components/componentsLifter/CrearRutinaApp.jsx`
    - `resources/js/components/componentsLifter/AgregarEjercicioApp.jsx`
    - `resources/js/components/componentsLifter/VerRutinaApp.jsx`
    - `resources/js/components/componentsLifter/EntrenoApp.jsx`
    - `resources/js/components/componentsLifter/EntrenoAgregarEjercicioApp.jsx`
    - Vistes Blade amb meta CSRF en pantalles amb POST.

## Correccions critiques resoltes

- Error d'implementacio de registre (CreateNewUser) corregit i robust.
- Inconsistencia `SerieEntreno`/`SeriesEntreno` corregida al controlador de series.
- Ruta de vista `detalleEjercicio` corregida a `detalle-ejercicio`.
- Endpoint inexistent d'unitats substituit per flux real `/guardar-unidades`.
- S'elimina fitxer erroni `app/Http/Karnel.php`.

## Validacio

- `npm run build`: OK.
- `php artisan route:list`: OK.
- `php artisan test`: OK (41 passed).

## Riscos/Pendents per Bloc 2

- Hi ha un `stash` local previ al merge (`pre-merge-integracion-local-changes`) pendent de revisar/aplicar selectivament.
- El model antic d'entrenaments continua present a migracions antigues; caldria tancar l'estrategia de neteja al Bloc 2.
- Encara hi ha arquitectura mixta Inertia + Blade+React; la migracio completa queda per blocs posteriors.
