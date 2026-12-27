#!/usr/bin/env python3
"""Work out the ink for the cover's small seasons (app/data/small-seasons.json): text, the colour of the type,
and shade, the soft colour behind it, both taken from the photo itself.

Run from the repository folder after giving a small season a new photo:
    python3 tools/season_ink.py          only the seasons that have no colours yet
    python3 tools/season_ink.py --all    every season again
A photo that is pale where the words go gets dark type on a pale shade, every other one pale type on a dark shade.
Needs Pillow and numpy.
"""
import json, sys
from pathlib import Path
import numpy as np
from PIL import Image

ROOT = Path(__file__).resolve().parent.parent
DATA = ROOT / 'app/data/small-seasons.json'
PHONE = 390 / 776   # the cover on a phone, width / height

M1 = np.array([[.4122214708, .5363325363, .0514459929], [.2119034982, .6806995451, .1073969566], [.0883024619, .2817188376, .6299787005]])
M2 = np.array([[.2104542553, .7936177850, -.0040720468], [1.9779984951, -2.4285922050, .4505937099], [.0259040371, .7827717662, -.8086757660]])


def oklab(rgb):
    c = rgb / 255
    lin = np.where(c <= .04045, c / 12.92, ((c + .055) / 1.055) ** 2.4)
    return np.cbrt(lin @ M1.T) @ M2.T


def hexof(l, c, h):
    """An OKLCH colour as #rrggbb, with less colour if the screen can't show it."""
    while True:
        lab = np.array([l, c * np.cos(h), c * np.sin(h)])
        lin = np.linalg.inv(M1) @ (np.linalg.inv(M2) @ lab) ** 3
        if lin.min() >= -.0005 and lin.max() <= 1.0005 or c < .002:
            break
        c *= .92
    lin = lin.clip(0, 1)
    v = np.where(lin <= .0031308, lin * 12.92, 1.055 * lin ** (1 / 2.4) - .055)
    return '#' + ''.join(f'{round(float(x) * 255):02x}' for x in v)


def crop(im, pos):
    w, h = im.size
    k = max(PHONE / (w / h), 1)
    cw = w / (w / h / PHONE) if w / h > PHONE else w
    ch = h if w / h > PHONE else h / k
    x = (w - cw) * pos[0]
    y = (h - ch) * pos[1]
    return im.crop((round(x), round(y), round(x + cw), round(y + ch))).resize((195, 388))


def ink(e):
    path = f"public/photos/{e['cover']}.jpg" if e.get('cover') else f"public/gallery/mid/{e['photo']}.jpg"
    pos = [float(v.strip('%')) / 100 for v in e.get('pos', '50% 50%').split()]
    lab = oklab(np.asarray(crop(Image.open(ROOT / path).convert('RGB'), pos), np.float32))
    words = lab[252:].reshape(-1, 3)                       # the foot of the photo: the name, the line and the marks
    name = lab[10:130, 150:188].reshape(-1, 3)             # the Japanese name, top right
    dark = np.average([words[:, 0].mean(), name[:, 0].mean()], weights=[.6, .4]) > .68
    both = np.vstack([words, name])
    chroma = np.hypot(both[:, 1], both[:, 2])              # the type: its strongest colour there
    a, b = (both[:, 1:] * (chroma ** 1.2)[:, None]).sum(0) / (chroma ** 1.2).sum()
    hue, c = np.arctan2(b, a), min(float(np.hypot(a, b)), .12)
    a, b = both[:, 1:].mean(0)                             # the shade: what the photo is there on the whole
    hue2, c2 = np.arctan2(b, a), min(float(np.hypot(a, b)), .1)
    if dark:
        return hexof(.27, .02 + c * .4, hue), hexof(.955, .008 + c2 * .25, hue2)
    return hexof(.955, .01 + c * .4, hue), hexof(.2, .014 + c2 * .4, hue2)


data = json.loads(DATA.read_text())
n = 0
for e in data:
    if e.get('photo') and ('--all' in sys.argv or 'text' not in e):
        e['text'], e['shade'] = ink(e)
        n += 1
DATA.write_text('[\n' + ',\n'.join(' ' + json.dumps(e, ensure_ascii=False) for e in data) + '\n]\n')
print(n, 'seasons inked;', sum(int(e.get('text', '#ff')[1:3], 16) < 128 for e in data), 'of them with dark type')
