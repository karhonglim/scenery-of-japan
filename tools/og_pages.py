#!/usr/bin/env python3
"""Make the share images (1200 x 630) of the place, season, book, places and planner pages: public/og/*.jpg.

Run from the repository folder after changing photos, places, app/data/areas.ts, app/data/books.ts or app/data/piles.ts:
    python3 tools/og_pages.py
Needs Pillow. They look like the site: a photo printed whole, on the paper of the season it was taken in, with
the name on one side and its Japanese on the other. The photo stands in the middle, so an app that shows only a
square of the picture still shows all of it. The photo of each place follows the same rule as the place page
(app/data/photos.ts heroOf): the one named in hero:, else the most colourful wide photo. Pages without an image use og.jpg.
"""
import json, re
from datetime import datetime, timedelta, timezone
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUB, OUT = ROOT / 'public', ROOT / 'public' / 'og'
W, H, EDGE = 1200, 630, 48
BOOK, TEXT = ROOT / 'app/fonts/shippori-mincho-b1.woff2', ROOT / 'app/fonts/mplus2-latin.woff2'
SEASONS = {'spring': '春', 'summer': '夏', 'autumn': '秋', 'winter': '冬'}
# paper and ink, as on the site
INKS = {n: (p, d) for n, p, d in re.findall(r'\[data-now=(\w+)\]\{--paper:(#\w+);--deep:(#\w+)', (ROOT / 'app/book.css').read_text())}

PREF = json.loads((ROOT / 'app/data/prefectures.json').read_text())
FIND = {**{t: k for k, v in PREF.items() for t in v.get('towns', [])}, **{k: k for k in PREF}}


def prefecture(label):   # the same rule as app/data/prefecture.js
    return next((FIND[s.strip()] for s in reversed(label.split(',')) if s.strip() in FIND), None)


def areas():
    src = (ROOT / 'app/data/areas.ts').read_text()
    for m in re.finditer(r"\{ slug: '([^']+)', name: '([^']+)',(?: title: '[^']+',)? kanji: '([^']+)',(?: hero: '([^']+)',)?(?: charLeft: true,)? prefs: \[([^\]]*)\]", src):
        yield {'slug': m[1], 'name': m[2], 'kanji': m[3], 'hero': m[4], 'prefs': re.findall(r"'([^']+)'", m[5])}


