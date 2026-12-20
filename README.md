# lim.karhong — site

Open `index.html` in a browser to see it. There is nothing to install.

## How it's organised
Photos are grouped into four seasons: Spring, Summer, Autumn, Winter.
Visitors swipe through every photo; the season row at the bottom shows which season
they're in, with a thin bar showing how far through that season they are.
The site opens on the season it currently is in Japan.

## Adding a photo
1. Put the photo in the season's folder, e.g. `photos/summer/2-fireworks.jpg`.
2. In `index.html`, copy one `<section class="slide" …>` line from the same season,
   paste it where it belongs in that season's order, and change:
   - the file name in `src="…"`
   - the description in `alt="…"` (what's in the photo, for screen readers)
   - the caption in `<p>…</p>`
3. Seasons with no photos are hidden automatically.

Portrait (3:4 or taller) looks best on phones. Export at about 2000–2400 px on the long edge, JPEG quality ~80.
