/* ======================= KOPF-FIT =======================
   Gedächtnistraining für ältere Menschen. Speicher: localStorage „kopffit_v1“, Fotos „kopffit_fotos“, Ausmalbilder „kopffit_mal“.
   Gleiche Internet-Adresse wie Lern-App, Vokabelheft, Schichtplaner → nur eigene Namen „kopffit_*“ benutzen! */
"use strict";
const APP_VER = "1.0";
const STORE = "kopffit_v1", PHOTO_KEY = "kopffit_fotos", MAL_KEY = "kopffit_mal";
const WEB_URL = "https://onkelstuka-droid.github.io/Lern-App-Klasse-1-6/kopf-fit/";

/* ---------- Speicher ---------- */
function loadS() {
  let o = {};
  try { const r = localStorage.getItem(STORE); if (r) o = JSON.parse(r) || {}; } catch (e) { o = {}; }
  o.name = o.name || ""; o.anrede = o.anrede || "sie";
  o.set = Object.assign({ size: 1, auto: true, opts: true, rate: 0.9, sfx: true, mic: true, diff: "auto", len: "normal", voice: "" }, o.set || {});
  o.lvl = o.lvl || {}; o.hist = o.hist || {}; o.days = o.days || {}; o.garden = o.garden || []; o.stats = o.stats || {}; o.seen = o.seen || {};
  return o;
}
let S = loadS();
function save() {
  const t = dayNum();
  for (const k in S.seen) if (t - S.seen[k] > 40) delete S.seen[k];
  try { localStorage.setItem(STORE, JSON.stringify(S)); } catch (e) { toast("Speichern hat nicht geklappt."); }
}
const A = (sie, du) => (S.anrede === "du" ? du : sie);

/* ---------- Datum ---------- */
const pad2 = n => String(n).padStart(2, "0");
const dayStr = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const dayNum = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
const dateLong = (d = new Date()) => `${TAGE[(d.getDay() + 6) % 7]}, ${d.getDate()}. ${MONATE[d.getMonth()]} ${d.getFullYear()}`;
function season(d = new Date()) { const m = d.getMonth(); return m >= 2 && m <= 4 ? ["Frühling", "🌷"] : m >= 5 && m <= 7 ? ["Sommer", "☀️"] : m >= 8 && m <= 10 ? ["Herbst", "🍂"] : ["Winter", "❄️"]; }
function hello() { const h = new Date().getHours(); return h < 11 ? "Guten Morgen" : h < 18 ? "Guten Tag" : "Guten Abend"; }
function trainStreak() { let n = 0, d = new Date(); if (!(S.days[dayStr(d)] || {}).done) d.setDate(d.getDate() - 1); while ((S.days[dayStr(d)] || {}).done) { n++; d.setDate(d.getDate() - 1); } return n; }

/* ---------- kleine Helfer ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const plain = s => String(s).replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, " ").trim();
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => (t.hidden = true), 3200); }
function lev(a, b) {
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
function ask(msg, ok = "Ja", cancel = "Nein", icon = "🌷") {
  return new Promise(res => {
    const d = document.createElement("div");
    d.className = "modal";
    d.innerHTML = `<div class="modal-box"><div class="m-ico">${icon}</div><div class="m-msg">${msg}</div><div class="m-btns"><button class="btn ghost" data-m="0">${cancel}</button><button class="btn" data-m="1">${ok}</button></div></div>`;
    d.addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (b || e.target === d) { e.stopPropagation(); d.remove(); res(!!b && b.dataset.m === "1"); } });
    document.body.appendChild(d);
  });
}
function applySize() { document.documentElement.style.setProperty("--fs", [1, 1.15, 1.3][S.set.size] || 1); }

/* ======================= VORLESEN ======================= */
let VOICES = [];
function loadVoices() { try { VOICES = (speechSynthesis.getVoices() || []).filter(v => /^de/i.test(v.lang)); } catch (e) { VOICES = []; } }
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", loadVoices); }
function pickVoice() {
  const own = S.set.voice && VOICES.find(v => v.name === S.set.voice);
  if (own) return own;
  const nice = v => /google|natural|enhanced|premium|neural/i.test(v.name), de = VOICES.filter(v => /de[-_]DE/i.test(v.lang));
  return de.find(nice) || de[0] || VOICES.find(nice) || VOICES[0] || null;
}
function speechText(s) {
  return plain(s).replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}️‍]/gu, "")
    .replace(/(\d),00 €/g, "$1 Euro").replace(/(\d),(\d\d) €/g, "$1 Euro $2").replace(/ €/g, " Euro").replace(/·/g, " mal ").replace(/ − /g, " minus ").replace(/ \+ /g, " plus ")
    .replace(/„|“|"/g, "").replace(/…/g, ", ").replace(/\s+/g, " ").replace(/\s+([,.?!])/g, "$1").replace(/,([,.?!])/g, "$1").replace(/([.?!]),/g, "$1").trim();
}
function say(text, rate = 1) {
  if (!text || !("speechSynthesis" in window)) return;
  const t = speechText(text);
  if (!/[\p{L}\p{N}]/u.test(t)) return;
  try {
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(t), v = pickVoice();
    if (v) u.voice = v;
    u.lang = v ? v.lang : "de-DE"; u.rate = S.set.rate * rate; u.pitch = 1;
    speechSynthesis.speak(u);
  } catch (e) {}
}
const stopSay = () => { try { speechSynthesis.cancel(); } catch (e) {} };

