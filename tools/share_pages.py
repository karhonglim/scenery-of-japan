#!/usr/bin/env python3
"""Make one small page per photo under p/, so a shared link previews as that photo.

Run from the repository folder after adding slideshow photos or a new atlas export:
    python3 tools/share_pages.py
Each page shows the photo in link previews (WhatsApp, Messages, X, Facebook...) and
then sends the visitor on to the photo on the main page.
"""
import html, json, re, struct
from datetime import datetime, timezone, timedelta
from pathlib import Path

SITE = 'https://karhonglim.github.io/scenery-of-japan/'
NAME, HANDLE = 'Lim Kar Hong', '@lim.karhong'
root = Path(__file__).resolve().parent.parent / 'public'   # the files the site serves
out = root / 'p'
JST = timezone(timedelta(hours=9))


def jpeg_size(path):
    """Width and height of a JPEG, without needing extra libraries."""
    with open(path, 'rb') as f:
        f.read(2)
        while True:
            marker, = struct.unpack('>H', f.read(2))
            size, = struct.unpack('>H', f.read(2))
            if 0xFFC0 <= marker <= 0xFFCF and marker not in (0xFFC4, 0xFFC8, 0xFFCC):
                f.read(1)
                h, w = struct.unpack('>HH', f.read(4))
                return w, h
            f.read(size - 2)


def page(slug, title, desc, image, target):
    w, h = jpeg_size(root / image)
    e = lambda s: html.escape(s, quote=True)
    return f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>{e(title)} · {NAME}</title>
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<link rel="canonical" href="{SITE}">
<meta name="description" content="{e(desc)}">
<meta property="og:type" content="article">
<meta property="og:site_name" content="{NAME} · Japan, season by season">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{SITE}p/{slug}/">
<meta property="og:image" content="{SITE}{image}">
<meta property="og:image:width" content="{w}">
<meta property="og:image:height" content="{h}">
<meta name="twitter:card" content="summary_large_image">
<meta http-equiv="refresh" content="0; url=../../{target}">
<script>location.replace('../../{target}')</script>
</head>
<body><p><a href="../../{target}">See this photo by {NAME}</a></p></body>
</html>
'''


def main():
    # pages of photos no longer in the slideshow stay, so links people shared earlier keep working
    n = 0
    desc = f'Photo by {NAME} ({HANDLE}). Japan, season by season.'
    # slideshow photos
    slides = json.loads((root.parent / 'app' / 'slides.json').read_text())   # the slideshow's photos
    for sl in slides:
        season, stem, cap = sl['season'], sl['file'], sl['caption']
        path = f'photos/{season}/{stem}'
        slug = f'{season}-{stem}'
        phone = f'{path}-1080.jpg'
        image = phone if (root / phone).exists() else path + '.jpg'
        (out / slug).mkdir(parents=True, exist_ok=True)
        (out / slug / 'index.html').write_text(page(slug, cap, desc, image, f'#s-{slug}'))
        n += 1
    # photos that used to be in the slideshow: their pages keep their words and picture, and open the photo in the atlas
    for slug, pid in json.loads((root.parent / 'app' / 'former-slides.json').read_text()).items():
        f = out / slug / 'index.html'
        f.write_text(f.read_text().replace(f'#s-{slug}', f'#photo-{pid}'))
        n += 1
    # atlas photos
    gal = root / 'gallery' / 'photos.json'
    if gal.exists():
        places = json.loads((root / 'places.json').read_text())   # place names given by hand; those in _check are guesses
        names = {}
        ch = root / 'chapters.json'
        if ch.exists():
            names = {k: (v if isinstance(v, str) else v.get('name', '')) for k, v in json.loads(ch.read_text()).items() if not k.startswith('_')}
        for p in json.loads(gal.read_text())['photos']:
            pid = p['id']
            if not re.fullmatch(r'[a-z0-9]+', pid, re.I):
                continue
            image = f'gallery/mid/{pid}.jpg'
            if not (root / image).exists():
                image = f'gallery/full/{pid}.jpg'
            place = (pid not in places['_check'] and places.get(pid)) or p.get('place') or ''
            place = '' if place.lower().startswith('unplaced') else place
            when = ''
            if p.get('time') and not p.get('timeGuess'):
                when = datetime.fromtimestamp(p['time'] / 1000, JST).strftime('%-d %b %Y')
            title = names.get(pid) or ', '.join(x for x in (place or 'Japan', when) if x)
            (out / pid).mkdir(parents=True, exist_ok=True)
            (out / pid / 'index.html').write_text(page(pid, title, ' '.join(x for x in (p.get('cap'), desc) if x), image, f'#photo-{pid}'))
            n += 1
    print(f'{n} share pages written to p/')


main()
