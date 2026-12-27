# PRODUCT.md — lim.karhong portfolio site

## What it is
A portfolio website for @lim.karhong: Japan travel and seasonal landscape photography, shot on a Fujifilm X-T5.

## Main job
Turn Instagram visitors into followers. The main action on every page is **Follow on Instagram**.

## Visitors
Mostly people on phones, arriving from the Instagram bio link or a shared post. Design for phones first.

## What sets the work apart
**Seasonal timing**: being in the right place in Japan at the right moment of the year (snow, plum, sakura, summer green, momiji, winter light).

## Home page
- Shows **the whole year** first, grouped by **season** (Spring, Summer, Autumn, Winter), not by month.
- Starts with about 12 finished, high-res photos covering all seasons (the owner supplies them).
- Light on text. Must not look like a template.
- Chosen look (20 Dec 2026): **C · Swipe through the year**: full-screen photos, a Spring/Summer/Autumn/Winter row with a thin progress bar per season, a Follow button. Opens on the current season in Japan.

## Build
- Simple static site: plain HTML and CSS, no framework. Free static hosting.
- English only.
- Showcase pages start from an image mockup and are approved before they are coded.

## UX audit fixes (20 Dec 2026)
- Photos load on demand, the opening one first; phones get 1080 px copies. First photo on slow 4G: ~25 s → ~4 s.
- Tap right/left to move (like Instagram Stories), plus a one-time "Tap or swipe" nudge.
- Share previews (four-season image, title, description) and site icons.
- Caption is the main text; the season name appears only in the season row. Less overlay on photos.
- Compact layout for phones held sideways; arrows and mouse-wheel paging on computers.
- Clear keyboard focus, screen-reader announcement of each photo, page heading.
- Touch and hold (or hold the mouse) hides all text to see a photo clean.
- Slimmer Follow button; after the last photo, an end card: "<next season> is coming — See each season in Japan as it arrives" with a big Follow button and "Start from spring".

## Slideshow (20 Dec 2026)
- Photos advance on their own every 2 s, like Instagram Stories; the current season's bar fills as each photo plays.
- The end card stays 7 s, then the show starts again from spring.
- Pauses while held, while the browser tab is hidden, and with the pause button (top right). Tapping or swiping skips ahead and restarts the timer.
- Visitors who ask their device for reduced motion start paused.

## Combined with the photo atlas (20 Dec 2026)
- The slideshow is the landing screen; scrolling down (or the "Map ↓" link) goes to the photo atlas from the ichigo-ichie project:
  the map with trip replay first, then the trip chapters, then colour and mood.
- The atlas's cover is replaced by the slideshow. The slideshow pauses and stops loading photos while scrolled away.
- Atlas photos: 141 (5 removed on 21 Dec 2026), but only 11 have a location, so the map shows few pins. Placing more photos in the atlas tool fills the map.
- The ichigo-ichie site still exists separately at its own address.

## Open decisions
- Custom domain
- Whether to add an about or contact section

## Photos so far (21 Dec 2026)
Since 22 Dec 2026 the cover shows one photo per season, chosen by the owner because few visitors wait for all of them: Sakitama Kofun, Tsurugaoka Hachiman-gu, Narai-juku and Ainokura. On 23 Dec 2026 the owner replaced the winter one with Ginzan Onsen. It opens on the current season and goes on through the ones that follow. The other photos stay in the atlas, and links to them open there (`app/former-slides.json`).

The full cover set chosen by the owner (folder "cover page"), four per season:
- Spring: Sakura at Sakitama Kofun, Saitama · White-eyes in the blossom, Atami · Sakura at the level crossing, Nakano · Blossom at Jufuku-ji, Meguro
- Summer: Hydrangeas at Tsurugaoka Hachiman-gu, Kamakura · Over the Yuragawa railway bridge · Fireworks over Lake Suwa · Kamiiso-no-torii in the waves
- Autumn: Autumn in Narai-juku · Autumn light-up at Kiyomizu-dera, Kyoto · Maple through the windows of Yusai-tei · Maple over the Ukimido pavilion, Nara
- Winter: Hill of the Buddha, Sapporo · Snowfall in Ainokura · Snow day at Kanazawa Castle · Shirahige Falls in the snow, Biei
- The earlier cover photos stay in public/photos/ because other parts of the site still use them.
- Each photo has a one-line caption naming the place or moment.

## Out of scope (for now)
Selling prints, presets, licensing, travel guides.