/* ======================= SPRACHERKENNUNG (wie Lern-App/Vokabelheft) ======================= */
function joinResults(results) {
  const parts = [];
  for (let i = 0; i < results.length; i++) {
    const t = String(results[i][0].transcript || "").trim();
    if (!t) continue;
    const last = parts.length ? parts[parts.length - 1].toLowerCase() : "";
    if (last && t.toLowerCase().startsWith(last)) parts[parts.length - 1] = t;
    else if (last && last.endsWith(t.toLowerCase())) continue;
    else parts.push(t);
  }
  return parts.join(" ");
}
function webDict() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  let rec = null;
  const h = {};
  return {
    onPartial(fn) { h.p = fn; }, onFinal(fn) { h.f = fn; }, onState(fn) { h.s = fn; },
    start() {
      return new Promise((ok, no) => {
        try {
          let reason = "stopped", full = "";
          rec = new SR(); rec.lang = "de-DE"; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 3;
          rec.onstart = () => ok();
          rec.onresult = e => { full = joinResults(e.results); const last = e.results[e.results.length - 1], alts = []; for (let i = 0; i < last.length; i++) alts.push(String(last[i].transcript || "")); h.alts = alts; h.p && h.p({ text: full }); };
          rec.onerror = e => { reason = e.error === "not-allowed" || e.error === "service-not-allowed" ? "not_granted" : e.error === "no-speech" || e.error === "aborted" ? "stopped" : "upstream_error"; if (reason !== "stopped") no({ code: reason }); };
          rec.onend = () => { rec = null; if (full) h.f && h.f({ text: full, alts: h.alts || [] }); h.s && h.s({ state: "idle", reason, heard: !!full }); };
          rec.start();
        } catch (e) { rec = null; no({ code: "unavailable" }); }
      });
    },
    stop() { try { rec && rec.stop(); } catch (e) {} }
  };
}
let DICT = null, MIC = null;
function initDict() {
  DICT = webDict();
  if (!DICT) return;
  DICT.onPartial(p => { const h = $("#heard"); if (h && MIC) h.innerHTML = `Ich höre: <b>${esc(p.text)}</b>`; });
  DICT.onFinal(f => { if (MIC && MIC.onText) MIC.onText(f.text, f.alts); });
  DICT.onState(s => {
    document.querySelectorAll(".mic.on").forEach(b => b.classList.remove("on"));
    if (MIC && !s.heard && s.reason === "stopped") { const h = $("#heard"); if (h) h.textContent = A("Ich habe nichts gehört. Bitte noch einmal auf 🎤 tippen und laut sprechen.", "Ich habe nichts gehört. Tippe nochmal auf 🎤 und sprich laut."); }
    MIC = null;
  });
}
async function listen(btn, onText) {
  if (!DICT) return;
  if (MIC) { DICT.stop(); return; }
  stopSay();
  MIC = { btn, onText };
  btn.classList.add("on");
  const h = $("#heard"); if (h) h.textContent = "Ich höre zu …";
  try { await DICT.start(); }
  catch (e) { btn.classList.remove("on"); MIC = null; toast(e && e.code === "not_granted" ? "Bitte das Mikrofon erlauben (Schloss-Symbol oben in der Adresszeile)." : "Die Spracherkennung klappt gerade nicht. Ist das Internet an?"); }
}
const ZW = { eins: 1, zwei: 2, drei: 3, vier: 4, fünf: 5, sechs: 6, sieben: 7, acht: 8, neun: 9, zehn: 10, elf: 11, zwölf: 12, zwanzig: 20, fünfundzwanzig: 25 };
const normDe = s => String(s).toLowerCase().replace(/[.,!?;:"„“”'’…()]/g, " ").replace(/-/g, " ").replace(/\s+/g, " ").trim().split(" ").map(w => (ZW[w] != null ? String(ZW[w]) : w)).join(" ");
const FILL = new Set("der die das den dem des ein eine einen einem ist es sind ich glaube äh ähm hm ja ok und mit aus im in um".split(" "));
function speechMatch(heard, answers) {
  const h = normDe(heard), toks = h.split(" ").filter(w => !FILL.has(w));
  for (const a of answers) {
    const v = normDe(a), vt = v.split(" ").filter(w => !FILL.has(w)).join(" ");
    if (!v) continue;
    if ((" " + h + " ").includes(" " + v + " ") || (vt && (" " + toks.join(" ") + " ").includes(" " + vt + " "))) return true;
    if (!vt.includes(" ")) { for (const w of toks) { const tol = vt.length >= 9 ? 2 : vt.length >= 4 ? 1 : 0; if (lev(w, vt) <= tol) return true; } }
    else if (lev(toks.join(" "), vt) <= Math.floor(vt.length / 6)) return true;
  }
  return false;
}
const NW = [["siebzehn", 17], ["sechzehn", 16], ["dreizehn", 13], ["vierzehn", 14], ["fünfzehn", 15], ["achtzehn", 18], ["neunzehn", 19], ["zwanzig", 20], ["dreißig", 30], ["dreissig", 30], ["vierzig", 40], ["fünfzig", 50], ["sechzig", 60], ["siebzig", 70], ["achtzig", 80], ["neunzig", 90], ["hundert", "H"], ["tausend", "T"], ["zwölf", 12], ["sieben", 7], ["sechs", 6], ["eins", 1], ["eine", 1], ["ein", 1], ["zwei", 2], ["zwo", 2], ["drei", 3], ["vier", 4], ["fünf", 5], ["acht", 8], ["neun", 9], ["zehn", 10], ["elf", 11], ["null", 0], ["und", "U"]];
function wordsToInt(s) {
  let total = 0, cur = 0, any = false, i = 0;
  while (i < s.length) {
    const m = NW.find(([w]) => s.startsWith(w, i));
    if (!m) return null;
    i += m[0].length; any = true;
    const v = m[1];
    if (v === "U") continue;
    if (v === "H") cur = (cur || 1) * 100; else if (v === "T") { total += (cur || 1) * 1000; cur = 0; } else cur += v;
  }
  return any ? total + cur : null;
}
function parseSpokenNum(text) {
  const s = normDe(text);
  const dm = s.match(/\d+(?:[.,]\d+)?/);
  if (dm) return Number(dm[0].replace(",", "."));
  for (const w of s.split(" ")) { const n = wordsToInt(w); if (n !== null) return n; }
  return null;
}

/* ---------- Töne (sanft) ---------- */
let AC = null;
function tone(notes, type = "sine", gap = 0.1, len = 0.3, vol = 0.09) {
  if (!S.set.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime;
    notes.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * gap); g.gain.exponentialRampToValueAtTime(vol, t + i * gap + 0.03); g.gain.exponentialRampToValueAtTime(0.0001, t + i * gap + len);
      o.connect(g).connect(AC.destination); o.start(t + i * gap); o.stop(t + i * gap + len + 0.05);
    });
  } catch (e) {}
}
const okSound = () => tone([523, 659, 784]);
const hintSound = () => tone([440, 392], "sine", 0.16, 0.35, 0.05);
const doneSound = () => tone([523, 659, 784, 1047, 784, 1047], "sine", 0.14, 0.4, 0.07);

/* ======================= STUFEN ======================= */
function curLvl(area) {
  if (S.set.diff !== "auto") return { leicht: 1, mittel: 2, schwer: 3 }[S.set.diff] || 1;
  return S.lvl[area] || 1;
}
/* Ergebnis einer Aufgabe merken; Stufe passt sich an (8 von zuletzt 9 gleich richtig → schwerer, 3 von 6 falsch → leichter) */
function record(t, ok) {
  const st = (S.stats[t.area] = S.stats[t.area] || { n: 0, ok: 0 });
  st.n++; if (ok) st.ok++;
  const day = (S.days[dayStr()] = S.days[dayStr()] || { n: 0, ok: 0 });
  day.n++; if (ok) day.ok++;
  const h = (S.hist[t.area] = S.hist[t.area] || []);
  h.push(ok ? 1 : 0); if (h.length > 12) h.shift();
  let change = 0;
  if (S.set.diff === "auto") {
    const l = S.lvl[t.area] || 1, last9 = h.slice(-9), last6 = h.slice(-6);
    if (l < 3 && last9.length >= 9 && last9.reduce((a, b) => a + b, 0) >= 8) { S.lvl[t.area] = l + 1; S.hist[t.area] = []; change = 1; }
    else if (l > 1 && last6.length >= 6 && last6.reduce((a, b) => a + b, 0) <= 3) { S.lvl[t.area] = l - 1; S.hist[t.area] = []; change = -1; }
  }
  save();
  return change;
}

/* ======================= FOTOS (freiwillig) ======================= */
function photos() { try { return JSON.parse(localStorage.getItem(PHOTO_KEY) || "[]") || []; } catch (e) { return []; } }
function storePhotos(p) { try { localStorage.setItem(PHOTO_KEY, JSON.stringify(p)); return true; } catch (e) { toast("Der Speicher ist voll – bitte ein Foto löschen."); return false; } }
function shrinkImage(file, max = 560) {
  return new Promise((ok, no) => {
    const url = URL.createObjectURL(file), img = new Image();
    img.onload = () => { const k = Math.min(1, max / Math.max(img.width, img.height)), c = document.createElement("canvas"); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext("2d").drawImage(img, 0, 0, c.width, c.height); URL.revokeObjectURL(url); ok(c.toDataURL("image/jpeg", 0.78)); };
    img.onerror = () => { URL.revokeObjectURL(url); no(); };
    img.src = url;
  });
}

