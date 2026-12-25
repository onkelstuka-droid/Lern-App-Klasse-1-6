/* ======================= LERN-APP KLASSE 1–6 =======================
   Speicher: localStorage „lernapp_v1“ (alle Kinder), Bilder je Kind „lernapp_bilder_<id>“. */
"use strict";
const APP_VER = "1.34.1";
const STORE = "lernapp_v1";

/* ---------- Speicher ---------- */
function loadG() {
  let o = {};
  try { const r = localStorage.getItem(STORE); if (r) o = JSON.parse(r) || {}; } catch (e) { o = {}; }
  o.profiles = Array.isArray(o.profiles) ? o.profiles : [];
  o.data = o.data || {};
  o.set = Object.assign({ auto: true, sfx: true, voice: "", rate: 1, goal: 15, autosave: true, bkremind: true }, o.set || {});
  delete o.set.style; delete o.set.vmap; // Vorlese-Figuren gibt es seit 1.3 nicht mehr
  if ((o.fix || 0) < 134) { try { fixOldTasks(o.data); } catch (e) {} o.fix = 134; }
  return o;
}
/* 1.34: gemerkte Wiederhol-Aufgaben, die zwei richtige Antworten hatten, durch die verbesserten ersetzen */
function fixOldTasks(data) {
  for (const d of Object.values(data)) for (const [k, r] of Object.entries((d && d.rev) || {})) {
    if (!r.t) continue;
    const w = k.slice(2), it = ALLW.find(x => x.w === w && String(r.t.vis).includes(x.e));
    if (/^K:.*:5$/.test(k)) r.t.q = r.t.q.replace(/^sie ___/, "sie (viele) ___");
    else if (/^W:/.test(k) && it) r.t = speakTask(it);
    else if (/^P:/.test(k) && it) r.t = pluralTask(it, r.t.type === "speak");
    else if (/^(LS|VL):/.test(k) || (/^B:/.test(k) && r.t.ot === "emoji")) delete r.t; // kommt beim nächsten Üben neu dazu
    else if (/^D:/.test(k)) { r.t.alts = DIKTAT_AUCH[w]; if (DIKTAT_SATZ[w]) r.t.say = `${w}. ${DIKTAT_SATZ[w]}`; }
  }
}
let G = loadG();
function save() {
  const d = G.cur && G.data[G.cur];
  if (d && Object.keys(d.rev).length > 700) { // älteste, gut gekonnte Einträge zuerst entfernen
    const ks = Object.entries(d.rev).sort((a, b) => (b[1].b - a[1].b) || (a[1].d - b[1].d)).slice(0, 100).map(x => x[0]);
    ks.forEach(k => delete d.rev[k]);
  }
  try { localStorage.setItem(STORE, JSON.stringify(G)); } catch (e) { toast("Speichern hat nicht geklappt (Speicher voll?)."); }
}
const P = () => G.profiles.find(p => p.id === G.cur) || null;
function D() {
  const p = P();
  if (!p) return null;
  const d = (G.data[p.id] = G.data[p.id] || {});
  d.xp = d.xp || 0; d.stars = d.stars || {}; d.plays = d.plays || {}; d.rev = d.rev || {}; d.hist = d.hist || {}; d.stk = d.stk || []; d.ok = d.ok || 0; d.all = d.all || 0;
  if (d.coins == null) d.coins = Math.floor(d.xp / 10); // Taler (1.14): wer schon Punkte hatte, bekommt die Taler dafür
  d.owned = d.owned || []; d.lumi = d.lumi || {}; d.gbest = d.gbest || {}; d.troph = d.troph || {};
  return d;
}
const dayStr = (d = new Date()) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const dayNum = (d = new Date()) => Math.floor((d.getTime() - d.getTimezoneOffset() * 60000) / 86400000);
const todayN = () => (D() ? D().hist[dayStr()] || 0 : 0);
function streak() {
  const h = D().hist; let n = 0; const d = new Date();
  if (!h[dayStr(d)]) d.setDate(d.getDate() - 1);
  while (h[dayStr(d)]) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const level = xp => ({ n: Math.floor(xp / 150) + 1, p: (xp % 150) / 150 });
const IVL = [0, 1, 2, 4, 8, 16];
const UNIT_IVL = [1, 3, 7, 14, 30];
function unitDue(uid) {
  const pl = D().plays[uid];
  if (!pl) return false;
  return dayNum() - pl.last >= UNIT_IVL[Math.min(pl.n - 1, 4)];
}
function revDue() { const t = dayNum(); return Object.values(D().rev).filter(r => r.d <= t && r.t); }

/* ---------- Helfer ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
function toast(msg) { const t = $("#toast"); t.textContent = msg; t.hidden = false; clearTimeout(toast.h); toast.h = setTimeout(() => (t.hidden = true), 2800); }
const fracHtml = s => s.replace(/(\d+)\/(\d+)/g, '<span class="frac"><i>$1</i><i>$2</i></span>');
const plain = s => String(s).replace(/<[^>]+>/g, "").replace(/&nbsp;/g, " ");
function lev(a, b) {
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
const starsHtml = n => `<span class="stars">${[1, 2, 3].map(i => `<span class="${n >= i ? "" : "off"}">⭐</span>`).join("")}</span>`;
const unitsFor = (area, cls) => UNITS.filter(u => u.area === area && u.cls === cls);

/* ======================= SPRACHE: Vorlesen ======================= */
let VOICES = [];
let VOICES_EN = [];
function loadVoices() { try { const all = speechSynthesis.getVoices() || []; VOICES = all.filter(v => /^de/i.test(v.lang)); VOICES_EN = all.filter(v => /^en/i.test(v.lang)); } catch (e) { VOICES = []; VOICES_EN = []; } }
function pickVoiceEn() { // englische Stimme für Englisch-Aufgaben (1.21)
  const nice = v => /google|natural|enhanced|premium|neural/i.test(v.name), pref = VOICES_EN.filter(v => /en[-_](US|GB)/i.test(v.lang));
  return pref.find(nice) || pref[0] || VOICES_EN.find(nice) || VOICES_EN[0] || null;
}
if ("speechSynthesis" in window) { loadVoices(); speechSynthesis.addEventListener && speechSynthesis.addEventListener("voiceschanged", loadVoices); }
function pickVoice() {
  const own = G.set.voice && VOICES.find(v => v.name === G.set.voice);
  if (own) return own;
  const nice = v => /google|natural|enhanced|premium|neural/i.test(v.name);
  const de = VOICES.filter(v => /de[-_]DE/i.test(v.lang));
  return de.find(nice) || de[0] || VOICES.find(nice) || VOICES[0] || null;
}
const DEN = { 2: "Halbe", 3: "Drittel", 4: "Viertel", 5: "Fünftel", 6: "Sechstel", 7: "Siebtel", 8: "Achtel", 9: "Neuntel", 10: "Zehntel", 12: "Zwölftel", 100: "Hundertstel" };
function speechText(s) {
  return plain(s)
    .replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F\u200D]/gu, "").replace(/^[\s,]+/, "")
    .replace(/\bABC\b/g, "A B C")
    .replace(/[A-ZÄÖÜ]{3,}/g, w => (/^(SOS|USA|DNA|DNS|LKW|WC)$/.test(w) ? w : w.toLowerCase().replace(/^gross$/, "groß").replace(/^süss$/, "süß")))
    .replace(/(^|[\s(])-(\d)/g, "$1minus $2") // GROSSBUCHSTABEN-Wörter nicht buchstabieren
    .replace(/\((−?\d+)\)/g, "$1").replace(/\(([^()]*\d[^()]*)\)/g, " Klammer auf $1 Klammer zu ").replace(/\(([^()\d]*)\)/g, ", $1, ").replace(/ \+ /g, " plus ").replace(/\s*=\s*\?\s*$/g, " ist wie viel?").replace(/ = /g, " ist gleich ")
    .replace(/(\d+)\/(\d+)/g, (m, n, d) => (d === "2" && n === "1" ? "ein halb" : DEN[d] ? `${n === "1" ? "ein" : n} ${DEN[d]}` : `${n} durch ${d}`))
    .replace(/(\d) (\d)/g, "$1$2")
    .replace(/·/g, " mal ").replace(/(\d|\)) : (\d|\()/g, "$1 geteilt durch $2").replace(/−\s?(\d)/g, "minus $1").replace(/ − /g, " minus ")
    .replace(/ ≈ \?/g, ". Ungefähr wie viel?").replace(/≈/g, " ungefähr ").replace(/²/g, " hoch 2").replace(/³/g, " hoch 3").replace(/°C/g, " Grad").replace(/___/g, " … ")
    .replace(/→|–/g, ", ");
}
/* Android-App (1.16): Vorlesen, Spracherkennung und Speichern über Android (window.LernAppNative) */
const NATIVE = window.LernAppNative || null;
/* Vorlesetext in Stücke: [en:…] wird englisch gesprochen, alles andere deutsch (1.21) */
function sayParts(text) {
  const parts = [], re = /\[en:([^\]]*)\]/g;
  let i = 0, m;
  while ((m = re.exec(text))) { if (m.index > i) parts.push({ t: text.slice(i, m.index), en: false }); parts.push({ t: m[1], en: true }); i = re.lastIndex; }
  if (i < text.length) parts.push({ t: text.slice(i), en: false });
  return parts.map(p => ({ en: p.en, t: p.en ? plain(p.t).replace(/___/g, "…").trim() : speechText(p.t).replace(/^[\s?.!,;:…]+/, "").trim() })).filter(p => /[\p{L}\p{N}]/u.test(p.t));
}
function say(text, rate = 1) {
  if (!text) return;
  const parts = sayParts(String(text));
  if (!parts.length) return;
  if (NATIVE) {
    try {
      if (typeof NATIVE.speakLang === "function") parts.forEach((p, k) => NATIVE.speakLang(p.t, 0.95 * G.set.rate * rate * (p.en ? 0.92 : 1), 1.05, p.en ? "en-US" : "de-DE", k > 0));
      else NATIVE.speak(parts.map(p => p.t).join(" "), 0.95 * G.set.rate * rate, 1.05);
    } catch (e) {}
    return;
  }
  if (!("speechSynthesis" in window)) return;
  try {
    speechSynthesis.cancel();
    for (const p of parts) {
      const u = new SpeechSynthesisUtterance(p.t), v = p.en ? pickVoiceEn() : pickVoice();
      if (v) u.voice = v;
      u.lang = v ? v.lang : p.en ? "en-US" : "de-DE";
      u.pitch = 1.05;
      u.rate = 0.9 * G.set.rate * rate * (p.en ? 0.92 : 1);
      speechSynthesis.speak(u);
    }
  } catch (e) {}
}
const stopSay = () => { try { if (NATIVE) NATIVE.stopSpeak(); else speechSynthesis.cancel(); } catch (e) {} };

