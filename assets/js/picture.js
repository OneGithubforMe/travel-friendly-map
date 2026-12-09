/* Lookabout picture maps: a hand-painted picture (no text in it) with real place names laid on top.
 * The names come from the same map data as the paper map, so they sit at the true spots and are never misspelled.
 * window.LookaboutPicture.draw(box, picture) fills `box` (a positioned element holding the <img>) with labels.
 * picture = { labels: [{ t: "Assi Ghat", x: 55.1, y: 83.2, k: "s" | "w", rot }] }, x and y in % of the picture. */
(function () {
  "use strict";
  const FONT = '"Patrick Hand", "Comic Sans MS", "Segoe Print", cursive';
  let ctx;
  const width = (t, px) => { ctx = ctx || document.createElement("canvas").getContext("2d"); ctx.font = `${px}px ${FONT}`; return ctx.measureText(t).width; };

  // Places each name beside its spot, trying below, above, right and left, so names never overlap.
  function layout(labels, W, H) {
    const size = Math.max(9, W * 0.0175), wsize = size * 1.25, placed = [], out = [];
    const hit = r => placed.some(q => r.x < q.x + q.w && r.x + r.w > q.x && r.y < q.y + q.h && r.y + r.h > q.y);
    for (const l of labels.filter(l => l.k === "w")) {
      const px = l.x / 100 * W, py = l.y / 100 * H, w = width(l.t, wsize) * 1.35;
      out.push({ ...l, px, py, size: wsize, anchor: "c" });
    }
    for (const l of labels.filter(l => l.k !== "w")) {
      const px = l.x / 100 * W, py = l.y / 100 * H, w = width(l.t, size) + 6, h = size * 1.15, g = size * 0.5;
      const tries = [[px - w / 2, py + g], [px - w / 2, py - g - h], [px + g, py - h / 2], [px - g - w, py - h / 2], [px - w / 2, py + g + h], [px - w / 2, py - 2 * g - 2 * h]];
      let r = null;
      for (const [x, y] of tries) {
        const c = { x, y, w, h };
        if (x < 2 || y < 2 || x + w > W - 2 || y + h > H - 2 || hit(c)) continue;
        r = c; break;
      }
      if (!r) r = { x: Math.min(Math.max(2, px - w / 2), W - w - 2), y: Math.min(py + g, H - h - 2), w, h };
      placed.push(r);
      out.push({ ...l, px: r.x + 3, py: r.y, size, anchor: "l", dot: [px, py] });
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

  function watch(box, picture) {
    const go = () => draw(box, picture);
    (document.fonts && document.fonts.load ? document.fonts.load(`20px "Patrick Hand"`).catch(() => {}) : Promise.resolve()).then(go);
    if (window.ResizeObserver) new ResizeObserver(go).observe(box); else window.addEventListener("resize", go);
  }

  window.LookaboutPicture = { draw, watch, layout };
})();
