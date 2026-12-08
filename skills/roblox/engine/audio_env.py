#!/usr/bin/env python3
"""Extracts 30 fps speech RMS amplitude envelope [0..1] from audio/vo.wav into audio/amp.json for 3D lip-sync."""
import json
import subprocess
import sys
import numpy as np

SR = 16000
FPS = 30


def extract_amp(wav_path, out_path):
    raw = subprocess.run(
        ['ffmpeg', '-v', 'error', '-i', wav_path, '-f', 'f32le', '-ac', '1', '-ar', str(SR), '-'],
        capture_output=True, check=True
    ).stdout
    a = np.frombuffer(raw, dtype=np.float32)
    hop = SR // FPS
    n_frames = max(1, int(np.ceil(len(a) / hop)))
    amps = []
    for i in range(n_frames):
        seg = a[i * hop:(i + 1) * hop]
        rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        amps.append(rms)
    arr = np.array(amps, dtype=np.float32)
    peak = float(np.percentile(arr, 96)) if len(arr) else 1.0
    peak = max(peak, 1e-4)
    norm = np.clip(arr / peak, 0.0, 1.0)
    # Smooth slightly across 2 frames so mouth opens naturally without jitter
    sm = np.convolve(norm, [0.25, 0.5, 0.25], mode='same')
    out = [round(float(x), 3) for x in sm]
    with open(out_path, 'w') as f:
        json.dump(out, f)
    print(f'wrote {len(out)} lip-sync frames ({len(out)/FPS:.2f}s) -> {out_path}')


if __name__ == '__main__':
    wav = sys.argv[1] if len(sys.argv) > 1 else 'audio/vo.wav'
    out = sys.argv[2] if len(sys.argv) > 2 else 'audio/amp.json'
    extract_amp(wav, out)
