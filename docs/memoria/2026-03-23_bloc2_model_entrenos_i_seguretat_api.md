# Bloc 2 - Model definitiu d'entrenos i reforc de seguretat API

## Objectiu

Consolidar el model definitiu de sessions d'entrenament (`entrenos`, `entreno_ejercicio`, `series_entreno`), eliminar dependecies de l'esquema legacy i reforcar la seguretat/consistencia dels endpoints.

## RF afectats

- RF-04: creacio i gestio de rutines.
- RF-05: execucio d'entrenos.
- RF-06: base de dades coherent per futures metriques.

## Decisions tecniques

- Esquema legacy desactivat: `entrenamientos` i `series_realizadas` es retiren de l'esquema actiu.
- Integritat funcional: indexos de suport per ordre i consultes de joins a taules pivot.
- Autoria estricta: qualsevol accio sobre rutines i entrenos valida `user_id`.
- Operacions critiques en transaccions (creacio entreno i reemplaç d'exercicis d'una rutina).

## Canvis principals

- Nova migracio de neteja i indexos:
    - `database/migrations/2026_03_23_180500_cleanup_legacy_training_schema.php`
- Reforc de controladors API:
    - `app/Http/Controllers/EntrenoController.php`
    - `app/Http/Controllers/RutinaController.php`
    - `app/Http/Controllers/RutinaEjercicioController.php`
    - `app/Http/Controllers/EjercicioController.php`
- Nous endpoints de manteniment:
    - `PUT /api/rutinas/{id}`
    - `DELETE /api/rutinas/{id}`
    - `DELETE /api/entrenos/{id}`
    - definits a `routes/web.php`
- Neteja i consistencia de models Eloquent:
    - `app/Models/Entreno.php`
    - `app/Models/EntrenoEjercicio.php`
    - `app/Models/SeriesEntreno.php`
    - `app/Models/Rutina.php`
    - `app/Models/RutinaEjercicio.php`
    - `app/Models/Ejercicio.php`
    - `app/Models/Musculo.php`
    - `app/Models/Equipamiento.php`
- Robustesa de frontend (errors i navegacio):
    - `resources/js/components/componentsLifter/VerRutinaApp.jsx`
    - `resources/js/components/componentsLifter/EntrenoApp.jsx`
    - `resources/js/components/componentsLifter/EntrenoAgregarEjercicioApp.jsx`
    - `resources/js/components/componentsLifter/ExplorarRutinasApp.jsx`

## Validacio

- `php artisan migrate`: OK.
- `php artisan route:list`: OK (nous endpoints presents).
- `php artisan test`: OK (41 passed).
- `npm run build`: OK.

## Riscos/Pendents

- Encara hi ha arquitectura mixta Inertia + pantalles Blade+React de LIFTER.
- El component `DetalleEjercicioApp` continua amb part de dades placeholders (Bloc 4/6).
- Falten tests feature especifics del flux complet de rutines/entrenos LIFTER.
