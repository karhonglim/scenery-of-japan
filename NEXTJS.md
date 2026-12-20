# Moving the site to Next.js

This branch (`nextjs`) holds the site rebuilt with Next.js. The live site is still built from `main`,
so nothing here reaches visitors until the switch at the end.

## Where it stands

**Step 1, done:** Next.js builds the site as plain static files (`out/`), just as GitHub Pages serves it now.
The page is still the old markup and scripts, unchanged, so it behaves exactly like the live site:
the same checks pass, and every section sits at exactly the same height on the page.

## Running it

```
npm install
npm run build        # writes the whole site to out/
```

To look at it, serve `out/` so that it appears at `/scenery-of-japan/`, as on GitHub Pages.

## What moved where

| Before (`main`)         | Now                                     |
|-------------------------|-----------------------------------------|
| `index.html` head       | `app/layout.tsx` (title, previews, fonts) |
| `index.html` body       | `legacy/body.html`, shown by `app/page.tsx` |
| atlas script in `index.html` | `public/legacy/atlas.js`           |
| `year.js`, `extras.js`  | `public/legacy/`                        |
| styles in `index.html`  | `app/atlas.css`                         |
| `style.css`             | `app/site.css`                          |
| `404.html`              | `app/not-found.tsx`                     |
| photos, gallery, wallpapers, `p/`, `bg/`, … | `public/` (same names inside) |

The tools in `tools/` now read and write `public/`.

## Next steps

1. Move the simple sections into React components: About, the footer, Wallpapers (with the request box).
2. The slideshow (`year.js`) as a component.
3. The extras: months, before/after, press-and-hold, Story images.
4. The atlas (map, trip, colour), the largest part, last.
5. Fonts served from the site itself (`next/font`) instead of Google.
6. Switch: a GitHub Actions workflow builds the site and publishes `out/`. In the repository's
   Settings → Pages, the source then changes from the `main` branch to GitHub Actions.

Changes made to `main` in the meantime are merged into this branch as it goes.
