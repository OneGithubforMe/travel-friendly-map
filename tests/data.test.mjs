// Checks city data for mistakes that would break or garble a map.
// Run: node tests/data.test.mjs
import { readFileSync, existsSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
for (const f of ["assets/js/cities.js", "assets/js/files.js", "assets/js/maps.js"]) vm.runInNewContext(readFileSync(path.join(root, f), "utf8"), ctx);
const { cities, comingSoon, files } = ctx.window.LOOKABOUT;
const M = ctx.window.LookaboutMaps;

const problems = [];
const fail = (c, msg) => problems.push(`${c ? c.id + ": " : ""}${msg}`);
const W = 1414, H = 1000;
// Boxes drawn on every front side that labels must not cover.
const reserved = c => [
  ["title box", 28, 28, 368, 224],
  ["notes box", 28, 776, 368, 972],
  ["compass", 1300, 20, 1394, 116],
  ...(c.gettingAround ? [["getting-around box", 1100, 762, 1390, 970]] : [])
];
const overlap = (a, b) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

const ids = new Set();
for (const c of cities) {
  if (!/^[a-z0-9-]+$/.test(c.id || "")) fail(c, `id "${c.id}" must be lower-case letters, digits or dashes`);
  if (ids.has(c.id)) fail(c, "duplicate id");
  ids.add(c.id);
  for (const k of ["name", "tagline", "color"]) if (!c[k]) fail(c, `missing ${k}`);
  if (!/^#[0-9a-f]{6}$/i.test(c.color || "")) fail(c, `color "${c.color}" must look like #e2557a`);
  if (!c.places || c.places.length < 2) fail(c, "needs at least 2 places");
  if (!c.whyGo || !c.whyGo.length) fail(c, "needs at least one whyGo line");
  if (c.gettingAround && c.gettingAround.length > 4) fail(c, "gettingAround shows at most 4 lines");
  const boxes = [];
  (c.places || []).forEach((p, i) => {
    const tag = `place ${i + 1} "${p.name}"`;
    if (!M.ICONS[p.icon]) fail(c, `${tag}: unknown icon "${p.icon}"`);
    if (!(p.x >= 40 && p.x <= W - 40 && p.y >= 40 && p.y <= H - 40)) fail(c, `${tag}: pin (${p.x},${p.y}) is off the sheet`);
    const w = Math.max(p.name.length * 15.5, p.note.length * 11.6) + 62;
    const x = p.labelSide === "left" ? p.x - 44 - w : p.x + 44;
    const label = [x, p.y - 36, x + w, p.y + 38], pin = [p.x - 36, p.y - 40, p.x + 40, p.y + 36];
    if (label[0] < 0 || label[2] > W) fail(c, `${tag}: label runs off the ${label[0] < 0 ? "left" : "right"} edge (try labelSide "left"/right or shorter text)`);
    for (const [n, ...r] of reserved(c)) {
      if (overlap(label, r)) fail(c, `${tag}: label covers the ${n}`);
      if (overlap(pin, r)) fail(c, `${tag}: pin covers the ${n}`);
    }
    boxes.forEach(([j, b]) => { if (overlap(label, b)) fail(c, `${tag}: label overlaps place ${j + 1}`); });
    boxes.push([i, label], [i, pin]);
  });
  if (c.back) {
    const b = c.back;
    if ((b.eat || []).length > 6) fail(c, "back: at most 6 eat entries fit");
    if ((b.shop || []).length > 4) fail(c, "back: at most 4 shop entries fit");
    [...(b.eat || []), ...(b.shop || []), ...(b.sights || [])].forEach(e => {
      if (!(e.x >= 560 && e.x <= 1400 && e.y >= 40 && e.y <= 880)) fail(c, `back: "${e.name}" (${e.x},${e.y}) is outside the map area`);
    });
  }
  // Rendering must not throw and must escape text.
  try { for (const svg of [M.front(c), M.front(c, { mini: true }), M.front(c, { used: true }), M.back(c)]) if (/<script/i.test(svg)) fail(c, "SVG contains a script tag"); }
  catch (e) { fail(c, `rendering failed: ${e.message}`); }
  // Printable files
  for (const size of ["a3", "a4"]) {
    if (!files || !files[c.id] || !files[c.id][size]) fail(c, `no ${size} entry in assets/js/files.js (run node tools/make-pdfs.mjs)`);
    if (!existsSync(path.join(root, "maps", `${c.id}-${size}.pdf`))) fail(c, `maps/${c.id}-${size}.pdf is missing`);
  }
}
for (const n of comingSoon || []) if (cities.some(c => c.name.toLowerCase() === String(n).toLowerCase())) fail(null, `"${n}" is both live and coming soon`);

// Escaping check with hostile text.
const evil = { ...cities[0], name: '<img src=x onerror=alert(1)>', places: cities[0].places.map(p => ({ ...p, note: "</text><script>x</script>" })) };
if (/<img|<script/i.test(M.front(evil))) fail(null, "map text is not escaped");

if (problems.length) { console.error(`✗ ${problems.length} data problem(s):\n- ` + problems.join("\n- ")); process.exit(1); }
console.log(`✓ data: ${cities.length} cities, ${cities.reduce((n, c) => n + c.places.length, 0)} places, no problems`);
