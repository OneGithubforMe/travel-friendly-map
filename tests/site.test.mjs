// Browser tests for the website. Serves the site under /travel-friendly-map/ like GitHub Pages does.
// Run: node tests/site.test.mjs   (needs Playwright with Chromium)
import { chromium } from "playwright";
import http from "node:http";
import { readFile, stat } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { readFileSync } from "node:fs";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const PREFIX = "/travel-friendly-map/";
const TYPES = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".svg": "image/svg+xml", ".jpg": "image/jpeg", ".pdf": "application/pdf" };
const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, "http://x");
  let p = decodeURIComponent(url.pathname);
  const send = async (file, code = 200) => { res.writeHead(code, { "Content-Type": TYPES[path.extname(file)] || "application/octet-stream" }); res.end(await readFile(file)); };
  if (!p.startsWith(PREFIX)) return send(path.join(root, "404.html"), 404);
  p = p.slice(PREFIX.length) || "index.html";
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(root, p);
  if (!file.startsWith(root)) return send(path.join(root, "404.html"), 404);
  try { if ((await stat(file)).isFile()) return send(file); } catch (e) { /* fall through */ }
  return send(path.join(root, "404.html"), 404);
});
await new Promise(r => server.listen(0, r));
const BASE = `http://localhost:${server.address().port}${PREFIX}`;

const ctx = { window: {} };
vm.runInNewContext(readFileSync(path.join(root, "assets/js/cities.js"), "utf8"), ctx);
const { cities } = ctx.window.LOOKABOUT;
const readyCities = cities.filter(c => c.status === "ready");
const soonCities = cities.filter(c => c.status !== "ready");
const J = readyCities[0], S = soonCities[0];

const browser = await chromium.launch();
let passed = 0; const failures = [];
async function test(name, fn) {
  try { await fn(); passed++; console.log(`  ✓ ${name}`); }
  catch (e) { failures.push(name); console.log(`  ✗ ${name}\n      ${String(e.message || e).split("\n")[0]}`); }
}
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };

/** Opens a page and collects script errors, failed requests and broken images. */
async function open(urlPath, opts = {}) {
  const context = await browser.newContext({ viewport: opts.viewport || { width: 1280, height: 900 }, hasTouch: !!opts.touch, isMobile: !!opts.touch, permissions: opts.permissions || [], javaScriptEnabled: opts.noJs ? false : true });
  if (opts.init) await context.addInitScript(opts.init);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on("response", r => { if (r.status() >= 400 && r.url().startsWith(BASE) && !opts.allow404) errors.push(`${r.status()} ${r.url()}`); });
  if (opts.route) await opts.route(page);
  await page.goto(BASE + urlPath, { waitUntil: "load" });
  return { page, errors, close: () => context.close() };
}
const brokenImages = page => page.$$eval("img", imgs => imgs.filter(i => i.complete && i.naturalWidth === 0 && i.getAttribute("src")).map(i => i.getAttribute("src")));

console.log("Every page, phone to desktop");
const pagesToCheck = ["", "index.html", "maps.html", "how.html", "404.html", ...cities.map(c => `city.html?c=${c.id}`), ...readyCities.map(c => `maps/${c.id}/`), "city.html?c=nowhere", "city.html"];
for (const w of [320, 360, 390, 768, 1024, 1440]) {
  await test(`all pages: no errors, no sideways scroll, one heading at ${w}px`, async () => {
    for (const p of pagesToCheck) {
      const { page, errors, close } = await open(p, { viewport: { width: w, height: 800 } });
      await page.evaluate(() => Promise.all(Array.from(document.images).filter(i => !i.loading || i.loading !== "lazy").map(i => i.decode().catch(() => {}))));
      const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
      const h1 = await page.locator("h1").count();
      const broken = await brokenImages(page);
      await close();
      assert(!errors.length, `${p}: ${errors.join("; ")}`);
      assert(over <= 0, `${p}: page scrolls sideways by ${over}px`);
      assert(h1 === 1, `${p}: expected one <h1>, found ${h1}`);
      assert(!broken.length, `${p}: broken images ${broken.join(", ")}`);
    }
  });
}
await test("the header nav marks the current page", async () => {
  for (const [p, n] of [["maps.html", "maps"], ["how.html", "how"]]) {
    const { page, close } = await open(p);
    const cur = await page.$$eval(".top nav a[aria-current]", as => as.map(a => a.dataset.n));
    await close();
    assert(cur.length === 1 && cur[0] === n, `${p}: current is ${cur}`);
  }
});
await test("tap targets in the header and buttons are at least 34px tall on a phone", async () => {
  const { page, close } = await open("index.html", { viewport: { width: 360, height: 740 }, touch: true });
  const small = await page.$$eval(".top nav a, .btn, .flipbtn", els => els.filter(e => e.offsetParent && e.getBoundingClientRect().height < 34).map(e => e.textContent.trim()));
  await close();
  assert(!small.length, `too small: ${small.join(", ")}`);
});