## Design polish (Dec 2026)
- One type family (M PLUS 2) from the slideshow down; the serif is gone.
- The map opens on a placed Fujifilm photo, not one without GPS.
- The photo count and date range sit under the map heading.
- Chapters show 4 at a time, each with its own name from chapters.json (the named photo leads the chapter; the place sits under the name).
- The page ends on "Photos by Lim Kar Hong" and a Follow button.

## Brand-site polish (Dec 2026)
- A slim bar slides in once the slideshow is scrolled away: name, Map / Trip / Colour, Follow.
- Shorter intros for the trip and colour sections.
- Footer: "More of Japan, season by season, on Instagram.", Follow, © year.
- 404.html with a winter photo and a way back.
- Person structured data (name, Instagram) for search engines.

## Phone-first interactions (Dec 2026)
- On phones the site bar is a bottom tab bar (Map, Trip, Colour, Follow) in thumb reach; the current section is marked.
- Double-tap a slideshow photo to like it: a heart, a light buzz (Android), the Follow button pulses; the first like shows "Glad you like it. Follow for more."
- Share button in the slideshow opens the phone's share sheet (copies the link elsewhere). In full screen, "Copy link" becomes "Share" on phones.
- Full-screen photos: swipe sideways for the next one, swipe down to close.
- Season tabs give a light buzz on Android.

## Extras (Dec 2026)
- Visit and Follow-tap counting with GoatCounter, on since Dec 2026: https://karhong.goatcounter.com
- Share pages under p/ (159): link previews show the photo itself; slideshow links open on that photo, paused.
- Japan by month: month chips (opens on this month), a swipeable strip, places where known.
- Four phone wallpapers (one per season, 1179 x 2556) with a live lock-screen clock on the previews.
- Before and after slider, waiting for pairs in edits.json.
- About block with the Follow button; footer is now just the copyright.
- Phone tab bar: Map, Trip, Months, Colour, Follow. Laptop bar adds Wallpapers and About.
- Spot tips on each named chapter: when (Japan time), settings, a short tip (chapters.json), "Where I stood" map link.
- Instagram bio link: https://karhonglim.github.io/scenery-of-japan/?ref=instagram (counted as from-instagram; ?ref=ig-story etc. for other links).

## Sections and photo size (Dec 2026)
- Each section has its own blurred photo background (pale in light mode, deep in dark mode), so sections are clearly separate. Grey text stays at 4.7:1 contrast or better on every background.
- Photos are smaller: trip photos at most half the screen height (38% on phones), smaller thumbnails, the map photo at 48% of the screen height, a 3-column colour grid on phones.
- Press and hold any photo (trip, months, colour grid, wallpapers) to see it big; let go to close. A light buzz on Android. Counted as `peek`.
- The colour grid shows 24 photos on phones (48 on laptops) with a "Show more" button, so the sections after it stay close.

## Faster photos (Dec 2026)
- AVIF copies of the slideshow photos and the atlas's mid and full sizes: about 20% fewer bytes on a typical visit (phone 4.8 MB to 4.1 MB, laptop 7.5 MB to 6.1 MB, measured on the same visit). JPEG is used where AVIF isn't supported or a copy is missing.
- Thumbnails stay JPEG: AVIF saved only 8% there and was larger for 30 of them.

## Polish (21 Dec 2026)
- About now reads "I'm Kar Hong." (the site name elsewhere stays Lim Kar Hong).
- Wallpapers: a "Want a different photo?" box; the request goes to an Instagram chat (message copied, chat opened), counted as `wallpaper-request`.
- Laptop: the colour wheel stays in view while the grid scrolls beside it. The unreadable "muted" label in the wheel is gone.
- Larger tap areas for "Where I stood, on Google Maps" and the end card's "Explore the map".

## Story, wallpaper button, countdown (21 Dec 2026)
- Story image (1080 x 1920) from the slideshow and from any full-screen photo: photo, name, date, @lim.karhong. Share sheet on phones, download on laptops. Inside Instagram's own Android browser, which can do neither, it offers to open the photo in the phone's browser. Counted as story-slideshow / story-photo.
- "Ask for wallpaper" on every full-screen photo: Instagram chat with the photo's link copied. Counted as wallpaper-request-photo.
- End card countdown, e.g. "Sakura season in about 94 days".