/* ======================= ANSICHTEN ======================= */
let VIEW = { v: "home" };
const app = () => $("#app");
function go(v, extra = {}) {
  stopSay();
  if (VIEW.v === "home" && v !== "home") history.pushState({ k: 1 }, "");
  VIEW = Object.assign({ v }, extra);
  render(); scrollTo(0, 0);
}
function goHome() { if (history.state && history.state.k) history.back(); else { VIEW = { v: "home" }; render(); } }
addEventListener("popstate", () => {
  if (SES) { history.pushState({ k: 1 }, ""); quitSession(); return; }
  if (MAL && malLeave) malLeave();
  VIEW = { v: "home" }; render();
});
function render() {
  applySize();
  document.body.dataset.v = VIEW.v;
  if (!S.started) return renderWelcome();
  ({ home: renderHome, area: renderAreas, garden: renderGarden, set: renderSet, stats: renderStats, malwahl: renderMalWahl, mal: renderMal, result: renderResult }[VIEW.v] || renderHome)();
}

/* ---------- Willkommen ---------- */
function renderWelcome() {
  document.body.dataset.v = "welcome";
  app().innerHTML = `<div class="page welcome">
    <div class="logo">🌷</div><h1>Willkommen bei Kopf-Fit!</h1>
    <p class="lead">Jeden Tag ein paar kleine Aufgaben – für einen wachen, fitten Kopf.</p>
    <label class="lbl">Wie heißen Sie? <small>(Vorname, freiwillig)</small></label>
    <input id="wName" class="inp" maxlength="30" autocomplete="off" value="${esc(S.name)}" placeholder="z. B. Erika">
    <label class="lbl">Wie möchten Sie angesprochen werden?</label>
    <div class="seg"><button class="${S.anrede === "sie" ? "on" : ""}" data-w-anr="sie">Mit „Sie“</button><button class="${S.anrede === "du" ? "on" : ""}" data-w-anr="du">Mit „Du“</button></div>
    <label class="lbl">Schriftgröße</label>
    <div class="seg">${["Normal", "Groß", "Sehr groß"].map((n, i) => `<button class="${S.set.size === i ? "on" : ""}" data-w-size="${i}" style="font-size:${[1, 1.15, 1.3][i]}em">${n}</button>`).join("")}</div>
    <button class="btn big" data-act="w-go">Los geht's ▶</button>
    <p class="note">Alles bleibt auf diesem Gerät. Keine Anmeldung, keine Werbung.</p>
  </div>`;
}

/* ---------- Startseite ---------- */
function weekHtml() {
  const d = new Date(), mon = new Date(d); mon.setDate(d.getDate() - ((d.getDay() + 6) % 7));
  return `<div class="week">${TAGE.map((t, i) => { const x = new Date(mon); x.setDate(mon.getDate() + i); const k = dayStr(x), done = (S.days[k] || {}).done, today = k === dayStr(); return `<div class="wd${today ? " today" : ""}${done ? " done" : ""}"><span>${t.slice(0, 2)}</span><b>${done ? (S.garden.find(g => g.d === k) || {}).f || "🌼" : today ? "○" : "·"}</b></div>`; }).join("")}</div>`;
}
function greetText() { const [sn] = season(); return `${hello()}${S.name ? ", " + S.name : ""}! Heute ist ${dateLong()}. Es ist ${sn}.`; }
function renderHome() {
  const [sn, se] = season(), today = S.days[dayStr()] || {}, st = trainStreak();
  app().innerHTML = `<div class="page home">
    <header class="hello"><div><h1>${hello()}${S.name ? ", " + esc(S.name) : ""}!</h1><div class="date">${dateLong()} · ${se} ${sn}</div></div><button class="icon-btn" data-act="greet" aria-label="Vorlesen">🔊</button></header>
    <button class="daily${today.done ? " done" : ""}" data-act="daily">
      <span class="d-ico">${today.done ? "✅" : "☀️"}</span>
      <span class="d-txt"><b>${today.done ? "Heute geschafft!" : "Heutiges Training"}</b><small>${today.done ? A("Noch eine Runde? Gerne!", "Noch eine Runde? Gerne!") : `${({ kurz: "ca. 5", normal: "ca. 10", lang: "ca. 15" })[S.set.len]} Minuten · ${A("Tippen Sie hier", "Tippe hier")}`}</small></span><span class="d-go">▶</span>
    </button>
    <section class="card"><div class="c-head"><b>Diese Woche</b>${st >= 2 ? `<span class="pill">🔥 ${st} Tage hintereinander</span>` : ""}</div>${weekHtml()}</section>
    <h2>Frei üben</h2>
    <div class="tiles">${AREAS.map(a => `<button class="tile" data-area="${a.id}" style="--c:${a.c}"><span class="t-ico">${a.i}</span><b>${a.n}</b><small>${a.d}</small></button>`).join("")}
      <button class="tile" data-act="malwahl" style="--c:#4a8f3c"><span class="t-ico">🎨</span><b>Ausmalen</b><small>Zur Entspannung</small></button></div>
    <div class="row2"><button class="btn soft" data-act="garden">🌷 Mein Garten <span class="pill">${S.garden.length}</span></button><button class="btn soft" data-act="set">⚙️ Einstellungen</button></div>
  </div>`;
}

/* ---------- Bereiche (nur über Startseite) ---------- */
function renderAreas() { renderHome(); }

/* ---------- Garten ---------- */
function renderGarden() {
  const g = S.garden, n = g.length;
  app().innerHTML = `<div class="page">
    <div class="bar"><button class="btn ghost sm" data-act="home">◀ Zurück</button><h1>🌷 Mein Garten</h1></div>
    <p class="lead">${n ? `Für jedes geschaffte Tagestraining wächst eine Blume. ${A("Ihr", "Dein")} Garten hat schon <b>${n}</b> ${n === 1 ? "Blume" : "Blumen"}.` : A("Noch ist der Garten leer. Nach jedem Tagestraining wächst hier eine Blume!", "Noch ist der Garten leer. Nach jedem Tagestraining wächst hier eine Blume!")}</p>
    <div class="garden">${g.map((x, i) => `<span class="fl" title="${esc(x.d)}" style="animation-delay:${Math.min(i, 30) * 0.03}s">${x.f}</span>`).join("")}${Array.from({ length: Math.max(0, 28 - n) }, () => `<span class="fl empty">·</span>`).join("")}</div>
    ${n >= 7 ? `<p class="center">🦋 ${n >= 30 ? "Ein wunderschöner, großer Garten!" : "Schon die Schmetterlinge kommen vorbei!"}</p>` : ""}
  </div>`;
}

