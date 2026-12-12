# Sécurité

**Niveau 2** (dépôt public) : verrous anti-fuite. Le site ne parle à aucun serveur.

## Données

- Les résultats restent dans le navigateur (IndexedDB). Aucun envoi réseau, aucun compte, aucun traceur.
- Un fichier importé est entièrement vérifié avant d'être enregistré (format, champs, dates). Un fichier abîmé est refusé sans rien modifier.
- Effacer les données du navigateur efface les résultats : l'export JSON est la seule copie de sauvegarde.

## Dépôt

- `tools/check-public.sh` : liste noire personnelle (hors dépôt, `~/.config/homelab/blacklist.txt` ou `$BLACKLIST`) + gitleaks (outil qui repère clés, jetons et mots de passe).
- Hooks Git (`scripts/install-hooks.sh`) : contrôle avant chaque commit (fichiers ajoutés) et avant chaque push (tout l'historique).
- Sur GitHub : `public-safety.yml` repasse gitleaks sur tout l'historique à chaque envoi.
- Aucune adresse, aucun nom de machine ni aucun jeton dans le code : le site n'en a pas besoin.

## Si une synchronisation serveur est ajoutée

Elle passera au niveau 1 côté serveur : jeton d'accès, écoute sur l'adresse du VPN uniquement, conteneur Docker. Ces réglages vivront dans un `.env` hors du dépôt, avec un `.env.example` à valeurs fictives.