console.log("Home");
await test("featured map flips between front and back", async () => {
  const { page, close } = await open("index.html");
  const srcs = await page.$$eval("#featured img", is => is.map(i => i.getAttribute("src")));
  await page.click("#featured .flipbtn");
  const flipped = await page.$eval("#featured .flip", el => el.classList.contains("back"));
  const label = await page.textContent("#featured .flipbtn");
  await close();
  assert(srcs[0] === `maps/${J.id}/front.svg` && srcs[1] === `maps/${J.id}/back.svg`, `srcs ${srcs}`);
  assert(flipped && /front/.test(label), "did not flip");
});
await test("map cards: ready first, at most 6, link to their city page", async () => {
  const { page, close } = await open("index.html");
  const ids = await page.$$eval("#homeCards .card", cs => cs.map(c => c.dataset.id));
  const firstSoon = await page.$$eval("#homeCards .card", cs => cs.findIndex(c => c.classList.contains("soon")));
  await page.click(`#homeCards .card[data-id="${J.id}"]`);
  await page.waitForURL(u => u.pathname.endsWith(`/maps/${J.id}/`));
  await close();
  assert(ids.length === Math.min(6, cities.length), `${ids.length} cards`);
  assert(firstSoon === -1 || firstSoon >= readyCities.length, "a soon card comes before a ready one");
  const feat = (ctx.window.LOOKABOUT.featured || []).slice(0, 6);
  assert(feat.every((id, i) => ids[i] === id), `featured cities first: ${ids}`);
});
await test("a card whose small picture is missing shows the full drawing instead", async () => {
  const { page, close } = await open("maps.html", { allow404: true, route: p => p.route(/thumb\.jpg$/, r => r.fulfill({ status: 404, body: "" })) });
  await page.evaluate(async () => { for (const i of document.querySelectorAll("#catalogue img")) i.loading = "eager"; });
  await page.waitForFunction(() => Array.from(document.querySelectorAll("#catalogue .card:not(.soon) img")).every(i => /front\.svg$/.test(i.src) && i.complete && i.naturalWidth > 0), null, { timeout: 15000 });
  await close();
});
await test("map cards show small pictures, not the full drawings, and they load", async () => {
  const { page, close } = await open("maps.html");
  const imgs = await page.$$eval("#catalogue .card:not(.soon) img", is => is.map(i => i.getAttribute("src")));
  await page.evaluate(async () => { for (const i of document.querySelectorAll("#catalogue img")) { i.loading = "eager"; await i.decode().catch(() => {}); } });
  const broken = await page.$$eval("#catalogue .card:not(.soon) img", is => is.filter(i => !i.naturalWidth).map(i => i.src));
  const link = await page.goto(BASE + "index.html").then(() => page.textContent("#allMapsLink"));
  await close();
  assert(imgs.length === readyCities.length && imgs.every(s => /^maps\/[a-z0-9-]+\/thumb\.jpg$/.test(s)), `card images: ${imgs.slice(0, 3)}`);
  assert(!broken.length, `broken pictures: ${broken}`);
  assert(readyCities.length <= 6 || link === `See all ${readyCities.length} maps →`, `link says "${link}"`);
});
const findCases = [
  [J.name, `maps/${J.id}/`],
  [`  ${J.name.toUpperCase()}  `, `maps/${J.id}/`],
  ["pink city", "maps/jaipur/"],
  ["banaras", "maps/varanasi/"],
  ["Lisboa", "city.html?c=lisbon"],
  ["India", "maps.html?q=India"]
];
for (const [q, want] of findCases) {
  await test(`search "${q.trim()}" goes to ${want}`, async () => {
    const { page, close } = await open("index.html");
    await page.fill("#q", q); await page.press("#q", "Enter");
    await page.waitForURL(u => u.href.endsWith(want), { timeout: 5000 });
    await close();
  });
}
await test("search with a typo suggests the city", async () => {
  const { page, close } = await open("index.html");
  await page.fill("#q", "varansi"); await page.click("#find button");
  const msg = await page.textContent("#findMsg");
  await close();
  assert(/Did you mean Varanasi/.test(msg), msg);
});
await test("search for an unknown city says so and links to ask; empty search asks for a city", async () => {
  const { page, close } = await open("index.html");
  await page.fill("#q", "<b>Atlantis</b>"); await page.click("#find button");
  const msg = await page.textContent("#findMsg"), bold = await page.locator("#findMsg b").count();
  const ask = await page.getAttribute("#findMsg a", "href");
  await page.fill("#q", "   "); await page.click("#find button");
  const empty = await page.textContent("#findMsg");
  await close();
  assert(/No map for "<b>Atlantis<\/b>" yet/.test(msg) && bold === 0, `not escaped: ${msg}`);
  assert(ask === "how.html#ask", "no ask link");
  assert(/Type a city/.test(empty), empty);
});

await test("coming-soon cards keep a small label, and are short rows on a phone", async () => {
  // the home page shows ready maps first, so a soon card may only be on the all-maps page
  const { page, close } = await open("maps.html", { viewport: { width: 390, height: 844 } });
  const h = await page.$eval("#catalogue .card.soon", c => c.getBoundingClientRect().height);
  await close();
  const d = await open("maps.html");
  const tag = await d.page.$eval("#catalogue .card.soon .tag", t => t.getBoundingClientRect().height);
  await d.close();
  assert(h < 170, `soon card is ${h}px tall on a phone`);
  assert(tag < 32, `"Being drawn" tag is ${tag}px tall`);
});


