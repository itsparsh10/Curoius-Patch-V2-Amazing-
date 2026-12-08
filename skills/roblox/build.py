#!/usr/bin/env python3
"""/roblox: spec.json -> Roblox-style 3D studded world + animated CAST characters (1080x1920, 4 s).

    python3 build.py <spec.json> [--snap 2.9]
"""
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parents[1] / 'kit'))
import anim  # noqa: E402

DEFAULTS = {
    'lines': ['block by block', 'ROBLOX!'],
    'character': 'hero_gamer',
    'partner': None,
    'dog': True,
    'pose': 'asym_point_wave',
    'expr': 'happy',
    'payoff_pose': 'celebrate_arms_up',
    'payoff_expr': 'star',
    'prop': None,
    'robux': 1000,
}


def check(spec):
    if not isinstance(spec['lines'], list) or not 1 <= len(spec['lines']) <= 2:
        sys.exit('spec: "lines" takes 1 or 2 short lines of text')
    if len(spec['lines'][0]) > 18:
        print('note: line one over ~18 characters runs off the frame at this size; shorten it')
    if len(spec['lines']) > 1 and len(spec['lines'][1]) > 10:
        print('note: line two is big (146 px); over ~10 characters it runs off the frame')


def main():
    args = sys.argv[1:]
    if not args or args[0] in ('-h', '--help'):
        sys.exit(f'usage: {Path(sys.argv[0]).name} <spec.json> [--snap 1.5,2.9]')
    spec_path = Path(args[0]).resolve()
    snap = [float(x) for x in args[args.index('--snap') + 1].split(',')] if '--snap' in args else None

    anim.check_setup(three=True)
    spec = anim.load_spec(spec_path, DEFAULTS)
    check(spec)
    dur = 4.0 + float(spec.get('hold', 0))
    out = Path(spec['out']) if spec.get('out') else spec_path.with_suffix('.mp4')
    if not out.is_absolute():
        out = spec_path.parent / out
    template = (spec_path.parent / spec['template']).resolve() if spec.get('template') else HERE / 'template.html'
    work = spec_path.parent / '.work' / out.stem

    anim.prepare(template, spec, dur, work, three=True)
    for js_name in ('roblox_rig.js', 'roblox_world.js'):
        anim.link(HERE / 'engine' / 'src' / js_name, work / 'src' / js_name)

    if snap:
        anim.snapshots(work, snap, out.with_suffix('.snaps'))
        return
    anim.render(work, out)
    sh = out.with_suffix('.sheet.jpg')
    anim.sheet(out, sh)
    print(f'done: {out}\nsheet: {sh}')


if __name__ == '__main__':
    main()
