#!/usr/bin/env bash
# End-to-end Roblox story reel builder:
#   make.sh <reel-folder> [kokoro | path/to/voiceover.m4a]
set -euo pipefail
ENGINE="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
KIT="$(cd "$ENGINE/../../../kit" && pwd)"
STICK_TTS="$ENGINE/../../stick-figure/engine/tools/tts_kokoro.py"
DIR="$(cd "${1:?usage: make.sh <reel-folder> [kokoro|file]}" && pwd)"
VOICE="${2:-keep}"
PY="$KIT/.venv/bin/python"
[ -x "$PY" ] || { echo "voice tools missing: run bash $KIT/setup.sh --voice"; exit 1; }
export NODE_PATH="$KIT/node_modules"
NAME="$(basename "$DIR")"
cd "$DIR"; mkdir -p audio

# Ensure local links to three.js + fonts exist inside the reel folder
mkdir -p vendor/three
ln -sfn "$KIT/node_modules/three/build/three.module.js" vendor/three/three.module.js
ln -sfn "$KIT/fonts" fonts

echo "== voice: $VOICE"
case "$VOICE" in
  keep)
    [ -f audio/vo.wav ] || {
      [ -f audio/vo_kokoro.wav ] || "$PY" "$STICK_TTS" am_michael 1.15
      cp audio/vo_kokoro.wav audio/vo.wav
    } ;;
  kokoro)
    "$PY" "$STICK_TTS" am_michael 1.15
    cp audio/vo_kokoro.wav audio/vo.wav ;;
  *)
    ffmpeg -v error -y -i "$VOICE" -ac 1 -ar 44100 audio/vo.wav ;;
esac

ffmpeg -v error -y -i audio/vo.wav -af "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse" audio/vo_trim.wav && mv audio/vo_trim.wav audio/vo.wav

echo "== word timings + lip-sync envelope"
"$PY" "$KIT/words.py" audio/vo.wav script.json > audio/words_log.txt
"$PY" "$ENGINE/audio_env.py" audio/vo.wav audio/amp.json

echo "== audio mix"
"$PY" "$ENGINE/audio_mix.py" audio/vo.wav audio/mix.wav

if [ "${AUDIO_ONLY:-0}" != "1" ] || [ ! -f silent.mp4 ]; then
  echo "== rendering video"
  node "$ENGINE/render.mjs" video silent.mp4 30
fi

echo "== mux & scale to 1080x1920 (-14 LUFS)"
ffmpeg -v error -y -i silent.mp4 -i audio/mix.wav -map 0:v -map 1:a \
  -vf "scale=1080:1920:flags=lanczos" -c:v libx264 -crf 17 -pix_fmt yuv420p \
  -af "apad,loudnorm=I=-14:TP=-1.5:LRA=9" -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "$NAME.part.mp4"
mv "$NAME.part.mp4" "$NAME.mp4"
python3 "$KIT/anim.py" sheet "$NAME.mp4" "$NAME.sheet.jpg" 6
echo "done: $DIR/$NAME.mp4"
