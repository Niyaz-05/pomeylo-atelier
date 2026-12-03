#!/bin/sh
# sh tools/publish.sh <lesson>...   builds each lesson and publishes it as the Vercel project <lesson>-atelier.
cd "$(dirname "$0")/.." || exit 1
for l in "$@"; do
  npm run build "$l" >/dev/null 2>&1 || { echo "$l: build failed"; continue; }
  (
    cd "dist/$l" || exit 1
    for go in 1 2 3; do
      { [ -f .vercel/project.json ] || timeout 120 vercel link --yes --project "$l-atelier" --scope niyaz-khans-projects </dev/null >/dev/null 2>&1; } &&
        timeout 300 vercel deploy --prod --yes --scope niyaz-khans-projects </dev/null >"../deploy-$l.log" 2>&1 && { echo "$l: published"; break; }
      echo "$l: try $go failed"
    done
    rm -f .env.local
  )
  grep -a -oE "https://$l-atelier(-[a-z]+)?\.vercel\.app" "dist/deploy-$l.log" | sort -u | while read -r u; do echo "$l $u $(curl -s -L --max-time 30 "$u" | grep -o '<title>[^<]*' | sed 's/<title>//')"; done
done
