#!/usr/bin/env bash
# Shot-by-shot contact sheet: one still per shot at 60% of its length, numbered, + mobile-size check sheet.
#   cd <episode> && bash <skill>/engine/tools/shotsheet.sh      -> <name>.shots.jpg (+ <name>.shots_mobile.jpg)
set -euo pipefail
ENGINE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; KIT="$(cd "$ENGINE/../../../kit" && pwd)"; export NODE_PATH="$KIT/node_modules"
for f in lib.js rig.js actions.js env.js camera.js world2.js props.js ui.js fx.js vfx.js main.js index.html; do cp "$ENGINE/web/$f" web/; done
mkdir -p web/fonts audio && cp "$ENGINE/web/fonts/"* web/fonts/
node "$ENGINE/tools/render.js" spans > /dev/null
TIMES=$(python3 -c "import json;print(','.join(f'{a+(b-a)*.6:.2f}' for a,b in json.load(open('audio/spans.json'))))")
rm -rf stills; node "$ENGINE/tools/render.js" stills "$TIMES"
N=$(basename "$PWD")
rm -rf stills/seq; mkdir -p stills/seq; i=0; for t in ${TIMES//,/ }; do cp "$(printf 'stills/s_%.2f.jpg' "$t")" "$(printf 'stills/seq/%03d.jpg' $i)"; i=$((i+1)); done
ffmpeg -v error -y -i 'stills/seq/%03d.jpg' -vf "scale=300:-1,tile=11x3:padding=6:color=0xF4EFE6" -frames:v 1 "$N.shots.jpg"
ffmpeg -v error -y -i 'stills/seq/%03d.jpg' -vf "scale=180:-1,tile=11x3:padding=4:color=0x111111" -frames:v 1 "$N.shots_mobile.jpg"
node "$ENGINE/tools/qa.js"
echo "$PWD/$N.shots.jpg"
