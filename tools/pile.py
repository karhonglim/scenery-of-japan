#!/usr/bin/env python3
"""Print the line of a photo for app/data/piles.ts: its id, the point that never moves, and its paper.

    python3 tools/pile.py ID X Y [LIGHT]
X and Y: where the summit or the person is, as parts of the photo's width and height (0.5 0.25 is the middle, a quarter of the way down).
LIGHT: how light the paper is, 0.94 by day (the default), about 0.9 at sunset, 0.33 after it and 0.2 at night. Needs Pillow and numpy.
The paper has the colour of the photo above the point (its sky, mostly), made pale: the same hue, less of it, in OKLab.
"""
import json, math, sys
from datetime import datetime, timedelta, timezone
from pathlib import Path
import numpy as np
from PIL import Image

PUB = Path(__file__).resolve().parent.parent / 'public'
M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .793617785, -.0040720468], [1.9779984951, -2.428592205, .4505937099], [.0259040371, .7827717662, -.808675766]])


def oklab(rgb):
    c = np.asarray(rgb, float) / 255
    return M2 @ np.cbrt(M1 @ np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4))


def hexof(light, a, b):
    c = np.clip(np.linalg.inv(M1) @ (np.linalg.inv(M2) @ np.array([light, a, b])) ** 3, 0, 1)
    c = np.where(c <= .0031308, 12.92 * c, 1.055 * c ** (1 / 2.4) - .055)
    return '#' + ''.join(f'{round(v * 255):02x}' for v in c)


def paper(photo, y, light):
    im = Image.open(photo).convert('RGB')
    small = np.asarray(im.resize((60, round(60 * im.height / im.width))))
    sky = np.median(small[:max(2, int(len(small) * y))].reshape(-1, 3), 0)
    _, a, b = oklab(sky)
    much, dark = math.hypot(a, b), light < .5
    k = min(much * (.5 if dark else .4), .04 if dark else .03) / (much or 1)
    return hexof(light, a * k, b * k)


def main():
    if len(sys.argv) < 4:
        sys.exit(__doc__)
    id, x, y, light = sys.argv[1], float(sys.argv[2]), float(sys.argv[3]), float(sys.argv[4]) if len(sys.argv) > 4 else .94
    p = next((p for p in json.loads((PUB / 'gallery/photos.json').read_text())['photos'] if p['id'] == id), None) or sys.exit(f'{id} is not in the atlas')
    places = json.loads((PUB / 'places.json').read_text())
    place = places[id] if isinstance(places.get(id), str) else p['place']
    when = datetime.fromtimestamp(p['time'] / 1000, timezone(timedelta(hours=9)))
    print(f"  ['{id}', {x:g}, {y:g}, '{paper(PUB / 'gallery/full' / (id + '.jpg'), y, light)}'],   // {when:%H:%M}, {when.day} {when:%B}, {place}")


if __name__ == '__main__':
    main()
