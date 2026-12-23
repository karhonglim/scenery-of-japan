"""Work out where the small photos may sit in the sea around Japan on the photo map (app/data/map-slots.json).

    python3 tools/map_slots.py

Only needed after changing the outline (app/behaviour/outline.js) or the size of the photos on the map (PIN below
and in app/behaviour/map.js). Slots are in rows, packed outwards from the coast, in map units. Needs Pillow.
"""
import json, os, re
from PIL import Image, ImageDraw

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
PIN = (50, 62)                    # a photo's width and height
W, H = PIN[0] + 8, PIN[1] + 9     # with the gap around it
BOX = (212, 12, 778, 712)         # the part of the map seen at first (HOME in map.js)

src = open(os.path.join(ROOT, 'app/behaviour/outline.js')).read()
land = Image.new('L', (900, 900))
draw = ImageDraw.Draw(land)
for ring in re.search(r'COAST\s*=\s*["\'`]([^"\'`]+)', src)[1].split('M')[1:]:
    x = y = 0
    pts = []
    for cmd, a, b in re.findall(r'([lL]?)\s*(-?[\d.]+)[ ,]*(-?[\d.]+)', ring):
        rel = cmd == 'l' or (pts and 'l' in ring and cmd != 'L')
        x, y = (x + float(a), y + float(b)) if rel else (float(a), float(b))
        pts.append((x / 10, y / 10))
    if len(pts) > 2:
        draw.polygon(pts, fill=255)
px = land.load()
sea = lambda x, y: sum(px[i, j] > 0 for i in range(int(x), int(x + W), 2) for j in range(int(y), int(y + H), 2)) < 0.025 * W * H / 4

def rows(y0):
    out, y = [], y0
    while y + H <= BOX[3]:
        free = [x for x in range(BOX[0], BOX[2] - W + 1) if sea(x, y)]
        runs = []
        for x in free:
            if runs and runs[-1][1] == x - 1: runs[-1][1] = x
            else: runs.append([x, x])
        for a, b in runs:
            n = (b - a) // W + 1
            # packed from the coast; between two coasts, in the middle
            start = b - (n - 1) * W if a == BOX[0] else a if b == BOX[2] - W else (a + b - (n - 1) * W) // 2
            for i in range(n):
                x = start + i * W + W // 2
                if not out or out[-1][1] != y + H // 2 or x - out[-1][0] >= W: out.append([x, y + H // 2])
        y += H
    return out

best = max((rows(y) for y in range(BOX[1], BOX[1] + H, 2)), key=len)
with open(os.path.join(ROOT, 'app/data/map-slots.json'), 'w') as f:
    f.write('[' + ', '.join(json.dumps(s) for s in best) + ']\n')
print(len(best), 'slots')
if os.environ.get('SHOW'):
    for x, y in best: draw.rectangle([x - 25, y - 31, x + 25, y + 31], fill=120)
    land.save(os.environ['SHOW'])
