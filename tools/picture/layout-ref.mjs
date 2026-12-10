// Makes the layout reference given to the image AI when painting a city's picture map:
// the 4:3 middle of maps/<id>/front.svg with only streets, water, green areas and the big landmark icons.
// No words, panels, small icons or pins, so the painting copies the real geography and nothing else.
//   node tools/picture/layout-ref.mjs [id ...]   ->  tools/picture/refs/<id>.jpg (1200 x 900)
import { chromium } from "playwright";
import { readFileSync, readdirSync, existsSync, mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const outDir = path.join(root, "tools/picture/refs");
mkdirSync(outDir, { recursive: true });
const ids = process.argv.slice(2).length ? process.argv.slice(2) : readdirSync(path.join(root, "maps")).filter(id => existsSync(path.join(root, "maps", id, "front.svg")));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
for (const id of ids) {
  const svg = readFileSync(path.join(root, "maps", id, "front.svg"), "utf8");
  await page.setContent(`<!DOCTYPE html><html><body style="margin:0;background:#f6eedb">${svg}</body></html>`);
  const kept = await page.evaluate(() => {
    const s = document.querySelector("svg");
    s.setAttribute("viewBox", "40.33 0 1333.33 1000"); s.setAttribute("width", "1200"); s.setAttribute("height", "900");
    const map = s.querySelector("#base") && s.querySelector("#base").parentElement;
    // panels, legend, north arrow and scale sit outside the map group
    Array.from(s.children).forEach(c => { if (c !== map && !["defs", "rect"].includes(c.tagName)) c.remove(); });
    if (!map) return -1;
    // a big landmark icon is the group just before its bold red name
    const isName = t => t && t.tagName === "text" && t.getAttribute("font-weight") === "700" && +t.getAttribute("font-size") >= 10.5;
    let n = 0;
    Array.from(map.children).forEach(c => {
      if (c.id === "base") return;
      if (c.tagName === "g" && isName(c.nextElementSibling) && c.getAttribute("transform")) { n++; return; }
      c.remove();
    });
    s.querySelectorAll("#base text").forEach(t => t.remove());
    // keep only the main and middle roads: lanes, railways and metro lines would make the painting busy
    s.querySelectorAll("#base > g[fill=none] > path").forEach(p => {
      const w = +p.getAttribute("stroke-width"), col = p.getAttribute("stroke");
      if (w <= 2.3 || p.getAttribute("stroke-dasharray") || col === "#d0457a" || col === "#6d5c4d") p.remove();
    });
    return n;
  });
  // a hand-drawn map with no #base group (Jaipur) would come out blank: make its reference by hand instead
  if (kept < 0) { console.log(`${id}: skipped, its front.svg has no #base map group`); continue; }
  await page.screenshot({ path: path.join(outDir, `${id}.jpg`), type: "jpeg", quality: 85 });
  console.log(`${id}: ${kept} landmark icons`);
}
await browser.close();