def season(p):
    month = (datetime(1970, 1, 1, tzinfo=timezone.utc) + timedelta(milliseconds=p['time'], hours=9)).month
    return ['winter', 'spring', 'summer', 'autumn'][month % 12 // 3]


def book(size):
    return ImageFont.truetype(str(BOOK), size)


def sign(d, ink, right):   # the Instagram name, small
    f = ImageFont.truetype(str(TEXT), 24)
    f.set_variation_by_axes([600])
    d.text((right, H - EDGE), '@lim.karhong', font=f, fill=ink, anchor='rs')


def save(im, name):
    im.save(OUT / f'{name}.jpg', quality=88, optimize=True, progressive=True)


def card(photo, inks, name, kanji, out):
    """One photo, whole. name: a list of lines."""
    paper, ink = INKS[inks]
    im = Image.new('RGB', (W, H), paper)
    ph = Image.open(photo).convert('RGB')
    w = min(H * ph.width / ph.height, 640)
    ph = ph.resize((round(w), round(w * ph.height / ph.width)), Image.LANCZOS)
    im.paste(ph, ((W - ph.width) // 2, (H - ph.height) // 2))
    words(im, ink, name, kanji, (W - ph.width) // 2)
    save(im, out)


def words(im, ink, name, kanji, side):
    """The name at the bottom left and the kanji at the top right, each in a column as wide as side."""
    d = ImageDraw.Draw(im)
    size = 76
    while max(book(size).getlength(x) for x in name) > side - 1.5 * EDGE:
        size -= 2
    for i, x in enumerate(reversed(name)):
        d.text((EDGE, H - EDGE - i * size * 1.12), x, font=book(size), fill=ink, anchor='ls')
    # written downwards
    k = {1: 150, 2: 112}.get(len(kanji), 92)
    for i, c in enumerate(kanji):
        d.text((W - EDGE - k / 2, EDGE - k * .08 + i * k * 1.08), c, font=book(k), fill=ink, anchor='mt')
    sign(d, ink, W - EDGE)


def pile(group, ids, py, name, kanji, out):
    """Four prints hung from the same point, the last one on top, as on /fuji/ and /book/people/ (app/pile.css). py: how far down the point is."""
    src = (ROOT / 'app/data/piles.ts').read_text()
    lines = {m[1]: (float(m[2]), float(m[3]), m[4]) for m in re.finditer(r"\['(\w+)', ([\d.]+), ([\d.]+), '(#\w+)'\]", src[src.index(f'const {group}:'):].split('];')[0])}
    paper, ink, (left, right), px = lines[ids[-1]][2], INKS['winter'][1], (292, W - 292), W / 2
    im = Image.new('RGB', (W, H), paper)
    for n, i in enumerate(ids):
        x, y, _ = lines[i]
        ph = Image.open(PUB / 'gallery/full' / (i + '.jpg')).convert('RGB')
        r = ph.width / ph.height
        h = min(H * .8, (py - 24) / y, (H - py - 24) / (1 - y), (px - left) / (x * r), (right - px) / ((1 - x) * r))
        ph = ph.resize((round(h * r), round(h)), Image.LANCZOS)
        if n < len(ids) - 1:
            ph = Image.blend(ph, Image.new('RGB', ph.size, paper), .24)
        at = round(px - ph.width * x), round(py - ph.height * y)
        shade = Image.new('L', (W, H), 0)
        ImageDraw.Draw(shade).rectangle((at[0] - 4, at[1] + 4, at[0] + ph.width + 4, at[1] + ph.height + 12), fill=70)
        im.paste((20, 26, 40), (0, 0), shade.filter(ImageFilter.GaussianBlur(10)))
        im.paste('white', (at[0] - 7, at[1] - 7, at[0] + ph.width + 7, at[1] + ph.height + 7))
        im.paste(ph, at)
    words(im, ink, name, kanji, left)
    save(im, out)


def four(photos, title, out):
    """The four covers side by side, whole, and a line under them."""
    paper, ink = INKS['winter']
    im = Image.new('RGB', (W, H), paper)
    for i, p in enumerate(photos):
        im.paste(Image.open(p).convert('RGB').resize((W // 4, 400), Image.LANCZOS), (i * W // 4, 0))
    d = ImageDraw.Draw(im)
    d.text((EDGE, 400 + 142), title, font=book(72), fill=ink, anchor='ls')
    sign(d, ink, W - EDGE)
    save(im, out)


def main():
    OUT.mkdir(exist_ok=True)
    g = json.loads((PUB / 'gallery/photos.json').read_text())
    pl = json.loads((PUB / 'places.json').read_text())
    similar = json.loads((ROOT / 'app/data/similar.json').read_text())   # kept off the site
    photos = [p for p in g['photos'] if p['id'] not in similar]
    label = lambda p: pl[p['id']] if isinstance(pl.get(p['id']), str) else p['place']
    full = lambda p: PUB / 'gallery/full' / (p['id'] + '.jpg')

    def score(p):
        l = p.get('l', .5)
        return p.get('c', 0) * (1 if .18 < l < .8 else .3) * (1 if p['ar'] >= 1.3 else .55)

    made = 0
    for a in areas():
        mine = [p for p in photos if prefecture(label(p)) in a['prefs']]
        if len(mine) < 3:
            continue
        h = next((p for p in mine if p['id'] == a['hero']), None) or max(mine, key=score)
        card(full(h), season(h), [a['name']], a['kanji'], f"places-{a['slug']}")
        made += 1
    slides = json.loads((ROOT / 'app/slides.json').read_text())
    first = {s: next(x for x in slides if x['season'] == s) for s in SEASONS}
    for s, x in first.items():
        card(PUB / f"photos/{s}/{x['file']}.jpg", s, [s.title(), 'in Japan'], SEASONS[s], f'seasons-{s}')
        made += 1
    # the pages that are a pile of prints
    pile('FUJI', ['pmxuhhzokncd86', 'pmxuhkz8x0vp3x', 'pmxuhjg55uvy6v', 'pmxuhm04w44q6q'], 262, ['24 views', 'of Mount', 'Fuji'], '富士', 'fuji')
    pile('PEOPLE', ['pmxuhja39lzdst', 'pmxuhkv7iesqmh', 'pmxuhim930xx9w', 'pmxuhjoafvk23c'], 344, ['Someone', 'in a big', 'place'], '人', 'book-people')
    # the home page: the same four photos, without words
    home = Image.new('RGB', (W, H))
    for i, (s, x) in enumerate(first.items()):
        im = Image.open(PUB / f"photos/{s}/{x['file']}.jpg").convert('RGB')
        im = im.resize((round(im.width * H / im.height), H), Image.LANCZOS)
        left = (im.width - W // 4) // 2
        home.paste(im.crop((left, 0, left + W // 4, H)), (i * W // 4, 0))
    home.save(PUB / 'og.jpg', quality=86, optimize=True, progressive=True)
    covers = [PUB / f"photos/{s}/{x['file']}-1080.jpg" for s, x in first.items()]
    four(covers, 'Places in Japan', 'places')
    four(covers, 'What will be in season?', 'plan')
    four(covers, 'Where should I go?', 'where')
    # the dates of the year ahead
    year = json.loads((ROOT / 'app/data/forecast.json').read_text())['year']
    four(covers, f'Japan in {year}', 'forecast')
    print(f'{made + 7} share images in {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
