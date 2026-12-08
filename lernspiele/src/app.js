/* ======================= LERNSPIELE FÜR SENIOREN: OBERFLÄCHE =======================
   Speicher: localStorage „denksport_v1“ = {cfg:{group,name,sol,big,skip}, mappe:[{id,seed}], cat, tip}
   Drucken: Blätter werden in #print geschrieben, dann window.print() → „Als PDF speichern“. */

const APP_VER = "1.5"; // Versionsnummer – bei jeder Änderung erhöhen (wird oben, unten und in den Einstellungen angezeigt)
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
/* Drucken (Fix 08.12.2026, Nutzer: „Drucker nicht gefunden, geschlossen – danach öffnet sich nichts mehr“):
   Chrome sperrt window.print() nach einem abgebrochenen Druck für 2 s, bei jedem weiteren Abbruch doppelt so lange (bis 32 s).
   Darum: print() sofort im Tippen aufrufen (nicht erst nach Schrift-Laden), prüfen ob das Druckfenster kam
   (beforeprint / Seite verliert Fokus) – sonst Hilfe-Fenster mit „Nochmal versuchen“ und Tipps zum Drucker. */
let PRINT_SEEN = false, LAST_PRINT = null;
const seen = () => { PRINT_SEEN = true; };
addEventListener("beforeprint", seen); addEventListener("blur", seen);
document.addEventListener("visibilitychange", () => { if (document.hidden) seen(); });
addEventListener("afterprint", () => { if (LAST_PRINT) document.title = "Lernspiele für Senioren"; });
function doPrint(list, name) {
  $("#print").innerHTML = docFor(list);
  document.title = name;
  LAST_PRINT = { list, name }; PRINT_SEEN = false; closeHelp();
  const t0 = Date.now();
  try { window.print(); } catch (e) { }
  if (Date.now() - t0 > 400) PRINT_SEEN = true; // Druckfenster hat die Seite angehalten = es war offen
  setTimeout(() => { if (!PRINT_SEEN && !document.hidden) printHelp(true); }, 1600);
}
let HELP_T = null;
function closeHelp() { const m = $("#modal"); if (m) m.remove(); clearInterval(HELP_T); }
function printHelp(failed) {
  closeHelp();
  const m = document.createElement("div"); m.id = "modal";
  m.innerHTML = `<div class="mbox">${failed ? `<h3>🖨️ Das Druckfenster ist nicht aufgegangen</h3>
<p>Nach dem <b>Schließen/Abbrechen</b> sperrt Chrome das Drucken für kurze Zeit – je öfter abgebrochen wurde, desto länger (bis zu einer halben Minute). Das ist kein Fehler der App.</p>
<p class="cd">⏳ Bitte noch <b id="cdn">30</b> Sekunden warten, dann:</p>
<button class="b1" data-act="reprint">🖨️ Nochmal versuchen</button>` : `<h3>🖨️ Hilfe zum Drucken</h3>`}
<h4>Drucker wird nicht gefunden?</h4>
<ul><li><b>Ist das Handy im WLAN?</b> Oben in der Handy-Leiste muss das WLAN-Zeichen (Fächer) zu sehen sein – steht dort nur „5G“, „LTE“ oder „4G“, ist das Handy im Mobilfunk und findet den Drucker zu Hause nicht. Dann WLAN einschalten.</li>
<li>Steht am Drucker „Tiefschlaf“: eine Taste am Drucker drücken, damit er aufwacht, dann nochmal drucken.</li>
<li>Handy und Drucker müssen im <b>gleichen WLAN</b> sein (Drucker kurz aus- und wieder einschalten hilft oft).</li>
<li>Android braucht einen <b>Druckdienst</b>: Handy-Einstellungen → „Verbundene Geräte“ → „Verbindungseinstellungen“ → <b>„Drucken“</b> → „Standard-Druckdienst“ einschalten. Findet der nichts, im Play Store das Druck-Plugin des Herstellers laden (z. B. „HP Print Service Plugin“, „Canon Print Service“, „Epson Print Enabler“, „Brother Print Service Plugin“) oder „Mopria Print Service“ – danach dort einschalten.</li>
<li>Danach im Druckfenster oben auf den Druckernamen tippen → „Alle Drucker …“ → Drucker auswählen.</li></ul>
<h4>Erst als PDF speichern (klappt immer)</h4>
<ul><li>Im Druckfenster oben auf den Druckernamen tippen → <b>„Als PDF speichern“</b> → runder PDF-Knopf. Die Datei liegt unter „Downloads“.</li>
<li>Das PDF kann man dann mit der App des Druckers drucken (z. B. HP Smart, Epson Smart Panel, Canon PRINT) oder per WhatsApp an jemanden mit Drucker schicken.</li></ul>
<button class="b2" data-act="helpclose">Schließen</button></div>`;
  document.body.appendChild(m);
  if (failed) { let n = 30; HELP_T = setInterval(() => { n--; const c = $("#cdn"); if (c) c.textContent = Math.max(0, n); if (n <= 0) { clearInterval(HELP_T); const p = $(".cd"); if (p) p.innerHTML = "✅ Jetzt sollte es klappen:"; } }, 1000); }
}
const today = () => new Date().toLocaleDateString("de-DE").replace(/\./g, "-");

