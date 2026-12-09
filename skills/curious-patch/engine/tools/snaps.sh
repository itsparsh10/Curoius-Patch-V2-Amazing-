#!/usr/bin/env bash
# One labelled still per beat of timeline.json -> snaps/<id>.jpg + <name>.snaps.jpg (contact sheet for the QA gate)
#   cd <episode> && bash <skill>/engine/tools/snaps.sh
set -euo pipefail
ENGINE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; KIT="$(cd "$ENGINE/../../../kit" && pwd)"
export NODE_PATH="$KIT/node_modules"
for f in lib.js rig.js actions.js env.js camera.js world2.js props.js ui.js fx.js vfx.js main.js index.html; do cp "$ENGINE/web/$f" web/; done
mkdir -p web/fonts && cp "$ENGINE/web/fonts/"* web/fonts/
TIMES=$(python3 -c "import json;print(','.join(str(b.get('snap',(b['t0']+b['t1'])/2)) for b in json.load(open('timeline.json'))['beats']))")
IDS=$(python3 -c "import json;print(' '.join(b['id'] for b in json.load(open('timeline.json'))['beats']))")
rm -rf stills; node "$ENGINE/tools/render.js" stills "$TIMES"
mkdir -p snaps; i=0; set -- $IDS
for t in ${TIMES//,/ }; do f=$(printf "stills/s_%.2f.jpg" "$t"); cp "$f" "snaps/$(printf %02d $i)_$1.jpg"; i=$((i+1)); shift; done
ffmpeg -v error -y -pattern_type glob -i 'snaps/*.jpg' -vf "scale=360:-1,tile=7x2:padding=8:color=0xF4EFE6" -frames:v 1 "$(basename "$PWD").snaps.jpg"
echo "snaps: $PWD/snaps   sheet: $PWD/$(basename "$PWD").snaps.jpg"
