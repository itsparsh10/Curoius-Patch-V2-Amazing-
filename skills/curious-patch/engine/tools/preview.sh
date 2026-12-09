#!/usr/bin/env bash
# Silent motion preview of a reel/lab folder (no voice needed): renders every shot in parallel and concatenates.
#   cd <folder> && bash <skill>/engine/tools/preview.sh [out.mp4]        WORKERS=4 by default
#   FROM=0 TO=5 bash .../preview.sh first5.mp4                          only shots overlapping 0..5 s, then trimmed
set -euo pipefail
ENGINE="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"; KIT="$(cd "$ENGINE/../../../kit" && pwd)"
export NODE_PATH="$KIT/node_modules"; OUT="${1:-$(basename "$PWD").preview.mp4}"; WORKERS="${WORKERS:-4}"
for f in lib.js rig.js actions.js env.js camera.js world2.js props.js ui.js fx.js vfx.js main.js index.html; do cp "$ENGINE/web/$f" web/; done
mkdir -p web/fonts && cp "$ENGINE/web/fonts/"* web/fonts/
[ -f web/words.js ] || echo 'const WORDS=[];const VO_DUR=0;' > web/words.js; [ -f web/amp.js ] || echo 'const AMP=[];' > web/amp.js
mkdir -p audio; node "$ENGINE/tools/render.js" cues > /dev/null
N=$(python3 -c "import json;print(json.load(open('audio/cues.json'))['shots'])")
FROM="${FROM:-0}"; TO="${TO:-99999}"
 SCR="${TMPDIR:-/tmp}/curious-patch-seg/$(basename "$PWD")"; rm -rf seg "$SCR"; mkdir -p "$SCR"; ln -s "$SCR" seg; pids=()
for ((w = 0; w < WORKERS; w++)); do ids=""; for ((i = w; i < N; i += WORKERS)); do ids="${ids:+$ids,}$i"; done
  [ -n "$ids" ] && { node "$ENGINE/tools/render.js" segments "$ids" > "seg/log$w.txt" 2>&1 & pids+=($!); }; done
for p in "${pids[@]}"; do wait "$p"; done
for f in seg/shot_??.mp4; do echo "file '$PWD/$f'"; done > seg/list.txt
ffmpeg -nostdin -v error -y -f concat -safe 0 -i seg/list.txt -c copy "seg/all.mp4"
if [ "$FROM" != "0" ] || [ "$TO" != "99999" ]; then ffmpeg -nostdin -v error -y -ss "$FROM" -to "$TO" -i seg/all.mp4 -c:v libx264 -crf 18 -pix_fmt yuv420p "$OUT"; else mv seg/all.mp4 "$OUT"; fi
ffmpeg -nostdin -v error -y -i "$OUT" -vf "fps=2,scale=216:-1,tile=10x6:padding=4" -frames:v 1 "${OUT%.mp4}.sheet.jpg"
echo "preview: $PWD/$OUT"
