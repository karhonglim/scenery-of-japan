# Browser checks

Playwright scripts used to check the site (Chromium). Each takes the site address,
for example the live site or a local copy of `out/` served at `/scenery-of-japan/`.
To run them all at once:

    tests/run.sh http://localhost:8822/scenery-of-japan/

One at a time:

    SITE=http://localhost:8822/scenery-of-japan/ node tests/full.js     # 63 checks: slideshow, bar, map, share, 404 …
    node tests/dim.js   <url>     # the open menu dims the cover's photo and the moving water as one
    node tests/peek.js  <url>     # press and hold to enlarge
    node tests/shift.js <url>     # sections don't jump while photos load
    node tests/story.js <url>     # Story images, ask for wallpaper, countdown
    node tests/wreq.js  <url>     # the wallpaper request box
    node tests/avif.js  <url>     # AVIF photos and bytes per visit
    node tests/trip.js  <url>     # trip list: save, list, route, share, shared link
    node tests/map.js   <url>     # the photo map: areas, swiping, seasons, replay
    node tests/search.js <url>    # the search on the map: places, subjects ("sakura", "snow", "mount fuji"), no match, clear
    node tests/seasons.js <url>   # seasons collage, next-season card, page colour
    node tests/pages.js <url>     # place, season and planner pages: every photo once and whole, chapters, links; morphs, Explore section
    node tests/book.js  <url>     # the photo books: stories, turning, the cross, small windows
    node tests/pile.js  <url>     # Mount Fuji and Someone in a big place: every print whole and its point in place, the sheet, the way in
    node tests/wheel.js <url>     # the colour wheel
    node tests/ask.js   <url>     # Ask about this photo: the link, the sheet, keys, Back, no answer
    node tests/forecast.js <url>  # Dates for 2027: the page, the same dates on season and place pages, More, the books, the planner
    node tests/swipe.js <url>     # full-screen photos follow the finger, zoom, close; the cover turns into the book
    node tests/taps.js  <url>     # a tap that comes before the scripts, on a slow phone: remembered, and done once (needs a server with gzip)
    node tests/where.js <url>     # Where should I go?: every month and mood, others, shared address, links
    python3 tests/instagram_mock.py # the Instagram strip script, against a pretend API
    node tests/audit.js <url>     # screenshots, tap sizes, text sizes, speed

Screenshots go to `$OUT` (default `/tmp/`). Run locally, four checks in full.js fail only because
they need the real GitHub address (clipboard permission, the 404 page, the old address forwarding).
