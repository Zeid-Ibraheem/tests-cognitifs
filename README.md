# Tests cognitifs

Un site pour mesurer mes réflexes et ma mémoire, en français, et surtout pour **suivre l'évolution dans le temps**.

![Accueil](docs/captures/accueil.png)

L'idée vient de [Human Benchmark](https://humanbenchmark.com). Le site est sympa, mais le score y mélange souvent deux choses : ta vraie capacité et ta stratégie. Et rien n'est gardé si tu n'as pas de compte. Ici, chaque test est analysé avec les méthodes utilisées en psychologie expérimentale, et tout reste dans ton navigateur.

## Les tests

Les 8 tests de Human Benchmark, avec à chaque fois une analyse en plus :

| Test | Ce qui est mesuré | Ce qui change |
|---|---|---|
| Temps de réaction | Vitesse de réaction simple | Médiane plutôt que moyenne, faux départs repérés, mode 20 essais pour un résultat stable |
| Mémoire des séquences | Mémoire des positions et de leur ordre | Mode Standard selon la règle du test de Corsi (2 essais par longueur) |
| Aim Trainer | Vitesse et précision des gestes | Débit selon la loi de Fitts, clics à côté comptés |
| Mémoire des nombres | Empan de chiffres | Mode Standard à 2 essais par longueur, mode « à l'envers » |
| Mémoire verbale | Mémoire de reconnaissance | Score d′ (ta mémoire sans l'effet du « je dis vu au hasard »), précision selon la fréquence des mots et le temps écoulé |
| Chimp Test | Mémoire visuelle immédiate | Durée de chaque essai enregistrée |
| Mémoire visuelle | Mémoire d'une image entière | Nombre de cases retenues, erreurs par niveau |
| Vitesse de frappe | Mots par minute en français | Vitesse nette (seuls les caractères justes comptent) et précision séparées |

![Chimp Test](docs/captures/chimp-test.png)

À venir : vigilance (PVT), N-back, Stroop, Go/No-Go…

## Ce que je trouve utile

- **Deux modes par test** : un mode « jeu » pour s'amuser et un mode **Standard**, toujours identique, pour comparer un jour avec un autre.
- **Comparaison avec soi-même** : record, médiane récente, rang dans tes propres sessions.
- **Rangé par appareil** : un temps de réaction sur téléphone et sur PC, ça ne se compare pas (écran, tactile, souris).
- **Export / import** en JSON, pour ne rien perdre.

Les méthodes sont expliquées dans [docs/METHODES.md](docs/METHODES.md).

| Résultat | Sur téléphone |
|---|---|
| ![Résultat du temps de réaction](docs/captures/resultat-reaction.png) | ![Mémoire verbale sur téléphone](docs/captures/telephone-memoire-verbale.png) |

L'interface reprend celle de Human Benchmark en plus « cartoon » : un grand bandeau bleu où tu cliques et ça démarre, ton record visible avant même de jouer, le résultat en gros, et ta progression juste en dessous. Tout se joue aussi au clavier (Espace, Échap).

## Lancer le site

Il faut Node.js 22 ou plus.

```bash
npm ci          # installe les dépendances
npm run dev     # site sur http://localhost:5173
npm run verifier  # types + tests + construction
```

`npm run build` produit un site statique dans `dist/`, à poser sur n'importe quel hébergement (GitHub Pages, un serveur web…).

## Ajouter un test

Un test, c'est un dossier dans `src/tests/` et une ligne dans `src/tests/catalog.ts`. Tout le reste (enregistrement, historique, graphiques) est commun. Détails dans [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Licences

Code sous licence MIT. La liste de mots vient de [Lexique 3.83](http://www.lexique.org) (New, Pallier et al.) et reste sous licence CC BY-SA 4.0.
