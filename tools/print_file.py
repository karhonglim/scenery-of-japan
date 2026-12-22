#!/usr/bin/env python3
"""Turn full-size exports from Lightroom into files a print lab can use: the photo, uncropped, on a white sheet.

    python3 tools/print_file.py OUT_FOLDER photo.jpg [more.jpg ...]     A3 and A2 of each
Needs Pillow. The files are the exact paper size at 350 ppi, as PHOTOPRI asks, in the photo's own colour profile.
A size is skipped when the photo is too small for it (under 200 ppi on paper). The files in public/gallery/ are always too small.
Keep the exports and OUT_FOLDER outside this repository, which is public.
"""
import sys
from pathlib import Path
from PIL import Image, ImageOps

PPI, LEAST = 350, 200
SIZES = {'A3': (297, 420, 16), 'A2': (420, 594, 20)}   # short side, long side, narrowest margin, in mm


def sheet(im, short, long, margin):
    w, h = (long, short) if im.width > im.height else (short, long)
    scale = min((w - 2 * margin) / im.width, (h - 2 * margin) / im.height)   # mm per pixel
    ppi = 25.4 / scale
    if ppi < LEAST:
        return None, ppi
    px = lambda mm: round(mm / 25.4 * PPI)
    size = px(im.width * scale), px(im.height * scale)
    page = Image.new('RGB', (px(w), px(h)), 'white')
    page.paste(im.resize(size, Image.LANCZOS), ((page.width - size[0]) // 2, (page.height - size[1]) // 2))
    return page, ppi


def main(out, *files):
    out = Path(out); out.mkdir(parents=True, exist_ok=True)
    for f in map(Path, files):
        src = Image.open(f)
        icc = src.info.get('icc_profile')
        im = ImageOps.exif_transpose(src).convert('RGB')
        for name, mm in SIZES.items():
            page, ppi = sheet(im, *mm)
            if page is None:
                print(f'{f.name}: too small for {name} ({ppi:.0f} ppi, needs {LEAST})')
                continue
            to = out / f'{f.stem}-{name}.jpg'
            page.save(to, quality=97, subsampling=0, dpi=(PPI, PPI), icc_profile=icc)
            print(f'{to.name}: {page.width} x {page.height}, photo at {ppi:.0f} ppi')


if __name__ == '__main__':
    if len(sys.argv) < 3:
        sys.exit(__doc__)
    main(*sys.argv[1:])
