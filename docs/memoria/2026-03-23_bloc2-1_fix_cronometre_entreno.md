# Bloc 2.1 - Fix del cronometre d'entreno

## Objectiu

Corregir dos errors detectats a QA manual:

- el cronometre avanzava a x2,
- es reiniciava a 0 en tornar de la pantalla d'afegir exercici.

## Causa arrel

- El cronometre s'actualitzava amb un contador local (`prev + 1`) i amb possibles intervals duplicats.
- En recarregar la vista (`/entreno/{id}`), l'estat local tornava a 0 i no es reconstruia des de `fecha_inicio`.

## Solucio aplicada

- El temps ara es calcula des de BD: `elapsed = now - fecha_inicio`.
- Si l'entreno no esta en progrés, es calcula amb `fecha_fin` i queda congelat.
- S'ha afegit `useRef` per controlar l'interval i neteja robusta per evitar dobles intervals.

## Fitxer modificat

- `resources/js/components/componentsLifter/EntrenoApp.jsx`

## Validacio

- `npm run build`: OK.

## Validacio manual pendent

- Confirmar a UI que:
    - el cronometre avança 1 segon real per segon,
    - en afegir exercici i tornar no es reinicia,
    - en acabar/cancel·lar ja no continua avançant.
