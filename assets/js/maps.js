/* Lookabout map drawing: builds the printable map sides as SVG strings from city data.
 * Used by the website (previews) and by tools/make-pdfs.mjs (printable PDFs).
 */
(function () {
  const INK = "#1f2346", PAPER = "#fdf3df", WATER = "#8fd3dc", NOTE = "#6b4f36", PEN = "#2346a8";
  const FOOD = "#f2704f", SHOP = "#1aa39a";
  const DISPLAY = "font-family=\"'Baloo 2',sans-serif\" font-weight=\"800\"";
  const HAND = 'font-family="Caveat,cursive"';

  const ICONS = {
    fort: '<path d="M-16 14V-6h6v-6h5v6h10v-6h5v6h6v20z"/>',
    palace: '<path d="M-14 14V0a14 14 0 0 1 28 0v14zM0-14v-6"/>',
    temple: '<path d="M-12 14V2L0-17 12 2v12zM-4 14V6h8v8"/>',
    food: '<path d="M-16-2h32a16 16 0 0 1-32 0zM-6-8q-3-4 0-8M4-8q-3-4 0-8"/>',
    market: '<path d="M-16-8h32l-4 8h-24zM-12 0v14h24V0M-4 14V6h8v8"/>',
    view: '<path d="M-17 14l11-18 7 10 5-6 11 14z"/><circle cx="9" cy="-11" r="4"/>',
    beach: '<path d="M-15-2a15 15 0 0 1 30 0zM0-2v16M-16 15q4-4 8 0t8 0 8 0 8 0"/>',
    ghat: '<path d="M-16 14v-6h8v-6h8v-6h8v-6h8v24z"/>',
    tram: '<rect x="-13" y="-14" width="26" height="22" rx="4"/><path d="M-13-4h26M-6 13v-5M6 13v-5"/>',
    bridge: '<path d="M-17 8Q0-16 17 8M-18 8h36M-9 8V-2M9 8V-2M0 8V-6"/>',
    street: '<path d="M-15 14V-2l7-7 7 7v16zM1 14V-6l7-7 7 7v20z"/>',
    sun: '<circle r="7"/><path d="M0-16v4M0 12v4M-16 0h4M12 0h4M-11-11l3 3M8 8l3 3M11-11l-3 3M-8 8l-3 3"/>',
    boat: '<path d="M-17 4h34l-6 10h-22zM-2 4V-16l12 16"/>'
  };
  const icon = name => ICONS[name] || ICONS.street;

  /** Escape text before it goes into SVG/HTML markup. */
  const esc = v => String(v ?? "").replace(/[&<>"']/g, ch => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));

  const rng = seed => { let s = Math.max(1, Math.floor(seed) || 1); return () => (s = s * 16807 % 2147483647) / 2147483647; };

  /** Smooth curve through points (Catmull-Rom as cubic Béziers). */
  function smooth(pts) {
    if (!pts.length) return "";
    let d = `M${pts[0]}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i - 1] || pts[i], b = pts[i], c = pts[i + 1], e = pts[i + 2] || c;
      d += ` C${b[0] + (c[0] - a[0]) / 6},${b[1] + (c[1] - a[1]) / 6} ${c[0] - (e[0] - b[0]) / 6},${c[1] - (e[1] - b[1]) / 6} ${c}`;
    }
    return d;
  }

  const labelBox = p => {
    const w = Math.max(p.name.length * 15.5, p.note.length * 11.6) + 62;
    return { w, x: p.labelSide === "left" ? p.x - 44 - w : p.x + 44 };
  };

  const foldLines = op => `<path d="M353.5 0V1000M707 0V1000M1060.5 0V1000M0 500H1414" stroke="${INK}" stroke-opacity="${op}" stroke-width="3" stroke-dasharray="12 12"/>`;

  /**
   * Front side: the whole city.
   * opts.mini: thumbnail (no labels or boxes). opts.used: draw example ticks and scribbles.
   */
  function front(c, opts = {}) {
    const { mini = false, used = false } = opts;
    const r = rng(c.art.seed), col = c.color, places = c.places || [];
    let s = `<svg viewBox="0 0 1414 1000" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Illustrated map of ${esc(c.name)}" font-family="Nunito,sans-serif"><rect width="1414" height="1000" fill="${PAPER}"/>`;
    for (let i = 0; i < 8; i++) s += `<ellipse cx="${200 + r() * 1100}" cy="${120 + r() * 760}" rx="${90 + r() * 120}" ry="${60 + r() * 90}" fill="${col}" opacity=".09"/>`;
    if (c.art.hills) for (let x = 430; x < 1400; x += 95) {
      const h = 70 + r() * 90;
      s += `<path d="M${x - 70} 230L${x} ${230 - h}L${x + 70} 230z" fill="#dcc79c"/><path d="M${x} ${230 - h}L${x + 70} 230H${x + 10}z" fill="#c7ae7e"/>`;
    }
    for (let i = 0; i < 6; i++) {
      const v = i % 2, a = r() * 1000, b = r() * 1000;
      const d = v ? `M${a * 1.3} -10 C${a * 1.2 + 150} 300 ${b * 1.3 - 150} 700 ${b * 1.3} 1010` : `M-10 ${a} C400 ${a + 120} 1000 ${b - 120} 1424 ${b}`;
      s += `<path d="${d}" stroke="#ead8b4" stroke-width="18" fill="none"/><path d="${d}" stroke="#fffaf0" stroke-width="6" fill="none"/>`;
    }
    const w = c.art.water;
    const waves = (n, f) => Array.from({ length: n }, (_, i) => { const [x, y] = f(i); return `<path d="M${x} ${y}q14-12 28 0t28 0" stroke="#fff" stroke-width="5" fill="none" stroke-linecap="round"/>`; }).join("");
    if (w === "river-r" || w === "river-m") {
      const d = w === "river-r" ? "M1180 -20C1080 200 1060 420 1130 600S1260 900 1230 1020" : "M860 -20C780 200 840 400 740 560S600 820 660 1020";
      s += `<path d="${d}" stroke="${WATER}" stroke-width="${w === "river-r" ? 150 : 110}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="#bfe8ee" stroke-width="8" stroke-dasharray="30 40" fill="none"/>`;
    }
    if (w === "coast-l") s += `<path d="M0 0H250C200 200 300 350 230 520S260 820 200 1000H0z" fill="${WATER}"/>` + waves(9, i => [30 + (i % 2) * 60, 90 + i * 100]);
    if (w === "coast-b") s += `<path d="M0 860C300 820 600 900 900 850S1250 830 1414 880V1000H0z" fill="${WATER}"/>` + waves(8, i => [420 + i * 130, 935 + (i % 2) * 25]);
    if (places.length > 1) s += `<path d="${smooth(places.map(p => [p.x, p.y]))}" stroke="${col}" stroke-width="7" stroke-dasharray="2 16" stroke-linecap="round" fill="none"/>`;
    places.forEach((p, i) => {
      if (!mini) {
        const L = labelBox(p);
        s += `<g><rect x="${L.x}" y="${p.y - 36}" width="${L.w}" height="74" rx="14" fill="#fffaf0" stroke="${INK}" stroke-width="2.5"/><rect x="${L.x + 12}" y="${p.y - 24}" width="20" height="20" rx="4" fill="none" stroke="${INK}" stroke-width="2.5"/><text x="${L.x + 42}" y="${p.y - 6}" ${DISPLAY} font-size="27" fill="${INK}">${esc(p.name)}</text><text x="${L.x + 14}" y="${p.y + 27}" ${HAND} font-size="27" fill="${NOTE}">${esc(p.note)}</text></g>`;
      }
      s += `<g transform="translate(${p.x} ${p.y})"><circle r="${mini ? 44 : 36}" fill="${col}" stroke="${INK}" stroke-width="${mini ? 5 : 3.5}"/><g fill="none" stroke="#fff" stroke-width="3.6" stroke-linejoin="round" stroke-linecap="round" transform="scale(${mini ? 1.25 : 1})">${icon(p.icon)}</g>${mini ? "" : `<circle cx="26" cy="-26" r="14" fill="${INK}"/><text x="26" y="-20" text-anchor="middle" font-size="18" font-weight="800" fill="#fff">${i + 1}</text>`}</g>`;
    });
    s += foldLines(".13");
    if (mini) {
      const nm = esc(c.shortName || c.name);
      s += `<rect x="40" y="40" width="${(c.shortName || c.name).length * 36 + 70}" height="120" rx="20" fill="#fffaf0" stroke="${INK}" stroke-width="5"/><text x="74" y="126" ${DISPLAY} font-size="70" fill="${INK}">${nm}</text>`;
      return s + "</svg>";
    }
    const nameSize = c.name.length > 9 ? 46 : 60;
    s += `<g><rect x="28" y="28" width="340" height="196" rx="18" fill="#fffaf0" stroke="${INK}" stroke-width="3.5"/><text x="52" y="102" ${DISPLAY} font-size="${nameSize}" fill="${INK}">${esc(c.name)}</text><path d="M52 118h${Math.min(c.name.length * 30, 290)}" stroke="${col}" stroke-width="10" stroke-linecap="round"/><text x="52" y="164" ${HAND} font-size="30" fill="${NOTE}">Walk it, don't scroll it.</text><text x="52" y="200" font-size="18" font-weight="700" fill="${INK}" opacity=".7">${places.length} places · dotted line = walk</text></g>`;
    s += `<g transform="translate(1346 70)"><circle r="40" fill="#fffaf0" stroke="${INK}" stroke-width="3"/><path d="M0-32L9 0 0 32-9 0z" fill="${col}" stroke="${INK}" stroke-width="2.5"/><text y="-44" text-anchor="middle" font-weight="800" font-size="20" fill="${INK}">N</text></g>`;
    s += `<g><rect x="28" y="776" width="340" height="196" rx="18" fill="#fffaf0" stroke="${INK}" stroke-width="3.5"/><text x="50" y="816" ${DISPLAY} font-size="26" fill="${INK}">My notes</text>${[852, 892, 932].map(y => `<path d="M50 ${y}H230" stroke="${INK}" stroke-opacity=".3" stroke-width="2"/>`).join("")}<circle cx="294" cy="882" r="56" fill="none" stroke="${col}" stroke-width="4" stroke-dasharray="10 8"/><text x="294" y="878" text-anchor="middle" ${HAND} font-size="24" fill="${NOTE}">stamp</text><text x="294" y="902" text-anchor="middle" ${HAND} font-size="24" fill="${NOTE}">here</text></g>`;
    if (c.gettingAround && c.gettingAround.length) {
      const lines = c.gettingAround.slice(0, 4);
      s += `<g><rect x="1100" y="762" width="290" height="208" rx="18" fill="#fffaf0" stroke="${INK}" stroke-width="3.5"/><text x="1122" y="802" ${DISPLAY} font-size="26" fill="${INK}">Getting around</text>${lines.map((m, i) => `<text x="1122" y="${840 + i * 32}" ${HAND} font-size="26" fill="${NOTE}">${esc(m)}</text>`).join("")}</g>`;
    }
    s += `<text x="1394" y="992" text-anchor="end" font-size="14" font-weight="700" fill="${INK}" opacity=".5">lookabout · free to print, not for resale</text>`;
    if (used) s += scribbles(c);
    return s + "</svg>";
  }

  /** Example ticks, notes, a stamp and a coffee ring: shows what a used map looks like. */
  function scribbles(c) {
    const pen = `${HAND} fill="${PEN}"`, places = c.places || [];
    let s = "";
    [0, 2, 3, 6].forEach(i => {
      const p = places[i]; if (!p) return;
      const L = labelBox(p);
      s += `<path d="M${L.x + 14} ${p.y - 15}l6 7 14-18" stroke="${PEN}" stroke-width="4.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`;
    });
    if (places[0]) s += `<ellipse cx="${places[0].x}" cy="${places[0].y}" rx="58" ry="50" fill="none" stroke="${PEN}" stroke-width="3.5" transform="rotate(-8 ${places[0].x} ${places[0].y})"/>`;
    s += `<text x="830" y="400" ${pen} font-size="34" transform="rotate(-6 830 400)">best chai ever!!</text><path d="M820 408q-30 20-40 50" stroke="${PEN}" stroke-width="3" fill="none"/>`;
    s += `<text x="600" y="380" ${pen} font-size="30" transform="rotate(4 600 380)">sunset here ☼</text>`;
    s += `<circle cx="1250" cy="560" r="74" fill="none" stroke="#8a5a2b" stroke-opacity=".28" stroke-width="12"/><circle cx="1262" cy="548" r="70" fill="none" stroke="#8a5a2b" stroke-opacity=".12" stroke-width="5"/>`;
    s += `<text x="50" y="846" ${pen} font-size="27">Got lost in the</text><text x="50" y="886" ${pen} font-size="27">bazaar. Best day.</text><text x="50" y="926" ${pen} font-size="27">Day 2, Priya + me</text>`;
    s += `<g transform="translate(294 882) rotate(-14)"><circle r="50" fill="#e2557a" fill-opacity=".18" stroke="#c23a5e" stroke-width="4"/><circle r="40" fill="none" stroke="#c23a5e" stroke-width="2"/><text y="-6" text-anchor="middle" ${DISPLAY} font-size="19" fill="#c23a5e">${esc((c.shortName || c.name).toUpperCase())}</text><text y="18" text-anchor="middle" font-weight="800" font-size="15" fill="#c23a5e">12 · MAR</text></g>`;
    return s;
  }

  /** Back side: one walkable area up close, with numbered lists. Returns "" when a city has no back. */
  function back(c) {
    const b = c.back; if (!b) return "";
    const T = (x, y, t, o = "") => `<text x="${x}" y="${y}" ${o}>${esc(t)}</text>`;
    let s = `<svg viewBox="0 0 1414 1000" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Back of the ${esc(c.name)} map: ${esc(b.title)}" font-family="Nunito,sans-serif" fill="${INK}"><rect width="1414" height="1000" fill="${PAPER}"/><rect width="540" height="1000" fill="#fffaf0"/><path d="M540 0V1000" stroke="${INK}" stroke-width="3"/>`;
    s += T(30, 70, b.title, `${DISPLAY} font-size="46"`) + `<path d="M30 86h300" stroke="${c.color}" stroke-width="9" stroke-linecap="round"/>` + T(30, 124, b.subtitle, `${HAND} font-size="28" fill="${NOTE}"`);
    const badge = (t, col, square) => square
      ? `<rect width="32" height="32" rx="7" fill="${col}" stroke="${INK}" stroke-width="2.5"/><text x="16" y="23" text-anchor="middle" font-weight="800" font-size="18" fill="${INK}">${t}</text>`
      : `<circle cx="16" cy="16" r="16" fill="${col}" stroke="${INK}" stroke-width="2.5"/><text x="16" y="22" text-anchor="middle" font-weight="800" font-size="18" fill="${INK}">${t}</text>`;
    const row = (y, bdg, name, note, meta) => `<g transform="translate(30 ${y})">${bdg}<rect x="44" y="4" width="20" height="20" rx="4" fill="none" stroke="${INK}" stroke-width="2.5"/>${T(74, 22, name, `${DISPLAY} font-size="21"`)}${T(74, 46, note, `${HAND} font-size="23" fill="${NOTE}"`)}${meta}</g>`;
    const meta = e => {
      const day = /day/.test(e.when || ""), eve = /evening/.test(e.when || ""), v = !!e.veg;
      return T(480, 22, e.price || "", 'text-anchor="end" font-weight="800" font-size="19"')
        + (day ? `<circle cx="${v ? 412 : 440}" cy="38" r="7" fill="#f7c548" stroke="${INK}" stroke-width="2"/>` : "")
        + (eve ? `<path transform="translate(${v ? 432 : 460} 38)" d="M3-8a8 8 0 1 0 5 13 7 7 0 0 1-5-13z" fill="#233a8c"/>` : "")
        + (v ? `<path transform="translate(462 38)" d="M-8 6C-8-4 0-9 9-8 9 2 2 8-8 6zM-8 6L2-2" fill="#4caf50" stroke="${INK}" stroke-width="1.6"/>` : "");
    };
    const eat = (b.eat || []).slice(0, 6), shop = (b.shop || []).slice(0, 4), L = "ABCD";
    s += T(30, 172, "Eat & drink", `${DISPLAY} font-size="27"`);
    eat.forEach((e, i) => s += row(186 + i * 56, badge(i + 1, FOOD), e.name, e.note, meta(e)));
    s += T(30, 562, "Shop", `${DISPLAY} font-size="27"`);
    shop.forEach((e, i) => s += row(576 + i * 56, badge(L[i], SHOP, true), e.name, e.note, ""));
    s += T(30, 812, "₹ under 150 · ₹₹ 150–400 · ₹₹₹ 400+ (per person)", 'font-size="15" font-weight="700" opacity=".75"') + T(30, 832, "Sun = daytime · moon = evening · leaf = veg", 'font-size="15" font-weight="700" opacity=".75"');
    s += T(30, 862, "Say it", `${DISPLAY} font-size="24"`) + (b.phrases || []).slice(0, 3).map((p, i) => T(30 + i * 168, 898, p.local, `${DISPLAY} font-size="22"`) + T(30 + i * 168, 922, p.english, `${HAND} font-size="21" fill="${NOTE}"`)).join("");
    if (b.emergency) s += `<rect x="20" y="944" width="500" height="40" rx="10" fill="#c23a5e"/>` + T(34, 970, b.emergency, 'font-size="16" font-weight="800" fill="#fff"');
    // The close-up area, drawn from back.layout (walls, streets, squares, gates, labels).
    const lay = b.layout || {};
    if (lay.walls) {
      const [X0, Y0, X1, Y1] = lay.walls;
      s += `<rect x="${X0}" y="${Y0}" width="${X1 - X0}" height="${Y1 - Y0}" rx="8" fill="${c.color}" fill-opacity=".12" stroke="#c46a5a" stroke-width="10" stroke-dasharray="26 8"/>`;
      if (lay.grid) {
        for (let x = X0 + 40; x < X1; x += 40) s += `<path d="M${x} ${Y0}V${Y1}" stroke="#ecd9b8" stroke-width="5"/>`;
        for (let y = Y0 + 45; y < Y1; y += 45) s += `<path d="M${X0} ${y}H${X1}" stroke="#ecd9b8" stroke-width="5"/>`;
      }
    }
    (lay.parks || []).forEach(([x, y, w, h]) => s += `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="10" fill="#cfe3b6" stroke="${INK}" stroke-width="2.5"/>`);
    const road = d => `<path d="${d}" stroke="${INK}" stroke-width="22" stroke-linecap="round" fill="none"/><path d="${d}" stroke="#fffaf0" stroke-width="16" stroke-linecap="round" fill="none"/>`;
    (lay.roads || []).forEach(d => s += road(d));
    (lay.squares || []).forEach(([x, y, n]) => s += `<circle cx="${x}" cy="${y}" r="32" fill="#fffaf0" stroke="${INK}" stroke-width="3"/><circle cx="${x}" cy="${y}" r="12" fill="${c.color}"/>` + T(x, y - 44, n, `${DISPLAY} font-size="20" text-anchor="middle" paint-order="stroke" stroke="${PAPER}" stroke-width="6"`));
    (lay.streetLabels || []).forEach(([x, y, t, rot = 0]) => s += T(x, y, t, `font-size="17" font-style="italic" font-weight="700" fill="#7a5c3e" transform="rotate(${rot} ${x} ${y})"`));
    (lay.gates || []).forEach(([x, y, n, pos = "below"]) => {
      const dx = pos === "right" ? 24 : pos === "left" ? -24 : 0, dy = pos === "below" ? 40 : 46;
      s += `<path transform="translate(${x} ${y})" d="M-16 12V-4a16 16 0 0 1 32 0v16z" fill="#e8a08f" stroke="${INK}" stroke-width="2.5"/>` + T(x + dx, y + dy, n, `font-size="16" font-weight="800" text-anchor="${pos === "right" ? "start" : pos === "left" ? "end" : "middle"}" paint-order="stroke" stroke="${PAPER}" stroke-width="5"`);
    });
    (b.sights || []).forEach(g => s += `<g transform="translate(${g.x} ${g.y})"><circle r="30" fill="${c.color}" stroke="${INK}" stroke-width="3"/><g fill="none" stroke="#fff" stroke-width="3.4" stroke-linejoin="round">${icon(g.icon || (/jantar/i.test(g.name) ? "sun" : "palace"))}</g></g>` + T(g.x, g.y + 56, g.name, `${DISPLAY} font-size="21" text-anchor="middle" paint-order="stroke" stroke="${PAPER}" stroke-width="6"`));
    eat.forEach((e, i) => s += `<g transform="translate(${e.x - 16} ${e.y - 16})">${badge(i + 1, FOOD)}</g>`);
    shop.forEach((e, i) => s += `<g transform="translate(${e.x - 16} ${e.y - 16})">${badge(L[i], SHOP, true)}</g>`);
    s += `<g transform="translate(1340 40)"><circle r="26" fill="#fffaf0" stroke="${INK}" stroke-width="2.5"/><path d="M0-20L6 0 0 20-6 0z" fill="${c.color}" stroke="${INK}" stroke-width="2"/></g>`;
    if (b.driverCard) s += `<g><rect x="572" y="890" width="820" height="92" rx="16" fill="#fffaf0" stroke="${INK}" stroke-width="3"/>` + T(594, 922, "Show your rickshaw driver", 'font-size="17" font-weight="800" opacity=".75"') + T(594, 962, b.driverCard.local, `${DISPLAY} font-size="30"`) + T(1370, 962, b.driverCard.english, `${HAND} font-size="25" fill="${NOTE}" text-anchor="end"`) + `</g>`;
    s += foldLines(".1");
    return s + "</svg>";
  }

  window.LookaboutMaps = { front, back, icon, esc, ICONS };
})();
