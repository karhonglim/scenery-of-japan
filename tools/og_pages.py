#!/usr/bin/env python3
"""Make the share images (1200 x 630) of the place, season, places and planner pages: public/og/*.jpg.

Run from the repository folder after changing photos, places or app/data/areas.ts:
    python3 tools/og_pages.py
Needs Pillow. The cover of each place follows the same rule as the place page (app/data/photos.ts heroOf):
the photo named in hero:, else the most colourful wide photo. Pages without an image use og.jpg.
"""
import json, re
from pathlib import Path
from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = Path(__file__).resolve().parent.parent
PUB, OUT = ROOT / 'public', ROOT / 'public' / 'og'
W, H = 1200, 630
MPLUS, DOT = ROOT / 'app/fonts/mplus2-latin.woff2', ROOT / 'app/fonts/dotgothic16-latin.woff2'


def font(path, size, weight=None):
    f = ImageFont.truetype(str(path), size)
    if weight:
        f.set_variation_by_axes([weight])
    return f


PREF = json.loads((ROOT / 'app/data/prefectures.json').read_text())
FIND = {**{t: k for k, v in PREF.items() for t in v.get('towns', [])}, **{k: k for k in PREF}}


def prefecture(label):   # the same rule as app/data/prefecture.js
    return next((FIND[s.strip()] for s in reversed(label.split(',')) if s.strip() in FIND), None)


def areas():
    src = (ROOT / 'app/data/areas.ts').read_text()
    for m in re.finditer(r"\{ slug: '([^']+)', name: '([^']+)', kanji: '[^']+',(?: hero: '([^']+)',)?(?: heroPos: '\S+ (\d+)%',)? prefs: \[([^\]]*)\]", src):
        yield {'slug': m[1], 'name': m[2], 'hero': m[3], 'pos': int(m[4] or 50) / 100, 'prefs': re.findall(r"'([^']+)'", m[5])}


def cover(img, w, h, pos=.5):
    s = max(w / img.width, h / img.height)
    img = img.resize((round(img.width * s), round(img.height * s)), Image.LANCZOS)
    x, y = (img.width - w) // 2, round((img.height - h) * pos)
    return img.crop((x, y, x + w, y + h))


def card(photo_paths, kicker, title, sub, out, pos=.5):
    if len(photo_paths) == 1:
        base = cover(Image.open(photo_paths[0]).convert('RGB'), W, H, pos)
    else:  # a strip of photos
        base = Image.new('RGB', (W, H))
        n = len(photo_paths); cw = W // n
        for i, p in enumerate(photo_paths):
            base.paste(cover(Image.open(p).convert('RGB'), cw + (W - cw * n if i == n - 1 else 0), H), (i * cw, 0))
    # darken the lower left so the words read on any photo
    shade = Image.new('L', (W, H))
    d = ImageDraw.Draw(shade)
    for y in range(H):
        d.line([(0, y), (W, y)], fill=int(222 * max(0, (y - H * .2) / (H * .8)) ** 1.15))
    base = Image.composite(Image.new('RGB', (W, H), (8, 10, 11)), base, shade)
    # a soft shadow under every word (drawn first, blurred), so small text reads on bright photos too
    sh = Image.new('L', (W, H)); sd = ImageDraw.Draw(sh)
    d = ImageDraw.Draw(base)
    x = 64
    tf = font(MPLUS, 96, 800)
    while d.textlength(title, font=tf) > W - 2 * x and tf.size > 52:
        tf = font(MPLUS, tf.size - 4, 800)
    ty = H - 64 - 44 - 18 - tf.size
    hf = font(MPLUS, 30, 800)
    words_ = [((x, ty - 46), kicker.upper(), font(DOT, 28), (255, 196, 150)),
              ((x, ty - tf.size * .12), title, tf, (255, 255, 255)),
              ((x, H - 64 - 34), sub, font(MPLUS, 34, 500), (240, 240, 240)),
              ((W - 64 - d.textlength('@lim.karhong', font=hf), 52), '@lim.karhong', hf, (255, 255, 255))]
    for xy, t, f, _ in words_:
        sd.text(xy, t, font=f, fill=200, stroke_width=3, stroke_fill=200)
    base = Image.composite(Image.new('RGB', (W, H), (0, 0, 0)), base, sh.filter(ImageFilter.GaussianBlur(9)))
    d = ImageDraw.Draw(base)
    for xy, t, f, c in words_:
        d.text(xy, t, font=f, fill=c)
    base.save(out, quality=84, optimize=True, progressive=True)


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
        card([full(h)], f'Places in Japan · {len(mine)} photos', a['name'], 'Season by season: when to go and what you will see', OUT / f"places-{a['slug']}.jpg", a['pos'])
        made += 1
    slides = json.loads((ROOT / 'app/slides.json').read_text())
    first = {s: next(x for x in slides if x['season'] == s) for s in ['spring', 'summer', 'autumn', 'winter']}
    for s, x in first.items():
        card([PUB / f"photos/{s}/{x['file']}.jpg"], 'Seasons in Japan', f'{s.title()} in Japan', 'What is in season, when, and where to go', OUT / f'seasons-{s}.jpg')
        made += 1
    # the home page: the same four photos, without words
    home = Image.new('RGB', (W, H))
    for i, (s, x) in enumerate(first.items()):
        home.paste(cover(Image.open(PUB / f"photos/{s}/{x['file']}.jpg").convert('RGB'), W // 4, H), (i * W // 4, 0))
    home.save(PUB / 'og.jpg', quality=86, optimize=True, progressive=True)
    made += 1
    four = [PUB / f"photos/{s}/{x['file']}-1080.jpg" for s, x in first.items()]
    card(four, 'Japan, place by place', 'Places in Japan', 'Photographed season by season', OUT / 'places.jpg')
    card(four, 'Trip planner', 'What will be in season?', 'Put in your dates: moments, places and a route', OUT / 'plan.jpg')
    card(four, 'Pick a month and a mood', 'Where should I go?', 'Three places in Japan that fit', OUT / 'where.jpg')
    one = lambda i: [full({'id': i})]
    card(one('pmxuhid4if8p5u'), 'Photos of Japan', 'Prints', 'Twelve photos to hang at home', OUT / 'prints.jpg')
    card(one('pmxuhma50bnp0m'), 'Lim Kar Hong', 'Work with me', 'Photos of Japan for hotels, towns and magazines', OUT / 'work.jpg')
    print(f'{made + 5} share images in {OUT.relative_to(ROOT)}')


if __name__ == '__main__':
    main()
