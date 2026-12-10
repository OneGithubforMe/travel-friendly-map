# Lookabout

Free, hand-drawn city maps to print, fold and carry, so travellers can put the phone away.
This is a static website (plain HTML, CSS and JavaScript) made for GitHub Pages. One build step, `npm run build`,
makes the PDFs, pictures and city pages from the drawings; they are not kept in git.

## What's here

| Path | What it is |
| --- | --- |
| `index.html` | Home: the map that flips, city search, map cards, why paper, the story, printing help |
| `maps.html` | All maps, grouped by country (and by region for big countries: `zones` in `cities.js`), with search and filters |
| `city.html?c=<id>` | The city page, built from the city data: map viewer, downloads, food, shops, tips |
| `maps/<id>/index.html` | Made by the build: the same page at a clean address (`maps/jaipur/`) with the city's own link preview |
| `how.html` | How it works, printing without a printer, folding, ask for a city, questions |
| `404.html` | Shown for unknown addresses. `about.html` forwards old links to `how.html` |
| `assets/js/cities.js` | **All city content.** One entry per city |
| `assets/js/site.js` | Page behaviour: search (with typo suggestions), filters, flip, zoom, downloads, share, forms |
| `assets/js/config.js` | Optional settings: form service, contact email, analytics |
| `maps/<id>/` | `front.svg` and `back.svg`, the drawings (A3 landscape 1414×1000). The build adds the PDFs, `thumb.jpg`, `share.jpg` and `index.html` |
| `tools/make-pdfs.mjs` | Makes the PDFs (A3, 2 pages; A4, 4 halves that overlap, to tape), the card picture `thumb.jpg`, the link-preview picture `share.jpg` and `assets/js/builds.js` (which drawings the PDFs came from, and their sizes) |
| `tools/make-pages.mjs` | Makes `maps/<id>/index.html` for each ready city |
| `.github/workflows/site.yml` | Builds and tests every pull request; publishes `main` to GitHub Pages |
| `tests/` | Data checks and browser tests at phone and desktop widths |

## Add a city

