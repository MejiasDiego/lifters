# Bloc 9.1 - Ajustos auditoria: navegacio, rutina i calendari

## Objectiu

Aplicar ajustos finals detectats en prova funcional per millorar coherencia de navegacio, flux d'afegir exercicis a rutina i consistencia de duracions en historial.

## Ajustos implementats

### 0) Modernització del flux clàssic /agregar-ejercicio?nombre=...

- `CrearRutinaApp` deixa d'intentar guardar rutina des de capçalera (s'elimina botó `Guardar`).
- El botó `+ Agregar Ejercicio` manté flux cap a `/agregar-ejercicio?nombre=...` amb fallback de nom (`Rutina sin nombre`).
- `AgregarEjercicioApp` es refactoritza completament amb UX mobile-first:
    - barra de cerca amb fons `#212529` i placeholder clar,
    - dos filtres en la mateixa fila (equipament i múscul),
    - modals Bootstrap de selecció amb grid de 2 columnes i scroll.
- El botó `Cancelar` en aquest flux ara torna a `/crear-rutina`.

### 1) BottomNav coherent en vistes noves

- S'afegeix exposicio de `window.__LIFTER_AUTH` en vistes on faltava:
    - `crearrutina.blade.php`
    - `entreno-resumen.blade.php`
- Aixi, en usuari autenticat, el tab inferior mostra `Perfil` en lloc de `Iniciar sesion`.

### 2) Afegir exercicis a rutina amb pantalla dedicada

- Es defineix ruta mobile-first:
    - `/rutina/{id}/agregar-ejercicio`
- Nova pantalla React específica per rutina:
    - `RutinaAgregarEjercicioApp`
- Inclou:
    - cerca per nom,
    - filtre Bootstrap per equipament,
    - filtre Bootstrap per muscul,
    - llista de resultats neta per mobil.
- L'accio d'afegir usa endpoint granular:
    - `POST /api/rutinas/{rutina}/ejercicios/add`

### 3) Duracions consistents en calendari i resum

- `CalendarioController` reforca càlcul de duracio:
    - usa `duracion` si es valida,
    - fa fallback amb `fecha_inicio`/`fecha_fin` quan cal.
- `EntrenoController@resumen` ara retorna `duracion_seg` amb fallback equivalent.
- `EntrenoResumenApp` consumeix `duracion_seg`.

### 4) Modal de finalitzacio entreno

- Es retira redireccio automàtica despres de `Terminar`/`Descartar`.
- L'usuari torna a `/entrenamiento` només quan accepta la finestra modal.

### 5) Dades demo recents per validar calendari

- Nou seeder: `RecentDemoEntrenosSeeder`.
- Genera entrenos completats en darrers dies/setmanes amb:
    - duracio,
    - volum,
    - series,
    - exercicis i series coherents.

## Fitxers destacats

- `routes/web.php`
- `app/Http/Controllers/CalendarioController.php`
- `app/Http/Controllers/EntrenoController.php`
- `app/Http/Controllers/RutinaEjercicioController.php`
- `resources/js/components/componentsLifter/VerRutinaApp.jsx`
- `resources/js/components/componentsLifter/RutinaAgregarEjercicioApp.jsx`
- `resources/js/components/componentsLifter/EntrenoAgregarEjercicioApp.jsx`
- `resources/js/components/componentsLifter/EntrenoResumenApp.jsx`
- `resources/views/crearrutina.blade.php`
- `resources/views/entreno-resumen.blade.php`
- `resources/views/rutina-agregar-ejercicio.blade.php`
- `database/seeders/RecentDemoEntrenosSeeder.php`
- `database/seeders/DatabaseSeeder.php`

## Nota de prova en mòbil (LAN)

- Connexio recomanada: mateixa Wi-Fi `INFO0` en PC i mòbil.
- Comandes a VS Code:
    - `php artisan serve --host=0.0.0.0 --port=8000`
    - `npm run build`
- URL de prova des del mòbil:
    - `http://10.0.100.10:8000`