/* ======================= ÜBEN ======================= */
let SES = null;
const PRAISE = ["Richtig!", "Sehr gut!", "Prima!", "Wunderbar!", "Genau so ist es!", "Ausgezeichnet!", "Gut gemacht!", "Sehr schön!"];
const FLOWERS = ["🌷", "🌻", "🌼", "🌸", "🌹", "🪻", "🌺", "💐"];
function dailyPlan() {
  const d = dayNum(), rot = ["wis", "lied", "auf", "log"];
  if (S.set.len === "kurz") return [["ged", 2], ["spr", 2], ["rech", 2], [rot[d % 4], 2]];
  if (S.set.len === "lang") return [["ged", 3], ["spr", 3], ["rech", 3], ["auf", 3], ["log", 3], ["wis", 3], ["lied", 2]];
  return [["ged", 3], ["spr", 3], ["rech", 3], ["auf", 2], ["log", 3], [d % 2 ? "wis" : "lied", 3]];
}
function startDaily() {
  const tasks = [];
  for (const [a, n] of dailyPlan()) tasks.push(...genBlock(a, n));
  save();
  openSession({ mode: "daily", tasks });
}
function startArea(id) { const tasks = genBlock(id, 6); save(); openSession({ mode: "area", area: id, tasks }); }
function openSession(o) {
  history.pushState({ k: 2 }, "");
  SES = Object.assign({ i: 0, res: [], up: [] }, o);
  VIEW = { v: "task" }; document.body.dataset.v = "task";
  showTask();
}
async function quitSession() {
  const ok = await ask(A("Training beenden?<br><small>Was Sie geschafft haben, bleibt gespeichert.</small>", "Training beenden?<br><small>Was du geschafft hast, bleibt gespeichert.</small>"), "Ja, beenden", "Weiter üben", "⏸️");
  if (!ok) return;
  stopSay(); if (MIC && DICT) DICT.stop();
  SES = null; VIEW = { v: "home" };
  history.go(-1);
  render();
}
const curT = () => SES.tasks[SES.i];
function optsSpeech(t) {
  if (!S.set.opts || t.layout === "grid" || t.layout === "big" || t.emo || !t.opts) return "";
  const o = t.opts.map(x => plain(x));
  return " " + o.slice(0, -1).join(", ") + " oder " + o[o.length - 1] + "?";
}
function showTask() {
  const t = curT(), ar = AREA[t.area], n = SES.tasks.length;
  t.wrong = 0; t.done = false;
  const pre = t.type === "choice" && t.pre && !t.preDone;
  app().innerHTML = `<div class="tv" style="--c:${ar.c}">
    <div class="tv-top"><button class="icon-btn" data-act="quit" aria-label="Beenden">✖</button><div class="prog"><i style="width:${(SES.i / n) * 100}%"></i></div><span class="cnt">${SES.i + 1} von ${n}</span></div>
    <div class="tv-area">${ar.i} ${ar.n}</div>
    <div class="tv-q"><div class="q">${pre ? t.pre.q : t.type === "merk" && !t.find ? t.q : t.type === "merk" ? t.q2 : t.q}</div><button class="icon-btn spk" data-act="repeat" aria-label="Vorlesen">🔊</button></div>
    <div class="tv-body" id="tb"></div>
    <div class="tv-fb" id="fb"></div>
  </div>`;
  ({ choice: renderChoice, memory: renderMemory, merk: renderMerk, trail: renderTrail, order: renderOrder, scramble: renderScramble }[t.type])(t);
  if (S.set.auto) speakTask();
}
function speakTask() {
  const t = curT();
  if (t.type === "choice" && t.pre && !t.preDone) return say(t.pre.say);
  if (t.type === "merk") return say(t.find || t.phase2 ? t.say2 : t.say);
  say(t.say + (t.type === "choice" ? optsSpeech(t) : ""));
}
function setFb(html, kind = "") { const f = $("#fb"); if (f) { f.className = "tv-fb show " + kind; f.innerHTML = html; } }
/* Aufgabe geschafft */
function solved(t, extra = "") {
  if (t.done) return; t.done = true;
  const ok = t.wrong === 0;
  SES.res.push({ area: t.area, ok });
  const ch = record(t, ok);
  if (ch > 0) SES.up.push(t.area);
  const p = ok ? PRAISE[Math.floor(Math.random() * PRAISE.length)] : t.wrong === 1 ? A("Richtig – gut, dass Sie es noch einmal versucht haben!", "Richtig – gut, dass du es noch einmal versucht hast!") : "Genau, so ist es!";
  okSound();
  const last = SES.i >= SES.tasks.length - 1;
  setFb(`<div class="fb-txt">✔ ${p}${extra ? `<div class="fb-x">${extra}</div>` : ""}</div><button class="btn big" data-act="next">${last ? "Fertig ✔" : "Weiter ▶"}</button>`, "ok");
  say(p + (extra ? " " + plain(extra) : ""));
  const b = $("#fb .btn"); if (b) setTimeout(() => b.scrollIntoView({ block: "nearest", behavior: "smooth" }), 60);
}
function nextTask() {
  stopSay();
  if (SES.i < SES.tasks.length - 1) { SES.i++; showTask(); scrollTo(0, 0); return; }
  const r = SES.res, mode = SES.mode, area = SES.area, up = SES.up;
  let flower = null;
  if (mode === "daily") {
    const day = (S.days[dayStr()] = S.days[dayStr()] || { n: 0, ok: 0 });
    if (!day.done) { day.done = true; flower = FLOWERS[S.garden.length % FLOWERS.length]; S.garden.push({ d: dayStr(), f: flower }); }
  }
  save();
  SES = null;
  history.replaceState({ k: 1 }, "");
  VIEW = { v: "result", mode, area, n: r.length, ok: r.filter(x => x.ok).length, flower, up };
  render(); scrollTo(0, 0);
}
function renderResult() {
  const v = VIEW;
  const upTxt = v.up.length ? `<p class="center small">⬆️ ${A("Das klappt so gut, dass es bei", "Das klappt so gut, dass es bei")} <b>${[...new Set(v.up)].map(a => AREA[a].n).join(", ")}</b> ab jetzt ein bisschen schwerer weitergeht.</p>` : "";
  app().innerHTML = `<div class="page result">
    <div class="r-big">${v.flower || "🌟"}</div>
    <h1>${v.mode === "daily" ? "Geschafft für heute!" : "Gut gemacht!"}</h1>
    <p class="lead">${A("Sie haben", "Du hast")} <b>${v.n} Aufgaben</b> gelöst${v.ok ? ` – <b>${v.ok}</b> davon gleich beim ersten Versuch` : ""}.</p>
    ${v.flower ? `<p class="center">In ${A("Ihrem", "deinem")} Garten ist eine neue Blume gewachsen. Jetzt sind es <b>${S.garden.length}</b>.</p>` : ""}
    ${upTxt}
    ${v.mode === "daily" ? `<p class="center">${A("Bis morgen! Schön, dass Sie dabei waren.", "Bis morgen! Schön, dass du dabei warst.")}</p>` : ""}
    <div class="col">
      ${v.mode === "area" ? `<button class="btn big" data-area="${v.area}">🔁 Noch eine Runde</button>` : ""}
      ${v.flower ? `<button class="btn soft" data-act="garden">🌷 Garten ansehen</button>` : ""}
      <button class="btn ${v.mode === "area" ? "soft" : "big"}" data-act="home">🏠 Zur Startseite</button>
    </div>
  </div>`;
  doneSound();
  say((v.mode === "daily" ? "Geschafft für heute! " : "Gut gemacht! ") + A(`Sie haben ${v.n} Aufgaben gelöst.`, `Du hast ${v.n} Aufgaben gelöst.`) + (v.flower ? A(" In Ihrem Garten ist eine neue Blume gewachsen.", " In deinem Garten ist eine neue Blume gewachsen.") : ""));
}

