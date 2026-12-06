#!/usr/bin/env bash
# Build and publish dist/ to the gh-pages branch (GitHub Pages source).
set -euo pipefail
cd "$(dirname "$0")"
npm run build
touch dist/.nojekyll
tmp=$(mktemp -d)
cp -R dist/. "$tmp"
cd "$tmp"
git init -q -b gh-pages
git add -A
git -c user.name="Prajwal Saggurthi" -c user.email="PrajwalSaggurthi@users.noreply.github.com" commit -q -m "Deploy $(date -u +%Y-%m-%dT%H:%MZ)"
git push -q -f https://github.com/PrajwalSaggurthi/PrajwalSaggurthi.github.io.git gh-pages
cd - >/dev/null
rm -rf "$tmp"
echo "Deployed to https://prajwalsaggurthi.github.io/"