## Search by place (21 Dec 2026)
- A search box and place chips above the map. They filter the map, grid, colour wheel and months together. Results appear as a strip that supports press-and-hold.
- `places.json` names 92 of the 130 photos that have no GPS, found from the landmarks in them; 19 were marked to confirm (all since confirmed). Counted as `place-…` and `search`.

## Landmark pins (21 Dec 2026)
- 92 photos without GPS now have an approximate map pin at the landmark they show (`_pins` in `places.json`), so the map holds 103 photos instead of 11. The 19 guesses were confirmed on 21 Dec 2026, with sharper names for three (Arakurayama Sengen Park, Lake Tanuki, Kanazawa Castle Park).
- The trip line breaks between trips (more than 2 days apart) rather than joining two years of photos into one line. Trip replay now covers 46 days.
- Trip chapters stay on GPS photos only.
- 21 Dec 2026, later: 24 of the remaining 38 photos named. 13 confident ones are pinned (Ofuna Kannon, Kiyosu Castle, Sendai Daikannon, Hananomiyako Park, Meigetsu-in and others); The 11 guesses were confirmed and pinned the same day. 14 photos still have no place, so the map holds 127 of 141.

## Polish (21 Dec 2026, evening)
- The 11 GPS photos have landmark names too (Tokyo Station, Kanmangafuchi Jizo, Hill of the Buddha…); their pins stay where the GPS says.
- Japan by month lists landmarks only, most photographed first ("Lake Kawaguchi, Rainbow Bridge, Chureito Pagoda and Shirakawa-go").
- Laptop: a portrait chapter photo keeps the rest of its chapter beside it; the wallpaper request box sits beside the phones on wide screens.
- Tried and rejected: building the trip chapters from landmark pins too. It made 44 thin chapters with town-list titles, so chapters stay on GPS photos.

## Faster loading (21 Dec 2026)
- Fonts served from the site (45 KB) instead of a 553 KB, page-blocking Google Fonts stylesheet.
- Slideshow: the photo on screen first, then its neighbours (was five photos at once).
- Map viewer and chapter photos: phones get the 800 px copy; the viewer waits until it is near the screen.
- The add-photos tool's EXIF reader no longer loads for visitors (it was a blocking script from a third-party CDN).
- Checked and kept: thumbnails as JPEG (AVIF or re-saving saves 6 to 12%).

## Photo pins (21 Dec 2026)

- Zoom the map in far enough (about three taps of + on a phone, two on a laptop) and the pins turn into small prints of the photos, each in its own shape. Nearby photos share one print with a count badge; tap the badge to zoom in, tap a print to open that photo. The open photo is a larger print with a dark border and its place name.
- Prints use the 400 px thumbnails, which load only when a print first appears, and are kept while the map moves so they never flicker.
- The map hint now says that zooming in shows the photos.

## Photos load sooner (21 Dec 2026)

Measured on a slow phone connection, photos now arrive in this order: what is on screen first, the rest after. The cover photo starts with the page instead of after the scripts; the grid loads only the tiles near the screen and uses thumbnails on phones (it was loading 34 large copies at once); full-screen photos show the 800 px copy at once and no longer share the connection with their neighbours; the month strip and wallpapers wait until the visitor gets near them.

## Lighter photos and a moving cover (21 Dec 2026)

- Every website copy of every photo was re-saved at the "Smaller" quality Kar Hong picked in a side-by-side test: all photo copies together went from 77 MB to 45 MB. Phone cover photos average 133 KB (was 180), the 800 px copies 53 KB (was 82), the full-size copies 222 KB (was 410). Originals, wallpapers and thumbnails are unchanged.
- The cover slideshow photo slowly zooms and pans while it is on screen, four different movements in turn. Still for visitors who ask for less motion; pauses while the photo is held.

## Trip list (21 Dec 2026)

Visitors save the places they want to visit ("+ Save to trip" on the map viewer and on full-screen photos). A Trip list button opens them in route order with Google Maps links, a one-tap route through the first 10, and a share link that a friend can open and save. Kept on the visitor's phone, no sign-in. The list ends with a Follow prompt, since anyone planning a trip is the most likely new follower.

## Seasons collage, page colour, next-season card and contour lines (21 Dec 2026)

