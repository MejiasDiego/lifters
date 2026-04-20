# Bloc 3 - Ajust final: login en castella i redireccions a entrenamiento

## Objectiu

Aplicar tres ajustos finals demanats abans del QA de tancament de Bloc 3:

- mantenir la pantalla `/login` en castella,
- afegir enllac visible a `/register` des de `/login`,
- redirigir sempre cap a `/entrenamiento` en iniciar sessio.

## Canvis aplicats

- UI login en castella + CTA a registre:
    - `resources/js/pages/auth/login.tsx`
    - Textos, placeholders i labels en castella.
    - Nou enllac: `No tienes cuenta? Registrate` cap a `/register`.

- Redireccio post-auth a `/entrenamiento`:
    - `config/fortify.php`
        - `home` canviat a `/entrenamiento`.
    - `routes/web.php`
        - ruta `dashboard` redirigeix a `/entrenamiento`.
    - neteja de cache Laravel executada (`optimize:clear`, `config:clear`, `route:clear`, `view:clear`).

- Tests actualitzats a la nova redireccio funcional:
    - `tests/Feature/Auth/AuthenticationTest.php`
    - `tests/Feature/Auth/RegistrationTest.php`
    - `tests/Feature/Auth/EmailVerificationTest.php`
    - `tests/Feature/Auth/VerificationNotificationTest.php`
    - `tests/Feature/DashboardTest.php`

## Validacio tecnica

- `php artisan test --filter=AuthenticationTest`: OK.
- `php artisan test --filter=RegistrationTest`: OK.
- `php artisan test --filter=EmailVerificationTest`: OK.
- `php artisan test --filter=VerificationNotificationTest`: OK.
- `php artisan test --filter=DashboardTest`: OK.
- `npm run build`: OK.

## Resultat

Es compleixen els tres requisits funcionals: login en castella, acces visible a registre i redireccio a `entrenamiento` en autenticacio.
