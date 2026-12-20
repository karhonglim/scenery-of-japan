"""Make a smaller AVIF copy next to every photo the site shows.

    python3 tools/avif.py          # only new or changed photos
    python3 tools/avif.py --all    # redo every one

Browsers that read AVIF (nearly all today) load the .avif; the rest load the .jpg.
Each photo gets the lowest quality that stays close to the JPEG (PSNR >= 39 dB),
so busy photos such as star fields keep their fine detail, and never larger than the JPEG.
Thumbnails stay JPEG.
Needs Pillow 11.3 or later (AVIF built in) and NumPy.
"""
import os, sys, io, glob, json, hashlib
from concurrent.futures import ProcessPoolExecutor
import numpy as np
from PIL import Image

ROOT = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), 'public')   # the files the site serves
# Thumbnails stay JPEG: at 300 px AVIF saves almost nothing and is sometimes larger.
GLOBS = ['photos/*/*.jpg', 'gallery/mid/*.jpg', 'gallery/full/*.jpg']
QUALITIES = (60, 65, 70, 75, 80, 85)
FALLBACK = (55, 50)   # used only if every quality above is no smaller than the JPEG
TARGET_PSNR = 39.0
MANIFEST = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'avif-sources.json')


def psnr(a, b):
    m = ((a - b) ** 2).mean()
    return 99.0 if m == 0 else 10 * np.log10(255 ** 2 / m)


def convert(path):
    out = path[:-4] + '.avif'
    im = Image.open(path)
    icc = im.info.get('icc_profile')
    im = im.convert('RGB')
    ref = np.asarray(im, float)
    for q in QUALITIES:
        buf = io.BytesIO()
        im.save(buf, 'AVIF', quality=q, speed=6, **({'icc_profile': icc} if icc else {}))
        back = np.asarray(Image.open(io.BytesIO(buf.getvalue())).convert('RGB'), float)
        if psnr(ref, back) >= TARGET_PSNR:
            break
    size = os.path.getsize(path)
    for q2 in FALLBACK:          # never serve an AVIF that is bigger than its JPEG
        if buf.tell() < size:
            break
        q, buf = q2, io.BytesIO()
        im.save(buf, 'AVIF', quality=q, speed=6, **({'icc_profile': icc} if icc else {}))
    with open(out, 'wb') as f:
        f.write(buf.getvalue())
    return os.path.relpath(path, ROOT), q, os.path.getsize(path), buf.tell()


def main():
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