/* ======================= SPRACHE: Spracherkennung (wie im Vokabelheft) ======================= */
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
  return dedupeWords(parts.join(" "));
}
function dedupeWords(text) {
  let w = text.split(/\s+/).filter(Boolean), changed = true;
  while (changed) {
    changed = false;
    for (let n = Math.floor(w.length / 2); n >= 1 && !changed; n--)
      for (let i = 0; i + 2 * n <= w.length; i++) {
        const a = w.slice(i, i + n).join(" ").toLowerCase(), b = w.slice(i + n, i + 2 * n).join(" ").toLowerCase();
        if (a === b) { w.splice(i + n, n); changed = true; break; }
      }
  }
  return w.join(" ");
}
function webDict() {
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR) return null;
  let rec = null, done = null;
  const h = {};
  return {
    onPartial(fn) { h.p = fn; }, onFinal(fn) { h.f = fn; }, onState(fn) { h.s = fn; },
    start(opts = {}) {
      return new Promise((ok, no) => {
        try {
          let reason = "stopped", full = "";
          rec = new SR(); rec.lang = opts.lang || "de-DE"; rec.interimResults = true; rec.continuous = false; rec.maxAlternatives = 3;
          h.s && h.s({ state: "starting" });
          rec.onstart = () => { h.s && h.s({ state: "listening" }); ok(); };
          rec.onresult = e => {
            full = joinResults(e.results);
            const alts = []; const last = e.results[e.results.length - 1];
            for (let i = 0; i < last.length; i++) alts.push(String(last[i].transcript || ""));
            h.alts = alts;
            h.p && h.p({ text: full });
          };
          rec.onerror = e => { reason = e.error === "not-allowed" || e.error === "service-not-allowed" ? "not_granted" : e.error === "no-speech" || e.error === "aborted" ? "stopped" : "upstream_error"; if (reason !== "stopped") no({ code: reason }); };
          rec.onend = () => { rec = null; if (full) { h.f && h.f({ text: full, alts: h.alts || [] }); } h.s && h.s({ state: "idle", reason, heard: !!full }); if (done) { done(); done = null; } };
          rec.start();
        } catch (e) { rec = null; no({ code: "unavailable" }); }
      });
    },
    stop() { return new Promise(ok => { if (!rec) return ok(); done = ok; try { rec.stop(); } catch (e) { done = null; ok(); } setTimeout(() => { if (done) { done(); done = null; } }, 2500); }); }
  };
}
let DICT = null, MIC = null; // MIC = { btn, onText }
/* Spracherkennung der Android-App, gleiche Form wie webDict() */
function nativeDict() {
  if (!NATIVE || !NATIVE.canListen()) return null;
  const h = {};
  let ok = null, no = null, done = null, heard = false;
  window.__nativeSR = {
    onStart() { h.s && h.s({ state: "listening" }); if (ok) { ok(); ok = no = null; } },
    onPartial(t) { h.p && h.p({ text: t }); },
    onFinal(t, alts) { heard = true; h.f && h.f({ text: t, alts: alts || [] }); },
    onEnd(hd) { h.s && h.s({ state: "idle", reason: "stopped", heard: hd || heard }); if (done) { done(); done = null; } },
    onError(code) { if (no) { no({ code }); ok = no = null; } }
  };
  return {
    onPartial(fn) { h.p = fn; }, onFinal(fn) { h.f = fn; }, onState(fn) { h.s = fn; },
    start(opts = {}) { return new Promise((res, rej) => { ok = res; no = rej; heard = false; h.s && h.s({ state: "starting" }); NATIVE.startListening(opts.lang || "de-DE"); }); },
    stop() { return new Promise(res => { done = res; NATIVE.stopListening(); setTimeout(() => { if (done) { done(); done = null; } }, 2500); }); }
  };
}
function initDict() {
  DICT = NATIVE ? nativeDict() : webDict();
  if (!DICT) return;
  DICT.onPartial(p => { const h = $("#heard"); if (h && MIC) h.innerHTML = `Ich höre: <b>${esc(p.text)}</b>`; });
  DICT.onFinal(f => { if (MIC && MIC.onText) MIC.onText(f.text, f.alts); });
  DICT.onState(s => {
    if (s.state !== "idle") return;
    document.querySelectorAll(".mic.on").forEach(b => b.classList.remove("on"));
    if (MIC && !s.heard && s.reason === "stopped") { const h = $("#heard"); if (h) h.textContent = "Ich habe nichts gehört. Tippe nochmal auf 🎤 und sprich laut."; }
    MIC = null;
  });
}
async function listen(btn, onText, lang = "de-DE") {
  if (!DICT) { toast("Spracherkennung gibt es in diesem Browser nicht. Am besten Chrome benutzen."); return; }
  if (MIC) { DICT.stop(); return; }
  stopSay();
  MIC = { btn, onText };
  btn.classList.add("on");
  const h = $("#heard"); if (h) h.textContent = "Ich höre zu …";
  try { await DICT.start({ lang }); }
  catch (e) {
    btn.classList.remove("on"); MIC = null;
    toast(e && e.code === "not_granted" ? "Bitte erlaube das Mikrofon für diese Seite (Schloss-Symbol in der Adresszeile)." : "Die Spracherkennung klappt gerade nicht. Ist das Internet an?");
  }
}
function stopListen() { if (MIC && DICT) DICT.stop(); MIC = null; }

