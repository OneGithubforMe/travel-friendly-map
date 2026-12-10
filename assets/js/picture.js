/* Lookabout picture maps: a hand-painted picture (no text in it) with real place names laid on top.
 * The names come from the same map data as the paper map, so they sit at the true spots and are never misspelled.
 * window.LookaboutPicture.draw(box, picture) fills `box` (a positioned element holding the <img>) with labels.
 * picture = { labels: [{ t: "Assi Ghat", x: 55.1, y: 83.2, k: "s" | "w", rot }] }, x and y in % of the picture. */
(function () {
  "use strict";
  const FONT = '"Patrick Hand", "Comic Sans MS", "Segoe Print", cursive';
  let ctx;
  const width = (t, px) => { ctx = ctx || document.createElement("canvas").getContext("2d"); ctx.font = `${px}px ${FONT}`; return ctx.measureText(t).width; };

  // Places each name beside its spot, trying below, above, right and left. Names keep clear of each other,
  // of the water names and of every place's dot; when no spot is free, the one that covers least is used.
  // On a small screen names are as big as can be without clashing: 11 px if they fit, down to 9 px in a crowded picture.
  function layout(labels, W, H) {
    let best;
    // names close to an edge have the fewest free spots, so they usually choose first; in a crowded corner
    // another order (left to right, top to bottom) can fit them all, so those are tried too
    const edge = l => Math.min(l.x, 100 - l.x, l.y, 100 - l.y);
    const orders = [(a, b) => edge(a) - edge(b), (a, b) => a.x - b.x, (a, b) => b.y - a.y];
    for (const min of [11, 10, 9]) {
      for (const order of orders) {
        const res = place(labels, W, H, Math.max(min, W * 0.0175), order);
        if (!best || res.clash < best.clash - 0.5) best = res;
        if (best.clash <= 2) return best;
      }
    }
    return best;
  }

  function place(labels, W, H, size, order) {
    const wsize = size * 1.25, out = [];
    out.clash = 0;
    const area = (a, b) => Math.max(0, Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x)) * Math.max(0, Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y));
    const places = labels.filter(l => l.k !== "w"), r0 = size * 0.4;
    // every dot is taken first, so no name covers another place's spot
    const placed = places.map(l => ({ x: l.x / 100 * W - r0, y: l.y / 100 * H - r0, w: 2 * r0, h: 2 * r0 }));
    for (const l of labels.filter(l => l.k === "w")) {
      const w = width(l.t.toUpperCase(), wsize) + l.t.length * wsize * 0.3, h = wsize * 1.15; // shown in capitals, letter-spaced
      const a = (l.rot || 0) * Math.PI / 180, bw = Math.abs(w * Math.cos(a)) + Math.abs(h * Math.sin(a)), bh = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a));
      // a lake or river name is kept whole inside the picture, however small the screen
      const fit = (v, half, max) => half * 2 + 8 > max ? max / 2 : Math.min(Math.max(v, half + 4), max - half - 4);
      const px = fit(l.x / 100 * W, bw / 2, W), py = fit(l.y / 100 * H, bh / 2, H);
      // a tilted name is kept clear along its own slant: a few small boxes instead of one big one
      const n = Math.max(1, Math.round(bw / h));
      for (let i = 0; i < n; i++) { const f = (i + 0.5) / n - 0.5; placed.push({ x: px + f * w * Math.cos(a) - h / 2, y: py + f * w * Math.sin(a) - h / 2, w: h, h }); }
      out.push({ ...l, px, py, size: wsize, anchor: "c" });
    }
    for (const l of places.slice().sort(order)) {
      const px = l.x / 100 * W, py = l.y / 100 * H, w = width(l.t, size) + 6, h = size * 1.15, g = size * 0.5;
      const tries = [[px - w / 2, py + g], [px - w / 2, py - g - h], [px + g, py - h / 2], [px - g - w, py - h / 2], [px + g * 0.6, py + g * 0.3], [px - g * 0.6 - w, py + g * 0.3], [px + g * 0.6, py - g * 0.3 - h], [px - g * 0.6 - w, py - g * 0.3 - h],
        [px - w / 2, py + g + h], [px - w / 2, py - 2 * g - 2 * h],
        [px - w * 0.2, py + g], [px - w * 0.8, py + g], [px - w * 0.2, py - g - h], [px - w * 0.8, py - g - h]];
      const own = { x: px - r0, y: py - r0, w: 2 * r0, h: 2 * r0 };
      let best = null, bestCost = Infinity;
      for (const [x0, y0] of tries) {
        const c = { x: Math.min(Math.max(2, x0), W - w - 2), y: Math.min(Math.max(2, y0), H - h - 2), w, h };
        const cost = placed.reduce((t, q) => t + area(c, q), 0) - area(c, own) + (c.x !== x0 || c.y !== y0 ? 1 : 0);
        if (cost < bestCost) { best = c; bestCost = cost; }
        if (cost <= 0) break;
      }
      placed.push(best);
      out.clash += Math.max(0, bestCost - 1);
      out.push({ ...l, px: best.x + 3, py: best.y, size, anchor: "l", dot: [px, py] });
    }
    return out;
  }

  function draw(box, picture) {
    const old = box.querySelector(".plabels"); if (old) old.remove();
    const W = box.clientWidth, H = box.clientHeight; if (!W || !H) return;
    const layer = document.createElement("div"); layer.className = "plabels"; layer.setAttribute("aria-hidden", "true");
    for (const l of layout(picture.labels || [], W, H)) {
      if (l.dot) {
        const d = document.createElement("i"); d.className = "pdot";
        d.style.left = `${l.dot[0]}px`; d.style.top = `${l.dot[1]}px`; layer.appendChild(d);
      }
      const s = document.createElement("span"); s.textContent = l.t;
      s.className = l.k === "w" ? "plab water" : "plab";
      s.style.fontSize = `${l.size}px`; s.style.left = `${l.px}px`; s.style.top = `${l.py}px`;
      if (l.anchor === "c") s.style.transform = `translate(-50%,-50%) rotate(${l.rot || 0}deg)`;
      layer.appendChild(s);
    }
    box.appendChild(layer);
  }

  // names are shown only once the painting has loaded: never floating on blank paper, nor over its alt text if it fails
  function watch(box, picture) {
    const go = () => draw(box, picture);
    const img = box.querySelector("img");
    if (img) {
      const shown = () => box.classList.toggle("loaded", img.complete && img.naturalWidth > 0);
      img.addEventListener("load", shown); img.addEventListener("error", shown); shown();
    }
    (document.fonts && document.fonts.load ? document.fonts.load(`20px "Patrick Hand"`).catch(() => {}) : Promise.resolve()).then(go);
    if (window.ResizeObserver) new ResizeObserver(go).observe(box); else window.addEventListener("resize", go);
  }

  window.LookaboutPicture = { draw, watch, layout };
})();
