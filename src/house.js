/* ======================= LUMIS HAUS (1.17) =======================
   Wunsch: ein Haus für die Eule, Möbel kaufen und ins Haus stellen.
   Möbel/Tapeten/Böden sind Belohnungen wie im Shop (t: furn | wall | floor, gekauft mit Taler → D().owned, `free` = von Anfang an da).
   Einrichtung: D().house = {items:[{id,x,y,s,f}], lumi:{x,y,s,f}, wall, floor}  – x/y in % des Zimmers (Fußpunkt), s = Größe (% der Breite), f = gespiegelt. */
const HOUSE_ITEMS = [
  // Möbel
  { id: "h_bett", k: "m", e: "🛏️", n: "Bett", free: true },
  { id: "h_fenster", k: "m", e: "🪟", n: "Fenster", w: 1, free: true },
  { id: "h_sofa", k: "m", e: "🛋️", n: "Sofa", cost: 10 },
  { id: "h_stuhl", k: "m", e: "🪑", n: "Stuhl", cost: 5 },
  { id: "h_schrank", k: "m", e: "🗄️", n: "Schrank", cost: 8 },
  { id: "h_tuer", k: "m", e: "🚪", n: "Tür", cost: 6 },
  { id: "h_spiegel", k: "m", e: "🪞", n: "Spiegel", w: 1, cost: 6 },
  { id: "h_wanne", k: "m", e: "🛁", n: "Badewanne", cost: 12 },
  { id: "h_dusche", k: "m", e: "🚿", n: "Dusche", w: 1, cost: 8 },
  { id: "h_klo", k: "m", e: "🚽", n: "Klo", cost: 6 },
  { id: "h_tv", k: "m", e: "📺", n: "Fernseher", cost: 12 },
  { id: "h_pc", k: "m", e: "💻", n: "Computer", cost: 12 },
  { id: "h_klavier", k: "m", e: "🎹", n: "Klavier", cost: 15 },
  { id: "h_koffer", k: "m", e: "🧳", n: "Koffer", cost: 5 },
  // Deko
  { id: "h_pflanze", k: "d", e: "🪴", n: "Pflanze", free: true },
  { id: "h_nest", k: "d", e: "🪺", n: "Eulen-Nest", cost: 8 },
  { id: "h_kaktus", k: "d", e: "🌵", n: "Kaktus", cost: 4 },
  { id: "h_blumen", k: "d", e: "💐", n: "Blumenstrauß", cost: 5 },
  { id: "h_bild", k: "d", e: "🖼️", n: "Bild", w: 1, cost: 6 },
  { id: "h_uhr", k: "d", e: "🕰️", n: "Uhr", cost: 8 },
  { id: "h_lampe", k: "d", e: "💡", n: "Lampe", w: 1, cost: 5 },
  { id: "h_kerze", k: "d", e: "🕯️", n: "Kerze", cost: 4 },
  { id: "h_buecher", k: "d", e: "📚", n: "Bücher", cost: 5 },
  { id: "h_korb", k: "d", e: "🧺", n: "Korb", cost: 4 },
  { id: "h_laterne", k: "d", e: "🏮", n: "Laterne", w: 1, cost: 6 },
  { id: "h_disco", k: "d", e: "🪩", n: "Discokugel", w: 1, cost: 12 },
  { id: "h_regenbogen", k: "d", e: "🌈", n: "Regenbogen", w: 1, cost: 8 },
  { id: "h_stern", k: "d", e: "⭐", n: "Stern", w: 1, cost: 4 },
  { id: "h_mond", k: "d", e: "🌙", n: "Mond", w: 1, cost: 4 },
  { id: "h_fisch", k: "d", e: "🐠", n: "Goldfisch", cost: 8 },
  { id: "h_baum", k: "d", e: "🎄", n: "Weihnachtsbaum", cost: 10 },
  // Spielsachen
  { id: "h_teddy", k: "s", e: "🧸", n: "Teddy", cost: 6 },
  { id: "h_puppe", k: "s", e: "🪆", n: "Puppe", cost: 6 },
  { id: "h_ball", k: "s", e: "🏀", n: "Ball", cost: 4 },
  { id: "h_yoyo", k: "s", e: "🪀", n: "Jo-Jo", cost: 4 },
  { id: "h_puzzle", k: "s", e: "🧩", n: "Puzzle", cost: 4 },
  { id: "h_konsole", k: "s", e: "🎮", n: "Spielkonsole", cost: 10 },
  { id: "h_zug", k: "s", e: "🚂", n: "Eisenbahn", cost: 8 },
  { id: "h_trommel", k: "s", e: "🥁", n: "Trommel", cost: 8 },
  { id: "h_drachen", k: "s", e: "🪁", n: "Drachen", w: 1, cost: 6 },
  { id: "h_ballons", k: "s", e: "🎈", n: "Luftballons", w: 1, cost: 4 },
  { id: "h_rutsche", k: "s", e: "🛝", n: "Rutsche", cost: 15 },
  { id: "h_karussell", k: "s", e: "🎠", n: "Karussell", cost: 15 },
  // Essen
  { id: "h_torte", k: "e", e: "🎂", n: "Torte", cost: 8 },
  { id: "h_kekse", k: "e", e: "🍪", n: "Kekse", cost: 4 },
  { id: "h_muffin", k: "e", e: "🧁", n: "Muffin", cost: 4 },
  { id: "h_pizza", k: "e", e: "🍕", n: "Pizza", cost: 5 },
  { id: "h_melone", k: "e", e: "🍉", n: "Melone", cost: 4 },
  { id: "h_obst", k: "e", e: "🍎", n: "Apfel", cost: 4 }
].map(r => Object.assign(r, { t: "furn" }));
const HOUSE_WALLS = [
  { id: "w_creme", n: "Creme", css: "#fff4d6", free: true },
  { id: "w_himmel", n: "Himmelblau", css: "#d6efff", cost: 6 },
  { id: "w_rosa", n: "Rosa", css: "#ffe0ef", cost: 6 },
  { id: "w_mint", n: "Mint", css: "#dcf7e6", cost: 6 },
  { id: "w_streifen", n: "Streifen", css: "repeating-linear-gradient(90deg,#fff4d6 0 18px,#ffe1a1 18px 36px)", cost: 8 },
  { id: "w_punkte", n: "Punkte", css: "radial-gradient(#ffb3d1 3px,transparent 3.5px) 0 0/24px 24px,#fff", cost: 8 },
  { id: "w_karo", n: "Karo", css: "repeating-linear-gradient(0deg,rgba(80,160,255,.18) 0 10px,transparent 10px 30px),repeating-linear-gradient(90deg,rgba(80,160,255,.18) 0 10px,transparent 10px 30px),#fff", cost: 8 },
  { id: "w_sterne", n: "Sternenhimmel", css: "radial-gradient(#fff 1.3px,transparent 1.8px) 0 0/22px 22px,radial-gradient(#ffe066 1.5px,transparent 2px) 11px 11px/22px 22px,#2b3a75", cost: 10 }
].map(r => Object.assign(r, { t: "wall", e: "🎨" }));
const HOUSE_FLOORS = [
  { id: "fl_holz", n: "Holz", css: "repeating-linear-gradient(90deg,#c8915a 0 28px,#b07a45 28px 30px)", free: true },
  { id: "fl_teppich", n: "Blauer Teppich", css: "radial-gradient(#9cc6ff 2px,transparent 2.5px) 0 0/14px 14px,#6aa6f5", cost: 6 },
  { id: "fl_rosa", n: "Rosa Teppich", css: "radial-gradient(#ffe0ef 2px,transparent 2.5px) 0 0/14px 14px,#ffa8cc", cost: 6 },
  { id: "fl_gras", n: "Wiese", css: "radial-gradient(#9be08d 2px,transparent 2.5px) 0 0/10px 12px,#6cc25e", cost: 8 },
  { id: "fl_fliesen", n: "Fliesen", css: "conic-gradient(#fff 25%,#d4dde8 0 50%,#fff 0 75%,#d4dde8 0) 0 0/36px 36px", cost: 8 },
  { id: "fl_stein", n: "Steinboden", css: "repeating-linear-gradient(90deg,#b9b4ad 0 40px,#8d8780 40px 42px),#b9b4ad", cost: 8 }
].map(r => Object.assign(r, { t: "floor", e: "🟫" }));
[...HOUSE_ITEMS, ...HOUSE_WALLS, ...HOUSE_FLOORS].forEach(r => { REWARDS.push(r); RW[r.id] = r; });
const HOUSE_CATS = [["m", "🛋️ Möbel"], ["d", "🪴 Deko"], ["s", "🧸 Spielsachen"], ["e", "🧁 Leckeres"]];

