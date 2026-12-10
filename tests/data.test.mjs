// Checks the city list for mistakes that would break a page or a map.
// Run: node tests/data.test.mjs
import { readFileSync, existsSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";
import { createHash } from "node:crypto";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
vm.runInNewContext(readFileSync(path.join(root, "assets/js/cities.js"), "utf8"), ctx);
const { cities } = ctx.window.LOOKABOUT;
const bctx = { window: {} };
const buildsFile = path.join(root, "assets/js/builds.js");
if (existsSync(buildsFile)) vm.runInNewContext(readFileSync(buildsFile, "utf8"), bctx);
const builds = bctx.window.LOOKABOUT_BUILDS || {};
const sha = file => createHash("sha1").update(readFileSync(file)).digest("hex").slice(0, 12);

const problems = [];
const fail = (c, msg) => problems.push(`${c && c.id ? c.id + ": " : ""}${msg}`);
// English only: Latin letters, digits, punctuation and a few symbols (₹ € £ $ ฿ · – — …). No other scripts.
const NON_LATIN = /[Ͱ-ᶿ⺀-￯]/;
const walk = (v, f) => typeof v === "string" ? f(v) : v && typeof v === "object" ? Object.values(v).forEach(x => walk(x, f)) : null;

if (!Array.isArray(cities) || !cities.length) fail(null, "no cities in assets/js/cities.js");
const ids = new Set(), names = new Set();
for (const c of cities) {
  if (!/^[a-z0-9-]+$/.test(c.id || "")) fail(c, `id "${c.id}" must be lower-case letters, digits or dashes`);
  if (ids.has(c.id)) fail(c, "duplicate id");
  ids.add(c.id);
  if (names.has(c.name)) fail(c, "duplicate name");
  names.add(c.name);
  for (const k of ["name", "country", "tagline"]) if (!c[k] || typeof c[k] !== "string") fail(c, `missing ${k}`);
  if (!["ready", "soon"].includes(c.status)) fail(c, `status must be "ready" or "soon", not "${c.status}"`);
  if (c.aliases && !Array.isArray(c.aliases)) fail(c, "aliases must be a list");
  walk(c, s => { if (NON_LATIN.test(s)) fail(c, `non-English script in "${s.slice(0, 40)}" (site rule: English only)`); });

  if (c.status !== "ready") continue;
  for (const k of ["why", "sheet", "checked"]) if (!c[k]) fail(c, `ready city needs ${k}`);
  if (!c.sides || !c.sides.front || !c.sides.back) fail(c, "ready city needs sides.front and sides.back");
  if (c.checked && c.checked !== "draft" && !/^(online )?\d{4}-\d{2}$/.test(c.checked)) fail(c, `checked must be "draft", "online 2026-12" (found online) or a month like 2027-01 (checked on the ground)`);
  for (const side of ["front", "back"]) {
    const f = path.join(root, "maps", c.id, `${side}.svg`);
    if (!existsSync(f)) { fail(c, `missing maps/${c.id}/${side}.svg`); continue; }
    const svg = readFileSync(f, "utf8");
    if (!/viewBox="0 0 1414 1000"/.test(svg)) fail(c, `${side}.svg must have viewBox "0 0 1414 1000" (A3 landscape)`);
    if (side === "front" && !/OpenStreetMap/.test(svg)) fail(c, "front.svg must credit OpenStreetMap contributors");
    const text = svg.replace(/<[^>]+>/g, " ");
    if (NON_LATIN.test(text)) fail(c, `${side}.svg has non-English text (site rule: English only)`);
  }
  for (const size of ["a3", "a4"]) {
    const f = path.join(root, "maps", c.id, `${c.id}-${size}.pdf`);
    if (!existsSync(f)) fail(c, `missing maps/${c.id}/${c.id}-${size}.pdf (run npm run build)`);
    else {
      if (statSync(f).size < 20000) fail(c, `${c.id}-${size}.pdf looks empty`);
      // file times change on every git checkout, so compare the drawings' content with what the PDFs were made from
      const b = builds[c.id];
      if (!b) fail(c, `not in assets/js/builds.js (run npm run build)`);
      else {
        for (const side of ["front", "back"]) {
          const svg = path.join(root, "maps", c.id, `${side}.svg`);
          if (existsSync(svg) && sha(svg) !== b[side]) fail(c, `${c.id}-${size}.pdf was made from an older ${side}.svg (run npm run build)`);
        }
        if (Math.abs(statSync(f).size / 1024 - b[size]) > 2) fail(c, `builds.js says ${size} is ${b[size]} KB but the PDF is ${Math.round(statSync(f).size / 1024)} KB (run npm run build)`);
      }
    }
  }
  if (!existsSync(path.join(root, "maps", c.id, "thumb.jpg"))) fail(c, `missing maps/${c.id}/thumb.jpg (run npm run build)`);
  (c.eat || []).forEach((e, i) => {
    if (e.n !== i + 1) fail(c, `eat numbers must run 1, 2, 3…: item ${i + 1} is ${e.n}`);
    if (!e.name) fail(c, `eat ${i + 1} has no name`);
    if (!/^(.)\1{0,2}$/u.test(e.price || "")) fail(c, `eat ${e.n} price "${e.price}" should be one to three currency signs`);
    if (!["d", "n", "dn"].includes(e.when)) fail(c, `eat ${e.n} when must be d, n or dn`);
    if (e.veg !== undefined && typeof e.veg !== "boolean") fail(c, `eat ${e.n} veg must be true, false or left out (unsure)`);
  });
  (c.shop || []).forEach((s, i) => { if (s.l !== String.fromCharCode(65 + i)) fail(c, `shop letters must run A, B, C…: item ${i + 1} is ${s.l}`); if (!s.name) fail(c, `shop ${s.l} has no name`); });
  (c.getting || []).forEach((r, i) => { if (!Array.isArray(r) || r.length !== 3 || r.some(x => !x)) fail(c, `getting row ${i + 1} must be [to, how, time]`); });
}
if (!cities.some(c => c.status === "ready")) fail(null, "at least one city must be ready");
for (const [country, zones] of Object.entries(ctx.window.LOOKABOUT.zones || {})) {
  const inZones = zones.flatMap(z => z[1]);
  inZones.forEach(id => { if (!cities.some(c => c.id === id && c.country === country)) fail(null, `zone list for ${country} names "${id}", which is not a city there`); });
  cities.filter(c => c.country === country && !inZones.includes(c.id)).forEach(c => fail(c, `add it to a zone for ${country} in cities.js (zones)`));
}
(ctx.window.LOOKABOUT.featured || []).forEach(id => { if (!cities.some(c => c.id === id && c.status === "ready")) fail(null, `featured "${id}" is not a ready city`); });

// width and height of a JPEG, from its first start-of-frame marker
function jpegSize(buf) {
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < buf.length;) {
    if (buf[i] !== 0xff) { i++; continue; }
    const m = buf[i + 1], len = buf.readUInt16BE(i + 2);
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { h: buf.readUInt16BE(i + 5), w: buf.readUInt16BE(i + 7) };
    i += 2 + len;
  }
  return null;
}
// picture maps: each listed city has its painting, and every name sits inside the picture
const pctx = { window: {} };
const picFile = path.join(root, "assets/js/pictures.js");
if (existsSync(picFile)) vm.runInNewContext(readFileSync(picFile, "utf8"), pctx);
for (const [id, labels] of Object.entries(pctx.window.LOOKABOUT_PICTURES || {})) {
  const c = cities.find(x => x.id === id);
  if (!c || c.status !== "ready") fail({ id }, "has a picture map but is not a ready city");
  const jpg = path.join(root, "maps", id, "picture.jpg");
  if (!existsSync(jpg)) fail({ id }, "pictures.js lists it but maps/" + id + "/picture.jpg is missing");
  else {
    // names are placed in % of a 4:3 picture shown with object-fit: cover, so any other shape would move them all
    const d = jpegSize(readFileSync(jpg));
    if (!d) fail({ id }, "picture.jpg is not a JPEG");
    else if (Math.abs(d.w / d.h - 4 / 3) > 0.01 || d.w < 1200) fail({ id }, `picture.jpg is ${d.w} x ${d.h}: it must be 4:3 and at least 1200 wide (about 1600 x 1200)`);
  }
  if (!Array.isArray(labels) || !labels.length) fail({ id }, "picture map has no names");
  (labels || []).forEach(l => {
    if (!l.t || !(l.x >= 0 && l.x <= 100 && l.y >= 0 && l.y <= 100)) fail({ id }, `picture name ${JSON.stringify(l)} must have text and x, y between 0 and 100`);
    if (NON_LATIN.test(l.t || "")) fail({ id }, `non-English script in picture name "${l.t}"`);
  });
}

if (problems.length) { console.log(`Data check: ${problems.length} problem(s)`); problems.forEach(p => console.log("  ✗ " + p)); process.exit(1); }
console.log(`Data check: ${cities.length} cities OK (${cities.filter(c => c.status === "ready").length} ready)`);
