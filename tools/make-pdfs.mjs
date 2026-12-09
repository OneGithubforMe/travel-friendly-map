// Builds the printable PDFs for every city with status "ready":
//   maps/<id>/<id>-a3.pdf  2 pages, A3 landscape: front, back
//   maps/<id>/<id>-a4.pdf  4 pages, A4 portrait: front left, front right, back left, back right
//                          (the halves overlap a little so the taped seam loses nothing)
// The drawings come from maps/<id>/front.svg and maps/<id>/back.svg.
// It also writes maps/<id>/thumb.jpg (a small picture of the front for the map cards), maps/<id>/share.jpg
// (the 1200 x 630 link-preview picture) and records, in
// assets/js/builds.js, which drawings each PDF was made from and how big the PDFs are (shown on the download buttons).
// Run from the repository root:  npm run pdfs   (or: node tools/make-pdfs.mjs jaipur)
//   --meta-only  skip the PDFs, only write thumbnails and builds.js (use only when the PDFs are already current)
import { chromium } from "playwright";
import { readFileSync, writeFileSync, existsSync, statSync } from "node:fs";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
vm.runInNewContext(readFileSync(path.join(root, "assets/js/cities.js"), "utf8"), ctx);
const cities = ctx.window.LOOKABOUT.cities.filter(c => c.status === "ready");
const metaOnly = process.argv.includes("--meta-only");
const only = process.argv.slice(2).filter(a => !a.startsWith("--"));
const sha = file => createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 12);
const buildsFile = path.join(root, "assets/js/builds.js");
const builds = {};
if (existsSync(buildsFile)) { const b = { window: {} }; vm.runInNewContext(readFileSync(buildsFile, "utf8"), b); Object.assign(builds, b.window.LOOKABOUT_BUILDS || {}); }

const uri = file => "data:image/svg+xml;base64," + readFileSync(file).toString("base64");
const FONT = "Georgia,'Bitstream Charter','DejaVu Serif',serif";

function a3(front, back) {
  const pg = src => `<section><img src="${src}"></section>`;
  return `<!DOCTYPE html><html><head><style>
    @page{size:420mm 297mm;margin:0}html,body{margin:0}
    section{width:420mm;height:297mm;display:grid;place-items:center;break-after:page;overflow:hidden;background:#f6eedb}
    section:last-child{break-after:auto}
    img{width:420mm;height:297mm;object-fit:contain;display:block}
  </style></head><body>${pg(front)}${pg(back)}</body></html>`;
}

// Each A4 page shows 54% of one side's width; the middle 8% is printed on both halves.
function a4(name, front, back) {
  const SHOW = 0.54, M = 6, PW = 210 - 2 * M; // mm
  const fullW = PW / SHOW, fullH = fullW * 1000 / 1414;
  const page = (src, half, n, note) => `<section>
      <div class="win" style="width:${PW}mm;height:${fullH.toFixed(2)}mm"><img src="${src}" style="width:${fullW.toFixed(2)}mm;height:${fullH.toFixed(2)}mm;left:${half ? (PW - fullW).toFixed(2) : 0}mm"></div>
      <p><b>${n} of 4</b> · ${name} · ${note}</p></section>`;
  return `<!DOCTYPE html><html><head><style>
    @page{size:210mm 297mm;margin:0}html,body{margin:0}
    section{width:210mm;height:297mm;padding:${M}mm;box-sizing:border-box;display:flex;flex-direction:column;justify-content:center;gap:5mm;break-after:page;font:10pt ${FONT};color:#3d2b22}
    section:last-child{break-after:auto}
    .win{position:relative;overflow:hidden;outline:0.3mm dashed #b7ae9c}
    .win img{position:absolute;top:0;display:block}
    p{margin:0;text-align:center}
  </style></head><body>
    ${page(front, 0, 1, "Front, left half. Tape to page 2: the strips overlap.")}
    ${page(front, 1, 2, "Front, right half.")}
    ${page(back, 0, 3, "Back, left half. Tape to page 4: the strips overlap.")}
    ${page(back, 1, 4, "Back, right half.")}
  </body></html>`;
}

