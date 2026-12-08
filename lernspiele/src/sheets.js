/* ======================= LERNSPIELE FÜR SENIOREN: BLÄTTER =======================
   Jedes Blatt: SH(id, Gruppe, Symbol, Titel, Beschreibung, gen, {leader, fix})
   gen(r) bekommt einen Zufallsgenerator (fester Startwert → gleiche Vorschau und gleicher Druck)
   und liefert {pages:[{instr, body}], sol: HTML oder null}. */

const CATS = [
  ["abc", "🔤", "Von A bis Z"], ["mem", "🧠", "Gedächtnis"], ["wort", "✏️", "Wörter bilden"], ["samm", "📝", "Sammeln"],
  ["sprache", "💬", "Sprache"], ["raetsel", "🔍", "Rätsel"], ["wissen", "🎓", "Wissen und Quiz"], ["zahl", "🔢", "Zahlen und Logik"],
  ["konz", "👁️", "Konzentration"], ["gruppe", "🤸", "Für die Gruppe"]
];
const SHEETS = [];
const SH = (id, cat, icon, title, desc, gen, o = {}) => SHEETS.push({ id, cat, icon, title, desc, gen, leader: !!o.leader, fix: !!o.fix });
let CFG = { skip: true };
const N = n => CFG.big ? Math.round(n * 0.8) : n; // bei großer Schrift weniger Aufgaben, damit alles auf eine Seite passt

