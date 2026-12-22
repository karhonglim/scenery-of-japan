// When the cover can use the smaller 1080 px copy of a photo (1440 px tall) and still look sharp:
// a phone screen that is not high-resolution, or the laptop season panels on a screen whose height
// in device pixels is at most 1440. The cover preload (layout.tsx) and the slides (Slideshow.tsx)
// both use this, so the photo is only downloaded once.
export const SMALL_COVER = '(max-width: 799px) and (max-resolution: 1.5dppx), (min-width: 1000px) and (min-aspect-ratio: 5/4) and (max-resolution: 1.5dppx) and (max-height: 960px)';
// The tiny copy of a cover photo (about 12 KB, tools/avif.py) that shows until the full one has arrived.
// photos/winter/x.jpg -> photos/winter/x-first.avif
export const FIRST = '-first.avif';
// the three narrow season panels beside the cover on laptops
export const SMALL_PANEL = '(max-resolution: 1.5dppx) and (max-height: 960px)';
