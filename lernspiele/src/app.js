/* ======================= LERNSPIELE FÜR SENIOREN: OBERFLÄCHE =======================
   Speicher: localStorage „denksport_v1“ = {cfg:{group,name,sol,big,skip}, mappe:[{id,seed}], cat, tip}
   Drucken: Blätter werden in #print geschrieben, dann window.print() → „Als PDF speichern“. */

const KEY = "denksport_v1";
const ST = Object.assign({ cfg: { group: "", name: true, sol: true, big: false, skip: true }, mappe: [], cat: "all", tip: true }, (() => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; } })());
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(ST)); } catch (e) { } };
let VIEW = { v: "list" }, QUERY = "";
const $ = s => document.querySelector(s);
const newSeed = () => (Math.random() * 2 ** 31) >>> 0 || 7;
const byId = id => SHEETS.find(s => s.id === id);
const numOf = s => SHEETS.indexOf(s) + 1;
const catOf = c => CATS.find(x => x[0] === c);
const inMappe = id => ST.mappe.some(m => m.id === id);

/* ---------- Blatt erzeugen ---------- */
function build(id, seed) {
  const s = byId(id); CFG = ST.cfg;
  let res;
  try { res = s.gen(RNG(seed)); } catch (e) { console.error(e); res = { pages: [{ instr: "Dieses Blatt konnte nicht erstellt werden. Bitte „Neue Variante“ tippen.", body: "" }], sol: null }; }
  const n = numOf(s), c = ST.cfg;
  const pages = res.pages.map((p, i) => `<section class="pg${c.big ? " big" : ""}"><div class="pg-top"><span>${esc(c.group || "")}</span><span>Lernspiele Nr. ${n}${s.leader ? " · für die Leitung" : ""}${res.pages.length > 1 ? ` · Seite ${i + 1} von ${res.pages.length}` : ""}</span></div>
<h1>${s.icon} ${esc(s.title)}</h1>${c.name && !s.leader && i === 0 ? '<div class="namel">Name: <span></span> Datum: <span></span></div>' : ""}<p class="instr">${p.instr}</p><div class="bd">${p.body}</div></section>`).join("");
  const sol = res.sol ? `<div class="solb"><h2>Nr. ${n} – ${s.icon} ${esc(s.title)}</h2>${res.sol}</div>` : "";
  return { pages, sol };
}
const solSection = sols => sols.filter(Boolean).length ? `<section class="pg solpg${ST.cfg.big ? " big" : ""}"><div class="pg-top"><span>${esc(ST.cfg.group || "")}</span><span>Nur für die Leitung</span></div><h1>🔑 Lösungen</h1>${sols.join("")}</section>` : "";
function docFor(list) {
  const parts = list.map(m => build(m.id, m.seed));
  return parts.map(p => p.pages).join("") + (ST.cfg.sol ? solSection(parts.map(p => p.sol)) : "");
}
function doPrint(list, name) {
  $("#print").innerHTML = docFor(list);
  const old = document.title;
  document.title = name;
  const go = () => { window.print(); setTimeout(() => { document.title = old; }, 1500); };
  (document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(go, 250));
}
const today = () => new Date().toLocaleDateString("de-DE").replace(/\./g, "-");

