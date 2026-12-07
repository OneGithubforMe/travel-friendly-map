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
const { cities, comingSoon } = ctx.window.LOOKABOUT;

const browser = await chromium.launch();
let passed = 0; const failures = [];
async function test(name, fn) {
  try { await fn(); passed++; console.log(`  ✓ ${name}`); }
  catch (e) { failures.push(name); console.log(`  ✗ ${name}\n      ${String(e.message || e).split("\n")[0]}`); }
}
const assert = (ok, msg) => { if (!ok) throw new Error(msg); };

/** Opens a page and collects script errors. Google Fonts may be unreachable in CI, so those are ignored. */
async function open(urlPath, opts = {}) {
  const context = await browser.newContext({ viewport: opts.viewport || { width: 1280, height: 900 }, colorScheme: opts.colorScheme || "light", reducedMotion: opts.reducedMotion || "no-preference", permissions: opts.permissions || [] });
  if (opts.init) await context.addInitScript(opts.init);
  const page = await context.newPage();
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.on("console", m => { if (m.type() === "error" && !/fonts\.(googleapis|gstatic)|ERR_|Failed to load resource/.test(m.text())) errors.push(m.text()); });
  page.on("response", r => { if (r.status() >= 400 && r.url().startsWith(BASE) && !opts.allow404) errors.push(`${r.status()} ${r.url()}`); });
  if (opts.route) await opts.route(page);
  await page.goto(BASE + urlPath, { waitUntil: "load" });
  return { page, errors, close: () => context.close() };
}

console.log("Pages at different widths, light and dark");
const pagesToCheck = ["", "index.html", "about.html", ...cities.map(c => `city.html?c=${c.id}`), "city.html?c=nowhere", "city.html"];
for (const w of [360, 390, 768, 1280]) {
  for (const scheme of w === 390 ? ["light", "dark"] : ["light"]) {
    await test(`all pages render without errors or sideways scroll at ${w}px (${scheme})`, async () => {
      for (const p of pagesToCheck) {
        const { page, errors, close } = await open(p, { viewport: { width: w, height: 800 }, colorScheme: scheme });
        const over = await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
        const h1 = await page.locator("h1").count();
        await close();
        assert(!errors.length, `${p}: ${errors.join("; ")}`);
        assert(over <= 0, `${p}: page scrolls sideways by ${over}px`);
        assert(h1 === 1, `${p}: expected one <h1>, found ${h1}`);
      }
    });
  }
}

console.log("Home page");
await test("shows a tile for every city and every coming-soon city", async () => {
  const { page, close } = await open("index.html");
  const live = await page.locator("#tiles a.tile").count(), off = await page.locator("#tiles .tile.off").count();
  await close();
  assert(live === cities.length && off === comingSoon.length, `got ${live} live and ${off} soon tiles`);
});
await test("hero map and gallery are drawn", async () => {
  const { page, close } = await open("index.html");
  const hero = await page.locator("#sheet svg").count(), gal = await page.locator("#gal svg").count();
  await close();
  assert(hero === 1 && gal >= 1, `hero ${hero}, gallery ${gal}`);
});
const searches = [
  ["jaipur", "city.html?c=jaipur"], ["  JAIPUR  ", "city.html?c=jaipur"], ["jai", "city.html?c=jaipur"],
  ["Lisboa", "city.html?c=lisbon"], ["benares", "city.html?c=varanasi"], ["goa", "city.html?c=goa"], ["north", "city.html?c=goa"],
  ["rishikesh!", "city.html?c=rishikesh"]
];
for (const [q, want] of searches) {
  await test(`search "${q}" opens ${want}`, async () => {
    const { page, close } = await open("index.html");
    await page.fill("#q", q); await page.press("#q", "Enter");
    await page.waitForURL(u => u.href.includes(want), { timeout: 3000 });
    await close();
  });
}
for (const [q, want] of [["", "Type a city"], ["   ", "Type a city"], ["udai", "being drawn"], ["Paris", "No map for"], ["<img src=x onerror=alert(1)>", "No map for"], ["x".repeat(200), "No map for"]]) {
  await test(`search "${q.slice(0, 20)}" shows "${want}"`, async () => {
    const { page, close } = await open("index.html");
    await page.fill("#q", q); await page.click("#sf button");
    const msg = await page.textContent("#sm"), injected = await page.locator("#sm img").count();
    await close();
    assert(msg.includes(want), `message was "${msg}"`);
    assert(!injected, "search text was turned into HTML");
  });
}
await test("unfold animation and its replay button are skipped with reduced motion", async () => {
  const { page, close } = await open("index.html", { reducedMotion: "reduce" });
  const hidden = await page.locator("#rp").isHidden();
  await close();
  assert(hidden, "replay button still shown");
});
await test("every link on the home and about pages works", async () => {
  const seen = new Set();
  for (const p of ["index.html", "about.html"]) {
    const { page, close } = await open(p);
    const hrefs = await page.$$eval("a[href]", as => as.map(a => a.href));
    await close();
    hrefs.filter(h => h.startsWith("http://localhost")).forEach(h => seen.add(h.split("#")[0]));
  }
  for (const h of seen) { const r = await fetch(h); assert(r.ok, `${h} → ${r.status}`); }
});

