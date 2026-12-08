# Lookabout

Free, hand-drawn city maps to print, fold and carry, so travellers can put the phone away.
This is a static website (plain HTML, CSS and JavaScript, no build step) made for GitHub Pages.

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | Home: the map that flips, city search, map cards, why paper, the story, printing help |
| `maps.html` | All maps, grouped by country, with search and country / ready / coming-soon filters |
| `city.html?c=<id>` | One page per city, built from the city data: map viewer, downloads, food, shops, tips |
| `how.html` | How it works, printing without a printer, folding, ask for a city, questions |
| `404.html` | Shown for unknown addresses. `about.html` forwards old links to `how.html` |
| `assets/js/cities.js` | **All city content.** One entry per city |
| `assets/js/site.js` | Page behaviour: search (with typo suggestions), filters, flip, zoom, downloads, share, forms |
| `assets/js/config.js` | Optional settings: form service, contact email, analytics |
| `maps/<id>/` | `front.svg` and `back.svg` (the drawings, A3 landscape 1414×1000) and the PDFs `<id>-a3.pdf`, `<id>-a4.pdf` |
| `tools/make-pdfs.mjs` | Makes the PDFs from the drawings: A3 (2 pages) and A4 (4 halves that overlap, to tape) |
| `tests/` | Data checks and browser tests at phone and desktop widths |

## Add a city

1. Add an entry to `assets/js/cities.js` with `status: "soon"`. It shows straight away as "Being drawn".
2. When the map is drawn, save it as `maps/<id>/front.svg` and `maps/<id>/back.svg`, fill in the lists
   (copy Jaipur's entry), and set `status: "ready"`.
3. Run `npm run pdfs`, then `npm test`. The data check catches missing files, out-of-date PDFs,
   wrong numbering and any non-English text.

`checked: "draft"` shows a "Draft: check prices locally" tag. Set it to the month, like `"2027-01"`, once the
places, prices and times are verified. Site rule: English only, on the maps and the website.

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

- `formEndpoint`: a form service URL (for example Formspree) for "ask for a city". Empty hides the form.
- `contactEmail`: shown in the footer for reporting mistakes. Empty hides it.
- `goatcounterCode`: counts page views and map downloads with GoatCounter, without cookies. Empty means no analytics.