await test("every picture on home, how it works and all maps loads", async () => {
  for (const u of ["index.html", "how.html", "maps.html"]) {
    const { page, errors, close } = await open(u, { init: () => { document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("img[loading=lazy]").forEach(i => { i.loading = "eager"; })); } });
    await page.waitForLoadState("networkidle");
    const bad = await page.$$eval("img", imgs => imgs.filter(i => !i.complete || i.naturalWidth === 0).map(i => i.getAttribute("src")));
    await close();
    assert(!bad.length && !errors.length, `${u}: ${[...bad, ...errors].join(", ")}`);
  }
});

await test("labelled map: every pin has a legend line, sits on the map, and lights its line when tapped", async () => {
  for (const vw of [320, 1280]) {
    const { page, close } = await open("index.html", { viewport: { width: vw, height: 800 }, touch: vw < 600 });
    const pins = await page.$$eval("[data-anno] .pin", ps => ps.map(b => { const q = b.getBoundingClientRect(), f = b.closest(".pic").getBoundingClientRect(); const fig = b.closest("[data-anno]"); return { id: b.dataset.p, line: !!fig.querySelector(`li[data-p="${b.dataset.p}"]`), inside: q.left >= f.left - 1 && q.right <= f.right + 1 && q.top >= f.top - 1 && q.bottom <= f.bottom + 1 }; }));
    assert(pins.length >= 10, `only ${pins.length} pins`);
    const off = pins.filter(p => !p.line || !p.inside).map(p => p.id);
    assert(!off.length, `at ${vw}px these pins have no line or hang off the map: ${off.join(", ")}`);
    const pin = page.locator('[data-anno] .pin[data-p="b5"]');
    await pin.scrollIntoViewIfNeeded();
    if (vw < 600) await pin.tap(); else await pin.click();
    const lit = await page.$$eval("[data-anno] li.on", ls => ls.map(l => l.dataset.p));
    await close();
    assert(lit.join() === "b5", `tapping pin b5 lit: ${lit.join() || "nothing"}`);
  }
});


await test("boxes beside pictures hug their content (no stretched lists), and the phone menu is one line", async () => {
  for (const u of ["index.html", "how.html"]) {
    const { page, close } = await open(u, { init: () => { document.addEventListener("DOMContentLoaded", () => document.querySelectorAll("img[loading=lazy]").forEach(i => { i.loading = "eager"; })); } });
    await page.waitForLoadState("networkidle");
    const loose = await page.$$eval(".grid2 > .box, .grid2 > .legend", bs => bs.map(b => { const last = b.lastElementChild; const pad = b.getBoundingClientRect().bottom - last.getBoundingClientRect().bottom; return pad > 60 ? `${b.className} (${Math.round(pad)}px empty)` : ""; }).filter(Boolean));
    await close();
    assert(!loose.length, `${u}: ${loose.join(", ")}`);
  }
  for (const w of [320, 360, 390]) {
    const { page, close } = await open("index.html", { viewport: { width: w, height: 740 }, touch: true });
    const h = await page.$eval(".top nav", n => n.getBoundingClientRect().height);
    await close();
    assert(h < 60, `at ${w}px the phone menu is ${Math.round(h)}px tall, so it wraps`);
  }
});

console.log("All maps");
await test("lists every city, grouped by country, with the right count", async () => {
  const { page, close } = await open("maps.html");
  const n = await page.locator("#catalogue .card").count();
  const groups = await page.locator("#catalogue .country").count();
  const count = await page.textContent("#mapsCount");
  await close();
  assert(n === cities.length, `${n} cards`);
  const withMaps = new Set(readyCities.map(c => c.country)).size, waiting = new Set(soonCities.map(c => c.country).filter(k => !readyCities.some(c => c.country === k))).size;
  assert(groups === withMaps + (waiting ? 1 : 0), `${groups} groups`);
  assert(count.startsWith(`${readyCities.length} map`), count);
});
await test("a big country is split into regions, in the order set in cities.js", async () => {
  const zones = ctx.window.LOOKABOUT.zones || {};
  const [k, list] = Object.entries(zones).find(([k]) => cities.filter(c => c.country === k).length > 8) || [];
  if (!k) return;
  const { page, close } = await open("maps.html");
  const heads = await page.$$eval("#catalogue .country", (ss, k) => { const s = ss.find(x => x.querySelector("h2").textContent.startsWith(k)); return Array.from(s.querySelectorAll(".zone > h3")).map(h => h.textContent); }, k);
  const firstZoneIds = await page.$$eval("#catalogue .zone:first-of-type .card", cs => cs.map(c => c.dataset.id));
  await close();
  const want = list.filter(z => z[1].some(id => readyCities.some(c => c.id === id))).map(z => z[0]);
  assert(heads.slice(0, want.length).join("|") === want.join("|"), `zones: ${heads}`);
  assert(firstZoneIds.join() === list[0][1].filter(id => readyCities.some(c => c.id === id)).join(), `first zone: ${firstZoneIds}`);
});
await test("country and status chips filter, and combine with search", async () => {
  const { page, close } = await open("maps.html");
  await page.click('#countryChips button[data-c="Nepal"]');
  const nepal = await page.$$eval("#catalogue .card", cs => cs.map(c => c.dataset.id));
  await page.click('#countryChips button[data-c="all"]');
  await page.click('#statusChips button[data-s="ready"]');
  const ready = await page.locator("#catalogue .card").count();
  await page.click('#statusChips button[data-s="soon"]');
  await page.fill("#mq", S.name.toLowerCase());
  const soonRaj = await page.$$eval("#catalogue .card", cs => cs.map(c => c.dataset.id).sort());
  await close();
  assert(nepal.join() === "kathmandu", `nepal: ${nepal}`);
  assert(ready === readyCities.length, `ready: ${ready}`);
  assert(soonRaj.includes(S.id) && soonRaj.every(id => soonCities.some(c => c.id === id)), `soon + "${S.name}": ${soonRaj}`);
});
await test("no match shows the empty box with a suggestion; ?q= pre-fills the search", async () => {
  const { page, close } = await open("maps.html?q=goa");
  const ids = await page.$$eval("#catalogue .card", cs => cs.map(c => c.dataset.id));
  const val = await page.inputValue("#mq");
  await page.fill("#mq", "kathmndu");
  const none = await page.isVisible("#noMaps"), dym = await page.textContent("#didYouMean");
  await page.fill("#mq", "zzzz");
  const dym2 = await page.textContent("#didYouMean");
  await close();
  assert(ids.join() === "goa-north,panjim" && val === "goa", `?q=goa gave ${ids}`);
  assert(none && /Kathmandu/.test(dym), "no empty box or suggestion");
  assert(dym2 === "", "suggested something for zzzz");
});

