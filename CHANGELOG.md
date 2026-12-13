# Journal des versions

Format : [Keep a Changelog](https://keepachangelog.com/fr/1.1.0/). Numéros : [versionnage sémantique](https://semver.org/lang/fr/).

## [Non publié]

## [0.3.0] - 2026-12-13

### Ajouté
- Publication automatique du site sur GitHub Pages après vérification.
- Six nouveaux jeux, pour avoir tous ceux de Human Benchmark : mémoire des séquences (Arcade, et Standard selon la règle de Corsi), Aim Trainer (avec le débit de Fitts), mémoire des nombres (Arcade, Standard, à l'envers), Chimp Test, mémoire visuelle, vitesse de frappe.

### Modifié
- Interface refaite façon Human Benchmark, en plus « cartoon » : bandeau bleu, cartes blanches cernées, gros boutons jaunes, polices Fredoka et Nunito intégrées au site.
- Record, dernier score et nombre de parties affichés sur chaque carte de l'accueil et dans le bandeau de chaque test, avant de jouer.

## [0.2.0] - 2026-12-12

### Modifié
- Nouvelle interface : fond noir, un seul accent ambre pour les mesures, police Archivo intégrée au site.
- Accueil en liste avec le dernier score et une mini-courbe par test.
- Page de test façon Human Benchmark : une grande zone de jeu, on clique ou on appuie sur Espace et ça démarre ; le résultat, le détail et la progression s'affichent sur la même page.
- Choix du mode en pastilles au-dessus de la zone de jeu, « Rejouer » avec Espace, « Arrêter » avec Échap.
- Légende de la courbe écrite en clair sous le graphique.

## [0.1.0] - 2026-12-11

### Ajouté
- Cadre commun : un test = un module, enregistrement des sessions dans le navigateur (IndexedDB), historique, export et import JSON.
- Temps de réaction : modes Rapide (5 essais) et Standard (20), médiane, faux départs, anticipations sous 100 ms.
- Mémoire verbale : modes Arcade (3 vies) et Standard (120 mots), d′ et biais c, précision par fréquence des mots et par délai.
- Liste d'environ 8 500 mots français tirée de Lexique 3.83, en trois tranches de fréquence.
- Courbe de progression par mode et par appareil, comparaison à son propre historique.
