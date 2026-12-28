# lim.karhong — site

A home page in two parts:
1. **Slideshow** (top, full screen): one photo per season, playing on their own.
2. **Photo atlas** (scroll down): a map of Japan with one photo per area, a season switch and trip replay,
   the trip in chapters, and colour and mood. Its photos live in `gallery/`.

Plus pages built from the same photos: one per place (`/places/tokyo/` …), one per season
(`/seasons/spring/` …), a list of places (`/places/`) and a trip planner (`/plan/`). See
"Place, season and planner pages" below.

The site is built with Next.js as plain static files (how it got there: `NEXTJS.md`).
- `app/components/`: the page's markup, one file per part, put together in order in `app/page.tsx`.
  The `<head>` (title, previews, fonts, the cover photo's early start) is `app/layout.tsx`.
- `app/behaviour/`: what the page does: `atlas.js` (search, colour, full screen), `map.js` (the photo map), `year.js` (slideshow),
  `extras.js`, `trip.js`, `seasons.js`, `count.js` (visitor counting, every page) and `viewer.js` (full-screen
  photos on the place and season pages). `app/components/Behaviour.tsx` starts them once React has taken over the
  home page; `app/components/sub/SubBehaviour.tsx` does the same on the other pages.
  A tap that comes before that (two or three seconds on a slow phone) is kept by `TAPS` in `app/head.ts` and made again when the button works: put a new
  button in its list, and call `window.taps?.('selector')` where its script is ready.
- `app/site.css`, `app/atlas.css` and `app/map.css` (the photo map): the styles. `app/slides.json`: the slideshow's photos.
- `public/`: everything served as it is (photos, `gallery/`, wallpapers, `places.json`, `chapters.json`, …).
  File paths below without `app/` or `tools/` in front are inside `public/`.

The atlas code comes from the ichigo-ichie atlas project.

To see it: `npm install`, then `npm run build`, which writes the whole site to `out/`. Serve `out/` so that it
appears at `/scenery-of-japan/`, as on GitHub Pages (or use `npm run dev` while working on it).
The build ends with `tools/trim_pages.js`, which takes out two spare copies of the styles that Next.js leaves in every page.
Pushing to `main` builds and publishes it (`.github/workflows/pages.yml`).

## How it's organised
The cover has one photo for each season: Spring, Summer, Autumn, Winter. Every other photo is in the atlas.
It is set like a photo book: only the name, the season's character
(春 夏 秋 冬), the caption and Follow sit on the photo. A tap brings up the other seasons, Story, Share, Play and
Map, and pauses the slideshow until the next tap. With a mouse those buttons show while it moves, and a click goes
to the next photo (left third: back).
The site opens on the season it currently is in Japan and goes on through the seasons that follow, to a last page: what comes next in Japan, and Follow.

The home page has four parts: the cover, Japan, place by place (Explore), the map and Japan, season by season (the seasons and months, in
`Months` in `app/components/Explore.tsx`), then the latest Instagram posts and a short foot. The rest is on `/album/` (`app/album/page.tsx`): the seasons
collage, the trip chapters, Colour and mood, before and after, and About. The Menu in the bar
and the foot (`MORE` in `app/data/site.ts`) lead there. Links shared
before the move (`#chapters`, `#months`, `#mood`, `#about`, `#collage`, `#go`) are sent on by a small script in `app/page.tsx`. Japan by month (`#months`) is now "Where should I go?" (`/where/`).

## The bar (every page)
Places, Map, Seasons, Menu and Follow, the same words in the same order on every page except the season books: `app/components/Nav.tsx`.
On phones it is at the foot of the screen, also under the cover photo, where Follow is left to the cover's own button. On wider screens it is at
the top, and on the home page it slides in once the cover is scrolled away. The page or part being looked at is marked. The Menu's links, in
three groups, are `MENU` in `app/data/site.ts`.

## Colour wheel (`/album/#mood`)
`app/behaviour/wheel.js`: one petal for each vertical photo, in the photo's own colour (`petal()`), in the order of the rainbow, greys last. The
more vivid the colour, the longer the petal. Tap a petal, drag sideways or use the arrow keys to go round; the photo in the middle opens full
screen. A mood folds the other petals away. The grid's "by colour" is the same order. New photos join by themselves. Check: `tests/wheel.js`.

## Slideshow
Photos advance on their own (2 s each; the last page 7 s, then back to the first photo). On phones, double-tap likes a photo and the share button opens the share sheet.
To change the timing, edit `PHOTO_MS` and `END_MS` near the bottom of `app/behaviour/year.js`.

## Piles of prints (`/fuji/`, `/book/people/`)
Two pages where whole photos land on each other like prints as the visitor scrolls, while one thing in them never moves: the summit in **24 views of
Mount Fuji** (one photo of each view, by the time of day) and the person in **Someone in a big place** (one year, from April to April).
At the end the pile is dealt out as one sheet, where a tap goes back to a photo; before that a tap opens the photo on top full screen.
- **Photos:** `app/data/piles.ts`, one line per photo: its id, where that one thing is in it, and its paper. `python3 tools/pile.py ID X Y` prints a line.
  The 24 in the title follows the list. Times, places, months and distances come from the photos, the stories of the people from their captions.
  To keep it at 24, a new photo of Mount Fuji takes the place of one that looks most like it or shows the same spot.
- Choose photos where the point is not near an edge: a print is as large as it can be and still be whole, so a point at the edge makes it small on a phone.
- **Files:** `app/components/Pile.tsx` and `app/pile-page.css` (both pages), `app/components/Prints.tsx` and `app/pile.css` (the prints, all their sizes and
  places, and `FujiBand`, the way in on other pages: these two stay small, since the home page loads them), `app/behaviour/pile.js`
  (which print is on top, the paper, the sheet). The name, line, kanji and cover of the people page are `PEOPLE` in `app/data/books.ts`.
- The ways in: the home page and the Mount Fuji place page (`FujiBand`), a band on every season page (`PeopleBook` in `app/components/sub/Cards.tsx`), the menu,
  the search on the map, and from the sheet of one page to the other (`next`).
- GoatCounter counts the pages, `fuji-end` and `people-end` (reached the sheet), `follow-fuji` and `follow-book-people`. Check: `tests/pile.js`.

## Photo books (`/book/winter/` …)
A short set of photos for each season, one to a page, swiped sideways like a photo book. The link beside Follow on the
cover ("Winter photo book") opens the book of the season on show; its last page turns to the next season's paper and
leads into the next book.
Under each photo stand its place and its story, which is its caption (`tools/captions.json`, see "Captions for new photos").
Very short windows leave the story out, so that the photo stays large.
- **Photos:** `app/data/books.ts`, a list of atlas photo ids per season, in the order the season unfolds. Leave the season's cover
  photo out (visitors have just seen it). 6 to 13 photos works well; the counts on the page and the cover follow the list.
- **When and where:** the usual dates come from `app/data/moments.ts`, the place links from `app/data/areas.ts`.
- **Files:** `app/components/sub/Book.tsx` (the book), `app/book/[season]/page.tsx`, `app/season-book.css`, `app/behaviour/book.js`.
- The cross of a season's book leads to that season on the cover.
- **Opening and closing:** the cover turns on its left edge to show the first page, and the last page of a season turns to the next book the same way
  (page transitions in `app/season-book.css`; closing is in `app/pages.css`). Back, older browsers and visitors who ask for less motion get a plain change.
- The page being looked at is kept in the address (`#p5`), so Back returns to the same photo.
- **Loading:** phones get the large copy of each photo, since a print is almost as wide as the screen. The first photo loads alone, over its tiny copy from
  `gallery/first/`, and the next two follow once it has arrived.
- GoatCounter counts `book-<season>` (opened), `book-end-<season>` (reached the last page), `book-details` and `follow-book-<season>`. Check: `tests/book.js`.

## Full-screen photos
A full-screen photo follows the finger: sideways the next one comes in beside it, downwards it closes and shrinks back into its place, and two
fingers zoom. Both viewers (`atlas.js` on the home page and `/album/`, `viewer.js` on the other pages) share `app/behaviour/swipe.js`. Check: `tests/swipe.js`.
Above every full-screen photo are your name and Follow, as over a post on Instagram (`.vby` in `app/ask.css`; the markup is in
`app/components/Atlas.tsx` and `viewer.js`), so someone who opens a shared link sees at once whose photo it is. Counted as `follow-photo-top`.

## Changing a cover photo
The cover shows one photo per season. When you replace one, add the old one to `app/former-slides.json` (its share page's name in
`public/p/`, then its id in the atlas) and run `python3 tools/share_pages.py`, so links people shared still open it. Keep its files in
`public/photos/`.

1. Put the photo in the season's folder, e.g. `public/photos/summer/4-fireworks.jpg`, and make a
   1080 px wide copy for phones next to it named `4-fireworks-1080.jpg` (JPEG quality ~74).
2. In `app/slides.json`, change that season's entry:
   - `file`: the name without `.jpg` (the phone copy is found by adding `-1080`)
   - `color`, the colour shown while the photo loads (any colour from the photo)
   - `text` and `shade`, the photo's own two colours on the cover: `text` for the name, season, caption and Follow
     button, `shade` for the soft shadow behind them. Pale type on a dark shade suits most photos; for a bright
     photo (snow, open sky) swap them, dark type on a pale shade. Without them the cover uses white on near-black
   - `alt`, what's in the photo, for screen readers
   - `caption`
   - optionally `position`, which part of the photo stays in view on narrow screens (e.g. `"30% 50%"`)
   - optionally `place`, the place page the caption links to (a slug from `app/data/areas.ts`, e.g. `"tokyo"`); without it the caption links to the season's page
3. Run `python3 tools/avif.py` to make the smaller AVIF copies (needs Pillow and NumPy). If you skip it,
   the slideshow falls back to the JPEG for that photo, so nothing breaks; it just loads a little slower.
4. Sharp phone screens (most phones) show the full-size `.avif`/`.jpg`; the `-1080` copies are for older,
   lower-density screens, including laptops whose screen is at most 1440 device pixels tall (the rule is in
   `app/cover-media.ts`). On laptops the cover shows the four seasons side by side: the season on show is
   the slideshow, and each other panel shows its season's photo.

After the last photo comes the last page: a photo of the next big moment of Japan's year, about how many days until it starts, and Follow.
The four moments (sakura, summer fireworks, autumn leaves, snow), their usual dates, photos and colours are in `app/data/next.ts`; the one that
comes next is picked by itself. A photo there should be upright, quiet at the foot (the words go there) and not be on the home page already.

Portrait (3:4 or taller) looks best on phones. Export at about 2000–2400 px on the long edge, JPEG quality ~80.

If the photo isn't in the atlas (its place finds nothing in the search), add it to `COVERS` in `tools/cover_to_atlas.py`, give it a place name and a position in `public/places.json`, and run that script, then `tools/avif.py`, `tools/share_pages.py` and `tools/og_pages.py`. Run the script again after a new atlas export. A photo without a known date shows only its season. If a caption is hard to read on a busy photo, set `pool` (0 to 1) in `app/slides.json` for a stronger shade behind it.

## Updating the atlas photos
In the photo atlas on claude.ai, star favourites, click **Publish favourites**, then **Export zip**.
Unzip it into `public/` so the new `gallery/` folder replaces the old one (keep the zip's `index.html` out), run `python3 tools/avif.py`, then commit and push. Until that script has run, the atlas simply uses the JPEGs.
The atlas's own cover photo isn't shown on this page; the slideshow takes its place.

Finished photos exported from Lightroom can go in directly instead: `python3 tools/add_photos.py FILE.jpg …`, then `tools/avif.py`, then the steps below.
Their ids look like `p261121n0027`. An atlas export doesn't contain them, so after one, bring back their files and their entries in `gallery/photos.json` from git.
Four photos were cleaned in the site's copies only (December 2026): a dust speck removed from `pmxuhi1nvn86h5`, `pmxuhi76uikw5g` and `pmxuhlqlseeqsk`, and the sea levelled in
`pmxuhlqlseeqsk` and `pmxuhm2eqk9ljw`. An atlas export brings the old ones back, so bring these back from git too, unless the originals have been fixed in Lightroom.
A photo exported as PNG has no camera data, so the atlas gives it the time the file was saved. Two were put right from the camera originals (December 2026): `pmxuhhzokncd86`
(17 May 2026, 03:12) and `pmxuhhx73jrkyr` (20 December 2025, 19:04). The Lake Suwa fireworks
`pmxuhmcur3ysky` were on 15 August 2026 (Kar Hong's word); the hour isn't known, so that photo has `"dayOnly": true` and shows no hour. An atlas export brings the wrong times back, so bring these three back from git.
A new export of a photo that is already there replaces it and keeps its links. Give each new photo a line in `app/data/alts.json`, one in `app/data/moods.ts` for "Where should I go?" and, if it belongs on a season page, a place in `app/data/season-pages.ts`.

## Captions for new photos

The caption shows under a photo opened full screen from the map, the grid or the trip. Claude drafts it when new photos are added, and nothing goes
on the site until the owner has approved it. The drafting happens in the claude.ai project, so the site and the deploy run no AI and need no key.
After the new photos are in `gallery/` (either way above):

1. `python3 tools/new_photos.py draft FOLDER` lists every photo that is new, with what is known about it (date, GPS, place name), and makes numbered
   pictures of them. Keep `FOLDER` outside the repository, which is public.
2. Look at each photo and write its `caption` in `FOLDER/drafts.json`: one plain line, at most 90 characters, about what can be seen. Leave out the place name, which
   is shown above it. **Never guess a place.** If `place` is empty, ask the owner, showing the numbered picture; photos taken around the same time are only a clue for the question.
3. Where a photo has a `note`, it is the first one of a place without an entry in `app/data/visit.json`: look up when to go and how to get there on official pages, and put
   those pages in `src` and the month in `checked` (`2026-12`). No prices. Delete `note` if nothing reliable turns up.
   When the owner names a new place, add its position to `_pins` in `places.json`.
4. `python3 tools/new_photos.py check FOLDER` finds captions that are too long or name a place the photo isn't known to be from. Then show the owner the pictures and the numbered list.
5. `python3 tools/new_photos.py apply FOLDER 1 3 4` puts only the approved numbers on the site.

Approved captions are kept in `tools/captions.json`. A new atlas export replaces `gallery/photos.json` and drops them: `python3 tools/new_photos.py restore` puts them back.
Photos that were on the site before 22 December 2026 count as dealt with; to draft captions for some of them, give their ids: `draft FOLDER id id`.

## Hiding similar photos

`app/data/similar.json` lists photos kept off the site because a very similar one is shown: the hidden photo's id, then the id of the one that stays.
The hidden photos' files stay in `gallery/`, so deleting a line brings a photo back. Links and saved trips that point to a hidden photo open the one that stays.
Where a scene has a wide and an upright version, the upright one stays (owner's choice, December 2026). Don't list a photo used in
`books.ts`, `piles.ts`, `season-pages.ts`, `map-areas.json`, a `hero` in `areas.ts` or `chapters.json`, and keep at least 3 photos for each place page. After a change run `python3 tools/og_pages.py`.

## The trip (`public/chapters.json`)

The chapters of the trip on `/album/` are chosen by hand, in the order they were travelled: eleven, from Hokkaido to Kyushu. Each has a `name`, `where` (the places in it; the month is added
from the first photo), `photos` (ids from `gallery/photos.json`: the first leads the chapter, two or three more stand under its words) and optionally a `tip`. The story is the lead photo's own caption.
Under it are the time it was taken (Japan time), the camera settings, the tip, and a link to Google Maps: "Where I stood" when the photo has its GPS position, else "Find it on Google Maps", the place by name.
Any photo can be in a chapter, with or without GPS. Every photo is shown whole. On phones the chapters are a sideways row, as tall as the chapter on show (`app/behaviour/chapters.js`). The file sits outside `gallery/`, so exporting the atlas again doesn't replace it; a photo that is no longer on the site drops out of its
chapter, and a chapter without photos is left out. The code is `spread` and `spreadHtml` in `app/behaviour/atlas.js`.

## Extras (on `/album/`)

- **Phone wallpapers** are switched off since 22 December 2026: set `WALLPAPERS` to `true` in `app/data/site.ts` to bring back the section, its links and the "Ask for wallpaper" button. They live in `wallpapers/`. To change them, edit `PICKS` in `tools/wallpapers.py` and run `python3 tools/wallpapers.py`. Under them, a "Want a different photo?" box lets visitors ask for another one: it copies their message and opens an Instagram chat with you (`ig.me/m/lim.karhong`), since the site has no server to receive messages. To change the account, search `ig.me` in `app/behaviour/extras.js`.
- **Before and after** appears once `edits.json` lists a pair; see `edits/README.md`.
- **About**: the text is in `app/components/About.tsx`. To add a portrait, save it as `public/me.jpg` and follow the comment there.
- **Share pages**: every photo has a small page under `p/` so a shared link previews as that photo. Its title is the place name from `places.json` and the date, and its text is the caption. After adding slideshow photos, changing names or captions, or a new atlas export, run `python3 tools/share_pages.py`.
- **Counting visits and Follow taps** (GoatCounter, free, no cookies): make a site at goatcounter.com, then put its code (the `xxx` in `xxx.goatcounter.com`) in `goatcounter` under `other` in `app/layout.tsx` (it becomes `<meta name="goatcounter" content="xxx">`). Events counted: `follow-slideshow`, `follow-end-card` (the cover's last page), `follow-photo-top` (above a full-screen photo), `follow-bar`, `follow-about`, `like`, `share-slideshow`, `share-photo`, `month-…`, `wallpaper-…`, `wallpaper-request`, `wallpaper-request-photo`, `story-slideshow`, `story-photo`, `story-in-app` (Story tapped inside Instagram), `story-open-browser`, `peek`, `before-after`, `place-…` (a place chip, e.g. `place-fuji`), `search` (typed a place).

## Ask about this photo (`app/data/visit.json`)

A full-screen photo shows only the photo, its place, its caption and one button, More (`app/behaviour/ask.js`). It opens a sheet, on the paper of the photo's season. First come the answers for that place: when to go, how to get there and sometimes one thing worth knowing. Under them are Save to trip, Google Maps, Copy link, Story and Follow, then the date, camera and settings in small print. A place without an answer shows the rest. The season books show the same answers under "When and where". Nothing is asked of an AI while someone visits: the answers are written in advance and checked by hand.

- **An answer** is keyed by the exact place name in `places.json`: `when` and `how` (up to 160 characters each), `know` (optional, up to 140), `src` (the pages the facts came from), `checked` (year and month) and `ok`. Only answers with `"ok": true` are on the site; the rest are drafts. Leave prices out, and leave out a place whose exact spot isn't known.
- **To see drafts too**, build with `ASK_DRAFTS=1 npm run build`.
- **After renaming a place**, rename its answer as well; `python3 tools/check_places.py` lists answers that no photo uses.
- Look the answers up again about once a year, and set `checked` to the new month. The Nikko (ropeway), Ginzan Onsen (winter dates) and Sakura (building work) ones will go out of date first.
- Files: `app/behaviour/ask.js`, `app/ask.css`; `app/visit.json/route.ts` makes the small file the page reads when a photo is first opened. GoatCounter counts `ask`.

## Dates for 2027 (`app/data/forecast.json`)

What to expect in 2027, place by place: its own page (`/forecast/`), a line on the place and season pages, "And in 2027?" under More and in the books, and "At their best on your dates" in the planner. The text and the dates are written once, in `app/data/forecast.json`.

- **A row**: `m` the moment (a key of `moments.ts`), `name` and `in` what the page prints, `places` the exact names in `places.json` it answers for, `from`, `best` and `to` (year-month-day). `what` replaces the moment's name.
- **How sure:** a row with `within` (days; 8 of 10 past years fell inside it) was tested and prints a day, "about 27 March", with a solid bar. A row without it was not tested, or uses the dates of a place nearby: it prints only "early", "mid" or "late" and the bar fades out. Never give a row `within` to make it look better. `say` replaces the words, for events whose day isn't announced yet.
- `"only": "page"` keeps a row on `/forecast/`, where the place's own answer in `visit.json` already gives the same dates.
- **To change a date:** change the row and `made` (year and month), then build. After the sakura update of 5 January, change the cherry rows only if it is clearly better than the average, and check the sakura day in `next.ts`.
- **Closed places:** when a row says a place is closed, or gone after a day of the year, put it in `app/data/closed.ts` too. The planner and "Where should I go?" then leave it out, and take it back by themselves when the date has passed.
- **For the next year:** set `year` and replace every row. The lines and links disappear by themselves on 1 January after `year` (`CURRENT` in `forecast.ts`; the nightly build does it), so nobody is sent to an old forecast. The page itself stays for old links.
- Files: `forecast.ts` (words and checks), `forecast-rows.ts` (links), `app/components/sub/Dates.tsx` (the lines), `app/forecast/`, `app/forecast.css`, `tests/forecast.js`. Its share picture comes from `tools/og_pages.py`. `python3 tools/check_places.py` lists places here that no photo uses.

## Links from Instagram

Use `https://karhonglim.github.io/scenery-of-japan/?ref=instagram` as the link in your bio. Any `?ref=` word works for other places, for example `?ref=ig-story` for a story link. In GoatCounter these visits show as a referrer and as a `from-instagram` (or `from-ig-story`) event; the page view itself is counted on the main page. The tag is removed from the address bar after counting, so it isn't passed on when someone copies the link.

## The look below the cover (`app/book.css`)

Everything below the cover follows the photo book: one flat paper colour and one ink per season, square prints, headings in Shippori Mincho, and few words on top of photos. `app/book.css` is loaded last and overrides `app/site.css`. The season comes from today's date in Japan (an inline script in `app/layout.tsx` sets `html[data-now]`); a season page uses its own season. To change a colour, edit `--paper`, `--deep` and `--pale` at the top of `app/book.css`. The blurred section photos, the contour lines and the per-section page colours described under "Section backgrounds" and "Seasons collage" are no longer shown.

## Section backgrounds

Each section below the slideshow, except the map (it has its own colours), sits on a soft, blurred version of one photo: a pale version for light mode and a deep one for dark mode, in `bg/`. To change which photo a section uses, edit `PICKS` in `tools/section_backgrounds.py` and run `python3 tools/section_backgrounds.py` (needs Pillow and NumPy). The script keeps every part of the background light (or dark) enough that the grey text still reads at 4.9:1 or better.

## Press and hold

Pressing and holding a photo in the trip, month strip or colour grid, or a wallpaper, shows it big with its name or date; letting go closes it. A normal tap still opens the full-screen view. The code is in `app/behaviour/extras.js` (search for `PEEK`).

## Faster photos (AVIF)

Every slideshow photo and every atlas photo has an `.avif` copy next to its `.jpg`, a little under half the size. Browsers that can show AVIF (nearly all) load those; the rest load the JPEGs. `tools/avif.py` makes the copies, all at AVIF quality 55 (chosen in a side-by-side test in Dec 2026: no visible difference on a phone, and about a quarter lighter than the earlier near-lossless copies). Change `QUALITY` in the script and run it with `--all` to redo them. The Ainokura snowfall cover photo is at 45 (`QUALITY_FOR`), because the falling snow made its file twice the size of the others. It then sets `"avif": true` in `gallery/photos.json`; without that mark, the atlas uses the JPEGs. Share previews and wallpapers stay JPEG.

The script also makes a tiny copy (300 px, about 12 KB) of each cover photo in `app/slides.json`, named `<photo>-first.avif`. On a slow connection the cover shows it at once, a little soft, until the full photo has arrived. The atlas photos have one each in `gallery/first/`, for the big photo at the top of the place pages; the season pages use the cover's. The large photo that opens each month or season on those pages also shows its tiny copy first. The photo rows and the "Getting there" pictures wait until the big photo has arrived or the visitor scrolls (`app/components/sub/Hero.tsx`). A link to one photo (`#photo-<id>`) works the same way on the home page: that photo loads first and the cover behind it waits (`app/layout.tsx`).

## Story images, wallpaper requests and the countdown

- **Story**: the slideshow (the icon left of share) and every full-screen photo (under More) have a Story button. It makes a 1080 × 1920 image: the photo on a blurred copy of itself, its name and date, and @lim.karhong. On phones the share sheet opens (Instagram Stories is one of the choices); on laptops the image downloads. Instagram's own browser on Android can do neither, so there Story opens a small sheet that offers the same photo in the phone's browser. The code is in `app/behaviour/story.js`.
- **Ask for wallpaper**: every full-screen photo has this button. It copies a message with the photo's link and opens an Instagram chat with you, like the box under the wallpapers.
- **Countdown**: the last page of the cover counts down to the next big moment of Japan's year: sakura (25 March), summer fireworks (26 July), autumn leaves (15 November) and snow (10 December). These are rough Tokyo dates; change them in `app/data/next.ts`.

## The search on the map and `places.json`

The magnifying glass beside the map's title opens a search box. A search filters the map: it moves to the photos found and shows them in the strip under it. Typed words must start a word of the place name, so "kyoto" finds Kyoto but not "Tokyo Tower".

It also understands what is in the photos (`app/data/search-words.ts`, loaded when the box opens). A subject typed in full comes first ("sakura", "snow",
"mount fuji", "people": the photos of that moment in `moments.ts`, or of that pile in `piles.ts`, with a link to its page), then place names ("sakura furusato" is
the park), then the start of a subject, and last the words of the descriptions in `alts.json` ("train", "torii"). To add a word, put it on its subject's line there.

Most atlas photos have no GPS, so `places.json` names their place by hand, keyed by photo id (`"id": "Kifune Shrine, Kyoto"`). The ids listed in `_check` are guesses worth confirming. A named photo is searchable and shows its place name. `_pins` in the same file gives each place name an approximate position (latitude, longitude), so the photo also gets a map pin at that landmark. Its Google Maps link searches the landmark by name. Guesses in `_check` get no pin until you confirm them (take the id out of `_check`). To change a name, edit `places.json`; if the new name is not in `_pins`, add its position there too. A photo's real GPS always wins.

End each place name with its prefecture or a town listed in `app/data/prefectures.json` ("Chureito Pagoda and Mount Fuji, Fujiyoshida"). That ending alone decides which prefecture card and page the photo goes on, so "Fujien" can't end up under Fuji. After adding or renaming photos, run `python3 tools/check_places.py`: it lists photos with no place, names without a known prefecture, and photos whose position is outside the prefecture they are named after. The deploy runs it too and shows a warning, without stopping. A photo it can't place stays off the cards until it has a name.

The trip line on the map breaks wherever more than 2 days pass between photos, so each trip has its own route.

## The photo map (`app/behaviour/map.js`, `app/components/PhotoMap.tsx`, `app/map.css`)

- **Areas:** `app/data/map-areas.json` lists each area: its `name`, where it is (`at`), where its print sits in the sea (`print`), both in map units, and the photo it shows for each season (`photo`, with `all` for All Year). The photo must really be from the place named. After changing a photo, run `python3 tools/map_prints.py`; it makes the small prints in `gallery/print/`.
- **Seasons:** 春夏秋冬 and All Year choose the photos and the map's colours (in `app/map.css`). The map opens on the season it is in Japan.
- **Enlarging:** holding a print enlarges its photo whole, with its place's name and its spot on the map marked, until it is let go.
- **An area:** tapping a print moves the map there and shows the area's photos in a strip. Swiping the strip moves the marker; tapping the photo in the middle opens it full screen.
- **Replay my trips** shows one photo per day for 1.5 seconds each, in the colours of its season. The slider goes to any day.
- **Outline:** `app/behaviour/outline.js` holds the coast (Natural Earth, public domain) and the prefecture borders (jpn-atlas, from Geospatial Information Authority of Japan data; licence in `public/licences/jpn-atlas.txt`). It loads when the visitor gets close to the map.
- GoatCounter counts `map-enlarge`, `map-<area>`, `map-<season>` and `map-replay`.

## Trip list (`app/behaviour/trip.js`)

Visitors tap "+ Save to trip" on the map (once an area is open) or under More on a full-screen photo (shown only for photos with a place). A "Trip list" button then appears at the bottom right: it opens their saved places in route order (nearest next stop from the first one saved), each with its thumbnail, the month it was photographed, a Google Maps link and Remove, plus "Route in Google Maps" (the first 10 places), "Share list" and "Clear list". The place, season, planner and "Where should I go?" pages save to the same list (`app/behaviour/trip-store.js`); their "See your trip list" opens it on the home page (`#trip`). The list is kept in the visitor's own browser (`localStorage` key `trip-list`, photo ids). A shared link ends in `#trip-ID.ID.ID`; it opens that list for the friend with "Save these to my list". GoatCounter counts `trip-save`, `trip-remove`, `trip-open`, `trip-route`, `trip-maps`, `trip-share`, `trip-shared-open`, `trip-shared-save`, `trip-clear` and `follow-trip`.

## Slideshow motion

The photo on screen slowly zooms and pans (`@keyframes drift` in `app/site.css`; `year.js` marks it `.live`). Four movements take turns by slide position. It pauses while the photo is held and is off for visitors who ask for less motion.

## Seasons collage, page colour, contour lines (`app/behaviour/seasons.js`)

- **Collage** (`#collage`, at the top of `/album/`): the photos are plain `<figure className="cl-ph">` in `app/components/Seasons.tsx`. Each has `data-id` (a photo id from `gallery/photos.json`, so a tap opens it full screen), `data-speed` (how fast it drifts while scrolling: negative moves ahead of the page, positive lags behind), and its place in `style`: `--x`/`--y`/`--w` for wide screens, `--px`/`--py`/`--pw` for phones (positions are % of the stage; `--w` is vw, `--pw` is %). Phones show the 400 px thumbnail, wider screens the 800 px copy. To swap a photo, change its id in `data-id` and the three file names, and the caption. On phones the line comes first and the photos sit under it in two columns, so the phone positions (`--px`/`--py`/`--pw`) are no longer used.
- **Page colour**: `seasons.js` sets `body[data-tone]` to the section in the middle of the screen; the colours are in `app/site.css` (each section photo's average, light and dark). Each section's photo is drawn on its `::before` and fades out at the top and bottom (`--fade`).
- **Contour lines**: `bg/contours.svg`, made by `python3 tools/contours.py` (`--seed N` for a different landscape). It is a mask on `body::before`, so its colour follows the text colour in light and dark.
- GoatCounter counts `collage-open` and `follow-collage`.

## Fonts and loading speed

The three fonts (M PLUS 2, DotGothic16 and, for the cover, Shippori Mincho B1) are served from the site itself: the files are in `app/fonts/` and `app/layout.tsx` loads them with `next/font/local`. Latin letters only, except that Shippori Mincho B1 also has the four season characters 春夏秋冬, 人 (the way to Someone in a big place) and the characters of the place names on the Explore cards (`kanji` in `app/data/areas.ts`; any other Japanese text would need a new copy of the font), and one M PLUS 2 file covers every weight. Their licences are in `public/fonts/OFL-*.txt`. Next gives the fonts generated names, so the styles use `--font`/`--dot`/`--book` (set from `--mplus`/`--dotgothic`/`--mincho` in `app/atlas.css`), and the Story card reads the names from the page. This replaced the Google Fonts stylesheet, which was 553 KB because it listed every Japanese character range, and blocked the page while it loaded.

Other loading choices: the slideshow loads the photo on screen first and its neighbours once it arrives; chapter photos give phones the 800 px copy instead of the 1600 px one; the photo-details reader (`exifr`) loads only in the atlas tool when photos are added.

Photo loading, in order of what the visitor sees:
- **Cover:** a small script in `<head>` (`COVER` in `app/layout.tsx`) starts the opening cover photo before anything else. It opens on the season it is in Japan and takes the first photo of each season from `app/slides.json`, so there is nothing to keep in step. A second small script right after the slideshow (`BOOT` in `app/components/Slideshow.tsx`) shows that photo before the rest of the page's code has arrived.
- **Grid:** tiles load as they come within 250 px of the screen (`gridIO`), and phones take the 400 px thumbnails.
- **Full screen:** the 800 px copy shows at once under the full photo; the next and previous photos load only after the one on screen has arrived (`lbAhead`).
- **Explore cards and the Instagram strip:** they wait for the cover's photos, or for the first scroll (`loadCards` in `app/behaviour/explore.js`).
- **Month strip and wallpapers:** their photos wait until the visitor is near (the month strip's observer, and `img[data-near]` in `app/behaviour/extras.js`), because the browser's own lazy loading reaches up to 2,500 px ahead on slow connections.

## Place, season and planner pages

Built when the site is built, from `gallery/photos.json` and `places.json`, so a new photo
shows up on its place's page and in the planner by itself. The season pages are chosen by hand.

- **Places** (`app/places/[slug]/page.tsx`): the list of places is `app/data/areas.ts`. Each is a
  prefecture (Kyushu is a region) with a `slug` (its address), a `name`, its `kanji`, `prefs` (the prefectures it
  covers), `q` (searches on the map that offer the page), a one-line `lead`, `hero`, the id of the photo at the top (an upright one; it is
  shown whole and not repeated below), and `charLeft` where the kanji would cover the subject at the top right on phones. A place needs at least 3 photos to get a page.
  A season with more than eleven photos shows the strongest nine and keeps the rest behind a button (`parts` in the page).
  Each page has, in this order: a line of links to its parts, the photos by season (tap for full screen), when to go (the months photographed, and
  under them a line for each seasonal moment, `app/components/sub/Year.tsx`) with a small map, its places with when to go and how to get
  there (`app/data/visit.json`, four and a button for the rest) and the five nearest places. The photos come first because they are what people came for.
- **The last page** (`Footer` in `app/components/About.tsx`) is the same on every page, with the number of followers beside Follow (see "Latest on Instagram"). Each page says what to follow for in `end` (`Page` in `app/components/sub/Shell.tsx`).
- **Seasons** (`app/seasons/[season]/page.tsx`): the season's slideshow photo with a list of its moments, then a chapter for each moment (Snow country, Clear views of
  Fuji …), links to the places with more of the season, Someone in a big place and the other seasons. The photos are chosen by hand in `app/data/season-pages.ts`:
  about 80 for the four pages, each shown once, and only photos that can be taken in that season (owner's choice, December 2026). A new photo doesn't join by itself: add its id to a chapter there.
- **Chapters** (`Chapter` in `app/components/sub/Tiles.tsx`): each moment of a season page and each season of a place page opens like a chapter,
  with its name set large and one photo out to the edge of the page, then the rest in rows, every photo whole, with its place and its story under it. On a season page the first photo in the list
  opens the chapter. On a place page `openerOf` (`app/data/photos.ts`) works it out: one listed in `OPENERS` (`app/data/books.ts`), else one from the season books, else the most colourful, upright
  ones first. To choose another, add its id to `OPENERS`.
- **Rows:** on phones a photo has a row of its own, or two upright ones share a row; the pairs of the season pages are in brackets in `season-pages.ts`, and on the place pages the photos
  not named there or in its `LARGE` list stand in pairs (`phoneRows`). Two in a row show their place only (the story, where the place isn't known); the story is one tap away. Wider screens split the same photos into rows of one height, at most three to a row (`split`).
- **Moments** (`app/data/moments.ts`): sakura, wisteria, red leaves, snow and so on, each with typical dates
  (`from`/`to` as month-day; they are typical years, not forecasts) and the photos that show it. Used by the
  season pages (names, dates and words), the place pages and the planner.
- **Planner** (`/plan/`, `app/components/sub/Planner.tsx`): a visitor picks dates (or a moment from the list of the year, or taps "Plan a trip for
  cherry blossom" on a season page, `?m=sakura`) and sees what is in season, as many places as the days leave time for with
  the days to spend at each, the rest under "With more time", and buttons to open it as a trip list on the map, to get
  Google Maps directions and to share the plan. A photo of something seasonal counts when that is in season at its own place
  (`forecast.json`, else `moments.ts`); others count within 10 days of the day they were taken, or all year if `moods.ts` says
  so. A place in season counts too when its photo shows another time of year (Kyoto in blossom), after the photos that
  do show it. `app/data/trip-route.ts` chooses the stops and their order: at most ten, on straight-line distances, by how many sights they have (not how many
  photos), and one day for a single sight on the way. Under each stop stand only the sights its days leave time for (`fits`): those within 25 km of each other
  share a day, one further off costs a day more, or two beyond 50 km. The menu and the picker below lead to it.
- **Where should I go?** (`/where/`, `app/where/page.tsx`, `app/components/sub/Where.tsx`): a visitor taps a month and a mood
  and gets three photos with their places, then others. There is no AI in it: `app/data/moods.ts` lists each scene with its moods
  and the months it looks like that. After adding a photo, add its id there (to the line of the same scene, or a new line); until
  then it only comes up for its own month with no mood chosen. A mood with fewer than three places in a month shows what there is
  and names the next month that has three. The photo of
  each season on the home page and the small photo of each mood are chosen in `app/data/pictures.json` (after changing a mood's photo,
  run `python3 tools/map_prints.py`). The choice is in the address (`/where/?m=4&mood=quiet`), so it can be linked from a
  story. The home page opens it from the months under "Japan, season by season".
  GoatCounter counts `where`, `where-month`, `where-<mood>`, `where-more` and `follow-where`.
- **Share images**: each page and book has its own preview picture in `public/og/`: one photo whole, on the paper of its season, with the name and the kanji beside it.
  The two piles have a small pile of their own. After changing `areas.ts`, `books.ts`, `piles.ts` or a cover photo, run `python3 tools/og_pages.py` (needs Pillow) and commit `public/og/`.
- **Morphs**: a tapped photo grows into full screen and shrinks back to its place when closed, on the home page
  and on these pages; a place or season card grows into the next page's cover. Browsers without View
  Transitions (and visitors who ask for less motion) get the plain open and close.
- **Explore on the home page** (`app/behaviour/explore.js`): the row of place cards moves with the page: scrolling down carries it to the right, scrolling up brings it back (`SPEED`, `FROM`). It stops at the first and last card, never moves by itself, and a swipe by hand always wins. It is off for visitors who ask for less motion.
- **Links**: `…/#place-Tokyo` on the home page runs the map search for Tokyo; the search result links to the
  place page when there is one.
- GoatCounter counts `page-photo`, `plan`, `plan-moment`, `plan-trip`, `plan-route`, `plan-share` and
  `follow-<where>` for the Follow buttons on these pages (`follow-place-tokyo`, `follow-plan`, …).

**Search engines:** each photo is described in `app/data/alts.json` (what can be seen, without the place name, which is added after it). It is
never shown on the page; add a line there for a new photo. Place pages carry the photographer's credit for every photo (`app/components/sub/ld.ts`), and
`title` in `app/data/areas.ts` puts the names people search for in the page's title. The build writes `sitemap.xml` (`app/sitemap.ts`) with every page and its photos. A site at
`karhonglim.github.io/scenery-of-japan/` can't have its own `robots.txt` pointing to it, so add it by hand
once: [Google Search Console](https://search.google.com/search-console), add the property
`https://karhonglim.github.io/scenery-of-japan/`, verify it (the HTML file method: put the file Google gives you in
`public/` and push), then Sitemaps > `sitemap.xml`. The file is `public/googleaecf0abdb5a1effe.html`: keep it, Google checks it again from time to time.

## Latest on Instagram

At the bottom of the home page, above its last page, are the 8 newest Instagram posts (6 on wider screens), each linking to the post. Trial reels (shown only to people who don't follow you, and not on your profile grid) are left out.
`tools/instagram.py` fetches them during the GitHub Actions build (every push to `main` and every night at
03:23 in Japan, with a second try at 05:47 because GitHub sometimes skips a scheduled run) into `public/ig/` (not committed). Without the token below, the strip is simply left out.
The same run reads the number of followers for "4,700+ followers" beside Follow at the foot of every page and "Join 4,700+ people following" on `/album/`, rounded down to the hundred; without it the number typed in `app/data/instagram.ts` is shown.
GoatCounter counts taps on a post as `ig-post` and the "See all" link as `follow-ig-strip`.

To turn it on (once, about 10 minutes):
1. The Instagram account must be a professional account (Creator or Business): in the Instagram app,
   Settings > Account type and tools > Switch to professional account.
2. On [developers.facebook.com](https://developers.facebook.com/apps/), create an app and choose the
   Instagram use case ("Manage messaging and content on Instagram"). It can stay in development mode, since
   it only reads your own posts.
3. In the app: Use cases > Manage messaging & content on Instagram > Customize, then whichever of these tabs it has:
   - **API setup with Instagram login**: Generate access tokens > Add account, sign in as @lim.karhong, Generate
     token, copy it (starts `IG`, lasts 60 days).
   - **API setup with Unified login**: first Create new configuration (token type: system-user access token,
     expiry: never, if offered; redirect URL: the site's address), then Generate access tokens > Add account to invite
     @lim.karhong as an Instagram Tester; accept on instagram.com (Settings > Website permissions > Apps and
     websites > Tester invites), then Generate token and copy it (starts `EAA`). The script tells the two apart.
4. On GitHub: the repository's Settings > Secrets and variables > Actions > New repository secret.
   Name `IG_TOKEN`, value: the token. Never put the token in a file in the repository.
5. Actions tab > Deploy to GitHub Pages > Run workflow. When it finishes, the strip is on the site.

An `IG` token lasts 60 days, and each run asks Instagram to renew it; an `EAA` token lasts as long as its configuration says. If the strip disappears, the run's summary
shows a warning ("is IG_TOKEN still valid?"): make a new token (step 3) and replace the secret. GitHub also pauses
nightly runs in a repository with no pushes for 60 days; Actions > Deploy to GitHub Pages > Enable workflow starts
them again. To try it locally: `IG_TOKEN=... python3 tools/instagram.py`, then `npm run build`.
`python3 tests/instagram_mock.py` checks the script against a pretend Instagram, no token needed.
