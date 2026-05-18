# Bloc 9 - Auditoria: estabilitzacio de fluxos, historial i calendari

## Objectiu

Resoldre incidencies detectades a l'auditoria docent en fluxos d'usuari, consistencia de dades i visualitzacio d'historic.

## Problemes abordats

1. Error en iniciar entreno des de `/rutina/{id}` com a convidat (`Unexpected token '<'`).
2. Persistencia incompleta de canvis en taula de series de `/entreno/{id}` en marcar checks.
3. Falta d'accio per afegir exercicis directament des de `/rutina/{id}`.
4. Absencia de vista detallada d'entreno des de `/calendario`.
5. Duracions incorrectes en alguns casos de calendari per tractament de `duracion` nul.

## Solucions aplicades

### A1 - Duracio de calendari

- `CalendarioController::safeDurationSeconds` ara:
    - usa `duracion` guardada quan existeix,
    - si no existeix, calcula per diferència `fecha_fin - fecha_inicio`.

### A2 - Guest des de rutina

- A `/rutina/{id}`, si no hi ha autenticacio, el boto `Empezar entreno` redirigeix a `/entreno-demo`.

### A3 - Taula d'entreno robusta

- Es preserven valors locals no guardats en altres files mentre es marca una serie com a completada.
- Es redueixen recarregues globals (`loadEntreno`) per evitar perdre estat local pendent.

### B6 - Afegir exercici a rutina

- Nou endpoint granular: `POST /api/rutinas/{rutina}/ejercicios/add`.
- Nova accio a `/rutina/{id}` amb modal de seleccio per afegir exercicis sense perdre canvis pendents.

### C7/C8/C9 - Historic i detall d'entreno

- Nova vista i endpoint de resum d'entreno completat:
    - `GET /entreno/{id}/resumen`
    - `GET /api/entrenos/{id}/resumen`
- Des de `/calendario`, cada entreno del dia enllaça a aquesta vista.
- La vista llegeix snapshots d'entreno (`entrenos`, `entreno_ejercicio`, `series_entreno`) i no depen de canvis posteriors de rutina.

## Fitxers clau

- `app/Http/Controllers/CalendarioController.php`
- `app/Http/Controllers/EntrenoController.php`
- `app/Http/Controllers/RutinaEjercicioController.php`
- `resources/js/components/componentsLifter/EntrenoApp.jsx`
- `resources/js/components/componentsLifter/VerRutinaApp.jsx`
- `resources/js/components/componentsLifter/CalendarioApp.jsx`
- `resources/js/components/componentsLifter/EntrenoResumenApp.jsx`
- `resources/views/entreno-resumen.blade.php`
- `resources/js/entreno-resumen.jsx`
- `routes/web.php`

## Tests afegits

- `tests/Feature/Api/CalendarioDuracionTest.php`
- `tests/Feature/Api/EntrenoResumenTest.php`
- `tests/Feature/Api/EntrenoResumenHistorialTest.php`
- `tests/Feature/Api/RutinaEjercicioAddTest.php`