console.log("City page");
for (const J of readyCities) await test(`${J.name}: title, facts, lists and both map sides`, async () => {
  const { page, close } = await open(`city.html?c=${J.id}`);
  const title = await page.title();
  const eat = await page.locator(".eat li").count(), shop = await page.locator(".legend .num.p").count();
  const rows = await page.locator("table.ga tbody tr").count();
  await page.click('.tabs button[data-side="back"]');
  const src = await page.getAttribute("#sideImg", "src"), side = await page.textContent("#sideText");
  const pressed = await page.getAttribute('.tabs button[data-side="back"]', "aria-pressed");
  await close();
  assert(title === `${J.name} map · Lookabout`, title);
  assert(eat === J.eat.length && shop === J.shop.length && rows === J.getting.length, `eat ${eat} shop ${shop} rows ${rows}`);
  assert(src === `maps/${J.id}/back.svg` && side === J.sides.back && pressed === "true", `back tab: ${src}`);
});
await test("each ready city has its own page with a link preview", async () => {
  for (const c of readyCities) {
    const { page, errors, close } = await open(`maps/${c.id}/`);
    const title = await page.title(), h1 = await page.textContent("h1");
    const og = await page.$eval('meta[property="og:image"]', m => m.getAttribute("content")).catch(() => "");
    const ogt = await page.$eval('meta[property="og:title"]', m => m.getAttribute("content"));
    const img = await page.$eval("#sideImg", i => i.decode().then(() => i.naturalWidth).catch(() => 0));
    const a3 = await page.$eval('[data-dl="a3"]', a => a.href);
    const res = await page.request.get(a3), share = await page.request.get(new URL(`maps/${c.id}/share.jpg`, BASE).href);
    const skip = await page.$eval(".skip", a => a.href);
    await close();
    assert(title === `${c.name} map · Lookabout` && ogt === title && h1 === c.name, `${c.id}: ${title} / ${h1}`);
    assert(/maps\/[a-z0-9-]+\/share\.jpg$/.test(og) && share.ok() && share.headers()["content-type"] === "image/jpeg", `${c.id}: preview picture ${og}`);
    assert(img > 0 && res.ok() && a3.endsWith(`/maps/${c.id}/${c.id}-a3.pdf`), `${c.id}: map or PDF missing (${a3})`);
    assert(skip.endsWith(`/maps/${c.id}/#main`), `${c.id}: skip link goes to ${skip}`);
    assert(!errors.length, `${c.id}: ${errors.join("; ")}`);
  }
});
await test("picture map: painted cities show it with names inside the picture and working downloads; others don't", async () => {
  const pctx = { window: {} };
  vm.runInNewContext(readFileSync(path.join(root, "assets/js/pictures.js"), "utf8"), pctx);
  const painted = Object.keys(pctx.window.LOOKABOUT_PICTURES);
  assert(painted.length, "no picture maps listed");
  for (const c of readyCities) {
    const { page, errors, close } = await open(`maps/${c.id}/`);
    const has = await page.$("#picture");
    if (!painted.includes(c.id)) { await close(); assert(!has, `${c.id}: shows a picture map it doesn't have`); continue; }
    await page.waitForSelector("#picBox .plab", { state: "attached" });
    const r = await page.$eval("#picBox", box => {
      const b = box.getBoundingClientRect();
      const labs = Array.from(box.querySelectorAll(".plab")).map(l => l.getBoundingClientRect());
      return { n: labs.length, out: labs.filter(l => l.left < b.left - 1 || l.right > b.right + 1 || l.top < b.top - 1 || l.bottom > b.bottom + 1).length };
    });
    const links = await page.$$eval('[data-dl^="picture"]', as => as.map(a => a.href));
    const ok = await Promise.all(links.map(h => page.request.get(h).then(x => x.ok())));
    await page.click("#picTag");
    await page.waitForTimeout(700);
    const url = page.url(), top = await page.$eval("#picture", el => el.getBoundingClientRect().top);
    await close();
    assert(r.n === pctx.window.LOOKABOUT_PICTURES[c.id].length && !r.out, `${c.id}: ${r.n} names, ${r.out} outside the picture`);
    assert(links.length === 4 && ok.every(Boolean), `${c.id}: picture downloads and full-size links ${links}`);
    assert(url.includes(`/maps/${c.id}/`) && Math.abs(top) < 120, `${c.id}: the "New: picture map" tag should scroll to it (url ${url}, top ${top})`);
    assert(!errors.length, `${c.id}: ${errors.join("; ")}`);
  }
});
await test("picture map names don't sit on each other or on another place's dot, on a phone or a desktop", async () => {
  const pctx = { window: {} };
  vm.runInNewContext(readFileSync(path.join(root, "assets/js/pictures.js"), "utf8"), pctx);
  for (const id of Object.keys(pctx.window.LOOKABOUT_PICTURES)) for (const w of [320, 360, 768, 1280]) {
    const { page, close } = await open(`maps/${id}/`, { viewport: { width: w, height: 900 } });
    await page.waitForSelector("#picBox .plab", { state: "attached" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const bad = await page.$eval("#picBox", box => {
      const labs = Array.from(box.querySelectorAll(".plab:not(.water)")).map(l => ({ t: l.textContent, r: l.getBoundingClientRect() }));
      const dots = Array.from(box.querySelectorAll(".pdot")).map(d => d.getBoundingClientRect());
      const cut = (a, b) => Math.max(0, Math.min(a.right, b.right) - Math.max(a.left, b.left)) * Math.max(0, Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top));
      const out = [];
      labs.forEach((a, i) => labs.slice(i + 1).forEach(b => { if (cut(a.r, b.r) > 4) out.push(`${a.t} / ${b.t}`); }));
      labs.forEach((a, i) => dots.forEach((d, j) => { if (i !== j && cut(a.r, d) > 2) out.push(`${a.t} covers dot ${labs[j].t}`); }));
      return out;
    });
    await close();
    assert(!bad.length, `${id} at ${w}px: ${bad.join("; ")}`);
  }
});
await test("picture map water names stay whole inside the picture on a small phone", async () => {
  const pctx = { window: {} };
  vm.runInNewContext(readFileSync(path.join(root, "assets/js/pictures.js"), "utf8"), pctx);
  for (const id of Object.keys(pctx.window.LOOKABOUT_PICTURES)) {
    const { page, close } = await open(`maps/${id}/`, { viewport: { width: 320, height: 800 } });
    await page.waitForSelector("#picBox .plab", { state: "attached" });
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(300);
    const out = await page.$eval("#picBox", box => {
      const b = box.getBoundingClientRect(), inner = { left: b.left + box.clientLeft, top: b.top + box.clientTop, right: b.left + box.clientLeft + box.clientWidth, bottom: b.top + box.clientTop + box.clientHeight };
      return Array.from(box.querySelectorAll(".plab")).filter(l => { const r = l.getBoundingClientRect(); return r.left < inner.left - 1 || r.right > inner.right + 1 || r.top < inner.top - 1 || r.bottom > inner.bottom + 1; }).map(l => l.textContent);
    });
    await close();
    assert(!out.length, `${id}: cut off at 320px: ${out.join(", ")}`);
  }
});
await test("picture map vote: counted once per city, and remembered on the next visit", async () => {
  const id = Object.keys((() => { const x = { window: {} }; vm.runInNewContext(readFileSync(path.join(root, "assets/js/pictures.js"), "utf8"), x); return x.window.LOOKABOUT_PICTURES; })())[0];
  const init = () => { window.__counted = []; window.goatcounter = { count: o => window.__counted.push(o.path) }; };
  const { page, close } = await open(`maps/${id}/`, { init });
  await page.click('[data-vote="picture"]');
  await page.click('[data-vote="picture"]');
  await page.click('[data-vote="paper"]');
  const counted = await page.evaluate(() => window.__counted.filter(p => p.startsWith("vote-")));
  await page.reload({ waitUntil: "load" });
  const pressed = await page.$eval('[data-vote="paper"]', b => b.getAttribute("aria-pressed"));
  const msg = await page.textContent("#voteMsg");
  await close();
  assert(counted.length === 1 && counted[0] === `vote-${id}-picture`, `counted ${counted}`);
  assert(pressed === "true" && /Thanks/.test(msg), `after reload: pressed ${pressed}, "${msg}"`);
});
await test("picture map vote made while counting is off is not remembered, so it can be counted later", async () => {
  const id = Object.keys((() => { const x = { window: {} }; vm.runInNewContext(readFileSync(path.join(root, "assets/js/pictures.js"), "utf8"), x); return x.window.LOOKABOUT_PICTURES; })())[0];
  const { page, close } = await open(`maps/${id}/`);
  await page.click('[data-vote="picture"]');
  const shown = await page.$eval('[data-vote="picture"]', b => b.getAttribute("aria-pressed"));
  const saved = await page.evaluate(k => localStorage.getItem(k), `lookabout-vote-${id}`);
  await close();
  assert(shown === "true" && saved === null, `pressed ${shown}, saved ${saved}`);
});
await test("picture map names wait for the painting, and stay hidden if it doesn't load", async () => {
  const id = Object.keys((() => { const x = { window: {} }; vm.runInNewContext(readFileSync(path.join(root, "assets/js/pictures.js"), "utf8"), x); return x.window.LOOKABOUT_PICTURES; })())[0];
  const seen = async page => { await page.$eval("#picture", e => e.scrollIntoView()); await page.waitForTimeout(600); return page.$eval("#picBox .plabels", l => getComputedStyle(l).visibility); };
  let { page, close } = await open(`maps/${id}/`, { allow404: true, route: p => p.route("**/picture.jpg*", r => r.fulfill({ status: 404, body: "" })) });
  const failed = await seen(page);
  await close();
  ({ page, close } = await open(`maps/${id}/`));
  const loaded = await seen(page);
  await close();
  assert(failed === "hidden" && loaded === "visible", `names when the painting fails: ${failed}, when it loads: ${loaded}`);
});
await test("the check tag says how far a city's facts were checked", async () => {
  const want = c => c.checked === "draft" ? /^Draft/ : /^online /.test(c.checked) ? /^Checked online, [A-Z][a-z]{2} \d{4}$/ : /^Checked [A-Z][a-z]{2} \d{4}$/;
  for (const c of [readyCities.find(c => c.checked === "draft"), readyCities.find(c => /^online /.test(c.checked || ""))].filter(Boolean)) {
    const { page, close } = await open(`city.html?c=${c.id}`);
    const tags = await page.$$eval(".cityhead .tag", ts => ts.map(t => t.textContent));
    await close();
    assert(tags.some(t => want(c).test(t)), `${c.id}: ${tags}`);
  }
});
await test("download buttons say how big the PDFs are", async () => {
  const { page, close } = await open(`city.html?c=${J.id}`);
  const a3 = await page.textContent('[data-dl="a3"] small'), a4 = await page.textContent('[data-dl="a4"] small');
  await close();
  assert(/^2 pages · \d+(\.\d)? (MB|KB)$/.test(a3) && /^4 pages · \d+(\.\d)? (MB|KB)$/.test(a4), `${a3} / ${a4}`);
});
await test("the veg key only shows when the list marks veg places", async () => {
  const marked = readyCities.find(c => c.eat.some(e => typeof e.veg === "boolean"));
  const unmarked = readyCities.find(c => c.eat.length && c.eat.every(e => typeof e.veg !== "boolean"));
  for (const [c, want] of [[marked, 1], [unmarked, 0]]) {
    if (!c) continue;
    const { page, close } = await open(`city.html?c=${c.id}`);
    const keys = await page.locator(".head .veg").count();
    await close();
    assert(want ? keys === 2 : keys === 0, `${c.id}: ${keys} veg keys`);
  }
});
await test("both PDF downloads exist and are PDFs", async () => {
  const { page, close } = await open(`city.html?c=${J.id}`);
  for (const href of await page.$$eval("[data-dl]", as => as.map(a => a.href))) {
    const r = await page.request.get(href);
    const body = await r.body();
    assert(r.ok() && body.slice(0, 5).toString() === "%PDF-", `${href}: ${r.status()}`);
  }
  await close();
});
await test("zoom buttons, keys, drag and reset", async () => {
  const { page, close } = await open(`city.html?c=${J.id}`);
  const tf = () => page.$eval(".viewer .stage", s => s.style.transform);
  await page.click('.zb[data-z="1"]'); await page.click('.zb[data-z="1"]');
  const zin = await tf();
  const box = await page.locator("#viewer").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 + 80, box.y + box.height / 2 + 40, { steps: 4 }); await page.mouse.up();
  const dragged = await tf();
  await page.mouse.move(box.x + 10, box.y + 10); // hover without a button must not move the map
  const hovered = await tf();
  await page.click('.zb[data-z="0"]');
  const reset = await tf();
  await page.focus("#viewer"); await page.keyboard.press("+");
  const key = await tf();
  await page.click('.zb[data-z="-1"]'); await page.click('.zb[data-z="-1"]'); await page.click('.zb[data-z="-1"]');
  const out = await tf();
  await close();
  assert(/scale\(2\.56/.test(zin), `zoom in: ${zin}`);
  assert(dragged !== zin && hovered === dragged, `drag: ${dragged} / hover: ${hovered}`);
  assert(/translate\(0px, ?0px\) scale\(1\)/.test(reset), `reset: ${reset}`);
  assert(/scale\(1\.6/.test(key), `key: ${key}`);
  assert(/scale\(1\)/.test(out), `zoom never goes below 1: ${out}`);
});
await test("the map stays inside its frame when zoomed and dragged far", async () => {
  const { page, close } = await open(`city.html?c=${J.id}`);
  await page.click('.zb[data-z="1"]');
  const box = await page.locator("#viewer").boundingBox();
  await page.mouse.move(box.x + 20, box.y + 20); await page.mouse.down();
  await page.mouse.move(box.x + box.width - 5, box.y + box.height - 5, { steps: 5 }); await page.mouse.up();
  const r = await page.evaluate(() => { const v = document.querySelector("#viewer").getBoundingClientRect(), i = document.querySelector("#sideImg").getBoundingClientRect(); const el = document.querySelector("#viewer"); return [i.left - v.left - el.clientLeft, i.top - v.top - el.clientTop]; });
  await close();
  assert(r[0] <= 0.5 && r[1] <= 0.5, `gap at top-left: ${r}`);
});
await test("plain mouse-wheel scrolls the page instead of zooming", async () => {
  const { page, close } = await open(`city.html?c=${J.id}`, { viewport: { width: 1280, height: 700 } });
  const box = await page.locator("#viewer").boundingBox();
  await page.mouse.move(box.x + 100, box.y + 100);
  await page.mouse.wheel(0, 300); await page.waitForTimeout(300);
  const y = await page.evaluate(() => scrollY), tf = await page.$eval(".viewer .stage", s => s.style.transform);
  await close();
  assert(y > 0 && !/scale\((?!1\))/.test(tf), `scrollY ${y}, ${tf}`);
});
await test("switching side resets the zoom", async () => {
  const { page, close } = await open(`city.html?c=${J.id}`);
  await page.click('.zb[data-z="1"]'); await page.click('.tabs button[data-side="back"]');
  const tf = await page.$eval(".viewer .stage", s => s.style.transform);
  await close();
  assert(/scale\(1\)/.test(tf), tf);
});
await test("share copies the link when the phone share sheet isn't there", async () => {
  const { page, close } = await open(`city.html?c=${J.id}`, { permissions: ["clipboard-read", "clipboard-write"], init: () => { delete Navigator.prototype.share; } });
  await page.click("#shareBtn");
  await page.waitForFunction(() => document.querySelector("#shareMsg").textContent.length > 0);
  const msg = await page.textContent("#shareMsg"), clip = await page.evaluate(() => navigator.clipboard.readText());
  await close();
  assert(/copied/.test(msg) && clip.endsWith(`/maps/${J.id}/`), `${msg} / ${clip}`);
});
await test(`a coming-soon city (${S.name}) shows "being drawn" and no downloads`, async () => {
  const { page, close } = await open(`city.html?c=${S.id}`);
  const h1 = await page.textContent("h1"), dl = await page.locator("[data-dl]").count(), ask = await page.locator('a[href="how.html#ask"]').count();
  await close();
  assert(h1 === S.name && dl === 0 && ask > 0, `${h1} dl ${dl}`);
});
for (const [q, want] of [[`?c=${J.id.toUpperCase()}`, J.name], [`?c=%20${J.id}%20`, J.name], [`?c=${J.id}#back`, J.name], ["?c=jaipr", "We don't have that map yet."], ["?c=", "We don't have that map yet."], ["?c=%3Cimg%20src%3Dx%20onerror%3Dalert(1)%3E", "We don't have that map yet."]]) {
  await test(`city.html${q} shows "${want}"`, async () => {
    const { page, errors, close } = await open(`city.html${q}`);
    const h1 = await page.textContent("h1"), lead = await page.textContent("#cityRoot"), imgs = await page.locator("#cityRoot img").count();
    await close();
    assert(h1 === want, h1);
    assert(!errors.length, errors.join("; "));
    if (q === "?c=jaipr") assert(/Did you mean Jaipur/.test(lead), "no suggestion for jaipr");
    if (q.includes("onerror")) assert(imgs === 0, "query text became HTML");
  });
}

console.log("How it works and forms");
await test("ask form is hidden until a form address is set", async () => {
  const { page, close } = await open("how.html");
  const form = await page.isVisible("#askForm"), note = await page.isVisible("[data-no-form]");
  await close();
  assert(!form && note, `form ${form} note ${note}`);
});
const withConfig = cfg => async page => page.route("**/assets/js/config.js", r => r.fulfill({ contentType: "text/javascript", body: `window.LOOKABOUT_CONFIG=${JSON.stringify(cfg)};` }));
await test("ask form sends, thanks, clears; shows an error when sending fails", async () => {
  let sent = null, fail = false;
  const { page, close } = await open("how.html", { route: async p => {
    await withConfig({ formEndpoint: "https://forms.example/f/x", contactEmail: "hi@example.com" })(p);
    await p.route("https://forms.example/**", r => { sent = r.request().postDataJSON(); return fail ? r.fulfill({ status: 500, body: "" }) : r.fulfill({ status: 200, body: "{}" }); });
  } });
  await page.fill("#askCity", "Hampi"); await page.fill("#askEmail", "a@b.co"); await page.click("#askForm button");
  await page.waitForFunction(() => /Thanks/.test(document.querySelector("#askForm .msg").textContent));
  const cleared = await page.inputValue("#askCity");
  fail = true;
  await page.fill("#askCity", "Pai"); await page.click("#askForm button");
  await page.waitForFunction(() => /didn't go through/.test(document.querySelector("#askForm .msg").textContent));
  const kept = await page.inputValue("#askCity");
  const contact = await page.textContent("[data-contact]");
  await close();
  assert(sent && sent.city === "Pai" && sent.type === "ask-city", JSON.stringify(sent));
  assert(cleared === "" && kept === "Pai", "form did not clear on success or kept on failure");
  assert(/hi@example\.com/.test(contact), "contact email not shown");
});
await test("Google Analytics: off by default; with an ID it loads and gets page view, download and vote events", async () => {
  const id = Object.keys((() => { const x = { window: {} }; vm.runInNewContext(readFileSync(path.join(root, "assets/js/pictures.js"), "utf8"), x); return x.window.LOOKABOUT_PICTURES; })())[0];
  let r = await open(`maps/${id}/`);
  const offGtag = await r.page.evaluate(() => typeof window.gtag + " " + !!document.querySelector('script[src*="googletagmanager"]'));
  await r.close();
  assert(offGtag === "undefined false", `with no ID: ${offGtag}`);
  let loaded = "";
  r = await open(`maps/${id}/`, { route: async p => {
    await withConfig({ gaMeasurementId: "G-TEST123" })(p);
    await p.route("https://www.googletagmanager.com/**", req => { loaded = req.request().url(); return req.fulfill({ contentType: "text/javascript", body: "" }); });
  } });
  const { page, close } = r;
  // keep the page here: the clicks should be counted, not open files
  await page.evaluate(() => document.addEventListener("click", e => { if (e.target.closest("a[data-dl]")) e.preventDefault(); }, true));
  await page.click('[data-dl="a3"]');
  await page.click('.picopen');
  await page.click('[data-vote="picture"]');
  const events = await page.evaluate(() => window.dataLayer.map(a => Array.from(a)).filter(a => a[0] !== "js").map(a => [a[0], a[1], a[2] || {}]));
  const saved = await page.evaluate(k => localStorage.getItem(k), `lookabout-vote-${id}`);
  await close();
  assert(/[?&]id=G-TEST123/.test(loaded), `gtag.js not loaded: ${loaded}`);
  const has = (n, f) => events.some(e => e[0] === "event" && e[1] === n && Object.entries(f).every(([k, v]) => e[2][k] === v));
  assert(events.some(e => e[0] === "config" && e[1] === "G-TEST123"), "no config call (page view)");
  assert(has("map_download", { city: id, file: "a3" }), `no map_download: ${JSON.stringify(events)}`);
  assert(has("picture_open", { city: id }) && !has("map_download", { file: "picture-open" }), "opening the picture counted as a download");
  assert(has("style_vote", { city: id, choice: "picture" }) && saved === "picture", `vote: ${JSON.stringify(events)}, saved ${saved}`);
});
await test("the old about page sends people to how it works", async () => {
  const { page, close } = await open("about.html");
  await page.waitForURL(u => u.pathname.endsWith("how.html"));
  await close();
});

console.log("Not-found page");
await test("an unknown deep address shows the 404 page with styles and working links", async () => {
  const { page, close } = await open("some/deep/missing/page", { allow404: true });
  const h1 = await page.textContent("h1");
  const pos = await page.$eval("header.top", el => getComputedStyle(el).position);
  await page.click("main .btn");
  await page.waitForURL(u => u.pathname === PREFIX + "maps.html");
  await close();
  assert(/isn't on the map/.test(h1), `h1 is "${h1}"`);
  assert(pos === "sticky", "styles did not load on the 404 page");
});

const typed = [["jaipur", J0 => "Jaipur"], ["maps/JAIPUR/", () => "Jaipur"], ["city/varanasi", () => "Varanasi"], ["maps/jaipr/", () => "We don't have that map yet."]];
for (const [path, want] of typed) {
  await test(`typing /${path} goes to the city page ("${want()}")`, async () => {
    const { page, close } = await open(path, { allow404: true });
    await page.waitForURL(u => u.pathname.endsWith("/city.html"));
    await page.waitForSelector("#cityRoot h1");
    const h1 = await page.textContent("#cityRoot h1"), dym = await page.textContent("#cityRoot").then(t => /Did you mean/.test(t));
    await close();
    assert(h1 === want(), `h1 is "${h1}"`);
    if (/jaipr/.test(path)) assert(dym, "no suggestion for a typo");
  });
}
await test("a missing file inside a map folder still shows the 404 page", async () => {
  const { page, close } = await open(`maps/${J.id}/nothing.png`, { allow404: true });
  const h1 = await page.textContent("h1");
  await close();
  assert(/isn't on the map/.test(h1), `h1 is "${h1}"`);
});

console.log("Without JavaScript");
await test("a city's own page still gives its name, picture and downloads", async () => {
  const { page, close } = await open(`maps/${J.id}/`, { noJs: true });
  const h1 = await page.textContent("noscript h1").catch(() => ""), hrefs = await page.$$eval("noscript a.btn", as => as.map(a => a.href));
  const pdf = hrefs.length ? await page.request.get(hrefs[0]) : null;
  await close();
  assert(h1 === J.name, `h1 "${h1}"`);
  assert(hrefs.length === 2 && pdf && pdf.ok() && hrefs[0].endsWith(`/maps/${J.id}/${J.id}-a3.pdf`), `downloads ${hrefs}`);
});

await browser.close(); server.close();
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
