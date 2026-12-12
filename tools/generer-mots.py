#!/usr/bin/env python3
"""Génère la liste de mots du test de mémoire verbale à partir de Lexique 3.83.

Source : Lexique 3.83 (New, Pallier et al.), licence CC BY-SA 4.0, www.lexique.org
Sortie : src/tests/verbal/mots-fr.json (même licence CC BY-SA 4.0)

Usage :
  python3 tools/generer-mots.py                      # télécharge Lexique383.zip
  python3 tools/generer-mots.py --source Lexique383.tsv
  python3 tools/generer-mots.py --filtrer [--apercu] # refiltre la liste actuelle, sans Lexique

Mots retirés : tools/mots-exclus.txt (dans le dépôt) + liste noire personnelle hors dépôt
(~/.config/homelab/blacklist.txt ou $BLACKLIST), avec la même règle que tools/check-public.sh
(mot entier, sans tenir compte des majuscules) : un mot courant qui est aussi un nom personnel
ne doit pas bloquer le verrou anti-fuite, et ne doit jamais être écrit dans le dépôt.
"""
import argparse
import csv
import io
import json
import math
import os
import re
import sys
import urllib.request
import zipfile
from pathlib import Path

URL_LEXIQUE = "http://www.lexique.org/databases/Lexique383/Lexique383.zip"
RACINE = Path(__file__).resolve().parent.parent
SORTIE = RACINE / "src" / "tests" / "verbal" / "mots-fr.json"
EXCLUS = RACINE / "tools" / "mots-exclus.txt"
LISTE_NOIRE = Path(os.environ.get("BLACKLIST", Path.home() / ".config" / "homelab" / "blacklist.txt"))

# filtres
LETTRES = re.compile(r"^[a-zàâäçéèêëîïôöùûüÿœæ]{4,10}$")
# tranches de fréquence (échelle Zipf = log10(fréquence par million) + 3)
TRANCHES = [
    ("frequent", "Fréquent", 4.0, 99.0),
    ("moyen", "Moyen", 3.25, 4.0),
    ("rare", "Rare", 2.5, 3.25),
]


def lire_lexique(source: str | None) -> str:
    if source:
        donnees = Path(source).read_bytes()
    else:
        print(f"Téléchargement de {URL_LEXIQUE}…", file=sys.stderr)
        with urllib.request.urlopen(URL_LEXIQUE, timeout=60) as rep:
            archive = zipfile.ZipFile(io.BytesIO(rep.read()))
        nom = next(n for n in archive.namelist() if n.lower().endswith((".tsv", ".txt")) and "383" in n)
        donnees = archive.read(nom)
    # fichier officiel en UTF-8, certaines copies en Latin-1
    try:
        return donnees.decode("utf-8")
    except UnicodeDecodeError:
        return donnees.decode("latin-1")


def nombre(texte: str) -> float:
    return float(texte.replace(",", ".")) if texte else 0.0


def colonne(ligne: dict, nom: str) -> str:
    # en-têtes « 1_ortho » ou « ortho » selon la version
    return ligne.get(nom) or ligne.get(next((k for k in ligne if k.endswith("_" + nom)), ""), "") or ""


def lignes(fichier: Path) -> list[str]:
    return [l.strip() for l in fichier.read_text(encoding="utf-8").splitlines()
            if l.strip() and not l.strip().startswith("#")]


def touches_liste_noire(mots: list[str]) -> set[str]:
    # même test que check-public.sh (git grep -i -w -F) : un caractère « de mot » = A-Z a-z 0-9 _ ;
    # les lettres accentuées comptent comme séparateurs (un terme peut être trouvé dans un mot accentué)
    if not LISTE_NOIRE.is_file():
        return set()
    termes = [t.lower() for t in lignes(LISTE_NOIRE)]
    de_mot = re.compile(r"[A-Za-z0-9_]")

    def contient(mot: str, terme: str) -> bool:
        m, i = mot.lower(), mot.lower().find(terme)
        while i != -1:
            avant = m[i - 1] if i > 0 else ""
            apres = m[i + len(terme)] if i + len(terme) < len(m) else ""
            if not de_mot.match(avant) and not de_mot.match(apres):
                return True
            i = m.find(terme, i + 1)
        return False

    return {mot for mot in mots for t in termes if t and contient(mot, t)}


def filtrer(liste: dict) -> tuple[dict, set[str]]:
    exclus = set(lignes(EXCLUS))
    tous = [m for t in liste["tranches"] for m in t["mots"]]
    retires = {m for m in tous if m in exclus} | touches_liste_noire(tous)
    for t in liste["tranches"]:
        t["mots"] = [m for m in t["mots"] if m not in retires]
    return liste, retires


def ecrire(liste: dict) -> None:
    SORTIE.write_text(json.dumps(liste, ensure_ascii=False, separators=(",", ":")) + "\n", encoding="utf-8")


def generer(texte: str) -> dict:
    exclus = set(lignes(EXCLUS))
    lecteur = csv.DictReader(io.StringIO(texte), delimiter="\t", quoting=csv.QUOTE_NONE)

    # catégorie dominante de chaque forme écrite (évite « pour », « fort »…)
    dominante: dict[str, tuple[float, str]] = {}
    candidats: dict[str, float] = {}
    for ligne in lecteur:
        ortho = colonne(ligne, "ortho")
        cgram = colonne(ligne, "cgram")
        freq_forme = nombre(colonne(ligne, "freqfilms2"))
        if freq_forme > dominante.get(ortho, (-1.0, ""))[0]:
            dominante[ortho] = (freq_forme, cgram)

        if cgram != "NOM" or ortho != colonne(ligne, "lemme"):
            continue
        if colonne(ligne, "nombre") == "p" or not LETTRES.match(ortho) or ortho in exclus:
            continue
        fpm = nombre(colonne(ligne, "freqlemfilms2"))
        if fpm > 0:
            candidats[ortho] = max(candidats.get(ortho, 0.0), math.log10(fpm) + 3)

    tranches = []
    for ident, nom, bas, haut in TRANCHES:
        mots = sorted(m for m, z in candidats.items()
                      if bas <= z < haut and dominante.get(m, (0, ""))[1] == "NOM")
        tranches.append({"id": ident, "nom": nom, "zipfMin": bas, "zipfMax": haut, "mots": mots})

    return {
        "source": "Lexique 3.83 (New, Pallier et al.) — www.lexique.org",
        "licence": "CC BY-SA 4.0",
        "frequence": "freqlemfilms2 (sous-titres de films), échelle Zipf",
        "tranches": tranches,
    }


def main() -> None:
    parseur = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    parseur.add_argument("--source", help="fichier Lexique383 local (.tsv)")
    parseur.add_argument("--filtrer", action="store_true", help="refiltrer la liste actuelle (sans Lexique)")
    parseur.add_argument("--apercu", action="store_true", help="avec --filtrer : montrer sans écrire")
    args = parseur.parse_args()

    base = json.loads(SORTIE.read_text(encoding="utf-8")) if args.filtrer else generer(lire_lexique(args.source))
    resultat, retires = filtrer(base)
    if retires:
        print(f"Retirés ({len(retires)}) : {', '.join(sorted(retires))}")
    if args.filtrer and args.apercu:
        print("Aperçu : rien n'est écrit.")
        return
    ecrire(resultat)
    for t in resultat["tranches"]:
        print(f"{t['nom']:<9} {len(t['mots']):>5} mots")
    print(f"→ {SORTIE.relative_to(RACINE)}")


if __name__ == "__main__":
    main()
