# Lifters - Explicacio tecnica del projecte

## 1) Resum general
Lifters es una aplicacio web per gestionar entrenaments, rutines i exercicis.
El projecte esta fet amb Laravel al backend i React al frontend, integrats mitjancant Inertia.

## 2) Stack tecnologica
**Backend**
- Laravel 12 (PHP ^8.2) com a framework principal.
- Eloquent ORM per a l'acces a dades.
- Laravel Fortify per autenticacio i fluxos d'usuari.
- Laravel Sanctum per autenticacio stateful amb cookies.
- Laravel Socialite per login amb Google.

**Frontend**
- React 19 amb Vite 7 com a bundler.
- Inertia.js com a capa d'enllaç entre Laravel i React.
- Tailwind CSS 4 per a l'estil.
- TypeScript disponible a la base de projecte.
- Components UI amb Radix UI i Headless UI.

**Testing i qualitat**
- Pest PHP per tests de feature i unit.
- ESLint + Prettier al frontend.

## 3) Arquitectura i disseny
El projecte segueix una arquitectura monolitica web:
- Laravel serveix vistes i endpoints API.
- Inertia renderitza pantalles React des del backend.
- Rutes web i API conviuen sota el mateix domini.

Les pantalles principals (entrenament, calendari, perfils, rutines) estan definides com a rutes web i carreguen vistes que activen la part React.

## 3.1) Diagrama d'arquitectura (alt nivell)
```text
 [Navegador]
     |
     | 1) HTTP/HTTPS
     v
 [Laravel (Routes + Controllers)]
     |
     | 2) Inertia: props JSON
     v
 [React (Vistes Inertia)]
     |
     | 3) Calls API JSON (fetch)
     v
 [Laravel API Controllers] ----> [Eloquent ORM] ----> [DB]
           |                                   \
           |                                    ---> [Cache/Queue/Storage]
           v
       [Resposta JSON]
```

## 4) Comunicacions
**Tipus de comunicacio**
- HTTP/HTTPS entre client i servidor.
- Rutes web per navegar entre pantalles.
- API interna en format JSON (prefix `api/`) per a dades de rutines, entrenos, exercicis i calendari.

**Inertia**
- Inertia actua com a pont: el servidor retorna props JSON i el client renderitza React sense recarregar tota la pagina.

## 5) Seguretat i autenticacio
**Autenticacio**
- Fortify gestiona registre, login, reset de contrasenya, verificacio de correu i 2FA.
- Login amb usuari o email (validacio custom a `app/Providers/FortifyServiceProvider.php`).
- OAuth amb Google mitjancant Socialite.

**Sessions i cookies**
- Guard `web` amb sessions (driver per defecte: `database`).
- Cookies HttpOnly i SameSite `lax` per reduir risc XSS/CSRF.

**CSRF i rate limiting**
- Middleware de CSRF actiu a peticions stateful.
- Rate limiting per login i 2FA (5 intents/minut).

## 5.1) Diagrama d'autenticacio (Fortify + Sanctum)
```text
 [Usuari]
    |
    | POST /login (email/username + password)
    v
 [Fortify]
    |
    | - valida credencials
    | - aplica rate limit
    v
 [Session Cookie + CSRF]
    |
    | Peticions autenticades
    v
 [Rutes web + /api/* stateful]
```

## 6) Dades i persistencia
**Base de dades**
- SQLite com a connexio per defecte, amb suport per MySQL/PostgreSQL/etc.
- Migracions gestionades amb Artisan.

**Cache**
- Store per defecte `database`.

**Cues (queues)**
- Driver `database` per defecte, amb taules `jobs` i `failed_jobs`.

**Fitxers i assets**
- Storage local amb disc `public` per fitxers accessibles per web.
- Enllac simbolic public via `storage:link`.

## 6.1) Model de dades (taules i relacions)
**Taules principals**
- `users`: usuaris i preferencies (unitats, avatar, 2FA, etc.).
- `rutinas`: capcalera de rutina (nom, descripcio, user_id).
- `rutina_ejercicio`: exercicis d'una rutina amb ordre i objectius per defecte.
- `entrenos`: entrenos d'usuari (estat, temps, volum i serie totals).
- `entreno_ejercicio`: exercicis d'un entreno i objectius del dia.
- `series_entreno`: series executades amb pes, repeticions i estat.
- `ejercicios`, `musculos`, `equipamiento`: cataleg d'exercicis i metadades.

**Relacions clau**
- Un `user` te moltes `rutinas` i molts `entrenos`.
- Una `rutina` te molts `rutina_ejercicio`.
- Un `entreno` te molts `entreno_ejercicio`.
- Cada `entreno_ejercicio` te moltes `series_entreno`.
- Un `ejercicio` pot aparèixer en rutines i entrenos; te musculo principal i equipament.

**Diagrama de dades (simplificat)**
```text
 users 1---N rutinas 1---N rutina_ejercicio N---1 ejercicios
 users 1---N entrenos 1---N entreno_ejercicio 1---N series_entreno
 ejercicios N---1 musculos
 ejercicios N---1 equipamiento
```

