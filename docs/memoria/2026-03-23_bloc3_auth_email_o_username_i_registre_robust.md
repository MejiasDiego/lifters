# Bloc 3 - Auth amb email o username i registre robust

## Objectiu

Completar RF-02 deixant autenticacio consistent amb:

- login per email o nom d'usuari,
- registre amb nom d'usuari obligatori i validat,
- mantenint login Google operatiu.

## Decisions tecniques

- El camp de login continua sent `email` al formulari de Fortify, pero semanticament accepta email o username.
- La cerca d'usuari en login es case-insensitive per email/username.
- `username` passa a ser obligatori al registre local per coherencia funcional i de UX.
- Els `username` de Google es generen en minuscules i amb caracters permesos.

## Canvis principals

- Backend auth:
    - `app/Providers/FortifyServiceProvider.php`
        - login case-insensitive per email/username,
        - sanejament d'entrada,
        - `Fortify::username('email')` explicit.
    - `app/Actions/Fortify/CreateNewUser.php`
        - `username` obligatori,
        - validacio de format (`^[A-Za-z0-9._-]+$`), min i max,
        - normalitzacio a minuscules.
    - `app/Http/Controllers/Auth/GoogleController.php`
        - normalitzacio de username generat.
- Frontend auth (catalanitzat i UX):
    - `resources/js/pages/auth/login.tsx`
    - `resources/js/pages/auth/register.tsx`
    - textos i placeholders adaptats,
    - ajuda visual de regles de username al registre.
- Tests:
    - `tests/Feature/Auth/AuthenticationTest.php`
        - nou test de login per username.
    - `tests/Feature/Auth/RegistrationTest.php`
        - username obligatori,
        - validacio de caracters permesos.

## Validacio

- `php artisan test --filter=AuthenticationTest`: OK.
- `php artisan test --filter=RegistrationTest`: OK.
- `php artisan test`: OK (44 passed).
- `npm run build`: OK.

## Notes

- La redireccio de tests d'auth base segueix anant a `dashboard` per comportament de Fortify en entorn test.
- Funcionalment, al flux real web LIFTER es manté redireccio d'usuari cap a entrenament.
