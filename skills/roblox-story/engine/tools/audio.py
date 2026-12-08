#!/usr/bin/env python3
"""Music + SFX + voice mix for a reel folder (run from the reel folder).
Reads audio/vo.wav and audio/cues.json ([[time, name, gain], ...] from render.js cues), writes audio/mix.wav.
Every sound is synthesised here; add a new SFX by adding a function to SFX.
Env: MUSIC=0.0..1 (default .2) sets the music level, BPM (default 124).
"""
import json, os
import numpy as np, soundfile as sf
from scipy import signal
SR = 44100
rng = np.random.default_rng(7)
T = lambda n: np.arange(n) / SR
def bp(x, lo, hi, o=2): b, a = signal.butter(o, [lo / (SR / 2), min(hi / (SR / 2), .99)], 'band'); return signal.lfilter(b, a, x)
def lp(x, f, o=2): b, a = signal.butter(o, min(f / (SR / 2), .99), 'low'); return signal.lfilter(b, a, x)
def hp(x, f, o=2): b, a = signal.butter(o, f / (SR / 2), 'high'); return signal.lfilter(b, a, x)
def noise(d): return rng.standard_normal(int(d * SR))
def sweep(f0, f1, d, shape='sin'):
    n = int(d * SR); f = np.geomspace(f0, f1, n); ph = 2 * np.pi * np.cumsum(f) / SR
    return np.sin(ph) if shape == 'sin' else signal.square(ph) * .5
def env(n, a=.004, rel=8.0): t = T(n); return np.minimum(1, t / max(a, 1e-4)) * np.exp(-t * rel)
def tone(f, d, rel=8, harm=(1,), a=.003):
    n = int(d * SR); t = T(n); x = sum(np.sin(2 * np.pi * f * (k + 1) * t) * h for k, h in enumerate(harm)); return x * env(n, a, rel)
def mix(*parts):
    n = max(len(p) for p in parts); o = np.zeros(n)
    for p in parts: o[:len(p)] += p
    return o
def delay(x, at): return np.concatenate([np.zeros(int(at * SR)), x])
# ---------------- SFX ----------------
def s_pop(): x = sweep(400, 1400, .09) * env(int(.09 * SR), .002, 30); return x * .8
def s_whoosh(): d = .38; x = noise(d); k = np.sin(np.pi * np.linspace(0, 1, len(x))) ** 2; return (bp(x, 400, 1800) * (1 - np.linspace(0, 1, len(x))) + bp(x, 1800, 7000) * np.linspace(0, 1, len(x))) * k * 1.4
def s_whooshUp(): return s_whoosh()[::-1] * .8
def s_thud(f=70, d=.35): n = int(d * SR); t = T(n); f_ = f * (1 + 2 * np.exp(-t * 30)); return np.sin(2 * np.pi * np.cumsum(f_) / SR) * np.exp(-t * 10) + lp(noise(d), 600) * np.exp(-t * 40) * .5
def s_impact(): return mix(s_thud(55, .6) * 1.1, hp(noise(.3), 1500) * env(int(.3 * SR), .001, 25) * .5, delay(s_boom_tail(), .02))
def s_boom_tail(): d = .8; return lp(noise(d), 300) * env(int(d * SR), .01, 5) * .6
def s_coin(f=1975):
    return mix(tone(f, .12, 25, (1, .3)), delay(tone(f * 1.335, .5, 7, (1, .35, .1)), .07)) * .5
def s_coins():
    o = np.zeros(int(1.4 * SR))
    for i in range(14): c = s_coin(1800 + (i % 5) * 140); st = int((i * .07 + rng.random() * .03) * SR); o[st:st + len(c)] += c[:len(o) - st] * (1 - i / 18)
    return o
def s_cash():  # register "ka-ching"
    bell = mix(*[delay(tone(f, .9, 4, (1, .5, .25)), i * .05) for i, f in enumerate([1568, 2093, 2637])]) * .35
    clunk = hp(noise(.08), 1000) * env(int(.08 * SR), .001, 50) * .6
    return mix(clunk, delay(bell, .06))
