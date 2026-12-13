# Méthodes

Ce qui est mesuré, comment, et pourquoi.

## Principes communs

- **Mode Standard** : protocole fixe (même nombre d'essais, mêmes règles). C'est le seul mode à utiliser pour suivre une progression : deux scores ne se comparent que s'ils viennent du même protocole.
- **Même appareil** : chaque session garde le nom de l'appareil. L'historique ne mélange jamais deux appareils, car le matériel change les temps mesurés (voir plus bas).
- **Effet d'apprentissage** : les premières sessions montent surtout parce qu'on s'habitue au test. Le site considère ta référence comme provisoire pendant les 5 premières sessions d'un mode sur un appareil.
- **Tendance** : la courbe bleue est la médiane des 5 dernières sessions. Une session isolée bouge beaucoup, la tendance beaucoup moins.
- **Hasard reproductible** : chaque session garde sa « graine ». La même graine redonne exactement les mêmes attentes et les mêmes mots.
- **Version du protocole** : si un test change (nombre d'essais, règles), sa version augmente et les anciennes sessions ne sont plus comparées aux nouvelles.

## Chronométrage dans un navigateur

- L'apparition d'un signal est datée à l'image où il est dessiné (`requestAnimationFrame`), la réponse avec l'horodatage de l'événement (`event.timeStamp`). Les deux sont dans la même base de temps, précise à la fraction de milliseconde.
- Limite réelle : un écran à 60 Hz n'affiche une nouvelle image que toutes les 16,7 ms, et chaque appareil ajoute son propre retard (écran, tactile, souris sans fil). Le temps mesuré contient donc un décalage constant propre à l'appareil. Ce décalage ne gêne pas pour suivre ta progression sur un même appareil, mais il fausse la comparaison entre deux appareils.

## Temps de réaction

- Attente aléatoire de 2 à 5 s avant le signal, pour qu'on ne puisse pas anticiper le rythme.
- **Faux départ** : réponse avant le signal, ou moins de 100 ms après. Sous 100 ms, une réaction visuelle est physiologiquement très improbable : c'est une anticipation. Ce seuil est celui du PVT (Basner et Dinges, 2011). L'essai est refait.
- **Score : la médiane**, car un seul essai raté (distraction) tire fortement la moyenne vers le haut et ne bouge presque pas la médiane.
- Autres mesures : moyenne, écart-type (régularité), meilleur, plus lent, seuil des 10 % les plus lents (sensible à la fatigue).
- Rapide = 5 essais, comme Human Benchmark. Standard = 20 essais : une médiane bien plus stable.

## Mémoire verbale (reconnaissance continue)

Les mots défilent. Pour chacun : déjà vu pendant ce test, ou nouveau ?

- Après 3 mots d'échauffement, chaque mot a une chance sur deux d'être un mot déjà vu. Un mot ne revient jamais deux fois de suite.
- **Arcade** : 3 vies, score = bonnes réponses, comme Human Benchmark.
- **Standard** : 120 mots, sans vies. Score = d′.

### Pourquoi d′ et pas le nombre de bonnes réponses

Le nombre de bonnes réponses dépend de deux choses : ce dont tu te souviens et ta façon de répondre en cas de doute. Quelqu'un qui dit souvent « déjà vu » reconnaît beaucoup de mots vus, mais déclenche aussi beaucoup de fausses alarmes.

La théorie de la détection du signal sépare les deux (Macmillan et Creelman, *Detection Theory: A User's Guide*) :

- **d′ = z(H) − z(F)**, où H est le taux de mots vus reconnus, F le taux de fausses alarmes et z l'inverse de la loi normale. 0 = hasard, 1 = faible, 2 = bon, 3 et plus = très bon.
- **c = −(z(H) + z(F)) / 2** : ton biais. Positif = prudent (tu dis plutôt « nouveau »), négatif = tu dis plutôt « déjà vu ».
- Correction log-linéaire (Hautus, 1995) : on ajoute 0,5 à chaque compte et 1 à chaque total. Sinon, un score parfait donnerait un d′ infini.

### Fréquence des mots

Les mots sont tirés à parts égales dans trois tranches de fréquence d'usage. En reconnaissance, les mots rares sont mieux reconnus et donnent moins de fausses alarmes que les mots courants : c'est l'« effet miroir » (Glanzer et Adams, 1985), l'un des résultats les plus reproduits sur la mémoire. Le résultat donne ta précision par tranche.

Liste : environ 8 500 noms communs au singulier, de 4 à 10 lettres, tirés de **Lexique 3.83** (New, Pallier et al., 2004). Fréquences issues des sous-titres de films (New et al., 2007), sur l'échelle Zipf = log10(fréquence par million de mots) + 3 :

| Tranche | Zipf | Part de la liste |
|---|---|---|
| Fréquent | 4 et plus | ≈ 20 % |
| Moyen | 3,25 à 4 | ≈ 32 % |
| Rare | 2,5 à 3,25 | ≈ 48 % |

Une forme écrite plus souvent employée autrement qu'en nom (« pour », « fort ») est écartée, de même que les mots de `tools/mots-exclus.txt` et ceux de la liste noire personnelle du verrou anti-fuite (hors dépôt). Pour regénérer la liste : `python3 tools/generer-mots.py` ; pour seulement la refiltrer : `python3 tools/generer-mots.py --filtrer`.

### Courbe d'oubli

Pour chaque mot déjà vu, on note combien de mots se sont écoulés depuis sa dernière apparition. Le résultat donne le taux de reconnaissance après 1 à 5, 6 à 20, et 21 mots et plus.

## Mémoire des séquences

Des cases d'une grille 3 × 3 s'allument dans un ordre, qu'il faut refaire.

- **Arcade** : comme Human Benchmark, la même suite s'allonge d'une case à chaque niveau, et une erreur termine la partie.
- **Standard** : règle du test des blocs de Corsi (Corsi, 1972), le test de référence de la mémoire visuo-spatiale. Chaque essai a une nouvelle suite, avec deux essais par longueur. On passe à la longueur suivante si l'un des deux est réussi, et la partie s'arrête si les deux sont ratés. Le score est l'empan, c'est-à-dire la plus longue suite refaite. Kessels et al. (2000) ont publié des valeurs normales pour ce test.
- Une même case ne s'allume jamais deux fois de suite : sinon, l'allumage serait invisible.

## Mémoire des nombres

Un nombre s'affiche pendant 1 s + 0,6 s par chiffre, puis il faut le retaper.

- Le score est l'**empan de chiffres**, un classique des tests de mémoire à court terme. Il tourne autour de 7 chiffres chez l'adulte (Miller, 1956).
- **Standard** : on commence à 3 chiffres, avec deux essais par longueur, comme dans les épreuves cliniques.
- **À l'envers** : il faut retaper les chiffres dans l'ordre inverse. On ne fait plus seulement garder l'information, on la manipule. C'est la mémoire de travail, et l'empan y est en général plus court.
- Le premier chiffre n'est jamais 0. Les espaces tapés dans la réponse sont ignorés.

## Chimp Test

Des chiffres sont placés sur une grille de 8 × 5. Au premier clic, sur le 1, tous les autres se cachent. Chaque réussite ajoute un chiffre, et 3 erreurs terminent la partie. Le test vient d'une étude de l'université de Kyoto, où de jeunes chimpanzés faisaient mieux que des étudiants quand les chiffres restaient très peu de temps à l'écran (Inoue et Matsuzawa, 2007).

## Mémoire visuelle

Au niveau n, n + 2 cases s'allument pendant une seconde. La grille grandit quand le nombre de cases augmente, avec au plus 45 % des cases allumées. Trois erreurs dans un niveau coûtent une vie, et la partie compte 3 vies. Contrairement aux séquences, l'ordre ne compte pas : on retient une image entière.

## Aim Trainer

Une cible de 38 px de rayon apparaît à chaque fois. La première lance le chrono, puis viennent 30 cibles chronométrées. La cible suivante apparaît toujours à au moins trois rayons de la précédente.

- **Score** : le temps moyen par cible.
- **Débit (loi de Fitts)** : la difficulté d'une cible est ID = log2(D / W + 1), où D est la distance depuis la cible précédente et W sa largeur. Le débit est ID divisé par le temps, en bits par seconde, en moyenne sur les cibles. Il compare des gestes de difficulté différente. C'est la mesure utilisée pour évaluer les souris et les écrans tactiles (Fitts, 1954 ; MacKenzie, 1992).
- Les clics à côté sont comptés à partir du départ.

## Vitesse de frappe

On recopie un texte d'environ 200 caractères. Les textes ont été écrits pour le site, en français courant avec accents.

- **Mots par minute** : un mot vaut 5 caractères, la convention des tests de frappe. On ne compte que les caractères justes à la fin, sur le temps entre la première et la dernière frappe.
- **Précision** : la part des frappes justes du premier coup. Une erreur corrigée reste comptée.

## Sources

- Corsi, P. M. (1972). *Human memory and the medial temporal region of the brain*. Thèse, Université McGill.
- Fitts, P. M. (1954). The information capacity of the human motor system in controlling the amplitude of movement. *Journal of Experimental Psychology*, 47(6), 381–391.
- Inoue, S., & Matsuzawa, T. (2007). Working memory of numerals in chimpanzees. *Current Biology*, 17(23), R1004–R1005.
- Kessels, R. P. C., van Zandvoort, M. J. E., Postma, A., Kappelle, L. J., & de Haan, E. H. F. (2000). The Corsi Block-Tapping Task: standardization and normative data. *Applied Neuropsychology*, 7(4), 252–258.
- MacKenzie, I. S. (1992). Fitts' law as a research and design tool in human-computer interaction. *Human-Computer Interaction*, 7(1), 91–139.
- Miller, G. A. (1956). The magical number seven, plus or minus two. *Psychological Review*, 63(2), 81–97.
- Basner, M., & Dinges, D. F. (2011). Maximizing sensitivity of the psychomotor vigilance test (PVT) to sleep loss. *Sleep*, 34(5), 581–591.
- Glanzer, M., & Adams, J. K. (1985). The mirror effect in recognition memory. *Memory & Cognition*, 13, 8–20.
- Hautus, M. J. (1995). Corrections for extreme proportions and their biasing effects on estimated values of d′. *Behavior Research Methods, Instruments, & Computers*, 27, 46–51.
- Macmillan, N. A., & Creelman, C. D. (2005). *Detection Theory: A User's Guide* (2e éd.). Lawrence Erlbaum.
- New, B., Pallier, C., Brysbaert, M., & Ferrand, L. (2004). Lexique 2 : A new French lexical database. *Behavior Research Methods, Instruments, & Computers*, 36(3), 516–524.
- New, B., Brysbaert, M., Veronis, J., & Pallier, C. (2007). The use of film subtitles to estimate word frequencies. *Applied Psycholinguistics*, 28(4), 661–677.