/* ---------- Antippen (choice) ---------- */
function renderChoice(t) {
  const tb = $("#tb");
  if (t.pre && !t.preDone) {
    tb.innerHTML = `<div class="tv-pic">${t.pre.html}</div><button class="btn big" data-act="pre-ok">${t.pre.btn} ✔</button>`;
    return;
  }
  const cls = t.layout === "grid" ? `opts grid c${t.cols || (t.opts.length > 6 ? 4 : t.opts.length > 4 ? 3 : 2)}${t.txt ? " txt" : ""}` : t.layout === "row" ? `opts row${t.emo ? " emo" : ""}` : t.layout === "big" ? "opts list bignums" : "opts list";
  const canMic = t.mic && DICT && S.set.mic;
  tb.innerHTML = `${t.pic ? `<div class="tv-pic">${t.pic}</div>` : ""}<div class="${cls}">${t.opts.map((o, i) => `<button class="opt" data-opt="${i}">${t.layout === "grid" || t.emo ? o : esc(o)}</button>`).join("")}</div>
    ${canMic ? `<div class="microw"><button class="mic" data-act="mic">🎤 ${A("Antwort sagen", "Antwort sagen")}</button><div id="heard" class="heard"></div></div>` : ""}`;
}
function choose(i) {
  const t = curT();
  if (t.done) return;
  const btns = document.querySelectorAll(".opt"), b = btns[i];
  if (!b || b.classList.contains("no")) return;
  if (i === t.a) { b.classList.add("yes"); document.querySelectorAll(".opt").forEach(x => x.classList.remove("show")); return solved(t, t.why || ""); }
  t.wrong++;
  b.classList.add("no"); b.classList.add("shake");
  hintSound();
  if (t.wrong === 1 && t.opts.length > 2) {
    const m = A("Nicht ganz – versuchen Sie es noch einmal.", "Nicht ganz – versuch es noch einmal.");
    setFb(`<div class="fb-txt">${m}</div>`, "hint"); say(m);
  } else {
    btns[t.a].classList.add("show");
    const sol = t.layout === "grid" ? "" : plain(t.ans || t.opts[t.a]);
    const m = sol ? `Die richtige Antwort ist: <b>${esc(sol)}</b>. ${A("Tippen Sie darauf.", "Tippe darauf.")}` : A("Das richtige Bild leuchtet jetzt grün. Tippen Sie darauf.", "Das richtige Bild leuchtet jetzt grün. Tippe darauf.");
    setFb(`<div class="fb-txt">${m}</div>`, "hint"); say(plain(m).replace(sol, t.ansSay || sol));
  }
}
function micAnswer(btn) {
  const t = curT();
  listen(btn, (text, alts) => {
    const all = [text, ...(alts || [])];
    let hit = -1;
    t.opts.forEach((o, i) => {
      if (hit >= 0) return;
      const p = plain(o), num = /^[\d\s,€.]+$/.test(p) ? Number(p.replace(/[^\d,]/g, "").replace(",", ".")) : null;
      if (num !== null && !isNaN(num)) { if (all.some(a => { const v = parseSpokenNum(a); return v !== null && Math.abs(v - num) < 0.001; })) hit = i; return; }
      const accept = [p, ...((t.alt && t.alt[p]) || [])];
      if (all.some(a => speechMatch(a, accept))) hit = i;
    });
    const h = $("#heard");
    if (hit >= 0) { if (h) h.innerHTML = `Ich habe verstanden: <b>${esc(text)}</b>`; choose(hit); }
    else if (h) h.innerHTML = `Ich habe „<b>${esc(text)}</b>“ verstanden. ${A("Bitte noch einmal sagen oder antippen.", "Sag es noch einmal oder tippe es an.")}`;
  });
}

/* ---------- Memory ---------- */
function renderMemory(t) {
  const cards = shuffle([...t.cards, ...t.cards]);
  t.st = { cards, open: [], got: new Set(), moves: 0, lock: false };
  const cols = cards.length <= 6 ? 3 : cards.length <= 12 ? 4 : 4;
  $("#tb").innerHTML = `<div class="memo c${cols}">${cards.map((e, i) => `<button class="mc" data-mc="${i}"><span class="f">${e}</span><span class="b">🌿</span></button>`).join("")}</div><div class="center small" id="mmoves"></div>`;
}
function memTap(i) {
  const t = curT(), s = t.st;
  if (s.lock || s.got.has(i) || s.open.includes(i) || t.done) return;
  const el = document.querySelector(`[data-mc="${i}"]`); el.classList.add("up");
  s.open.push(i);
  if (s.open.length < 2) return;
  s.moves++;
  const [a, b] = s.open;
  if (s.cards[a] === s.cards[b]) {
    s.got.add(a); s.got.add(b); s.open = [];
    [a, b].forEach(k => document.querySelector(`[data-mc="${k}"]`).classList.add("got"));
    tone([660, 880], "sine", 0.08, 0.25, 0.06);
    if (s.got.size === s.cards.length) { if (s.moves > t.cards.length * 2 + 1) t.wrong = 1; solved(t, `${A("Sie haben", "Du hast")} ${s.moves}-mal aufgedeckt.`); }
  } else {
    s.lock = true;
    setTimeout(() => { [a, b].forEach(k => document.querySelector(`[data-mc="${k}"]`).classList.remove("up")); s.open = []; s.lock = false; }, 1300);
  }
}

/* ---------- Merken und finden ---------- */
function renderMerk(t) {
  const tb = $("#tb");
  if (!t.find && !t.phase2) {
    tb.innerHTML = `<div class="list-note">${t.items.map(b => `<div class="ln"><span>${b.e}</span>${esc(b.n)}</div>`).join("")}</div><button class="btn big" data-act="merk-ok">${A("Ich habe es mir gemerkt", "Ich habe es mir gemerkt")} ✔</button>`;
    return;
  }
  const want = new Set(t.items.map(b => b.e));
  t.st = { got: new Set(), need: t.pool.map((b, i) => (want.has(b.e) ? i : -1)).filter(i => i >= 0) };
  const cols = t.cols || (t.pool.length <= 6 ? 3 : t.pool.length <= 8 ? 4 : t.pool.length <= 10 ? 5 : 4);
  tb.innerHTML = `<div class="opts grid c${cols}${t.find ? "" : " named"}">${t.pool.map((b, i) => `<button class="opt" data-mk="${i}">${b.e}${t.find ? "" : `<small>${esc(b.n)}</small>`}</button>`).join("")}</div>
    <div class="center small" id="mkleft">${t.find ? "" : `Noch ${t.st.need.length} Sachen finden`}</div>`;
}
function merkTap(i) {
  const t = curT(), s = t.st, b = document.querySelector(`[data-mk="${i}"]`);
  if (t.done || s.got.has(i) || b.classList.contains("no")) return;
  if (s.need.includes(i)) {
    s.got.add(i); b.classList.add("yes"); b.classList.remove("show"); tone([660, 880], "sine", 0.08, 0.25, 0.06);
    const left = s.need.length - s.got.size, l = $("#mkleft");
    if (l && !t.find) l.textContent = left ? `Noch ${left} ${left === 1 ? "Sache" : "Sachen"} finden` : "";
    if (!left) solved(t, t.find ? "" : "Alles gefunden!");
    return;
  }
  t.wrong++; b.classList.add("no", "shake"); hintSound();
  if (t.wrong >= 2) {
    s.need.filter(k => !s.got.has(k)).forEach(k => document.querySelector(`[data-mk="${k}"]`).classList.add("show"));
    const m = t.find ? A("Die richtigen Bilder leuchten jetzt grün.", "Die richtigen Bilder leuchten jetzt grün.") : A("Das war nicht dabei. Was noch fehlt, leuchtet jetzt grün – tippen Sie es an.", "Das war nicht dabei. Was noch fehlt, leuchtet jetzt grün – tipp es an.");
    setFb(`<div class="fb-txt">${m}</div>`, "hint"); say(m);
  } else {
    const m = t.find ? "Nicht ganz – schauen Sie noch einmal genau hin.".replace("schauen Sie", A("schauen Sie", "schau")) : A("Das stand nicht auf dem Zettel. Versuchen Sie es weiter!", "Das stand nicht auf dem Zettel. Versuch es weiter!");
    setFb(`<div class="fb-txt">${m}</div>`, "hint"); say(m);
  }
}

