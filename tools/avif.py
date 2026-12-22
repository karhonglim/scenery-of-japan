"""Make a smaller AVIF copy next to every photo the site shows.

    python3 tools/avif.py          # only new or changed photos
    python3 tools/avif.py --all    # redo every one

Browsers that read AVIF (nearly all today) load the .avif; the rest load the .jpg.
Every copy is saved at AVIF quality 55 ("Smaller" in the Dec 2026 side-by-side test:
about a quarter lighter than the old near-lossless copies, with no visible difference
on a phone), except the few in QUALITY_FOR, and never larger than the JPEG.
Thumbnails stay JPEG.
Needs Pillow 11.3 or later (AVIF built in).
"""
import os, sys, io, glob, json, hashlib
from concurrent.futures import ProcessPoolExecutor
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public')   # the files the site serves
# Thumbnails stay JPEG: at 300 px AVIF saves almost nothing and is sometimes larger.
GLOBS = ['photos/*/*.jpg', 'gallery/mid/*.jpg', 'gallery/full/*.jpg']
QUALITY = 55
# Photos with their own quality. The falling snow makes this one far heavier than the rest, and it opens the site in winter.
QUALITY_FOR = {'photos/winter/2-thatched-house-snowfall.jpg': 45, 'photos/winter/2-thatched-house-snowfall-600.jpg': 45}
FALLBACK = (50, 45)   # used only if quality 55 is no smaller than the JPEG
# The cover's photos (app/slides.json) also get a tiny copy, <name>-first.avif, that shows until the full one has
# arrived (app/cover-media.ts). So do the atlas photos, in gallery/first/, for the big photo at the top of the place
# pages (app/components/sub/Hero.tsx). The end card's blurred, darkened background is the tiny copy of og.jpg.
FIRST = dict(width=300, quality=35)
# They also get a 600 px copy, <name>-600.jpg and .avif, for the season cards (app/components/sub/Cards.tsx).
CARD = 600
MANIFEST = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'avif-sources.json')


def convert(path):
    out = path[:-4] + '.avif'
    im = Image.open(path)
    icc = im.info.get('icc_profile')
    im = im.convert('RGB')
    q, buf = QUALITY_FOR.get(os.path.relpath(path, ROOT).replace(os.sep, '/'), QUALITY), io.BytesIO()
    im.save(buf, 'AVIF', quality=q, speed=6, **({'icc_profile': icc} if icc else {}))
    size = os.path.getsize(path)
    for q2 in FALLBACK:          # never serve an AVIF that is bigger than its JPEG
        if buf.tell() < size:
            break
        q, buf = q2, io.BytesIO()
        im.save(buf, 'AVIF', quality=q, speed=6, **({'icc_profile': icc} if icc else {}))
    with open(out, 'wb') as f:
        f.write(buf.getvalue())
    return os.path.relpath(path, ROOT), q, os.path.getsize(path), buf.tell()


def first_copies():
    with open(os.path.join(os.path.dirname(ROOT), 'app', 'slides.json'), encoding='utf-8') as f:
        names = [f"photos/{s['season']}/{s['file']}" for s in json.load(f)] + ['og']
    pairs = [(n + '.jpg', n + '-first.avif') for n in names]
    pairs += [(f'gallery/mid/{n}', f'gallery/first/{n[:-4]}.avif') for n in sorted(os.listdir(os.path.join(ROOT, 'gallery', 'mid'))) if n.endswith('.jpg')]
    os.makedirs(os.path.join(ROOT, 'gallery', 'first'), exist_ok=True)
    for source, name in pairs:
        im = Image.open(os.path.join(ROOT, source)).convert('RGB')
        w = FIRST['width']
        buf = io.BytesIO()
        im.resize((w, round(im.height * w / im.width)), Image.LANCZOS).save(buf, 'AVIF', quality=FIRST['quality'], speed=6)
        out = os.path.join(ROOT, name)
        old = open(out, 'rb').read() if os.path.exists(out) else b''
        if old != buf.getvalue():
            with open(out, 'wb') as f:
                f.write(buf.getvalue())
            print(f'{name}  {buf.tell() / 1024:.0f} KB')


def card_copies():
    with open(os.path.join(os.path.dirname(ROOT), 'app', 'slides.json'), encoding='utf-8') as f:
        names = [f"photos/{s['season']}/{s['file']}" for s in json.load(f)]
    for n in names:
        im = Image.open(os.path.join(ROOT, n + '.jpg')).convert('RGB')
        buf, out = io.BytesIO(), os.path.join(ROOT, n + '-600.jpg')
        im.resize((CARD, round(im.height * CARD / im.width)), Image.LANCZOS).save(buf, 'JPEG', quality=80, optimize=True, progressive=True)
        old = open(out, 'rb').read() if os.path.exists(out) else b''
        if old != buf.getvalue():
            with open(out, 'wb') as f:
                f.write(buf.getvalue())
            print(f'{n}-600.jpg  {buf.tell() / 1024:.0f} KB')


def main():
    first_copies()
    card_copies()
    redo = '--all' in sys.argv
    # tools/avif-sources.json remembers which version of each JPEG its AVIF was made from
    # (by content, so a fresh copy of the project doesn't redo everything)
    try:
        with open(MANIFEST) as f:
            made = json.load(f)
    except (OSError, ValueError):
        made = {}
    todo, seen = [], {}
    for g in GLOBS:
        for p in sorted(glob.glob(os.path.join(ROOT, g))):
            rel = os.path.relpath(p, ROOT)
            with open(p, 'rb') as f:
                seen[rel] = h = hashlib.sha1(f.read()).hexdigest()
            a = p[:-4] + '.avif'
            if redo or not os.path.exists(a) or made.get(rel, h) != h:
                todo.append(p)
    if not todo:
        print('All AVIF copies are up to date.')
        save_manifest(seen)
        mark_gallery()
        return
    jpg = avif = 0
    with ProcessPoolExecutor() as ex:
        for name, q, j, a in ex.map(convert, todo, chunksize=4):
            jpg += j
            avif += a
            print(f'{name}  q{q}  {j // 1024} KB -> {a // 1024} KB')
    print(f'{len(todo)} photos: {jpg / 1e6:.1f} MB as JPEG, {avif / 1e6:.1f} MB as AVIF ({100 * avif / jpg:.0f}%)')
    save_manifest(seen)
    mark_gallery()


def save_manifest(seen):
    with open(MANIFEST, 'w') as f:
        json.dump(seen, f, indent=0, sort_keys=True)


def mark_gallery():
    """Tell the page the atlas has AVIF copies (\"avif\": true in gallery/photos.json).
    A fresh atlas export replaces photos.json without the mark, so the page falls back
    to JPEG until this script is run again."""
    pj = os.path.join(ROOT, 'gallery', 'photos.json')
    if not os.path.exists(pj):
        return
    with open(pj, encoding='utf-8') as f:
        data = json.load(f)
    ok = all(os.path.exists(os.path.join(ROOT, 'gallery', size, p['id'] + '.avif'))
             for p in data.get('photos', []) for size in ('mid', 'full'))
    if data.get('avif') == ok:
        return
    data['avif'] = ok
    with open(pj, 'w', encoding='utf-8') as f:
        f.write(json.dumps(data, separators=(',', ':'), ensure_ascii=False))
    print('gallery/photos.json marked: AVIF ' + ('on' if ok else 'off (some copies are missing)'))


if __name__ == '__main__':
    main()
