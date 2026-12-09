// Writes one real page per ready city at maps/<id>/index.html, so a shared link like
// https://example.org/maps/jaipur/ shows that city's name, line and map picture in WhatsApp,
// Instagram, Telegram and so on (their link previews don't run JavaScript, so city.html?c=jaipur
// can only show the general site card).
// The page is city.html with the city's own title and preview tags; site.js fills it in as usual.
// Preview pictures need the site's full address: set siteUrl in assets/js/config.js, or SITE_URL
// when building (the GitHub workflow passes the repository variable SITE_URL).
// Run from the repository root:  npm run pages   (after npm run pdfs, which makes maps/<id>/share.jpg)
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { fileURLToPath } from "node:url";
import path from "node:path";
import vm from "node:vm";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const ctx = { window: {} };
for (const f of ["assets/js/config.js", "assets/js/cities.js"]) vm.runInNewContext(readFileSync(path.join(root, f), "utf8"), ctx);
const cities = ctx.window.LOOKABOUT.cities.filter(c => c.status === "ready");
let site = (process.env.SITE_URL || (ctx.window.LOOKABOUT_CONFIG || {}).siteUrl || "").trim();
if (site && !site.endsWith("/")) site += "/";
const esc = s => String(s).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const template = readFileSync(path.join(root, "city.html"), "utf8");

const set = (html, re, value, what) => { if (!re.test(html)) throw new Error(`city.html has no ${what}`); return html.replace(re, value); };
let n = 0;
for (const c of cities) {
  const title = `${c.name} map · Lookabout`;
  const desc = `Free printable ${c.name} map: ${c.tagline}. ${c.why || ""}`.trim();
  const rel = `maps/${c.id}/`;
  let html = template;
  // every relative link in the page now starts at the site root, two folders up
  html = set(html, /<meta charset="utf-8">/, `<meta charset="utf-8">\n<base href="../../">`, "charset tag");
  html = set(html, /<title>[^<]*<\/title>/, `<title>${esc(title)}</title>`, "title");
  html = set(html, /<meta name="description" content="[^"]*">/, `<meta name="description" content="${esc(desc)}">`, "description");
  html = set(html, /<meta property="og:title" content="[^"]*">/, `<meta property="og:title" content="${esc(title)}">`, "og:title");
  html = set(html, /<meta property="og:description" content="[^"]*">/, `<meta property="og:description" content="${esc(desc)}">`, "og:description");
  const extra = [
    site && `<meta property="og:url" content="${esc(site + rel)}">`,
    site && `<link rel="canonical" href="${esc(site + rel)}">`,
    existsSync(path.join(root, rel, "share.jpg")) && `<meta property="og:image" content="${esc((site || "") + rel + "share.jpg")}">`,
    `<meta property="og:image:width" content="1200">`, `<meta property="og:image:height" content="630">`,
    `<meta property="og:image:alt" content="${esc(`The ${c.name} map by Lookabout`)}">`,
    `<meta name="twitter:card" content="summary_large_image">`
  ].filter(Boolean).join("\n");
  html = set(html, /<meta property="og:type" content="website">/, `<meta property="og:type" content="website">\n${extra}`, "og:type");
  html = set(html, /<body data-page="city">/, `<body data-page="city" data-city="${esc(c.id)}">`, "body tag");
  // without JavaScript, still give the name and the downloads
  html = set(html, /<noscript>[\s\S]*?<\/noscript>/, `<noscript><section class="band"><div class="wrap"><h1>${esc(c.name)}</h1><p class="it" style="font-size:20px;margin:8px 0 18px">${esc(c.tagline)}</p>
<div class="row"><a class="btn" href="${rel}${c.id}-a3.pdf">Download A3 PDF</a><a class="btn ghost" href="${rel}${c.id}-a4.pdf">Download A4 PDF</a></div>
<p style="margin-top:18px"><img src="${rel}front.svg" alt="Front of the ${esc(c.name)} map" width="1414" height="1000" style="width:100%;height:auto"></p></div></section></noscript>`, "noscript");
  // with <base>, "#main" would point at the home page
  html = set(html, /<a class="skip" href="#main">/, `<a class="skip" href="${rel}#main">`, "skip link");
  writeFileSync(path.join(root, rel, "index.html"), html);
  n++;
}
console.log(`${n} city pages written${site ? ` for ${site}` : " (no siteUrl: link previews will show text but no picture)"}`);
