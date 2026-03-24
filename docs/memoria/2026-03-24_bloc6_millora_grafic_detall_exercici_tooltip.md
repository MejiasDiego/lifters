# Bloc 6 - Millora de grafic a detall exercici (dates + tooltip)

## Objectiu

Millorar usabilitat del grafic a `/detalle-ejercicio/{id}` amb:

- referencies temporals visibles,
- tooltip al tocar un punt,
- mostrant nomes la metrica activa (com demanat).

## Canvis implementats

- Fitxer modificat:
    - `resources/js/components/componentsLifter/DetalleEjercicioApp.jsx`

### 1) Referencies de dates al grafic

- S'han afegit marques a l'eix X amb labels de data (inici, mig i final quan hi ha molts punts; totes quan n'hi ha pocs).

### 2) Tooltip interactiu sobre punts

- Cada punt del grafic es pot tocar/clicar.
- En seleccionar un punt, apareix recuadre amb:
    - data (`label` del punt),
    - valor de la metrica activa (`peso`, `volumen`, `series` o `reps`) i unitat.
- En tocar fora del punt, el tooltip es tanca.

### 3) UX addicional

- Punt seleccionat destaca visualment.
- Canviar metrica o rang temporal neteja la seleccio per evitar tooltip desfasat.

## Validacio tecnica

- `npm run build`: OK

## Notes

- La implementacio es mobile-first i orientada a touch.
- El tooltip mostra exclusivament la metrica activa, tal com s'ha demanat.
