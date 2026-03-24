# Bloc 3 - Fix redireccio Inertia login cap a vista Blade

## Problema detectat a QA

Despres de login/registre amb formulari Inertia, la URL es quedava a `/login` i la vista d`/entrenamiento` apareixia incrustada sota la pantalla de login.

## Causa arrel

`/login` es renderitza amb Inertia i la destinacio (`/entrenamiento`) es una vista Blade. Cal forcar un redirect de navegador complet (hard redirect) en respostes d'autenticacio Inertia.

## Solucio aplicada

- Respostes custom de Fortify:
    - `app/Http/Responses/LoginResponse.php`
    - `app/Http/Responses/RegisterResponse.php`
- Comportament:
    - Si la peticio porta capcalera `X-Inertia`, retorna `Inertia::location('/entrenamiento')`.
    - En peticio no-Inertia, redirigeix a `/entrenamiento`.
- Registrat al contenidor en `app/Providers/FortifyServiceProvider.php`:
    - bind de `Laravel\Fortify\Contracts\LoginResponse`
    - bind de `Laravel\Fortify\Contracts\RegisterResponse`

## Validacio tecnica

- `php artisan optimize:clear`: OK.
- `php artisan test --filter=AuthenticationTest`: OK.
- `php artisan test --filter=RegistrationTest`: OK.
- `npm run build`: OK.

## Resultat esperat

Login i registre ja no han de deixar la URL a `/login`; han d'obrir correctament `/entrenamiento` a pantalla completa.