/* ---------- Der Reihe nach antippen ---------- */
function renderTrail(t) {
  const n = t.seq.length, cols = n <= 6 ? 3 : 4, rowsN = Math.ceil(n * 1.4 / cols);
  const cells = shuffle(Array.from({ length: cols * rowsN }, (_, i) => i)).slice(0, n);
  t.st = { next: 0, wrongHere: 0, pos: cells.map(c => ({ x: ((c % cols) + 0.5 + (Math.random() - 0.5) * 0.18) / cols * 100, y: (Math.floor(c / cols) + 0.5 + (Math.random() - 0.5) * 0.18) / rowsN * 100 })) };
  $("#tb").innerHTML = `<div class="trail" style="aspect-ratio:${cols}/${rowsN}"><svg viewBox="0 0 100 100" preserveAspectRatio="none"><polyline id="tline" points="" /></svg>${t.seq.map((s, i) => `<button class="tr" data-tr="${i}" style="left:${t.st.pos[i].x}%;top:${t.st.pos[i].y}%">${s}</button>`).join("")}</div>`;
}
function trailTap(i) {
  const t = curT(), s = t.st, b = document.querySelector(`[data-tr="${i}"]`);
  if (t.done || i < s.next) return;
  if (i === s.next) {
    b.classList.add("yes"); b.classList.remove("show"); s.next++; s.wrongHere = 0;
    $("#tline").setAttribute("points", s.pos.slice(0, s.next).map(p => `${p.x},${p.y}`).join(" "));
    tone([520 + s.next * 30], "sine", 0.05, 0.18, 0.05);
    const f = $("#fb"); if (f) f.className = "tv-fb";
    if (s.next === t.seq.length) solved(t);
    return;
  }
  t.wrong++; s.wrongHere++; b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); hintSound();
  const m = `${A("Gesucht ist", "Gesucht ist")} jetzt: <b>${t.seq[s.next]}</b>`;
  setFb(`<div class="fb-txt">${m}</div>`, "hint"); say("Gesucht ist jetzt: " + t.seq[s.next]);
  if (s.wrongHere >= 2) document.querySelector(`[data-tr="${s.next}"]`).classList.add("show");
}

/* ---------- Ablauf ordnen ---------- */
function renderOrder(t) {
  t.st = { next: 0, wrongHere: 0, mix: shuffle(t.steps.map((_, i) => i)) };
  $("#tb").innerHTML = `<ol class="slots">${t.steps.map((_, i) => `<li id="sl${i}"><span class="num">${i + 1}.</span><span class="sv">…</span></li>`).join("")}</ol>
    <div class="opts list steps">${t.st.mix.map(k => `<button class="opt" data-ord="${k}">${esc(t.steps[k])}</button>`).join("")}</div>`;
}
function orderTap(k) {
  const t = curT(), s = t.st, b = document.querySelector(`[data-ord="${k}"]`);
  if (t.done || b.classList.contains("used")) return;
  if (k === s.next) {
    b.classList.add("used"); b.classList.remove("show");
    const li = $("#sl" + k); li.classList.add("ok"); li.querySelector(".sv").textContent = t.steps[k];
    s.next++; s.wrongHere = 0; tone([620, 780], "sine", 0.08, 0.22, 0.05);
    const f = $("#fb"); if (f) f.className = "tv-fb";
    if (s.next === t.steps.length) solved(t, "");
    return;
  }
  t.wrong++; s.wrongHere++; b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); hintSound();
  const m = s.wrongHere >= 2 ? A("Das kommt später. Der nächste Schritt leuchtet jetzt grün.", "Das kommt später. Der nächste Schritt leuchtet jetzt grün.") : A("Das kommt später. Was kommt davor?", "Das kommt später. Was kommt davor?");
  if (s.wrongHere >= 2) document.querySelector(`[data-ord="${s.next}"]`).classList.add("show");
  setFb(`<div class="fb-txt">${m}</div>`, "hint"); say(m);
}

/* ---------- Buchstabensalat ---------- */
function renderScramble(t) {
  t.st = { pos: 0, wrongHere: 0, used: new Set() };
  $("#tb").innerHTML = `${t.pic ? `<div class="tv-pic"><div class="bigemo">${t.pic}</div></div>` : ""}
    <div class="word">${[...t.word].map((_, i) => `<span id="wl${i}">&nbsp;</span>`).join("")}</div>
    <div class="letters">${t.letters.map((c, i) => `<button class="lt" data-lt="${i}">${c}</button>`).join("")}</div>`;
}
function letterTap(i) {
  const t = curT(), s = t.st, b = document.querySelector(`[data-lt="${i}"]`);
  if (t.done || s.used.has(i)) return;
  if (t.letters[i] === t.word[s.pos]) {
    s.used.add(i); b.classList.add("used"); document.querySelectorAll(".lt.show").forEach(x => x.classList.remove("show"));
    $("#wl" + s.pos).textContent = t.word[s.pos]; s.pos++; s.wrongHere = 0;
    tone([600 + s.pos * 25], "sine", 0.05, 0.15, 0.05);
    const f = $("#fb"); if (f) f.className = "tv-fb";
    if (s.pos === t.word.length) { document.querySelector(".word").classList.add("ok"); solved(t, `Das Wort heißt: <b>${esc(t.ans)}</b>`); }
    return;
  }
  t.wrong++; s.wrongHere++; b.classList.add("shake"); setTimeout(() => b.classList.remove("shake"), 500); hintSound();
  if (s.wrongHere >= 2) {
    const k = t.letters.findIndex((c, j) => c === t.word[s.pos] && !s.used.has(j));
    if (k >= 0) document.querySelector(`[data-lt="${k}"]`).classList.add("show");
    setFb(`<div class="fb-txt">${A("Der nächste Buchstabe leuchtet jetzt grün.", "Der nächste Buchstabe leuchtet jetzt grün.")}</div>`, "hint");
  } else {
    const m = s.pos === 0 ? "Welcher Buchstabe steht am Anfang?" : "Welcher Buchstabe kommt als Nächstes?";
    setFb(`<div class="fb-txt">${m}</div>`, "hint"); say(m);
  }
}

