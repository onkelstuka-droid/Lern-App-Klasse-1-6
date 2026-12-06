/* ======================= MALEN =======================
   Blatt mit festem Seitenverhältnis (PDOC.aspect = Höhe/Breite, passend zum Handy), Koordinaten 0…1.
   Ebenen: base (Striche + Füllungen) → Ausmalbild-Linien → Stempel → Auswahl-Rahmen. */
const PAINT_BASE_COLORS = ["#23324a", "#9aa5b1", "#f2554f", "#ff9532", "#ffbf1f", "#fff176", "#5ec94d", "#1fbf9f", "#3a9cff", "#9a78ff", "#ff64ab", "#f5c9a0", "#8b5a2b", "#ffffff"];
const BASE_STAMPS = ["⭐", "❤️", "🌸", "🐞", "☀️", "🌈", "🦋", "🐟"];
/* freigeschaltete Extras aus den Belohnungen (1.14) */
const paintColors = () => [...PAINT_BASE_COLORS, ...ownedOf("color").flatMap(r => r.list)];
const paintStamps = () => [...BASE_STAMPS, ...ownedOf("stamps").flatMap(r => r.list)];
let PNT = { mode: "pen", c: "#3a9cff", w: 10, stamp: null }; // mode: pen | fill | erase | stamp
let PDOC = null;        // die Zeichnung: { shapes, tpl, aspect }
let PAINT = null;       // die Malfläche auf dem Bildschirm
let PAINT_FULL = false; // ganzer Bildschirm
const picKey = () => "lernapp_bilder_" + G.cur;
/* „Meine Bilder“: [{id, img (kleines JPEG), doc (die Zeichnung zum Weitermalen)}]; alte Einträge waren nur ein Bild-Text */
function loadPics() {
  let a = [];
  try { a = JSON.parse(localStorage.getItem(picKey()) || "[]"); } catch (e) { a = []; }
  return a.map((x, i) => (typeof x === "string" ? { id: "alt" + i, img: x, doc: null } : x));
}
function storePics(pics) {
  for (let drop = 0; drop <= pics.length; drop++) { // wenn der Speicher voll ist: bei den ältesten Bildern zuerst die Zeichnung weglassen
    const copy = pics.map((p, i) => (i >= pics.length - drop ? { ...p, doc: null } : p));
    try { localStorage.setItem(picKey(), JSON.stringify(copy)); return true; } catch (e) {}
  }
  toast("Der Speicher ist voll – lösche ein paar alte Bilder."); return false;
}
const r4 = v => Math.round(v * 10000) / 10000;
function docForSave(d) {
  return { tpl: d.tpl, aspect: d.aspect, bg: d.bg || null, shapes: d.shapes.map(s => s.pts ? { ...s, pts: s.pts.map(([x, y]) => [r4(x), r4(y)]) } : s.p ? { ...s, p: [r4(s.p[0]), r4(s.p[1])] } : s) };
}
const paperAspect = () => Math.max(1.25, Math.min(2.1, (innerHeight - 70) / Math.max(1, innerWidth)));
function newDrawing(tpl) { PDOC = { shapes: [], tpl: tpl || null, aspect: paperAspect(), picId: null, savedLen: 0, bg: null }; }
const paintDirty = () => PDOC && (PDOC.shapes.length !== (PDOC.savedLen || 0));

