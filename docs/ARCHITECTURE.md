# Architecture

Site statique en TypeScript, construit avec Vite, sans framework. Des couches séparées : changer l'une ne demande pas de toucher aux autres.

```
src/
├── core/       contrat commun (types), hasard reproductible, chronométrage, appareil, création d'éléments
├── stats/      calculs purs : médiane, d′, loi normale, comparaison à l'historique
├── storage/    enregistrement : interface SessionStore + IndexedDB, mémoire, export JSON, réglages
├── tests/      un dossier par test + catalog.ts (la liste)
│   ├── <test>/ logic.ts (règles, sans affichage) · view.ts (affichage, saisie) · index.ts (définition)
│   └── shared/ pièces communes à plusieurs jeux : empan (span.ts), grille de cases (board.ts), vies (status.ts)
└── ui/         pages (accueil, test, historique, réglages), graphique, navigation
```

Dépendances autorisées : `ui` → `tests`, `storage`, `stats`, `core` ; `tests` → `stats`, `core` ; `storage` et `stats` → `core` ; `core` → rien.

## Ajouter un test

1. Créer `src/tests/<id>/logic.ts` : les règles, sans DOM, avec le hasard injecté (`Rng`). Les tests automatiques portent sur ce fichier.
2. Créer `view.ts` : une fonction `start(zone, contexte)` qui renvoie un `Run` (utiliser `createRun` de `core/run.ts`, qui gère la fin, l'abandon et le retrait des écouteurs).
3. Créer `index.ts` : la `TestDefinition` (nom, consignes, modes, mesures).
4. Ajouter une ligne dans `src/tests/catalog.ts`.

L'enregistrement, l'historique, la courbe, l'export et la comparaison marchent alors sans rien ajouter.

Si le protocole d'un test change (nombre d'essais, règles), augmenter `protocolVersion` : les anciennes sessions ne seront plus mélangées aux nouvelles.

## Enregistrement

Le site ne connaît que l'interface `SessionStore` (`storage/store.ts`). Aujourd'hui, elle est réalisée par IndexedDB, la base de données intégrée au navigateur. Une synchronisation avec un serveur sera une nouvelle classe qui respecte la même interface, sans toucher aux tests ni aux pages.

Une session garde tout ce qu'il faut pour la réanalyser plus tard : chaque essai, la graine du hasard, l'appareil, la version du site et celle du protocole.

## Version

Le numéro de version n'est écrit que dans `package.json`. Vite l'injecte dans le site (`__APP_VERSION__`). Publier : `tools/release.sh patch|minor|major`, puis `git push --follow-tags`.