console.log("City pages");
for (const c of cities) {
  await test(`${c.name}: title, map, places list and working PDF links`, async () => {
    const { page, close } = await open(`city.html?c=${c.id}`);
    const h1 = await page.textContent("h1"), svg = await page.locator("#zi svg").count(), places = await page.locator(".places li").count();
    const hrefs = await page.$$eval("[data-dl]", as => as.map(a => a.href));
    const title = await page.title();
    await close();
    assert(h1.trim() === c.name, `h1 is "${h1}"`);
    assert(title.startsWith(c.name), `title is "${title}"`);
    assert(svg === 1 && places === c.places.length, `svg ${svg}, places ${places}`);
    assert(hrefs.length === 2, `found ${hrefs.length} download links`);
    for (const h of hrefs) { const r = await fetch(h); assert(r.ok && r.headers.get("content-type") === "application/pdf", `${h} → ${r.status}`); }
  });
}
for (const [q, want] of [["city.html?c=JAIPUR", "Jaipur"], ["city.html?c=%20lisbon%20", "Lisbon"], ["city.html#varanasi", "Varanasi"], ["city.html?c=lisboa", "Lisbon"]]) {
  await test(`${q} still finds ${want}`, async () => {
    const { page, close } = await open(q);
    const h1 = await page.textContent("h1"); await close();
    assert(h1.trim() === want, `h1 is "${h1}"`);
  });
}
for (const q of ["city.html?c=paris", "city.html", "city.html?c=%3Cscript%3Ealert(1)%3C%2Fscript%3E"]) {
  await test(`${q} shows a friendly not-found page`, async () => {
    const { page, errors, close } = await open(q);
    const h1 = await page.textContent("h1"), tiles = await page.locator(".tile").count(), scripts = await page.locator("main script").count();
    await close();
    assert(/don't have that map/.test(h1), `h1 is "${h1}"`);
    assert(tiles === cities.length, "no city list offered");
    assert(!scripts && !errors.length, "unsafe or broken");
  });
}
await test("zoom buttons stop at the limits and keyboard zoom works", async () => {
  const { page, close } = await open("city.html?c=jaipur");
  assert(await page.isDisabled("#zm"), "zoom out should start disabled");
  for (let i = 0; i < 6; i++) if (!(await page.isDisabled("#zp"))) await page.click("#zp");
  const w = await page.$eval("#zi", el => el.style.width);
  assert(w === "300%" && await page.isDisabled("#zp"), `max zoom width ${w}`);
  await page.focus("#zb"); await page.keyboard.press("0");
  assert(await page.$eval("#zi", el => el.style.width) === "100%", "0 should reset zoom");
  await page.keyboard.press("+");
  assert(await page.$eval("#zi", el => el.style.width) === "150%", "+ should zoom in");
  await close();
});
await test("dragging the zoomed map with a mouse moves it", async () => {
  const { page, close } = await open("city.html?c=jaipur");
  await page.click("#zp"); await page.click("#zp");
  const box = await page.locator("#zb").boundingBox();
  await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down();
  await page.mouse.move(box.x + box.width / 2 - 150, box.y + box.height / 2 - 80, { steps: 5 }); await page.mouse.up();
  const left = await page.$eval("#zb", el => el.scrollLeft);
  await close();
  assert(left > 0, "map did not move");
});
await test("front/back tabs switch sides by click and arrow keys; cities without a back have no tabs", async () => {
  const { page, close } = await open("city.html?c=jaipur");
  await page.click("[data-side=b]");
  assert((await page.getAttribute("#zi svg", "aria-label")).startsWith("Back"), "click did not show back");
  await page.focus("[data-side=b]"); await page.keyboard.press("ArrowLeft");
  assert(!(await page.getAttribute("#zi svg", "aria-label")).startsWith("Back"), "arrow key did not switch");
  await close();
  const v = await open("city.html?c=varanasi");
  const tabs = await v.page.locator("[data-side]").count(); await v.close();
  assert(tabs === 0, "Varanasi should have no tabs");
});
await test("clicking download shows printing help", async () => {
  const { page, close } = await open("city.html?c=jaipur");
  const dl = page.waitForEvent("download");
  await page.click("[data-dl=a3]");
  const file = await dl;
  const shown = await page.isVisible("#dln"), text = await page.textContent("#dlt");
  await close();
  assert(file.suggestedFilename() === "lookabout-jaipur-a3.pdf", `file name ${file.suggestedFilename()}`);
  assert(shown && /Jaipur/.test(text), "help note not shown");
});
await test("ticked places are remembered after a reload", async () => {
  const { page, close } = await open("city.html?c=lisbon");
  await page.check("[data-tick='1']"); await page.reload();
  const on = await page.isChecked("[data-tick='1']"), off = await page.isChecked("[data-tick='0']");
  await close();
  assert(on && !off, "tick was not remembered");
});
await test("page still works when storage is blocked", async () => {
  const { page, errors, close } = await open("city.html?c=goa", { init: () => { Object.defineProperty(window, "localStorage", { get() { throw new Error("blocked"); } }); } });
  await page.check("[data-tick='0']");
  await close();
  assert(!errors.length, errors.join("; "));
});
await test("copy link falls back to a text box when the clipboard is blocked", async () => {
  const { page, close } = await open("city.html?c=jaipur", { init: () => { delete Navigator.prototype.share; Object.defineProperty(navigator, "clipboard", { value: { writeText: () => Promise.reject(new Error("no")) } }); } });
  await page.click("#share");
  const val = await page.inputValue("#urlbox");
  await close();
  assert(val.includes("city.html?c=jaipur"), `box shows "${val}"`);
});
await test("forms are hidden when no form service is set up", async () => {
  const { page, close } = await open("city.html?c=jaipur");
  await page.click("[data-dl=a3]");
  const nf = await page.isVisible("#nf"); await close();
  const a = await open("about.html");
  const rq = await a.page.isVisible("#rq"), alt = await a.page.isVisible("[data-no-form]"); await a.close();
  assert(!nf && !rq && alt, `notify ${nf}, ask ${rq}, fallback ${alt}`);
});
await test("forms validate and handle success and failure when a form service is set", async () => {
  let posts = [], fail = false;
  const route = async page => page.route("https://forms.example/**", r => { posts.push(r.request().postDataJSON()); return fail ? r.fulfill({ status: 500, body: "{}" }) : r.fulfill({ status: 200, contentType: "application/json", body: "{}" }); });
  const init = () => { Object.defineProperty(window, "LOOKABOUT_CONFIG", { configurable: true, set(v) { Object.defineProperty(window, "LOOKABOUT_CONFIG", { value: { ...v, formEndpoint: "https://forms.example/f" } }); }, get() { return undefined; } }); };
  const { page, close } = await open("city.html?c=jaipur", { route, init });
  await page.click("[data-dl=a3]");
  await page.fill("#ne", "not-an-email"); await page.click("#nf button");
  assert(/off/.test(await page.textContent("#nm")) && !posts.length, "bad email was accepted");
  await page.fill("#ne", "me@example.com"); await page.click("#nf button");
  await page.waitForFunction(() => /Lovely/.test(document.querySelector("#nm").textContent));
  assert(posts[0] && posts[0].email === "me@example.com" && posts[0].city === "jaipur", "wrong data sent");
  fail = true;
  await page.fill("#ne", "me@example.com"); await page.click("#nf button");
  await page.waitForFunction(() => /didn't go through/.test(document.querySelector("#nm").textContent));
  await close();
  const a = await open("about.html", { route, init });
  await a.page.fill("#rc", "jaipur"); await a.page.click("#rq button");
  assert(/already have/.test(await a.page.textContent("#rm")), "existing city not recognised");
  await a.close();
});

console.log("Not-found page");
await test("an unknown address shows the 404 page with styles and a working home link", async () => {
  const { page, close } = await open("some/deep/missing/page", { allow404: true });
  const h1 = await page.textContent("h1");
  const bg = await page.$eval("header.top", el => getComputedStyle(el).position);
  await page.click("#homelink");
  await page.waitForURL(u => u.pathname === PREFIX + "index.html");
  await close();
  assert(/wandered off/.test(h1), `h1 is "${h1}"`);
  assert(bg === "sticky", "styles did not load on the 404 page");
});

await browser.close(); server.close();
console.log(`\n${passed} passed, ${failures.length} failed`);
if (failures.length) process.exit(1);