/* ---------- Werkzeuge ---------- */
function RNG(seed) {
  let a = (seed >>> 0) || 1;
  const f = () => { a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  f.int = n => Math.floor(f() * n);
  f.range = (lo, hi) => lo + f.int(hi - lo + 1);
  f.pick = arr => arr[f.int(arr.length)];
  f.shuf = arr => { const b = arr.slice(); for (let i = b.length - 1; i > 0; i--) { const j = f.int(i + 1); [b[i], b[j]] = [b[j], b[i]]; } return b; };
  f.sample = (arr, n) => f.shuf(arr).slice(0, n);
  return f;
}
const esc = s => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const UP = s => s.toUpperCase();
const ALPHA = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const LET = () => CFG.skip ? ALPHA.replace(/[QXY]/g, "") : ALPHA;
const base = ch => ({ "Ä": "A", "Ö": "O", "Ü": "U" })[ch] || ch;
const firstL = w => base(UP(w.trim()[0] || ""));
const range = n => [...Array(n).keys()];
const lines = (n, cls = "") => `<div class="lns ${cls}">${range(n).map(() => '<div class="ln"></div>').join("")}</div>`;
const numLines = (n, cols = 2) => `<div class="nl c${cols}" style="grid-template-rows:repeat(${Math.ceil(n / cols)},auto)">${range(n).map(i => `<div class="ln"><b>${i + 1}.</b></div>`).join("")}</div>`;
const boxes = (n, first = "") => `<span class="bxs">${range(n).map(i => `<span class="bx">${i === 0 ? first : ""}</span>`).join("")}</span>`;
const ol = items => `<ol class="tasks">${items.map(x => `<li>${x}</li>`).join("")}</ol>`;
const solList = items => `<ol class="sl">${items.map(x => `<li>${x}</li>`).join("")}</ol>`;
const page = (instr, body) => ({ instr, body });
const euro = c => (c / 100).toFixed(2).replace(".", ",") + " €";
const byLetter = list => { const m = {}; list.forEach(w => { const l = firstL(w); (m[l] = m[l] || []).push(w); }); return m; };
const wordsOf = key => D_list(D_ABC[key][1]);
const cleanUp = w => UP(w).replace(/[^A-ZÄÖÜ]/g, "");

/* Multiple Choice: [Frage, richtig, falsch, falsch] */
function mcBlock(r, rowsArr) {
  return ol(rowsArr.map(q => `<div class="q">${esc(q[0])}</div><div class="opts">${r.shuf(q.slice(1)).map(o => `<span class="opt"><span class="cb"></span>${esc(o)}</span>`).join("")}</div>`));
}
/* Verbinden: zwei Spalten mit Punkten */
function connectBlock(r, pairs, headL = "", headR = "") {
  const right = r.shuf(pairs.map(p => p[1]));
  return `<table class="conn">${headL ? `<tr class="ch"><th>${headL}</th><td></td><th>${headR}</th></tr>` : ""}${pairs.map((p, i) => `<tr><td class="l">${esc(p[0])}<span class="dot"></span></td><td class="gap"></td><td class="r"><span class="dot"></span>${esc(right[i])}</td></tr>`).join("")}</table>`;
}

/* ================= 🔤 VON A BIS Z ================= */
function abcTable(keys) {
  return r => {
    const L = LET(), h = Math.min(12, (CFG.big ? 172 : 200) / L.length).toFixed(1);
    const head = `<tr><th class="lt"></th>${keys.map(k => `<th>${D_ABC[k][0]}</th>`).join("")}</tr>`;
    const body = L.split("").map(l => `<tr style="height:${h}mm"><td class="lt">${l}</td>${keys.map(() => "<td></td>").join("")}</tr>`).join("");
    const ex = keys.map(k => byLetter(wordsOf(k)));
    const sol = `<table class="abc sol"><tr><th class="lt"></th>${keys.map(k => `<th>${D_ABC[k][0]}</th>`).join("")}</tr>${L.split("").map((l, i) => `<tr><td class="lt">${l}</td>${ex.map(m => `<td>${(m[l] ? r.sample(m[l], 2) : ["–"]).map(esc).join(", ")}</td>`).join("")}</tr>`).join("")}</table>`;
    return { pages: [page(`Finden Sie zu jedem Buchstaben ein passendes Wort. Nicht jedes Feld muss gefüllt werden – Hauptsache, der Kopf arbeitet!`, `<table class="abc">${head}${body}</table>`)], sol };
  };
}
function abcSingle(key, title) {
  return r => {
    const L = LET().split(""), half = Math.ceil(L.length / 2), h = Math.min(17, 215 / half).toFixed(1);
    const col = ls => `<div class="abc1">${ls.map(l => `<div class="row" style="height:${h}mm"><b>${l}</b><span></span></div>`).join("")}</div>`;
    const words = wordsOf(key), m = byLetter(words);
    const sol = words.length ? `<p class="exl">${L.map(l => `<b>${l}:</b> ${m[l] ? r.sample(m[l], 3).map(esc).join(", ") : "–"}`).join(" · ")}</p>` : null;
    return { pages: [page(`${title} – finden Sie zu möglichst vielen Buchstaben ein Wort.`, `<div class="two">${col(L.slice(0, half))}${col(L.slice(half))}</div>`)], sol };
  };
}
SH("abc_slb", "abc", "🏙️", "Stadt – Land – Beruf", "Tabelle von A bis Z", abcTable(["stadt", "land", "beruf"]));
SH("abc_slf", "abc", "🌊", "Stadt – Land – Fluss", "Der Klassiker als Tabelle", abcTable(["stadt", "land", "fluss"]));
SH("abc_tpb", "abc", "🐾", "Tier – Pflanze – Beruf", "Tabelle von A bis Z", abcTable(["tier", "pflanze", "beruf"]));
SH("abc_namen", "abc", "👥", "Frauenname – Männername – Tier", "Tabelle von A bis Z", abcTable(["vornameF", "vornameM", "tier"]));
SH("abc_essen", "abc", "🍽️", "Obst/Gemüse – Essen – Getränk", "Tabelle von A bis Z", abcTable(["obstgem", "essen", "getraenk"]));
SH("abc_freizeit", "abc", "⚽", "Hobby – Sportart – Kleidung", "Tabelle von A bis Z", abcTable(["hobby", "sport", "kleidung"]));
SH("abc_haus", "abc", "🏡", "Haushalt – Garten – Instrument", "Tabelle von A bis Z", abcTable(["haushalt", "garten", "musik"]));
SH("abc_reise", "abc", "🧳", "Land – Stadt – Essen", "Tabelle von A bis Z", abcTable(["land", "stadt", "essen"]));
SH("abc_mensch", "abc", "🙂", "Beruf – Hobby – Eigenschaft", "Tabelle von A bis Z", abcTable(["beruf", "hobby", "eigensch"]));
SH("abc_natur", "abc", "🌳", "Tier – Pflanze – Fluss", "Tabelle von A bis Z", abcTable(["tier", "pflanze", "fluss"]));
[["hobby", "🎨", "Hobbys von A bis Z"], ["stadt", "🏙️", "Städte von A bis Z"], ["land", "🌍", "Länder von A bis Z"], ["beruf", "👷", "Berufe von A bis Z"],
 ["tier", "🦊", "Tiere von A bis Z"], ["pflanze", "🌷", "Pflanzen von A bis Z"], ["vornameF", "👩", "Frauennamen von A bis Z"], ["vornameM", "👨", "Männernamen von A bis Z"],
 ["obstgem", "🍎", "Obst und Gemüse von A bis Z"], ["essen", "🍲", "Gerichte von A bis Z"], ["getraenk", "☕", "Getränke von A bis Z"], ["sport", "🏅", "Sportarten von A bis Z"],
 ["kleidung", "👗", "Kleidung von A bis Z"], ["haushalt", "🧹", "Dinge im Haushalt von A bis Z"], ["garten", "🌻", "Im Garten von A bis Z"], ["suess", "🍰", "Süßes und Kuchen von A bis Z"],
 ["musik", "🎻", "Musikinstrumente von A bis Z"], ["verb", "🏃", "Tätigkeiten von A bis Z"], ["eigensch", "💛", "Gute Eigenschaften von A bis Z"], ["fluss", "🚣", "Flüsse von A bis Z"],
 ["frueher", "📻", "Was es früher gab – von A bis Z"], ["gluck", "😊", "Was mich glücklich macht – von A bis Z"]
].forEach(([k, ic, t]) => SH("abz_" + k, "abc", ic, t, "Ein Wort zu jedem Buchstaben", abcSingle(k, t)));

const COMMON = "ABDEFGHKLMNPRSTW";
SH("abc_mag", "abc", "❤️", "Mag ich – mag ich nicht", "Zwei Buchstaben, eigene Vorlieben", r => {
  const [a, b] = r.sample(COMMON.split(""), 2);
  const box = (t, l) => `<div class="box"><h3>${t} <span class="big">${l}</span> anfangen</h3>${lines(N(8))}</div>`;
  return { pages: [page("Schreiben Sie auf, was Ihnen einfällt. Es gibt kein Richtig oder Falsch!", box("Dinge, die ich mag, die mit", a) + box("Dinge, die ich nicht mag, die mit", b))], sol: null };
});
function allWords() {
  if (allWords.c) return allWords.c;
  const set = new Set();
  const add = w => { w = String(w).trim(); if (w && !/[ \-()]/.test(w)) set.add(w); };
  Object.values(D_ABC).forEach(v => D_list(v[1]).forEach(add));
  D_DICT.forEach(w => /^[A-ZÄÖÜ]/.test(w) && add(w));
  GRUPPEN.forEach(g => g.m.forEach(add)); BILDER.forEach(b => add(b.n));
  Object.values(D_MEM).forEach(v => v[1].split(",").forEach(x => add(x.split("|")[1])));
  return allWords.c = [...set];
}
SH("abc_anfang", "abc", "🅰️", "Wörter mit dem gleichen Anfang", "Drei Buchstaben, viele Wörter", r => {
  const ls = r.sample(COMMON.split(""), 3), all = allWords();
  const body = ls.map(l => `<div class="box"><h3>Wörter, die mit <span class="big">${l}</span> anfangen</h3><div class="two">${lines(4)}${lines(4)}</div></div>`).join("");
  return { pages: [page("Schreiben Sie zu jedem Buchstaben möglichst viele Wörter auf: Tiere, Namen, Dinge, Städte – alles ist erlaubt.", body)],
    sol: ls.map(l => `<p><b>${l}:</b> ${r.sample(all.filter(w => firstL(w) === l), 14).map(esc).join(", ")}</p>`).join("") };
});
SH("abc_satz", "abc", "🗣️", "ABC-Sätze", "Alle Wörter mit dem gleichen Buchstaben", r => {
  const ls = r.sample("ABDEFGHKLMNPRSTW".split(""), 6);
  return { pages: [page("Bilden Sie Sätze, in denen (fast) jedes Wort mit dem gleichen Buchstaben anfängt.<br>Beispiel: <i>„<b>A</b>nna <b>a</b>ngelt <b>a</b>m <b>A</b>bend <b>A</b>ale.“</i>",
    ls.map(l => `<div class="srow"><span class="big">${l}</span>${lines(2)}</div>`).join(""))], sol: null };
});

/* ================= 🧠 GEDÄCHTNIS ================= */
function memSheet(key, mode) {
  return r => {
    const pool = D_MEM[key][1].split(",").map(x => x.split("|"));
    const pick = r.sample(pool, 12), rest = pool.filter(p => !pick.includes(p));
    const grid = `<div class="memgrid">${r.shuf(pick).map(p => `<div>${p[0]}</div>`).join("")}</div>`;
    const p1 = page("Schauen Sie sich die Gegenstände gut an. Sie haben <b>zwei Minuten</b> Zeit …<br><b>Dann das Blatt umdrehen!</b>", grid);
    let p2;
    if (mode === "schreib") p2 = page("Welche Gegenstände waren auf der Vorderseite? Schreiben Sie alle auf, an die Sie sich erinnern. Nicht zurückblättern!", numLines(16));
    else {
      const extra = r.sample(rest, Math.min(8, rest.length));
      const other = Object.keys(D_MEM).filter(k => k !== key).flatMap(k => D_MEM[k][1].split(",").map(x => x.split("|"))).filter(o => !pool.some(p => p[1] === o[1]));
      const opts = r.shuf(pick.concat(extra, r.sample(other, 20 - pick.length - extra.length)));
      p2 = page("Welche Gegenstände waren auf der Vorderseite? Kreuzen Sie an. Nicht zurückblättern!<br><small>(12 Dinge waren zu sehen.)</small>",
        `<div class="cklist">${opts.map(o => `<div><span class="cb"></span>${esc(o[1])}</div>`).join("")}</div>`);
    }
    return { pages: [p1, p2], sol: `<p>${pick.map(p => `${p[0]} ${esc(p[1])}`).join(" · ")}</p>` };
  };
}
Object.entries(D_MEM).forEach(([k, v]) => {
  SH("mem_k_" + k, "mem", v[1].split("|")[0], `Gut hingeschaut: ${v[0]} (ankreuzen)`, "Vorderseite anschauen, Rückseite ankreuzen – leichter", memSheet(k, "kreuz"));
  SH("mem_s_" + k, "mem", v[1].split("|")[0], `Gut hingeschaut: ${v[0]} (aufschreiben)`, "Vorderseite anschauen, Rückseite aufschreiben – schwerer", memSheet(k, "schreib"));
});

/* ================= ✏️ WÖRTER BILDEN ================= */
function countL(w) { const m = {}; for (const c of w) m[c] = (m[c] || 0) + 1; return m; }
function subWords(long) {
  const have = countL(long), out = new Map();
  allWords().concat(D_DICT).forEach(w => {
    const u = cleanUp(w);
    if (u.length < 3 || u.length >= long.length || u === long || (out.has(u) && /^[A-ZÄÖÜ]/.test(out.get(u)))) return;
    const m = countL(u);
    if (Object.keys(m).every(c => (have[c] || 0) >= m[c])) out.set(u, w);
  });
  return [...out.values()].sort((a, b) => b.length - a.length || a.localeCompare(b, "de"));
}
const longName = w => w.replace(/AE/g, "Ä").replace(/UE/g, "Ü").replace(/OE/g, "Ö");
D_LONG.forEach((long, i) => {
  SH("wb_" + long.toLowerCase(), "wort", "🧩", `Wörter bilden ${i + 1}: ${long.length} Buchstaben`, `Aus den Buchstaben von „${long[0]}…“ neue Wörter legen`, r => {
    const letters = r.shuf(long.split(""));
    const tiles = `<div class="tiles">${letters.map(c => `<span style="transform:translateY(${r.range(-5, 5)}mm) rotate(${r.range(-6, 6)}deg)">${c}</span>`).join("")}</div>`;
    const subs = subWords(long);
    return {
      pages: [page("Bilden Sie aus diesen Buchstaben neue Wörter. Jeder Buchstabe darf in einem Wort nur so oft vorkommen, wie er oben steht.",
        tiles + numLines(20) + `<div class="bonus">⭐ <b>Bonus:</b> Welches lange Wort lässt sich aus <u>allen</u> Buchstaben legen?<span class="ln"></span></div>`)],
      sol: `<p><b>Das lange Wort: ${esc(long)}</b> ${long !== longName(long) ? "(" + longName(long) + ")" : ""}</p><p>Mögliche Wörter (Auswahl): ${subs.slice(0, 40).map(esc).join(", ") || "–"}</p>`
    };
  });
});

/* ================= 📝 SAMMELN ================= */
D_SAMMEL.forEach(([task, ex], i) => {
  SH("sa_" + i, "samm", "📝", task, "Möglichst viele finden – mindestens 10", r => ({
    pages: [page(`<span class="big2">${esc(task)}</span><br>Schreiben Sie möglichst viele auf. Schaffen Sie zehn? Oder sogar zwanzig?`, numLines(20))],
    sol: `<p>${esc(ex)}</p>`
  }), { fix: true });
});

/* ================= 💬 SPRACHE ================= */
SH("sp_sprich", "sprache", "📜", "Sprichwörter ergänzen", "12 Sprichwörter, das Ende fehlt", r => {
  const s = r.sample(SPRICH_L, 12);
  return { pages: [page("Wie geht das Sprichwort weiter? Schreiben Sie das Ende auf die Linie.", ol(s.map(x => `${esc(x[0])} <span class="fill"></span>`)))], sol: solList(s.map(x => `${esc(x[0])} <b>${esc(x[1])}</b>`)) };
});
SH("sp_sprich_mc", "sprache", "📜", "Sprichwörter: das richtige Ende", "Ankreuzen – drei Möglichkeiten", r => {
  const s = r.sample(SPRICH_L, N(10));
  return { pages: [page("Welches Ende ist richtig? Kreuzen Sie an.", mcBlock(r, s.map(x => [x[0] + " …", x[1], x[2], x[3]])))], sol: solList(s.map(x => `${esc(x[0])} <b>${esc(x[1])}</b>`)) };
});
SH("sp_lieder", "sprache", "🎵", "Lieder ergänzen", "Bekannte Volkslieder – ein Wort fehlt", r => {
  const s = r.sample(LIEDER_L, N(10));
  return { pages: [page("Ein Wort fehlt. Singen oder summen Sie leise mit – dann fällt es Ihnen bestimmt ein!", ol(s.map(x => `<small class="song">${esc(x[0])}</small><br>${esc(x[1]).replace("___", '<span class="fill s"></span>')}`)))], sol: solList(s.map(x => `${esc(x[0])}: <b>${esc(x[2])}</b>`)) };
});
SH("sp_gegen", "sprache", "↔️", "Gegenteile", "16 Wörter – das Gegenteil finden", r => {
  const s = r.sample(GEGEN_L, 16);
  return { pages: [page("Schreiben Sie das Gegenteil auf.", `<div class="pairs">${s.map(x => `<div><span>${esc(x[0])}</span> ↔ <span class="fill"></span></div>`).join("")}</div>`)], sol: `<p>${s.map(x => `${esc(x[0])} – <b>${esc(x[1])}</b>`).join(" · ")}</p>` };
});
SH("sp_gegen_v", "sprache", "↔️", "Gegenteile verbinden", "Linien ziehen", r => {
  const s = r.sample(GEGEN_L, 10);
  return { pages: [page("Verbinden Sie jedes Wort mit seinem Gegenteil.", connectBlock(r, s))], sol: `<p>${s.map(x => `${esc(x[0])} – ${esc(x[1])}`).join(" · ")}</p>` };
});
SH("sp_paare", "sprache", "🔗", "Was gehört zusammen?", "Paare verbinden: Messer und …", r => {
  const s = r.sample(PAARE_L, 10);
  return { pages: [page("Was gehört zusammen? Verbinden Sie mit einer Linie.", connectBlock(r, s))], sol: `<p>${s.map(x => `${esc(x[0])} – ${esc(x[1])}`).join(" · ")}</p>` };
});
SH("sp_ober", "sprache", "🗂️", "Oberbegriffe finden", "Rose, Tulpe, Nelke … sind?", r => {
  const g = r.sample(GRUPPEN, 10);
  return { pages: [page("Wie nennt man diese Gruppe? Schreiben Sie den Oberbegriff auf.", ol(g.map(x => `${r.sample(x.m, 4).map(esc).join(", ")}<br>→ <span class="fill"></span>`)))], sol: solList(g.map(x => esc(x.n))) };
});
SH("sp_passt", "sprache", "🚫", "Was passt nicht?", "Ein Wort gehört nicht dazu", r => {
  const g = r.sample(GRUPPEN, 10), odd = [];
  const rowsH = g.map(x => { const n = GRUPPEN.find(y => y.n === x.nah) || r.pick(GRUPPEN.filter(y => y !== x)); const o = r.pick(n.m.filter(w => !x.m.includes(w))); odd.push([o, x.n]); return r.shuf(r.sample(x.m, 4).concat(o)).map(w => `<span class="word">${esc(w)}</span>`).join(""); });
  return { pages: [page("In jeder Reihe passt ein Wort nicht dazu. Streichen Sie es durch.", ol(rowsH))], sol: solList(odd.map(o => `<b>${esc(o[0])}</b> (die anderen: ${esc(o[1])})`)) };
});
SH("sp_satz", "sprache", "✍️", "Sätze ergänzen", "Ein Wort fehlt im Satz", r => {
  const s = r.sample(SAETZE_L, N(12));
  return { pages: [page("Welches Wort fehlt?", ol(s.map(x => esc(x[0]).replace("___", '<span class="fill s"></span>'))))], sol: solList(s.map(x => `<b>${esc(x[1])}</b>`)) };
});
function brueckeSheet(hint) {
  return r => {
    const s = r.sample(D_BRUECKE, 12);
    return { pages: [page(`Welches Wort passt in die Mitte? Es bildet mit dem Wort davor <b>und</b> mit dem Wort danach ein neues Wort.<br>Beispiel: APFEL – <b>BAUM</b> – HAUS (Apfelbaum, Baumhaus)${hint ? "" : "<br><small>Ohne Hilfe – die Länge des Wortes ist nicht verraten.</small>"}`,
      `<div class="bruecke">${s.map(x => `<div><span>${UP(x[0])}</span>${hint ? boxes(x[1].length, UP(x[1][0])) : '<span class="fill s"></span>'}<span>${UP(x[2])}</span></div>`).join("")}</div>`)],
      sol: solList(s.map(x => `<b>${esc(x[1])}</b> (${esc(x[0] + x[1].toLowerCase())}, ${esc(x[1] + x[2].toLowerCase())})`)) };
  };
}
SH("sp_bruecke", "sprache", "🌉", "Brückenwörter (mit Hilfe)", "HAUS – ? – KLINKE, erster Buchstabe verraten", brueckeSheet(true));
SH("sp_bruecke2", "sprache", "🌉", "Brückenwörter (schwer)", "Ohne Hilfe", brueckeSheet(false));
SH("sp_tee", "sprache", "🫖", "Teekesselchen", "Ein Wort – zwei Bedeutungen", r => {
  const s = r.sample(D_TEEKESSEL, N(10));
  return { pages: [page("Ein Wort hat zwei ganz verschiedene Bedeutungen. Welches Wort ist gesucht?", ol(s.map(x => `${esc(x[1])} <i>und</i> ${esc(x[2])}<br>${boxes(x[0].length)}`)))], sol: solList(s.map(x => `<b>${esc(x[0])}</b>`)) };
});
SH("sp_reime", "sprache", "🎶", "Reime finden", "Haus – Maus", r => {
  const s = r.sample(D_REIME, 16);
  return { pages: [page("Finden Sie zu jedem Wort ein Reimwort. Wer schafft zwei?", `<div class="pairs">${s.map(x => `<div><span>${esc(x[0])}</span> – <span class="fill"></span></div>`).join("")}</div>`)], sol: `<p>${s.map(x => `${esc(x[0])}: ${esc(x[1])}`).join(" · ")}</p>` };
});
SH("sp_rede", "sprache", "🐻", "Redewendungen", "Was bedeutet das? Ankreuzen", r => {
  const s = r.sample(D_REDE, N(8));
  return { pages: [page("Was bedeutet die Redewendung? Kreuzen Sie an.", mcBlock(r, s.map(x => [`„${x[0]}“`, x[1], ...r.sample(D_REDE.filter(y => y !== x), 2).map(y => y[1])])))], sol: solList(s.map(x => `${esc(x[0])}: <b>${esc(x[1])}</b>`)) };
});
SH("sp_rueck", "sprache", "🔄", "Rückwärts gelesen", "ESAH → HASE", r => {
  const s = r.sample(BILDER.map(b => b.n).filter(w => /^[A-ZÄÖÜ][a-zäöüß]{3,7}$/.test(w)), 16);
  return { pages: [page("Diese Wörter stehen rückwärts. Wie heißen sie richtig?", `<div class="pairs">${s.map(w => `<div><span class="mono">${UP(w).split("").reverse().join("")}</span> → <span class="fill"></span></div>`).join("")}</div>`)], sol: `<p>${s.map(esc).join(" · ")}</p>` };
});
SH("sp_ordnen", "sprache", "🔀", "Sprichwörter ordnen", "Die Wörter sind durcheinander", r => {
  const s = r.sample(SPRICH_L, 8);
  return { pages: [page("Die Wörter sind durcheinandergeraten. Schreiben Sie das Sprichwort richtig auf.", ol(s.map(x => `<span class="shuf">${r.shuf((x[0] + " " + x[1]).replace(/[,.!?]/g, "").split(/\s+/)).map(esc).join(" / ")}</span>${lines(1)}`)))], sol: solList(s.map(x => esc(x[0] + " " + x[1]))) };
});
const plainUp = s => UP(s).replace(/Ä/g, "AE").replace(/Ö/g, "OE").replace(/Ü/g, "UE").replace(/[^A-Z ]/g, "");
SH("sp_geheim", "sprache", "🔐", "Geheimschrift: A = 1", "Zahlen in Buchstaben übersetzen", r => {
  const s = r.sample(SPRICH_L.filter(x => (x[0] + x[1]).length < 34), 4);
  const key = `<div class="key">${ALPHA.split("").map((c, i) => `<span><b>${c}</b>${i + 1}</span>`).join("")}</div>`;
  const enc = t => `<div class="code">${plainUp(t).split(" ").filter(Boolean).map(w => `<span class="cw">${w.split("").map(c => `<span class="cc"><i>${ALPHA.indexOf(c) + 1}</i><span class="bx"></span></span>`).join("")}</span>`).join("")}</div>`;
  return { pages: [page("Jeder Buchstabe ist durch eine Zahl ersetzt: A = 1, B = 2, C = 3 … Welches Sprichwort steckt dahinter? (Ä = AE, Ö = OE, Ü = UE)", key + s.map(x => enc(x[0] + " " + x[1])).join(""))], sol: solList(s.map(x => esc(x[0] + " " + x[1]))) };
});
SH("sp_geheim2", "sprache", "🕵️", "Geheimschrift: ein Buchstabe weiter", "B statt A, C statt B …", r => {
  const s = r.sample(SPRICH_L.filter(x => (x[0] + x[1]).length < 40), 5);
  const sh = t => plainUp(t).split("").map(c => c === " " ? " " : ALPHA[(ALPHA.indexOf(c) + 1) % 26]).join("");
  return { pages: [page("Jeder Buchstabe wurde durch den <b>nächsten</b> im ABC ersetzt (aus A wurde B, aus B wurde C …). Wie heißt das Sprichwort?<div class=\"abcline\">" + ALPHA.split("").join(" ") + "</div>",
    ol(s.map(x => `<span class="mono">${sh(x[0] + " " + x[1])}</span>${lines(1)}`)))], sol: solList(s.map(x => esc(x[0] + " " + x[1]))) };
});
const KETTEN = ["Haustür – Türschloss – Schlossgarten – Gartenzwerg – Zwergkaninchen", "Fußball – Ballkleid – Kleiderschrank – Schrankwand – Wandtafel", "Apfelbaum – Baumhaus – Haustier – Tierarzt – Arztpraxis", "Sonnenschirm – Schirmständer – Ständerlampe", "Schneemann – Mannschaft – Schaftstiefel", "Kaffeetasse – Tassenrand – Randstein – Steinpilz – Pilzsuppe", "Wochenende – Endspurt – Spurwechsel – Wechselgeld – Geldbörse", "Blumentopf – Topfdeckel – Deckelglas – Glastür"];
SH("sp_kette", "sprache", "⛓️", "Wörterkette", "Haustür – Türschloss – Schlossgarten …", r => {
  const s = r.sample(KETTEN, 5);
  return { pages: [page("Das zweite Wort wird zum Anfang des nächsten Wortes. Wie lang wird Ihre Kette?<br>Beispiel: Haus<b>tür</b> – <b>Tür</b>schloss – Schloss…",
    s.map(k => `<div class="srow"><span class="big3">${esc(k.split(" – ")[0])}</span> –${lines(2)}</div>`).join(""))], sol: solList(s.map(esc)) };
});
SH("sp_zusammen", "sprache", "🧱", "Wörter zusammensetzen", "Schnee + Mann = Schneemann", r => {
  const s = r.sample(D_BRUECKE, 8).map(x => [x[0], x[1]]);
  return { pages: [page("Verbinden Sie die Wortteile zu einem neuen Wort und schreiben Sie es auf.", connectBlock(r, s) + numLines(8))], sol: `<p>${s.map(x => esc(x[0] + x[1].toLowerCase())).join(" · ")}</p>` };
});
SH("sp_ablauf", "sprache", "🔢", "Was kommt zuerst?", "Abläufe aus dem Alltag ordnen", r => {
  const s = r.sample(ABLAUF, 3);
  return { pages: [page("Bringen Sie die Schritte in die richtige Reihenfolge. Schreiben Sie 1, 2, 3 … in die Kästchen.", s.map(a => `<div class="box"><h3>${esc(a.n)}</h3>${r.shuf(a.s).map(x => `<div class="step"><span class="bx"></span>${esc(x)}</div>`).join("")}</div>`).join(""))],
    sol: s.map(a => `<p><b>${esc(a.n)}:</b> ${a.s.map((x, i) => `${i + 1}. ${esc(x)}`).join(" · ")}</p>`).join("") };
});

/* ================= 🔍 RÄTSEL ================= */
const SALAT_THEMES = ["Obst", "Gemüse", "Tiere vom Bauernhof", "Tiere im Wald", "Möbel", "Werkzeug", "Kleidung", "Blumen", "Bäume", "Musikinstrumente", "Berufe", "Getränke", "Vögel", "Städte in Deutschland", "Länder"];
const scramble = (r, w) => { const u = UP(w); let s = u; for (let i = 0; i < 20 && s === u; i++) s = r.shuf(u.split("")).join(""); return s; };
SALAT_THEMES.forEach(t => {
  const g = GRUPPEN.find(x => x.n === t);
  SH("bs_" + t.toLowerCase().replace(/[^a-zäöü]/g, ""), "raetsel", "🔤", `Buchstabensalat: ${t}`, "Die Buchstaben sind durcheinander", r => {
    const s = r.shuf(g.m).slice(0, 10);
    return { pages: [page(`Thema: <b>${esc(t)}</b>. Die Buchstaben sind durcheinandergeraten. Wie heißen die Wörter?`, `<div class="pairs one">${s.map(w => `<div><span class="mono">${scramble(r, w)}</span> → <span class="fill"></span></div>`).join("")}</div>`)], sol: `<p>${s.map(esc).join(" · ")}</p>` };
  });
});
[["tiere", "Tiere und Pflanzen", ["tier", "pflanze"]], ["orte", "Städte und Länder", ["stadt", "land"]], ["essen", "Essen und Trinken", ["obstgem", "getraenk", "suess"]]].forEach(([id, t, keys]) => {
  SH("vk_" + id, "raetsel", "🅰️", `Vokale fehlen: ${t}`, "S_NN_NBL_M_ – die Selbstlaute fehlen", r => {
    const s = r.sample(keys.flatMap(wordsOf).filter(w => /^[A-ZÄÖÜ][a-zäöüß]{3,10}$/.test(w)), 14);
    return { pages: [page(`Thema: <b>${t}</b>. In diesen Wörtern fehlen die Selbstlaute (A, E, I, O, U, Ä, Ö, Ü). Ergänzen Sie sie.`, `<div class="pairs one">${s.map(w => `<div><span class="mono">${UP(w).replace(/[AEIOUÄÖÜ]/g, "_ ")}</span> → <span class="fill"></span></div>`).join("")}</div>`)], sol: `<p>${s.map(esc).join(" · ")}</p>` };
  });
});
Object.entries(D_SILBEN).forEach(([k, v]) => {
  SH("si_" + k, "raetsel", "🧩", `Silbenrätsel: ${v[0]}`, "Aus Silben Wörter zusammensetzen", r => {
    const words = r.sample(D_list(v[1]), 8);
    const syl = words.flatMap(w => w.split("-")).map(x => x.toLowerCase()).sort((a, b) => a.localeCompare(b, "de"));
    return { pages: [page(`Thema: <b>${v[0]}</b>. Setzen Sie die Silben zu ${words.length} Wörtern zusammen. Jede Silbe wird einmal gebraucht. Streichen Sie benutzte Silben durch.`,
      `<div class="syl">${syl.map(s => `<span>${esc(s)}</span>`).join("")}</div>` + `<div class="nl c2" style="grid-template-rows:repeat(4,auto)">${words.map((w, i) => `<div class="ln"><b>${i + 1}.</b><small>(${w.split("-").length} Silben)</small></div>`).join("")}</div>`)],
      sol: `<p>${words.map(w => esc(w.replace(/-/g, ""))).join(" · ")}</p>` };
  });
});
function wordSearch(r, words, N, diag) {
  const g = range(N).map(() => range(N).map(() => "")), placed = [];
  const dirs = diag ? [[0, 1], [1, 0], [1, 1]] : [[0, 1], [1, 0]];
  r.shuf(words).forEach(w => {
    const u = UP(w).replace(/ /g, "");
    if (u.length > N) return;
    for (let t = 0; t < 200; t++) {
      const [dy, dx] = r.pick(dirs), y = r.int(N - dy * (u.length - 1)), x = r.int(N - dx * (u.length - 1));
      if (u.split("").every((c, i) => !g[y + dy * i][x + dx * i] || g[y + dy * i][x + dx * i] === c)) {
        u.split("").forEach((c, i) => g[y + dy * i][x + dx * i] = c); placed.push({ w, cells: range(u.length).map(i => (y + dy * i) * N + x + dx * i) }); break;
      }
    }
  });
  const FILL = "EEEEENNNIIISSSRRRAAATTTDDHHULLCGMOBWFKZPV";
  const hit = new Set(placed.flatMap(p => p.cells));
  const cells = g.flat().map(c => c || FILL[r.int(FILL.length)]);
  const tbl = mark => `<table class="ws">${range(N).map(y => `<tr>${range(N).map(x => `<td${mark && hit.has(y * N + x) ? ' class="hit"' : ""}>${cells[y * N + x]}</td>`).join("")}</tr>`).join("")}</table>`;
  return { tbl, placed };
}
GRUPPEN.forEach(gr => {
  SH("ws_" + gr.n.toLowerCase().replace(/[^a-zäöü]/g, ""), "raetsel", "🔍", `Wörter suchen: ${gr.n}`, "Suchrätsel – waagerecht und senkrecht", r => {
    const { tbl, placed } = wordSearch(r, gr.m.filter(w => !/ß/.test(w) || true), 12, false);
    const found = placed.map(p => p.w).sort((a, b) => a.localeCompare(b, "de"));
    return { pages: [page(`Thema: <b>${esc(gr.n)}</b>. Finden Sie die ${found.length} Wörter im Gitter. Sie stehen waagerecht (→) oder senkrecht (↓). Kreisen Sie sie ein und haken Sie sie unten ab.`,
      tbl(false) + `<div class="cklist wl">${found.map(w => `<div><span class="cb"></span>${esc(w)}</div>`).join("")}</div>`)], sol: tbl(true) };
  });
});
SH("ws_mix_schwer", "raetsel", "🔎", "Wörter suchen: Gemischt (schwer)", "Auch schräg versteckt, 14 × 14", r => {
  const gs = r.sample(GRUPPEN, 3), words = gs.flatMap(g => r.sample(g.m.filter(w => w.length <= 12), 4));
  const { tbl, placed } = wordSearch(r, words, 14, true);
  const found = placed.map(p => p.w).sort((a, b) => a.localeCompare(b, "de"));
  return { pages: [page(`Finden Sie die ${found.length} Wörter. Sie stehen waagerecht (→), senkrecht (↓) oder schräg (↘).`, tbl(false).replace('class="ws"', 'class="ws s14"') + `<div class="cklist wl">${found.map(w => `<div><span class="cb"></span>${esc(w)}</div>`).join("")}</div>`)], sol: tbl(true).replace('class="ws"', 'class="ws s14"') };
});

/* ================= 🎓 WISSEN UND QUIZ ================= */
const mcSol = s => solList(s.map(x => `${esc(x[0])} <b>${esc(x[1])}</b>`));
SH("wi_maerchen", "wissen", "🏰", "Märchen-Quiz", "Rotkäppchen, Frau Holle & Co.", r => { const s = r.sample(MAERCHEN_L, N(10)); return { pages: [page("Kreuzen Sie die richtige Antwort an.", mcBlock(r, s))], sol: mcSol(s) }; });
SH("wi_damals1", "wissen", "📻", "Damals-Quiz (Teil 1)", "Erinnerungen an früher", r => { const s = r.sample(DAMALS_L.slice(0, 28), N(10)); return { pages: [page("Erinnern Sie sich? Kreuzen Sie die richtige Antwort an.", mcBlock(r, s))], sol: mcSol(s) }; });
SH("wi_damals2", "wissen", "📺", "Damals-Quiz (Teil 2)", "Erinnerungen an früher", r => { const s = r.sample(DAMALS_L.slice(28), N(10)); return { pages: [page("Erinnern Sie sich? Kreuzen Sie die richtige Antwort an.", mcBlock(r, s))], sol: mcSol(s) }; });
SH("wi_wissen", "wissen", "💡", "Allgemeinwissen", "Leichte Fragen zum Ankreuzen", r => { const s = r.sample(WISSEN_L, N(10)); return { pages: [page("Kreuzen Sie die richtige Antwort an.", mcBlock(r, s))], sol: mcSol(s) }; });
SH("wi_geo", "wissen", "🗺️", "Deutschland-Quiz", "Berge, Flüsse, Städte", r => { const s = r.sample(D_GEO, N(10)); return { pages: [page("Kreuzen Sie die richtige Antwort an.", mcBlock(r, s))], sol: mcSol(s) }; });
SH("wi_rf", "wissen", "✅", "Richtig oder falsch?", "15 Aussagen ankreuzen", r => {
  const s = r.sample(D_RF, N(15));
  return { pages: [page("Stimmt das? Kreuzen Sie <b>R</b> (richtig) oder <b>F</b> (falsch) an.", `<table class="rf"><tr><th></th><th>R</th><th>F</th></tr>${s.map((x, i) => `<tr><td>${i + 1}. ${esc(x[0])}</td><td><span class="cb"></span></td><td><span class="cb"></span></td></tr>`).join("")}</table>`)],
    sol: solList(s.map(x => `${esc(x[0])} <b>${x[1] === "r" ? "richtig" : "falsch"}</b>`)) };
});
Object.entries(D_VERB).forEach(([k, v]) => {
  SH("vb_" + k, "wissen", "🔗", `Verbinden: ${v[0]}`, "Was gehört zusammen? Linien ziehen", r => {
    const s = r.sample(v[1].split(",").map(x => x.split("|")), 9);
    return { pages: [page("Verbinden Sie, was zusammengehört, mit einer Linie.", connectBlock(r, s))], sol: `<p>${s.map(x => `${esc(x[0])} – ${esc(x[1])}`).join(" · ")}</p>` };
  });
});

/* ================= 🔢 ZAHLEN UND LOGIK ================= */
function calcTask(r, lvl) {
  const op = r.pick(lvl === 0 ? ["+", "+", "-", "-", "x"] : ["+", "-", "x", ":"]);
  let a, b;
  if (op === "+") { if (lvl === 0) { a = r.range(1, 15); b = r.range(1, 20 - a); } else if (lvl === 1) { a = r.range(11, 80); b = r.range(5, 99 - a); } else { a = r.range(12, 90) * 10 + r.range(0, 9); b = r.range(15, 99); } return [`${a} + ${b}`, a + b]; }
  if (op === "-") { if (lvl === 0) { a = r.range(5, 20); b = r.range(1, a); } else if (lvl === 1) { a = r.range(30, 100); b = r.range(5, a - 5); } else { a = r.range(200, 999); b = r.range(15, 199); } return [`${a} − ${b}`, a - b]; }
  if (op === "x") { if (lvl === 0) { a = r.pick([2, 5, 10]); b = r.range(1, 10); } else if (lvl === 1) { a = r.range(2, 10); b = r.range(2, 10); } else { a = r.range(11, 25); b = r.range(3, 9); } return [`${a} · ${b}`, a * b]; }
  b = lvl === 1 ? r.range(2, 10) : r.range(3, 12); const q = lvl === 1 ? r.range(2, 10) : r.range(6, 25); return [`${b * q} : ${b}`, q];
}
[["leicht", 0, "Plus und Minus bis 20, kleines Einmaleins"], ["mittel", 1, "Bis 100, Einmaleins, Teilen"], ["schwer", 2, "Größere Zahlen"]].forEach(([n, lvl, d]) => {
  SH("re_" + n, "zahl", "➕", `Kopfrechnen ${n}`, d, r => {
    const t = range(24).map(() => calcTask(r, lvl));
    return { pages: [page("Rechnen Sie im Kopf und schreiben Sie das Ergebnis auf.", `<div class="calc">${t.map(x => `<div>${x[0]} = <span class="fill s"></span></div>`).join("")}</div>`)], sol: `<p>${t.map(x => `${x[0]} = <b>${x[1]}</b>`).join(" · ")}</p>` };
  });
});
function seqTask(r, hard) {
  const kinds = hard ? ["alt", "inc", "fib", "mul3", "down", "two"] : ["add", "sub", "dbl", "add", "five"];
  const k = r.pick(kinds); let s = [];
  if (k === "add") { const a = r.range(1, 20), d = r.range(2, 9); s = range(8).map(i => a + d * i); }
  if (k === "sub") { const d = r.range(2, 9), a = d * 8 + r.range(5, 30); s = range(8).map(i => a - d * i); }
  if (k === "dbl") { const a = r.range(1, 3); s = range(8).map(i => a * 2 ** i); }
  if (k === "five") { const d = r.pick([5, 10, 25]), a = d * r.range(0, 4); s = range(8).map(i => a + d * i); }
  if (k === "alt") { const a = r.range(1, 20), p = r.range(2, 9), q = r.range(1, 5); let v = a; s = range(8).map(i => { const o = v; v += i % 2 ? -q : p; return o; }); }
  if (k === "inc") { let v = r.range(1, 10), d = 1; s = range(8).map(() => { const o = v; v += d++; return o; }); }
  if (k === "fib") { const a = r.range(1, 4), b = r.range(a, a + 3); s = [a, b]; while (s.length < 8) s.push(s[s.length - 1] + s[s.length - 2]); }
  if (k === "mul3") { const a = r.range(1, 2); s = range(8).map(i => a * 3 ** i); }
  if (k === "down") { const a = r.pick([640, 1280, 960, 320]); s = range(8).map(i => a / 2 ** i); }
  if (k === "two") { const a = r.range(1, 9), b = r.range(20, 40); s = range(8).map(i => i % 2 ? b - Math.floor(i / 2) * 2 : a + (i / 2) * 3); }
  return s;
}
[["leicht", false], ["schwer", true]].forEach(([n, hard]) => {
  SH("zr_" + n, "zahl", "🔢", `Zahlenreihen ${n}`, "Wie geht die Reihe weiter?", r => {
    const t = range(10).map(() => seqTask(r, hard));
    return { pages: [page("Finden Sie die Regel und setzen Sie die Reihe fort.", ol(t.map(s => `<span class="seq">${s.slice(0, 6).join("&ensp;")}&ensp;<span class="fill xs"></span>&ensp;<span class="fill xs"></span></span>`)))], sol: solList(t.map(s => `… <b>${s[6]}, ${s[7]}</b>`)) };
  });
});
function pyramid(r, n, hard) {
  const bottom = range(n).map(() => r.range(1, hard ? 15 : 9)), rowsP = [bottom];
  while (rowsP[0].length > 1) { const b = rowsP[0]; rowsP.unshift(range(b.length - 1).map(i => b[i] + b[i + 1])); }
  const show = rowsP.map((row, y) => row.map((v, x) => y === n - 1 ? !(hard && x === 0) : (hard && y === n - 2 && x === 0)));
  const draw = all => `<div class="pyr">${rowsP.map((row, y) => `<div>${row.map((v, x) => `<span${show[y][x] ? ' class="g"' : ""}>${all || show[y][x] ? v : ""}</span>`).join("")}</div>`).join("")}</div>`;
  return [draw(false), draw(true)];
}
[["leicht", 3, false], ["schwer", 4, true]].forEach(([n, size, hard]) => {
  SH("zm_" + n, "zahl", "🧱", `Zahlenmauern ${n}`, "Zwei Steine nebeneinander ergeben den Stein darüber", r => {
    const p = range(6).map(() => pyramid(r, size, hard));
    return { pages: [page("Rechnen Sie die zwei Steine nebeneinander zusammen und schreiben Sie das Ergebnis in den Stein darüber." + (hard ? " Manchmal muss man auch rückwärts rechnen!" : ""), `<div class="pyrs">${p.map(x => x[0]).join("")}</div>`)], sol: `<div class="pyrs small">${p.map(x => x[1]).join("")}</div>` };
  });
});
function sudoku(r, br, bc, clues) {
  const n = br * bc, pat = (i, j) => (bc * (i % br) + Math.floor(i / br) + j) % n;
  const rowsI = r.shuf(range(n / br)).flatMap(b => r.shuf(range(br)).map(k => b * br + k));
  const colsI = r.shuf(range(n / bc)).flatMap(s => r.shuf(range(bc)).map(k => s * bc + k));
  const nums = r.shuf(range(n).map(x => x + 1)), sol = rowsI.map(i => colsI.map(j => nums[pat(i, j)]));
  const P = sol.map(x => x.slice());
  const ok = (g, y, x, v) => { for (let k = 0; k < n; k++) if (g[y][k] === v || g[k][x] === v) return false; const y0 = y - y % br, x0 = x - x % bc; for (let a = 0; a < br; a++) for (let b = 0; b < bc; b++) if (g[y0 + a][x0 + b] === v) return false; return true; };
  const count = (g, lim) => {
    let best = null, bc2 = null;
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) if (!g[y][x]) { const c = range(n).map(v => v + 1).filter(v => ok(g, y, x, v)); if (!best || c.length < bc2.length) { best = [y, x]; bc2 = c; if (!c.length) return 0; } }
    if (!best) return 1;
    let t = 0; for (const v of bc2) { g[best[0]][best[1]] = v; t += count(g, lim - t); g[best[0]][best[1]] = 0; if (t >= lim) break; }
    return t;
  };
  let given = n * n;
  for (const c of r.shuf(range(n * n))) {
    if (given <= clues) break;
    const y = Math.floor(c / n), x = c % n, v = P[y][x]; P[y][x] = 0;
    if (count(P.map(z => z.slice()), 2) !== 1) P[y][x] = v; else given--;
  }
  const tbl = (g, cls) => `<table class="sud n${n} ${cls || ""}">${g.map((row, y) => `<tr${(y + 1) % br === 0 && y < n - 1 ? ' class="bb"' : ""}>${row.map((v, x) => `<td${(x + 1) % bc === 0 && x < n - 1 ? ' class="br"' : ""}>${v || ""}</td>`).join("")}</tr>`).join("")}</table>`;
  return [tbl(P), tbl(sol, "small")];
}
SH("su_4", "zahl", "🔲", "Sudoku 4 × 4 (leicht)", "Vier kleine Sudokus mit 1 bis 4", r => {
  const s = range(4).map(() => sudoku(r, 2, 2, 6));
  return { pages: [page("Jede Zahl von 1 bis 4 kommt in jeder Zeile, jeder Spalte und jedem dicken Viereck genau einmal vor.", `<div class="sudg">${s.map(x => x[0]).join("")}</div>`)], sol: `<div class="sudg small">${s.map(x => x[1]).join("")}</div>` };
});
SH("su_6", "zahl", "🔳", "Sudoku 6 × 6 (mittel)", "Zwei Sudokus mit 1 bis 6", r => {
  const s = range(2).map(() => sudoku(r, 2, 3, 16));
  return { pages: [page("Jede Zahl von 1 bis 6 kommt in jeder Zeile, jeder Spalte und jedem dicken Rechteck genau einmal vor.", `<div class="sudg">${s.map(x => x[0]).join("")}</div>`)], sol: `<div class="sudg small">${s.map(x => x[1]).join("")}</div>` };
});
SH("su_9", "zahl", "🧮", "Sudoku 9 × 9 (leicht)", "Das klassische Sudoku, mit vielen Hilfen", r => {
  const s = sudoku(r, 3, 3, 40);
  return { pages: [page("Jede Zahl von 1 bis 9 kommt in jeder Zeile, jeder Spalte und jedem dicken Quadrat genau einmal vor.", s[0])], sol: s[1] };
});
const NUMW = ["zwölf", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
function timeWords(h, m) {
  const H = x => NUMW[((x - 1) % 12) + 1], nx = h % 12 + 1;
  return { 0: (h === 1 ? "ein" : H(h)) + " Uhr", 5: "fünf nach " + H(h), 10: "zehn nach " + H(h), 15: "viertel nach " + H(h), 20: "zwanzig nach " + H(h), 25: "fünf vor halb " + H(nx), 30: "halb " + H(nx), 35: "fünf nach halb " + H(nx), 40: "zwanzig vor " + H(nx), 45: "viertel vor " + H(nx), 50: "zehn vor " + H(nx), 55: "fünf vor " + H(nx) }[m];
}
function clockSvg(h, m, hands) {
  let s = `<svg viewBox="-50 -50 100 100" class="clock"><circle r="47" fill="#fff" stroke="#000" stroke-width="2.2"/>`;
  for (let i = 0; i < 60; i++) { const a = i * Math.PI / 30, l = i % 5 ? 43 : 39; s += `<line x1="${(Math.sin(a) * 46).toFixed(1)}" y1="${(-Math.cos(a) * 46).toFixed(1)}" x2="${(Math.sin(a) * l).toFixed(1)}" y2="${(-Math.cos(a) * l).toFixed(1)}" stroke="#000" stroke-width="${i % 5 ? 0.6 : 1.6}"/>`; }
  for (let i = 1; i <= 12; i++) { const a = i * Math.PI / 6; s += `<text x="${(Math.sin(a) * 31).toFixed(1)}" y="${(-Math.cos(a) * 31 + 4).toFixed(1)}" text-anchor="middle" font-size="11" font-weight="700">${i}</text>`; }
  if (hands) { const ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30; s += `<line x2="${(Math.sin(ha) * 22).toFixed(1)}" y2="${(-Math.cos(ha) * 22).toFixed(1)}" stroke="#000" stroke-width="4" stroke-linecap="round"/><line x2="${(Math.sin(ma) * 36).toFixed(1)}" y2="${(-Math.cos(ma) * 36).toFixed(1)}" stroke="#000" stroke-width="2.4" stroke-linecap="round"/>`; }
  return s + `<circle r="2.6"/></svg>`;
}
const randTime = r => [r.range(1, 12), r.pick([0, 15, 30, 45, 0, 15, 30, 45, 5, 10, 20, 25, 35, 40, 50, 55])];
SH("uhr_lesen", "zahl", "🕰️", "Uhrzeiten ablesen", "9 Uhren – wie spät ist es?", r => {
  const t = range(9).map(() => randTime(r));
  return { pages: [page("Wie spät ist es? Schreiben Sie die Uhrzeit unter die Uhr (zum Beispiel „halb vier“ oder „3:30“).", `<div class="clocks">${t.map(x => `<div>${clockSvg(x[0], x[1], true)}<span class="fill"></span></div>`).join("")}</div>`)], sol: solList(t.map(x => `${x[0]}:${String(x[1]).padStart(2, "0")} – ${timeWords(x[0], x[1])}`)) };
});
SH("uhr_zeichnen", "zahl", "✏️", "Uhrzeiten einzeichnen", "Zeiger selbst malen", r => {
  const t = range(9).map(() => randTime(r));
  return { pages: [page("Zeichnen Sie die Zeiger ein: den kurzen Stundenzeiger und den langen Minutenzeiger.", `<div class="clocks">${t.map(x => `<div>${clockSvg(0, 0, false)}<b>${timeWords(x[0], x[1])}</b></div>`).join("")}</div>`)], sol: `<div class="clocks small">${t.map(x => `<div>${clockSvg(x[0], x[1], true)}<span>${timeWords(x[0], x[1])}</span></div>`).join("")}</div>` };
});
SH("geld", "zahl", "🛒", "Einkaufen und Wechselgeld", "Rechnen wie im Laden", r => {
  const t = range(5).map(() => { const w = r.sample(WAREN, r.range(2, 3)), sum = w.reduce((a, b) => a + b.p, 0), pay = sum <= 500 ? 500 : sum <= 1000 ? 1000 : 2000; return { w, sum, pay }; });
  return { pages: [page("Rechnen Sie aus, was der Einkauf kostet und wie viel Geld Sie zurückbekommen.", ol(t.map(x => `Sie kaufen ${x.w.map(w => `${esc(w.n)} (${euro(w.p)})`).join(", ").replace(/, ([^,]*)$/, " und $1")}.<br>Zusammen: <span class="fill s"></span> &nbsp; Sie zahlen mit ${euro(x.pay).replace(",00", "")}. Zurück: <span class="fill s"></span>`)))],
    sol: solList(t.map(x => `zusammen <b>${euro(x.sum)}</b>, zurück <b>${euro(x.pay - x.sum)}</b>`)) };
});
SH("kalender", "zahl", "📅", "Kalender-Fragen", "Wochentage und Monate", r => {
  const q = range(N(12)).map(i => {
    const k = i % 4;
    if (k === 0) { const d = r.int(7), o = r.pick([[1, "morgen"], [2, "übermorgen"], [-1, "gestern"], [-2, "vorgestern"]]); return [`Heute ist ${TAGE[d]}. Welcher Tag ist ${o[1]}?`, TAGE[(d + o[0] + 7) % 7]]; }
    if (k === 1) { const m = r.int(12), o = r.range(2, 4), f = r.int(2); return [`Welcher Monat ist ${o} Monate ${f ? "nach" : "vor"} dem ${MONATE[m]}?`, MONATE[(m + (f ? o : -o) + 12) % 12]]; }
    if (k === 2) { const m = r.int(12); return [`Wie viele Tage hat der ${MONATE[m]}?`, [31, "28 (im Schaltjahr 29)", 31, 30, 31, 30, 31, 31, 30, 31, 30, 31][m]]; }
    const m = r.int(12); return [`In welcher Jahreszeit liegt der ${MONATE[m]}?`, ["Winter", "Winter", "Frühling", "Frühling", "Frühling", "Sommer", "Sommer", "Sommer", "Herbst", "Herbst", "Herbst", "Winter"][m] + (m === 2 || m === 5 || m === 8 || m === 11 ? " (Wechsel möglich)" : "")];
  });
  return { pages: [page("Beantworten Sie die Fragen.", ol(q.map(x => `${esc(x[0])}<br><span class="fill"></span>`)))], sol: solList(q.map(x => `<b>${esc(x[1])}</b>`)) };
});
function roman(n) { const v = [[1000, "M"], [900, "CM"], [500, "D"], [400, "CD"], [100, "C"], [90, "XC"], [50, "L"], [40, "XL"], [10, "X"], [9, "IX"], [5, "V"], [4, "IV"], [1, "I"]]; let s = ""; for (const [a, b] of v) while (n >= a) { s += b; n -= a; } return s; }
SH("roemisch", "zahl", "🏛️", "Römische Zahlen", "Wie auf alten Uhren und Gebäuden", r => {
  const a = r.sample(range(60).map(i => i + 1), 5).concat([r.pick([1950, 1955, 1960, 1966, 1972, 1989, 1990]), r.range(100, 400)]), b = r.sample(range(30).map(i => i + 1), 5).concat([r.pick([50, 100, 500, 1000])]);
  return { pages: [page(`Die Römer schrieben Zahlen mit Buchstaben: <b>I = 1, V = 5, X = 10, L = 50, C = 100, D = 500, M = 1000</b>. Steht ein kleinerer Buchstabe vor einem größeren, wird er abgezogen: IV = 4, IX = 9.`,
    `<div class="box"><h3>Welche Zahl ist das?</h3><div class="pairs">${a.map(n => `<div><span class="mono">${roman(n)}</span> = <span class="fill s"></span></div>`).join("")}</div></div><div class="box"><h3>Schreiben Sie römisch:</h3><div class="pairs">${b.map(n => `<div><span>${n}</span> = <span class="fill s"></span></div>`).join("")}</div></div>`)],
    sol: `<p>${a.map(n => `${roman(n)} = <b>${n}</b>`).join(" · ")}</p><p>${b.map(n => `${n} = <b>${roman(n)}</b>`).join(" · ")}</p>` };
});
SH("ordnen", "zahl", "📶", "Zahlen ordnen", "Von klein nach groß", r => {
  const t = range(8).map(i => r.sample(range(i < 4 ? 100 : 1000).map(x => x + 1), 5));
  return { pages: [page("Ordnen Sie die Zahlen von der <b>kleinsten</b> zur <b>größten</b>.", ol(t.map(s => `<span class="seq">${s.join("&emsp;")}</span><br><span class="fill"></span>`)))], sol: solList(t.map(s => s.slice().sort((a, b) => a - b).join(" < "))) };
});
SH("symbol", "zahl", "🍎", "Rechnen mit Bildern", "🍎 + 🍎 = 10 – wie viel ist ein Apfel?", r => {
  const fr = ["🍎", "🍌", "🍒", "🍐", "🍓", "🍋", "🥕", "🍇"];
  const t = range(4).map(() => { const [a, b, c] = r.sample(fr, 3), [va, vb, vc] = [r.range(1, 10), r.range(1, 10), r.range(1, 10)]; return { e: [`${a} + ${a} = ${2 * va}`, `${a} + ${b} = ${va + vb}`, `${b} + ${c} = ${vb + vc}`, `${a} + ${b} + ${c} = <span class="fill xs"></span>`], ask: [[a, va], [b, vb], [c, vc]], tot: va + vb + vc }; });
  return { pages: [page("Jedes Bild steht für eine Zahl. Finden Sie heraus, welche!", `<div class="symg">${t.map(x => `<div class="box">${x.e.map(e => `<div class="eq">${e}</div>`).join("")}<div class="ask">${x.ask.map(a => `${a[0]} = <span class="fill xs"></span>`).join(" ")}</div></div>`).join("")}</div>`)],
    sol: solList(t.map(x => x.ask.map(a => `${a[0]} = <b>${a[1]}</b>`).join(", ") + `; alle drei = <b>${x.tot}</b>`)) };
});

/* ================= 👁️ KONZENTRATION ================= */
function strikeSheet(kind) {
  return r => {
    const C = 16, R = 14;
    let target, pool, title;
    if (kind === "b") { target = r.pick("AEHNRST".split("")); pool = "ABCDEFGHIKLMNOPRSTUVWZ".split(""); title = `Streichen Sie jedes <b class="big">${target}</b> durch.`; }
    if (kind === "z") { target = String(r.range(2, 9)); pool = "0123456789".split(""); title = `Streichen Sie jede <b class="big">${target}</b> durch.`; }
    if (kind === "d") { target = "d"; pool = ["b", "p", "q", "d", "b", "p"]; title = `Streichen Sie jedes kleine <b class="big">d</b> durch – Vorsicht vor b, p und q!`; }
    const g = range(R).map(() => range(C).map(() => r.int(100) < 14 ? target : r.pick(pool.filter(x => x !== target))));
    return { pages: [page(title + " Zählen Sie am Ende jeder Zeile, wie viele es waren.", `<table class="strike">${g.map(row => `<tr>${row.map(c => `<td>${c}</td>`).join("")}<td class="cnt"></td></tr>`).join("")}</table>`)],
      sol: `<p>Anzahl je Zeile: ${g.map((row, i) => `${i + 1}: <b>${row.filter(c => c === target).length}</b>`).join(" · ")} – zusammen <b>${g.flat().filter(c => c === target).length}</b></p>` };
  };
}
SH("ko_buch", "konz", "✖️", "Buchstaben durchstreichen", "Alle gleichen Buchstaben finden", strikeSheet("b"));
SH("ko_zahl", "konz", "✖️", "Zahlen durchstreichen", "Alle gleichen Zahlen finden", strikeSheet("z"));
SH("ko_bd", "konz", "👀", "d zwischen b, p und q finden", "Für ganz genaues Hinschauen", strikeSheet("d"));
SH("ko_zaehlen", "konz", "⭐", "Zeichen zählen", "Wie viele Sterne, Herzen, Kreise?", r => {
  const sy = r.sample(["★", "●", "▲", "■", "♥", "◆"], 4), g = range(10 * 12).map(() => r.pick(sy));
  return { pages: [page("Zählen Sie, wie oft jedes Zeichen vorkommt. Tipp: Haken Sie gezählte Zeichen mit einem Bleistift ab.", `<div class="symgrid">${g.map(c => `<span>${c}</span>`).join("")}</div><table class="cnttab"><tr>${sy.map(s => `<td><span class="big">${s}</span> = <span class="fill xs"></span></td>`).join("")}</tr></table>`)],
    sol: `<p>${sy.map(s => `${s} = <b>${g.filter(c => c === s).length}</b>`).join(" · ")}</p>` };
});
function trail(r, labels) {
  const W = 180, H = 200, pts = [];
  labels.forEach(() => { for (let t = 0; t < 2000; t++) { const p = [r.range(10, W - 10), r.range(10, H - 10)]; if (pts.every(q => Math.hypot(p[0] - q[0], p[1] - q[1]) > 26 - t / 200)) { pts.push(p); break; } } });
  const svg = line => `<svg viewBox="0 0 ${W} ${H}" class="trail">${line ? `<polyline points="${pts.map(p => p.join(",")).join(" ")}" fill="none" stroke="#c00" stroke-width="1.2"/>` : ""}${pts.map((p, i) => `<circle cx="${p[0]}" cy="${p[1]}" r="7" fill="#fff" stroke="#000" stroke-width="${i === 0 || i === pts.length - 1 ? 1.4 : 0.7}"/><text x="${p[0]}" y="${p[1] + 2.8}" text-anchor="middle" font-size="8" font-weight="700">${labels[i]}</text>`).join("")}</svg>`;
  return [svg(false), svg(true)];
}
SH("ko_trailA", "konz", "〰️", "Zahlen verbinden: 1 bis 25", "Der Reihe nach mit einer Linie", r => {
  const s = trail(r, range(25).map(i => i + 1));
  return { pages: [page("Verbinden Sie die Zahlen der Reihe nach mit einer Linie: 1 – 2 – 3 – 4 … bis 25. Ohne abzusetzen!", s[0])], sol: s[1] };
});
SH("ko_trailB", "konz", "〰️", "Zahlen und Buchstaben verbinden", "1 – A – 2 – B – 3 – C …", r => {
  const L = []; for (let i = 0; i < 13; i++) { L.push(String(i + 1)); if (i < 12) L.push(ALPHA[i]); }
  const s = trail(r, L);
  return { pages: [page("Verbinden Sie immer abwechselnd eine Zahl und einen Buchstaben: 1 – A – 2 – B – 3 – C … bis 13.", s[0])], sol: s[1] };
});
function maze(r, w, h) {
  const vis = range(w * h).map(() => false), right = range(w * h).map(() => true), down = range(w * h).map(() => true), st = [0]; vis[0] = true;
  while (st.length) {
    const c = st[st.length - 1], x = c % w, y = Math.floor(c / w);
    const nb = [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]].filter(([a, b]) => a >= 0 && b >= 0 && a < w && b < h && !vis[b * w + a]);
    if (!nb.length) { st.pop(); continue; }
    const [a, b] = r.pick(nb), n = b * w + a;
    if (a > x) right[c] = false; else if (a < x) right[n] = false; else if (b > y) down[c] = false; else down[n] = false;
    vis[n] = true; st.push(n);
  }
  const prev = range(w * h).map(() => -1), q = [0]; prev[0] = 0;
  while (q.length) { const c = q.shift(), x = c % w, y = Math.floor(c / w); [[x + 1, y, !right[c]], [x - 1, y, x > 0 && !right[c - 1]], [x, y + 1, !down[c]], [x, y - 1, y > 0 && !down[c - w]]].forEach(([a, b, open]) => { if (open && a >= 0 && b >= 0 && a < w && b < h && prev[b * w + a] < 0) { prev[b * w + a] = c; q.push(b * w + a); } }); }
  const path = []; for (let c = w * h - 1; ; c = prev[c]) { path.push(c); if (c === 0) break; }
  const S = 10; let walls = "";
  for (let c = 0; c < w * h; c++) { const x = c % w, y = Math.floor(c / w); if (right[c] && x < w - 1) walls += `M${(x + 1) * S} ${y * S}v${S}`; if (down[c] && y < h - 1) walls += `M${x * S} ${(y + 1) * S}h${S}`; }
  const border = `M${S} 0H${w * S}V${h * S}M${(w - 1) * S} ${h * S}H0V0`;
  const svg = sol => `<svg viewBox="-6 -10 ${w * S + 12} ${h * S + 20}" class="maze"><path d="${walls}${border}" stroke="#000" stroke-width="1.1" fill="none" stroke-linecap="square"/>${sol ? `<polyline points="${path.map(c => `${(c % w + .5) * S},${(Math.floor(c / w) + .5) * S}`).join(" ")}" fill="none" stroke="#c00" stroke-width="2"/>` : ""}<text x="${S / 2}" y="-3" font-size="6" text-anchor="middle" font-weight="700">START ↓</text><text x="${(w - .5) * S}" y="${h * S + 8}" font-size="6" text-anchor="middle" font-weight="700">↓ ZIEL</text></svg>`;
  return [svg(false), svg(true)];
}
[["leicht", 8, 10], ["mittel", 12, 15], ["schwer", 16, 20]].forEach(([n, w, h]) => {
  SH("la_" + n, "konz", "🌀", `Labyrinth ${n}`, `${w} × ${h} Felder`, r => {
    const m = maze(r, w, h);
    return { pages: [page("Finden Sie mit dem Stift den Weg vom Start zum Ziel.", m[0])], sol: m[1] };
  });
});
function pattern(r, N, k) {
  const set = new Set([r.int(N) * N + r.int(N)]);
  while (set.size < k) { const c = r.pick([...set]), x = c % N, y = Math.floor(c / N), [a, b] = r.pick([[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1]]); if (x + a >= 0 && x + a < N && y + b >= 0 && y + b < N) set.add((y + b) * N + x + a); }
  return set;
}
const gridSvg = (N, set) => `<svg viewBox="-1 -1 ${N * 10 + 2} ${N * 10 + 2}" class="pat">${[...(set || [])].map(c => `<rect x="${c % N * 10}" y="${Math.floor(c / N) * 10}" width="10" height="10" fill="#333"/>`).join("")}${range(N + 1).map(i => `<path d="M${i * 10} 0V${N * 10}M0 ${i * 10}H${N * 10}" stroke="#777" stroke-width="${i % N ? .4 : 1}"/>`).join("")}</svg>`;
SH("ko_muster", "konz", "▦", "Muster abzeichnen", "Kästchen genau übertragen", r => {
  const p = range(3).map((_, i) => pattern(r, 6, 7 + i * 3));
  return { pages: [page("Malen Sie das Muster links genau so in das leere Gitter rechts.", p.map(s => `<div class="patrow">${gridSvg(6, s)}<span>→</span>${gridSvg(6)}</div>`).join(""))], sol: null };
});
SH("ko_spiegel", "konz", "🪞", "Muster spiegeln", "Wie im Spiegel ergänzen", r => {
  const N = 6, p = range(3).map((_, i) => pattern(r, N, 7 + i * 3)), mir = s => new Set([...s].map(c => Math.floor(c / N) * N + (N - 1 - c % N)));
  return { pages: [page("Die dicke Linie ist ein Spiegel. Malen Sie rechts das Spiegelbild.", p.map(s => `<div class="patrow mirror">${gridSvg(N, s)}<i></i>${gridSvg(N)}</div>`).join(""))], sol: `<div class="pats small">${p.map(s => `<div class="patrow mirror">${gridSvg(N, s)}<i></i>${gridSvg(N, mir(s))}</div>`).join("")}</div>` };
});
const EMO = [...new Set(Object.values(D_MEM).flatMap(v => v[1].split(",").map(x => x.split("|")[0])))];
SH("ko_unters", "konz", "🔎", "Fünf Unterschiede", "Zwei Bilder vergleichen", r => {
  const a = r.sample(EMO, 25), b = a.slice(), ch = r.sample(range(25), 5);
  ch.forEach(i => { b[i] = r.pick(EMO.filter(e => !a.includes(e) && !b.includes(e))); });
  const g = (arr, mark) => `<div class="emogrid">${arr.map((e, i) => `<span${mark && ch.includes(i) ? ' class="hit"' : ""}>${e}</span>`).join("")}</div>`;
  return { pages: [page("Im unteren Bild sind <b>fünf</b> Bilder anders als oben. Kreisen Sie sie unten ein.", g(a) + '<div class="sep"></div>' + g(b))], sol: g(b, true).replace("emogrid", "emogrid small") };
});
SH("ko_doppelt", "konz", "👯", "Welches Bild ist doppelt?", "Ein Bild kommt zweimal vor", r => {
  const a = r.sample(EMO, 35), d = r.int(35), pos = r.int(36), arr = a.slice(); arr.splice(pos, 0, a[d]);
  const g = mark => `<div class="emogrid g6${mark ? " small" : ""}">${arr.map(e => `<span${mark && e === a[d] ? ' class="hit"' : ""}>${e}</span>`).join("")}</div>`;
  return { pages: [page("Alle Bilder sind verschieden – bis auf eines. Welches Bild ist <b>zweimal</b> da? Kreisen Sie beide ein.", g(false))], sol: g(true) };
});

