// Builds the printable PDFs for every city with status "ready":
//   maps/<id>/<id>-a3.pdf  2 pages, A3 landscape: front, back
//   maps/<id>/<id>-a4.pdf  4 pages, A4 portrait: front left, front right, back left, back right
//                          (the halves overlap a little so the taped seam loses nothing)
// The drawings come from maps/<id>/front.svg and maps/<id>/back.svg.
// Run from the repository root:  npm run pdfs   (or: node tools/make-pdfs.mjs jaipur)
import { chromium } from "playwright";
import { readFileSync, existsSync, statSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
vm.runInNewContext(readFileSync(path.join(root, "assets/js/cities.js"), "utf8"), ctx);
const cities = ctx.window.LOOKABOUT.cities.filter(c => c.status === "ready");
const only = process.argv.slice(2);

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
  for (const [size, html] of [["a3", a3(front, back)], ["a4", a4(c.name, front, back)]]) {
    await page.setContent(html, { waitUntil: "load" });
    await page.evaluate(() => Promise.all(Array.from(document.images).map(i => i.decode())));
    const out = path.join(dir, `${c.id}-${size}.pdf`);
    await page.pdf({ path: out, preferCSSPageSize: true, printBackground: true });
    console.log(`${c.id} ${size}: ${(statSync(out).size / 1024).toFixed(0)} KB`);
  }
}
await browser.close();
