/* Lookabout site script. Plain JavaScript, no build step.
 * Reads cities from window.LOOKABOUT (assets/js/cities.js) and settings from window.LOOKABOUT_CONFIG.
 * Each page says what it is with <body data-page="...">: home, maps, city, how, 404.
 * Map art lives at maps/<id>/front.svg and maps/<id>/back.svg, PDFs at maps/<id>/<id>-a3.pdf and -a4.pdf.
 */
(function () {
  "use strict";
  const DATA = window.LOOKABOUT || { cities: [] };
  const CFG = window.LOOKABOUT_CONFIG || {};
  const CITIES = DATA.cities || [];
  const $ = (s, el) => (el || document).querySelector(s);
  const $$ = (s, el) => Array.from((el || document).querySelectorAll(s));
  const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const norm = s => String(s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ").trim();
  /** Counts an event in GoatCounter (as `name`) and in Google Analytics (as `gaEvent` with `params`).
   * Returns true only when it was really sent to at least one of them (analytics on and its script set up). */
  const track = (name, gaEvent, params) => {
    let sent = false;
    try { if (window.goatcounter && window.goatcounter.count) { window.goatcounter.count({ path: name, title: name, event: true }); sent = true; } } catch (e) { /* analytics is optional */ }
    // gtag queues events until Google's script has loaded, so a queued event still counts as sent
    try { if (gaEvent && typeof window.gtag === "function") { window.gtag("event", gaEvent, params || {}); sent = true; } } catch (e) { /* analytics is optional */ }
    return sent;
  };
  const page = document.body.dataset.page;

  const ready = c => c.status === "ready";
  /** "2026-12" → "Dec 2026" */
  const monthName = ym => { const m = /^(\d{4})-(\d{2})$/.exec(ym || ""); return m ? `${"Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ")[+m[2] - 1]} ${m[1]}` : String(ym || ""); };
  const art = (c, side) => `maps/${c.id}/${side}.svg`;
  const pdf = (c, size) => `maps/${c.id}/${c.id}-${size}.pdf`;
  const thumb = c => `maps/${c.id}/thumb.jpg`;
  const BUILDS = window.LOOKABOUT_BUILDS || {};
  /** "3.2 MB" for a city's PDF, when assets/js/builds.js is on the page. */
  const fileSize = (c, key) => { const kb = (BUILDS[c.id] || {})[key]; return kb ? (kb >= 1000 ? `${(kb / 1024).toFixed(1)} MB` : `${kb} KB`) : ""; };
  const pdfSize = fileSize;
  /** Painted picture map (maps/<id>/picture.jpg, no text in it) and its names, from assets/js/pictures.js. */
  const PICTURES = window.LOOKABOUT_PICTURES || {};
  const picVer = c => (BUILDS[c.id] || {}).pic ? `?v=${BUILDS[c.id].pic}` : "";
  const picture = c => `maps/${c.id}/picture.jpg${picVer(c)}`;
  /** The picture with its names written on, made by tools/make-pictures.mjs: a JPG and an A3 poster PDF.
   *  Their version (picDl) changes when the painting, the names or the way names are drawn change. */
  const picFile = (c, ext) => { const b = BUILDS[c.id] || {}, v = b.picDl || b.pic; return `maps/${c.id}/${c.id}-picture${ext === "pdf" ? "-a3.pdf" : ".jpg"}${v ? `?v=${v}` : ""}`; };
  // ready maps have their own page (made by tools/make-pages.mjs) so shared links get a proper preview
  const cityUrl = c => ready(c) ? `maps/${encodeURIComponent(c.id)}/${location.protocol === "file:" ? "index.html" : ""}` : `city.html?c=${encodeURIComponent(c.id)}`; // a file opened from disk has no folder index
  const initials = name => name.replace(/\(.*?\)/g, "").trim().slice(0, 3).toUpperCase();
  /** Ready cities first, then by name. */
  const sorted = list => list.slice().sort((a, b) => (ready(b) - ready(a)) || a.name.localeCompare(b.name));

  /** Find cities for a query: exact name/alias, then names that start with it, then (3+ letters) contains. */
  function search(q, list) {
    list = list || CITIES;
    const n = norm(q);
    if (!n) return list.slice();
    const keys = c => [c.name, c.id, c.country, c.region].concat(c.aliases || []).map(norm);
    const exact = list.filter(c => keys(c).includes(n));
    if (exact.length) return exact;
    const pre = list.filter(c => keys(c).some(k => k.startsWith(n) || k.split(" ").some(w => w.startsWith(n))));
    if (pre.length || n.length < 3) return pre;
    return list.filter(c => keys(c).some(k => k.includes(n)));
  }

  /** Edit distance, for "did you mean" on typos like "varansi". */
  function dist(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  /** Cities whose name or alias is close to q (one or two letters off). */
  function suggest(q) {
    const n = norm(q);
    if (n.length < 4) return [];
    const max = n.length > 6 ? 2 : 1;
    return CITIES.map(c => [c, Math.min.apply(null, [c.name].concat(c.aliases || []).map(k => dist(n, norm(k))))])
      .filter(x => x[1] <= max).sort((a, b) => a[1] - b[1]).map(x => x[0]).slice(0, 3);
  }
  const didYouMean = list => list.length ? `Did you mean ${list.map(h => `<a class="tlink" href="${cityUrl(h)}">${esc(h.name)}</a>`).join(" or ")}?` : "";

  /* ---------- shared ---------- */
  function shared() {
    $$(".top nav a").forEach(a => { if (a.dataset.n === page) a.setAttribute("aria-current", "page"); });
    const contact = $("[data-contact]");
    if (contact) {
      if (CFG.contactEmail) { contact.innerHTML = `Spotted a mistake? <a href="mailto:${esc(CFG.contactEmail)}">${esc(CFG.contactEmail)}</a>`; contact.hidden = false; }
      else contact.remove();
    }
    $$("[data-needs-form]").forEach(el => { if (!CFG.formEndpoint) el.hidden = true; });
    $$("[data-no-form]").forEach(el => { if (CFG.formEndpoint) el.hidden = true; });
    if (CFG.goatcounterCode && /^[a-z0-9-]+$/i.test(CFG.goatcounterCode)) {
      const s = document.createElement("script");
      s.async = true; s.src = "https://gc.zgo.at/count.js";
      s.dataset.goatcounter = `https://${CFG.goatcounterCode}.goatcounter.com/count`;
      document.head.appendChild(s);
    }
    const gaId = String(CFG.gaMeasurementId || "").trim().toUpperCase();
    if (/^G-[A-Z0-9]+$/.test(gaId)) {
      const s = document.createElement("script");
      s.async = true; s.src = `https://www.googletagmanager.com/gtag/js?id=${gaId}`;
      document.head.appendChild(s);
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window.gtag("js", new Date());
      window.gtag("config", gaId);
    }
  }

  async function sendForm(data, msgEl, okText) {
    if (!CFG.formEndpoint) { msgEl.textContent = "This form isn't switched on yet."; return false; }
    msgEl.textContent = "Sending…";
    try {
      const res = await fetch(CFG.formEndpoint, { method: "POST", headers: { "Content-Type": "application/json", Accept: "application/json" }, body: JSON.stringify(data) });
      if (!res.ok) throw new Error(res.status);
      msgEl.textContent = okText;
      return true;
    } catch (e) {
      msgEl.textContent = "That didn't go through. Please try again in a moment.";
      return false;
    }
  }

  /* ---------- pieces ---------- */
  function card(c) {
    const where = [c.region, c.country].filter(Boolean).map(esc).join(" · ");
    if (ready(c)) {
      return `<a class="card" href="${cityUrl(c)}" data-id="${esc(c.id)}">
        <div class="pic crease"><img src="${thumb(c)}" alt="" loading="lazy" decoding="async" width="640" height="453" onerror="this.onerror=null;this.src='${art(c, "front")}'">${c.checked === "draft" ? '<span class="tag warn">Draft</span>' : '<span class="tag">Checked</span>'}</div>
        <div class="b"><span class="where">${where}</span><h3>${esc(c.name)}</h3><p class="it small">${esc(c.tagline || "")}</p></div></a>`;
    }
    return `<a class="card soon" href="${cityUrl(c)}" data-id="${esc(c.id)}">
      <div class="pic blank"><span class="ini" aria-hidden="true">${esc(initials(c.name))}</span><span class="tag soon">Being drawn</span></div>
      <div class="b"><span class="where">${where}</span><h3>${esc(c.name)}</h3><p class="it small">${esc(c.tagline || "")}</p><span class="soonnote">Being drawn</span></div></a>`;
  }

  /** A sheet that flips between front and back. */
  function flipSheet(c, label) {
    return `<div class="flip" role="img" aria-label="${esc(label || c.name + " map")}">
        <div class="face"><img src="${art(c, "front")}" alt="" width="1414" height="1000"></div>
        <div class="face b"><img src="${art(c, "back")}" alt="" width="1414" height="1000"></div>
      </div>
      <div class="cap"><a class="tlink small" href="${cityUrl(c)}">${esc(c.name)} map</a><button type="button" class="flipbtn" aria-pressed="false">Flip to the back ↻</button></div>`;
  }
  function wireFlip(root) {
    const btn = $(".flipbtn", root), f = $(".flip", root);
    if (!btn || !f) return;
    btn.addEventListener("click", () => {
      const back = f.classList.toggle("back");
      btn.setAttribute("aria-pressed", String(back));
      btn.textContent = back ? "Flip to the front ↻" : "Flip to the back ↻";
    });
  }

  /* ---------- home ---------- */
  function home() {
    const feat = CITIES.find(ready);
    const sheet = $("#featured");
    if (sheet) {
      if (feat) { sheet.innerHTML = flipSheet(feat, `The ${feat.name} map, front and back`); wireFlip(sheet); }
      else sheet.remove();
    }
    const cards = $("#homeCards");
    if (cards) {
      // the cities in DATA.featured first (most-visited), then other ready maps, then the ones being drawn
      const feat6 = (DATA.featured || []).map(id => CITIES.find(c => c.id === id && ready(c))).filter(Boolean);
      const rest = sorted(CITIES).filter(c => !feat6.includes(c));
      cards.innerHTML = feat6.concat(rest).slice(0, 6).map(card).join("");
    }
    const all = $("#allMapsLink"), nReady = CITIES.filter(ready).length;
    if (all && nReady > 6) all.textContent = `See all ${nReady} maps →`;

    const dl = $("#cityNames");
    if (dl) dl.innerHTML = sorted(CITIES).map(c => `<option value="${esc(c.name)}">`).join("");
    const form = $("#find"), q = $("#q"), msg = $("#findMsg");
    if (form) form.addEventListener("submit", e => {
      e.preventDefault();
      const v = q.value.trim();
      if (!v) { msg.textContent = "Type a city to find its map."; q.focus(); return; }
      const hits = search(v);
      if (hits.length === 1 || (hits.length && norm(hits[0].name) === norm(v))) { location.href = cityUrl(hits[0]); return; }
      if (hits.length > 1) { location.href = `maps.html?q=${encodeURIComponent(v)}`; return; }
      const close = suggest(v);
      if (close.length) { msg.innerHTML = didYouMean(close); return; }
      track("search-miss", "search_miss", { search_term: v.slice(0, 100) });
      msg.innerHTML = `No map for "${esc(v)}" yet. <a class="tlink" href="how.html#ask">Ask for it</a> and we'll draw the most-asked first.`;
    });
  }

  /* ---------- all maps ---------- */
  function maps() {
    const root = $("#catalogue"), none = $("#noMaps"), count = $("#mapsCount"), q = $("#mq");
    // countries with the most ready maps first, then by name
    const nReadyIn = k => CITIES.filter(c => c.country === k && ready(c)).length;
    const countries = Array.from(new Set(CITIES.map(c => c.country))).sort((a, b) => (nReadyIn(b) - nReadyIn(a)) || a.localeCompare(b));
    const ZONES = DATA.zones || {};
    /** Ready maps of one country, split into its zones when it has many; maps being drawn go last as short rows. */
    function countryBody(k, cs) {
      const rd = cs.filter(ready), soon = cs.filter(c => !ready(c));
      let out = "";
      const zones = ZONES[k] && CITIES.filter(c => c.country === k).length > 8 ? ZONES[k] : null;
      if (zones && rd.length > 3) {
        const left = rd.slice();
        for (const [name, ids] of zones) {
          const z = ids.map(id => left.find(c => c.id === id)).filter(Boolean);
          if (!z.length) continue;
          z.forEach(c => left.splice(left.indexOf(c), 1));
          out += `<div class="zone"><h3>${esc(name)}</h3><div class="cards">${z.map(card).join("")}</div></div>`;
        }
        if (left.length) out += `<div class="zone"><h3>More</h3><div class="cards">${left.map(card).join("")}</div></div>`;
      } else if (rd.length) out += `<div class="cards">${rd.map(card).join("")}</div>`;
      if (soon.length) out += `<div class="zone">${rd.length ? "<h3>Being drawn</h3>" : ""}<div class="cards rows">${soon.map(card).join("")}</div></div>`;
      return out;
    }
    const state = { country: "all", status: "all", q: new URLSearchParams(location.search).get("q") || "" };
    if (q) q.value = state.q;

    const cc = $("#countryChips");
    cc.innerHTML = [`<button type="button" data-c="all" aria-pressed="true">All countries</button>`]
      .concat(countries.map(k => `<button type="button" data-c="${esc(k)}" aria-pressed="false">${esc(k)}</button>`)).join("");
    const nReady = CITIES.filter(ready).length;
    count.textContent = `${nReady} ${nReady === 1 ? "map" : "maps"} ready to print, ${CITIES.length - nReady} being drawn.`;

    function draw() {
      let list = search(state.q);
      if (state.country !== "all") list = list.filter(c => c.country === state.country);
      if (state.status !== "all") list = list.filter(c => (state.status === "ready") === ready(c));
      const groups = countries.map(k => [k, sorted(list.filter(c => c.country === k))]).filter(g => g[1].length);
      // countries with nothing ready yet share one short section, so five "being drawn" rows don't fill five screens
      const withMaps = groups.filter(g => g[1].some(ready)), waiting = groups.filter(g => !g[1].some(ready));
      const one = cs => `${cs.length} ${cs.length === 1 ? "city" : "cities"}`;
      let html = withMaps.map(([k, cs]) => `<section class="country"><h2>${esc(k)} <small>${one(cs)}</small></h2>${countryBody(k, cs)}</section>`).join("");
      if (waiting.length === 1 && !withMaps.length) html += `<section class="country"><h2>${esc(waiting[0][0])} <small>${one(waiting[0][1])}</small></h2>${countryBody(waiting[0][0], waiting[0][1])}</section>`;
      else if (waiting.length) {
        const cs = waiting.flatMap(g => g[1]);
        html += `<section class="country"><h2>${withMaps.length ? "More countries" : "Coming soon"} <small>being drawn: ${esc(waiting.map(g => g[0]).join(", "))}</small></h2><div class="cards rows">${cs.map(card).join("")}</div></section>`;
      }
      root.innerHTML = html;
      none.hidden = list.length > 0;
      const dym = $("#didYouMean");
      if (dym) dym.innerHTML = list.length ? "" : didYouMean(suggest(state.q));
    }
    cc.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      state.country = b.dataset.c;
      $$("button", cc).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    });
    const sc = $("#statusChips");
    sc.addEventListener("click", e => {
      const b = e.target.closest("button"); if (!b) return;
      state.status = b.dataset.s;
      $$("button", sc).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      draw();
    });
    if (q) q.addEventListener("input", () => { state.q = q.value; draw(); });
    draw();
  }

  /* ---------- city ---------- */
  function city() {
    const root = $("#cityRoot");
    const id = (document.body.dataset.city || new URLSearchParams(location.search).get("c") || "").trim().toLowerCase();
    const c = CITIES.find(x => x.id === id);
    if (!c) {
      document.title = "Map not found · Lookabout";
      const q = id.replace(/-/g, " ");
      const hits = q ? (search(q).length ? search(q) : suggest(q)).slice(0, 3) : [];
      root.innerHTML = `<section class="band"><div class="wrap"><p class="caps">Map not found</p><h1>We don't have that map yet.</h1>
        <p class="lead" style="margin:14px 0 22px">${hits.length ? didYouMean(hits) : "Have a look at the maps we have, or ask for a city."}</p>
        <div class="row"><a class="btn" href="maps.html">See all maps</a><a class="btn ghost" href="how.html#ask">Ask for a city</a></div></div></section>`;
      return;
    }
    document.title = `${c.name} map · Lookabout`;
    const where = [c.region, c.country].filter(Boolean).map(esc).join(" · ");

    if (!ready(c)) {
      root.innerHTML = `<section class="band"><div class="wrap grid2" style="align-items:center">
        <div><p class="caps">${where}</p><h1>${esc(c.name)}</h1><p class="it" style="font-size:20px;margin:10px 0 18px">${esc(c.tagline || "")}</p>
          <p class="notice">This map is being drawn. We draw the most-asked cities first, so asking moves it up the list.</p>
          <div class="row" style="margin-top:20px"><a class="btn" href="how.html#ask">Ask for ${esc(c.name)}</a><a class="btn ghost" href="maps.html">See maps ready now</a></div></div>
        <div class="cards soonart" style="grid-template-columns:1fr"><div class="card soon"><div class="pic blank"><span class="ini" aria-hidden="true">${esc(initials(c.name))}</span><span class="tag soon">Being drawn</span></div></div></div>
      </div></section>`;
      return;
    }

    const eat = c.eat || [], shop = c.shop || [];
    const pic = PICTURES[c.id] && window.LookaboutPicture ? PICTURES[c.id] : null;
    const when = w => ({ d: "day", n: "night", dn: "day & night" }[w] || "");
    const checked = c.checked === "draft"
      ? `<span class="tag warn" title="Places, prices and times not yet checked">Draft: check prices locally</span>`
      : /^online \d{4}-\d{2}$/.test(c.checked || "")
        ? `<span class="tag" title="Every place was found online and sits on its real map position. Prices and opening times can change.">Checked online, ${esc(monthName(c.checked.slice(7)))}</span>`
        : (c.checked ? `<span class="tag">Checked ${esc(monthName(c.checked))}</span>` : "");
    root.innerHTML = `
<section class="band" style="padding-bottom:20px"><div class="wrap">
  <p class="small"><a class="tlink" href="maps.html">All maps</a> · ${where}</p>
  <div class="cityhead"><div><h1>${esc(c.name)}</h1><p class="it" style="font-size:20px;margin-top:6px">${esc(c.tagline || "")}</p></div>
    <div class="row">${c.sheet ? `<span class="tag">${esc(c.sheet)}</span>` : ""}${c.areas ? `<span class="tag">${esc(c.areas)} neighbourhoods</span>` : ""}${eat.length ? `<span class="tag">${eat.length} places to eat</span>` : ""}${checked}${pic ? `<a class="tag new" href="#picture" id="picTag">New: picture map ↓</a>` : ""}</div></div>
  ${c.why ? `<p style="margin-top:16px;max-width:70ch;font-size:19px">${esc(c.why)}</p>` : ""}
</div></section>
<section class="band" style="padding-top:0"><div class="wrap citygrid">
  <div>
    <div class="tools">
      <div class="tabs" role="group" aria-label="Map side"><button type="button" aria-pressed="true" data-side="front">Front</button><button type="button" aria-pressed="false" data-side="back">Back</button></div>
      <div class="zoom"><button type="button" class="zb" data-z="-1" aria-label="Zoom out">−</button><button type="button" class="zb" data-z="1" aria-label="Zoom in">+</button><button type="button" class="zb txt" data-z="0">Reset</button></div>
    </div>
    <div class="viewer" id="viewer" tabindex="0" aria-label="${esc(c.name)} map. Use plus and minus to zoom, drag or arrow keys to move."><div class="stage"><img id="sideImg" src="${art(c, "front")}" alt="Front of the ${esc(c.name)} map" width="1414" height="1000"></div></div>
    <p class="small it zhint">Zoom with + and −, pinch, or Ctrl + scroll. Drag to move.</p>
    <p class="small" id="sideText" style="margin-top:6px">${esc((c.sides || {}).front || "")}</p>
  </div>
  <aside class="side">
    <div class="box red"><h3>Free to print</h3><p class="small" style="margin:6px 0 14px">One sheet, both sides. Print it, fold it, keep it.</p>
      <div class="dl"><a class="btn" href="${pdf(c, "a3")}" download data-dl="a3">Download A3 PDF <small>2 pages${pdfSize(c, "a3") ? " · " + pdfSize(c, "a3") : ""}</small></a><a class="btn ghost" href="${pdf(c, "a4")}" download data-dl="a4">Download A4 PDF <small>4 pages${pdfSize(c, "a4") ? " · " + pdfSize(c, "a4") : ""}</small></a></div>
      <p class="small" style="margin-top:12px"><a class="tlink" href="how.html#print">No printer? Here's how</a></p>
      <button type="button" class="share" id="shareBtn">Send this map to a friend</button><p class="small shareurl" id="shareMsg" aria-live="polite"></p>
    </div>
    <div class="box" style="margin-top:20px"><h3>Fold it to pocket size</h3><ol class="steps"><li>Fold in half, front outside.</li><li>Fold in half again.</li><li>Concertina into thirds, title on top.</li></ol></div>
  </aside>
</div></section>
${pic ? `<hr class="rule">
<section class="band picsec" id="picture" aria-labelledby="picH"><div class="wrap">
  <div class="head"><div><p class="caps">Same city, painted</p><h2 id="picH">The picture map</h2></div><p class="small it" style="max-width:48ch">A hand-painted map of the whole area: where things are and what's worth seeing. Every name on it is written by us at its real spot.</p></div>
  <div class="citygrid">
    <figure class="poster">
      <div class="pic" id="picBox"><a href="${esc(picFile(c, "jpg"))}" target="_blank" rel="noopener" data-dl="picture-open" class="picopen"><img src="${esc(picture(c))}" alt="Hand-painted picture map of ${esc(c.name)}, with ${pic.filter(l => l.k !== "w").map(l => esc(l.t)).join(", ")}" width="1600" height="1200" loading="lazy"></a></div>
      <figcaption class="small it">Painted with AI from our real street map, names added by us. <a class="tlink" href="${esc(picFile(c, "jpg"))}" target="_blank" rel="noopener" data-dl="picture-open">Open it full size</a></figcaption>
    </figure>
    <aside class="side">
      <div class="box red"><h3>Free picture map</h3><p class="small" style="margin:6px 0 14px">For your wall, your phone, or to plan the day.</p>
        <div class="dl"><a class="btn" href="${esc(picFile(c, "pdf"))}" download data-dl="picture-a3">Download poster <small>A3 PDF${fileSize(c, "picA3") ? " · " + fileSize(c, "picA3") : ""}</small></a><a class="btn ghost" href="${esc(picFile(c, "jpg"))}" download data-dl="picture-jpg">Download picture <small>JPG${fileSize(c, "picJpg") ? " · " + fileSize(c, "picJpg") : ""}</small></a></div>
      </div>
      <div class="box vote" style="margin-top:20px"><h3>Which do you like?</h3><p class="small" style="margin:6px 0 12px">Help us choose how to draw the next city.</p>
        <div class="row"><button type="button" class="btn ghost" data-vote="paper" aria-pressed="false">Paper map</button><button type="button" class="btn ghost" data-vote="picture" aria-pressed="false">Picture map</button></div><p class="small it" id="voteMsg" aria-live="polite" style="margin-top:10px"></p></div>
    </aside>
  </div>
</div></section>` : ""}
<hr class="rule">
${eat.length ? `<section class="band"><div class="wrap">
  <div class="head"><div><p class="caps">On the back</p><h2>Where to eat</h2></div><p class="small it">${esc(c.priceKey || "")}${eat.some(e => typeof e.veg === "boolean") ? ` · <span class="veg"></span> veg · <span class="veg n"></span> non-veg` : ""}</p></div>
  <ol class="eat">${eat.map(e => `<li><span class="num o">${esc(e.n)}</span><div><b>${esc(e.name)}</b><span class="it small">${esc(e.note || "")}</span></div><span class="meta"><span>${esc(e.price || "")}</span> <span>${when(e.when)}</span> ${typeof e.veg === "boolean" ? `<span class="veg${e.veg ? "" : " n"}" role="img" aria-label="${e.veg ? "veg" : "non-veg"}" title="${e.veg ? "veg" : "non-veg"}"></span>` : ""}</span></li>`).join("")}</ol>
</div></section>` : ""}
<section class="band alt"><div class="wrap grid3">
  ${shop.length ? `<div class="box"><h3>Shopping streets</h3><ul class="legend" style="margin-top:14px">${shop.map(s => `<li><span class="num p">${esc(s.l)}</span><div><b>${esc(s.name)}</b><small>${esc(s.note || "")}</small></div></li>`).join("")}</ul></div>` : ""}
  ${(c.getting || []).length ? `<div class="box"><h3>Getting around</h3><table class="ga" style="margin-top:10px"><thead><tr><th>To</th><th>How</th><th>Time</th></tr></thead><tbody>${c.getting.map(r => `<tr><td><b>${esc(r[0])}</b></td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join("")}</tbody></table></div>` : ""}
  <div class="box">${(c.tips || []).length ? `<h3>Tips</h3><ul class="legend" style="margin-top:14px">${c.tips.map(t => `<li><span class="num dot"></span><div>${esc(t)}</div></li>`).join("")}</ul>` : ""}
    ${c.help ? `<h3 style="margin-top:22px">Help</h3><p style="margin-top:6px">${esc(c.help)}</p>` : ""}</div>
</div></section>`;

    // front/back tabs
    const img = $("#sideImg"), sideText = $("#sideText");
    $$(".tabs button", root).forEach(b => b.addEventListener("click", () => {
      const side = b.dataset.side;
      $$(".tabs button", root).forEach(x => x.setAttribute("aria-pressed", String(x === b)));
      img.src = art(c, side);
      img.alt = `${side === "front" ? "Front" : "Back"} of the ${c.name} map`;
      sideText.textContent = (c.sides || {})[side] || "";
      setZoom(1, 0, 0);
    }));

    // zoom and drag
    const viewer = $("#viewer"), stage = $(".stage", viewer);
    let z = 1, x = 0, y = 0;
    function clamp() {
      const w = viewer.clientWidth, h = viewer.clientHeight;
      x = Math.min(0, Math.max(w - w * z, x));
      y = Math.min(0, Math.max(h - h * z, y));
    }
    function setZoom(nz, cx, cy) {
      nz = Math.max(1, Math.min(5, nz));
      if (cx == null) { cx = viewer.clientWidth / 2; cy = viewer.clientHeight / 2; }
      x = cx - (cx - x) * (nz / z); y = cy - (cy - y) * (nz / z); z = nz;
      clamp();
      stage.style.transform = `translate(${x}px,${y}px) scale(${z})`;
      viewer.classList.toggle("zoomed", z > 1);
    }
    $$(".zoom .zb", root).forEach(b => b.addEventListener("click", () => {
      const d = +b.dataset.z;
      if (d === 0) { z = 1; x = 0; y = 0; setZoom(1); } else setZoom(z * (d > 0 ? 1.6 : 1 / 1.6));
    }));
    viewer.addEventListener("wheel", e => {
      if (!e.ctrlKey && !e.metaKey) return; // plain scrolling scrolls the page; Ctrl + scroll (and trackpad pinch) zooms
      e.preventDefault();
      const r = viewer.getBoundingClientRect();
      setZoom(z * (e.deltaY < 0 ? 1.25 : 0.8), e.clientX - r.left, e.clientY - r.top);
    }, { passive: false });
    viewer.addEventListener("dblclick", e => { const r = viewer.getBoundingClientRect(); setZoom(z > 2.5 ? 1 : z * 2, e.clientX - r.left, e.clientY - r.top); });
    const pts = new Map(); let pinch = null;
    viewer.addEventListener("pointerdown", e => {
      pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      try { viewer.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
      if (pts.size === 2) { const [a, b] = Array.from(pts.values()); pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), z }; }
    });
    viewer.addEventListener("pointermove", e => {
      const p = pts.get(e.pointerId); if (!p) return;
      if (e.pointerType === "mouse" && !e.buttons) { pts.delete(e.pointerId); return; }
      if (pts.size === 2 && pinch) {
        pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const [a, b] = Array.from(pts.values()), r = viewer.getBoundingClientRect();
        setZoom(pinch.z * Math.hypot(a.x - b.x, a.y - b.y) / pinch.d, (a.x + b.x) / 2 - r.left, (a.y + b.y) / 2 - r.top);
        return;
      }
      if (z === 1) return;
      x += e.clientX - p.x; y += e.clientY - p.y; pts.set(e.pointerId, { x: e.clientX, y: e.clientY });
      setZoom(z, 0, 0);
    });
    const up = e => { pts.delete(e.pointerId); if (pts.size < 2) pinch = null; };
    viewer.addEventListener("pointerup", up); viewer.addEventListener("pointercancel", up);
    viewer.addEventListener("keydown", e => {
      const k = e.key, step = 60;
      if (k === "+" || k === "=") setZoom(z * 1.6);
      else if (k === "-") setZoom(z / 1.6);
      else if (k === "0") { z = 1; x = 0; y = 0; setZoom(1); }
      else if (z > 1 && k.startsWith("Arrow")) { x += k === "ArrowLeft" ? step : k === "ArrowRight" ? -step : 0; y += k === "ArrowUp" ? step : k === "ArrowDown" ? -step : 0; setZoom(z, 0, 0); }
      else return;
      e.preventDefault();
    });
    window.addEventListener("resize", () => setZoom(z, 0, 0));

    // downloads and share
    $$("[data-dl]", root).forEach(a => a.addEventListener("click", () => track(`download-${c.id}-${a.dataset.dl}`, a.dataset.dl === "picture-open" ? "picture_open" : "map_download", { city: c.id, file: a.dataset.dl })));
    if (pic) {
      window.LookaboutPicture.watch($("#picBox"), { labels: pic });
      // the city's own page has <base href> at the site root, so a plain #picture link would leave the page
      $("#picTag").addEventListener("click", e => { e.preventDefault(); $("#picture").scrollIntoView({ behavior: "smooth" }); });
      // one vote per city for each browser: clicking again, or changing your mind, is not counted twice
      const voteKey = `lookabout-vote-${c.id}`;
      const store = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v); } catch (e) { return null; } };
      const showVote = v => { $$("[data-vote]", root).forEach(x => x.setAttribute("aria-pressed", String(x.dataset.vote === v))); if (v) $("#voteMsg").textContent = "Thanks! Noted."; };
      showVote(store(voteKey));
      $$("[data-vote]", root).forEach(b => b.addEventListener("click", () => {
        // remembered only once it was really counted: with analytics off, or before its script has
        // loaded, the vote is shown but not saved, so a later visit can still count it
        if (store(voteKey) || track(`vote-${c.id}-${b.dataset.vote}`, "style_vote", { city: c.id, choice: b.dataset.vote })) store(voteKey, b.dataset.vote);
        showVote(b.dataset.vote);
      }));
    }
    const shareBtn = $("#shareBtn"), shareMsg = $("#shareMsg");
    shareBtn.addEventListener("click", async () => {
      const url = new URL(cityUrl(c), document.baseURI).href;
      const text = `Free printable ${c.name} map from Lookabout`;
      try {
        if (navigator.share) { await navigator.share({ title: document.title, text, url }); return; }
        await navigator.clipboard.writeText(url);
        shareMsg.textContent = "Link copied. Paste it to your travel buddy.";
      } catch (e) {
        if (e && e.name === "AbortError") return;
        shareMsg.innerHTML = `Copy this link: <input type="text" readonly value="${esc(url)}" aria-label="Map link">`;
        const inp = $("input", shareMsg); inp.focus(); inp.select();
      }
    });
  }

  /* ---------- how it works ---------- */
  function how() {
    const form = $("#askForm");
    if (!form) return;
    form.addEventListener("submit", async e => {
      e.preventDefault();
      const msg = $(".msg", form);
      const data = { type: "ask-city", city: form.city.value.trim(), email: form.email.value.trim() };
      if (!data.city) { msg.textContent = "Which city?"; return; }
      if (form.website && form.website.value) { msg.textContent = `Thanks! ${data.city} is on the list.`; return; } // bots fill the hidden field
      if (await sendForm(data, msg, `Thanks! ${data.city} is on the list.`)) { form.reset(); track("ask-city", "ask_city", { city: data.city.slice(0, 100) }); }
    });
  }

  shared();
  // numbered pins on an annotated map light up their legend line, and back
  document.querySelectorAll('[data-anno]').forEach(function (fig) {
    function on(id) { fig.querySelectorAll('[data-p]').forEach(function (el) { el.classList.toggle('on', el.dataset.p === id); }); }
    fig.querySelectorAll('[data-p]').forEach(function (el) {
      el.addEventListener('mouseenter', function () { on(el.dataset.p); });
      el.addEventListener('focus', function () { on(el.dataset.p); });
      el.addEventListener('click', function () { on(el.dataset.p); });
    });
    fig.addEventListener('mouseleave', function () { on(''); });
  });
  ({ home, maps, city, how }[page] || function () {})();
  window.LookaboutSite = { search, suggest, norm };
})();
