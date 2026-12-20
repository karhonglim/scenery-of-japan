"""Draw bg/contours.svg: a tile of topographic contour lines used as a faint texture behind the page.

The height field is a sum of waves that repeat exactly across the tile, so the tile repeats with
no seam. Lines are traced with marching squares, joined, simplified and written as one path per
height. Every fifth line is drawn heavier, like the index contours on a survey map.

    python3 tools/contours.py            # writes bg/contours.svg
    python3 tools/contours.py --seed 7   # a different landscape
"""
import argparse
import math
import random
from pathlib import Path

TILE = 960          # px, the size the tile is drawn at
STEP = 6            # px between samples
LEVELS = 22         # number of contour heights


def field(seed):
    rnd = random.Random(seed)
    waves = []
    for _ in range(12):
        i, j = rnd.randint(-3, 3), rnd.randint(-3, 3)
        if i == 0 and j == 0:
            continue
        amp = 1 / math.hypot(i, j) ** 1.3
        waves.append((i, j, amp * rnd.uniform(.6, 1), rnd.uniform(0, 2 * math.pi)))
    n = TILE // STEP
    grid = [[sum(a * math.sin(2 * math.pi * (i * x + j * y) / n + p) for i, j, a, p in waves)
             for x in range(n + 1)] for y in range(n + 1)]
    return grid, n


def trace(grid, n, level):
    """Marching squares: returns line segments ((x0, y0), (x1, y1)) in px."""
    segs = []

    def cut(ax, ay, av, bx, by, bv):
        t = (level - av) / (bv - av)
        return (round((ax + (bx - ax) * t) * STEP, 1), round((ay + (by - ay) * t) * STEP, 1))

    for y in range(n):
        for x in range(n):
            c = [(x, y, grid[y][x]), (x + 1, y, grid[y][x + 1]), (x + 1, y + 1, grid[y + 1][x + 1]), (x, y + 1, grid[y + 1][x])]
            pts = []
            for k in range(4):
                a, b = c[k], c[(k + 1) % 4]
                if (a[2] < level) != (b[2] < level):
                    pts.append(cut(*a, *b))
            if len(pts) == 2:
                segs.append((pts[0], pts[1]))
            elif len(pts) == 4:   # saddle: pair the crossings by the centre value
                mid = sum(v for *_, v in c) / 4
                if (mid < level) == (c[0][2] < level):
                    segs += [(pts[0], pts[3]), (pts[1], pts[2])]
                else:
                    segs += [(pts[0], pts[1]), (pts[2], pts[3])]
    return segs


def join(segs):
    """Chain segments that share end points into polylines."""
    ends = {}
    for k, (a, b) in enumerate(segs):
        ends.setdefault(a, []).append(k)
        ends.setdefault(b, []).append(k)
    used = [False] * len(segs)
    lines = []
    for k in range(len(segs)):
        if used[k]:
            continue
        used[k] = True
        line = list(segs[k])
        for forward in (True, False):
            while True:
                tip = line[-1] if forward else line[0]
                nxt = next((m for m in ends.get(tip, []) if not used[m]), None)
                if nxt is None:
                    break
                used[nxt] = True
                a, b = segs[nxt]
                p = b if a == tip else a
                if forward:
                    line.append(p)
                else:
                    line.insert(0, p)
        lines.append(line)
    return lines


def simplify(pts, tol=.9):
    """Ramer–Douglas–Peucker."""
    if len(pts) < 3:
        return pts
    (x0, y0), (x1, y1) = pts[0], pts[-1]
    dx, dy = x1 - x0, y1 - y0
    d = math.hypot(dx, dy) or 1e-9
    far, at = 0, 0
    for k in range(1, len(pts) - 1):
        px, py = pts[k]
        dist = abs(dy * px - dx * py + x1 * y0 - y1 * x0) / d if d > 1e-6 else math.hypot(px - x0, py - y0)
        if dist > far:
            far, at = dist, k
    if far <= tol:
        return [pts[0], pts[-1]]
    return simplify(pts[:at + 1], tol)[:-1] + simplify(pts[at:], tol)


def path(lines):
    out = []
    for line in lines:
        line = simplify(line)
        if len(line) < 2:
            continue
        fmt = lambda p: f"{p[0]:g} {p[1]:g}"
        out.append("M" + fmt(line[0]) + "L" + " ".join(fmt(p) for p in line[1:]))
    return "".join(out)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--seed", type=int, default=3)
    ap.add_argument("--out", default=str(Path(__file__).resolve().parent.parent / "public" / "bg" / "contours.svg"))
    args = ap.parse_args()
    grid, n = field(args.seed)
    lo = min(min(r) for r in grid)
    hi = max(max(r) for r in grid)
    thin, thick = [], []
    for k in range(1, LEVELS + 1):
        level = lo + (hi - lo) * k / (LEVELS + 1)
        (thick if k % 5 == 0 else thin).append(path(join(trace(grid, n, level))))
    svg = (f'<svg xmlns="http://www.w3.org/2000/svg" width="{TILE}" height="{TILE}" viewBox="0 0 {TILE} {TILE}" '
           f'fill="none" stroke="#000" stroke-linecap="round" stroke-linejoin="round">'
           f'<path stroke-width="1" d="{"".join(thin)}"/><path stroke-width="1.8" d="{"".join(thick)}"/></svg>\n')
    Path(args.out).write_text(svg)
    print(args.out, f"{len(svg) / 1024:.1f} KB")


if __name__ == "__main__":
    main()