Ideas borrowed from big personal sites and redone in this site's own style:
- **Seasons collage**, the first thing under the cover: one big line ("Chasing sakura in spring, hydrangeas in summer, red leaves in autumn and snow in winter") with each season's word in its own colour in the pixel font, and eight photos, two per season, scattered around it. They drift at different speeds as the page scrolls, carry a small "PLACE · MONTH YEAR" caption, and open full screen when tapped. A Follow link sits under the line.
- **The page colour follows the section on screen.** Each section's blurred photo now fades out at its top and bottom, and the page underneath slowly changes to the colour of whichever section is in the middle of the screen, so sections melt into each other instead of meeting at a hard edge. Works in light and dark.
- **"Next in Japan" card**: a small card pinned bottom left counting down to the next big moment (now "Sakura season in about 95 days"). Tapping it opens Japan by month on that month. It shows only over the collage and at the end of the page, never over the map or the photo grids, and its × hides it for a week.
- **Contour lines**: a faint survey-map texture behind the page, seen in the collage, where sections meet and in the footer.
- None of it slows the cover photo: the collage photos wait until the collage starts to show and the texture waits until the page has loaded. Still for visitors who ask for less motion.

## Place pages, season pages, a trip planner and photo morphs (21 Dec 2026)

Things the move to Next.js made possible:
- **A page for every place** (Tokyo, Mount Fuji, Kamakura and the Shonan coast, Nikko, Kanazawa and 8 more) and **every season**, built from the photos: when to go, what's in season, a small map, the photos, the spot tips and a Follow band. Each has its own preview picture when the link is shared, and they are listed for Google in `sitemap.xml`. These pages are what people find when they search "when to see wisteria in Japan", and every one ends in a Follow button.
- **Trip planner** (`/plan/`): "When are you going?" Pick dates and see what is in season, which of my places fit those dates, a route, Google Maps directions, a share link, and a one-tap way to turn it into a trip list on the map. Season pages have "Plan a trip for sakura" links.
- **Explore** on the home page, right under the cover: one row of place cards to swipe. The season cards and the date form come after Japan by month.
- **Morphs**: a tapped photo grows into full screen and shrinks back into its spot; a place card grows into its page's cover.
- **Latest on Instagram**: the 8 newest posts under "I'm Kar Hong." (trial reels left out), refreshed every night. Off until the Instagram token is added (README, "Latest on Instagram").

## Section by section (21 Dec 2026)

