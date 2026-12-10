// Writes assets/js/pictures.js: the place names laid on each painted picture map.
// The names and spots come from the map generator (tools/mapgen/out/<id>/picture.json, written by
// `node tools/mapgen/mapgen.mjs <id>`), so they match the paper map. Jaipur's map was drawn by hand,
// so its spots are listed here, read from maps/jaipur/front.svg.
// A city is included only when its painting maps/<id>/picture.jpg exists.
// Run from the repository root:  node tools/picture/make-labels.mjs
import { readFileSync, writeFileSync, existsSync, readdirSync } from "node:fs";
import path from "node:path";
import vm from "node:vm";
import { fileURLToPath } from "node:url";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../..");
const pct = (x, y) => ({ x: +((x - 40.33) / 1333.33 * 100).toFixed(2), y: +(y / 10).toFixed(2) });
const hand = {
  jaipur: [["Hawa Mahal", 901, 375], ["City Palace", 812, 300], ["Jantar Mantar", 836, 335], ["Isarlat", 730, 359],
    ["Govind Dev Ji", 817, 222], ["Albert Hall", 693, 783], ["Raj Mandir", 427, 645], ["Nahargarh Fort ↑", 700, 45]]
    .map(([t, x, y]) => ({ t, k: "s", ...pct(x, y) })).concat([{ t: "Pink City", k: "w", rot: -8, ...pct(560, 250) }])
};
// Moves for names that sit on a painted landmark, by city and name: { x, y, rot } in % of the picture.
const moves = {
  udaipur: { "Lake pichola": { x: 22, y: 78, rot: -60 } }
};
// The names already published: kept for a city whose map-generator output isn't on this computer
// (tools/mapgen/out is not in git), so a fresh copy of the repository can still re-run this script.
const current = (() => { const f = path.join(root, "assets/js/pictures.js"), x = { window: {} };
  if (existsSync(f)) vm.runInNewContext(readFileSync(f, "utf8"), x); return x.window.LOOKABOUT_PICTURES || {}; })();
const out = {};
for (const id of readdirSync(path.join(root, "maps")).sort()) {
  const img = path.join(root, "maps", id, "picture.jpg");
  if (!existsSync(img)) continue;
  const gen = path.join(root, "tools/mapgen/out", id, "picture.json");
  const labels = hand[id] || (existsSync(gen) ? JSON.parse(readFileSync(gen, "utf8")) : null);
  if (!labels) {
    if (!current[id]) throw new Error(`${id}: run node tools/mapgen/mapgen.mjs ${id} first`);
    console.log(`${id}: no ${path.relative(root, gen)}, keeping its current names`);
    out[id] = current[id];
    continue;
  }
  out[id] = labels.map(l => ({ ...l, t: l.k === "w" ? l.t.charAt(0) + l.t.slice(1).toLowerCase() : l.t }))
    .map(l => ({ ...l, ...((moves[id] || {})[l.t] || {}) }));
}
writeFileSync(path.join(root, "assets/js/pictures.js"),
  `/* Made by tools/picture/make-labels.mjs. Names laid on each painted picture map (maps/<id>/picture.jpg),\n * x and y in % of the picture. k: "s" a place (with a dot at its real spot), "w" a water or area name. */\n` +
  `window.LOOKABOUT_PICTURES = ${JSON.stringify(out, null, 0).replace(/\],"/g, '],\n"')};\n`);
console.log("pictures:", Object.keys(out).join(", ") || "none");