## 6.2) Com es guarden les rutines
**Creacio de rutina**
- La rutina es guarda a `rutinas` amb `user_id`, `nombre` i `descripcion`.
- Endpoint: `POST /api/rutinas`.

**Afegir exercicis a la rutina**
- Els exercicis es guarden a `rutina_ejercicio` amb un `orden`.
- Cada item pot tenir `series`, `repeticiones`, `peso`, `descanso` i `notas` per defecte.
- Endpoint: `POST /api/rutinas/{rutina}/ejercicios` (accepta llista simple o llista d'objectes).

**Reordenar exercicis**
- Es valida que l'ordre enviat sigui el mateix conjunt d'ids i es reassigna `orden`.
- Endpoint: `PATCH /api/rutinas/{rutina}/ejercicios/reorder`.

**Editar o eliminar exercici**
- Es poden actualitzar `series`, `repeticiones`, `descanso` per cada exercici.
- Quan s'elimina un exercici, es recalcula l'ordre dels restants.
- Endpoints: `PATCH /api/rutinas/{rutina}/ejercicios/{id}`, `DELETE /api/rutinas/{rutina}/ejercicios/{id}`.

## 6.3) Com es guarden els entrenos i les series
**Creacio d'entreno**
- Es crea un registre a `entrenos` amb `estado = en_progreso` i `fecha_inicio`.
- Pot venir de una rutina (`rutina_id`) o ser lliure (llista d'exercicis).
- Endpoint: `POST /api/entrenos`.

**Entreno des de rutina**
- Els exercicis de `rutina_ejercicio` es copien a `entreno_ejercicio`.
- Es fixen `objetivo_series`, `objetivo_repeticiones`, `objetivo_descanso_s` a partir de la rutina.

**Entreno lliure**
- Si es passa una llista d'exercicis, es creen a `entreno_ejercicio` amb objectius nuls.

**Afegir exercici durant l'entreno**
- Crea un `entreno_ejercicio` al final amb objectius nuls.
- Endpoint: `POST /api/entrenos/{id}/ejercicios`.

**Afegir una serie**
- Es crea una fila a `series_entreno` amb `orden` incremental i dades de pes/reps.
- Si `completada` es true, cal informar `peso` i `repeticiones`.
- Endpoint: `POST /api/entrenos/{id}/series`.

**Actualitzar o eliminar una serie**
- Validacions per evitar series completades sense dades.
- Si s'elimina una serie, es reordenen els `orden` restants.
- Endpoints: `PATCH /api/entrenos/{id}/series/{serieId}`, `DELETE /api/entrenos/{id}/series/{serieId}`.

**Finalitzar entreno**
- Es calcula `duracion`, `volumen_total` i `series_totales`.
- Es marca `estado = completado` i es tanca `fecha_fin`.
- Endpoint: `POST /api/entrenos/{id}/terminar`.

**Cancelar entreno**
- Es marca `estado = cancelado` i es guarda `fecha_fin`.
- Endpoint: `POST /api/entrenos/{id}/cancelar`.

## 6.4) Casuistiques concretes
**Rutina demo vs rutina d'usuari**
- Si l'usuari no esta autenticat, es mostren rutines demo (`user_id = 1`).

**Entreno actiu**
- Es consulta l'ultim entreno amb `estado = en_progreso` per mostrar una sessio en curs.

**Resum d'entreno**
- El resum retorna exercicis, musculo principal i series ordenades.
- La duracio es calcula de `duracion` o de la diferencia entre `fecha_inicio` i `fecha_fin`.

**Calendari d'activitat**
- Es calcula per mes, agrupant entrenos completats per dia.
- Es calcula volum, series i duracio totals.

## 7) Dev, build i desplegament
**Comandes habituals**
```bash
composer install
cp .env.example .env
php artisan key:generate
php artisan migrate
npm install
npm run dev
```

**Build per produccio**
```bash
npm run build
```

**Mode SSR (opcional)**
```bash
npm run build:ssr
composer run dev:ssr
```

## 7.1) Diagrama de build (Vite + Laravel)
```text
 [resources/js + resources/css]
              |
              | vite build
              v
     [public/build/* assets]
              |
              v
    [Laravel serveix assets]
```

## 8) Testing
```bash
php artisan test
```
Els tests validen autenticacio, rutes API i logica de negoci (entrenos, rutines, series, calendari).

## 9) Fitxers de referencia
- Backend i dependències: `composer.json`
- Frontend i tooling: `package.json`, `vite.config.ts`
- Rutes: `routes/web.php`, `routes/api.php`, `routes/settings.php`
- Seguretat: `config/fortify.php`, `config/sanctum.php`, `app/Providers/FortifyServiceProvider.php`
- Dades i infra: `config/database.php`, `config/cache.php`, `config/queue.php`, `config/filesystems.php`
- Testing: `tests/Feature`
