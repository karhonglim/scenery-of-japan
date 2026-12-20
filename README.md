# lim.karhong — site

One page in two parts:
1. **Slideshow** (top, full screen): a few favourite photos per season, playing on their own.
2. **Photo atlas** (scroll down): every photo pinned on a map of Japan, with trip replay,
   the trip in chapters, and colour and mood. Its photos live in `gallery/`.

The site is built with Next.js as plain static files (how it got there: `NEXTJS.md`).
- `app/components/`: the page's markup, one file per part, put together in order in `app/page.tsx`.
  The `<head>` (title, previews, fonts, the cover photo's early start) is `app/layout.tsx`.
- `app/behaviour/`: what the page does: `atlas.js` (map, search, colour, full screen), `year.js` (slideshow),
  `extras.js`, `trip.js` and `seasons.js`. `app/components/Behaviour.tsx` starts them once React has taken over the page.
- `app/site.css` and `app/atlas.css`: the styles. `app/slides.json`: the slideshow's photos.
- `public/`: everything served as it is (photos, `gallery/`, wallpapers, `places.json`, `chapters.json`, …).
  File paths below without `app/` or `tools/` in front are inside `public/`.

The atlas code comes from the ichigo-ichie atlas project.

To see it: `npm install`, then `npm run build`, which writes the whole site to `out/`. Serve `out/` so that it
appears at `/scenery-of-japan/`, as on GitHub Pages (or use `npm run dev` while working on it).
Pushing to `main` builds and publishes it (`.github/workflows/pages.yml`).

## How it's organised
Photos are grouped into four seasons: Spring, Summer, Autumn, Winter.
Visitors swipe or tap (right side: next, left third: back) through every photo; the season row at the bottom shows which season
they're in, with a thin bar showing how far through that season they are.
The site opens on the season it currently is in Japan.

## Slideshow
Photos advance on their own (2 s each; the end card 7 s, then back to spring). On phones, double-tap likes a photo and the share button opens the share sheet.
To change the timing, edit `PHOTO_MS` and `END_MS` near the bottom of `app/behaviour/year.js`.

## Adding a photo
1. Put the photo in the season's folder, e.g. `public/photos/summer/4-fireworks.jpg`, and make a
   1080 px wide copy for phones next to it named `4-fireworks-1080.jpg` (JPEG quality ~74).
2. In `app/slides.json`, copy one entry from the same season,
   paste it where it belongs in that season's order, and change:
   - `file`: the name without `.jpg` (the phone copy is found by adding `-1080`)
   - `color`, the colour shown while the photo loads (any colour from the photo)
   - `alt`, what's in the photo, for screen readers
   - `caption`
   - optionally `position`, which part of the photo stays in view on narrow screens (e.g. `"30% 50%"`)
3. Run `python3 tools/avif.py` to make the smaller AVIF copies (needs Pillow and NumPy). If you skip it,
   the slideshow falls back to the JPEG for that photo, so nothing breaks; it just loads a little slower.
4. Seasons with no photos are hidden automatically.

After the last photo there is an end card asking visitors to follow; it names the next season automatically.
It is part of `app/components/Slideshow.tsx`.

Portrait (3:4 or taller) looks best on phones. Export at about 2000–2400 px on the long edge, JPEG quality ~80.

## Updating the atlas photos
In the photo atlas on claude.ai, star favourites, click **Publish favourites**, then **Export zip**.
Unzip it into `public/` so the new `gallery/` folder replaces the old one (keep the zip's `index.html` out), run `python3 tools/avif.py`, then commit and push. Until that script has run, the atlas simply uses the JPEGs.
The atlas's own cover photo isn't shown on this page; the slideshow takes its place.

## Chapter names

The trip chapters take their names from `chapters.json`, keyed by the id of any photo in the chapter (ids are in `gallery/photos.json`). It sits outside `gallery/`, so exporting the atlas again doesn't replace it. A chapter with no entry falls back to its place name. Under each name, the place and photo count are shown.

## Extras (below the map)

- **Japan by month** is built from the atlas photos' dates (Japan time). Nothing to maintain.
- **Phone wallpapers** live in `wallpapers/`. To change them, edit `PICKS` in `tools/wallpapers.py` and run `python3 tools/wallpapers.py`. Under them, a "Want a different photo?" box lets visitors ask for another one: it copies their message and opens an Instagram chat with you (`ig.me/m/lim.karhong`), since the site has no server to receive messages. To change the account, search `ig.me` in `app/behaviour/extras.js`.
- **Before and after** appears once `edits.json` lists a pair; see `edits/README.md`.
- **About**: the text is in `app/components/About.tsx`. To add a portrait, save it as `public/me.jpg` and follow the comment there.
- **Share pages**: every photo has a small page under `p/` so a shared link previews as that photo. After adding slideshow photos or a new atlas export, run `python3 tools/share_pages.py`.
- **Counting visits and Follow taps** (GoatCounter, free, no cookies): make a site at goatcounter.com, then put its code (the `xxx` in `xxx.goatcounter.com`) in `goatcounter` under `other` in `app/layout.tsx` (it becomes `<meta name="goatcounter" content="xxx">`). Events counted: `follow-slideshow`, `follow-end-card`, `follow-bar`, `follow-about`, `like`, `share-slideshow`, `share-photo`, `month-…`, `wallpaper-…`, `wallpaper-request`, `wallpaper-request-photo`, `story-slideshow`, `story-photo`, `peek`, `before-after`, `place-…` (a place chip, e.g. `place-fuji`), `search` (typed a place).

## Spot tips

Each named chapter shows a small card: when the photo was taken (Japan time), the camera settings, a tip, and a "Where I stood" link to Google Maps. The tip is the `tip` in `chapters.json`, next to the chapter's `name`; a chapter without one still shows the time and settings.

## Links from Instagram

Use `https://karhonglim.github.io/scenery-of-japan/?ref=instagram` as the link in your bio. Any `?ref=` word works for other places, for example `?ref=ig-story` for a story link. In GoatCounter these visits show as a referrer and as a `from-instagram` (or `from-ig-story`) event; the page view itself is counted on the main page. The tag is removed from the address bar after counting, so it isn't passed on when someone copies the link.

## Section backgrounds

Each section below the slideshow sits on a soft, blurred version of one photo: a pale version for light mode and a deep one for dark mode, in `bg/`. To change which photo a section uses, edit `PICKS` in `tools/section_backgrounds.py` and run `python3 tools/section_backgrounds.py` (needs Pillow and NumPy). The script keeps every part of the background light (or dark) enough that the grey text still reads at 4.9:1 or better.

## Press and hold

Pressing and holding a photo in the trip, month strip or colour grid, or a wallpaper, shows it big with its name or date; letting go closes it. A normal tap still opens the full-screen view. The code is in `app/behaviour/extras.js` (search for `PEEK`).

## Faster photos (AVIF)

Every slideshow photo and every atlas photo (except the small thumbnails) has an `.avif` copy next to its `.jpg`, a little under half the size. Browsers that can show AVIF (nearly all) load those; the rest load the JPEGs. `tools/avif.py` makes the copies, all at AVIF quality 55 (chosen in a side-by-side test in Dec 2026: no visible difference on a phone, and about a quarter lighter than the earlier near-lossless copies). Change `QUALITY` in the script and run it with `--all` to redo them. It then sets `"avif": true` in `gallery/photos.json`; without that mark, the atlas uses the JPEGs. Share previews, wallpapers and thumbnails stay JPEG.

## Story images, wallpaper requests and the countdown

- **Story**: the slideshow (the icon left of share) and every full-screen photo have a Story button. It makes a 1080 × 1920 image: the photo on a blurred copy of itself, its name and date, and @lim.karhong. On phones the share sheet opens (Instagram Stories is one of the choices); on laptops the image downloads. The code is in `app/behaviour/extras.js` (search for `storyCard`).
- **Ask for wallpaper**: every full-screen photo has this button. It copies a message with the photo's link and opens an Instagram chat with you, like the box under the wallpapers.
- **Countdown**: the end card of the slideshow counts down to the next big moment of Japan's year: sakura (25 March), summer fireworks (26 July), autumn leaves (15 November) and snow (10 December). These are rough Tokyo dates; change them in `MOMENTS` in `app/behaviour/year.js`.

## Search by place and `places.json`

A search box above the map ("Search a place: Kyoto, Fuji, Nikko…") with chips for the places with the most photos. A search filters the map, the grid, the colour wheel and Japan by month together, and shows the matches in a strip under the box. Typed words must start a word of the place name, so "kyoto" finds Kyoto but not "Tokyo Tower".

Most atlas photos have no GPS, so `places.json` names their place by hand, keyed by photo id (`"id": "Kifune Shrine, Kyoto"`). The ids listed in `_check` are guesses worth confirming. A named photo is searchable and shows its place name. `_pins` in the same file gives each place name an approximate position (latitude, longitude), so the photo also gets a map pin at that landmark. It is marked "pinned at the landmark" in the viewer, and its Google Maps link searches the landmark by name. Guesses in `_check` get no pin until you confirm them (take the id out of `_check`). To change a name, edit `places.json`; if the new name is not in `_pins`, add its position there too. A photo's real GPS always wins.

Trip chapters use only GPS photos, so their hand-written names and tips stay with the right photos. The trip line on the map breaks wherever more than 2 days pass between photos, so each trip has its own route.

## Photo pins on the map

When the map is zoomed in past `THS` (map units per screen pixel, in `app/behaviour/atlas.js`), `drawPins()` draws each group of photos as a small print (`print()`), using the photo's thumbnail. Prints are cached in `PR` so moving the map never reloads them. Lower `THS` to make prints appear later (more zoom needed), raise it to make them appear sooner.

## Trip list (`app/behaviour/trip.js`)

Visitors tap "+ Save to trip" in the map viewer or on a full-screen photo (shown only for photos with a place). A "Trip list" button then appears at the bottom right: it opens their saved places in route order (nearest next stop from the first one saved), each with its thumbnail, the month it was photographed, a Google Maps link and Remove, plus "Route in Google Maps" (the first 10 places), "Share list" and "Clear list". The list is kept in the visitor's own browser (`localStorage` key `trip-list`, photo ids). A shared link ends in `#trip-ID.ID.ID`; it opens that list for the friend with "Save these to my list". GoatCounter counts `trip-save`, `trip-remove`, `trip-open`, `trip-route`, `trip-maps`, `trip-share`, `trip-shared-open`, `trip-shared-save`, `trip-clear` and `follow-trip`.

## Slideshow motion

The photo on screen slowly zooms and pans (`@keyframes drift` in `app/site.css`; `year.js` marks it `.live`). Four movements take turns by slide position. It pauses while the photo is held and is off for visitors who ask for less motion.

## Seasons collage, page colour, next-season card, contour lines (`app/behaviour/seasons.js`)

- **Collage** (`#collage`, right under the cover): the photos are plain `<figure className="cl-ph">` in `app/components/Seasons.tsx`. Each has `data-id` (a photo id from `gallery/photos.json`, so a tap opens it full screen), `data-speed` (how fast it drifts while scrolling: negative moves ahead of the page, positive lags behind), and its place in `style`: `--x`/`--y`/`--w` for wide screens, `--px`/`--py`/`--pw` for phones (positions are % of the stage; `--w` is vw, `--pw` is %). Phones show the 400 px thumbnail, wider screens the 800 px copy. To swap a photo, change its id in `data-id` and the three file names, and the caption.
- **Page colour**: `seasons.js` sets `body[data-tone]` to the section in the middle of the screen; the colours are in `app/site.css` (each section photo's average, light and dark). Each section's photo is drawn on its `::before` and fades out at the top and bottom (`--fade`).
- **Next in Japan card** (`#nextcard`): uses the countdown worked out in `year.js` (`window.nextMoment`); the thumbnails per moment are in `PHOTO` in `seasons.js`.
- **Contour lines**: `bg/contours.svg`, made by `python3 tools/contours.py` (`--seed N` for a different landscape). It is a mask on `body::before`, so its colour follows the text colour in light and dark.
- GoatCounter counts `collage-open`, `nextcard-open`, `nextcard-hide` and `follow-collage`.

## Fonts and loading speed

The two fonts (M PLUS 2 and DotGothic16) are served from the site itself: the files are in `app/fonts/` and `app/layout.tsx` loads them with `next/font/local`. Latin letters only, since the page has no Japanese text, and one M PLUS 2 file covers every weight. Their licences are in `public/fonts/OFL-*.txt`. Next gives the fonts generated names, so the styles use `--font`/`--dot` (set from `--mplus`/`--dotgothic` in `app/atlas.css`), and the Story card reads the names from the page. This replaced the Google Fonts stylesheet, which was 553 KB because it listed every Japanese character range, and blocked the page while it loaded.

Other loading choices: the slideshow loads the photo on screen first and its neighbours once it arrives; the map viewer and chapter photos give phones the 800 px copy instead of the 1600 px one; the photo-details reader (`exifr`) loads only in the atlas tool when photos are added.

Photo loading, in order of what the visitor sees:
- **Cover:** a small script in `<head>` (`COVER` in `app/layout.tsx`) starts the opening cover photo before anything else. It opens on the season it is in Japan and takes the first photo of each season from `app/slides.json`, so there is nothing to keep in step. A second small script right after the slideshow (`BOOT` in `app/components/Slideshow.tsx`) shows that photo before the rest of the page's code has arrived.
- **Grid:** tiles load as they come within 250 px of the screen (`gridIO`), and phones take the 400 px thumbnails.
- **Full screen:** the 800 px copy shows at once under the full photo; the next and previous photos load only after the one on screen has arrived (`lbAhead`).
- **Month strip and wallpapers:** their photos wait until the visitor is near (the month strip's observer, and `img[data-near]` in `app/behaviour/extras.js`), because the browser's own lazy loading reaches up to 2,500 px ahead on slow connections.
