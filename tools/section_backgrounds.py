#!/usr/bin/env python3
"""Make the soft, blurred photo backgrounds behind each section.

For every section there are two files: bg/<section>.jpg (light mode, pastel) and
bg/<section>-dark.jpg (dark mode, deep). Each keeps its photo's colours, and every
pixel is kept just light (or dark) enough that the page's text stays readable on it
(contrast of at least 4.5:1, with a margin, with the grey text in style.css).

Edit PICKS to change which photo sits behind which section, then run:
    python3 tools/section_backgrounds.py
Needs Pillow and NumPy (pip install pillow numpy).
"""
from pathlib import Path
import numpy as np
from PIL import Image, ImageFilter

PICKS = {  # section id: photo
    'atlas': 'photos/summer/2-torii-in-the-waves-1080.jpg',
    'chapters': 'photos/winter/1-enoden-dusk-1080.jpg',
    'months': 'photos/spring/1-skytree-sakura-1080.jpg',
    'mood': 'photos/spring/3-tulips-windmill-1080.jpg',
    'wallpapers': 'photos/winter/4-torii-snowfall-1080.jpg',
    'edits': 'photos/summer/3-fireworks-lake-1080.jpg',
    'about': 'photos/winter/2-neon-corner-dusk-1080.jpg',
}
# The text colours used on these sections (keep in step with style.css).
MUTE_LIGHT, MUTE_DARK = '#435053', '#b3bdbe'
MIN_CONTRAST = 4.9
STRENGTH_LIGHT, STRENGTH_DARK = 0.62, 0.30   # most colour allowed (0 = none)

root = Path(__file__).resolve().parent.parent / 'public'   # the files the site serves
out = root / 'bg'
out.mkdir(exist_ok=True)


def lum(rgb):  # relative luminance, rgb in 0..1
    v = np.where(rgb <= 0.03928, rgb / 12.92, ((rgb + 0.055) / 1.055) ** 2.4)
    return v @ np.array([0.2126, 0.7152, 0.0722])


def hexlum(h):
    return float(lum(np.array([int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)])))


def blurred(src):
    im = Image.open(root / src).convert('RGB')
    small = im.resize((96, round(96 * im.height / im.width)), Image.LANCZOS).filter(ImageFilter.GaussianBlur(7))
    big = small.resize((480, round(480 * small.height / small.width)), Image.BICUBIC).filter(ImageFilter.GaussianBlur(6))
    return np.asarray(big).astype(float) / 255


def fit(hue, make, ok, top):
    """Per pixel, the largest strength up to `top` whose colour still passes `ok`."""
    lo, hi = np.zeros(hue.shape[:2]), np.full(hue.shape[:2], top)
    for _ in range(18):
        mid = (lo + hi) / 2
        good = ok(lum(make(hue, mid[..., None])))
        lo, hi = np.where(good, mid, lo), np.where(good, hi, mid)
    return make(hue, lo[..., None])


light_needs = MIN_CONTRAST * (hexlum(MUTE_LIGHT) + 0.05) - 0.05     # background at least this bright
dark_needs = (hexlum(MUTE_DARK) + 0.05) / MIN_CONTRAST - 0.05       # background at most this bright
for name, src in PICKS.items():
    rgb = blurred(src)
    hue = rgb / np.maximum(rgb.max(-1, keepdims=True), 1e-3)          # the colour, at full brightness
    pastel = fit(hue, lambda h, s: 1 - (1 - h) * s, lambda l: l >= light_needs, STRENGTH_LIGHT)
    deep = fit(hue, lambda h, d: h * d, lambda l: l <= dark_needs, STRENGTH_DARK)
    for suffix, img in (('', pastel), ('-dark', deep)):
        Image.fromarray((img.clip(0, 1) * 255).round().astype(np.uint8)).save(out / f'{name}{suffix}.jpg', quality=80, optimize=True, progressive=True)
    print(name)
