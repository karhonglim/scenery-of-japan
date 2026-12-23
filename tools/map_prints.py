"""Make the small photos for the photo map (public/gallery/pin/<id>.webp, one for every photo with a place) and
for "Where should I go?" (public/gallery/print/<id>.webp, the ones in app/data/pictures.json).

    python3 tools/map_prints.py

Run it after adding photos or changing app/data/pictures.json. Both are about three times the size they show at on
a phone, and weigh a few KB. Copies no longer used are removed. The map shows the thumbnail of a photo that has none.
Needs Pillow.
"""
import glob, json, os
from PIL import Image, ImageOps

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def read(path):
    with open(os.path.join(ROOT, path)) as f:
        return json.load(f)

def make(folder, ids, size, quality):
    out = os.path.join(ROOT, 'public/gallery', folder)
    os.makedirs(out, exist_ok=True)
    total = 0
    for i in sorted(ids):
        im = Image.open(os.path.join(ROOT, f'public/gallery/mid/{i}.jpg')).convert('RGB')
        file = os.path.join(out, i + '.webp')
        ImageOps.fit(im, size, Image.LANCZOS).save(file, quality=quality, method=6)
        total += os.path.getsize(file)
    for f in glob.glob(out + '/*.webp'):
        if os.path.basename(f)[:-5] not in ids:
            os.remove(f)
    print(f'{folder}: {len(ids)} photos, {total // 1024} KB')

similar, places = read('app/data/similar.json'), read('public/places.json')
make('pin', {p['id'] for p in read('public/gallery/photos.json')['photos']
             if p['id'] not in similar and (p.get('lat') is not None or places.get(p['id']) in places['_pins'])}, (120, 149), 70)
make('print', set(read('app/data/pictures.json')['moods'].values()), (180, 225), 72)
