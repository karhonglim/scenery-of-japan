#!/usr/bin/env python3
"""Make phone wallpapers (iPhone-shaped, 1179 x 2556) and small previews in wallpapers/.

Edit PICKS to change which photos are offered; x is where to centre the crop
(0 = left edge, 0.5 = middle, 1 = right edge). Run: python3 tools/wallpapers.py
Needs Pillow (pip install pillow).
"""
from pathlib import Path
from PIL import Image

PICKS = [  # (file name for visitors, source photo, crop centre x)
    ('spring-skytree-sakura', 'photos/spring/1-skytree-sakura.jpg', 0.5),
    ('summer-torii-in-the-waves', 'photos/summer/2-torii-in-the-waves.jpg', 0.5),
    ('autumn-moon-tokyo-tower', 'photos/autumn/1-moon-tokyo-tower.jpg', 0.5),
    ('winter-torii-snowfall', 'photos/winter/4-torii-snowfall.jpg', 0.5),
]
W, H = 1179, 2556
root = Path(__file__).resolve().parent.parent / 'public'   # the files the site serves
out = root / 'wallpapers'
out.mkdir(exist_ok=True)
for name, src, x in PICKS:
    im = Image.open(root / src).convert('RGB')
    w, h = im.size
    cw = min(w, round(h * W / H))
    ch = round(cw * H / W)
    left = round(min(max(x * w - cw / 2, 0), w - cw))
    top = (h - ch) // 2
    crop = im.crop((left, top, left + cw, top + ch))
    crop.resize((W, H), Image.LANCZOS).save(out / f'{name}.jpg', quality=88, optimize=True, progressive=True)
    crop.resize((360, round(360 * H / W)), Image.LANCZOS).save(out / f'{name}-preview.jpg', quality=80, optimize=True, progressive=True)
    print(name, f'from {cw}x{ch} of {w}x{h}')