Each section of the home page looked at on its own, then improved:
- **Cover:** the three round buttons now say what they do (Story, Share, Pause), and the caption links to that photo's place page (or its season's page).
- **Collage:** on phones the line comes first and the photos follow in two columns, so no caption is hidden under another photo.
- **Map:** the photo details show only the place, the date and one settings line; mood, camera, lens and position fold under "More details".
- **The trip:** on phones each chapter is a card with its photo first, swiped sideways, with a "1 / 9" bar and a small nudge the first time it shows. The section went from about 2,900 px tall to under 1,000.
- **Japan by month:** a "Plan a trip in December →" link under the summary opens the planner with that month's dates.
- **Explore:** cards and place pages go by prefecture (Kyushu stays one region). A photo belongs to the prefecture at the end of its place name (`app/data/prefectures.json`).
- **Colour and mood:** shows 9 photos on phones and 18 on laptops, then a button for the rest. Since 22 Dec 2026 it has only vertical photos (owner's choice); the map keeps every photo until a mood is picked.
- **Wallpapers:** the "Want a different photo?" box is folded behind a button on phones and tablets (open beside the phones on wide screens).
- **About:** a line of numbers worked out from the photos ("141 photos · 73 places · 2024–2026") and "Join 4,700+ people following". Since 23 Dec 2026 the follower number comes from Instagram each night.

## Moving collage photos (21 Dec 2026)

As the page scrolls, each collage photo pans slowly inside its frame and settles from a slight zoom the first time it comes into view. On phones the two columns drift at two speeds (only downwards, so nothing runs into the line above). Still for visitors who ask for less motion.

## Collage loads sooner (21 Dec 2026)

The collage photos used to wait until the whole page had finished loading, and the page was also fetching about 1.7 MB of Explore and trip-chapter photos from far below before anyone scrolled. Now the collage photos start as soon as the cover photo has arrived, and the Explore and chapter photos wait until their section is close. On a phone with a 4G-like connection, the collage photos appear about 0.03 s after you reach them (was about 1.7 s).

## Sharper cover and season panels (21 Dec 2026)

- **Phones:** the cover photo was a 1080 px copy stretched to fill a sharp phone screen (about 1.8 times), plus a 12% slow zoom, so it looked soft. Sharp phone screens now get the full-size copy and the zoom is 6%. Older, lower-density screens still get the smaller copy.
- **Laptops:** instead of one photo with blurred sides, the cover shows the four seasons side by side. The season on show is the slideshow (40% of the width, with its caption); the other three show the first photo of their season, dimmed, and "See spring →" on hover. Clicking one goes to that season. The Follow button sits at the top in the middle. The slideshow still moves on by itself, and the panels slide along as the season changes.

## New photo map (22 Dec 2026)

The owner asked for a better map design, saw a preview and chose to have it built. It replaces the map with pins and + / − buttons, and the notes above about pins, zooming, place chips and the map viewer.
- One photo per area sits in the sea around Japan with a line to its place, so the map says where to tap without zooming.
- 春夏秋冬 and All Year change the photos and the map's colours. It opens on the current season.
- Tap an area, then swipe its photos: the map follows. Search, Save to trip, trip replay and the mood filter work on the new map.
- An area's photo is always from the place it names.
- **Phone wallpapers:** taken off the site on 22 December 2026 at Kar Hong's request, for now. `WALLPAPERS` in `app/data/site.ts` brings them back.
- **Similar photos:** since 22 December 2026, where two photos show the same scene only one is shown, the vertical one if there is one (Kar Hong's choice). The list is `app/data/similar.json`.

## Simpler home page and photo view (22 Dec 2026)
- **Home page:** four parts only: cover, Explore Japan, map, "Where should I go?". It is under half as long as before. The trip, Japan by month, Colour and mood and About moved to their own page, `/album/`, reached from the new Menu and the foot of the page. Old shared links still work.
- **Full-screen photo:** the photo, its place, its caption and one More button. "Ask about this photo" is the first thing under More; saving, maps, sharing, Story, Follow and the camera details follow it.
- The date form is only on the planner page, and the "Next in Japan" card is gone (the countdown stays on the cover's last card).

## Ten small improvements (23 Dec 2026)
Kar Hong asked for any improvement "no matter how small" and chose all ten.
- **Fixed:** the top bar of the place pages blurs what is behind it in every browser and stays on one line on narrow phones; the date in a season book no longer runs into "When and where" on a phone held sideways.
- **Faster:** season cards use a 600 px copy of the photo; the "not found" photo is AVIF; the opening photos of "Where should I go?" start with the page, not after its scripts.
- **Place pages:** each place shows when to go, with how to get there one tap away. A full-screen photo has Save to trip, Google Maps, Share and Story there too.
- **No photo twice on one page:** summer on the home page is the Enoden with hydrangeas, Saitama's cover is the red spider lilies of Kinchakuda.
- **Follower count** from Instagram, each night.

## One bar on every page (23 Dec 2026)
The home page had tabs at the foot (Explore, Map, When to go, Menu) and the other pages a different bar at the top (Places, Plan a trip), and the cover showed no way in until it was tapped. Now every page has the same bar: Places, Map, Seasons, Menu, Follow. On phones it is always in thumb reach, under the cover photo rather than on it. The page being looked at is marked, and the Menu sorts the rest into three groups.

## Colour wheel made of the photos (23 Dec 2026)
The dots on the colour wheel piled up on each other, were too small to tap and left half the circle empty. Now each vertical photo is a petal in its own colour, in rainbow order, with the chosen photo in the middle. Going round the wheel turns through the photos, and a mood folds the other petals away. Scrolling up and down always stays with the page.

## Place, season, planner and album pages polished (23 Dec 2026)
The cover and home page were the strongest part; the pages behind them looked more like a website than the photo book.
- **Photos clear:** no place names printed over the small photos on phones; a tap shows them. Place and season pages open with their name in Japanese, written down the corner as on the cover.
- **The year as lines:** what is in season is a line under the months it lasts, on place pages and in the planner, in place of rows of buttons.
- **No boxes:** the season's moments sit straight on the paper.
- **One last page:** every page ends like the home page, in place of a Follow box and a long list of links. A place shows its five nearest places, not all fifteen.
- **One margin:** on laptops these pages line up with the bar and the home page.

## Spot tips off the place pages (23 Dec 2026)
Kar Hong asked to remove the "Where I stood" section. Place pages now go from the photos to the places nearby. The tips stay in `chapters.json` for the trip chapters.

## Map photos enlarge while held (23 Dec 2026)

The owner tried a version with up to 48 small photos that enlarged on hover, and chose to keep today's number of photos and enlarge one for as long as it is pressed.
- One photo per area as before, about a fifth smaller, with its name under it.
- Holding a photo enlarges it with its place's name; letting go shrinks it. A quick tap opens the area, as before.

## Final polish (26 Dec 2026)
Kar Hong asked for one last audit to make the site look professional and win followers. Found: the cover's last page was a dark, blurred card
that looked like a pop-up; a photo opened from a shared link never said whose it was; on place pages the photos came after the travel notes.
- **The cover's last page** is a photo of what comes next in Japan (sakura, summer fireworks, autumn leaves or snow), on the paper of its season,
  with about how many days until it starts and Follow. The reason to follow is the next season, so it gets the page.
- **Your name and Follow above every full-screen photo**, as over a post on Instagram.
- **Place pages open with the photos.** A line of links under the big photo leads to each season, "When to go" and "How to get there".
- **The last page of every page** shows the number of followers beside Follow, and says why: new photos go up on Instagram first.
- **Laptops and tablets:** the trip chapters and About fill the page; upright tablets show the cover photo full screen, without blurred sides.
- **One look for all maps:** the small maps and the planner's route use the colours of the big one.
- **Quieter details:** no arrows on links, no blurred bar, words in place of small boxes, the same line of text at the end of every page.
- **Fixed:** on phones the planner's map no longer covers its list of stops; "Plan a trip" on `/album/` led to a missing page; month buttons are
  read out as they are written; the Instagram pictures wait for the cover photo.

## Dates for 2027 (27 Dec 2026)
Kar Hong asked for the 2027 season forecast to go into the site. Visitors most want to know when to go, and the site only gave typical dates.
- **Japan in 2027** (`/forecast/`): every place with a season, in the order it comes, on the paper of its season, with one line showing when.
- **Where people already look:** a line on place and season pages, under More on a photo and in the books, and the planner shows what is at its best on the chosen dates.
- **No more certain than it is:** a day only where past years were tested, otherwise early, mid or late in the month. The page says how the dates were made and how far off they were.
- **It goes by itself:** the dates disappear on 1 January 2028.
- **Corrected on the way:** the red maples at Arakurayama come early to mid November, early cherry starts in mid January in Atami, and the countdown to sakura runs to 19 March.
- **Left out:** the weekend shoot plan, which is Kar Hong's own, and Katsuo-ji, where the forecast and the usual dates disagree.

## After the full audit (27 Dec 2026)
Kar Hong asked for a full audit (design, ease of use, speed, goals), then to correct the wrong advice and see the rest first.
- **Closed or finished places** are left out of the planner and "Where should I go?" (`app/data/closed.ts`).
- **The planner fits the trip:** as many stops as the days leave time for, with the days to spend at each. It used to join up everything in season: 13 stops in 8 days.
- **Places opens with photos.** The map of dots comes last.
- **Wide photos in the books** go from edge to edge on phones, with larger words under them, instead of standing small at the foot of the page.
- **A name for each page:** the home page's seasons are "Japan, season by season", and Japan by month is part of "Where should I go?".
- **Kanji on the season tiles** are white on a little shade, as on the places, so they can be read on pale photos.

## Piles of prints (27 Dec 2026)
Kar Hong asked for an idea that uses only the photos there are, chose "24 views of Mount Fuji" from a sketch, and then asked for the same idea on another page.
- **24 views of Mount Fuji** (`/fuji/`): every photo of the mountain, 05:22 to 03:12, landing on each other as you scroll. The summit never moves. The way in is right under the cover.
- **Someone in a big place** (`/book/people/`): the person never moves and Japan changes around them, from April to April. It takes the place of that book's sideways swipe.
- **Two pages, no more than three:** it works where one thing is the same in every photo and the photos differ. Season pages, the planner, the dates and "Where should I go?" stay as they are.
- **Turned down:** a cover of the 72 small seasons ("Keep the old cover").

## Four weak spots (27 Dec 2026)
A second full audit found nothing broken and four weak spots. Kar Hong chose "Fix all four, show me first".
- **The planner knows Kyoto in spring:** a place in season counts even when its photo shows another time of year. One sight gets one day, not two or three.
- **The search understands subjects:** "sakura", "snow", "mount fuji", "people", "train". It used to know only names of places. The box no longer slips off the screen while typing.
- **An early tap counts:** on a slow phone the first two or three seconds of taps were lost. The button now shows it was tapped and does its work when it can.
- **No empty prints under the cover:** small copies of the photos are there from the start.
- **Mount Fuji leads to its 24 views**, and the two pages of prints lead to each other.
