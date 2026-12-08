#!/usr/bin/env python3
"""Turns word timings into CAPTIONS for src/shots.js: 1 to 3 words per beat with optional Roblox keyword highlight.

    python3 captions.py <audio/vo.words.json>
"""
import json
import re
import sys

SMALL = {'a', 'an', 'the', 'at', 'to', 'of', 'in', 'on', 'and', 'or', 'but', 'for', 'with', 'by', 'it', 'is', 'like', 'as', 'so'}
HIGHLIGHT_GOLD = {'robux', 'rich', 'king', 'free', 'admin', 'dominus', 'million', 'hundred', 'day', 'win'}
HIGHLIGHT_RED = {'no', 'nooo', 'noooo', 'banned', 'quit', 'cost', 'costs', 'never', 'hacked', 'crash', 'stop'}
HIGHLIGHT_CYAN = {'roblox', 'npc', 'obby', 'jump', 'blink', 'subscribe', 'comment'}


def chunks(words, maxw=2, maxc=15):
    out, cur = [], []
    for i, w in enumerate(words):
        cur.append(w)
        text = ' '.join(x['w'] for x in cur)
        stop = re.search(r'[.,?!;:]$', w['w'])
        dangling = w['w'].lower() in SMALL and i + 1 < len(words) and len(cur) < maxw + 1
        if stop or ((len(cur) >= maxw or len(text) >= maxc) and not dangling):
            out.append(cur)
            cur = []
    if cur:
        out.append(cur)
    return out


def pick_color(text):
    tokens = set(re.findall(r'[a-z]+', text.lower()))
    if tokens & HIGHLIGHT_GOLD:
        return '#FACC15'
    if tokens & HIGHLIGHT_RED:
        return '#FF5252'
    if tokens & HIGHLIGHT_CYAN:
        return '#38BDF8'
    return '#FFFFFF'


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    words = json.load(open(sys.argv[1]))
    print('export const CAPTIONS = [')
    groups = chunks(words)
    for i, g in enumerate(groups):
        text = re.sub(r'[.,;:]+$', '', ' '.join(x['w'] for x in g)).replace("'", "\\'")
        col = pick_color(text)
        end = g[-1]['e'] + 0.35 if i == len(groups) - 1 else groups[i + 1][0]['s']
        print(f"  [{g[0]['s']:.2f}, '{text}', {end:.2f}, '{col}'],")
    print('];')
    print(f'export const DURATION = {words[-1]["e"] + 0.45:.2f};')


if __name__ == '__main__':
    main()
