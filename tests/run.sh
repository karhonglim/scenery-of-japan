#!/bin/sh
# Runs every browser check against one address and prints each one's last lines.
#   tests/run.sh http://localhost:8822/scenery-of-japan/
# Screenshots and full logs go to $OUT (default /tmp/site-checks/).
U=${1:-https://karhonglim.github.io/scenery-of-japan/}
T=$(cd "$(dirname "$0")" && pwd)
OUT=${OUT:-/tmp/site-checks/}; export OUT; mkdir -p "$OUT"; cd "$OUT" || exit 1
echo "== full (63 checks; on a local copy the clipboard and old-address checks fail, and the 404 ones too unless the server sends 404.html)"
SITE=$U timeout 600 node "$T/full.js" > full.out 2>&1; echo "$(grep -c '^PASS' full.out) passed"; grep -v '^PASS' full.out
for t in dim book pile peek shift story wreq avif trip map search seasons pages where ask swipe wheel forecast taps; do
  echo "== $t"; timeout 300 node "$T/$t.js" "$U" > "$t.out" 2>&1; tail -n 4 "$t.out"
done
