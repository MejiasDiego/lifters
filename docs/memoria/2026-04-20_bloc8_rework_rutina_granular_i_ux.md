# Bloc 8 - Rework de /rutina/{id} amb guardat granular i UX millorada

## Objectiu

Fer que la pantalla de detall de rutina sigui més moderna, clara i coherent amb el flux real d'entrenament, eliminant dependència del botó global de guardat i garantint persistència en temps real de canvis clau.

## Canvis implementats

### 1) Rework visual de /rutina/{id}

- La llista d'exercicis passa a format targetes (`card`) per exercici, en lloc d'un bloc únic menys llegible.
- Les accions de cada exercici s'han compactat amb icones:
    - pujar (`↑`),
    - baixar (`↓`),
    - eliminar (`x`),
    - veure detall (`Ver`).
- El botó global `Guardar orden y parametros` s'elimina del flux.
- Es manté CTA principal `Empezar entreno`.

### 2) Persistència granular (sense guardat massiu manual)

- Reordenació d'exercicis: es desa immediatament via endpoint granular de reorder.
- Edició de `Series`, `Reps`, `Descanso`: es desa en `onBlur` via endpoint granular d'update.
- Eliminació d'exercici: requereix confirmació en modal Bootstrap i després crida endpoint granular de delete.

### 3) Normalització de reps antigues

- S'ha establert regla de compatibilitat per valors legacy de repeticions:
    - Si arriba un valor tipus `8-10`, es converteix automàticament a `8` (primer enter).
- Aquesta normalització s'aplica al backend i també a la càrrega frontend per coherència visual.

### 4) Endpoints nous

S'afegeixen rutes granulars sota `api` autenticada:

- `PATCH /api/rutinas/{rutina}/ejercicios/reorder`
- `PATCH /api/rutinas/{rutina}/ejercicios/{rutinaEjercicioId}`
- `DELETE /api/rutinas/{rutina}/ejercicios/{rutinaEjercicioId}`

Amb validació d'ownership perquè només el propietari de la rutina pugui modificar-la.

## Coherència rutina -> entreno

Es manté la regla funcional principal:

- Els valors de rutina (`series`, `repeticiones`, `descanso`) segueixen essent la font d'objectius que es copien a `entreno_ejercicio` en iniciar entreno.

Per tant, els canvis a `/rutina/{id}` continuen tenint impacte directe a `/entreno/{id}`.

## Fitxers principals afectats

- `resources/js/components/componentsLifter/VerRutinaApp.jsx`
- `app/Http/Controllers/RutinaEjercicioController.php`
- `routes/web.php`
- `tests/Feature/Api/RutinaEjercicioGranularTest.php`

## Resultat esperat

- Millora notable de UX i llegibilitat de rutina.
- Menys fricció (sense botó global de guardat).
- Menys risc de perdre canvis.
- Persistència i feedback més immediats.
