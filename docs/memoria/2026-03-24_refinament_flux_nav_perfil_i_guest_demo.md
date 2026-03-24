# Refinament de flux: nav, guest demo, perfil i unitats

## Objectiu

Aplicar ajustos de UX i funcionalitat detectats al test manual:

- millorar flux de creacio rutines,
- eliminar elements inutils de `entrenamiento`,
- suportar exploracio guest de rutines,
- millorar contrast i UX de perfil,
- simplificar nav inferior,
- corregir visuals d'avatar,
- evitar que el nav tapi contingut.

## Canvis implementats

### 1) Crear rutina: boto Cancelar funcional

- `resources/js/components/componentsLifter/CrearRutinaApp.jsx`
    - `Cancelar` ara torna a `/entrenamiento`.

### 2) Entrenamiento: eliminat recuadre resum inactiu

- `resources/js/components/componentsLifter/EntrenamientoApp.jsx`
    - eliminat recuadre de resum mensual que no aportava accio directa.

### 3) Explorar rutines en guest + textos en castella

- `app/Http/Controllers/RutinaController.php`
    - `index` i `show` donen dades demo quan no hi ha usuari autenticat.
- `routes/web.php`
    - rutes publiques per `GET /api/rutinas` i `GET /api/rutinas/{id}`.
- `resources/js/components/componentsLifter/ExplorarRutinasApp.jsx`
    - missatges d'error en castella,
    - boto `Volver` a `/entrenamiento`.

### 4) Nav inferior simplificat + espai segur

- `resources/js/components/componentsLifter/shared/BottomNav.jsx`
    - eliminat boto `Calendario` (queden `Entrenamiento` + `Perfil/Iniciar sesion`).
    - afegit espaiador i suport safe-area per evitar contingut tapat.
- integrat a vistes principals on faltava.

### 5) Perfil: UX i contrast millorats + botó unitats

- `resources/js/components/componentsLifter/PerfilApp.jsx`
    - targetes i camps amb contrast alt en tema fosc.
    - eliminats selectors inline d'unitats.
    - afegit boto `Cambiar unidades` cap a `/seleccionarUnidades?from=perfil`.
    - en tornar amb `?units=updated`, mostra confirmacio d'exit.

### 6) Seleccio unitats: retorn al perfil i notificacio

- `resources/js/components/componentsLifter/SeleccionarUnidadesApp.jsx`
    - si ve de perfil i usuari autenticat, torna a `/perfil?units=updated`.

### 7) Avatar: correccio de ruta d'imatge

- `app/Http/Controllers/ProfileApiController.php`
    - avatars guardats a `public/avatars`.
    - URL retornada en format `/avatars/...`.
    - eliminacio de fitxer anterior en substitucio.

### 8) Coherencia unitats a UI (pes)

- helper compartit: `resources/js/components/componentsLifter/shared/units.js`
- aplicat a pantalles clau (`EntrenoApp`, `CalendarioApp`, `DetalleEjercicioApp`, `EntrenamientoApp`).

## Validacio tecnica

- `php artisan test --filter=AuthenticationTest`: OK
- `php artisan test --filter=DashboardTest`: OK
- `php artisan test --filter=EjercicioMetricasTest`: OK
- `npm run build`: OK

## Notes

- `detalle-ejercicio` continua sense nav inferior per mantenir focus, segons criteri acordat.