/* ======================= EINSTELLUNGEN ======================= */
const segBtns = (key, list, cur) => `<div class="seg">${list.map(([v, n]) => `<button class="${String(cur) === String(v) ? "on" : ""}" data-set="${key}" data-val="${v}">${n}</button>`).join("")}</div>`;
const swBtn = (key, label) => `<button class="sw${S.set[key] ? " on" : ""}" data-sw="${key}"><span>${label}</span><i></i></button>`;
function renderSet() {
  const ph = photos();
  app().innerHTML = `<div class="page set">
    <div class="bar"><button class="btn ghost sm" data-act="home">◀ Zurück</button><h1>⚙️ Einstellungen</h1></div>
    <section class="card"><h3>👤 Persönlich</h3>
      <label class="lbl">Name</label><input id="sName" class="inp" maxlength="30" value="${esc(S.name)}" placeholder="Vorname">
      <label class="lbl">Anrede</label>${segBtns("anrede", [["sie", "Sie"], ["du", "Du"]], S.anrede)}
    </section>
    <section class="card"><h3>👓 Anzeige und Ton</h3>
      <label class="lbl">Schriftgröße</label>${segBtns("size", [[0, "Normal"], [1, "Groß"], [2, "Sehr groß"]], S.set.size)}
      ${swBtn("auto", "Aufgaben automatisch vorlesen")}${swBtn("opts", "Antworten mit vorlesen")}${swBtn("sfx", "Töne")}${DICT ? swBtn("mic", "Antworten auch sprechen 🎤") : ""}
      <label class="lbl">Sprechtempo</label>${segBtns("rate", [[0.75, "Langsam"], [0.9, "Normal"], [1.05, "Schneller"]], S.set.rate)}
      ${VOICES.length > 1 ? `<label class="lbl">Stimme</label><select id="sVoice" class="inp"><option value="">Automatisch</option>${VOICES.map(v => `<option ${v.name === S.set.voice ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select>` : ""}
      <button class="btn soft" data-act="test-voice">🔊 Probe hören</button>
    </section>
    <section class="card"><h3>☀️ Training</h3>
      <label class="lbl">Länge des Tagestrainings</label>${segBtns("len", [["kurz", "Kurz (5 Min.)"], ["normal", "Normal (10 Min.)"], ["lang", "Lang (15 Min.)"]], S.set.len)}
      <label class="lbl">Schwierigkeit</label>${segBtns("diff", [["auto", "Passt sich an"], ["leicht", "Leicht"], ["mittel", "Mittel"], ["schwer", "Schwer"]], S.set.diff)}
      <p class="note">„Passt sich an“: Klappt es in einem Bereich sehr gut, wird es etwas schwerer – sonst leichter.</p>
    </section>
    <section class="card"><h3>📷 Eigene Fotos <small>(freiwillig)</small></h3>
      <p class="note">Wer möchte, kann Fotos von Familie, Freunden oder Orten hinzufügen. Ab 3 Fotos mit Namen gibt es dann auch Fragen wie „Wer ist das?“. Ohne Fotos geht alles genauso.</p>
      <div class="photos">${ph.map((p, i) => `<div class="ph"><img src="${p.img}" alt=""><b>${esc(p.name)}</b>${p.hint ? `<small>${esc(p.hint)}</small>` : ""}<button class="icon-btn sm" data-delph="${i}" aria-label="Löschen">🗑️</button></div>`).join("")}</div>
      <div id="phForm" hidden class="phform"><img id="phPrev" alt=""><label class="lbl">Wer ist das? (Name)</label><input id="phName" class="inp" maxlength="30" placeholder="z. B. Tochter Anna"><label class="lbl">Hinweis (freiwillig)</label><input id="phHint" class="inp" maxlength="60" placeholder="z. B. Urlaub an der Ostsee"><div class="row2"><button class="btn ghost" data-act="ph-cancel">Abbrechen</button><button class="btn" data-act="ph-save">Speichern</button></div></div>
      <label class="btn soft filebtn">➕ Foto hinzufügen<input type="file" accept="image/*" id="phFile" hidden></label>
    </section>
    <section class="card"><h3>📊 Übersicht für Angehörige</h3><button class="btn soft" data-act="stats">Trainingstage und Ergebnisse ansehen</button></section>
    <section class="card"><h3>💾 Sicherung</h3><p class="note">Alles wird nur auf diesem Gerät gespeichert. Mit einer Sicherungsdatei kann man den Stand auf ein neues Handy mitnehmen.</p>
      <div class="row2"><button class="btn soft" data-act="backup">💾 Sicherung speichern</button><label class="btn soft filebtn">📂 Sicherung laden<input type="file" accept=".json,application/json" id="restoreFile" hidden></label></div></section>
    <section class="card"><h3>📲 App weitergeben</h3><p class="note">Kopf-Fit ist kostenlos und ohne Anmeldung. Einfach den Link schicken:</p><div class="linkbox">${WEB_URL}</div>
      <div class="row2"><button class="btn soft" data-act="share-wa">💬 Per WhatsApp</button><button class="btn soft" data-act="share">📤 Anders teilen</button></div>
      <p class="note">Tipp: In Chrome oben auf ⋮ → „Zum Startbildschirm hinzufügen“ bzw. „App installieren“ – dann ist Kopf-Fit wie eine App auf dem Handy.</p></section>
    <section class="card"><h3>ℹ️ Hinweis</h3><p class="note">Kopf-Fit ist ein Training zur geistigen Beschäftigung und macht Spaß – es ist kein Medizinprodukt und kein Test. Bei Fragen zum Gedächtnis hilft die Hausärztin oder der Hausarzt.</p>
      <button class="btn ghost" data-act="reset">🔄 Alles zurücksetzen</button><p class="note center">Kopf-Fit ${APP_VER}</p></section>
  </div>`;
}
function renderStats() {
  const days = [], d = new Date(); d.setDate(d.getDate() - 27);
  for (let i = 0; i < 28; i++) { days.push(new Date(d)); d.setDate(d.getDate() + 1); }
  const done = days.filter(x => (S.days[dayStr(x)] || {}).done).length;
  app().innerHTML = `<div class="page">
    <div class="bar"><button class="btn ghost sm" data-act="set">◀ Zurück</button><h1>📊 Übersicht</h1></div>
    <section class="card"><h3>Letzte 4 Wochen</h3><p class="note">${done} von 28 Tagen mit Tagestraining · ${S.garden.length} Trainings insgesamt</p>
      <div class="cal">${TAGE.map(t => `<b>${t.slice(0, 2)}</b>`).join("")}${Array((days[0].getDay() + 6) % 7).fill("<span></span>").join("")}${days.map(x => { const s = S.days[dayStr(x)] || {}; return `<span class="${s.done ? "done" : s.n ? "some" : ""}" title="${dayStr(x)}">${x.getDate()}</span>`; }).join("")}</div>
      <p class="note">🟩 Tagestraining geschafft · 🟨 nur etwas geübt</p></section>
    <section class="card"><h3>Bereiche</h3><table class="tbl"><tr><th>Bereich</th><th>Stufe</th><th>Aufgaben</th><th>gleich richtig</th></tr>
      ${AREAS.map(a => { const s = S.stats[a.id] || { n: 0, ok: 0 }; return `<tr><td>${a.i} ${a.n}</td><td>${"●".repeat(curLvl(a.id))}${"○".repeat(3 - curLvl(a.id))}</td><td>${s.n}</td><td>${s.n ? Math.round((s.ok / s.n) * 100) + " %" : "–"}</td></tr>`; }).join("")}</table>
      <p class="note">„Gleich richtig“ = beim ersten Versuch. Schwankungen sind ganz normal und kein Grund zur Sorge – wichtig ist, dass regelmäßig geübt wird.</p></section>
  </div>`;
}
function backup() {
  const data = JSON.stringify({ app: "kopf-fit", v: APP_VER, at: new Date().toISOString(), S, photos: photos(), mal: malLoad() });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(new Blob([data], { type: "application/json" }));
  a.download = `Kopf-Fit-Sicherung-${dayStr()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  toast("Sicherung gespeichert (im Ordner „Downloads“).");
}
function restore(file) {
  const r = new FileReader();
  r.onload = async () => {
    try {
      const o = JSON.parse(r.result);
      if (o.app !== "kopf-fit" || !o.S) throw 0;
      if (!(await ask("Sicherung laden?<br><small>Der jetzige Stand wird dabei ersetzt.</small>", "Ja, laden", "Nein", "📂"))) return;
      localStorage.setItem(STORE, JSON.stringify(o.S));
      if (o.photos) storePhotos(o.photos);
      if (o.mal) malStore(o.mal);
      S = loadS(); render(); toast("Sicherung geladen ✔");
    } catch (e) { toast("Diese Datei ist keine Kopf-Fit-Sicherung."); }
  };
  r.readAsText(file);
}
const shareMsg = () => `Hallo! 👋 Hier ist „Kopf-Fit“ – ein kostenloses Gedächtnistraining mit kleinen täglichen Aufgaben (Sprichwörter, Lieder, Rechnen, Memory …), ohne Anmeldung und ohne Werbung:

${WEB_URL}

(In Chrome oben auf ⋮ → „App installieren“ oder „Zum Startbildschirm hinzufügen“, dann ist es wie eine App auf dem Handy.)`;
function shareWhatsApp() {
  const t = encodeURIComponent(shareMsg()), web = "https://wa.me/?text=" + t;
  if (/Android/i.test(navigator.userAgent)) { location.href = `intent://send?text=${t}#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url=${encodeURIComponent(web)};end`; return; }
  window.open(web, "_blank");
}
async function shareApp() {
  const text = shareMsg();
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); toast("Nachricht kopiert – jetzt z. B. in WhatsApp einfügen."); } catch (e) { toast("Bitte den Link oben lange drücken zum Kopieren."); }
}