/* ---------- Anzeige ---------- */
function render() {
  const app = $("#app");
  if (VIEW.v === "show") app.innerHTML = showHtml();
  else if (VIEW.v === "mappe") app.innerHTML = mappeHtml();
  else if (VIEW.v === "settings") app.innerHTML = settingsHtml();
  else app.innerHTML = listHtml();
  // auch Drucken über das Chrome-Menü (⋮ → Teilen → Drucken) druckt das geöffnete Blatt bzw. die Mappe
  $("#print").innerHTML = VIEW.v === "show" ? docFor([{ id: VIEW.id, seed: VIEW.seed }]) : VIEW.v === "mappe" && ST.mappe.length ? docFor(ST.mappe) : '<section class="pg"><h1>Bitte zuerst ein Blatt öffnen</h1><p>Auf der Startseite ein Blatt antippen und dann „🖨️ Drucken / PDF“.</p></section>';
  fitPreview();
}
const bar = () => `<div class="bar"><button class="b2" data-go="mappe">📁 Mappe <b>${ST.mappe.length}</b></button><button class="b2" data-act="surprise">🎲 Überraschungs-Mappe</button></div>`;
function listHtml() {
  const q = QUERY.trim().toLowerCase();
  const list = SHEETS.filter(s => (ST.cat === "all" || s.cat === ST.cat) && (!q || (s.title + " " + s.desc + " " + numOf(s)).toLowerCase().includes(q)));
  const cfg = ST.cfg;
  return `<header><div class="hrow"><h1>🧠 Lernspiele für Senioren</h1><button class="gear" data-go="settings" aria-label="Einstellungen">⚙️<span>Einstellungen</span></button></div><p>${SHEETS.length} Rätsel- und Spielblätter zum Ausdrucken – mit Lösungen. Jedes Blatt kann immer wieder neu gemischt werden. <span class="ver">Version ${APP_VER}</span></p></header>
<button class="share-home" data-act="share-wa">💬 App per WhatsApp an andere schicken</button>
${ST.tip ? `<div class="tip"><b>So wird ein PDF daraus:</b> Blatt ansehen → <b>🖨️ Drucken / PDF</b> → im Fenster oben bei „Drucker“ <b>„Als PDF speichern“</b> wählen → runder PDF-Knopf. Die Datei liegt dann unter „Downloads“. Oder gleich einen Drucker wählen.<br><b>Gedächtnis-Blätter</b> haben Vorder- und Rückseite: beidseitig drucken (oder zwei Blätter).<button class="x" data-act="tipoff" aria-label="Hinweis schließen">✖</button></div>` : ""}
<div class="cats"><button class="chip${ST.cat === "all" ? " on" : ""}" data-cat="all">Alle (${SHEETS.length})</button>${CATS.map(c => `<button class="chip${ST.cat === c[0] ? " on" : ""}" data-cat="${c[0]}">${c[1]} ${c[2]} (${SHEETS.filter(s => s.cat === c[0]).length})</button>`).join("")}</div>
<input id="q" class="search" type="search" placeholder="🔎 Suchen, z. B. Sudoku, Weihnachten, Nr. 12" value="${esc(QUERY)}">
<div class="grid">${list.map(s => `<div class="card"><button class="open" data-show="${s.id}"><span class="ic">${s.icon}</span><span class="tx"><small>Nr. ${numOf(s)} · ${catOf(s.cat)[2]}</small><b>${esc(s.title)}</b><span>${esc(s.desc)}</span></span></button><button class="add${inMappe(s.id) ? " on" : ""}" data-add="${s.id}" aria-label="In die Mappe">${inMappe(s.id) ? "✓" : "＋"}</button></div>`).join("") || "<p>Nichts gefunden.</p>"}</div>
<footer>Lernspiele für Senioren · Version ${APP_VER} · kostenlos · Inhalte werden auf diesem Gerät erzeugt, nichts wird verschickt.</footer>${bar()}`;
}
/* Einstellungen (Wunsch 08.12.2026: „Einstellungsknopf, wo ich auch die App per WhatsApp teilen kann“) */
function settingsHtml() {
  const cfg = ST.cfg;
  return `<div class="top"><button class="b2" data-go="list">⬅️ Zurück</button><span></span></div>
<h2 class="ttl">⚙️ Einstellungen</h2>
<div class="set sbox"><h3>📲 App weitergeben</h3><p class="hint">Schicken Sie die Lernspiele an Familie, Freunde oder andere Übungsleiter. „Per WhatsApp“ öffnet direkt WhatsApp mit Ihrer Kontaktliste.</p>
<div class="approw"><button class="b2 wa" data-act="share-wa">💬 Per WhatsApp schicken</button><button class="b2" data-act="share">📤 Anders teilen</button></div>
<p class="link">${WEB_URL}</p></div>
${isApp() ? "" : `<div class="set sbox"><h3>📱 Als App auf dem Handy</h3><p class="hint">Mit eigenem Symbol auf dem Startbildschirm – funktioniert auch ohne Internet.</p><div class="approw"><button class="b2" data-act="install">📲 Als App installieren</button></div>
${SHOW_INST ? `<div class="tip">${PROMPT ? "" : "<b>So wird es eine App:</b> In Chrome oben rechts auf <b>⋮</b> tippen → <b>„App installieren“</b> (oder „Zum Startbildschirm hinzufügen“). Danach ist „Lernspiele“ mit eigenem Symbol auf dem Startbildschirm und funktioniert auch ohne Internet."}<button class="x" data-act="instoff" aria-label="Hinweis schließen">✖</button></div>` : ""}</div>`}
<div class="set sbox"><h3>🖨️ Drucken</h3>
<label>Überschrift oben auf jedem Blatt (z. B. Name der Gruppe)<input id="grp" value="${esc(cfg.group)}" placeholder="z. B. Seniorensport Dienstag"></label>
<label class="ck"><input type="checkbox" data-cfg="name"${cfg.name ? " checked" : ""}> Zeile für Name und Datum</label>
<label class="ck"><input type="checkbox" data-cfg="sol"${cfg.sol ? " checked" : ""}> Lösungen hinten anhängen (für die Leitung)</label>
<label class="ck"><input type="checkbox" data-cfg="big"${cfg.big ? " checked" : ""}> Größere Schrift</label>
<label class="ck"><input type="checkbox" data-cfg="skip"${cfg.skip ? " checked" : ""}> Bei „A bis Z“ die schweren Buchstaben Q, X, Y weglassen</label>
<div class="approw"><button class="b2" data-act="help">❓ Hilfe zum Drucken</button>${ST.tip ? "" : '<button class="b2" data-act="tipon">💡 PDF-Hinweis wieder zeigen</button>'}</div></div>
<div class="set sbox"><h3>ℹ️ Über die App</h3><p class="hint">Lernspiele für Senioren · kostenlos, ohne Anmeldung und ohne Werbung. Die Blätter werden auf diesem Gerät erzeugt, es wird nichts verschickt. Idee: Hans-Jürgen S. · Umsetzung: Claude (Anthropic).</p><p class="ver big">Version ${APP_VER}</p></div>`;
}
function showHtml() {
  const s = byId(VIEW.id), d = build(VIEW.id, VIEW.seed), inm = ST.mappe.find(m => m.id === s.id && m.seed === VIEW.seed);
  return `<div class="top"><button class="b2" data-go="list">⬅️ Zurück</button><span>Nr. ${numOf(s)}</span></div>
<h2 class="ttl">${s.icon} ${esc(s.title)}</h2>
<div class="acts"><button class="b1" data-act="print1">🖨️ Drucken / PDF</button><button class="b2" data-act="help">❓ Hilfe</button>${s.fix ? "" : '<button class="b2" data-act="reseed">🔀 Neue Variante</button>'}<button class="b2${inm ? " on" : ""}" data-act="addcur">${inm ? "✓ In der Mappe" : "➕ In die Mappe"}</button></div>
<p class="phint">Kommt nach dem Tippen nichts? Nach „Abbrechen“ sperrt Chrome das Drucken kurz – bis zu einer halben Minute. Einfach etwas warten und nochmal tippen.</p>
<div class="pv">${d.pages}${ST.cfg.sol && d.sol ? solSection([d.sol]) : ""}</div>${bar()}`;
}
function mappeHtml() {
  return `<div class="top"><button class="b2" data-go="list">⬅️ Zurück</button><span>Mappe</span></div>
<h2 class="ttl">📁 Meine Mappe</h2>
<p class="hint">Mehrere Blätter auf einmal drucken – zum Beispiel alles für die nächste Gruppenstunde. Die Lösungen kommen gesammelt ans Ende.</p>
${ST.mappe.length ? `<ol class="mlist">${ST.mappe.map((m, i) => { const s = byId(m.id); return s ? `<li><span>${s.icon} <b>Nr. ${numOf(s)}</b> ${esc(s.title)}</span><span class="mb"><button data-mv="${i},-1" aria-label="Nach oben">▲</button><button data-mv="${i},1" aria-label="Nach unten">▼</button><button data-see="${i}" aria-label="Ansehen">👁️</button><button data-del="${i}" aria-label="Entfernen">✖</button></span></li>` : ""; }).join("")}</ol>
<div class="acts"><button class="b1" data-act="printall">🖨️ Alles drucken / PDF</button><button class="b2" data-act="help">❓ Hilfe</button><button class="b2" data-act="clear">🗑️ Mappe leeren</button></div>` : `<p class="hint">Die Mappe ist leer. Tippen Sie in der Liste auf <b>＋</b> neben einem Blatt – oder lassen Sie sich überraschen:</p>`}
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

/* ---------- Als App installieren + weitergeben ---------- */
const WEB_URL = "https://onkelstuka-droid.github.io/Lern-App-Klasse-1-6/lernspiele/";
let PROMPT = null, SHOW_INST = false;
const isApp = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); PROMPT = e; });
addEventListener("appinstalled", () => { PROMPT = null; SHOW_INST = false; toast("✅ Installiert – „Lernspiele“ ist jetzt auf dem Startbildschirm."); render(); });
async function install() {
  if (PROMPT) { PROMPT.prompt(); try { await PROMPT.userChoice; } catch (e) { } PROMPT = null; return; }
  SHOW_INST = true; render();
}
const shareMsg = () => `Hallo! 👋 Hier sind die „Lernspiele für Senioren“ – über 270 Rätsel- und Spielblätter zum Ausdrucken (Stadt–Land–Fluss, Gedächtnis, Wörter bilden, Sudoku, Quiz …), mit Lösungen. Kostenlos, ohne Anmeldung, ohne Werbung:

${WEB_URL}

📲 Als App: Link in Chrome öffnen → oben ⋮ → „App installieren“.`;
/* Direkt in WhatsApp (Kontaktliste), NICHT über die Internetseite wa.me:
   Android: intent://-Link mit Paket com.whatsapp → öffnet WhatsApp „Senden an …“; nur wenn WhatsApp fehlt, nimmt Chrome die Ersatz-Seite.
   Andere Geräte: whatsapp://send, nach 1,5 s wa.me, falls die Seite noch sichtbar ist. */
function shareWhatsApp() {
  const t = encodeURIComponent(shareMsg()), web = "https://wa.me/?text=" + t, app = "whatsapp://send?text=" + t;
  if (/Android/i.test(navigator.userAgent)) { location.href = `intent://send?text=${t}#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url=${encodeURIComponent(web)};end`; return; }
  let left = false; const hid = () => { if (document.hidden) left = true; };
  document.addEventListener("visibilitychange", hid);
  location.href = app;
  setTimeout(() => { document.removeEventListener("visibilitychange", hid); if (!left && !document.hidden) window.open(web, "_blank"); }, 1500);
}
async function shareOther() {
  const text = shareMsg();
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); toast("Nachricht kopiert – jetzt z. B. in WhatsApp oder eine SMS einfügen."); } catch (e) { toast("Bitte den Link abschreiben: " + WEB_URL); }
}
function toast(msg) {
  let el = $("#toast"); if (!el) { el = document.createElement("div"); el.id = "toast"; document.body.appendChild(el); }
  el.textContent = msg; el.className = "show"; clearTimeout(toast.t); toast.t = setTimeout(() => el.className = "", 4000);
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
  else if (d.act === "install") install();
  else if (d.act === "help") printHelp(false);
  else if (d.act === "tipon") { ST.tip = true; save(); render(); }
  else if (d.act === "helpclose") closeHelp();
  else if (d.act === "reprint") { if (LAST_PRINT) doPrint(LAST_PRINT.list, LAST_PRINT.name); }
  else if (d.act === "instoff") { SHOW_INST = false; render(); }
  else if (d.act === "share-wa") shareWhatsApp();
  else if (d.act === "share") shareOther();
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
