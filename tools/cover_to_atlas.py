#!/usr/bin/env python3
"""Put cover photos that the atlas doesn't have into the atlas (map, search, colour wheel, place pages).

    python3 tools/cover_to_atlas.py     # then: tools/avif.py, tools/share_pages.py, tools/og_pages.py

For each photo in COVERS it makes the three sizes in public/gallery/ and adds (or updates) its entry in
public/gallery/photos.json. Run it again after a new atlas export, which replaces photos.json.
Each photo's place name, and the map position of that name, are in public/places.json.

taken: when the photo was taken in Japan time, 'YYYY-MM-DD HH:MM', from the original file. Leave it None
when it isn't known: the photo then shows only its season, never a made-up date.
"""
import json, math
from datetime import datetime, timedelta, timezone
from pathlib import Path
from PIL import Image

PUB = Path(__file__).resolve().parent.parent / 'public'
JST = timezone(timedelta(hours=9))
# id: (cover photo, taken, camera details from the original)
COVERS = {
    'coverjufukuji': ('spring/4-sakura-temple-gate', '2026-03-07 09:22',
                      {'cam': 'FUJIFILM X-T5', 'lens': 'XF70-300mmF4-5.6 R LM OIS WR', 'f': 7.1, 'exp': 1 / 150, 'iso': 125, 'fl': 87.5, 'fl35': 131}),
    # its original says 1 November 2026, which would move it from summer to autumn: waiting for the owner's choice
    'coveryuragawa': ('summer/3-train-red-bridge', None, {}),
    'covernarai': ('autumn/1-post-town-autumn', '2026-11-08 07:58',
                      {'cam': 'FUJIFILM X-T5', 'lens': 'XF70-300mmF4-5.6 R LM OIS WR', 'f': 8, 'exp': 1 / 25, 'iso': 200, 'fl': 75.4, 'fl35': 113}),
    'coverkiyomizu': ('autumn/2-kiyomizu-light-up', '2026-11-28 21:38',
                      {'cam': 'FUJIFILM X-T5', 'lens': 'SIGMA 10-18mm F2.8 DC DN | Contemporary 023', 'f': 2.8, 'exp': 0.6, 'iso': 2500, 'fl': 12.2, 'fl35': 18}),
    'coveryusaitei': ('autumn/3-maple-round-windows', '2026-11-28 14:43',
                      {'cam': 'FUJIFILM X-T5', 'lens': 'SIGMA 10-18mm F2.8 DC DN | Contemporary 023', 'f': 7.1, 'exp': 1 / 9, 'iso': 125, 'fl': 16, 'fl35': 24}),
    'coverukimido': ('autumn/4-maple-lake-pavilion', '2026-11-29 12:53',
                      {'cam': 'FUJIFILM X-T5', 'lens': 'XF18-55mmF2.8-4 R LM OIS', 'f': 3.2, 'exp': 1 / 350, 'iso': 250, 'fl': 20.5, 'fl35': 31}),
}


def mood(h, l, c, spark):   # the same rules as classify() in app/behaviour/atlas.js
    if l < .3: return 'neon' if spark > .025 else 'bluehour'
    if c < .12: return 'snow' if l > .6 else 'ink'
    if (h >= 300 or h < 15) and l > .55: return 'sakura'
    if h < 28 or h >= 335: return 'autumn'
    if h < 62: return 'golden'
    if h < 170: return 'forest'
    if h < 265: return 'bluehour' if l < .4 else 'sea'
    return 'sakura' if l > .55 else 'bluehour'


def analyse(im):            # the same sums as analyze() in app/behaviour/atlas.js
    px = im.resize((64, 64), Image.BILINEAR, reducing_gap=3).tobytes()
    hx = hy = cw = light = chroma = 0.0
    spark, n, bins = 0, 64 * 64, {}
    for i in range(0, len(px), 3):
        r, g, b = px[i:i + 3]
        mx, mn = max(r, g, b), min(r, g, b)
        c, l = (mx - mn) / 255, (mx + mn) / 510
        light += l; chroma += c
        if c > .08:
            d = mx - mn
            h = ((g - b) / d) if mx == r else (b - r) / d + 2 if mx == g else (r - g) / d + 4
            hx += math.cos(math.radians(h * 60)) * c; hy += math.sin(math.radians(h * 60)) * c; cw += c
        spark += l > .45 and c > .45
        e = bins.setdefault((r >> 5, g >> 5, b >> 5), [0, 0, 0, 0])
        e[0] += r; e[1] += g; e[2] += b; e[3] += 1
    pal = []
    for e in sorted(bins.values(), key=lambda e: -e[3]):
        c = [v / e[3] for v in e[:3]]
        if all(math.dist(p, c) > 70 for p in pal): pal.append(c)
        if len(pal) == 5: break
    hexed = lambda c: '#%02x%02x%02x' % tuple(round(v) for v in c)
    a = {'h': math.degrees(math.atan2(hy, hx)) % 360 if cw else 0, 'l': light / n, 'c': chroma / n, 'spark': spark / n, 'pal': [hexed(c) for c in pal]}
    a['sw'] = hexed(max(pal[:3], key=lambda c: max(c) - min(c)))
    a['mood'] = mood(a['h'], a['l'], a['c'], a['spark'])
    return a


def main():
    gj, pj = PUB / 'gallery/photos.json', PUB / 'places.json'
    gallery, places = json.loads(gj.read_text()), json.loads(pj.read_text())
    entries = {p['id']: p for p in gallery['photos']}
    for pid, (cover, taken, camera) in COVERS.items():
        im = Image.open(PUB / f'photos/{cover}.jpg')
        icc = im.info.get('icc_profile')
        im = im.convert('RGB')
        for size, edge, q in (('full', 1600, 88), ('mid', 800, 84), ('thumb', 400, 80)):
            out = PUB / f'gallery/{size}/{pid}.jpg'
            if not out.exists():
                small = im.copy(); small.thumbnail((edge, edge), Image.LANCZOS)
                small.save(out, quality=q, optimize=True, progressive=True, **({'icc_profile': icc} if icc else {}))
        t = int(datetime.strptime(taken, '%Y-%m-%d %H:%M').replace(tzinfo=JST).timestamp() * 1000) if taken else None
        entries[pid] = {'id': pid, 'time': t, 'timeGuess': False, 'season': cover.split('/')[0], **camera,
                        'ar': round(im.width / im.height, 4), **analyse(im), 'place': 'Unplaced photo'}
        if places.get(pid) not in places['_pins']:
            print(f'{pid}: add its place name, and a position for it in _pins, to places.json')
    gallery['photos'] = list(entries.values())
    gj.write_text(json.dumps(gallery, separators=(',', ':'), ensure_ascii=False))
    print(f'{len(COVERS)} cover photos in the atlas, {len(entries)} photos in all')


if __name__ == '__main__':
    main()