/* ---------- Anzeige ---------- */
function render() {
  const app = $("#app");
  if (VIEW.v === "show") app.innerHTML = showHtml();
  else if (VIEW.v === "mappe") app.innerHTML = mappeHtml();
  else app.innerHTML = listHtml();
  fitPreview();
}
const bar = () => `<div class="bar"><button class="b2" data-go="mappe">📁 Mappe <b>${ST.mappe.length}</b></button><button class="b2" data-act="surprise">🎲 Überraschungs-Mappe</button></div>`;
function listHtml() {
  const q = QUERY.trim().toLowerCase();
  const list = SHEETS.filter(s => (ST.cat === "all" || s.cat === ST.cat) && (!q || (s.title + " " + s.desc + " " + numOf(s)).toLowerCase().includes(q)));
  const cfg = ST.cfg;
  return `<header><h1>🧠 Lernspiele für Senioren</h1><p>${SHEETS.length} Rätsel- und Spielblätter zum Ausdrucken – mit Lösungen. Jedes Blatt kann immer wieder neu gemischt werden.</p></header>
${ST.tip ? `<div class="tip"><b>So wird ein PDF daraus:</b> Blatt ansehen → <b>🖨️ Drucken / PDF</b> → im Fenster oben bei „Drucker“ <b>„Als PDF speichern“</b> wählen → runder PDF-Knopf. Die Datei liegt dann unter „Downloads“. Oder gleich einen Drucker wählen.<br><b>Gedächtnis-Blätter</b> haben Vorder- und Rückseite: beidseitig drucken (oder zwei Blätter).<button class="x" data-act="tipoff" aria-label="Hinweis schließen">✖</button></div>` : ""}
<details class="set"><summary>⚙️ Einstellungen für den Druck</summary>
<label>Überschrift oben auf jedem Blatt (z. B. Name der Gruppe)<input id="grp" value="${esc(cfg.group)}" placeholder="z. B. Seniorensport Dienstag"></label>
<label class="ck"><input type="checkbox" data-cfg="name"${cfg.name ? " checked" : ""}> Zeile für Name und Datum</label>
<label class="ck"><input type="checkbox" data-cfg="sol"${cfg.sol ? " checked" : ""}> Lösungen hinten anhängen (für die Leitung)</label>
<label class="ck"><input type="checkbox" data-cfg="big"${cfg.big ? " checked" : ""}> Größere Schrift</label>
<label class="ck"><input type="checkbox" data-cfg="skip"${cfg.skip ? " checked" : ""}> Bei „A bis Z“ die schweren Buchstaben Q, X, Y weglassen</label>
</details>
<div class="cats"><button class="chip${ST.cat === "all" ? " on" : ""}" data-cat="all">Alle (${SHEETS.length})</button>${CATS.map(c => `<button class="chip${ST.cat === c[0] ? " on" : ""}" data-cat="${c[0]}">${c[1]} ${c[2]} (${SHEETS.filter(s => s.cat === c[0]).length})</button>`).join("")}</div>
<input id="q" class="search" type="search" placeholder="🔎 Suchen, z. B. Sudoku, Weihnachten, Nr. 12" value="${esc(QUERY)}">
<div class="grid">${list.map(s => `<div class="card"><button class="open" data-show="${s.id}"><span class="ic">${s.icon}</span><span class="tx"><small>Nr. ${numOf(s)} · ${catOf(s.cat)[2]}</small><b>${esc(s.title)}</b><span>${esc(s.desc)}</span></span></button><button class="add${inMappe(s.id) ? " on" : ""}" data-add="${s.id}" aria-label="In die Mappe">${inMappe(s.id) ? "✓" : "＋"}</button></div>`).join("") || "<p>Nichts gefunden.</p>"}</div>
<footer>Lernspiele für Senioren · kostenlos · Inhalte werden auf diesem Gerät erzeugt, nichts wird verschickt.</footer>${bar()}`;
}
function showHtml() {
  const s = byId(VIEW.id), d = build(VIEW.id, VIEW.seed), inm = ST.mappe.find(m => m.id === s.id && m.seed === VIEW.seed);
  return `<div class="top"><button class="b2" data-go="list">⬅️ Zurück</button><span>Nr. ${numOf(s)}</span></div>
<h2 class="ttl">${s.icon} ${esc(s.title)}</h2>
<div class="acts"><button class="b1" data-act="print1">🖨️ Drucken / PDF</button>${s.fix ? "" : '<button class="b2" data-act="reseed">🔀 Neue Variante</button>'}<button class="b2${inm ? " on" : ""}" data-act="addcur">${inm ? "✓ In der Mappe" : "➕ In die Mappe"}</button></div>
<div class="pv">${d.pages}${ST.cfg.sol && d.sol ? solSection([d.sol]) : ""}</div>${bar()}`;
}
function mappeHtml() {
  return `<div class="top"><button class="b2" data-go="list">⬅️ Zurück</button><span>Mappe</span></div>
<h2 class="ttl">📁 Meine Mappe</h2>
<p class="hint">Mehrere Blätter auf einmal drucken – zum Beispiel alles für die nächste Gruppenstunde. Die Lösungen kommen gesammelt ans Ende.</p>
${ST.mappe.length ? `<ol class="mlist">${ST.mappe.map((m, i) => { const s = byId(m.id); return s ? `<li><span>${s.icon} <b>Nr. ${numOf(s)}</b> ${esc(s.title)}</span><span class="mb"><button data-mv="${i},-1" aria-label="Nach oben">▲</button><button data-mv="${i},1" aria-label="Nach unten">▼</button><button data-see="${i}" aria-label="Ansehen">👁️</button><button data-del="${i}" aria-label="Entfernen">✖</button></span></li>` : ""; }).join("")}</ol>
<div class="acts"><button class="b1" data-act="printall">🖨️ Alles drucken / PDF</button><button class="b2" data-act="clear">🗑️ Mappe leeren</button></div>` : `<p class="hint">Die Mappe ist leer. Tippen Sie in der Liste auf <b>＋</b> neben einem Blatt – oder lassen Sie sich überraschen:</p>`}
<div class="acts"><button class="b2" data-act="surprise">🎲 Überraschungs-Mappe (6 Blätter)</button></div>
${ST.mappe.length ? `<details class="set"><summary>👁️ Vorschau der ganzen Mappe</summary><div class="pv">${docFor(ST.mappe)}</div></details>` : ""}`;
}
function fitPreview() {
  document.querySelectorAll(".pv").forEach(pv => { const w = pv.clientWidth || innerWidth; pv.style.zoom = Math.min(1, (w - 4) / 794).toFixed(3); });
}
function surprise() {
  const cats = ["abc", "mem", "wort", "samm", "sprache", "raetsel", "wissen", "zahl", "konz"].sort(() => Math.random() - .5).slice(0, 6);
  cats.forEach(c => { const pool = SHEETS.filter(s => s.cat === c && !inMappe(s.id)); if (pool.length) ST.mappe.push({ id: pool[Math.floor(Math.random() * pool.length)].id, seed: newSeed() }); });
  save(); VIEW = { v: "mappe" }; render(); scrollTo(0, 0);
}

