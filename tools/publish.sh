#!/bin/bash
# Puts a released version of the game on the site, with the page from main.
#   tools/publish.sh v1.1.0         fetches that version's zips from the game's private releases, locks them
#                                   with the current code and puts the site online
#   tools/publish.sh v1.0.0         the same command with an older version undoes an update
#   tools/publish.sh --dry v1.1.0   does everything except go online, on any branch, and leaves the site in /tmp
# gh-pages holds one commit that is replaced each time, so old builds do not pile up.
set -e
cd "$(dirname "$0")/.."
GAME=Tonkel/barnacle-bay
stop() { echo "Stopped: $1"; exit 1; }
[ "$1" = --dry ] && { DRY=1; shift; }
TAG=$1; [[ "$TAG" =~ ^v[0-9] ]] || stop "say which version, like: tools/publish.sh v1.1.0"
[ -s downloads/CODE.txt ] || stop "downloads/CODE.txt is missing, and locking without it would make a new code that nobody has. Put it back, or run: node tools/lock.mjs new"
if [ -z "$DRY" ]; then
  [ "$(git branch --show-current)" = main ] || stop "the live site is published from main."
  [ -z "$(git status --porcelain)" ] || stop "there are uncommitted changes."
fi
T=$(mktemp -d); trap 'rm -rf "$T"' EXIT; mkdir "$T/zips" "$T/site"
gh release download "$TAG" -R "$GAME" -D "$T/zips" -p 'BarnacleBay-*.zip' || stop "could not fetch $TAG from $GAME."
[ -f "$T/zips/BarnacleBay-Windows.zip" ] && [ -f "$T/zips/BarnacleBay-Mac.zip" ] || stop "release $TAG does not hold both zips."
mv "$T"/zips/*.zip downloads/
VERSION=$TAG node tools/lock.mjs > /dev/null   # it prints the code, which should not end up in a log
cp -R index.html unlock.js LICENSE.txt media locked "$T/site/"; touch "$T/site/.nojekyll"
if grep -rqF "$(cat downloads/CODE.txt)" "$T/site" || find "$T/site" -name '*.zip' | grep -q .; then stop "the code or a plain zip is in the site files."; fi
if [ -n "$DRY" ]; then
  D=/tmp/barnacle-bay-site-dry; rm -rf "$D"; mv "$T/site" "$D"
  echo "Not published. To look at $TAG: python3 -m http.server 8147 -d $D, then http://localhost:8147"; exit
fi
URL=$(git remote get-url origin); N=$(git config user.name); M=$(git config user.email)
git -C "$T/site" init -q -b gh-pages
git -C "$T/site" add -A
git -C "$T/site" -c user.name="$N" -c user.email="$M" commit -q -m "Publish $TAG"
git -C "$T/site" push -q --force "$URL" gh-pages
LIVE=$(gh api "repos/{owner}/{repo}/pages" -q .html_url)
echo "Pushed $TAG. Waiting for $LIVE to change."
for i in $(seq 40); do
  sleep 10
  curl -fsS "${LIVE}locked/manifest.json?$i$RANDOM" | cmp -s - locked/manifest.json && { echo "$TAG is live."; exit; }
done
stop "the site has not changed after 7 minutes. Look at this repository's Pages settings on GitHub."
