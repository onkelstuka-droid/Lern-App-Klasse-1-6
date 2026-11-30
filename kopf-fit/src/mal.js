/* ======================= AUSMALEN =======================
   Bilder aus der Lern-App (../src/templates.js). Ausmalen durch Antippen einer Fläche – keine feinen Bewegungen nötig.
   Gespeichert in localStorage „kopffit_mal“: { bildId: { f: { formNr: Farbe }, t: Zeit } } */
const MAL_CATS = [["mandala", "🌀 Mandalas"], ["muster", "🔷 Muster"], ["tiere", "🐾 Tiere"], ["dinge", "🏠 Natur und Dinge"], ["essen", "🍎 Essen"], ["fahr", "🚗 Fahrzeuge"]];
const MAL_SKIP = new Set(["regenbogen", "roboter", "dino", "eule"]);
const MAL_TPLS = TPLS.filter(t => MAL_CATS.some(c => c[0] === t.k) && !MAL_SKIP.has(t.id) && !t.s.some(f => f[0] === "g"));
const MAL_COLORS = ["#e53935", "#ff8a65", "#fb8c00", "#fdd835", "#fff59d", "#9ccc65", "#2e7d32", "#26a69a", "#4fc3f7", "#1e6fc1", "#3949ab", "#9575cd", "#d81b60", "#f8bbd0", "#a1887f", "#6d4c41", "#9e9e9e", "#ffffff"];
let MAL_CAT = "mandala", MAL_COL = "#fb8c00", MAL = null, MAL_UNDO = [];
const malLeave = null;
function malLoad() { try { return JSON.parse(localStorage.getItem(MAL_KEY) || "{}") || {}; } catch (e) { return {}; } }
function malStore(o) { try { localStorage.setItem(MAL_KEY, JSON.stringify(o)); } catch (e) { toast("Der Speicher ist voll."); } }
function malSvg(t, fills, live) {
  const parts = t.s.map((f, i) => {
    const closed = tplClosed(f);
    return `<path d="${shapeD(f)}" fill="${closed ? fills[i] || "#fff" : "none"}"${closed && live ? ` data-fz="${i}"` : ' pointer-events="none"'}/>`;
  }).join("");
  return `<svg viewBox="0 0 300 400" xmlns="http://www.w3.org/2000/svg"${live ? ' class="malsvg"' : ""}><rect width="300" height="400" fill="#fff"/><g stroke="#2b2b2b" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${parts}</g></svg>`;
}
function renderMalWahl() {
  const saved = malLoad(), list = MAL_TPLS.filter(t => t.k === MAL_CAT);
  app().innerHTML = `<div class="page">
    <div class="bar"><button class="btn ghost sm" data-act="home">◀ Zurück</button><h1>🎨 Ausmalen</h1></div>
    <p class="lead">${A("Suchen Sie sich ein Bild aus. Dann eine Farbe wählen und in eine Fläche tippen – fertig!", "Such dir ein Bild aus. Dann eine Farbe wählen und in eine Fläche tippen – fertig!")}</p>
    <div class="cats">${MAL_CATS.map(([k, n]) => `<button class="${k === MAL_CAT ? "on" : ""}" data-malcat="${k}">${n}</button>`).join("")}</div>
    <div class="malgrid">${list.map(t => `<button class="malthumb" data-mal="${t.id}">${malSvg(t, (saved[t.id] || {}).f || {}, false)}<small>${esc(t.n)}${saved[t.id] && Object.keys(saved[t.id].f).length ? " ✏️" : ""}</small></button>`).join("")}</div>
  </div>`;
}
function openMal(id) { MAL = TPL_BY[id]; MAL_UNDO = []; if (VIEW.v === "malwahl") { VIEW = { v: "mal" }; render(); scrollTo(0, 0); } }
function renderMal() {
  if (!MAL) { VIEW = { v: "malwahl" }; return renderMalWahl(); }
  const fills = (malLoad()[MAL.id] || {}).f || {};
  app().innerHTML = `<div class="page mal">
    <div class="bar"><button class="btn ghost sm" data-act="mal-back">◀ Bilder</button><h1>${esc(MAL.n)}</h1><button class="btn ghost sm" data-act="mal-undo">↩️ Zurück</button></div>
    <div class="malbox">${malSvg(MAL, fills, true)}</div>
    <div class="palette">${MAL_COLORS.map(c => `<button class="sw-col${c === MAL_COL ? " on" : ""}" data-col="${c}" style="background:${c}" aria-label="Farbe"></button>`).join("")}</div>
    <div class="row2"><button class="btn soft" data-act="mal-clear">🧽 Neu anfangen</button><button class="btn soft" data-act="mal-save">💾 Aufs Handy</button></div>
  </div>`;
  $(".malsvg").addEventListener("click", e => {
    const p = e.target.closest("[data-fz]"); if (!p) return;
    const i = p.dataset.fz, all = malLoad(), rec = (all[MAL.id] = all[MAL.id] || { f: {} });
    if ((rec.f[i] || "#fff") === MAL_COL) return;
    MAL_UNDO.push([i, rec.f[i]]);
    if (MAL_COL === "#ffffff") delete rec.f[i]; else rec.f[i] = MAL_COL;
    rec.t = Date.now(); malStore(all);
    p.setAttribute("fill", MAL_COL);
    tone([700], "sine", 0.05, 0.12, 0.04);
  });
}
function malClick(ds) {
  switch (ds.act) {
    case "mal-back": MAL = null; VIEW = { v: "malwahl" }; render(); return true;
    case "mal-undo": {
      const u = MAL_UNDO.pop(); if (!u) { toast("Es gibt nichts zum Zurücknehmen."); return true; }
      const all = malLoad(), rec = all[MAL.id] || { f: {} }; if (u[1]) rec.f[u[0]] = u[1]; else delete rec.f[u[0]];
      all[MAL.id] = rec; malStore(all); renderMal(); return true;
    }
    case "mal-clear":
      ask("Das Bild wieder ganz weiß machen?", "Ja, neu anfangen", "Nein", "🧽").then(ok => { if (!ok) return; const all = malLoad(); delete all[MAL.id]; malStore(all); MAL_UNDO = []; renderMal(); });
      return true;
    case "mal-save": malExport(); return true;
  }
  return false;
}
function malExport() {
  const svg = malSvg(MAL, (malLoad()[MAL.id] || {}).f || {}, false), img = new Image();
  img.onload = () => {
    const c = document.createElement("canvas"); c.width = 900; c.height = 1200;
    c.getContext("2d").drawImage(img, 0, 0, 900, 1200);
    c.toBlob(b => { const a = document.createElement("a"); a.href = URL.createObjectURL(b); a.download = `Kopf-Fit-Bild-${dayStr()}.png`; document.body.appendChild(a); a.click(); a.remove(); toast("Bild gespeichert (im Ordner „Downloads“) ✔"); }, "image/png");
  };
  img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}
