# Bloc 4 - Fase A/B/C: Rutina editable i registre real de series

## Objectiu

Completar el flux funcional mobile-first de rutines i entrenos:

- editar/eliminar rutina,
- configurar exercicis de rutina (ordre, series, reps, descans),
- registrar series reals durant l'entreno,
- veure volum i series totals recalculats en temps real.

## Fase A - Rutina completa

- `VerRutinaApp` permet:
    - editar nom/descripcio,
    - eliminar rutina,
    - reordenar exercicis,
    - editar series/repeticions/descans per exercici,
    - guardar configuracio sencera de rutina.
- `RutinaEjercicioController` accepta dos formats:
    - antic (`ejercicios: [1,2,3]`) per compatibilitat,
    - nou complet (`ejercicios: [{ ejercicio_id, series, repeticiones, ...}]`).

## Fase B - Registre de series en entreno

- `EntrenoApp` afegeix formulari per exercici:
    - camp pes,
    - camp repeticions,
    - boto "Guardar serie".
- Despres de guardar, recarrega l'entreno i mostra la nova serie al moment.

## Fase C - Coherencia de metriques i validacio

- `EntrenoController@show` recalcula:
    - `volumen_total` a partir de series guardades,
    - `series_totales` a partir de comptatge real.
- Proves tecniques executades:
    - `php artisan test --filter=AuthenticationTest` OK
    - `php artisan test --filter=RegistrationTest` OK
    - `php artisan test --filter=DashboardTest` OK
    - `npm run build` OK

## Fitxers modificats

- `resources/js/components/componentsLifter/VerRutinaApp.jsx`
- `resources/js/components/componentsLifter/EntrenoApp.jsx`
- `app/Http/Controllers/RutinaEjercicioController.php`
- `app/Http/Controllers/EntrenoController.php`

## Notes

- L'UI es manté en estil Bootstrap mobile-first.
- Es conserva compatibilitat amb crides antigues del frontend on nomes s'enviaven IDs.