def s_boing(): n = int(.5 * SR); t = T(n); f = 180 * (1 + .5 * np.sin(2 * np.pi * 11 * t) * np.exp(-t * 4)) * (1 + t * 1.5); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 5) * .7
def s_title(): return mix(s_thud(80, .3) * .7, delay(mix(*[delay(tone(f, .5, 6, (1, .4)), i * .06) for i, f in enumerate([523, 659, 784, 1047])]) * .3, .02))
def s_slowmo(): n = int(1.2 * SR); x = sweep(500, 90, 1.2) * np.exp(-T(n) * 1.5) + lp(noise(1.2), 400) * .3; return x * .5 * np.minimum(1, T(n) / .05)
def s_chalk():
    o = np.zeros(int(.9 * SR))
    for i in range(3): x = bp(noise(.18), 2500, 7000) * np.sin(np.pi * np.linspace(0, 1, int(.18 * SR))) * .5; st = int(i * .25 * SR); o[st:st + len(x)] += x
    return o
def s_click(): return hp(noise(.03), 2000) * env(int(.03 * SR), .0005, 120) + tone(3000, .03, 120) * .4
def s_purchase(): return mix(s_cash(), delay(s_sparkle() * .7, .1))
def s_sparkle(): return mix(*[delay(tone(f, .45, 8, (1, .3)), i * .045) for i, f in enumerate([2093, 2637, 3136, 3951, 4186])]) * .35
def s_ding(): return tone(1318, 1.0, 4, (1, .4, .2)) * .5
def s_glitch():
    d = .7; n = int(d * SR); x = signal.square(2 * np.pi * np.cumsum(np.repeat(rng.uniform(120, 900, 30), n // 30 + 1)[:n]) / SR) * .3
    gate = np.repeat(rng.random(40) > .3, n // 40 + 1)[:n]; return (x + bp(noise(d), 1000, 6000) * .4) * gate * np.exp(-T(n) * 1.5)
def s_crash(): return mix(s_thud(60, .4), hp(noise(.5), 800) * env(int(.5 * SR), .002, 9) * .5, delay(s_thud(90, .2) * .5, .12))
def s_stamp(): return mix(s_thud(90, .25) * 1.2, hp(noise(.1), 500) * env(int(.1 * SR), .001, 40) * .6)
def s_unplug(): return mix(tone(240, .12, 30) * .6, hp(noise(.05), 1500) * env(int(.05 * SR), .001, 80), delay(sweep(800, 120, .25) * env(int(.25 * SR), .002, 10) * .4, .05))
def s_error(): return mix(signal.square(2 * np.pi * 220 * T(int(.18 * SR))) * env(int(.18 * SR), .002, 8) * .25, delay(signal.square(2 * np.pi * 165 * T(int(.3 * SR))) * env(int(.3 * SR), .002, 6) * .25, .18))
def s_sad():  # trombone wah-wah
    o = []
    for i, (f, d) in enumerate([(233, .3), (220, .3), (208, .3), (196, .8)]):
        n = int(d * SR); t = T(n); v = 1 + .02 * np.sin(2 * np.pi * 6 * t) * (t > .2); x = signal.sawtooth(2 * np.pi * np.cumsum(f * v) / SR); x = lp(x, 900) * np.minimum(1, t / .03) * np.minimum(1, (d - t) / .05); o.append(x)
    return np.concatenate(o) * .3
def s_crunch(): o = np.zeros(int(.35 * SR)); [o.__setitem__(slice(int(i * .06 * SR), int(i * .06 * SR) + int(.05 * SR)), bp(noise(.05), 800, 5000) * env(int(.05 * SR), .001, 60)) for i in range(5)]; return o * .9
def s_record(): n = int(.5 * SR); return (bp(noise(.5), 300, 3000) * .5 + sweep(900, 200, .5) * .3) * np.exp(-T(n) * 4)
def s_doorSlam(): return mix(s_thud(50, .5) * 1.2, delay(hp(noise(.08), 1200) * env(int(.08 * SR), .001, 50) * .4, .01))
SFX = {k[2:]: v for k, v in globals().items() if k.startswith('s_')}
# ---------------- music: bouncy game-lobby loop ----------------
def midi(m): return 440 * 2 ** ((m - 69) / 12)
def pluck(m, d, bright=.6):
    n = int(d * SR); t = T(n); f = midi(m); x = np.sin(2 * np.pi * f * t) + bright * .4 * np.sin(2 * np.pi * f * 2 * t) + bright * .2 * np.sin(2 * np.pi * f * 3 * t)
    return x * env(n, .003, 6)
def marimba(m, d=.4): n = int(d * SR); t = T(n); f = midi(m); return (np.sin(2 * np.pi * f * t) + .25 * np.sin(2 * np.pi * f * 4 * t) * np.exp(-t * 30)) * env(n, .002, 9)
def kick(): n = int(.25 * SR); t = T(n); f = 50 * (1 + 3 * np.exp(-t * 40)); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 14)
def hat(): return hp(noise(.05), 7000) * env(int(.05 * SR), .001, 70) * .35
def clap(): return bp(noise(.15), 900, 4000) * env(int(.15 * SR), .002, 22) * .6
def music(dur, bpm):
    beat = 60 / bpm; out = np.zeros(int((dur + 2) * SR))
    def put(x, t, g=1.0):
        i = int(t * SR); j = min(len(out), i + len(x));
        if i < len(out): out[i:j] += x[:j - i] * g
    prog = [(48, [60, 64, 67]), (43, [59, 62, 67]), (45, [60, 64, 69]), (41, [60, 65, 69])]   # C G Am F
    mel = [72, 76, 79, 76, 74, 79, 77, 74, 72, 76, 81, 79, 77, 76, 74, 71]
    t, bar = 0.0, 0
    while t < dur:
        root, ch = prog[bar % 4]
        for b in range(4):
            tb = t + b * beat
            put(kick(), tb, .55 if b % 2 == 0 else .35); put(hat(), tb + beat / 2, 1)
            if b % 2 == 1: put(clap(), tb, .5)
            put(pluck(root - 12 + (7 if b == 2 else 0), beat * .9, .8), tb, .5)
            for k, m in enumerate(ch): put(pluck(m, beat * .45, .3), tb + beat / 2, .12)
        for k in range(8):
            if (bar + k) % 3 != 2: put(marimba(mel[(bar * 4 + k) % 16], .35), t + k * beat / 2, .22)
        t += 4 * beat; bar += 1
    return out
# ---------------- mix ----------------
vo, vsr = sf.read('audio/vo.wav')
if vo.ndim > 1: vo = vo.mean(1)
if vsr != SR: vo = signal.resample_poly(vo, SR, vsr)
C = json.load(open('audio/cues.json'))
dur = C['dur']; N = int((dur + .3) * SR)
VO = np.zeros(N); VO[:min(N, len(vo))] = vo[:N]; VO = hp(VO, 80); VO = VO / (np.max(np.abs(VO)) + 1e-9) * .9
fx = np.zeros(N); cache = {}
for t, name, g in C['cues']:
    if name not in SFX: print('unknown sfx', name); continue
    x = cache.setdefault(name, SFX[name]()); x = x / (np.max(np.abs(x)) + 1e-9)
    i = int(max(0, t) * SR); j = min(N, i + len(x)); fx[i:j] += x[:j - i] * g
M = music(dur, float(os.environ.get('BPM', 124)))[:N]
M = M / (np.max(np.abs(M)) + 1e-9)
venv = lp(np.abs(VO), 5); duck = 1 - .5 * np.clip(venv / .04, 0, 1)
fade = np.minimum(1, T(N) / .3) * np.minimum(1, (N / SR - T(N)) / .6)
out = VO + M * float(os.environ.get('MUSIC', .2)) * duck * fade + fx * .42
out = out / (np.max(np.abs(out)) + 1e-9) * .9
sf.write('audio/mix.wav', np.stack([out, out], 1), SR)
print(f'mix: {len(C["cues"])} cues, {dur:.2f} s')
