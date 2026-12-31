#!/bin/bash
# Puts the page and the locked downloads online. Run tools/lock.mjs first if the zips or the code changed.
# gh-pages holds one commit that is replaced each time, so old builds do not pile up.
set -e
cd "$(dirname "$0")/.."
[ -f locked/manifest.json ] || { echo "Run: node tools/lock.mjs"; exit 1; }
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT
cp -R index.html unlock.js LICENSE.txt media locked "$T/"; touch "$T/.nojekyll"
if grep -rqF "$(cat downloads/CODE.txt)" "$T" || find "$T" -name '*.zip' | grep -q .; then echo "Refusing: the code or a plain zip is in the site files"; exit 1; fi
URL=$(git remote get-url origin); N=$(git config user.name); M=$(git config user.email)
git -C "$T" init -q -b gh-pages
git -C "$T" add -A
git -C "$T" -c user.name="$N" -c user.email="$M" commit -q -m "Publish the site"
git -C "$T" push -q --force "$URL" gh-pages
echo "Pushed. It takes a minute or two to appear."
