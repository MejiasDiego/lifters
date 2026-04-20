# Bloc 5 - Fase 2: Metriques reals a detall d'exercici

## Objectiu

Eliminar placeholders del backend de detall d'exercici i servir metriques reals per usuari autenticat, preparant la base per visualitzacio completa a `/detalle-ejercicio/{id}`.

## Canvis implementats

- Refactor complet de `EjercicioController@show` per retornar dades reals agregades des de:
    - `entrenos` (nomes `completado`, de l'usuari autenticat),
    - `entreno_ejercicio`,
    - `series_entreno`.

## Camps principals retornats (compatibles amb el frontend existent)

- `historial`: arrays reals per `peso`, `volumen`, `series`, `reps`.
- `historial_labels`: etiquetes de data per punts del grafic.
- `record_dates`: data del record per cada metrica.
- `record`:
    - `mayor_peso`
    - `mejor_1rm` (estimacio Epley)
    - `mejor_volumen_serie`
    - `mejor_volumen_total`
- `series_record`: millor pes per rang de reps.
- `historial_detalle`: detall de series de l'ultima sessio de l'exercici.
- `ultima_fecha`: ultima data de sessio per l'exercici.

## Fitxer modificat

- `app/Http/Controllers/EjercicioController.php`

## Regles de seguretat

- Filtre estricte per `user_id` autenticat a totes les agregacions.
- No es consulten ni exposen dades d'altres usuaris.

## Validacio tecnica

- `php artisan test --filter=AuthenticationTest`: OK.
- `php artisan test --filter=DashboardTest`: OK.
- `npm run build`: OK.

## Notes

- El frontend de `DetalleEjercicioApp` ja pot consumir dades reals amb la mateixa estructura de camps que esperava.
- Quan no hi ha historial, la resposta manté estructura consistent amb valors buits/zero per evitar errors de render.
