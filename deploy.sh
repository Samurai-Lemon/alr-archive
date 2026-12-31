#!/bin/bash
# Publishes the website from this Mac (deploy.bat does the same job on the Windows PC):
#   1. gets the latest version from GitHub
#   2. copies the Obsidian notes into content/
#   3. commits everything and pushes, which updates the live site
# Usage: ./deploy.sh "what changed"

VAULT="$HOME/Library/Mobile Documents/iCloud~md~obsidian/Documents/The Unwritten"

stop() {
  echo
  echo "STOPPED: $1"
  echo "The website was not updated."
  exit 1
}

cd "$(dirname "$0")" || stop "Couldn't open the website folder."
[ "$(git branch --show-current)" = "v4" ] || stop "This folder isn't on the v4 branch."

MSG="$1"
[ -n "$MSG" ] || read -r -p "What changed? " MSG
[ -n "$MSG" ] || stop "The message can't be empty."

echo "Getting the latest version from GitHub..."
git pull --quiet --ff-only origin v4 || stop "Couldn't get the latest version from GitHub (see above)."

# Work from a full copy of the notes, so a half-downloaded vault never reaches the site.
echo "Reading your Obsidian notes..."
[ -f "$VAULT/index.md" ] || stop "Couldn't find your Obsidian notes at: $VAULT"
[ -z "$(find "$VAULT" -name '.*.icloud' -print -quit)" ] || stop "iCloud is still downloading your notes. Try again in a few minutes."
NOTES="$(mktemp -d)" || stop "Couldn't make a temporary folder."
trap 'rm -rf "$NOTES"' EXIT
cp -Rp "$VAULT/." "$NOTES/" || stop "Couldn't read all of your Obsidian notes (see above)."
rm -rf "$NOTES/.obsidian" "$NOTES/.trash"
find "$NOTES" -name .DS_Store -delete

# Same words? (ignores Windows line endings)
same() { cmp -s "$1" "$2" || diff -q --strip-trailing-cr "$1" "$2" >/dev/null 2>&1; }

# Leave out notes whose page was deleted on the Admin page, or copying would put them back.
# (A note edited after that is published again.) The Admin page's commits start with "Remove page: ".
while IFS= read -r -d '' note; do
  f="content/${note#"$NOTES"/}"
  [ -e "$f" ] && continue
  read -r when what < <(git log -1 --format='%ct %s' -- "$f")
  if [[ "$what" == "Remove page: "* ]] && [ "$when" -gt "$(stat -f %m "$note")" ]; then
    echo "Skipping a page you deleted on the Admin page (its note is still in Obsidian): ${f#content/}"
    rm -f "$note"
  fi
done < <(find "$NOTES" -type f -name '*.md' -print0)

# Find website files that copying would lose: ones missing from Obsidian, and ones
# that were changed in this folder after the Obsidian note was last saved.
MISSING=()
NEWER=()
while IFS= read -r -d '' f; do
  note="$NOTES/${f#content/}"
  if [ ! -e "$note" ]; then
    MISSING+=("$f")
  elif ! same "$f" "$note"; then
    if [ -n "$(git status --porcelain -- "$f")" ]; then
      changed=$(stat -f %m "$f")
    else
      changed=$(git log -1 --format=%ct -- "$f")
    fi
    [ "${changed:-0}" -gt "$(stat -f %m "$note")" ] && NEWER+=("$f")
  fi
done < <(find content -type f ! -name '.*' -print0)

KEEP=yes
if [ $((${#MISSING[@]} + ${#NEWER[@]})) -gt 0 ]; then
  echo
  echo "Your website and your Obsidian notes don't match:"
  for f in "${MISSING[@]}"; do echo "  not in Obsidian:       ${f#content/}"; done
  for f in "${NEWER[@]}"; do echo "  newer on the website:  ${f#content/}"; done
  echo
  echo "Press Enter to keep the website's version of these (safe)."
  read -r -p "Or type obsidian to remove or replace them, to match Obsidian: " answer
  [ "$answer" = "obsidian" ] && KEEP=no
fi

if [ "$KEEP" = yes ]; then
  for f in "${NEWER[@]}"; do rm -f "$NOTES/${f#content/}"; done
else
  for f in "${MISSING[@]}"; do rm -f "$f"; done
fi
cp -R "$NOTES/." content/ || stop "Couldn't copy your notes into the website folder."

git add . || stop "Git couldn't collect the changes (see above)."
if git diff --cached --quiet; then
  if [ -z "$(git log --oneline origin/v4..HEAD)" ]; then
    echo "Nothing has changed since last time, so there is nothing to publish."
    exit 0
  fi
else
  echo
  echo "Publishing these changes:"
  git -c core.quotepath=off diff --cached --name-status | sed -e 's/^A/  added  /' -e 's/^M/  changed/' -e 's/^D/  removed/' -e 's/^R[0-9]*/  renamed/'
  echo
  git commit --quiet -m "$MSG" || stop "Git couldn't save the changes (see above)."
fi

git push --quiet origin v4 || stop "GitHub didn't accept the push (see above). Your changes are saved on this Mac."
echo "Done. The live site updates in a minute or two."