function renderPaint() {
  if (!PDOC) newDrawing();
  const colors = paintColors().map(c => `<button class="sw" data-color="${c}" style="background:${c}" aria-label="Farbe"></button>`).join("");
  const sizes = [[5, 8], [10, 14], [22, 22], [36, 30]].map(([w, px]) => `<button class="tool" data-width="${w}" aria-label="Größe"><i style="width:${px}px;height:${px}px"></i></button>`).join("");
  const BRN = { b_glitter: "Glitzer", b_rainbow: "Regenbogen", b_stars: "Sterne", b_chalk: "Kreide" };
  const brushes = ownedOf("brush").map(r => `<button class="tool wide" data-brush="${r.id}">${r.e} ${BRN[r.id]}</button>`).join("");
  const modes = `<button class="tool wide" data-mode="pen">🖌️ Pinsel</button>${brushes}<button class="tool wide" data-mode="fill">🪣 Füllen</button><button class="tool wide" data-mode="erase">🧽 Schwamm</button>`;
  const stamps = paintStamps().map(s => `<button class="tool" data-stamp="${s}">${s}</button>`).join("");
  if (PAINT_FULL) {
    app().innerHTML = `<div class="pf">
      <div class="pf-bar">
        <div class="pf-row"><button class="tool" data-act="paint-small" aria-label="Klein">✖</button>${modes.replace(/ Pinsel| Füllen/g, "").replace(" Schwamm", " Radierer")}<button class="tool pf-del" data-act="paint-clear" aria-label="Alles löschen">🗑️</button><button class="tool" data-act="paint-undo" aria-label="Rückgängig">↩️</button><button class="tool" data-act="paint-save" aria-label="Speichern">💾</button></div>
        <div class="pf-row">${sizes}${colors}${stamps}</div>
        <div class="muted pf-hint" id="paintHint"></div>
      </div>
      <canvas class="paint full" id="paintCv"></canvas>
      <button class="pf-cam" data-act="paint-photo" aria-label="Foto speichern">📷</button>
      <button class="pf-undo" data-act="paint-undo">↩️ Rückgängig</button></div>`;
    initPaint(); paintSync();
    return;
  }
  const pics = loadPics();
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">🎨 Malen</div></div>
    <div class="paint-main">
      <button class="btn green" data-act="paint-save">💾 Speichern</button>
      <button class="btn ghost" data-act="paint-clear">🗑️ Neu</button>
    </div>
    <div class="paint-main two">
      <button class="btn orange" data-act="paint-tpl">🖍️ Ausmalbilder</button>
      <button class="btn" data-act="paint-full">⛶ Ganzer Bildschirm</button>
    </div>
    <div class="paint-tools">${colors}</div>
    <div class="paint-tools">${modes}</div>
    <div class="paint-tools"><span class="sizes">${sizes}</span></div>
    <div class="paint-tools">${stamps}</div>
    <div class="muted" id="paintHint" style="margin:-2px 0 6px"></div>
    <div class="paint-wrap"><canvas class="paint" id="paintCv"></canvas><button class="pf-cam" data-act="paint-photo" aria-label="Foto speichern">📷</button><button class="pf-undo" data-act="paint-undo">↩️ Rückgängig</button></div>
    ${pics.length ? `<div class="sec"><h3>Meine Bilder</h3></div><div class="muted" style="margin-bottom:8px">Bild antippen = weitermalen · 📥 = aufs Handy speichern · ✖ = löschen</div><div class="gallery">${pics.map((p, i) => `<figure${PDOC && PDOC.picId === p.id ? ' class="cur"' : ""}><img src="${p.img}" alt="Bild ${i + 1}" data-act="paint-open" data-i="${i}"><button data-delpic="${i}" aria-label="Löschen">✖</button><button class="exp" data-exppic="${i}" aria-label="Aufs Handy speichern">📥</button></figure>`).join("")}</div>` : ""}
  </div>`;
  initPaint(); paintSync();
}
/* Knöpfe richtig markieren + Hinweis */
function paintSync() {
  const m = PNT.mode;
  document.querySelectorAll("[data-color]").forEach(b => b.setAttribute("aria-pressed", (m === "pen" || m === "fill") && b.dataset.color === PNT.c));
  document.querySelectorAll("[data-mode]").forEach(b => b.setAttribute("aria-pressed", b.dataset.mode === m && !(m === "pen" && PNT.brush)));
  document.querySelectorAll("[data-brush]").forEach(b => b.setAttribute("aria-pressed", m === "pen" && PNT.brush === b.dataset.brush));
  document.querySelectorAll("[data-width]").forEach(b => b.setAttribute("aria-pressed", (m === "pen" || m === "erase") && Number(b.dataset.width) === PNT.w));
  document.querySelectorAll("[data-stamp]").forEach(b => b.setAttribute("aria-pressed", m === "stamp" && b.dataset.stamp === PNT.stamp));
  const h = $("#paintHint");
  if (h) h.innerHTML = m === "erase" ? "🧽 Radierer: Wische über das, was weg soll. ↩️ = letzten Schritt weg, 🗑️ = alles weg." : m === "fill" ? "🪣 Füllen: Farbe wählen und in eine Fläche tippen." : m === "stamp" ? `<div class="row" style="flex-wrap:wrap"><span class="sp">Kurz ins Bild tippen = ${PNT.stamp} stempeln. Stempel festhalten = verschieben, mit zwei Fingern größer ziehen (dabei entsteht kein neuer).</span><button class="tool" data-act="stamp-smaller" aria-label="kleiner">➖</button><button class="tool" data-act="stamp-bigger" aria-label="größer">➕</button><button class="tool wide" data-act="stamp-del">🗑️ Stempel weg</button></div>` : "🖌️ Pinsel: Farbe und Größe wählen und losmalen.";
  if (PAINT && PAINT.draw) PAINT.draw();
}

function initPaint() {
  const cv = $("#paintCv"), ctx = cv.getContext("2d"), doc = PDOC;
  const base = document.createElement("canvas"), bctx = base.getContext("2d", { willReadFrequently: true });
  const line = document.createElement("canvas"), lctx = line.getContext("2d", { willReadFrequently: true });
  let dpr = 1, W = 0, H = 0, ox = 0, oy = 0, pw = 1, ph = 1, bw = 1, bh = 1, lineMask = null;
  const V = PAINT = { cv, sel: null, cur: null };
  const stampPx = s => pw * 0.11 * (s.s || 1);
  const pos = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / pw, (e.clientY - r.top - oy) / ph]; };

  function size() {
    // normale Ansicht: Malfläche nur so breit wie das Blatt, damit man links/rechts daneben die Seite scrollen kann (1.13.2)
    if (!cv.classList.contains("full")) { cv.style.width = ""; const wrapW = cv.parentElement.clientWidth, h = cv.clientHeight; cv.style.width = Math.min(wrapW, Math.floor((h - 6) / doc.aspect) + 6) + "px"; }
    const r = cv.getBoundingClientRect();
    dpr = Math.min(devicePixelRatio || 1, 2.5);
    W = r.width; H = r.height;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    pw = Math.max(10, Math.min(W - 6, (H - 6) / doc.aspect)); ph = pw * doc.aspect;
    ox = (W - pw) / 2; oy = (H - ph) / 2;
    bw = Math.max(1, Math.round(pw * dpr)); bh = Math.max(1, Math.round(ph * dpr));
    base.width = line.width = bw; base.height = line.height = bh;
    buildLines(); rebuild(); draw();
  }
  /* Ausmalbild als Linien-Ebene (verdeckte Linien entfernt) + Maske für den Füll-Eimer */
  function buildLines() {
    lineMask = new Uint8Array(bw * bh);
    lctx.setTransform(1, 0, 0, 1, 0, 0); lctx.clearRect(0, 0, bw, bh);
    const t = doc.tpl && TPL_BY[doc.tpl];
    if (!t) return;
    lctx.fillStyle = "#fff"; lctx.fillRect(0, 0, bw, bh);
    const s = Math.min(bw / 300, bh / 400) * 0.96;
    lctx.setTransform(s, 0, 0, s, (bw - 300 * s) / 2, (bh - 400 * s) / 2);
    tplDraw(lctx, t);
    lctx.setTransform(1, 0, 0, 1, 0, 0);
    const img = lctx.getImageData(0, 0, bw, bh), d = img.data;
    for (let i = 0, k = 0; i < d.length; i += 4, k++) {
      const a = 255 - Math.round((d[i] + d[i + 1] + d[i + 2]) / 3); // dunkel = Linie
      d[i] = 35; d[i + 1] = 50; d[i + 2] = 74; d[i + 3] = a;
      if (a > 70) lineMask[k] = 1;
    }
    lctx.putImageData(img, 0, 0);
  }
  /* Füll-Eimer: zusammenhängende, ähnlich gefärbte Fläche, begrenzt durch die Ausmalbild-Linien */
  function floodFill(data, p, hex) {
    let x = Math.floor(p[0] * bw), y = Math.floor(p[1] * bh);
    if (x < 0 || y < 0 || x >= bw || y >= bh) return;
    if (lineMask[y * bw + x]) { // auf eine Linie getippt: nächstes freies Pixel suchen
      let found = false;
      for (let r = 1; r <= 8 && !found; r++) for (let dy = -r; dy <= r && !found; dy++) for (let dx = -r; dx <= r && !found; dx++) { const xx = x + dx, yy = y + dy; if (xx >= 0 && yy >= 0 && xx < bw && yy < bh && !lineMask[yy * bw + xx]) { x = xx; y = yy; found = true; } }
      if (!found) return;
    }
    const cr = parseInt(hex.slice(1, 3), 16), cg = parseInt(hex.slice(3, 5), 16), cb = parseInt(hex.slice(5, 7), 16);
    const i0 = (y * bw + x) * 4, tr = data[i0], tg = data[i0 + 1], tb = data[i0 + 2];
    if (Math.abs(tr - cr) + Math.abs(tg - cg) + Math.abs(tb - cb) < 8) return;
    const seen = new Uint8Array(bw * bh), stack = new Int32Array(bw * bh);
    let sp = 0; stack[sp++] = y * bw + x; seen[y * bw + x] = 1;
    while (sp) {
      const k = stack[--sp], i = k * 4;
      data[i] = cr; data[i + 1] = cg; data[i + 2] = cb; data[i + 3] = 255;
      const kx = k % bw;
      const nb = [kx > 0 ? k - 1 : -1, kx < bw - 1 ? k + 1 : -1, k >= bw ? k - bw : -1, k + bw < bw * bh ? k + bw : -1];
      for (const n of nb) {
        if (n < 0 || seen[n]) continue;
        seen[n] = 1;
        if (lineMask[n]) { const j = n * 4; data[j] = cr; data[j + 1] = cg; data[j + 2] = cb; data[j + 3] = 255; continue; } // Linienrand mitfärben (kein weißer Saum)
        const j = n * 4;
        if (Math.abs(data[j] - tr) + Math.abs(data[j + 1] - tg) + Math.abs(data[j + 2] - tb) > 90) continue;
        stack[sp++] = n;
      }
    }
  }
  function strokeOn(c, s, sc) { // Strich auf eine Fläche malen (sc = Pixel pro CSS-Pixel)
    c.lineWidth = s.w * sc; c.lineCap = c.lineJoin = "round";
    const pts = s.pts.map(([x, y]) => [x * pw * sc, y * ph * sc]);
    if (s.br === "b_rainbow" && pts.length > 1) { // Regenbogen: Farbe wechselt entlang des Strichs
      for (let i = 1; i < pts.length; i++) { c.strokeStyle = `hsl(${(i * 6) % 360} 90% 55%)`; c.beginPath(); c.moveTo(pts[i - 1][0], pts[i - 1][1]); c.lineTo(pts[i][0], pts[i][1]); c.stroke(); }
      return;
    }
    if (s.br === "b_chalk") { // Kreide: mehrere dünne, leicht versetzte Striche
      let seed = 3; const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      c.strokeStyle = s.c; c.globalAlpha = 0.45; c.lineWidth = Math.max(1, s.w * sc * 0.35);
      for (let k = 0; k < 5; k++) { const ox = (rnd() - 0.5) * s.w * sc * 0.8, oy = (rnd() - 0.5) * s.w * sc * 0.8; polyline(c, pts.map(([x, y]) => [x + ox, y + oy]), 0, c.lineWidth); }
      c.globalAlpha = 1; c.lineWidth = s.w * sc; return;
    }
    if (s.br === "b_stars") { c.strokeStyle = c.fillStyle = s.c; c.globalAlpha = 0.35; polyline(c, pts, 0, s.w * sc * 0.4); c.globalAlpha = 1; }
    else { c.strokeStyle = c.fillStyle = s.c; polyline(c, pts, 0, s.w * sc); }
    if (s.br === "b_stars") { // Sternen-Pinsel: Sterne entlang des Strichs
      const r = Math.max(4, s.w * sc * 0.9);
      c.globalAlpha = 1; c.fillStyle = "#fff";
      for (let i = 0; i < pts.length; i += Math.max(2, Math.round(r / 2))) {
        const [x, y] = pts[i]; c.beginPath();
        for (let k = 0; k < 10; k++) { const a = -Math.PI / 2 + k * Math.PI / 5, rr = k % 2 ? r * 0.42 : r; c[k ? "lineTo" : "moveTo"](x + rr * Math.cos(a), y + rr * Math.sin(a)); }
        c.closePath(); c.fillStyle = s.c; c.fill(); c.lineWidth = Math.max(1, sc); c.strokeStyle = "#fff"; c.stroke();
      }
      c.lineWidth = s.w * sc;
    }
    if (s.br === "b_glitter") { // Glitzer: helle Funken (immer gleich, damit Rückgängig dasselbe Bild ergibt)
      let seed = 7;
      const rnd = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
      for (let i = 0; i < pts.length; i += 2) {
        const r = s.w * sc * 0.7, x = pts[i][0] + (rnd() - 0.5) * r * 2, y = pts[i][1] + (rnd() - 0.5) * r * 2;
        c.fillStyle = rnd() < 0.5 ? "#ffffff" : "#fff59d"; c.beginPath(); c.arc(x, y, Math.max(1, s.w * sc * 0.12 * (0.5 + rnd())), 0, Math.PI * 2); c.fill();
      }
    }
  }
  function rebuild() { // base neu aufbauen: Striche und Füllungen der Reihe nach
    bctx.setTransform(1, 0, 0, 1, 0, 0);
    bctx.fillStyle = "#fff"; bctx.fillRect(0, 0, bw, bh);
    if (doc.bg) { // altes Bild ohne gespeicherte Zeichnung: als Hintergrund weitermalen
      if (!V.bgImg || V.bgImg.src !== doc.bg) { V.bgImg = new Image(); V.bgImg.onload = () => { rebuild(); draw(); }; V.bgImg.src = doc.bg; }
      if (V.bgImg.complete && V.bgImg.naturalWidth) bctx.drawImage(V.bgImg, 0, 0, bw, bh);
    }
    let img = null;
    for (const s of doc.shapes) {
      if (s.stamp) continue;
      if (s.fill) { if (!img) img = bctx.getImageData(0, 0, bw, bh); floodFill(img.data, s.p, s.fill); continue; }
      if (img) { bctx.putImageData(img, 0, 0); img = null; }
      strokeOn(bctx, s, dpr);
    }
    if (img) bctx.putImageData(img, 0, 0);
  }
  function drawStamps(c, sc, offx, offy) {
    c.textAlign = "center"; c.textBaseline = "middle";
    for (const s of doc.shapes) if (s.stamp) { c.font = `${Math.round(stampPx(s) * sc)}px sans-serif`; c.fillText(s.stamp, offx + s.p[0] * pw * sc, offy + s.p[1] * ph * sc); }
  }
  function draw(clean) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#dfe8f2"; ctx.fillRect(0, 0, W, H);
    ctx.drawImage(base, ox, oy, pw, ph);
    if (V.cur) { ctx.save(); ctx.translate(ox, oy); strokeOn(ctx, V.cur, 1); ctx.restore(); }
    ctx.drawImage(line, ox, oy, pw, ph);
    drawStamps(ctx, 1, ox, oy);
    const sel = doc.shapes[V.sel];
    if (!clean && sel && sel.stamp && PNT.mode === "stamp") {
      const r = stampPx(sel) * 0.62;
      ctx.save(); ctx.setLineDash([6, 5]); ctx.lineWidth = 2; ctx.strokeStyle = "#3a9cff";
      ctx.strokeRect(ox + sel.p[0] * pw - r, oy + sel.p[1] * ph - r, 2 * r, 2 * r); ctx.restore();
    }
  }
  /* fertiges Bild (ohne Auswahl), höchstens 1280 Pixel breit */
  V.snapshot = (type = "image/png", q) => {
    const c = document.createElement("canvas"), x = c.getContext("2d");
    c.width = bw; c.height = bh;
    x.drawImage(base, 0, 0); x.drawImage(line, 0, 0); drawStamps(x, dpr, 0, 0);
    if (bw <= 1280) return c.toDataURL(type, q);
    const w = 1280, h = Math.round((bh / bw) * w), c2 = document.createElement("canvas");
    c2.width = w; c2.height = h; c2.getContext("2d").drawImage(c, 0, 0, w, h);
    return c2.toDataURL(type, q);
  };
  V.draw = draw; V.resize = size;
  V.undo = () => { const s = doc.shapes.pop(); if (s && !s.stamp) rebuild(); V.sel = null; draw(); };
  V.delSel = () => { const s = doc.shapes[V.sel]; if (!s || !s.stamp) return toast("Tippe zuerst auf einen Stempel im Bild – dann 🗑️."); doc.shapes.splice(V.sel, 1); V.sel = null; tone([400, 300], "sine", 0.08, 0.1, 0.05); draw(); };
  V.scaleSel = f => { const s = doc.shapes[V.sel]; if (!s || !s.stamp) return toast("Tippe zuerst auf einen Stempel im Bild."); s.s = Math.max(0.3, Math.min(5, (s.s || 1) * f)); draw(); };

  const ptrs = new Map();
  let pinch = null, drag = null, pend = null, multi = false;
  // Stempel treffen: großzügiger Bereich (Kinderfinger), der ausgewählte noch etwas größer
  const stampDist = (p, s) => Math.hypot((p[0] - s.p[0]) * pw, (p[1] - s.p[1]) * ph);
  const hitStamp = p => { let best = -1, bd = 1e9; for (let k = doc.shapes.length - 1; k >= 0; k--) { const s = doc.shapes[k]; if (!s.stamp) continue; const d = stampDist(p, s), r = Math.max(stampPx(s) * (k === V.sel ? 1.0 : 0.75), 28); if (d <= r && d < bd) { best = k; bd = d; } } return best; };
  const startPinch = () => { const [a, b] = [...ptrs.values()]; if (V.sel == null || !doc.shapes[V.sel] || !doc.shapes[V.sel].stamp) { const k = hitStamp([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2]); if (k < 0) return; V.sel = k; } pinch = { d: Math.hypot((a[0] - b[0]) * pw, (a[1] - b[1]) * ph) || 1, s: doc.shapes[V.sel].s || 1 }; drag = null; draw(); };
  const inPaper = p => p[0] >= 0 && p[1] >= 0 && p[0] <= 1 && p[1] <= 1;
  cv.addEventListener("pointerdown", e => {
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch (x) {}
    ptrs.set(e.pointerId, pos(e));
    const p = pos(e);
    if (PNT.mode === "stamp") {
      // Neuer Stempel erst beim Loslassen nach kurzem Tippen (nicht bei Drücken, Ziehen oder zwei Fingern)
      if (ptrs.size > 1) { multi = true; pend = null; if (ptrs.size === 2) startPinch(); return; }
      multi = false; pend = null;
      const k = hitStamp(p);
      if (k >= 0) { V.sel = k; drag = { dx: doc.shapes[k].p[0] - p[0], dy: doc.shapes[k].p[1] - p[1] }; draw(); return; }
      if (!inPaper(p)) return;
      pend = { p, t: Date.now(), id: e.pointerId }; return;
    }
    if (ptrs.size > 1) { if (V.cur) { doc.shapes.pop(); V.cur = null; draw(); } return; } // zweiter Finger: Strich abbrechen
    if (PNT.mode === "fill") {
      if (!inPaper(p)) return;
      doc.shapes.push({ fill: PNT.c, p });
      const img = bctx.getImageData(0, 0, bw, bh); floodFill(img.data, p, PNT.c); bctx.putImageData(img, 0, 0);
      tone([660], "sine", 0, 0.12, 0.05); draw(); return;
    }
    V.cur = PNT.mode === "erase" ? { c: "#ffffff", w: Math.round(PNT.w * 2.5), pts: [p] } : { c: PNT.c, w: PNT.w, pts: [p], br: PNT.brush || undefined };
    doc.shapes.push(V.cur); draw();
  });
  cv.addEventListener("pointermove", e => {
    if (!ptrs.has(e.pointerId)) return;
    ptrs.set(e.pointerId, pos(e));
    if (PNT.mode === "stamp") {
      const sel = doc.shapes[V.sel];
      if (pinch && sel && ptrs.size >= 2) { const [a, b] = [...ptrs.values()]; sel.s = Math.max(0.3, Math.min(5, pinch.s * Math.hypot((a[0] - b[0]) * pw, (a[1] - b[1]) * ph) / pinch.d)); draw(); }
      else if (drag && sel) { const p = pos(e); sel.p = [Math.max(0, Math.min(1, p[0] + drag.dx)), Math.max(0, Math.min(1, p[1] + drag.dy))]; draw(); }
      return;
    }
    if (!V.cur) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs) V.cur.pts.push(pos(ev));
    draw();
  });
  const up = e => {
    ptrs.delete(e.pointerId);
    if (ptrs.size < 2) pinch = null;
    if (!ptrs.size) drag = null;
    if (pend && pend.id === e.pointerId) {
      const p = pos(e), moved = Math.hypot((p[0] - pend.p[0]) * pw, (p[1] - pend.p[1]) * ph), ok = e.type === "pointerup" && !multi && !ptrs.size && moved < 14 && Date.now() - pend.t < 700;
      pend = null;
      if (ok) {
        const sel = doc.shapes[V.sel];
        // Tippen dicht neben den ausgewählten Stempel = nur Auswahl aufheben, kein neuer Stempel
        if (sel && sel.stamp && stampDist(p, sel) < stampPx(sel) * 1.5) { V.sel = null; draw(); }
        else { doc.shapes.push({ stamp: PNT.stamp, p, s: 1 }); V.sel = doc.shapes.length - 1; tone([880], "sine", 0, 0.1, 0.05); draw(); }
      }
    }
    if (!ptrs.size) multi = false;
    if (V.cur) { strokeOn(bctx, V.cur, dpr); V.cur = null; draw(); }
  };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  size();
}

/* ---------- Ausmalbild auswählen ---------- */
function pickTemplate() {
  const d = document.createElement("div");
  d.className = "modal";
  d.innerHTML = `<div class="modal-box tpl-box"><div class="row"><b style="font-size:22px" class="sp">🖍️ Ausmalbilder</b><button class="icon-btn" data-tpl-close aria-label="Schließen">✖</button></div>
    <div class="chips" style="margin:8px 0 0;flex-wrap:wrap;overflow:visible">${TPL_CATS.map(([k, n]) => `<button class="chip" data-tcat="${k}" aria-pressed="${k === TPL_CAT}">${n}</button>`).join("")}</div>
    <div class="tpl-grid" id="tplGrid"></div></div>`;
  const fill = () => { const list = TPLS.filter(t => t.k === TPL_CAT); d.querySelector("#tplGrid").innerHTML = `<button data-tpl=""><span class="blank">📄</span><small>Leeres Blatt</small></button>` + list.map(t => t.lock && !owns(t.lock) ? `<button class="tpl-lock" data-tpllock="${t.lock}">${tplSvg(t)}<small>🔒 ab ${RW[t.lock].xp} Punkten</small></button>` : `<button data-tpl="${t.id}">${tplSvg(t)}<small>${t.n}</small></button>`).join(""); d.querySelectorAll("[data-tcat]").forEach(b => b.setAttribute("aria-pressed", b.dataset.tcat === TPL_CAT)); };
  d.addEventListener("click", e => {
    const cb = e.target.closest("[data-tcat]");
    if (cb) { e.stopPropagation(); TPL_CAT = cb.dataset.tcat; fill(); d.querySelector("#tplGrid").scrollTop = 0; return; }
    const lk = e.target.closest("[data-tpllock]");
    if (lk) { e.stopPropagation(); toast(`🔒 Dieses Bild gibt es ab ${RW[lk.dataset.tpllock].xp} Punkten. Du hast ${D().xp}.`); return; }
    const b = e.target.closest("[data-tpl],[data-tpl-close]");
    if (!b && e.target !== d) return;
    e.stopPropagation(); d.remove();
    if (!b || b.hasAttribute("data-tpl-close")) return;
    const id = b.dataset.tpl;
    const start = () => { newDrawing(id); PNT.mode = id ? "fill" : "pen"; if (PNT.c === "#ffffff") PNT.c = "#3a9cff"; renderPaint(); if (id) toast("🪣 Farbe wählen und in die Flächen tippen!"); };
    if (PDOC && paintDirty() && G.set.autosave !== false) { paintAutoSave(); start(); }
    else if (PDOC && paintDirty()) ask("Neues Bild anfangen?<br><small>Das jetzige Bild ist dann weg – vorher 💾 speichern!</small>", "Ja, neues Bild", "Nein", "🖍️").then(ok => ok && start());
    else start();
  });
  document.body.appendChild(d);
  fill();
}
let TPL_CAT = "tiere";
function paintFull(on) {
  PAINT_FULL = on;
  try {
    immersive(on);
  } catch (e) {}
  document.body.classList.toggle("noscroll", on);
  renderPaint();
}

/* ---------- Bild speichern / schicken ---------- */
/* Bild-Datei aus dem Bild erzeugen */
function picFile(src) {
  const [head, data] = src.split(","), type = (head.match(/data:(.*?);/) || [, "image/png"])[1];
  const bin = atob(data), u = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i);
  const d = new Date(), name = `Lern-App-Bild-${dayStr(d)}-${pad2(d.getHours())}${pad2(d.getMinutes())}${pad2(d.getSeconds())}.${type === "image/png" ? "png" : "jpg"}`;
  return new File([u], name, { type });
}
function downloadFile(file) {
  const a = document.createElement("a");
  a.href = URL.createObjectURL(file); a.download = file.name;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
/* Bild als Datei aufs Handy (Ordner „Downloads“). Verschicken per WhatsApp gibt es seit 1.8.1 nicht mehr (Wunsch des Nutzers, klappte dort nicht). */
function exportPic(src) {
  if (typeof NATIVE !== "undefined" && NATIVE) { // Android-App: direkt in die Galerie, Ordner „Lern-App“
    const name = picFile(src).name, ok = NATIVE.saveImage(src.split(",")[1], name);
    if (ok) toast("Gespeichert! 🖼️ In der Galerie im Ordner „Lern-App“.");
    return Promise.resolve(false); // Meldung kam schon
  }
  try { downloadFile(picFile(src)); return Promise.resolve(true); }
  catch (e) { toast("Das Bild konnte nicht gespeichert werden."); return Promise.resolve(false); }
}
/* Foto-Geräusch „klick-klack“ (selbst erzeugt) und weißer Blitz */
function shutter() {
  if (G.set.sfx) try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, len = Math.round(AC.sampleRate * 0.07);
    [0, 0.11].forEach((at, k) => {
      const buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
      const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
      src.buffer = buf; f.type = "bandpass"; f.frequency.value = k ? 1800 : 3200; f.Q.value = 0.8; g.gain.value = k ? 0.9 : 0.7;
      src.connect(f).connect(g).connect(AC.destination); src.start(t + at);
    });
  } catch (e) {}
  const fl = document.createElement("div"); fl.className = "flash"; document.body.appendChild(fl);
  setTimeout(() => fl.remove(), 500);
}
function savePaint(photo) { // 💾: „Meine Bilder“ + aufs Handy (Downloads); 📷 (photo): nur „Meine Bilder“; "auto": still in „Meine Bilder“ (1.23)
  const auto = photo === "auto";
  if (!PAINT || !PDOC || (!PDOC.shapes.length && !PDOC.bg)) return auto ? false : toast(photo ? "Male zuerst etwas – dann mach ein Foto! 📷" : "Male zuerst etwas! 🖍️");
  const doc = PDOC, len = doc.shapes.length; // diese Zeichnung merken – PDOC kann sich bis zum Laden des Bildes ändern
  doc.picId = doc.picId || "b" + Date.now().toString(36);
  doc.savedLen = len; doc.dirtyAt = 0;
  const snap = PAINT.snapshot("image/png"), img = new Image();
  img.onload = () => {
    const w = 480, h = Math.round((img.height / img.width) * w), c = document.createElement("canvas");
    c.width = w; c.height = h; c.getContext("2d").drawImage(img, 0, 0, w, h);
    // gleiches Bild nochmal gespeichert (weitergemalt) → altes Bild ersetzen, sonst neues vorne anfügen
    const pics = loadPics().filter(p => p.id !== doc.picId);
    pics.unshift({ id: doc.picId, img: c.toDataURL("image/jpeg", 0.72), doc: docForSave(doc) });
    while (pics.length > 12) pics.pop();
    storePics(pics);
    if (!auto && !PAINT_FULL && VIEW.v === "paint") renderPaint();
    else if (VIEW.v === "paint" && !PAINT_FULL) refreshGallery();
  };
  img.src = snap;
  if (auto) { toast("💾 Dein Bild wurde automatisch gespeichert (unter „Meine Bilder“)."); return true; }
  // 📷 Foto: nur in „Meine Bilder“ (ohne Download-Nachfrage); 💾 Speichern: zusätzlich aufs Handy (1.13.1)
  if (photo) toast("📸 Foto gespeichert! Unter „Meine Bilder“.");
  else exportPic(snap).then(ok => { if (ok) toast("Gespeichert! 🖼️ Unter „Meine Bilder“ und auf dem Handy im Ordner „Downloads“."); });
  if (photo) shutter(); else { confetti(14); tone([523, 659, 784]); }
}

/* gespeichertes Bild wieder öffnen und weitermalen (1.13) */
function openPic(i) {
  const p = loadPics()[i];
  if (!p) return;
  const open = () => {
    if (p.doc) PDOC = { ...JSON.parse(JSON.stringify(p.doc)), picId: p.id };
    else { // alter Eintrag ohne Zeichnung: Bild als Hintergrund
      const im = new Image(); im.src = p.img;
      PDOC = { shapes: [], tpl: null, aspect: im.naturalWidth ? im.naturalHeight / im.naturalWidth : paperAspect(), bg: p.img, picId: p.id };
    }
    PDOC.savedLen = PDOC.shapes.length;
    renderPaint();
    const cv = $("#paintCv"); if (cv) cv.scrollIntoView({ behavior: "smooth", block: "center" });
    toast("Weitermalen! 🎨 Mit 💾 oder 📷 wird das Bild wieder gespeichert.");
  };
  if (PDOC && PDOC.picId !== p.id && paintDirty() && G.set.autosave !== false) { paintAutoSave(); open(); }
  else if (PDOC && PDOC.picId !== p.id && paintDirty()) ask("Dein jetziges Bild ist noch nicht gespeichert.<br><small>Trotzdem das andere Bild öffnen?</small>", "Ja, öffnen", "Nein", "🖼️").then(ok => ok && open());
  else open();
}

/* Klicks im Malbereich (aus dem allgemeinen Klick-Verteiler) – true = erledigt */
function paintClick(ds, el, act) {
  if (ds.color) { PNT.c = ds.color; if (PNT.mode !== "fill") PNT.mode = "pen"; paintSync(); return true; }
  if (ds.mode) { PNT.mode = ds.mode; if (ds.mode === "pen") PNT.brush = null; paintSync(); return true; }
  if (ds.brush) { PNT.mode = "pen"; PNT.brush = ds.brush; paintSync(); return true; }
  if (ds.width) { PNT.w = Number(ds.width); if (PNT.mode === "stamp" || PNT.mode === "fill") PNT.mode = "pen"; paintSync(); return true; }
  if (ds.stamp) { PNT.stamp = ds.stamp; PNT.mode = "stamp"; paintSync(); return true; }
  if (ds.delpic !== undefined) { ask("Dieses Bild löschen?", "Löschen", "Nein", "🗑️").then(ok => { if (!ok) return; const p = loadPics(), gone = p.splice(Number(ds.delpic), 1)[0]; storePics(p); if (gone && PDOC && PDOC.picId === gone.id) PDOC.picId = null; renderPaint(); }); return true; }
  if (ds.exppic !== undefined) { const p = loadPics()[Number(ds.exppic)]; if (p) exportPic(p.img); return true; }
  switch (act) {
    case "paint-undo": if (PAINT) PAINT.undo(); return true;
    case "paint-open": openPic(Number(ds.i)); return true;
    case "paint-clear": if (PDOC && (PDOC.shapes.length || PDOC.bg)) ask("Alles wegmachen und neu anfangen?", "Ja, alles weg", "Nein", "🗑️").then(ok => { if (ok) { newDrawing(); renderPaint(); } }); return true;
    case "paint-save": savePaint(); return true;
    case "paint-photo": savePaint(true); return true;
    case "paint-tpl": pickTemplate(); return true;
    case "paint-full": pushLayer(() => paintFull(false)); paintFull(true); return true;
    case "paint-small": back(); return true;
    case "stamp-bigger": if (PAINT) PAINT.scaleSel(1.25); return true;
    case "stamp-smaller": if (PAINT) PAINT.scaleSel(0.8); return true;
    case "stamp-del": if (PAINT) PAINT.delSel(); return true;
  }
  return false;
}

/* Automatisch speichern (1.23, Wunsch: wenn ich nicht gespeichert habe, automatisch speichern):
   alle 2 Minuten, wenn sich etwas geändert hat, beim Verlassen des Malens, beim Wegschalten der App
   und vor einem neuen/anderen Bild. Gleiches Bild ersetzt seinen Eintrag in „Meine Bilder“. Abschaltbar (G.set.autosave). */
const PAINT_AUTO_MS = 120000;
function paintAutoSave() {
  if (G.set.autosave === false || !PAINT || !paintDirty()) return false;
  return savePaint("auto");
}
function refreshGallery() { // nur die Bilder-Liste neu zeichnen, die Malfläche bleibt
  const old = document.querySelector(".gallery");
  if (!old) return; // erstes Bild: erscheint beim nächsten Öffnen
  const tmp = document.createElement("div");
  const pics = loadPics();
  tmp.innerHTML = `<div class="gallery">${pics.map((p, i) => `<figure${PDOC && PDOC.picId === p.id ? ' class="cur"' : ""}><img src="${p.img}" alt="Bild ${i + 1}" data-act="paint-open" data-i="${i}"><button data-delpic="${i}" aria-label="Löschen">✖</button><button class="exp" data-exppic="${i}" aria-label="Aufs Handy speichern">📥</button></figure>`).join("")}</div>`;
  old.replaceWith(tmp.firstChild);
}
setInterval(() => {
  if (!PDOC || !PAINT || (VIEW.v !== "paint" && !PAINT_FULL)) return;
  if (!paintDirty()) { PDOC.dirtyAt = 0; return; }
  if (!PDOC.dirtyAt) PDOC.dirtyAt = Date.now();
  else if (Date.now() - PDOC.dirtyAt >= PAINT_AUTO_MS) paintAutoSave();
}, 15000);
document.addEventListener("visibilitychange", () => { if (document.hidden && (VIEW.v === "paint" || PAINT_FULL)) paintAutoSave(); });
