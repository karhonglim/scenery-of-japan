"""Make the small prints shown on the photo map and in "Where should I go?" (public/gallery/print/<id>.webp).

    python3 tools/map_prints.py

Run it after changing a photo in app/data/map-areas.json or app/data/pictures.json. Prints are 180 x 225, about three times the size
they show at on a phone, and weigh a few KB. Prints no longer used are removed. An area whose own photo is
filtered out (by a mood, say) shows the thumbnail of another photo instead, so it needs no print.
Needs Pillow.
"""
import glob, json, os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
OUT = os.path.join(ROOT, 'public/gallery/print')

with open(os.path.join(ROOT, 'app/data/map-areas.json')) as f:
    ids = {i for a in json.load(f).values() for i in a['photo'].values()}
with open(os.path.join(ROOT, 'app/data/pictures.json')) as f:
    j = json.load(f)
    ids |= {*j['months'].values(), *j['moods'].values()}
os.makedirs(OUT, exist_ok=True)
total = 0
for i in sorted(ids):
    im = Image.open(os.path.join(ROOT, f'public/gallery/mid/{i}.jpg')).convert('RGB')
    out = os.path.join(OUT, i + '.webp')
    ImageOps.fit(im, (180, 225), Image.LANCZOS).save(out, quality=72, method=6)
    total += os.path.getsize(out)
for f in glob.glob(OUT + '/*.webp'):
    if os.path.basename(f)[:-5] not in ids:
        os.remove(f)
print(f'{len(ids)} prints, {total // 1024} KB')
