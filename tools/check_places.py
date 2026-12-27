#!/usr/bin/env python3
"""Check that every photo is in the prefecture its place name says. Run after adding or renaming photos:
    python3 tools/check_places.py
For each photo (public/gallery/photos.json, names in public/places.json) it reports: no place name, a name that
doesn't end in a known prefecture or town (app/data/prefectures.json), a name without a position, and a GPS or
pin position outside the prefecture. The boxes in prefectures.json are rough, so a neighbour can slip through.
Photos it can't place are left off the prefecture cards. Exits with 1 when a name and a position disagree.
"""
import json, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent
read = lambda f: json.loads((ROOT / f).read_text())
PREF = read('app/data/prefectures.json')
FIND = {**{t: k for k, v in PREF.items() for t in v.get('towns', [])}, **{k: k for k in PREF}}


def prefecture(label):
    return next((FIND[s.strip()] for s in reversed(label.split(',')) if s.strip() in FIND), None)


def main():
    pl, photos = read('public/places.json'), read('public/gallery/photos.json')['photos']
    unnamed, notes, wrong = [], [], []
    for p in photos:
        name = pl.get(p['id']) or p['place']
        if name == 'Unplaced photo':
            unnamed.append(p['id']); continue
        pref, pin = prefecture(name), pl['_pins'].get(name)
        at = (p['lat'], p['lon']) if p.get('lat') is not None else pin
        if not pref:
            notes.append(f"{p['id']}: no prefecture known for \"{name}\". Add its town to app/data/prefectures.json")
        elif not at:
            notes.append(f"{p['id']}: \"{name}\" has no position in _pins (public/places.json)")
        elif 'box' not in PREF[pref]:
            notes.append(f"{p['id']}: add a box for {pref} to app/data/prefectures.json to check its position")
        else:
            s, n, w, e = PREF[pref]['box']
            if not (s <= at[0] <= n and w <= at[1] <= e):
                wrong.append(f"{p['id']}: \"{name}\" should be in {pref}, but its position is {at[0]}, {at[1]}")
    names = {pl.get(p['id']) for p in photos}
    notes += [f'app/data/visit.json: no photo is named "{n}", so its answer never shows' for n in read('app/data/visit.json') if n != '_about' and n not in names]
    notes += [f'app/data/forecast.json: no photo is named "{n}", so its dates for the year never show there' for r in read('app/data/forecast.json')['rows'] for n in r['places'] if n not in names]
    print(f'{len(photos)} photos, {len(wrong)} in the wrong prefecture')
    for line in wrong + notes:
        print(' ', line)
    if unnamed:
        print(f'  {len(unnamed)} without a place name: ' + ', '.join(unnamed))
    sys.exit(bool(wrong))


main()
