#!/usr/bin/env python3
"""Put finished photos exported from Lightroom straight into the atlas, without the claude.ai atlas export.

    python3 tools/add_photos.py FILE.jpg …   # then: tools/avif.py, and "Captions for new photos" in README.md

For each photo it makes the three sizes in public/gallery/ and adds its entry to public/gallery/photos.json, with the date
and camera details read from the file. The id is the date and the camera's own number (DSCF0027 taken on 21 Nov 2026:
p261121n0027), so running it again with a newer export of the same photo replaces that photo and keeps its links.
The originals stay out of the repository.
"""
import json, re, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
from PIL import Image, ImageOps
from cover_to_atlas import JST, PUB, analyse

SIZES = ('full', 1600, 88), ('mid', 800, 84), ('thumb', 400, 80)


def entry(src):
    im = Image.open(src)
    exif, icc = im.getexif().get_ifd(0x8769), im.info.get('icc_profile')
    if not exif.get(0x9003):
        sys.exit(f'{src.name}: no date in the file. Export it from Lightroom with its camera info.')
    offset = exif.get(0x9011) or '+09:00'
    zone = timezone((1 if offset[0] == '+' else -1) * timedelta(hours=int(offset[1:3]), minutes=int(offset[4:6])))
    taken = datetime.strptime(exif[0x9003], '%Y:%m:%d %H:%M:%S').replace(tzinfo=zone)
    number = re.search(r'\d{3,}', src.stem)
    pid = f"p{taken.astimezone(JST):%y%m%d}n{number[0] if number else f'{taken:%H%M%S}'}"
    model = im.getexif().get(0x0110)
    im.draft('RGB', (3200, 3200))   # read a very large JPEG at a smaller scale: much faster
    im = ImageOps.exif_transpose(im).convert('RGB')
    for size, edge, q in SIZES:
        small = im.copy(); small.thumbnail((edge, edge), Image.LANCZOS)
        small.save(PUB / f'gallery/{size}/{pid}.jpg', quality=q, optimize=True, progressive=True, **({'icc_profile': icc} if icc else {}))
    num = lambda tag: float(exif[tag]) if exif.get(tag) else None
    camera = {'cam': f'FUJIFILM {model}' if model and model.startswith('X-') else model, 'lens': exif.get(0xa434), 'f': num(0x829d),
              'exp': num(0x829a), 'iso': exif.get(0x8827), 'fl': num(0x920a), 'fl35': exif.get(0xa405)}
    return pid, {'id': pid, 'time': int(taken.timestamp() * 1000), 'timeGuess': False, **{k: v for k, v in camera.items() if v},
                 'ar': round(im.width / im.height, 4), **analyse(im), 'place': 'Unplaced photo'}


def main():
    if not sys.argv[1:]:
        sys.exit(__doc__)
    gj = PUB / 'gallery/photos.json'
    gallery = json.loads(gj.read_text())
    entries = {p['id']: p for p in gallery['photos']}
    for f in map(Path, sys.argv[1:]):
        pid, e = entry(f)
        old = entries.get(pid, {})
        entries[pid] = e | ({'cap': old['cap']} if 'cap' in old else {})
        print(f"{f.name}: {pid}{' (replaced)' if old else ''}")
    gallery['photos'] = list(entries.values())
    gj.write_text(json.dumps(gallery, separators=(',', ':'), ensure_ascii=False))


if __name__ == '__main__':
    main()
