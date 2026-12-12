#!/usr/bin/env bash
# Publier une version : tools/release.sh patch|minor|major, puis git push --follow-tags
# - vérifie (types, tests, construction) avant de toucher à quoi que ce soit
# - version écrite uniquement dans package.json
# - la section « Non publié » du CHANGELOG devient la nouvelle version
# Annuler avant le push : git tag -d vX.Y.Z && git reset --hard HEAD~1
set -euo pipefail

bump="${1:-}"
[[ "$bump" =~ ^(patch|minor|major)$ ]] || { echo "Usage : tools/release.sh patch|minor|major" >&2; exit 1; }
cd "$(git rev-parse --show-toplevel)"

[[ -z "$(git status --porcelain)" ]] || { echo "✗ Des modifications ne sont pas commitées." >&2; exit 1; }
[[ "$(git branch --show-current)" == "main" ]] || { echo "✗ Il faut être sur la branche main." >&2; exit 1; }
grep -q '^## \[Non publié\]' CHANGELOG.md || { echo "✗ CHANGELOG.md : section « ## [Non publié] » absente." >&2; exit 1; }

echo "→ Vérification (types, tests, construction)…"
npm run --silent verifier

version="$(npm version "$bump" --no-git-tag-version | tr -d 'v')"
today="$(date +%F)"
sed -i "s/^## \[Non publié\]/## [Non publié]\n\n## [$version] - $today/" CHANGELOG.md

git add package.json package-lock.json CHANGELOG.md
git commit -q -m "Version $version"
git tag -a "v$version" -m "Version $version"
echo "✓ Version $version prête. Envoie-la avec : git push --follow-tags"