let HSEL = null; // ausgewähltes Teil: Zahl (Platz in items) oder "lumi"
function houseData() {
  const d = D();
  if (!d.house) d.house = { items: [{ id: "h_fenster", x: 50, y: 46, s: 24 }, { id: "h_bett", x: 72, y: 95, s: 26 }, { id: "h_pflanze", x: 12, y: 97, s: 15 }], lumi: { x: 38, y: 96, s: 20 }, wall: "w_creme", floor: "fl_holz" };
  const h = d.house;
  h.items = h.items.filter(it => RW[it.id] && owns(it.id));
  if (!owns(h.wall)) h.wall = "w_creme";
  if (!owns(h.floor)) h.floor = "fl_holz";
  return h;
}
const hPart = (h, k) => (k === "lumi" ? h.lumi : h.items[k]);
/* Räumlich (1.18): Zimmer mit Perspektive. Rückwand-Unterkante liegt bei 74 % der Höhe, Fluchtpunkt bei 35 %.
   Auf dem Boden werden Teile nach hinten kleiner, an der Rückwand haben sie die Größe der Wand (0,6). */
const HZ_BACK = 74, HZ_EYE = 35;
const hzScale = y => (y >= HZ_BACK ? (y - HZ_EYE) / (100 - HZ_EYE) : (HZ_BACK - HZ_EYE) / (100 - HZ_EYE));
const hzSize = it => (it.s * hzScale(it.y)).toFixed(2) + "cqw";
function hItemHtml(h, k) {
  const it = hPart(h, k), lu = k === "lumi";
  if (!it) return "";
  return `<div class="hz-it${HSEL === k ? " sel" : ""}${it.y >= HZ_BACK ? " fl" : ""}" data-hk="${k}" style="left:${it.x}%;top:${it.y}%;font-size:${hzSize(it)};z-index:${Math.round(it.y) + (lu ? 1 : 0)}"><span class="hz-in"${it.f ? ' style="transform:scaleX(-1)"' : ""}>${lu ? lumi() : RW[it.id].e}</span></div>`;
}
function hBar(h) {
  if (HSEL === null || !hPart(h, HSEL)) return `<div class="muted" style="text-align:center;padding:10px 4px">👆 Tippe auf ein Teil und schieb es mit dem Finger an einen anderen Platz.</div>`;
  const name = HSEL === "lumi" ? "Lumi" : RW[h.items[HSEL].id].n;
  return `<div class="hz-sel"><b>${esc(name)}</b>
    <button class="btn ghost" data-hz="small" aria-label="kleiner">➖</button>
    <button class="btn ghost" data-hz="big" aria-label="größer">➕</button>
    <button class="btn ghost" data-hz="flip" aria-label="umdrehen">↔️</button>
    ${HSEL === "lumi" ? "" : `<button class="btn ghost" data-hz="away">📦 Weg</button>`}</div>`;
}
function hCard(r, placed) {
  const sw = r.t === "furn" ? `<span class="rw-e">${r.e}</span>` : `<span class="hz-sw" style="background:${r.css}"></span>`;
  const has = owns(r.id), h = D().house;
  let st, act;
  if (!has) { st = `🪙 ${r.cost}`; act = `data-hbuy="${r.id}"`; }
  else if (r.t === "furn") { st = placed ? "✅ im Haus" : "➕ reinstellen"; act = `data-hput="${r.id}"`; }
  else { const on = h[r.t] === r.id; st = on ? "✅ an" : "nehmen"; act = `data-hput="${r.id}"`; }
  return `<button class="rw ${has ? "has" : "buy"}" ${act}>${sw}<span class="rw-n">${esc(r.n)}</span><span class="rw-s">${st}</span></button>`;
}
function renderHouse() {
  const d = D(), h = houseData();
  if (HSEL !== null && !hPart(h, HSEL)) HSEL = null;
  const placed = new Set(h.items.map(it => it.id));
  const sec = (title, list) => `<div class="sec"><h3>${title}</h3></div><div class="rw-grid">${list.map(r => hCard(r, placed.has(r.id))).join("")}</div>`;
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">🏠 Lumis Haus</div><span class="pill">🪙 ${d.coins}</span></div>
    <div class="hz-house"><div class="hz-roof"><span>🦉</span></div>
      <div class="hz-room" id="hzRoom"><div class="hz-box"><div class="hz-f hz-back" style="background:${RW[h.wall].css}"></div><div class="hz-f hz-left" style="background:${RW[h.wall].css}"></div><div class="hz-f hz-right" style="background:${RW[h.wall].css}"></div><div class="hz-f hz-ceil"></div><div class="hz-f hz-floor" style="background:${RW[h.floor].css}"></div></div>
        ${h.items.map((_, i) => hItemHtml(h, i)).join("")}${hItemHtml(h, "lumi")}</div></div>
    <div id="hzBar">${hBar(h)}</div>
    <div class="muted" style="margin:6px 2px">Kaufe Möbel mit deinen Talern 🪙 und richte Lumis Haus ein. Tippe ein Teil an: ➖ ➕ macht es kleiner oder größer, ↔️ dreht es um, 📦 räumt es weg.</div>
    ${HOUSE_CATS.map(([k, t]) => sec(t, HOUSE_ITEMS.filter(r => r.k === k))).join("")}
    ${sec("🎨 Tapeten", HOUSE_WALLS)}
    ${sec("🟫 Fußböden", HOUSE_FLOORS)}
  </div>`;
  initHouseDrag();
}
function hSelect(k) {
  HSEL = k;
  document.querySelectorAll(".hz-it").forEach(el => el.classList.toggle("sel", el.dataset.hk === String(k)));
  const bar = $("#hzBar"); if (bar) bar.innerHTML = hBar(D().house);
}
function initHouseDrag() {
  const room = $("#hzRoom");
  if (!room) return;
  let drag = null;
  room.addEventListener("pointerdown", e => {
    const el = e.target.closest(".hz-it");
    if (!el) { hSelect(null); return; }
    e.preventDefault();
    const h = D().house, k = el.dataset.hk === "lumi" ? "lumi" : Number(el.dataset.hk), it = hPart(h, k), R = room.getBoundingClientRect();
    hSelect(k);
    drag = { el, it, R, id: e.pointerId, dx: e.clientX - (R.left + it.x / 100 * R.width), dy: e.clientY - (R.top + it.y / 100 * R.height), moved: false };
    try { el.setPointerCapture(e.pointerId); } catch (er) {}
  });
  room.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const { R, it, el } = drag;
    it.x = Math.round(Math.max(2, Math.min(98, (e.clientX - drag.dx - R.left) / R.width * 100)) * 10) / 10;
    it.y = Math.round(Math.max(12, Math.min(100, (e.clientY - drag.dy - R.top) / R.height * 100)) * 10) / 10;
    el.style.left = it.x + "%"; el.style.top = it.y + "%"; el.style.zIndex = Math.round(it.y) + (el.dataset.hk === "lumi" ? 1 : 0);
    el.style.fontSize = hzSize(it); el.classList.toggle("fl", it.y >= HZ_BACK);
    drag.moved = true;
  });
  const end = e => { if (!drag || e.pointerId !== drag.id) return; if (drag.moved) save(); drag = null; };
  room.addEventListener("pointerup", end);
  room.addEventListener("pointercancel", end);
}
function houseClick(ds) {
  const d = D(), h = houseData();
  if (ds.hz) {
    const it = hPart(h, HSEL);
    if (!it) return true;
    if (ds.hz === "small") it.s = Math.max(6, Math.round(it.s / 1.2));
    if (ds.hz === "big") it.s = Math.min(60, Math.round(it.s * 1.2));
    if (ds.hz === "flip") it.f = !it.f;
    if (ds.hz === "away") { h.items.splice(HSEL, 1); HSEL = null; save(); tone([523, 392], "sine", 0.08, 0.15, 0.08); renderHouse(); return true; }
    save(); tone([880], "sine", 0, 0.08, 0.05);
    const el = document.querySelector(`.hz-it[data-hk="${HSEL}"]`);
    if (el) { el.style.fontSize = hzSize(it); el.firstElementChild.style.transform = it.f ? "scaleX(-1)" : ""; }
    return true;
  }
  if (ds.hput) {
    const r = RW[ds.hput];
    if (r.t === "furn") {
      const i = h.items.findIndex(it => it.id === r.id);
      if (i >= 0) { hSelect(i); $("#hzRoom").scrollIntoView({ behavior: "smooth", block: "center" }); return true; }
      housePlace(h, r);
    } else { h[r.t] = r.id; save(); tone([660, 880], "sine", 0.06, 0.15, 0.06); renderHouse(); }
    return true;
  }
  if (ds.hbuy) {
    const r = RW[ds.hbuy];
    if (d.coins < r.cost) { toast(`Dafür brauchst du ${r.cost} Taler 🪙. Du hast ${d.coins}. Mach noch eine Übung!`); return true; }
    const pic = r.t === "furn" ? `<span style="font-size:52px">${r.e}</span>` : `<span class="hz-sw big" style="background:${r.css}"></span>`;
    ask(`${pic}<br>${esc(r.n)} für <b>${r.cost} 🪙</b> kaufen?`, "Ja, kaufen!", "Nein", "🛒").then(ok => {
      if (!ok) return;
      d.coins -= r.cost; d.owned.push(r.id);
      confetti(16); tone([523, 659, 784, 1047]);
      toast(`🎉 ${r.n} gehört jetzt Lumi!`);
      if (r.t === "furn") housePlace(h, r); else { h[r.t] = r.id; save(); renderHouse(); }
    });
    return true;
  }
  return false;
}
function housePlace(h, r) {
  h.items.push({ id: r.id, x: 30 + Math.round(Math.random() * 40), y: r.w ? 46 : 90, s: r.w ? 20 : 20 });
  HSEL = h.items.length - 1;
  save(); tone([660, 880], "sine", 0.06, 0.15, 0.06); renderHouse();
  $("#hzRoom").scrollIntoView({ behavior: "smooth", block: "center" });
}