/* ---------- Bedienung ---------- */
document.addEventListener("click", e => {
  const t = e.target.closest("button"); if (!t) return;
  const d = t.dataset;
  if (d.cat) { ST.cat = d.cat; save(); render(); }
  else if (d.show) { VIEW = { v: "show", id: d.show, seed: (ST.mappe.find(m => m.id === d.show) || {}).seed || newSeed() }; render(); scrollTo(0, 0); }
  else if (d.add) { const i = ST.mappe.findIndex(m => m.id === d.add); if (i >= 0) ST.mappe.splice(i, 1); else ST.mappe.push({ id: d.add, seed: newSeed() }); save(); const y = scrollY; render(); scrollTo(0, y); }
  else if (d.go) { VIEW = { v: d.go }; render(); scrollTo(0, 0); }
  else if (d.mv) { const [i, k] = d.mv.split(",").map(Number), j = i + k; if (j >= 0 && j < ST.mappe.length) { [ST.mappe[i], ST.mappe[j]] = [ST.mappe[j], ST.mappe[i]]; save(); render(); } }
  else if (d.del) { ST.mappe.splice(+d.del, 1); save(); render(); }
  else if (d.see) { const m = ST.mappe[+d.see]; VIEW = { v: "show", id: m.id, seed: m.seed }; render(); scrollTo(0, 0); }
  else if (d.act === "tipoff") { ST.tip = false; save(); render(); }
  else if (d.act === "reseed") { const m = ST.mappe.find(x => x.id === VIEW.id && x.seed === VIEW.seed); VIEW.seed = newSeed(); if (m) { m.seed = VIEW.seed; save(); } render(); }
  else if (d.act === "addcur") { const i = ST.mappe.findIndex(m => m.id === VIEW.id && m.seed === VIEW.seed); if (i >= 0) ST.mappe.splice(i, 1); else ST.mappe.push({ id: VIEW.id, seed: VIEW.seed }); save(); render(); }
  else if (d.act === "print1") { const s = byId(VIEW.id); doPrint([{ id: VIEW.id, seed: VIEW.seed }], `Lernspiele-${numOf(s)}-${s.title.replace(/[^A-Za-zÄÖÜäöüß0-9]+/g, "-")}`); }
  else if (d.act === "printall") doPrint(ST.mappe, `Lernspiele-Mappe-${today()}`);
  else if (d.act === "clear") { if (d.sure) { ST.mappe = []; save(); render(); } else { d.sure = "1"; t.textContent = "❗ Wirklich leeren? Nochmal tippen"; } }
  else if (d.act === "surprise") surprise();
});
document.addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.cfg) { ST.cfg[t.dataset.cfg] = t.checked; save(); }
  if (t.id === "grp") { ST.cfg.group = t.value.slice(0, 60); save(); }
});
document.addEventListener("input", e => {
  if (e.target.id === "q") { QUERY = e.target.value; const pos = e.target.selectionStart; render(); const q = $("#q"); q.focus(); q.setSelectionRange(pos, pos); }
});
addEventListener("resize", fitPreview);
addEventListener("popstate", () => { if (VIEW.v !== "list") { VIEW = { v: "list" }; render(); history.pushState(null, ""); } });
history.pushState(null, "");
render();
