# Seed de dades demo per provar flux complet d'entrenament

## Objectiu

Afegir dades de demostracio a la base de dades per poder provar el flux complet:
crear rutina -> veure rutina -> iniciar entreno -> afegir exercici -> acabar/cancel·lar.

## Dades afegides

- Musculs: 10 registres base.
- Equipament: 8 registres base.
- Exercicis: 32 exercicis amb GIF extern i instruccions basiques.
- Rutina demo per l'usuari `test@example.com`:
    - Nom: `Rutina Demo Full Body`
    - 6 exercicis associats, ordenats i amb series/reps per defecte.

## Fitxers creats/modificats

- `database/seeders/MusculosSeeder.php`
- `database/seeders/EquipamientoSeeder.php`
- `database/seeders/EjerciciosSeeder.php`
- `database/seeders/DemoFlowSeeder.php`
- `database/seeders/DatabaseSeeder.php`

## Com executar

- `php artisan db:seed`

## Validacio

- Comprovacio de quantitats via Tinker:
    - `musculos`: 10
    - `equipamiento`: 8
    - `ejercicios`: 32
    - rutina `Rutina Demo Full Body` creada amb 6 exercicis

## Notes

- Els GIFs son URLs externes per velocitat de desenvolupament.
- Si algun GIF falla en el futur, es pot substituir puntualment o migrar a assets locals.