/* gesprochene Antworten prüfen */
const normDe = s => String(s).toLowerCase().replace(/[.,!?;:"„“”'’…()]/g, " ").replace(/-/g, " ").replace(/\s+/g, " ").trim();
const FILL = new Set("der die das den dem ein eine einen ist es sind zwei viele ich glaube äh ähm hm ja ok und the a an it is s this that".split(" "));
function speechMatch(heard, answers, no = []) { // no = Wörter, die nicht gelten (Einzahl „Hund“, wenn „Hunde“ gefragt ist)
  const NO = new Set(no.map(normDe));
  const h = normDe(heard), toks = h.split(" ").filter(w => !FILL.has(w));
  for (const a of answers) {
    const v = normDe(a);
    if (!v) continue;
    if ((" " + h + " ").includes(" " + v + " ")) return true;
    if (!v.includes(" ")) { for (const w of toks) { if (NO.has(w) && w !== v) continue; const tol = v.length >= 9 ? 2 : v.length >= 4 ? 1 : 0; if (lev(w, v) <= tol) return true; } }
    else if (lev(toks.join(" "), v) <= Math.floor(v.length / 6)) return true;
  }
  return false;
}
/* „vierundzwanzig“ → 24, „minus drei“ → -3, „zwei Komma fünf“ → 2.5 */
const NW = [["siebzehn", 17], ["sechzehn", 16], ["dreizehn", 13], ["vierzehn", 14], ["fünfzehn", 15], ["achtzehn", 18], ["neunzehn", 19], ["zwanzig", 20], ["dreißig", 30], ["dreissig", 30], ["vierzig", 40], ["fünfzig", 50], ["sechzig", 60], ["siebzig", 70], ["achtzig", 80], ["neunzig", 90], ["hundert", "H"], ["tausend", "T"], ["millionen", "M"], ["million", "M"], ["zwölf", 12], ["sieben", 7], ["sechs", 6], ["eins", 1], ["eine", 1], ["ein", 1], ["zwei", 2], ["zwo", 2], ["drei", 3], ["vier", 4], ["fünf", 5], ["acht", 8], ["neun", 9], ["zehn", 10], ["elf", 11], ["null", 0], ["und", "U"]];
function wordsToInt(s) {
  let total = 0, cur = 0, any = false, i = 0;
  while (i < s.length) {
    const m = NW.find(([w]) => s.startsWith(w, i));
    if (!m) return null;
    i += m[0].length; any = true;
    const v = m[1];
    if (v === "U") continue;
    if (v === "H") cur = (cur || 1) * 100;
    else if (v === "T") { total += (cur || 1) * 1000; cur = 0; }
    else if (v === "M") { total += (cur || 1) * 1e6; cur = 0; }
    else cur += v;
  }
  return any ? total + cur : null;
}
function parseSpokenNum(text) {
  // Ziffern: „2,5“, „-3“, „1.250“, „12 345“ (vor 1.34 gingen Komma und Minus verloren)
  const z = String(text).toLowerCase().replace(/[−–]/g, "-").replace(/(\d)[\s.](?=\d{3}(?!\d))/g, "$1").replace(/(\d)\s*(?:,|komma)\s*(?=\d)/g, "$1.");
  const neg = /\bminus\b/.test(z) || /(^|\s)-\s*\d/.test(z);
  const dm = z.match(/\d+(?:\.\d+)?/);
  if (dm) { const n = Number(dm[0]); return neg && n > 0 ? -n : n; }
  let s = normDe(text);
  const [a, b] = s.replace(/\bminus\b/g, "").split("komma");
  const ia = wordsToInt((a || "").replace(/\s+/g, ""));
  if (ia === null) return null;
  let n = ia;
  if (b && b.trim()) { const ds = b.trim().split(/\s+/).map(wordsToInt); if (ds.every(x => x !== null)) n = Number(ia + "." + ds.join("")); } // „null fünf“ → 05
  return neg ? -n : n;
}

/* ---------- Töne ---------- */
let AC = null;
function tone(notes, type = "sine", gap = 0.09, len = 0.22, vol = 0.12) {
  if (!G.set.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime;
    notes.forEach((f, i) => {
      const o = AC.createOscillator(), g = AC.createGain();
      o.type = type; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, t + i * gap);
      g.gain.exponentialRampToValueAtTime(vol, t + i * gap + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, t + i * gap + len);
      o.connect(g).connect(AC.destination); o.start(t + i * gap); o.stop(t + i * gap + len + 0.03);
    });
  } catch (e) {}
}
const sfx = ok => (ok ? tone([660, 880, 1320]) : tone([260, 200], "triangle", 0.12, 0.25));
const fanfare = () => tone([523, 659, 784, 1047, 784, 1047], "sine", 0.12, 0.28, 0.1);
function confetti(n = 26) {
  const c = document.createElement("div"); c.className = "confetti";
  const set = ["⭐", "🎉", "🌟", "✨", "🎈", "💛"];
  for (let i = 0; i < n; i++) { const s = document.createElement("span"); s.textContent = pick(set); s.style.left = Math.random() * 100 + "vw"; s.style.animationDuration = 1.6 + Math.random() * 1.6 + "s"; s.style.animationDelay = Math.random() * 0.5 + "s"; c.appendChild(s); }
  document.body.appendChild(c);
  setTimeout(() => c.remove(), 4000);
}

/* ======================= NAVIGATION (Zurück-Taste des Handys) ======================= */
let VIEW = { v: "home" };
const STACK = [];
/* Handy-Knöpfe (Navigationsleiste) ausblenden – in Spielen und beim Malen im ganzen Bildschirm (1.27).
   App: Brücke immersive(); Browser/installierte Web-App: Vollbild. */
function immersive(on) {
  try {
    if (NATIVE && NATIVE.immersive) return NATIVE.immersive(!!on);
    if (on && document.documentElement.requestFullscreen && !document.fullscreenElement) document.documentElement.requestFullscreen({ navigationUI: "hide" }).catch(() => {});
    if (!on && document.fullscreenElement) document.exitFullscreen().catch(() => {});
  } catch (e) {}
}
function pushLayer(close) { STACK.push(close); history.pushState({ n: STACK.length }, ""); }
function back() { if (STACK.length) history.back(); else { VIEW = { v: "home" }; render(); } }
addEventListener("popstate", () => { const c = STACK.pop(); if (c) c(); });
function go(v) {
  const prev = VIEW;
  pushLayer(() => { VIEW = prev; render(); });
  VIEW = v; render(); scrollTo(0, 0);
}

/* ======================= BILDSCHIRME ======================= */
const app = () => $("#app");
let LAST_V = "home";
function render() {
  if (LAST_V === "paint" && VIEW.v !== "paint" && typeof paintAutoSave === "function") paintAutoSave(); // Malen verlassen → Bild sichern (1.23)
  LAST_V = VIEW.v;
  applyTheme(); applySeason();
  if (SES) return;
  const p = P();
  if (!p || VIEW.v === "who") return renderWho();
  if (VIEW.v === "edit") return renderEdit(VIEW.id);
  if (VIEW.v === "area") return renderArea();
  if (VIEW.v === "prog") return renderProg();
  if (VIEW.v === "paint") return renderPaint();
  if (VIEW.v === "rev") return renderRev();
  if (VIEW.v === "set") return renderSet();
  if (VIEW.v === "shop") return renderShop();
  if (VIEW.v === "house") return renderHouse();
  if (VIEW.v === "impr") return renderImpr();
  if (VIEW.v === "guide") return renderGuide();
  if (VIEW.v === "news") return renderNews();
  if (VIEW.v === "multi") return renderMulti();
  renderHome();
}

function renderWho() {
  if (!G.profiles.length) return renderEdit(null);
  app().innerHTML = `<div class="wrap">
    <div class="mascot"><div class="owl">🦉</div><div class="bubble">Hallo! Ich bin <b>Lumi</b>. Wer lernt heute mit mir?</div></div>
    <div class="who">${G.profiles.map(p => `<button data-prof="${p.id}"><span class="e">${p.av}</span><b>${esc(p.name)}</b><span class="muted">Klasse ${p.cls}</span></button>`).join("")}
    <button class="add" data-act="new-prof"><span class="e">➕</span><b>Neues Kind</b></button></div></div>`;
}
let FORM = null;
function renderEdit(id) {
  const p = id ? G.profiles.find(x => x.id === id) : null;
  if (!FORM || FORM.id !== (id || "new")) FORM = { id: id || "new", name: p ? p.name : "", cls: p ? p.cls : 1, av: p ? p.av : pick(AVATARS) };
  app().innerHTML = `<div class="wrap">
    <div class="head">${G.profiles.length ? `<button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button>` : ""}<div class="t">${p ? "Profil ändern" : "Neues Kind"}</div></div>
    ${G.profiles.length ? "" : `<div class="mascot"><div class="owl">🦉</div><div class="bubble">Hallo! Ich bin <b>Lumi</b>, die Lern-Eule. Wie heißt du?</div></div>`}
    <div class="card form">
      <label>Name<input type="text" id="fName" maxlength="14" value="${esc(FORM.name)}" placeholder="z. B. Mia" autocomplete="off"></label>
      <label>Klasse<div class="seg" id="fCls">${[1, 2, 3, 4, 5, 6].map(k => `<button data-cls="${k}" aria-pressed="${FORM.cls === k}">${k}</button>`).join("")}</div></label>
      <label>Mein Tier<div class="seg avas" id="fAv">${[...AVATARS, ...(id && G.data[id] ? REWARDS.filter(r => r.t === "avatar" && (r.xp ? (G.data[id].xp || 0) >= r.xp : (G.data[id].owned || []).includes(r.id))).map(r => r.e) : [])].map(a => `<button data-av="${a}" aria-pressed="${FORM.av === a}">${a}</button>`).join("")}</div></label>
      <button class="btn green wide" data-act="save-prof">${p ? "Speichern" : "Los geht's! 🚀"}</button>
      ${p ? `<button class="btn ghost small" data-act="del-prof">🗑️ Profil löschen</button>` : ""}
    </div></div>`;
  $("#fName").addEventListener("input", e => (FORM.name = e.target.value));
}

function suggestion() {
  const p = P(), d = D(), due = revDue().length;
  if (due >= 6) return { kind: "rev", icon: "🔁", t: "Wiederholen", s: `${due} Aufgaben warten auf dich` };
  const order = AREAS.map(a => a.id), rot = dayNum() % order.length;
  const areas = order.slice(rot).concat(order.slice(0, rot));
  for (const a of areas) { const u = unitsFor(a, p.cls).find(x => !d.stars[x.id]); if (u) return { kind: "unit", u }; }
  const dueU = UNITS.find(u => u.cls === p.cls && unitDue(u.id));
  if (dueU) return { kind: "unit", u: dueU, again: true };
  const weak = UNITS.filter(u => u.cls === p.cls).sort((a, b) => (d.stars[a.id] || 0) - (d.stars[b.id] || 0))[0];
  return weak ? { kind: "unit", u: weak, again: true } : null;
}
function renderHome() {
  const p = P(), d = D(), lv = level(d.xp), tn = todayN(), goal = G.set.goal, due = revDue().length;
  const sug = suggestion();
  const msgs = tn >= goal ? [`Super, ${esc(p.name)}! Dein Tagesziel ist geschafft! 🎉`] : tn ? [`Weiter so, ${esc(p.name)}! Noch ${goal - tn} Aufgaben bis zum Tagesziel.`] : [`Hallo ${esc(p.name)}! Schön, dass du da bist. Was möchtest du lernen?`, `Hallo ${esc(p.name)}! Lust auf ein bisschen Lernen?`, ...(curSeason() ? [seasonHi(curSeason(), esc(p.name)), seasonHi(curSeason(), esc(p.name))] : [])];
  const areaTiles = AREAS.map(a => {
    const us = unitsFor(a.id, p.cls);
    if (!us.length) return "";
    const st = us.reduce((s, u) => s + (d.stars[u.id] || 0), 0);
    return `<button class="tile c-${a.c}" data-area="${a.id}"><span class="ic">${a.icon}</span><span><b>${a.name}</b><small>⭐ ${st} von ${us.length * 3}</small></span></button>`;
  }).join("");
  app().innerHTML = `<div class="wrap">
    <div class="top"><button class="ava" data-act="who" aria-label="Kind wechseln">${p.av}</button>
      <div class="hello sp"><b>${esc(p.name)}</b><span class="pill">🎒 Klasse ${p.cls}</span> <span class="pill">🏅 Level ${lv.n}</span>${owns("bd_champion") ? ` <span class="pill" style="background:#fff3c4">🏆 Lern-Champion</span>` : ""}</div>
      <button class="icon-btn" data-go="set" aria-label="Einstellungen">⚙️</button></div>
    <div class="mascot"><div class="owl">${lumi("", true)}</div><div class="bubble">${pick(msgs)}</div></div>
    <div class="stats">
      <div class="stat"><b>⭐ ${Object.values(d.stars).reduce((a, b) => a + b, 0)}</b><span>Sterne</span></div>
      <div class="stat"><b>🔥 ${streak()}</b><span>Tage in Folge</span></div>
      <div class="stat"><b>🎯 ${Math.min(tn, goal)}/${goal}</b><span>Heute</span><div class="goal"><i style="width:${Math.min(100, (tn / goal) * 100)}%"></i></div></div>
    </div>
    ${sug ? `<button class="today" ${sug.kind === "rev" ? 'data-act="rev-start"' : `data-unit="${sug.u.id}"`}><span class="ic">${sug.kind === "rev" ? "🔁" : sug.u.icon}</span><span><small>${sug.kind === "rev" ? "Heute dran" : sug.again ? "Nochmal üben" : "Heute dran"}</small><b>${sug.kind === "rev" ? sug.t : esc(sug.u.name)}</b><small>${sug.kind === "rev" ? sug.s : AREA[sug.u.area].name}</small></span></button>` : ""}
    <div class="tiles">${areaTiles}
      <button class="tile c-pink" data-go="rev"><span class="ic">🔁</span><span><b>Wiederholen</b><small>Fehler und alte Aufgaben</small></span>${due ? `<span class="badge">${due}</span>` : ""}</button>
      <button class="tile c-sun" data-go="shop" style="--c:#ffb020"><span class="ic">🎁</span><span><b>Belohnungen</b><small>🪙 ${d.coins} Taler · Spiele & Shop</small></span>${nextReward().need <= 30 ? `<span class="badge" style="color:var(--org)">!</span>` : ""}</button>
      <button class="tile c-sun" data-go="house" style="--c:#e0782f"><span class="ic">🏠</span><span><b>Lumis Haus</b><small>Möbel kaufen und einrichten</small></span></button>
      <button class="tile c-grn" data-go="multi" style="--c:#e53935"><span class="ic">👥</span><span><b>Zusammen spielen</b><small>Rennen, Würfel-Abenteuer, Memory – 1–4 Spieler</small></span></button>
      <button class="tile c-grn" data-go="prog"><span class="ic">🏆</span><span><b>Mein Fortschritt</b><small>Sterne und Sticker</small></span></button>
      <button class="tile c-sky" data-go="paint" style="--c:#8f7cf0"><span class="ic">🎨</span><span><b>Malen</b><small>Male ein Bild</small></span></button>
    </div>
    <div class="help-row"><button data-go="guide">📖 Anleitung</button><button data-go="news">🆕 Was ist neu?${newsUnseen() ? ' <i class="dot"></i>' : ""}</button></div>
    <div class="share-row"><button class="share-home" data-act="share-wa">📲 App an Familie und Freunde schicken</button><button class="share-home qr" data-act="share-qr" >🔳 App per QR-Code zeigen</button></div>
    <div class="sec"><h3>Andere Klassen</h3></div>
    <div class="muted">Du kannst auch Sachen aus anderen Klassen üben: Tippe auf ein Fach und dann oben auf die Klasse.</div>
    ${AREAS.some(a => !unitsFor(a.id, p.cls).length) ? `<div class="chips" style="margin-top:10px">${AREAS.filter(a => !unitsFor(a.id, p.cls).length).map(a => `<button class="chip" data-area="${a.id}">${a.icon} ${a.name}</button>`).join("")}</div>` : ""}
  </div>`;
}

function renderArea() {
  const p = P(), d = D(), a = AREA[VIEW.a];
  const classes = [1, 2, 3, 4, 5, 6].filter(k => unitsFor(a.id, k).length);
  let cls = VIEW.cls || p.cls;
  if (!classes.includes(cls)) cls = classes.reduce((b, k) => (Math.abs(k - p.cls) < Math.abs(b - p.cls) ? k : b), classes[0]);
  VIEW.cls = cls;
  const us = unitsFor(a.id, cls);
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">${a.icon} ${a.name}</div></div>
    <div class="chips">${classes.map(k => `<button class="chip" data-cls-view="${k}" aria-pressed="${k === cls}">Klasse ${k}</button>`).join("")}</div>
    <div class="units">${us.map(u => `<button class="unit" data-unit="${u.id}" style="--c:var(--${a.c})"><span class="ic">${u.icon}</span><span class="sp"><span class="n">${esc(u.name)}</span>${starsHtml(d.stars[u.id] || 0)}${unitDue(u.id) ? ` <span class="due">🔁 mal wieder üben</span>` : ""}</span><span style="font-size:26px">▶️</span></button>`).join("")}</div>
    ${a.id === "wort" && !DICT ? `<div class="note" style="margin-top:14px">🎤 In diesem Browser gibt es keine Spracherkennung. Du kannst die Antworten antippen. Zum Sprechen am besten Chrome benutzen.</div>` : ""}
  </div>`;
}

function renderRev() {
  const d = D(), due = revDue(), t = dayNum();
  const wrong = Object.values(d.rev).filter(r => r.b === 0 && r.t).length;
  const dueUnits = UNITS.filter(u => d.plays[u.id] && unitDue(u.id));
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">🔁 Wiederholen</div></div>
    <div class="mascot"><div class="owl">${lumi()}</div><div class="bubble">${due.length ? `Hier sind Aufgaben, die du üben solltest. ${wrong ? `Bei <b>${wrong}</b> davon hattest du noch einen Fehler.` : ""}` : "Super! Gerade wartet keine Aufgabe auf dich. 🎉"}</div></div>
    ${due.length ? `<button class="btn green wide" data-act="rev-start">Jetzt wiederholen (${Math.min(12, due.length)} Aufgaben)</button>` : ""}
    ${dueUnits.length ? `<div class="sec"><h3>Schon länger nicht geübt</h3></div><div class="units">${dueUnits.slice(0, 8).map(u => `<button class="unit" data-unit="${u.id}" style="--c:var(--${AREA[u.area].c})"><span class="ic">${u.icon}</span><span class="sp"><span class="n">${esc(u.name)}</span><span class="muted">${AREA[u.area].name} · Klasse ${u.cls} · vor ${t - d.plays[u.id].last} Tagen</span></span>${starsHtml(d.stars[u.id] || 0)}</button>`).join("")}</div>` : ""}
    <div class="sec"><h3>So funktioniert's</h3></div>
    <div class="card muted">Was du falsch hattest, kommt bald wieder. Was du richtig hattest, kommt immer später wieder: nach 1, 2, 4, 8 und 16 Tagen. So bleibt alles gut im Kopf! 🧠</div>
  </div>`;
}

function lvlClass(r) { if (!r) return ""; if (r.b === 0) return "w"; return r.b >= 5 ? "l3" : r.b >= 3 ? "l2" : "l1"; }
function renderProg() {
  const p = P(), d = D(), lv = level(d.xp), rv = d.rev;
  const days = [...Array(7)].map((_, i) => { const x = new Date(); x.setDate(x.getDate() - 6 + i); return { n: d.hist[dayStr(x)] || 0, l: ["So", "Mo", "Di", "Mi", "Do", "Fr", "Sa"][x.getDay()], t: i === 6 }; });
  const mx = Math.max(10, ...days.map(x => x.n));
  const areas = AREAS.map(a => {
    const us = unitsFor(a.id, p.cls);
    if (!us.length) return "";
    const st = us.reduce((s, u) => s + (d.stars[u.id] || 0), 0), done = us.filter(u => d.stars[u.id]).length;
    return `<div class="prog-area" style="--c:var(--${a.c})"><div class="row"><b>${a.icon} ${a.name}</b><span class="sp"></span><span class="muted">${done} von ${us.length} Lektionen · ⭐ ${st}</span></div><div class="bar"><i style="width:${(st / (us.length * 3)) * 100}%"></i></div></div>`;
  }).join("");
  const letters = [...ABC, "Ä", "Ö", "Ü"].map(ch => { const r = [rv["B:" + ch], rv["S:" + ch], rv["F:" + ch]].filter(Boolean).sort((a, b) => b.b - a.b)[0]; return `<span class="${lvlClass(r)}">${ch}</span>`; }).join("");
  const nums = [...Array(21)].map((_, n) => `<span class="${lvlClass(rv["Z:" + n] || rv["S:" + n] || rv["F:" + n])}">${n}</span>`).join("");
  let x1 = "<b></b>" + [...Array(10)].map((_, i) => `<b>${i + 1}</b>`).join("");
  for (let a = 1; a <= 10; a++) { x1 += `<b>${a}</b>`; for (let b = 1; b <= 10; b++) { const r = rv[`${a}·${b}`] || rv[`${b}·${a}`]; x1 += `<span class="${lvlClass(r)}">${a * b}</span>`; } }
  const known = Object.values(rv).filter(r => r.b >= 3).length;
  const legend = `<div class="legend"><span><i style="background:#eef3f8"></i>noch nicht geübt</span><span><i style="background:#fff1c2"></i>geübt</span><span><i style="background:#c9f2d9"></i>kann ich</span><span><i style="background:var(--ok)"></i>kann ich super</span><span><i style="background:var(--badbg);box-shadow:inset 0 0 0 2px var(--bad)"></i>nochmal üben</span></div>`;
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">🏆 Mein Fortschritt</div></div>
    <div class="card"><div class="row"><span class="ava">${p.av}</span><div class="sp"><b style="font-size:22px">${esc(p.name)}</b><div class="muted">Klasse ${p.cls} · Level ${lv.n} · ${d.xp} Punkte</div><div class="bar" style="margin-top:6px;--c:var(--sun)"><i style="width:${lv.p * 100}%"></i></div></div></div></div>
    <div class="stats" style="margin-top:14px">
      <div class="stat"><b>✅ ${d.ok}</b><span>richtig</span></div><div class="stat"><b>🧠 ${known}</b><span>sitzt schon</span></div><div class="stat"><b>🔥 ${streak()}</b><span>Tage in Folge</span></div></div>
    ${d.bestStreak ? `<div class="card" style="margin-bottom:14px">🏅 Deine längste Serie: <b>${d.bestStreak}</b> Aufgaben hintereinander richtig!</div>` : ""}
    <div class="card"><h3>Diese Woche</h3><div class="week" style="margin-top:10px">${days.map(x => `<div class="${x.t ? "t" : ""}"><i style="height:${(x.n / mx) * 80}px"></i>${x.l}<br>${x.n}</div>`).join("")}</div></div>
    <div class="sec"><h3>Meine Fächer (Klasse ${p.cls})</h3></div><div class="card">${areas}</div>
    ${p.cls <= 2 || Object.keys(rv).some(k => /^[BSF]:/.test(k)) ? `<div class="sec"><h3>🔤 Buchstaben</h3></div><div class="card"><div class="lgrid">${letters}</div>${legend}</div>
    <div class="sec"><h3>🔢 Zahlen bis 20</h3></div><div class="card"><div class="lgrid">${nums}</div></div>` : ""}
    ${p.cls >= 2 ? `<div class="sec"><h3>✖️ Einmaleins</h3></div><div class="card"><div class="x1">${x1}</div>${legend}</div>` : ""}
    <div class="sec"><h3>📒 Mein Sticker-Album (${d.stk.length} von ${STICKERS.length})</h3></div>
    <div class="card"><div class="album">${STICKERS.map(s => (d.stk.includes(s) ? `<span>${s}</span>` : `<span class="no">?</span>`)).join("")}</div>
      <div class="muted" style="margin-top:8px">Für jede Übung mit 2 oder 3 Sternen bekommst du einen neuen Sticker.</div></div>
  </div>`;
}

function renderSet() {
  const p = P(), s = G.set;
  const sw = (k, on) => `<button class="switch" data-toggle="${k}" aria-pressed="${!!on}" aria-label="umschalten"></button>`;
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">⚙️ Einstellungen</div></div>
    <div class="card">
      <div class="set-row"><span class="row"><span class="ava" style="width:46px;height:46px;font-size:28px">${p.av}</span><span><b>${esc(p.name)}</b><br><span class="muted">Klasse ${p.cls}</span></span></span><button class="btn small ghost" data-act="edit-prof">Ändern</button></div>
      <div class="set-row"><span>Anderes Kind</span><button class="btn small ghost" data-act="who">Wechseln</button></div>
    </div>
    <div class="sec"><h3>Hören und Sprechen</h3></div>
    <div class="card">
      <div class="set-row"><span>Aufgaben automatisch vorlesen</span>${sw("auto", s.auto)}</div>
      <div class="set-row"><span>Töne</span>${sw("sfx", s.sfx)}</div>
      <div class="set-row"><span>Stimme</span><select id="voiceSel"><option value="">Automatisch</option>${VOICES.map(v => `<option value="${esc(v.name)}" ${v.name === s.voice ? "selected" : ""}>${esc(v.name)}</option>`).join("")}</select></div>
      <div class="set-row"><span>Sprechtempo</span><div class="seg">${[[0.8, "🐢"], [1, "🙂"], [1.15, "🐇"]].map(([r, l]) => `<button data-rate="${r}" aria-pressed="${s.rate === r}">${l}</button>`).join("")}</div></div>
      <div class="set-row"><span>Probe hören</span><button class="btn small ghost" data-act="test-voice">🔊 Hallo!</button></div>
      <div class="set-row"><span>Spracherkennung</span><span class="muted">${DICT ? "✅ bereit" : "❌ nicht in diesem Browser (Chrome benutzen)"}</span></div>
    </div>
    <div class="sec"><h3>🌦️ Jahreszeit</h3></div>
    <div class="card">${seasonSetHtml()}</div>
    <div class="sec"><h3>Tagesziel</h3></div>
    <div class="card"><div class="seg">${[10, 15, 20, 30].map(g => `<button data-goal="${g}" aria-pressed="${s.goal === g}">${g}</button>`).join("")}</div><div class="muted" style="margin-top:8px">Aufgaben pro Tag</div></div>
    <div class="sec"><h3>💾 Automatisch speichern</h3></div>
    <div class="card">
      <div class="set-row"><span>Gemalte Bilder automatisch speichern</span>${sw("autosave", s.autosave !== false)}</div>
      <div class="muted">Beim Malen wird das Bild alle 2 Minuten, beim Verlassen und vor einem neuen Bild von selbst unter „Meine Bilder“ gespeichert. Der Lernfortschritt (Sterne, Punkte, Taler) wird sowieso nach jeder Aufgabe automatisch gespeichert.</div>
    </div>
    <div class="sec"><h3>Sicherung (für Eltern)</h3></div>
    <div class="card">
      <div class="muted">Der Fortschritt wird auf diesem Gerät gespeichert. Mit einer Sicherungs-Datei kannst du ihn aufheben oder auf ein anderes Handy bringen.</div>
      <div class="set-row"><span>Erinnern, wenn die App 2-mal ohne Sicherung geschlossen wurde</span>${sw("bkremind", s.bkremind)}</div>
      <div class="padbar" style="justify-content:flex-start"><button class="btn small" data-act="backup">💾 Sicherung speichern</button><button class="btn small ghost" data-act="restore">📂 Sicherung laden</button></div>
      <input type="file" id="restoreFile" accept=".json,application/json" hidden>
    </div>
    <div class="sec"><h3>🔄 Fortschritt zurücksetzen</h3></div>
    <div class="card">
      <div class="muted">Nur für <b>${esc(p.name)}</b>. Name, Klasse und gemalte Bilder bleiben. Die anderen Kinder sind nicht betroffen.</div>
      <div class="padbar" style="justify-content:flex-start;flex-wrap:wrap"><button class="btn small ghost" data-act="reset-learn">⭐ Nur Lernfortschritt</button><button class="btn small orange" data-act="reset-all">🔄 Alles auf Anfang</button></div>
      <div class="muted" style="margin-top:12px"><b>Nur Lernfortschritt:</b> Sterne, Wiederholen, Tage und Statistik auf null – Punkte, Taler, Belohnungen und Lumis Haus bleiben.<br><b>Alles auf Anfang:</b> auch Punkte, Level, Taler, Sticker, Belohnungen, Pokale und Lumis Haus.</div>
      ${undoReset() ? `<div class="padbar" style="justify-content:flex-start"><button class="btn small green" data-act="reset-undo">↩️ Zurückholen (Stand vom ${undoReset().when})</button></div>` : ""}
    </div>
    <div class="sec"><h3>📲 App an andere schicken</h3></div>
    <div class="card">
      <div class="muted">Schick die App z. B. per WhatsApp an Familie und Freunde. Sie ist kostenlos und braucht keine Anmeldung. Jedes Handy hat seine eigene App mit eigenem Fortschritt.</div>
      <div class="share-links"><b>📱 Android-App zum Installieren:</b><span>${APK_URL}</span><b>🌐 Falls das nicht geht – im Browser:</b><span>${WEB_URL}</span></div>
      <div class="padbar" style="justify-content:flex-start"><button class="btn small green" data-act="share-wa">💬 Per WhatsApp schicken</button><button class="btn small ghost" data-act="share-qr">🔳 QR-Code zeigen</button><button class="btn small ghost" data-act="share-app">📤 Anders teilen</button></div>
      <div class="muted" style="margin-top:8px">🔳 <b>QR-Code:</b> Das andere Handy scannt ihn einfach mit der Kamera – praktisch, wenn ihr nebeneinander sitzt.</div>
    </div>
    <div class="sec"><h3>ℹ️ Über die App</h3></div>
    <button class="unit" data-go="guide" style="--c:var(--grn, #4caf50)"><span class="ic">📖</span><span class="sp"><span class="n">Anleitung</span><span class="muted">So funktioniert die App</span></span><span style="font-size:22px">›</span></button>
    <button class="unit" data-go="news" style="--c:var(--sun, #ffb020);margin-top:10px"><span class="ic">🆕</span><span class="sp"><span class="n">Was ist neu?</span><span class="muted">Neues in Version ${APP_VER}</span></span><span style="font-size:22px">›</span></button>
    <button class="unit" data-go="impr" style="--c:var(--sky)"><span class="ic">ℹ️</span><span class="sp"><span class="n">Über die App</span><span class="muted">Idee, Umsetzung, Datenschutz</span></span><span style="font-size:22px">›</span></button>
    <p class="muted" style="text-align:center;margin-top:22px">Lern-App Klasse 1–6 · Version ${APP_VER}${NATIVE ? " · Android-App" : ""}</p>
  </div>`;
  $("#voiceSel").addEventListener("change", e => { G.set.voice = e.target.value; save(); say("Hallo! Ich bin Lumi, die Lern-Eule."); });
  $("#restoreFile").addEventListener("change", e => { const f = e.target.files[0]; if (f) restore(f); });
}
/* Über die App (1.24, Wunsch: „so ein Impressum wie bei meinem Schichtplan“; 1.24.1: kein „Impressum“ mehr, Name gekürzt) */
function renderImpr() {
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">ℹ️ Über die App</div></div>
    <div class="card impr">
      <p class="impapp"><span class="e">🦉</span><span><b>Lern-App Klasse 1–6</b><br><span class="muted">Lernen mit Lumi, der Lern-Eule: Buchstaben, Zahlen, Rechnen, Schreiben, Lesen, Deutsch, Englisch, Welt und Natur und Formen – mit Sternen, Belohnungen, Spielen und Malen</span></span></p>
      <h4>Idee und Konzept</h4><p><b>Hans-Jürgen S.</b></p>
      <h4>Umsetzung</h4><p>Programmiert und gestaltet von <b>Claude</b>, dem KI-Assistenten von Anthropic, nach der Idee und den Vorgaben von Hans-Jürgen S.</p>
      <h4>Hinweise</h4><p>Die App ist ein privates, kostenloses Lern-Angebot für Kinder. Sie hat keine Werbung und keine Käufe – Punkte und Taler sind nur Spielgeld in der App. Die Aufgaben orientieren sich am Schulstoff der Klassen 1 bis 6, können aber je nach Bundesland und Schule abweichen. Sie ersetzt nicht den Unterricht. Alle Inhalte wurden sorgfältig erstellt, aber ohne Gewähr.</p>
      <h4>Datenschutz</h4><p>Alle Daten (Namen der Kinder, Lernfortschritt, Punkte, Lumis Haus und gemalte Bilder) werden <b>nur auf diesem Gerät</b> gespeichert. Es gibt kein Benutzerkonto und keinen Server, der Daten sammelt.</p>
      <p><b>Vorlesen und Sprechen:</b> Vorgelesen wird mit der Stimme des Handys. Wenn du auf 🎤 tippst, erkennt der Sprachdienst des Handys bzw. des Browsers (meist von Google) das Gesprochene – dafür kann die Aufnahme an diesen Dienst geschickt werden. Gespeichert wird in der App nur das erkannte Wort.</p>
      <p>Sonst verlassen Daten das Gerät nur, wenn du es selbst antippst: beim Speichern einer Sicherung oder eines Bildes und beim Weiterschicken der App. Die App liegt bei GitHub Pages, die Schriftarten kommen von Google Fonts. Die Android-App fragt einmal am Tag bei GitHub nach, ob es eine neue Version gibt – dabei werden keine persönlichen Daten übertragen.</p>
      <h4>Bilder, Klänge, Schrift</h4><p>Bilder und Symbole sind die Emojis deines Geräts. Ausmalbilder, Formen, Lumis Haus, Animationen und Klänge werden in der App selbst erzeugt. Schriften: Fredoka und Andika (SIL Open Font License).</p>
      <p class="smeta">© ${new Date().getFullYear()} Hans-Jürgen S. · Version ${APP_VER}</p>
    </div>
  </div>`;
}
function backup() {
  const json = JSON.stringify({ app: "lernapp-klasse-1-6", v: 1, date: new Date().toISOString(), G }, null, 1);
  if (NATIVE) {
    const ok = NATIVE.saveFile(btoa(unescape(encodeURIComponent(json))), `lernapp-sicherung-${dayStr()}.json`, "application/json");
    if (ok) bkSaved();
    return toast(ok ? "Sicherung gespeichert (Ordner „Download › Lern-App“)." : "Sicherung hat nicht geklappt.");
  }
  const blob = new Blob([json], { type: "application/json" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob); a.download = `lernapp-sicherung-${dayStr()}.json`;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
  bkSaved();
  toast("Sicherung gespeichert (im Download-Ordner).");
}
/* Erinnerung an die Sicherung (1.23.1/1.23.2, Wunsch: wenn ich die App zweimal geschlossen habe, ohne zu speichern,
   fragen, ob der Fortschritt als Datei aufs Handy soll). Gezählt wird beim ÖFFNEN (zuverlässig auch nach dem Wegwischen,
   Schließen selbst meldet das Handy nicht sicher): jeder Start bzw. jedes Zurückkommen (frühestens 10 s nach der letzten Zählung), solange es
   ungesicherten Fortschritt gibt (Stand ≠ Stand der letzten Sicherung). Beim 3. Öffnen = nach 2-mal Schließen → Frage.
   „lernapp_bk“ = {sig: Stand bei der letzten Sicherung, n: gezählte Öffnungen, t: Zeit der letzten Zählung}. */
const BK_KEY = "lernapp_bk";
function bkGet() { try { return JSON.parse(localStorage.getItem(BK_KEY) || "null") || {}; } catch (e) { return {}; } }
function bkPut(o) { try { localStorage.setItem(BK_KEY, JSON.stringify(o)); } catch (e) {} }
function dataSig() { const s = JSON.stringify(G.data); let h = 5381; for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0; return s.length + ":" + h; }
function bkSaved() { bkPut({ sig: dataSig(), n: 0, t: Date.now() }); }
const bkUnsaved = b => G.profiles.length && Object.keys(G.data).length && dataSig() !== b.sig;
function bkOpened() {
  const b = bkGet();
  if (!bkUnsaved(b) || Date.now() - (b.t || 0) < 10000) return;
  b.n = (b.n || 0) + 1; b.t = Date.now(); bkPut(b);
}
function bkRemind(tries = 0) {
  if (!G.set.bkremind || !P()) return;
  const b = bkGet();
  if ((b.n || 0) < 3 || !bkUnsaved(b)) return;
  if (SES || GAME || document.querySelector(".modal")) { if (tries < 20) setTimeout(() => bkRemind(tries + 1), 15000); return; } // später nochmal
  b.n = 1; bkPut(b); // bei „Später“ erst nach zwei weiteren Malen wieder fragen
  ask("Du hast die App schon <b>2-mal geschlossen</b>, ohne deinen Fortschritt zu sichern.<br><small>Jetzt als Datei auf dem Handy speichern? Dann geht nichts verloren, auch wenn das Handy kaputt geht oder die App gelöscht wird.</small>", "💾 Ja, speichern", "Später", "💾")
    .then(ok => ok && backup());
}
// kurz warten: beim Start ergänzt die App noch fehlende Felder (D()), erst danach den Stand vergleichen
document.addEventListener("visibilitychange", () => { if (!document.hidden) setTimeout(() => { bkOpened(); bkRemind(); }, 1500); });
setTimeout(bkOpened, 1500);
setTimeout(bkRemind, 6000);
function restore(file) {
  const r = new FileReader();
  r.onload = () => {
    try {
      const o = JSON.parse(r.result);
      if (!o || o.app !== "lernapp-klasse-1-6" || !o.G || !Array.isArray(o.G.profiles)) throw 0;
      ask(`Sicherung vom ${esc(String(o.date || "").slice(0, 10))} laden?<br><small>Der jetzige Stand wird ersetzt.</small>`, "Laden", "Abbrechen", "📂").then(ok => {
        if (!ok) return;
        localStorage.setItem(STORE, JSON.stringify(o.G));
        G = loadG(); if (!P()) G.cur = G.profiles[0] && G.profiles[0].id;
        bkSaved(); toast("Sicherung geladen."); VIEW = { v: "home" }; render();
      });
    } catch (e) { toast("Diese Datei ist keine Sicherung der Lern-App."); }
  };
  r.readAsText(file);
}

/* ---------- Fortschritt zurücksetzen (1.23) ----------
   Vorher wird der alte Stand in „lernapp_undo“ gemerkt → „↩️ Zurückholen“, bis zum nächsten Zurücksetzen. */
const UNDO_KEY = "lernapp_undo";
function undoReset() {
  try { const u = JSON.parse(localStorage.getItem(UNDO_KEY) || "null"); return u && u.id === G.cur && u.data ? u : null; } catch (e) { return null; }
}
const LEARN_KEYS = ["stars", "plays", "rev", "hist", "ok", "all", "bestStreak"];
async function resetProgress(all) {
  const p = P();
  const ok = await ask(all ? `Wirklich <b>alles</b> von ${esc(p.name)} auf Anfang setzen?<br><small>Sterne, Punkte, Taler, Sticker, Belohnungen und Lumis Haus sind dann weg.</small>`
    : `Lernfortschritt von ${esc(p.name)} zurücksetzen?<br><small>Alle Sterne und Wiederholungen sind dann weg. Punkte, Taler und Belohnungen bleiben.</small>`, "Ja, zurücksetzen", "Nein", "🔄");
  if (!ok) return;
  const d = G.data[p.id] || {};
  const n = new Date();
  try { localStorage.setItem(UNDO_KEY, JSON.stringify({ id: p.id, data: d, when: `${n.getDate()}.${n.getMonth() + 1}. ${pad2(n.getHours())}:${pad2(n.getMinutes())} Uhr` })); } catch (e) {}
  if (all) G.data[p.id] = { coins: 0 };
  else LEARN_KEYS.forEach(k => delete d[k]);
  D(); save(); renderSet();
  toast(all ? "Alles auf Anfang! 🌱 Viel Spaß beim Neustart." : "Lernfortschritt zurückgesetzt. ⭐ Los geht's!");
}
async function undoProgress() {
  const u = undoReset();
  if (!u) return;
  if (!(await ask("Den alten Stand zurückholen?<br><small>Was seit dem Zurücksetzen geübt wurde, ist dann weg.</small>", "Ja, zurückholen", "Nein", "↩️"))) return;
  G.data[u.id] = u.data; save();
  try { localStorage.removeItem(UNDO_KEY); } catch (e) {}
  D(); renderSet(); toast("Der alte Stand ist wieder da! ↩️");
}

/* ---------- eigenes Frage-Fenster (das Fenster des Browsers zeigt die Internet-Adresse an) ---------- */
function ask(msg, ok = "Ja", cancel = "Nein", icon = "🦉") {
  return new Promise(res => {
    const d = document.createElement("div");
    d.className = "modal";
    d.innerHTML = `<div class="modal-box"><div class="v-emo" style="font-size:56px">${icon}</div><div class="modal-msg">${msg}</div><div class="padbar"><button class="btn ghost" data-m="0">${cancel}</button><button class="btn orange" data-m="1">${ok}</button></div></div>`;
    d.addEventListener("click", e => { const b = e.target.closest("[data-m]"); if (b || e.target === d) { e.stopPropagation(); d.remove(); res(!!b && b.dataset.m === "1"); } });
    document.body.appendChild(d);
  });
}
/* QR-Code zeigen (1.33, Wunsch: „App auch anders teilen, per QR-Code“): das andere Handy scannt mit der Kamera.
   Zwei Codes: Android-App (APK) und Browser-Link (geht auf jedem Handy, auch iPhone). Muster fertig in src/qr.js. */
let QR_KEY = "apk";
function showQR(key) {
  if (key) QR_KEY = key;
  let d = $("#qrModal");
  const fresh = !d;
  if (fresh) { d = document.createElement("div"); d.id = "qrModal"; d.className = "modal qr-modal"; document.body.appendChild(d); }
  const apk = QR_KEY === "apk";
  d.innerHTML = `<div class="modal-box qr-box"><div class="seg qr-seg"><button data-qr="apk" aria-pressed="${apk}">📱 Android-App</button><button data-qr="web" aria-pressed="${!apk}">🌐 Browser · iPhone</button></div>
    <div class="qr-code">${qrSvg(QR_KEY)}</div>
    <div class="qr-help">${apk
      ? "📷 Mit der <b>Kamera</b> vom anderen Handy auf den Code halten und den Link antippen.<br>Dann die Datei öffnen → <b>„Installieren“</b>. Falls das Handy fragt: „Aus dieser Quelle zulassen“.<br><small>Nur für Android. Klappt es nicht? Oben „🌐 Browser“ wählen.</small>"
      : "📷 Mit der <b>Kamera</b> auf den Code halten und den Link antippen – die App öffnet sich im Browser.<br>Das geht auf <b>jedem Handy</b>, auch iPhone und Tablet.<br><small>Tipp: Im Browser-Menü „Zum Startbildschirm“ bzw. „App installieren“ wählen.</small>"}</div>
    <button class="btn green wide" data-qr="close">Fertig</button></div>`;
  if (fresh) {
    d.addEventListener("click", e => { const b = e.target.closest("[data-qr]"); if (e.target === d || (b && b.dataset.qr === "close")) { e.stopPropagation(); back(); return; } if (b) { e.stopPropagation(); showQR(b.dataset.qr); } });
    pushLayer(() => { const m = $("#qrModal"); if (m) m.remove(); });
    say(apk ? "Scanne den Code mit der Kamera vom anderen Handy." : "Scanne den Code mit der Kamera. Das geht auf jedem Handy.");
  }
}
/* App weitergeben (1.20): Nachricht mit beiden Links – erst die Android-App (APK), darunter der Browser-Link,
   falls das Installieren nicht geht (z. B. Diensthandy mit Arbeitsprofil). */
const WEB_URL = "https://onkelstuka-droid.github.io/Lern-App-Klasse-1-6/";
const shareMsg = () => `Hallo! 👋 Hier ist eine kostenlose Lern-App für Kinder (Klasse 1–6): Buchstaben, Zahlen, Rechnen, Schreiben und Spiele.

📱 Als Android-App installieren:
${APK_URL}
(Datei öffnen → „Installieren“. Falls das Handy fragt: „Aus dieser Quelle zulassen“.)

🌐 Falls das nicht geht, einfach im Browser öffnen:
${WEB_URL}
(In Chrome oben auf ⋮ → „App installieren“, dann ist sie wie eine App auf dem Startbildschirm.)`;
/* 1.22.1 (Wunsch: nicht erst eine Internetseite, sondern gleich WhatsApp): direkt über whatsapp://send.
   Browser auf Android: intent://-Link mit Ersatz-Seite wa.me, falls WhatsApp fehlt (macht Chrome selbst). */
function shareWhatsApp() {
  const t = encodeURIComponent(shareMsg()), web = "https://wa.me/?text=" + t, app = "whatsapp://send?text=" + t;
  if (NATIVE) { if (typeof NATIVE.openUrl === "function") NATIVE.openUrl(app); else location.href = app; return; }
  if (/Android/i.test(navigator.userAgent)) { location.href = `intent://send?text=${t}#Intent;scheme=whatsapp;package=com.whatsapp;S.browser_fallback_url=${encodeURIComponent(web)};end`; return; }
  let left = false; const hid = () => { if (document.hidden) left = true; };
  document.addEventListener("visibilitychange", hid);
  location.href = app;
  setTimeout(() => { document.removeEventListener("visibilitychange", hid); if (!left && !document.hidden) window.open(web, "_blank"); }, 1500);
}
async function shareApp() {
  const text = shareMsg();
  if (NATIVE && typeof NATIVE.shareText === "function") { NATIVE.shareText(text); return; }
  try { if (navigator.share) { await navigator.share({ text }); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  try { await navigator.clipboard.writeText(text); toast("Nachricht kopiert – jetzt z. B. in WhatsApp einfügen."); } catch (e) { toast("Bitte die Links oben abschreiben oder lange drücken zum Kopieren."); }
}

/* ======================= ÜBEN ======================= */
let SES = null;
const PRAISE = ["Super!", "Toll gemacht!", "Klasse!", "Richtig!", "Prima!", "Spitze!", "Genau!", "Wow, sehr gut!", "Perfekt!", "Wow, super!", "Stark!"];
function startUnit(uid) {
  const u = UNIT[uid];
  let tasks = [];
  try { tasks = u.gen(); } catch (e) { console.error(e); }
  if (!tasks.length) return toast("Hier gibt es gerade keine Aufgaben.");
  openSession({ uid, title: u.name, icon: u.icon, tasks });
}
function startReview() {
  const due = revDue().sort((a, b) => a.b - b.b || a.d - b.d).slice(0, 12);
  if (!due.length) return toast("Gerade gibt es nichts zu wiederholen. 🎉");
  openSession({ uid: "rev", title: "Wiederholen", icon: "🔁", tasks: shuffle(due.map(r => JSON.parse(JSON.stringify(r.t)))) });
}
function openSession(o) {
  SES = { ...o, i: 0, ok: 0, n: o.tasks.length, xp: 0, tries: 0, answered: false, again: 0, streak: 0, best: 0 };
  $("#ses").hidden = false; document.body.style.overflow = "hidden";
  if (!STACK.some(c => c.ses)) { const c = () => closeSession(); c.ses = true; pushLayer(c); }
  showTask();
}
function closeSession() {
  stopSay(); stopListen(); hideFb();
  if (SES && !SES.done && SES.xp > 0) { // mittendrin beendet (z. B. aus Versehen zurück): Punkte trotzdem behalten (1.34)
    const d = D(), old = d.xp; d.xp += SES.xp; gainPoints(old, d.xp); save();
    toast(`Übung beendet. Deine ${SES.xp} Punkte behältst du! ⭐`);
  }
  SES = null; PADS = null;
  $("#ses").hidden = true; document.body.style.overflow = "";
  render();
}
const curT = () => SES.tasks[SES.i];
/* Antworten untereinander statt nebeneinander, wenn der Platz für lange Wörter nicht reicht */
const optLong = o => { const w = Math.max(...o.flatMap(x => String(x).split(/[\s-]/).map(y => y.length))); return o.some(x => String(x).length > 16) || w > (o.length === 3 ? 7 : 12); };

function showTask() {
  let t = curT();
  if (t.type === "speak" && !DICT) { t = SES.tasks[SES.i] = { ...t.fb, key: t.key }; }
  SES.tries = 0; SES.answered = false; SES.inp = ""; PADS = null;
  hideFb(); stopListen();
  const pct = (SES.i / SES.tasks.length) * 100;
  $("#sesTrack").innerHTML = `<i style="width:${pct}%"></i><span style="left:${Math.max(6, Math.min(94, pct))}%">🦉</span>`;
  $("#sesCount").textContent = `${Math.min(SES.i + 1, SES.tasks.length)}/${SES.tasks.length}`;
  const head = `<div class="qcard"><button class="say-btn" data-act="say" aria-label="Vorlesen">🔊</button><div class="qtext ${t.cls || ""}">${fracHtml(t.cls === "calc" ? t.q.replace(/\?/g, '<span class="qbox">?</span>') : t.q)}</div>${t.vis || ""}${t.again ? `<div class="muted">Diese Aufgabe nochmal 💪</div>` : ""}</div>`;
  let body = "";
  if (t.type === "choice") {
    SES.opts = shuffle(t.opts);
    const ot = t.ot || "word", long = ot === "word" && optLong(SES.opts);
    body = `<div class="opts ${ot} n${SES.opts.length}${long ? " long" : ""}">${SES.opts.map((o, i) => `<button class="opt" data-opt="${i}">${fracHtml(esc(o))}</button>`).join("")}</div>`;
  } else if (t.type === "num") {
    const fn = t.neg ? "−" : t.dec ? "," : "";
    body = `<div class="row" style="margin-bottom:12px">${DICT ? `<button class="mic small" data-act="mic-num" aria-label="Zahl sagen">🎤</button>` : ""}<div class="ans sp" id="ans" style="margin:0"><span class="ph">?</span></div></div>
      <div class="heard" id="heard" ${DICT ? "" : "hidden"}></div>
      <div class="pad">${[1, 2, 3, 4, 5, 6, 7, 8, 9].map(k => `<button data-k="${k}">${k}</button>`).join("")}<button class="fn" data-k="${fn || "c"}">${fn || "🧽"}</button><button data-k="0">0</button><button class="fn" data-k="del" aria-label="Löschen">⌫</button><button class="go" data-k="ok" style="grid-column:1/-1">Fertig ✓</button></div>`;
  } else if (t.type === "speak") {
    body = `<button class="mic" data-act="mic-speak" aria-label="Sprechen">🎤</button><div class="heard" id="heard">Tippe auf das Mikrofon und sprich laut.</div><button class="link" data-act="tap-instead">Lieber antippen</button>`;
  } else if (t.type === "trace" || t.type === "write") {
    body = `<div class="padwrap"><canvas class="draw" id="pad"></canvas></div><div id="tstars" class="tstars"></div>
      <div class="padbar">${t.type === "trace" ? `<button class="btn ghost small" data-act="demo">👀 Zeig mir</button>` : ""}<button class="btn ghost small" data-act="pad-clear">🧽 Löschen</button><button class="btn green" data-act="pad-check">Fertig ✓</button></div>`;
  } else if (t.type === "type") {
    body = `<div class="padbar" style="margin:-4px 0 14px"><button class="btn small" data-act="say">🔊 Nochmal hören</button><button class="btn small ghost" data-act="say-slow">🐢 Langsam</button></div>
      <input class="textin" id="tin" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="done" placeholder="Hier schreiben …">
      <div class="padbar"><button class="btn green wide" data-act="type-check">Prüfen ✓</button></div><div id="diff" class="diff" style="text-align:center;margin-top:10px"></div>`;
  }
  $("#sesBody").innerHTML = head + body;
  $("#sesBody").scrollTop = 0;
  if (t.type === "trace" || t.type === "write") PADS = makePad($("#pad"), t);
  if (t.type === "type") { const inp = $("#tin"); inp.addEventListener("keydown", e => { if (e.key === "Enter") checkType(); }); }
  if (G.set.auto || t.autoSay) setTimeout(() => { if (SES && curT() === t) say(introSpeech(t)); }, 300);
}

/* Was beim Start einer Aufgabe vorgelesen wird */
function introSpeech(t) {
  const q = plain(t.q);
  let txt = t.say || q;
  // Hör-Aufgaben (z. B. „Welche Zahl hörst du?“): erst die Frage, dann das Gehörte
  if (t.autoSay && t.say && t.say !== q) txt = q + " … " + t.say;
  // Klasse 1–2: Antwort-Wörter mit vorlesen, weil viele Kinder noch nicht gut lesen
  const p = P();
  if (t.type === "choice" && (t.ot || "word") === "word" && p && p.cls <= 2 && SES && SES.opts) {
    const o = SES.opts.map(x => (t.alang === "en" ? `[en:${x}]` : speechText(x).trim())).filter(Boolean);
    const same = new Set(o.map(x => x.toLowerCase())).size < o.length;
    if (!same && o.length > 1 && o.join(" ").length < 120) txt += " … " + o.slice(0, -1).join(", ") + " oder " + o[o.length - 1] + "?";
  }
  return txt;
}

/* ---- Antworten ---- */
function maxTries(t) { if (t.type === "choice") return t.opts.length <= 2 ? 1 : 2; if (t.type === "speak") return 2; return 2; }
function wrong(msg) {
  const t = curT();
  SES.tries++;
  if (SES.tries >= maxTries(t)) return finish(false);
  sfx(false);
  showFb("try", `<div class="msg"><span class="owl">${lumi()}</span>${msg || "Fast! Versuch es nochmal."}</div>`, false);
  setTimeout(() => { if (SES && !SES.answered) hideFb(); }, 1800);
}
function answerText(t) {
  if (t.type === "speak") return esc(t.word);
  if (t.type === "trace" || t.type === "write") return esc(t.g);
  if (t.type === "type") return esc(t.a);
  if (t.type === "num") return esc(fmtN(Number(t.a)));
  return fracHtml(esc(t.a));
}
function record(t, ok) {
  const d = D();
  d.all++; if (ok) d.ok++;
  const k = dayStr(); d.hist[k] = (d.hist[k] || 0) + 1;
  if (t.key) {
    const r = d.rev[t.key] || { b: 0, d: 0, n: 0, w: 0 };
    r.n++;
    if (ok) r.b = Math.min(5, r.b + 1); else { r.b = 0; r.w++; }
    r.d = dayNum() + IVL[r.b];
    const copy = { ...t }; delete copy.again; r.t = copy;
    d.rev[t.key] = r;
  }
}
function finish(ok, extra = "") {
  const t = curT();
  if (SES.answered) return;
  SES.answered = true; stopListen();
  const first = ok && SES.tries === 0;
  if (!t.again) { record(t, first); if (first) SES.ok++; SES.xp += first ? 10 : ok ? 5 : 0; }
  else SES.xp += ok ? 3 : 0;
  if (!first && !t.again && SES.again < 5) { SES.again++; SES.tasks.push({ ...t, again: true }); }
  save();
  sfx(ok);
  if (t.labels) markLabels(t);
  SES.streak = first ? SES.streak + 1 : 0; // Serie: richtig beim ersten Versuch hintereinander
  SES.best = Math.max(SES.best, SES.streak);
  showStreak();
  if (ok) {
    const st = streakPraise(SES.streak), p = st ? st.t : pick(PRAISE);
    if (st) { SES.xp += st.bonus; if (st.big) confetti(st.big); setTimeout(() => wowSound(st.lvl), 250); }
    showFb("ok", `<div class="msg"><span class="owl">${st ? st.e : lumi()}</span>${p}</div>${st ? `<div class="sub streak-sub">🔥 ${SES.streak} richtig hintereinander · +${st.bonus} Bonus-Punkte</div>` : ""}${extra}${t.type === "choice" && t.hint && SES.tries ? `<div class="sub">${esc(t.hint)}</div>` : ""}`);
    if (G.set.auto) say(st ? st.say : p);
  } else {
    if (t.type === "choice") document.querySelectorAll(".opt").forEach((b, i) => { if (SES.opts[i] === t.a) b.classList.add("ok"); b.disabled = true; });
    if (t.type === "trace" || t.type === "write") PADS && PADS.showSolution();
    showFb("bad", `<div class="msg"><span class="owl">${lumi()}</span>Schau mal, so ist es richtig:</div><div class="sub sol">${answerText(t)}</div>${extra}${t.hint ? `<div class="sub">💡 ${esc(t.hint)}</div>` : ""}`);
    say(solutionSpeech(t));
  }
}
/* Lob wird größer, je mehr hintereinander richtig sind (1.11) */
function streakPraise(n) {
  const nm = P() ? P().name : "", N = nm ? ", " + nm : "";
  const W = {
    2: ["Wow, du bist super!", "Wow, zwei richtig hintereinander!", "Klasse! Weiter so!"],
    3: ["Wow, du bist echt krass!", "Wow, drei in Folge! Du bist super!", "Boah, du bist richtig gut!"],
    4: ["Du wirst immer besser! Mach weiter so!", "Wow, vier in Folge! Du bist der Hammer!", "Wow, du bist echt krass!"],
    5: [`Wow! Fünf in Folge! Du bist ein echter Star${N}!`, `Wahnsinn${N}! Du bist echt krass!`, "Wow! Fünf richtig! Du bist super!"],
    7: ["Wow! Sieben in Folge! Unglaublich!", `Du bist der Hammer${N}! Mach weiter so!`],
    10: [`Wow! Zehn in Folge! Rekord${N}! Du bist ein Champion!`, `Zehn richtig hintereinander! Du bist der Wahnsinn${N}!`],
    more: ["Wow, du wirst immer besser! Mach weiter so!", "Unglaublich! Du bist der Hammer!", `Boah, du bist echt krass${N}!`, "Wow! Du bist super! Mach weiter so!", `Du bist spitze${N}! Immer weiter!`]
  };
  const EMO = { 2: "😃", 3: "🔥", 4: "💪", 5: "🌟", 7: "🚀", 10: "🏆" };
  if (n < 2) return null;
  const list = W[n] || (n % 5 === 0 ? [`Wow! ${n} in Folge! Wahnsinn${N}!`, `${n} richtig hintereinander! Du bist ein Champion!`] : W.more);
  const t = pick(list), e = EMO[n] || (n % 5 === 0 ? "🏆" : "🔥");
  const bonus = n === 2 ? 2 : n < 5 ? 5 : n % 5 === 0 ? (n >= 10 ? 20 : 10) : n === 7 ? 10 : 5;
  const big = n === 3 ? 14 : n === 5 || n === 7 ? 30 : n % 5 === 0 ? 50 : n > 5 ? 10 : 0;
  return { e, t, say: t, bonus, big, lvl: n >= 5 ? 3 : n >= 3 ? 2 : 1 };
}
/* „Wow“-Geräusch: Stimme (Vokal u→a→u) plus Jubel/Klatschen, je nach Stufe größer */
function wowSound(lvl) {
  if (!G.set.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, dur = 0.55 + lvl * 0.12;
    // „Wooow“: Sägezahn durch zwei Formant-Filter, Tonhöhe hoch und wieder runter
    const o = AC.createOscillator(), f1 = AC.createBiquadFilter(), f2 = AC.createBiquadFilter(), g = AC.createGain(), mix = AC.createGain();
    o.type = "sawtooth";
    o.frequency.setValueAtTime(170, t); o.frequency.linearRampToValueAtTime(290, t + dur * 0.45); o.frequency.linearRampToValueAtTime(190, t + dur);
    f1.type = f2.type = "bandpass"; f1.Q.value = 6; f2.Q.value = 8;
    f1.frequency.setValueAtTime(320, t); f1.frequency.linearRampToValueAtTime(780, t + dur * 0.45); f1.frequency.linearRampToValueAtTime(350, t + dur);
    f2.frequency.setValueAtTime(800, t); f2.frequency.linearRampToValueAtTime(1200, t + dur * 0.45); f2.frequency.linearRampToValueAtTime(820, t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.5, t + 0.08); g.gain.setValueAtTime(0.5, t + dur * 0.7); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(f1); o.connect(f2); f1.connect(mix); f2.connect(mix); mix.gain.value = 0.9; mix.connect(g).connect(AC.destination);
    o.start(t); o.stop(t + dur + 0.05);
    if (lvl >= 2) { // Klatschen: viele kurze Rauschstöße
      const claps = lvl >= 3 ? 26 : 12;
      for (let k = 0; k < claps; k++) {
        const len = Math.round(AC.sampleRate * 0.03), buf = AC.createBuffer(1, len, AC.sampleRate), d = buf.getChannelData(0);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2);
        const src = AC.createBufferSource(), bp = AC.createBiquadFilter(), cg = AC.createGain();
        src.buffer = buf; bp.type = "bandpass"; bp.frequency.value = 1200 + Math.random() * 1400; cg.gain.value = 0.25 + Math.random() * 0.25;
        src.connect(bp).connect(cg).connect(AC.destination); src.start(t + 0.15 + Math.random() * (0.5 + lvl * 0.25));
      }
    }
    if (lvl >= 3) tone([784, 988, 1175, 1568], "triangle", 0.09, 0.3, 0.08);
  } catch (e) {}
}
function showStreak() {
  const el = $("#sesStreak");
  if (!el) return;
  el.hidden = !SES || SES.streak < 2;
  if (SES && SES.streak >= 2) { el.textContent = `🔥 ${SES.streak}`; el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump"); }
}
/* richtige Lösung zum Vorlesen (nie „undefined“: Schreib-Aufgaben haben ihre Lösung in t.g) */
function solutionSpeech(t) {
  let s;
  if (t.type === "speak") s = t.word || "";
  else if (t.type === "trace" || t.type === "write") s = t.g || "";
  else if (t.ot === "emoji") s = (t.labels && t.labels[t.a]) || "";
  else s = t.a == null ? "" : plain(t.a);
  return s && t.alang === "en" ? `[en:${s}]` : s;
}
function markLabels(t) { document.querySelectorAll(".opt").forEach((b, i) => { const l = t.labels[SES.opts[i]]; if (l && !b.querySelector(".lab")) b.insertAdjacentHTML("beforeend", `<span class="lab">${esc(l)}</span>`); }); }
function choose(i, el) {
  const t = curT();
  if (SES.answered || el.disabled) return;
  const o = SES.opts[i];
  if (o === t.a) { el.classList.add("ok"); document.querySelectorAll(".opt").forEach(b => (b.disabled = true)); finish(true); }
  else { el.classList.add("bad"); el.disabled = true; wrong(); }
}
function numKey(k) {
  if (SES.answered) return;
  const t = curT();
  if (k === "ok") return checkNum();
  if (k === "del") SES.inp = SES.inp.slice(0, -1);
  else if (k === "c") SES.inp = "";
  else if (k === "−") SES.inp = SES.inp.startsWith("−") ? SES.inp.slice(1) : "−" + SES.inp;
  else if (k === ",") { if (!SES.inp.includes(",")) SES.inp = (SES.inp || "0") + ","; }
  else if (SES.inp.replace(/\D/g, "").length < 9) SES.inp += k;
  void t; showInp();
}
function showInp(cls = "") { const a = $("#ans"); if (!a) return; a.className = "ans sp " + cls; a.innerHTML = SES.inp ? esc(SES.inp) : `<span class="ph">?</span>`; }
const numVal = s => Number(String(s).replace("−", "-").replace(",", "."));
function checkNum() {
  const t = curT();
  if (!SES.inp || SES.inp === "−") return toast("Tippe zuerst eine Zahl ein.");
  if (Math.abs(numVal(SES.inp) - Number(t.a)) < 1e-9) { showInp("ok"); finish(true); }
  else { showInp("bad"); SES.inp = ""; setTimeout(() => SES && !SES.answered && showInp(), 600); wrong(); }
}
function micNum(btn) {
  listen(btn, text => {
    const n = parseSpokenNum(text);
    const h = $("#heard"); if (h) h.innerHTML = `Ich habe gehört: <b>${esc(text)}</b>`;
    if (n === null || isNaN(n)) { if (h) h.innerHTML += " – das ist keine Zahl. Nochmal?"; return; }
    SES.inp = fmtN(n).replace(/ /g, ""); showInp(); checkNum();
  });
}
function micSpeak(btn) {
  const t = curT();
  listen(btn, (text, alts) => {
    const h = $("#heard"); if (h) h.innerHTML = `Ich habe gehört: <b>${esc(text)}</b>`;
    const ok = [text, ...(alts || [])].some(x => speechMatch(x, t.a, t.no));
    if (ok) finish(true, `<div class="sub">Du hast gesagt: „${esc(text)}“</div>`);
    else wrong(`Hmm, ich habe „${esc(text)}“ verstanden. Versuch es nochmal!`);
  }, t.lang === "en" ? "en-US" : "de-DE");
}
function tapInstead() {
  const t = curT();
  if (!t.fb) return;
  stopListen();
  SES.tasks[SES.i] = { ...t.fb, key: t.key, again: t.again };
  const tries = SES.tries; showTask(); SES.tries = tries;
}
function checkType() {
  const t = curT(), inp = $("#tin");
  if (SES.answered) return;
  const v = inp.value.trim();
  if (!v) return toast("Schreib zuerst das Wort.");
  if (v === t.a || (t.alts || []).includes(v)) { inp.style.borderColor = "var(--ok)"; finish(true); return; }
  const close = lev(v.toLowerCase(), t.a.toLowerCase());
  const hint = v.toLowerCase() === t.a.toLowerCase() ? "Fast! Achte auf groß und klein." : close <= 1 ? "Fast! Nur ein Buchstabe stimmt nicht." : "Hör nochmal genau hin!";
  if (SES.tries + 1 >= maxTries(t)) {
    $("#diff").innerHTML = `Du: ${[...v].map((c, i) => (t.a[i] === c ? esc(c) : `<span class="x">${esc(c)}</span>`)).join("")}`;
    return wrong();
  }
  inp.select(); say(t.a, 0.8); wrong(hint);
}
function nextTask() {
  if (!SES) return;
  SES.i++;
  if (SES.i >= SES.tasks.length) return showResult();
  showTask();
}
function showResult() {
  SES.done = true;
  const d = D(), r = SES.n ? SES.ok / SES.n : 0, st = r >= 0.9 ? 3 : r >= 0.7 ? 2 : 1;
  d.bestStreak = Math.max(d.bestStreak || 0, SES.best);
  stopSay(); hideFb();
  const oldXp = d.xp;
  d.xp += SES.xp;
  const gain = gainPoints(oldXp, d.xp), coinsWon = Math.max(1, Math.round(SES.xp / 10)) + gain.bonus;
  let sticker = null;
  if (SES.uid !== "rev") {
    d.stars[SES.uid] = Math.max(d.stars[SES.uid] || 0, st);
    const pl = d.plays[SES.uid] || { n: 0 };
    d.plays[SES.uid] = { n: pl.n + 1, last: dayNum() };
  }
  if (st >= 2) { const free = STICKERS.filter(s => !d.stk.includes(s)); if (free.length) { sticker = pick(free); d.stk.push(sticker); } }
  save();
  $("#sesTrack").innerHTML = `<i style="width:100%"></i><span style="left:94%">🦉</span>`;
  const msg = st === 3 ? "Fantastisch! Du bist ein Star!" : st === 2 ? "Sehr gut gemacht!" : "Gut geübt! Beim nächsten Mal klappt es noch besser.";
  $("#sesBody").innerHTML = `<div class="result">
    <div class="v-emo">${lumi("big")}</div><h1>${msg}</h1>
    <div class="big-stars">${[1, 2, 3].map(i => `<span style="${st >= i ? "" : "filter:grayscale(1);opacity:.25"}">⭐</span>`).join("")}</div>
    <p style="font-size:20px">${SES.ok} von ${SES.n} gleich beim ersten Mal richtig<br><b>+${SES.xp} Punkte</b>${SES.best >= 3 ? `<br>🔥 Längste Serie: <b>${SES.best}</b> hintereinander richtig` : ""}</p>
    <p style="font-size:19px;margin-top:-6px">🪙 <b>+${coinsWon} Taler</b> (du hast jetzt ${d.coins})</p>
    ${gain.fresh.map(r => `<div class="card unlock" style="margin:12px 0"><div class="muted">🎁 Neu freigeschaltet!</div><div class="sticker-new">${r.e}</div><b style="font-size:20px">${esc(r.n)}</b><div class="muted">Schau bei 🎁 Belohnungen!</div></div>`).join("")}
    ${!gain.fresh.length ? (() => { const nx = nextReward(); return `<div class="muted">Noch ${nx.need} Punkte bis: ${nx.r.e} ${esc(nx.r.n)}</div>`; })() : ""}
    ${sticker ? `<div class="card" style="margin:16px 0"><div class="muted">Neuer Sticker für dein Album!</div><div class="sticker-new">${sticker}</div></div>` : ""}
    <div class="padbar" style="flex-direction:column;align-items:stretch">
      ${SES.uid !== "rev" ? `<button class="btn orange wide" data-act="again">🔄 Nochmal üben</button>` : ""}
      <button class="btn green wide" data-act="ses-done">Fertig ✓</button></div></div>`;
  if (st >= 2) { confetti(); fanfare(); } else tone([523, 659]);
  if (G.set.auto) say(gain.fresh.length ? `${msg} Und du hast etwas Neues freigeschaltet: ${gain.fresh.map(r => r.n).join(", ")}!` : msg);
}
function showFb(kind, html, withNext = true) {
  const f = $("#fb");
  f.className = "fb show " + kind;
  f.innerHTML = `<div class="fb-in">${html}${withNext ? `<button class="btn ${kind === "ok" ? "green" : "orange"} wide" data-act="next">Weiter ➜</button>` : ""}</div>`;
}
function hideFb() { const f = $("#fb"); if (f) f.className = "fb"; }

/* ======================= SCHREIBFLÄCHE (Nachspuren / frei schreiben) ======================= */
let PADS = null;
function makePad(cv, t) {
  const ctx = cv.getContext("2d"), lay = layoutText(t.g), trace = t.type === "trace";
  const kid = [];
  let cur = null, demo = null, sol = false, s = 1, ox = 0, oy = 0, W = 0, H = 0;
  function size() {
    const r = cv.getBoundingClientRect(), dpr = devicePixelRatio || 1;
    W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const lw = trace ? lay.w : Math.max(lay.w, 64);
    s = Math.min((W - 28) / lw, (H - 12) / 102);
    ox = (W - lay.w * s) / 2; oy = (H - 100 * s) / 2 + 4 * s;
    draw();
  }
  const toG = e => { const r = cv.getBoundingClientRect(); return [(e.clientX - r.left - ox) / s, (e.clientY - r.top - oy) / s]; };
  function draw() {
    ctx.clearRect(0, 0, W, H);
    const Y = gy => oy + gy * s;
    ctx.fillStyle = "#fff7d1"; ctx.fillRect(0, Y(40), W, Y(70) - Y(40));
    for (const [y, c, w] of [[10, "#bcd5ee", 1.5], [40, "#bcd5ee", 1.5], [70, "#ef8f8f", 2.2], [92, "#bcd5ee", 1.5]]) { ctx.strokeStyle = c; ctx.lineWidth = w; ctx.beginPath(); ctx.moveTo(0, Y(y)); ctx.lineTo(W, Y(y)); ctx.stroke(); }
    ctx.save(); ctx.translate(ox, oy); ctx.scale(s, s); ctx.lineCap = ctx.lineJoin = "round";
    if (trace || sol) {
      ctx.strokeStyle = ctx.fillStyle = sol && !trace ? "rgba(34,180,107,.28)" : "#e4dcf8"; ctx.lineWidth = 15;
      for (const it of lay.items) for (const st of it.g.strokes) polyline(ctx, st.pts, it.x, st.dot ? 17 : 15);
      ctx.setLineDash([2, 4]); ctx.lineWidth = 1.2; ctx.strokeStyle = "#a493dc";
      for (const it of lay.items) for (const st of it.g.strokes) if (!st.dot) polyline(ctx, st.pts, it.x, 1.2);
      ctx.setLineDash([]);
      if (trace) for (const it of lay.items) it.g.strokes.forEach((st, k) => {
        const [x0, y0] = st.pts[0], j = Math.min(st.pts.length - 1, 6), [x1, y1] = st.pts[j], a = Math.atan2(y1 - y0, x1 - x0);
        ctx.fillStyle = "#22b46b"; ctx.beginPath(); ctx.arc(x0 + it.x, y0, 4.6, 0, Math.PI * 2); ctx.fill();
        if (!st.dot) { ctx.save(); ctx.translate(x0 + it.x + Math.cos(a) * 8, y0 + Math.sin(a) * 8); ctx.rotate(a); ctx.beginPath(); ctx.moveTo(3, 0); ctx.lineTo(-2, -2.6); ctx.lineTo(-2, 2.6); ctx.closePath(); ctx.fill(); ctx.restore(); }
        ctx.fillStyle = "#fff"; ctx.font = "600 6px Fredoka, sans-serif"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.fillText(String(k + 1), x0 + it.x, y0 + 0.4);
      });
    }
    ctx.strokeStyle = ctx.fillStyle = "#2e6be6"; ctx.lineWidth = 8;
    for (const st of kid) polyline(ctx, st, 0, 8);
    if (demo) {
      let left = demo.p;
      ctx.strokeStyle = ctx.fillStyle = "#ff9532"; ctx.lineWidth = 9;
      for (const it of lay.items) for (const st of it.g.strokes) {
        if (left <= 0) break;
        const n = Math.min(st.pts.length, Math.ceil(left));
        polyline(ctx, st.pts.slice(0, n), it.x, 9);
        if (left < st.pts.length) { const [px, py] = st.pts[n - 1]; ctx.font = "16px sans-serif"; ctx.textAlign = "left"; ctx.textBaseline = "bottom"; ctx.fillText("✏️", px + it.x - 2, py + 4); }
        left -= st.pts.length + 8;
      }
    }
    ctx.restore();
  }
  cv.addEventListener("pointerdown", e => { if (SES.answered) return; e.preventDefault(); cv.setPointerCapture(e.pointerId); demo = null; cur = [toG(e)]; kid.push(cur); draw(); });
  cv.addEventListener("pointermove", e => {
    if (!cur) return;
    const evs = e.getCoalescedEvents ? e.getCoalescedEvents() : [e];
    for (const ev of evs) { const p = toG(ev), l = cur[cur.length - 1]; if (Math.hypot(p[0] - l[0], p[1] - l[1]) > 0.7) cur.push(p); }
    draw();
  });
  const up = () => { cur = null; };
  cv.addEventListener("pointerup", up); cv.addEventListener("pointercancel", up);
  requestAnimationFrame(size);
  return {
    clear() { kid.length = 0; draw(); $("#tstars").textContent = ""; },
    demo() {
      const total = lay.items.reduce((a, it) => a + it.g.strokes.reduce((b, st) => b + st.pts.length + 8, 0), 0), t0 = performance.now();
      const step = now => { if (!demo) return; demo.p = ((now - t0) / 1000) * 45; draw(); if (demo.p < total) requestAnimationFrame(step); else setTimeout(() => { demo = null; draw(); }, 600); };
      demo = { p: 0 }; requestAnimationFrame(step); say(t.say || t.q);
    },
    showSolution() { sol = true; draw(); },
    resize: size,
    check() {
      if (!kid.length) return toast(trace ? "Fahr mit dem Finger über die graue Linie. ☝️" : "Schreib mit dem Finger in das Feld. ☝️");
      if (trace) {
        const r = traceScore(lay, kid), q = Math.min(r.cov, r.prec);
        if (r.cov >= 0.72 && r.prec >= 0.68) {
          const st = q >= 0.9 ? 3 : q >= 0.8 ? 2 : 1;
          $("#tstars").innerHTML = starsHtml(st);
          finish(true);
        } else {
          const why = r.cov < 0.72 ? "Fahr die ganze Linie nach – es fehlt noch ein Stück." : "Bleib mehr auf der grauen Linie.";
          kid.length = 0; draw(); wrong(why);
        }
      } else {
        const len = kid.reduce((a, st) => a + st.length, 0);
        if (len < 6) return toast("Schreib ein bisschen größer. ✍️");
        const res = recognize(kid, t.set);
        const ok = res[0].ch === t.g || (res[1] && res[1].ch === t.g && res[1].d <= res[0].d * 1.15);
        if (ok) finish(true);
        else { kid.length = 0; draw(); wrong(`Hmm, das sieht eher aus wie „${res[0].ch}“. Versuch es nochmal!`); }
      }
    }
  };
}

/* ======================= KLICKS ======================= */
document.addEventListener("click", e => {
  const el = e.target.closest("button, [data-act]");
  if (!el) return;
  const ds = el.dataset;
  if (ds.opt !== undefined && SES) return choose(Number(ds.opt), el);
  if (ds.k !== undefined && SES) return numKey(ds.k);
  if (GAME && gameClick(ds, el)) return;
  if (ds.act === "horse") return startHorse();
  if (ds.act === "car") return startCar();
  if (ds.act === "cat") return startCat();
  if (ds.act === "board") return startBoard();
  if (ds.act === "bunny") return startBunny();
  if (ds.act === "mmemo") return startMMemo();
  if (VIEW.v === "shop" && !SES && rewardClick(ds)) return;
  if (VIEW.v === "house" && !SES && houseClick(ds)) return;
  if (VIEW.v === "paint" && !SES && paintClick(ds, el, ds.act)) return;
  if (ds.unit) return startUnit(ds.unit);
  if (ds.area) return go({ v: "area", a: ds.area });
  if (ds.go) return go({ v: ds.go });
  if (ds.prof) { G.cur = ds.prof; save(); STACK.length = 0; VIEW = { v: "home" }; return render(); }
  if (ds.clsView) { VIEW.cls = Number(ds.clsView); return renderArea(); }
  if (ds.cls) { FORM.cls = Number(ds.cls); document.querySelectorAll("#fCls button").forEach(b => b.setAttribute("aria-pressed", b === el)); return; }
  if (ds.av) { FORM.av = ds.av; document.querySelectorAll("#fAv button").forEach(b => b.setAttribute("aria-pressed", b === el)); return; }
  if (ds.toggle) { G.set[ds.toggle] = !G.set[ds.toggle]; save(); el.setAttribute("aria-pressed", G.set[ds.toggle]); return; }
  if (ds.rate) { G.set.rate = Number(ds.rate); save(); renderSet(); say("So schnell spreche ich jetzt."); return; }
  if (ds.goal) { G.set.goal = Number(ds.goal); save(); return renderSet(); }
  if (ds.seasonSet) { G.set.season = ds.seasonSet; save(); applySeason(); return renderSet(); }
  switch (ds.act) {
    case "back": return back();
    case "reset-learn": return resetProgress(false);
    case "reset-all": return resetProgress(true);
    case "reset-undo": return undoProgress();
    case "who": G.cur = null; save(); STACK.length = 0; VIEW = { v: "home" }; return render();
    case "new-prof": FORM = null; return go({ v: "edit", id: null });
    case "edit-prof": FORM = null; return go({ v: "edit", id: G.cur });
    case "save-prof": {
      const name = FORM.name.trim();
      if (!name) { toast("Bitte gib einen Namen ein."); return $("#fName").focus(); }
      let p = FORM.id !== "new" && G.profiles.find(x => x.id === FORM.id);
      if (p) Object.assign(p, { name, cls: FORM.cls, av: FORM.av });
      else { p = { id: "k" + Date.now().toString(36), name, cls: FORM.cls, av: FORM.av }; G.profiles.push(p); }
      G.cur = p.id; save(); FORM = null; STACK.length = 0; VIEW = { v: "home" }; render(); scrollTo(0, 0);
      return say(`Hallo ${name}! Los geht's!`);
    }
    case "del-prof": {
      const p = G.profiles.find(x => x.id === FORM.id);
      if (!p) return;
      ask(`Profil von <b>${esc(p.name)}</b> mit allem Fortschritt löschen?`, "Löschen", "Nein", "🗑️").then(ok => {
        if (!ok) return;
        G.profiles = G.profiles.filter(x => x !== p); delete G.data[p.id];
        try { localStorage.removeItem("lernapp_bilder_" + p.id); } catch (e2) {}
        G.cur = null; save(); FORM = null; STACK.length = 0; VIEW = { v: "home" }; render();
      });
      return;
    }
    case "rev-start": return startReview();
    case "test-voice": return say(`Hallo ${P() ? P().name : ""}! Ich bin Lumi, die Lern-Eule.`);
    case "backup": return backup();
    case "restore": return $("#restoreFile").click();
    case "share-app": return shareApp();
    case "share-qr": return showQR();
    case "share-wa": return shareWhatsApp();
  }
  if (!SES) return;
  const t = curT();
  switch (ds.act) {
    case "quit": return back();
    case "say": return say(t.say || t.q);
    case "say-slow": return say(t.say || t.q, 0.65);
    case "next": return nextTask();
    case "mic-num": return micNum(el);
    case "mic-speak": return micSpeak(el);
    case "tap-instead": return tapInstead();
    case "demo": return PADS && PADS.demo();
    case "pad-clear": return PADS && PADS.clear();
    case "pad-check": return SES.answered ? nextTask() : PADS && PADS.check();
    case "type-check": return checkType();
    case "again": { const uid = SES.uid; SES = null; return startUnit(uid); }
    case "ses-done": return back();
  }
});
let RZ = 0;
addEventListener("resize", () => { clearTimeout(RZ); RZ = setTimeout(() => { if (PADS && SES) PADS.resize(); if (PAINT && VIEW.v === "paint" && !SES && document.contains(PAINT.cv)) PAINT.resize(); }, 150); });

/* Android-App: gibt es eine neuere App-Hülle (APK)? Dann einmal am Tag fragen, ob sie geladen werden soll.
   Lern-Inhalte kommen sowieso immer live – das betrifft nur Änderungen an der App selbst. */
const APK_URL = "https://github.com/onkelstuka-droid/Lern-App-Klasse-1-6/releases/latest/download/Lern-App.apk";
function checkAppUpdate() {
  if (!NATIVE || !navigator.onLine) return;
  let st = {};
  try { st = JSON.parse(localStorage.getItem("lernapp_upd") || "{}"); } catch (e) {}
  if (st.day === dayStr()) return;
  fetch("https://api.github.com/repos/onkelstuka-droid/Lern-App-Klasse-1-6/releases/latest", { cache: "no-store" })
    .then(r => r.ok ? r.json() : null).then(rel => {
      const m = rel && /^app-[\d.]+-(\d+)$/.exec(rel.tag_name || "");
      if (!m) return;
      const mine = typeof NATIVE.appBuild === "function" ? NATIVE.appBuild() : 0;
      if (+m[1] <= mine) return;
      const go = () => {
        if (SES || document.querySelector(".modal")) return setTimeout(go, 20000); // nicht mitten in einer Übung
        try { localStorage.setItem("lernapp_upd", JSON.stringify({ day: dayStr() })); } catch (e) {}
        const first = mine === 0; // allererste App-Version: einmalig anders signiert
        ask(first ? "Es gibt eine neue Version der Lern-App! 🎉<br><br><b>Nur dieses eine Mal:</b> zuerst ⚙️ Einstellungen → „💾 Sicherung speichern“, dann die alte App löschen und die neue installieren. Ab dann geht es ohne Löschen."
                  : "Es gibt eine neue Version der Lern-App! 🎉<br>Jetzt herunterladen und installieren? Dein Fortschritt bleibt erhalten.",
            "📥 Herunterladen", "Später", "🎁").then(ok => {
          if (!ok) return;
          if (typeof NATIVE.openUrl === "function") NATIVE.openUrl(APK_URL); else location.href = APK_URL;
        });
      };
      go();
    }).catch(() => {});
}

/* ======================= START ======================= */
initDict();
if (G.cur && !P()) G.cur = null;
render();
setTimeout(checkAppUpdate, 3000);