1. Add an entry to `assets/js/cities.js` with `status: "soon"`. It shows straight away as "Being drawn".
2. When the map is drawn, save it as `maps/<id>/front.svg` and `maps/<id>/back.svg`, fill in the lists
   (copy Jaipur's entry), and set `status: "ready"`.
3. Run `npm run build`, then `npm test`. The data check catches missing files, out-of-date PDFs,
   wrong numbering and any non-English text.

`checked: "draft"` shows a "Draft: check prices locally" tag. `"online 2026-12"` means every place was found
online (still open, right name) and sits on its real map position; it shows "Checked online, Dec 2026". Set it to the
month, like `"2027-01"`, once someone has checked places, prices and times on the ground. Set the map's own line too:
`status` in `tools/mapgen/cities/<id>.mjs` (default "Draft for checking"). Site rule: English only, on the maps and the website.

## Draw a map from real data (`tools/mapgen/`)

Every street, river and pin comes from real map data, never from a guess.

1. Fetch the data for the city's box (about a minute):
   `python3 tools/mapgen/data-tools/fetch_city.py <id> <west> <south> <east> <north>`
   It reads Overture Maps (streets, water and land use come from OpenStreetMap) and writes
   `tools/mapgen/data/<id>.json`, which is not committed. Needs `pip install requests pyarrow shapely`.
2. Write `tools/mapgen/cities/<id>.mjs` (copy Varanasi's). Each place has `q`, its name in the data, and `near`,
   a rough position: the pin goes on the matching record within `r` km, so a wrongly placed record can't slip in.
   `python3 tools/mapgen/data-tools/look.py <id> "<name regex>"` lists what the data has.
3. `node tools/mapgen/mapgen.mjs <id>` writes `front.svg`, `back.svg`, `report.txt` (what matched where, and
   anything that didn't fit) and `site.json` (the eat, shop and getting-around lists exactly as numbered on the map)
   into `tools/mapgen/out/<id>/`. Copy the SVGs to `maps/<id>/` and the lists into `cities.js`.

The maps carry the credit "Map data © OpenStreetMap contributors, Overture Maps" (ODbL); keep it.

## Picture maps (painted second style)

Some cities also have a hand-painted "picture map" (section "The picture map" on the city page).

1. Paint it with no text in it, at 4:3, using the city's front map as the layout and `maps/varanasi/picture.jpg`
   (or `tools/picture/style-ref.jpg`) as the style. `node tools/picture/layout-ref.mjs <id>` makes the layout
   reference, `tools/picture/refs/<id>.jpg`: the middle 4:3 of `front.svg` with only main roads, water, green areas
   and the big landmark icons (Jaipur's hand-drawn map is skipped). Save the painting as `maps/<id>/picture.jpg`,
   exactly 4:3 (about 1600 x 1200; the tests check the shape, since names are placed in % of the picture).
   Check that each painted landmark sits on its real spot: names go where the place really is, not where it was painted.
2. `node tools/mapgen/mapgen.mjs <id>` writes the names and their real spots to `tools/mapgen/out/<id>/picture.json`.
3. `node tools/picture/make-labels.mjs` writes `assets/js/pictures.js`. A city shows the section only when it is listed there.
   A city whose `picture.json` isn't on this computer keeps its current names. To move a name that sits on a painted
   landmark, add it to `moves` in that script ({ x, y, rot } in % of the picture).
4. `npm run build` makes `maps/<id>/<id>-picture.jpg` and `<id>-picture-a3.pdf` with the names written on.

Names are written by `assets/js/picture.js` in Patrick Hand (`assets/fonts/`, SIL Open Font License), never painted by AI.
Downloads (`download-<id>-picture-a3`, `download-<id>-picture-jpg`, and `download-<id>-picture-open` for opening it
full size) and the "Which do you like?" vote (`vote-<id>-paper` / `vote-<id>-picture`) are counted in GoatCounter once
`goatcounterCode` is set (and in Google Analytics once `gaMeasurementId` is set). Nothing is counted until then. A vote is remembered in the browser only once it was really
counted, so votes made while counting is off can still be counted later.

## Run it locally

```sh
npm install                 # once: installs Playwright
npx playwright install chromium
npm run build               # PDFs, pictures and city pages (about 20 seconds)
npm run serve               # then open http://localhost:8000
npm test                    # data checks + browser tests
```

## Publish on GitHub Pages

The workflow in `.github/workflows/site.yml` builds, tests and publishes `main`.
Settings → Pages → Build and deployment → Source must be **GitHub Actions**: "Deploy from a branch" publishes
the bare repository, which has no PDFs, card pictures or city pages. The site address defaults to
`https://<owner>.github.io/<repo>/`; for your own domain, add the repository variable `SITE_URL`
(Settings → Secrets and variables → Actions → Variables). Link previews need that address for their pictures.
GitHub Pages on a private repository needs a paid GitHub plan; on the free plan the repository must be public.
If the repository is renamed, update `REPO` in `404.html`.

## Optional settings (`assets/js/config.js`)

- `formEndpoint`: a form service URL (for example Formspree) for "ask for a city". Empty hides the form.
- `contactEmail`: shown in the footer for reporting mistakes. Empty hides it.
- `siteUrl`: the site's address, used by the build for link-preview pictures (or set `SITE_URL` when building).
- `goatcounterCode`: counts page views and map downloads with GoatCounter, without cookies. Empty means no analytics.
- `gaMeasurementId`: a Google Analytics 4 measurement ID (`G-…`). Counts page views and these events: `map_download`
  (`city`, `file`: a3, a4, picture-a3, picture-jpg), `picture_open` (opening the painted map full size, not a download),
  `style_vote` (`city`, `choice`), `search_miss` (`search_term`) and `ask_city` (`city`). Mark `map_download` as a key
  event in GA. GA's own "Enhanced measurement" also logs a `file_download` for PDF clicks; use `map_download` as the count.
  Empty means off. Both can be on at once.