const browser = await chromium.launch();
const page = await browser.newPage();
for (const c of cities) {
  if (only.length && !only.includes(c.id)) continue;
  const dir = path.join(root, "maps", c.id);
  const fFile = path.join(dir, "front.svg"), bFile = path.join(dir, "back.svg");
  if (!existsSync(fFile) || !existsSync(bFile)) throw new Error(`${c.id}: needs maps/${c.id}/front.svg and back.svg`);
  const front = uri(fFile), back = uri(bFile);
  const kb = {};
  for (const [size, html] of [["a3", a3(front, back)], ["a4", a4(c.name, front, back)]]) {
    const out = path.join(dir, `${c.id}-${size}.pdf`);
    if (!metaOnly) {
      await page.setContent(html, { waitUntil: "load" });
      await page.evaluate(() => Promise.all(Array.from(document.images).map(i => i.decode())));
      await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
    }
    if (!existsSync(out)) throw new Error(`${c.id}: missing ${out}; run without --meta-only`);
    kb[size] = Math.round(statSync(out).size / 1024);
    console.log(`${c.id} ${size}: ${kb[size]} KB${metaOnly ? " (kept)" : ""}`);
  }
  // card picture: the front at 640 px wide, as a small JPEG, so the map lists don't load twenty big drawings
  const t = await browser.newPage({ viewport: { width: 640, height: 453 } });
  await t.setContent(`<html><body style="margin:0"><img src="${front}" style="width:640px;height:453px;display:block"></body></html>`, { waitUntil: "load" });
  await t.evaluate(() => Promise.all(Array.from(document.images).map(i => i.decode())));
  await t.screenshot({ path: path.join(dir, "thumb.jpg"), type: "jpeg", quality: 78 });
  await t.close();
  // link-preview picture, 1200 x 630: the city's name on the left, its map on the right
  const sh = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  const e = v => String(v).replace(/[&<>"]/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[ch]));
  await sh.setContent(`<html><body style="margin:0;width:1200px;height:630px;display:flex;background:#f6eedb;font-family:${FONT};color:#3d2b22">
    <div style="width:430px;box-sizing:border-box;padding:56px 44px;display:flex;flex-direction:column;justify-content:center;gap:18px;border-right:3px solid #9b2d30">
      <div style="letter-spacing:6px;font-size:22px;color:#9b2d30;font-weight:700">LOOKABOUT</div>
      <div style="font-size:${c.name.length > 9 ? 60 : 78}px;line-height:1;color:#9b2d30;font-weight:700">${e(c.name)}</div>
      <div style="font-size:27px;font-style:italic;line-height:1.25">${e(c.tagline || "")}</div>
      <div style="margin-top:14px;font-size:22px;color:#6d5c4d">Free printable map · A3, front and back</div>
    </div>
    <div style="flex:1;overflow:hidden"><img src="${front}" style="height:630px;width:891px;display:block;margin-left:-${Math.round((891 - 770) / 2)}px"></div>
  </body></html>`, { waitUntil: "load" });
  await sh.evaluate(() => Promise.all(Array.from(document.images).map(i => i.decode())));
  await sh.screenshot({ path: path.join(dir, "share.jpg"), type: "jpeg", quality: 80 });
  await sh.close();
  builds[c.id] = { ...(builds[c.id] || {}), front: sha(fFile), back: sha(bFile), a3: kb.a3, a4: kb.a4 };
}
await browser.close();
const ids = Object.keys(builds).sort();
writeFileSync(buildsFile, `/* Written by tools/make-pdfs.mjs: do not edit. Which drawings each city's PDFs were made from
 * (short SHA-1 of front.svg and back.svg) and the PDF sizes in KB, shown on the download buttons. */
window.LOOKABOUT_BUILDS = {
${ids.map(id => `  ${JSON.stringify(id)}: ${JSON.stringify(builds[id])}`).join(",\n")}
};
`);
