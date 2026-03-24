# Bloc 5 - Fase 1: Calendari amb dades reals per usuari

## Objectiu

Implementar el calendari consumint dades reals de l'usuari autenticat, amb resum mensual i detall de cada dia.

## Contracte API implementat

- `GET /api/calendario/resumen?year=YYYY&month=MM`
    - retorna `summary` mensual i `days[]` amb:
        - `date`,
        - `has_training`,
        - `entrenos`,
        - `duracion_seg`,
        - `volumen`,
        - `series`.
- `GET /api/calendario/dia/{YYYY-MM-DD}`
    - retorna `totals` del dia i llista `entrenos[]` amb resum de cada sessio.

## Fitxers modificats

- `app/Http/Controllers/CalendarioController.php` (nou)
- `routes/web.php` (rutes API de calendari sota middleware `auth`)
- `resources/js/components/componentsLifter/CalendarioApp.jsx` (reescrit amb consum API)

## Comportament UI

- Navegacio de mesos (anterior/seguent).
- Marcat visual de dies amb entreno.
- Clic a un dia per veure detall i totals.
- Panell de resum mensual: entrenos, dies actius, duracio, volum.

## Notes de seguretat i dades

- Filtrat estricte per usuari autenticat (`user_id`).
- Es consideren entrenos `completado` per al calendari.
- Validacio de `year` i `month`; validacio de format de data a detall dia.

## Validacio tecnica

- `php artisan route:list`: OK (nous endpoints visibles).
- `php artisan test --filter=AuthenticationTest`: OK.
- `php artisan test --filter=DashboardTest`: OK.
- `npm run build`: OK.

## Proper pas previst

Bloc 5 Fase 2: metriques reals per exercici i integracio progressiva a `/detalle-ejercicio/{id}` del mateix usuari.
