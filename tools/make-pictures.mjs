// Builds the downloads of each painted picture map listed in assets/js/pictures.js:
//   maps/<id>/<id>-picture.jpg      the painting with its names written on and a title strip
//   maps/<id>/<id>-picture-a3.pdf   the same as an A3 landscape poster
// The names are laid on by assets/js/picture.js, the same code the city page uses, so both look the same.
// It adds the file sizes to assets/js/builds.js (picJpg, picA3), shown on the download buttons, and versions (pic, picDl).
// Run from the repository root, after tools/make-pdfs.mjs:  node tools/make-pictures.mjs [id ...]
import { chromium } from "playwright";
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";
import { createHash } from "node:crypto";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
for (const f of ["assets/js/cities.js", "assets/js/pictures.js"]) vm.runInNewContext(readFileSync(path.join(root, f), "utf8"), ctx);
const cities = ctx.window.LOOKABOUT.cities;
const pictures = ctx.window.LOOKABOUT_PICTURES || {};
const only = process.argv.slice(2).filter(a => !a.startsWith("--"));
const buildsFile = path.join(root, "assets/js/builds.js");
const builds = {};
if (existsSync(buildsFile)) { const b = { window: {} }; vm.runInNewContext(readFileSync(buildsFile, "utf8"), b); Object.assign(builds, b.window.LOOKABOUT_BUILDS || {}); }

const b64 = (f, type) => `data:${type};base64,${readFileSync(path.join(root, f)).toString("base64")}`;
const font = b64("assets/fonts/patrick-hand-latin.woff2", "font/woff2");
const css = readFileSync(path.join(root, "assets/css/style.css"), "utf8").match(/\.plabels\{[\s\S]*?\.pdot\{[^}]*\}/)[0];
const script = readFileSync(path.join(root, "assets/js/picture.js"), "utf8");
const e = v => String(v).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));

// W x H is the painting; the strip below it carries the title and the credits.
function sheet(c, img, labels, W, H, strip) {
  return `<!DOCTYPE html><html><head><meta charset="utf-8"><style>
    @font-face{font-family:"Patrick Hand";src:url(${font}) format("woff2")}
    html,body{margin:0;background:#fbf4e4}
    .box{position:relative;width:${W}px;height:${H}px;overflow:hidden}.box img{display:block;width:100%;height:100%}
    ${css}
    .strip{height:${strip}px;box-sizing:border-box;padding:0 ${W * 0.025}px;display:flex;align-items:center;justify-content:space-between;gap:20px;
      font-family:"Patrick Hand",cursive;color:#1d3b6e;border-top:${Math.max(2, W * 0.002)}px solid #1d3b6e}
    .strip b{font-weight:400;font-size:${strip * 0.52}px;letter-spacing:.06em}.strip span{font-size:${strip * 0.24}px;text-align:right;line-height:1.3}
  </style></head><body><div class="box" id="b"><img src="${img}"></div>
  <div class="strip"><b>${e(c.name)}</b><span>${e(c.tagline || "")} · a free Lookabout picture map<br>Names and places: OpenStreetMap contributors, Overture Maps</span></div>
  <script>${script}</script>
  <script>document.fonts.load('20px "Patrick Hand"').then(() => { LookaboutPicture.draw(document.getElementById("b"), { labels: ${JSON.stringify(labels)} }); document.title = "ready"; });</script>
  </body></html>`;
}

const browser = await chromium.launch();
let n = 0;
for (const [id, labels] of Object.entries(pictures)) {
  if (only.length && !only.includes(id)) continue;
  const c = cities.find(x => x.id === id);
  if (!c) throw new Error(`${id}: in pictures.js but not in cities.js`);
  const imgFile = `maps/${id}/picture.jpg`;
  if (!existsSync(path.join(root, imgFile))) throw new Error(`${id}: missing ${imgFile}`);
  const img = b64(imgFile, "image/jpeg");
  // JPG: 1600 px wide painting
  const W = 1600, H = 1200, S = 96;
  const p = await browser.newPage({ viewport: { width: W, height: H + S } });
  await p.setContent(sheet(c, img, labels, W, H, S), { waitUntil: "load" });
  await p.waitForFunction(() => document.title === "ready");
  const jpg = path.join(root, `maps/${id}/${id}-picture.jpg`);
  await p.screenshot({ path: jpg, type: "jpeg", quality: 88 });
  // A3 poster: 420 x 297 mm; the 4:3 painting fills the height above a slim strip
  const PH = 1123, PW = 1587, ps = 70, ph = PH - ps, pw = Math.round(ph * 4 / 3);
  await p.setViewportSize({ width: PW, height: PH });
  await p.setContent(sheet(c, img, labels, pw, ph, ps).replace("<body>", `<body style="width:${PW}px;height:${PH}px;display:flex;flex-direction:column;align-items:center">`)
    .replace("@font-face", `@page{size:420mm 297mm;margin:0}.strip{width:${pw}px}@font-face`), { waitUntil: "load" });
  await p.waitForFunction(() => document.title === "ready");
  const pdf = path.join(root, `maps/${id}/${id}-picture-a3.pdf`);
  await p.pdf({ path: pdf, width: "420mm", height: "297mm", printBackground: true, pageRanges: "1" });
  await p.close();
  // pic: short SHA-1 of the painting, added to its address on the page so a repainted city is never shown from an old cache
  builds[id] = { ...(builds[id] || {}), pic: createHash("sha1").update(readFileSync(path.join(root, imgFile))).digest("hex").slice(0, 10),
    // picDl: version of the downloads, which also change when a name is moved or drawn differently
    picDl: createHash("sha1").update(readFileSync(path.join(root, imgFile))).update(JSON.stringify(labels)).update(script).update(css).update(c.name + (c.tagline || "")).digest("hex").slice(0, 10), picJpg: Math.round(statSync(jpg).size / 1024), picA3: Math.round(statSync(pdf).size / 1024) };
  console.log(`${id} picture: jpg ${builds[id].picJpg} KB, A3 ${builds[id].picA3} KB`);
  n++;
}
await browser.close();
const ids = Object.keys(builds).sort();
writeFileSync(buildsFile, `/* Written by tools/make-pdfs.mjs and tools/make-pictures.mjs: do not edit. Which drawings each city's PDFs were made from
 * (short SHA-1 of front.svg and back.svg) and the file sizes in KB, shown on the download buttons. */
window.LOOKABOUT_BUILDS = {
${ids.map(id => `  ${JSON.stringify(id)}: ${JSON.stringify(builds[id])}`).join(",\n")}
};
`);
console.log(`${n} picture maps built`);
