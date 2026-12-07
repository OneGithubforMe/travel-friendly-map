# Lookabout

Free, hand-drawn city maps to print, fold and carry, so travellers can put the phone away.
This is a static website (plain HTML, CSS and JavaScript, no build step) made for GitHub Pages.

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | Home: unfolding map, why paper, the story, city list, printing help |
| `city.html?c=<id>` | One page per city, drawn from the city data |
| `about.html`, `404.html` | About and questions; page shown for unknown addresses |
| `assets/js/cities.js` | **All city content.** Edit this to add or change a city |
| `assets/js/maps.js` | Draws the map sides (front and optional back) as SVG |
| `assets/js/site.js` | Page behaviour: search, zoom, front/back, downloads, forms |
| `assets/js/config.js` | Optional settings: form service, contact email, analytics |
| `assets/js/files.js` | Generated list of the PDFs (do not edit by hand) |
| `maps/` | Printable PDFs: `<id>-a3.pdf` (A3 landscape, front and back) and `<id>-a4.pdf` (A4 halves to tape) |
| `tools/` | `make-pdfs.mjs` and `print.html`, which turn the map drawings into PDFs |
| `tests/` | Data checks and browser tests |

## Add or change a city

1. Copy a city in `assets/js/cities.js` and change its `id`, name, colour, places and notes.
   The comment at the top of the file explains the map coordinates and icons.
2. Run `npm test`. The data check tells you if a label runs off the sheet or covers another label.
3. Run `npm run pdfs` to rebuild the printable PDFs, then commit everything, `maps/` included.

All city content is marked `"status": "draft"`, which shows a "Beta map" note on the city page.
Change it to `"checked"` once the places, prices and phrases have been verified on real sources.

## Run it locally

```sh
npm install                 # once: installs Playwright
npx playwright install chromium
npm run serve               # then open http://localhost:8000
npm test                    # data checks + browser tests
```

## Publish on GitHub Pages

Settings → Pages → Build and deployment → Deploy from a branch → `main`, folder `/ (root)`.
GitHub Pages on a private repository needs a paid GitHub plan; on the free plan the repository must be public.
If the repository is renamed, update `REPO` in `404.html`.

## Optional settings (`assets/js/config.js`)

- `formEndpoint`: a form service URL (for example Formspree) for "notify me" and "ask for a city". Empty hides the forms.
- `contactEmail`: shown in the footer for reporting mistakes. Empty hides it.
- `goatcounterCode`: counts page views and map downloads with GoatCounter, without cookies. Empty means no analytics.
