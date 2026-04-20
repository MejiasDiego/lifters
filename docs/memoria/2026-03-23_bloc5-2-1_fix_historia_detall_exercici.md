# Bloc 5.2.1 - Fix historial a detall d'exercici

## Incidencia detectada a QA

A la pestanya `Historia` de `/detalle-ejercicio/{id}` es mostraven sempre les mateixes series placeholder (3 series, 25kg, 10/10/8) per molts exercicis, fins i tot amb dades reals.

## Causa arrel

- Backend: en seleccionar l'ultima sessio per construir `historial_detalle`, s'estava agafant la primera entrada d'una col·leccio ordenada ascendent per data.
- Frontend: quan `historial_detalle` venia buit, es mostrava un fallback hardcodejat amb valors ficticis.

## Solucio aplicada

- Backend (`app/Http/Controllers/EjercicioController.php`):
    - `latestSession` passa a obtenir-se amb `last()` sobre la col·leccio ordenada per data.
    - les sessions sense series es filtren (`series > 0`) abans de construir historics.
- Frontend (`resources/js/components/componentsLifter/DetalleEjercicioApp.jsx`):
    - s'elimina el fallback hardcodejat.
    - si no hi ha historial real, es mostra missatge: `No hay historial de series para este ejercicio.`

## Validacio tecnica

- `php artisan test --filter=AuthenticationTest`: OK
- `php artisan test --filter=DashboardTest`: OK
- `npm run build`: OK

## Resultat esperat

- Exercicis amb historial: mostren series reals de l'ultima sessio.
- Exercicis sense historial: mostren estat buit informatiu, sense dades inventades.
