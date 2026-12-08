#!/usr/bin/env python3
"""Mixes audio/vo.wav with a light procedural Roblox-style plucked underscore + optional cues -> audio/mix.wav."""
import json
import os
import sys
import numpy as np
import soundfile as sf

SR = 44100


def make_pluck(freq, dur=0.22):
    t = np.linspace(0, dur, int(SR * dur), endpoint=False)
    env = np.exp(-t * 18.0) * (1.0 - np.exp(-t * 220.0))
    wave = 0.65 * np.sin(2 * np.pi * freq * t) + 0.25 * np.sin(4 * np.pi * freq * t) + 0.1 * np.sin(6 * np.pi * freq * t)
    return (wave * env).astype(np.float32)


def build_music(dur_sec):
    n = int(np.ceil(dur_sec * SR))
    out = np.zeros(n, dtype=np.float32)
    # Playful C-major pentatonic bounce pattern at ~136 BPM (eighth note = 0.2206s)
    notes = [523.25, 659.25, 783.99, 659.25, 587.33, 659.25, 783.99, 1046.50]
    step = 0.2206
    t = 0.0
    idx = 0
    while t < dur_sec - 0.1:
        pluck = make_pluck(notes[idx % len(notes)], 0.20)
        s0 = int(t * SR)
        s1 = min(n, s0 + len(pluck))
        out[s0:s1] += pluck[:s1 - s0] * 0.055
        t += step
        idx += 1
    return out


def make_sfx(kind):
    if kind == 'clink':
        t = np.linspace(0, 0.28, int(SR * 0.28), endpoint=False)
        return ((np.sin(2 * np.pi * 1568 * t) + 0.5 * np.sin(2 * np.pi * 2349 * t)) * np.exp(-t * 16) * 0.35).astype(np.float32)
    if kind == 'pop':
        t = np.linspace(0, 0.10, int(SR * 0.10), endpoint=False)
        f = 320 + 680 * (t / 0.10)
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 28) * 0.35).astype(np.float32)
    if kind == 'slam':
        t = np.linspace(0, 0.26, int(SR * 0.26), endpoint=False)
        f = 150 * np.exp(-t * 10) + 45
        return (np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 12) * 0.45).astype(np.float32)
    return np.zeros(0, dtype=np.float32)


def mix_audio(vo_path='audio/vo.wav', out_path='audio/mix.wav', cues_path='audio/cues.json'):
    vo, sr = sf.read(vo_path, dtype='float32')
    if vo.ndim > 1:
        vo = vo.mean(axis=1)
    if sr != SR:
        # Resample linearly if needed
        x_old = np.linspace(0, 1, len(vo))
        x_new = np.linspace(0, 1, int(len(vo) * SR / sr))
        vo = np.interp(x_new, x_old, vo).astype(np.float32)
    pad = int(0.45 * SR)
    total = len(vo) + pad
    vo_pad = np.zeros(total, dtype=np.float32)
    vo_pad[:len(vo)] = vo

    music = build_music(total / SR)
    # Duck music smoothly where voice is active
    hop = SR // 30
    env = np.zeros(total, dtype=np.float32)
    for i in range(0, total, hop):
        seg = vo_pad[i:i + hop]
        rms = float(np.sqrt(np.mean(seg * seg))) if len(seg) else 0.0
        env[i:i + hop] = 0.38 if rms > 0.02 else 1.0
    mix = vo_pad + music * env

    if os.path.exists(cues_path):
        for cue in json.load(open(cues_path)):
            s0 = int(float(cue.get('t', 0)) * SR)
            sfx = make_sfx(cue.get('sfx', 'pop'))
            if 0 <= s0 < total and len(sfx):
                s1 = min(total, s0 + len(sfx))
                mix[s0:s1] += sfx[:s1 - s0]

    peak = float(np.max(np.abs(mix))) if len(mix) else 1.0
    if peak > 0.95:
        mix = mix * (0.95 / peak)
    sf.write(out_path, mix, SR)
    print(f'wrote {out_path} ({len(mix)/SR:.2f}s)')


if __name__ == '__main__':
    vo = sys.argv[1] if len(sys.argv) > 1 else 'audio/vo.wav'
    out = sys.argv[2] if len(sys.argv) > 2 else 'audio/mix.wav'
    mix_audio(vo, out)
