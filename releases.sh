#!/usr/bin/env bash
# Rebuild GitHub releases v1.0.0 → v3.6.0 in order, one per CHANGELOG entry.
# Usage: ./releases.sh   (run inside the repo folder, after push.sh)
set -euo pipefail
OWNER="$(gh api user --jq .login)"; REPO="${1:-pocketbook}"
LOWER="$(echo "$OWNER" | tr '[:upper:]' '[:lower:]')"
git fetch -q origin --tags

# version | title | text that first appears in index.html in that version
LIST="v1.0.0|First release|
v2.0.0|Categories, commitments, net worth and reminders|installment
v2.1.0|Month-over-month comparison and savings goals|
v3.0.0|Wallet and tax summary|cardCycle
v3.1.0|Multi-currency and money changer|frankfurter
v3.2.0|Hide amounts|
v3.3.0|New wallet and tax export|exportTax
v3.4.0|Bills, split bill, investments and calendar reminders|renderSplit
v3.5.0|Light, dark and auto mode|pocketbook-theme
v3.6.0|Setup wizard, new Settings and line icons|
v3.7.0|Money health, goals, consult and Ask AI|renderHealth"

FIRST="$(git rev-list --max-parents=0 HEAD | tail -1)"
PREV="$FIRST"
echo "→ Tags"
while IFS="|" read -r V T M; do
  if git rev-parse -q --verify "refs/tags/$V" >/dev/null; then
    PREV="$(git rev-list -n1 "$V")"; echo "  $V already tagged ($(git rev-parse --short "$PREV"))"; continue
  fi
  C=""
  [ "$V" = "v1.0.0" ] && C="$FIRST"
  [ -z "$C" ] && [ -n "$M" ] && C="$(git log --reverse --format=%H -S"$M" -- index.html | head -1)"
  [ -z "$C" ] && C="$PREV"
  git merge-base --is-ancestor "$PREV" "$C" 2>/dev/null || C="$PREV"
  git tag "$V" "$C"; PREV="$C"; echo "  $V → $(git rev-parse --short "$C")"
done <<< "$LIST"
git push -q origin --tags

echo "→ Releases (oldest first, so the newest sits on top)"
for R in $(gh release list -R "$OWNER/$REPO" --limit 100 --json tagName --jq '.[].tagName'); do
  gh release delete "$R" -R "$OWNER/$REPO" --yes >/dev/null
done
LAST="$(echo "$LIST" | tail -1 | cut -d'|' -f1)"
while IFS="|" read -r V T M; do
  N="$(awk -v v="## $V" 'index($0,v)==1{f=1;next} /^## /{if(f)exit} f' CHANGELOG.md)

**Live demo:** https://$LOWER.github.io/$REPO/ · **Full history:** [CHANGELOG.md](CHANGELOG.md)"
  L="--latest=false"; [ "$V" = "$LAST" ] && L="--latest"
  gh release create "$V" -R "$OWNER/$REPO" --verify-tag --title "$V · $T" --notes "$N" $L >/dev/null
  echo "  $V · $T"; sleep 2
done <<< "$LIST"
echo "✓ https://github.com/$OWNER/$REPO/releases"