/* ======================= KLICKS ======================= */
let PH_NEW = null;
document.addEventListener("click", async e => {
  const el = e.target.closest("button, [data-act], label.filebtn");
  if (!el || el.tagName === "LABEL") return;
  const ds = el.dataset;
  if (ds.opt !== undefined) return choose(Number(ds.opt));
  if (ds.mc !== undefined) return memTap(Number(ds.mc));
  if (ds.mk !== undefined) return merkTap(Number(ds.mk));
  if (ds.tr !== undefined) return trailTap(Number(ds.tr));
  if (ds.ord !== undefined) return orderTap(Number(ds.ord));
  if (ds.lt !== undefined) return letterTap(Number(ds.lt));
  if (ds.area) return startArea(ds.area);
  if (ds.wAnr) { S.anrede = ds.wAnr; S.name = $("#wName").value.trim(); return renderWelcome(); }
  if (ds.wSize !== undefined) { S.set.size = Number(ds.wSize); S.name = $("#wName").value.trim(); applySize(); return renderWelcome(); }
  if (ds.set) {
    const v = ds.val;
    if (ds.set === "anrede") S.anrede = v; else S.set[ds.set] = ds.set === "size" || ds.set === "rate" ? Number(v) : v;
    if (ds.set === "diff" && v === "auto") Object.keys(S.hist).forEach(k => (S.hist[k] = []));
    save(); return renderSet();
  }
  if (ds.sw) { S.set[ds.sw] = !S.set[ds.sw]; save(); return renderSet(); }
  if (ds.delph !== undefined) { if (await ask("Dieses Foto löschen?", "Löschen", "Nein", "🗑️")) { const p = photos(); p.splice(Number(ds.delph), 1); storePhotos(p); renderSet(); } return; }
  if (ds.mal !== undefined) return openMal(ds.mal);
  if (ds.malcat) { MAL_CAT = ds.malcat; return renderMalWahl(); }
  if (ds.col) { MAL_COL = ds.col; document.querySelectorAll(".sw-col").forEach(b => b.classList.toggle("on", b.dataset.col === MAL_COL)); return; }
  switch (ds.act) {
    case "w-go": S.name = $("#wName").value.trim(); S.started = true; save(); render(); say(greetText() + A(" Schön, dass Sie da sind!", " Schön, dass du da bist!")); break;
    case "greet": say(greetText()); break;
    case "daily": startDaily(); break;
    case "home": goHome(); break;
    case "garden": if (VIEW.v === "result") { VIEW = { v: "garden" }; render(); } else go("garden"); break;
    case "set": if (VIEW.v === "stats") { VIEW = { v: "set" }; render(); } else go("set"); break;
    case "stats": VIEW = { v: "stats" }; render(); scrollTo(0, 0); break;
    case "malwahl": go("malwahl"); break;
    case "quit": quitSession(); break;
    case "repeat": speakTask(); break;
    case "next": nextTask(); break;
    case "pre-ok": { const t = curT(); t.preDone = true; showTask(); break; }
    case "merk-ok": { const t = curT(); t.phase2 = true; showTask(); break; }
    case "mic": micAnswer(el); break;
    case "test-voice": say(greetText()); break;
    case "backup": backup(); break;
    case "share-wa": shareWhatsApp(); break;
    case "share": shareApp(); break;
    case "ph-cancel": PH_NEW = null; $("#phForm").hidden = true; break;
    case "ph-save": {
      const name = $("#phName").value.trim();
      if (!name) return toast("Bitte einen Namen eintragen.");
      const p = photos(); p.push({ id: Date.now().toString(36), img: PH_NEW, name, hint: $("#phHint").value.trim() });
      if (storePhotos(p)) { PH_NEW = null; renderSet(); toast("Foto gespeichert ✔"); }
      break;
    }
    case "reset":
      if (await ask("Wirklich alles zurücksetzen?<br><small>Garten, Fortschritt und Einstellungen sind dann weg. Fotos und Bilder bleiben.</small>", "Ja, zurücksetzen", "Nein", "🔄")) { localStorage.removeItem(STORE); S = loadS(); VIEW = { v: "home" }; render(); }
      break;
    default: if (malClick(ds, el)) return;
  }
});
document.addEventListener("change", async e => {
  const el = e.target;
  if (el.id === "sName") { S.name = el.value.trim(); save(); }
  if (el.id === "sVoice") { S.set.voice = el.value; save(); say("So klingt diese Stimme."); }
  if (el.id === "restoreFile" && el.files[0]) restore(el.files[0]);
  if (el.id === "phFile" && el.files[0]) {
    if (photos().length >= 24) return toast("Höchstens 24 Fotos – bitte erst eines löschen.");
    try { PH_NEW = await shrinkImage(el.files[0]); $("#phPrev").src = PH_NEW; $("#phForm").hidden = false; $("#phName").value = ""; $("#phHint").value = ""; $("#phName").focus(); }
    catch (err) { toast("Das Foto konnte nicht geladen werden."); }
    el.value = "";
  }
});
document.addEventListener("pointerdown", e => { const b = e.target.closest("button"); if (b && AC && AC.state === "suspended") AC.resume(); void b; }, { passive: true });

/* ---------- Start ---------- */
initDict();
history.replaceState(null, "");
render();