/* ================= 🤸 FÜR DIE GRUPPE (Leitung) ================= */
SH("gr_rf", "gruppe", "🧍", "Aufstehen oder sitzen bleiben", "Richtig/falsch zum Vorlesen – mit Bewegung", r => {
  const s = r.sample(D_RF, N(20));
  return { pages: [page("<b>Spielregel:</b> Lesen Sie die Aussagen vor. Stimmt die Aussage, stehen alle auf (oder heben die Arme). Ist sie falsch, bleiben alle sitzen.", ol(s.map(x => `${esc(x[0])} <span class="ans">${x[1] === "r" ? "✔ richtig" : "✘ falsch"}</span>`)))], sol: null };
}, { leader: true });
SH("gr_werbin", "gruppe", "❓", "Wer bin ich? – Rätsel zum Vorlesen", "Tiere, Dinge, Berufe raten", r => {
  const s = r.sample(D_WERBIN, N(16));
  return { pages: [page("Lesen Sie das Rätsel vor – die Gruppe rät. Die Lösung steht rechts.", ol(s.map(x => `${esc(x[0])} <span class="ans">${esc(x[1])}</span>`)))], sol: null };
}, { leader: true });
SH("gr_ball", "gruppe", "🏐", "Ballspiel: Zuwerfen und Antworten", "40 Aufgaben für den Ball im Kreis", r => {
  const s = r.shuf(D_BALL).slice(0, N(40));
  return { pages: [page("<b>Spielregel:</b> Alle stehen oder sitzen im Kreis. Die Leitung nennt eine Aufgabe und wirft den Ball. Wer fängt, antwortet und wirft weiter – jeder sagt etwas anderes.", `<ol class="tasks two-col">${s.map(x => `<li>Nennen Sie: ${esc(x)}</li>`).join("")}</ol>`)], sol: null };
}, { leader: true });
SH("gr_klatsch", "gruppe", "👏", "Klatsch-Spiel", "Bei bestimmten Wörtern klatschen", r => {
  const g = r.pick(GRUPPEN.filter(x => x.m.length >= 8)), others = GRUPPEN.filter(x => x !== g && x.n !== "Wochentage" && x.n !== "Monate");
  const t = r.sample(g.m, 10), o = r.sample(others.flatMap(x => x.m).filter(w => !g.m.includes(w)), 22), all = r.shuf(t.concat(o));
  return { pages: [page(`<b>Spielregel:</b> Lesen Sie die Wörter langsam vor. Bei jedem Wort aus der Gruppe <b>„${esc(g.n)}“</b> klatschen alle einmal in die Hände. Die fett gedruckten Wörter sind die Klatsch-Wörter.`, `<div class="klatsch">${all.map(w => t.includes(w) ? `<b>👏 ${esc(w)}</b>` : `<span>${esc(w)}</span>`).join("")}</div>`)], sol: null };
}, { leader: true });
SH("gr_panto", "gruppe", "🎭", "Pantomime-Karten", "Zum Ausschneiden – Tätigkeiten vorspielen", r => {
  const s = r.sample(D_PANTO, 24);
  return { pages: [page("✂️ Karten ausschneiden. Eine Person zieht eine Karte und spielt die Tätigkeit ohne Worte vor – die anderen raten.", `<div class="cards">${s.map(x => `<div>${esc(x)}</div>`).join("")}</div>`)], sol: null };
}, { leader: true });
SH("gr_ideen", "gruppe", "📋", "Spielideen für die Gruppe", "10 Denk- und Bewegungsspiele ohne Material", r => ({
  pages: [page("Kleine Spiele für zwischendurch – für Kopf und Körper.", D_SPIELIDEEN.map(x => `<div class="idea"><h3>${esc(x[0])}</h3><p>${esc(x[1])}</p></div>`).join(""))], sol: null
}), { leader: true, fix: true });
SH("gr_sprich", "gruppe", "📣", "Sprichwörter zum Vorlesen", "Die Leitung beginnt – die Gruppe ergänzt", r => {
  const s = r.sample(SPRICH_L, N(20));
  return { pages: [page("Lesen Sie den Anfang vor – die Gruppe ruft das Ende. Das Ende steht rechts.", ol(s.map(x => `${esc(x[0])} … <span class="ans">${esc(x[1])}</span>`)))], sol: null };
}, { leader: true });
SH("gr_lieder", "gruppe", "🎤", "Lieder-Raten zum Vorlesen", "Eine Zeile vorlesen – welches Lied ist es?", r => {
  const s = r.sample(LIEDER_L, N(17));
  return { pages: [page("Lesen Sie die Liedzeile vor (die Lücke als „hm-hm“) – die Gruppe nennt das fehlende Wort und das Lied. Danach gern gemeinsam singen!", ol(s.map(x => `${esc(x[1]).replace("___", "…")} <span class="ans">${esc(x[2])} – „${esc(x[0])}“</span>`)))], sol: null };
}, { leader: true });
