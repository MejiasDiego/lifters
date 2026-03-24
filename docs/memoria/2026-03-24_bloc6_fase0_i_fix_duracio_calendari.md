# Bloc 6 - Fase 0: dades demo de marc + fix de duracio a calendari

## Objectiu

Preparar dades realistes per validar calendari/grafics i corregir duracions negatives detectades a QA.

## Canvis implementats

### 1) Dades demo de marc (dies < 24)

- Nou seeder: `database/seeders/MarzoDemoEntrenosSeeder.php`
    - crea entrenos `completado` per `test@example.com` en dies del mes de marc anteriors al 24,
    - genera `entreno_ejercicio` i `series_entreno` amb variacio de pes/reps,
    - calcula i guarda `duracion`, `volumen_total`, `series_totales` coherents.
- Integrat a `database/seeders/DatabaseSeeder.php`.
- Execucio manual feta:
    - `php artisan db:seed --class=MarzoDemoEntrenosSeeder`

### 2) Fix de duracio negativa

- `app/Http/Controllers/EntrenoController.php`
    - en finalitzar entreno: `duracion` passa a calcular-se amb clamp a zero:
        - `max(0, diffInSeconds(..., false))`
- `app/Http/Controllers/CalendarioController.php`
    - nova funcio `safeDurationSeconds()`:
        - usa `duracion` si es valida,
        - si es negativa i hi ha `fecha_inicio/fecha_fin`, recalcula,
        - mai retorna negatiu.
    - aplicada a resum mensual, detall de dia i cada entreno del detall.

### 3) Format de temps adaptable a UI

- `resources/js/components/componentsLifter/CalendarioApp.jsx`
    - `formatDuration` ara mostra:
        - `Xd Yh Zm` si supera 24h,
        - `Yh Zm` si supera 1h,
        - `Zm Xs` si supera 1m,
        - `Xs` si es curt.

## Validacio tecnica

- `php artisan test --filter=AuthenticationTest`: OK
- `php artisan test --filter=DashboardTest`: OK
- `npm run build`: OK

## Comprovacio de dades demo

- entrenos completats de marc (dies <=23): 10
- suma duracio (segons): 34200

## Notes

- Aquestes dades ajuden a validar visualment `/calendario` i les metriques de `/detalle-ejercicio/{id}`.
