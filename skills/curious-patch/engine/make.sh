#!/usr/bin/env bash
# Curious Patch: build an episode end to end: voice -> word timings -> sound cues -> music + SFX mix -> picture -> <reel>/<name>.mp4
#   make.sh <reel-folder> [path/to/voiceover.mp3|wav|m4a | kokoro]
#   make.sh ~/reels/mom ~/Downloads/take.mp3   # your own recording (ElevenLabs export etc.)
#   make.sh ~/reels/mom                        # reuse audio/vo.wav
#   AUDIO_ONLY=1 make.sh ~/reels/mom           # remix the sound only, reuse the last picture
#   WORKERS=6 make.sh ...                      # parallel shot renders (default 4)
set -euo pipefail
ENGINE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KIT="$(cd "$ENGINE/../../../kit" && pwd)"; RS="$(cd "$ENGINE/../../roblox-story/engine" && pwd)"
DIR="$(cd "${1:?usage: make.sh <reel-folder> [voice file | kokoro]}" && pwd)"
VOICE="${2:-keep}"; WORKERS="${WORKERS:-4}"
PY="$KIT/.venv/bin/python"
[ -x "$PY" ] || { echo "voice tools missing: run  bash $KIT/setup.sh --voice"; exit 1; }
export NODE_PATH="$KIT/node_modules"
NAME="$(basename "$DIR")"
cd "$DIR"; mkdir -p audio web
# engine code: refresh the shared libraries, keep the reel's own shots.js
for f in lib.js rig.js env.js props.js ui.js fx.js main.js index.html; do cp "$ENGINE/web/$f" web/; done   # brand engine is always refreshed; shots.js is the episode's own
[ -d web/fonts ] || cp -R "$ENGINE/web/fonts" web/; cp "$ENGINE/web/fonts/"* web/fonts/
echo "== voice: $VOICE"
case "$VOICE" in
  keep)   [ -f audio/vo.wav ] || { echo "no audio/vo.wav: pass a voice file or 'kokoro'"; exit 1; } ;;
  kokoro) "$PY" "$RS/../../stick-figure/engine/tools/tts_kokoro.py" am_michael 1.1 && mv audio/vo_kokoro.wav audio/vo_raw.wav
          ffmpeg -nostdin -v error -y -i audio/vo_raw.wav -ac 1 -ar 44100 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" audio/vo.wav ;;
  *)      ffmpeg -nostdin -v error -y -i "$VOICE" -ac 1 -ar 44100 -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" audio/vo.wav ;;
esac
echo "== word timings + lip sync"
"$PY" "$RS/tools/align.py" audio/vo.wav
echo "== sound cues"
node "$ENGINE/tools/render.js" cues
echo "== music + sfx mix"
"$PY" "$RS/tools/audio.py"
if [ "${AUDIO_ONLY:-0}" != "1" ] || [ ! -f silent.mp4 ]; then
  N=$(python3 -c "import json;print(json.load(open('audio/cues.json'))['shots'])")
  echo "== rendering $N shots with $WORKERS workers"
  rm -rf seg; mkdir -p seg; pids=()
  for ((w = 0; w < WORKERS; w++)); do
    ids=""; for ((i = w; i < N; i += WORKERS)); do ids="${ids:+$ids,}$i"; done
    [ -n "$ids" ] && { node "$ENGINE/tools/render.js" segments "$ids" > "seg/log$w.txt" 2>&1 & pids+=($!); }
  done
  for p in "${pids[@]}"; do wait "$p"; done
  [ "$(ls seg/shot_??.mp4 2>/dev/null | wc -l | tr -d ' ')" -eq "$N" ] || { echo "a shot failed, see $DIR/seg/log*.txt"; exit 1; }
  for f in seg/shot_??.mp4; do echo "file '$PWD/$f'"; done > seg/list.txt
  ffmpeg -nostdin -v error -y -f concat -safe 0 -i seg/list.txt -c copy silent.mp4
fi
echo "== final mux"
ffmpeg -nostdin -v error -y -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a -c:v copy \
  -af "alimiter=limit=0.85:attack=2:release=60,loudnorm=I=-14:TP=-1.5:LRA=9" \
  -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$NAME.part.mp4"
mv "$NAME.part.mp4" "$NAME.mp4"
ffmpeg -nostdin -v error -y -i "$NAME.mp4" -vf "fps=1/2,scale=270:-1,tile=8x3" -frames:v 1 "$NAME.sheet.jpg"
echo "done: $DIR/$NAME.mp4"
