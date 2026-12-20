# lim.karhong — site

Open `index.html` in a browser to see it. There is nothing to install.

## How it's organised
Photos are grouped into four seasons: Spring, Summer, Autumn, Winter.
Visitors swipe or tap (right side: next, left third: back) through every photo; the season row at the bottom shows which season
they're in, with a thin bar showing how far through that season they are.
The site opens on the season it currently is in Japan.

## Slideshow
Photos advance on their own (5 s each; the end card 7 s, then back to spring).
To change the timing, edit `PHOTO_MS` and `END_MS` near the bottom of `year.js`.

## Adding a photo
1. Put the photo in the season's folder, e.g. `photos/summer/4-fireworks.jpg`, and make a
   1080 px wide copy for phones next to it named `4-fireworks-1080.jpg` (JPEG quality ~74).
2. In `index.html`, copy one `<section class="slide" …>` line from the same season,
   paste it where it belongs in that season's order, and change:
   - both file names (`data-srcset` is the phone copy, `data-src` the full one)
   - `--c:#…`, the colour shown while the photo loads (any colour from the photo)
   - the description in `alt="…"` (what's in the photo, for screen readers)
   - the caption in `<p>…</p>`
3. Seasons with no photos are hidden automatically.

After the last photo there is an end card asking visitors to follow; it names the next season automatically.
Keep it as the last `<section>` inside `<main>`.

Portrait (3:4 or taller) looks best on phones. Export at about 2000–2400 px on the long edge, JPEG quality ~80.
