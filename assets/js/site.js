/* Lookabout website behaviour. Each page sets <body data-page="home|city|about|404">. */
(function () {
  "use strict";
  const D = window.LOOKABOUT || {}, M = window.LookaboutMaps, CFG = window.LOOKABOUT_CONFIG || {};
  const esc = M.esc;
  const cities = (D.cities || []).filter(c => c && c.id && c.name);
  const soon = D.comingSoon || [];
  const files = D.files || {};
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => Array.from(el.querySelectorAll(s));
  const page = document.body.dataset.page;
  const reduceMotion = window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;

  const safeColor = c => /^#[0-9a-f]{3,8}$/i.test(c || "") ? c : "#e2557a";
  const norm = s => String(s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
  const cityUrl = c => `city.html?c=${encodeURIComponent(c.id)}`;
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* storage blocked: ticks just won't persist */ } }
  };
  const track = name => { try { if (window.goatcounter && window.goatcounter.count) window.goatcounter.count({ path: name, title: name, event: true }); } catch (e) { /* analytics is optional */ } };

  /** Find a city by name, id or alias: exact first, then starts-with, then contains (3+ letters). */
  function findCity(query) {
    const q = norm(query);
    if (!q) return null;
    const keys = c => [c.name, c.shortName, c.id, ...(c.aliases || [])].map(norm).filter(Boolean);
    return cities.find(c => keys(c).includes(q))
      || cities.find(c => keys(c).some(k => k.startsWith(q)))
      || (q.length >= 3 ? cities.find(c => keys(c).some(k => k.includes(q))) : null)
      || null;
  }
  const findSoon = query => { const q = norm(query); return q ? soon.find(n => norm(n).startsWith(q)) || null : null; };

  const tile = c => {
    const ic = c.tileIcon || (c.places && c.places[2] ? c.places[2].icon : "street");
    return `<a class="tile" href="${cityUrl(c)}" style="--c:${safeColor(c.color)}"><div class="art"><svg viewBox="-24 -24 48 48" aria-hidden="true"><g fill="none" stroke="#1f2346" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">${M.icon(ic)}</g></svg></div><div class="b"><h3>${esc(c.name)}</h3><p>${esc(c.tagline)}</p><p class="small"><b>Free</b>${c.back ? " · front &amp; back" : ""}</p></div></a>`;
  };
  const soonTile = n => `<div class="tile off"><div class="art"><svg viewBox="-24 -24 48 48" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="2.6" stroke-dasharray="4 4">${M.ICONS.view}</g></svg></div><div class="b"><h3>${esc(n)}</h3><p>Being drawn now.</p></div></div>`;

  const INK = "#1f2346";
  const FOLD_STEPS = `<div class="steps">
<div class="step"><svg viewBox="0 0 200 130" aria-hidden="true"><rect x="40" y="20" width="120" height="70" rx="8" fill="#fffdf7" stroke="${INK}" stroke-width="3"/><rect x="58" y="80" width="84" height="30" rx="4" fill="#f7c548" stroke="${INK}" stroke-width="3"/><path d="M70 20v-12h60v12" fill="none" stroke="${INK}" stroke-width="3"/></svg><b>1. Print it</b><p>A3, landscape, "fit to page", both sides. No A3 printer? Print the A4 version and tape the halves together.</p></div>
<div class="step"><svg viewBox="0 0 200 130" aria-hidden="true"><rect x="20" y="25" width="160" height="80" fill="#fffdf7" stroke="${INK}" stroke-width="3"/><path d="M100 25v80" stroke="#e2557a" stroke-width="3" stroke-dasharray="6 6"/><path d="M150 15q-40-20-60 0" fill="none" stroke="${INK}" stroke-width="3"/><path d="M90 15l-8-5v10z" fill="${INK}"/></svg><b>2. Fold in half</b><p>Front side out, along the long middle line.</p></div>
<div class="step"><svg viewBox="0 0 200 130" aria-hidden="true"><path d="M40 30l30 10v60l-30-10zM70 40l30-10v60l-30 10zM100 30l30 10v60l-30-10zM130 40l30-10v60l-30 10z" fill="#fffdf7" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/></svg><b>3. Zig-zag</b><p>Concertina along the dotted fold lines, like a fan.</p></div>
<div class="step"><svg viewBox="0 0 200 130" aria-hidden="true"><rect x="70" y="20" width="60" height="90" rx="6" fill="#fffdf7" stroke="${INK}" stroke-width="3"/><path d="M82 44h36M82 58h28" stroke="#e2557a" stroke-width="4" stroke-linecap="round"/><path d="M30 100q10-30 32-30" fill="none" stroke="${INK}" stroke-width="3"/></svg><b>4. Pocket it</b><p>About the size of a passport. Out when you're lost, away when you're not.</p></div></div>`;

  /* ---------- shared: header, footer, forms, analytics ---------- */
  function shared() {
    $$("[data-fold-steps]").forEach(el => el.innerHTML = FOLD_STEPS);
    const fc = $("#footcities");
    if (fc) fc.innerHTML = cities.map(c => `<a href="${cityUrl(c)}">${esc(c.name)}</a>`).join(" · ");
    const contact = $("#contact");
    if (contact) {
      if (CFG.contactEmail) contact.innerHTML = `Spotted a mistake on a map? Tell us: <a href="mailto:${esc(CFG.contactEmail)}">${esc(CFG.contactEmail)}</a>`;
      else contact.remove();
    }
    $$(".top nav a").forEach(a => { if (a.dataset.n === page) a.setAttribute("aria-current", "page"); });
    if (CFG.goatcounterCode && /^[a-z0-9-]+$/i.test(CFG.goatcounterCode)) {
      const s = document.createElement("script");
      s.async = true; s.src = "https://gc.zgo.at/count.js";
      s.dataset.goatcounter = `https://${CFG.goatcounterCode}.goatcounter.com/count`;
      document.head.appendChild(s);
    }
  }

  /** Send a small form to the configured endpoint. Shows the result in msgEl. */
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
  const validEmail = v => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v);

  /* ---------- home ---------- */
  function home() {
    const hero = cities.find(c => c.id === "jaipur") || cities[0];
    const sheet = $("#sheet");
    if (sheet && hero) {
      sheet.innerHTML = M.front(hero, { used: true });
      const rp = $("#rp");
      if (reduceMotion && rp) rp.hidden = true;
      if (rp) rp.onclick = () => { sheet.style.animation = "none"; void sheet.offsetWidth; sheet.style.animation = ""; };
    }
    const tiles = $("#tiles");
    if (tiles) tiles.innerHTML = cities.map(tile).join("") + soon.map(soonTile).join("");
    const dl = $("#cl");
    if (dl) dl.innerHTML = cities.map(c => `<option value="${esc(c.name)}">`).join("");
    const gal = $("#gal");
    const notes = ["Day 3, finally found it!", "Sunrise boat ✓", "Got lost. Loved it."];
    if (gal) gal.innerHTML = cities.slice(0, 3).map((c, i) => `<figure class="polar">${M.front(c, { mini: true })}<figcaption class="hand">${esc(notes[i])}</figcaption></figure>`).join("");
    const sf = $("#sf");
    if (sf) sf.addEventListener("submit", e => {
      e.preventDefault();
      const raw = $("#q").value, msg = $("#sm"), m = findCity(raw), s = findSoon(raw);
      if (m) { location.href = cityUrl(m); return; }
      if (!raw.trim()) msg.textContent = "Type a city name first.";
      else if (s) msg.textContent = `${s} is being drawn right now. Check back soon!`;
      else msg.textContent = `No map for "${raw.trim().slice(0, 40)}" yet. You can ask for it on the About page.`;
    });
  }

  /* ---------- city ---------- */
  function cityPage() {
    const root = $("#city");
    const params = new URLSearchParams(location.search);
    const id = (params.get("c") || location.hash.slice(1) || "").trim().toLowerCase();
    const c = cities.find(x => x.id === id) || (id ? findCity(id) : null);
    if (!c) {
      document.title = "Map not found · Lookabout";
      root.innerHTML = `<section class="band"><div class="wrap notice"><h1>We don't have that map yet.</h1><p style="margin-top:12px;font-size:18px">${id ? `There's no map for "${esc(id.slice(0, 40))}" yet.` : "No city was chosen."} Pick one of these, or ask for a city on the <a href="about.html#ask">About page</a>.</p></div><div class="wrap"><div class="tiles">${cities.map(tile).join("")}</div></div></section>`;
      return;
    }
    if (c.id !== id) history.replaceState(null, "", cityUrl(c));
    const col = safeColor(c.color), short = c.shortName || c.name, f = files[c.id] || {};
    document.title = `${c.name} map · Lookabout`;
    const md = $('meta[name="description"]');
    if (md) md.setAttribute("content", `Free printable map of ${c.name}: ${c.tagline}. Print it, fold it, put your phone away.`);
    const dlBtn = (size, cls, label) => f[size]
      ? `<a class="btn ${cls}" href="maps/${encodeURIComponent(c.id)}-${size}.pdf" download="lookabout-${esc(c.id)}-${size}.pdf" data-dl="${size}">${label}</a>`
      : `<button class="btn ${cls}" disabled>${label} (coming soon)</button>`;
    const kb = n => n ? `${Math.max(0.1, Math.round(n / 104857.6) / 10)} MB` : "";
    const ticks = new Set(store.get(`lookabout-ticks-${c.id}`) || []);
    root.style.setProperty("--c", col);
    root.innerHTML = `<section class="band"><div class="wrap"><a class="crumb" href="index.html#cities">← All maps</a>
<div class="cityhead"><div><h1><span>${esc(c.name)}</span></h1><p>${esc(c.tagline)}</p></div></div>
<div class="citygrid"><div>${c.back ? `<div class="tabs" role="tablist" aria-label="Map side"><button role="tab" id="tab-f" aria-selected="true" aria-controls="zb" data-side="f">Front <span>whole city</span></button><button role="tab" id="tab-b" aria-selected="false" aria-controls="zb" tabindex="-1" data-side="b">Back <span>${esc(c.back.title.toLowerCase())}</span></button></div>` : ""}
<div class="zoomwrap"><div class="zoombox" id="zb" tabindex="0" role="region" aria-label="Map preview. Use + and - to zoom, arrow keys or drag to move."><div class="zoomin" id="zi">${M.front(c)}</div></div><div class="zctl"><button id="zp" aria-label="Zoom in">+</button><button id="zm" aria-label="Zoom out" disabled>−</button></div></div><p class="hand" style="margin-top:12px;color:var(--mute)">Zoom in, then drag around. This is what you'll print.</p></div>
<aside class="side"><h2 style="font-size:24px">Take ${esc(short)} with you</h2>${dlBtn("a3", "big", "Download free map")}<p class="small" style="margin-top:-6px">PDF · A3 landscape${c.back ? ", front and back" : ""}${f.a3 ? ` · ${kb(f.a3.bytes)}` : ""}</p>${dlBtn("a4", "ghost", "A4 version (tape two halves)")}
<div style="display:flex;gap:10px;flex-wrap:wrap"><button class="btn ghost" id="share" style="flex:1">${navigator.share ? "Share" : "Copy link"}</button></div><p class="small" id="sharemsg" aria-live="polite"></p>
<div class="dlnote" id="dln" hidden aria-live="polite"><b id="dlt"></b><p>No printer? Any hostel desk or print shop can do it. Ask for <b>A3, colour, both sides</b>. <a href="index.html#print">More printing help</a></p>
<form id="nf" data-needs-form novalidate><label for="ne" style="font-weight:800;display:block;margin-bottom:6px">Want it printed on proper paper? We'll email you once, when posted maps launch.</label><div class="row"><input id="ne" type="email" autocomplete="email" placeholder="you@example.com"><button class="btn" type="submit">Notify me</button></div><p id="nm" class="hand" aria-live="polite"></p></form></div>
<p class="hand">Free forever. No sign-up, no pop-ups.</p></aside></div>
${c.status === "draft" ? `<p class="beta"><b>Beta map.</b> We're still checking every detail. Prices and opening times change, so double-check on the ground.</p>` : ""}</div></section>
<section class="band"><div class="wrap two"><div><h2>Why go here</h2><ul class="why">${(c.whyGo || []).map(w => `<li><svg viewBox="0 0 30 30" aria-hidden="true"><path d="M15 3l3.5 7.5 8 1-6 5.5 1.7 8L15 21l-7.2 4 1.7-8-6-5.5 8-1z" fill="var(--c)" stroke="currentColor" stroke-width="2" stroke-linejoin="round"/></svg><span>${esc(w)}</span></li>`).join("")}</ul></div>
<div><h2>What's on the map</h2><ul class="places">${(c.places || []).map((p, i) => `<li><label><input type="checkbox" data-tick="${i}"${ticks.has(i) ? " checked" : ""}><span class="num">${i + 1}</span><span><b>${esc(p.name)}</b><span class="hand">${esc(p.note)}</span></span></label></li>`).join("")}</ul><p class="small" style="margin-top:8px">Tick them here to plan. Each place has a tick box on the paper map too.</p></div></div></section>
<section class="band gold"><div class="wrap"><h2>How to print and fold</h2>${FOLD_STEPS}</div></section>
${cities.length > 1 ? `<section class="band"><div class="wrap"><h2>More maps</h2><div class="tiles">${cities.filter(x => x !== c).slice(0, 4).map(tile).join("")}</div></div></section>` : ""}`;

    // Zoom and pan
    const zb = $("#zb"), zi = $("#zi"), zp = $("#zp"), zm = $("#zm");
    const Z_MIN = 1, Z_MAX = 3, Z_STEP = 0.5;
    let z = 1;
    const setZ = n => {
      const nz = Math.round(Math.max(Z_MIN, Math.min(Z_MAX, n)) * 100) / 100;
      const cx = (zb.scrollLeft + zb.clientWidth / 2) / zi.offsetWidth, cy = (zb.scrollTop + zb.clientHeight / 2) / zi.offsetHeight;
      z = nz; zi.style.width = z * 100 + "%";
      zp.disabled = z >= Z_MAX; zm.disabled = z <= Z_MIN;
      requestAnimationFrame(() => { zb.scrollLeft = cx * zi.offsetWidth - zb.clientWidth / 2; zb.scrollTop = cy * zi.offsetHeight - zb.clientHeight / 2; });
    };
    zp.onclick = () => setZ(z + Z_STEP);
    zm.onclick = () => setZ(z - Z_STEP);
    zb.addEventListener("keydown", e => {
      if (e.key === "+" || e.key === "=") { e.preventDefault(); setZ(z + Z_STEP); }
      else if (e.key === "-" || e.key === "_") { e.preventDefault(); setZ(z - Z_STEP); }
      else if (e.key === "0") { e.preventDefault(); setZ(1); }
    });
    let drag = null;
    zb.addEventListener("pointerdown", e => {
      if (e.pointerType !== "mouse" || e.button !== 0) return;
      drag = [e.clientX, e.clientY, zb.scrollLeft, zb.scrollTop];
      zb.classList.add("drag");
      try { zb.setPointerCapture(e.pointerId); } catch (err) { /* old browsers */ }
    });
    zb.addEventListener("pointermove", e => { if (drag) { zb.scrollLeft = drag[2] - (e.clientX - drag[0]); zb.scrollTop = drag[3] - (e.clientY - drag[1]); } });
    const endDrag = () => { drag = null; zb.classList.remove("drag"); };
    zb.addEventListener("pointerup", endDrag);
    zb.addEventListener("pointercancel", endDrag);
    zb.addEventListener("lostpointercapture", endDrag);

    // Front / back tabs (with arrow-key support)
    const tabs = $$("[data-side]");
    const select = t => {
      tabs.forEach(x => { const on = x === t; x.setAttribute("aria-selected", on); x.tabIndex = on ? 0 : -1; });
      zi.innerHTML = t.dataset.side === "b" ? M.back(c) : M.front(c);
      zb.setAttribute("aria-labelledby", t.id);
      setZ(1); zb.scrollLeft = 0; zb.scrollTop = 0;
    };
    tabs.forEach((t, i) => {
      t.onclick = () => select(t);
      t.addEventListener("keydown", e => {
        if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
        const n = tabs[(i + (e.key === "ArrowRight" ? 1 : tabs.length - 1)) % tabs.length];
        n.focus(); select(n);
      });
    });

    // Downloads
    $$("[data-dl]").forEach(a => a.addEventListener("click", () => {
      track(`download-${c.id}-${a.dataset.dl}`);
      $("#dln").hidden = false;
      $("#dlt").textContent = `Your ${c.name} map (${a.dataset.dl.toUpperCase()}) is downloading.`;
    }));

    // Share or copy link
    $("#share").onclick = async () => {
      const msg = $("#sharemsg"), url = location.href;
      if (navigator.share) {
        try { await navigator.share({ title: `${c.name} map · Lookabout`, url }); } catch (e) { /* user closed the share sheet */ }
        return;
      }
      try { await navigator.clipboard.writeText(url); msg.textContent = "Link copied. Send it to your travel buddy."; }
      catch (e) {
        msg.innerHTML = `<label for="urlbox">Copy this link:</label><input class="urlbox" id="urlbox" readonly value="${esc(url)}">`;
        const box = $("#urlbox"); box.focus(); box.select();
      }
    };

    // Notify form
    const nf = $("#nf");
    if (nf) nf.addEventListener("submit", async e => {
      e.preventDefault();
      const v = $("#ne").value.trim(), m = $("#nm");
      if (!validEmail(v)) { m.textContent = "That email looks a bit off. Try again?"; return; }
      if (await sendForm({ type: "notify-prints", email: v, city: c.id }, m, "Lovely. Just one email, when printed maps launch.")) nf.reset();
    });

    // Remember ticks on this device
    $$("[data-tick]").forEach(cb => cb.addEventListener("change", () => {
      const i = +cb.dataset.tick;
      cb.checked ? ticks.add(i) : ticks.delete(i);
      store.set(`lookabout-ticks-${c.id}`, [...ticks]);
    }));
  }

  /* ---------- about ---------- */
  function about() {
    const hero = cities.find(c => c.id === "jaipur") || cities[0];
    const art = $("#aboutart");
    if (art && hero) art.innerHTML = M.front(hero);
    const rq = $("#rq");
    if (rq) rq.addEventListener("submit", async e => {
      e.preventDefault();
      const v = $("#rc").value.trim().slice(0, 80), m = $("#rm");
      if (!v) { m.textContent = "Type a city first."; return; }
      const have = findCity(v);
      if (have) { m.innerHTML = `Good news: we already have <a href="${cityUrl(have)}">${esc(have.name)}</a>.`; return; }
      if (await sendForm({ type: "city-request", city: v }, m, `Noted: ${v}. Thanks!`)) rq.reset();
    });
  }

  try {
    shared();
    if (page === "home") home();
    else if (page === "city") cityPage();
    else if (page === "about") about();
    // Forms need a form service (see config.js). Run after pages have drawn their forms.
    $$("[data-needs-form]").forEach(el => { if (!CFG.formEndpoint) el.hidden = true; });
    $$("[data-no-form]").forEach(el => { if (CFG.formEndpoint) el.hidden = true; });
  } catch (err) {
    console.error(err);
    const main = $("main");
    if (main && !main.children.length) main.innerHTML = '<section class="band"><div class="wrap"><h1>Something went wrong.</h1><p>Please reload the page.</p></div></section>';
  }
})();
