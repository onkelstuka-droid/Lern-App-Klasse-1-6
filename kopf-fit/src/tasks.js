/* ======================= KOPF-FIT: AUFGABEN =======================
   Jede Aufgabe ist ein Objekt { type, area, key, q, say, … }.
   Arten: choice (antippen, auch mit Vorschau „pre“ zum Merken), memory, merk (merken + finden / nur finden), trail (der Reihe nach), order (Ablauf ordnen), scramble (Buchstabensalat). */

const rnd = n => Math.floor(Math.random() * n);
const pick = a => a[rnd(a.length)];
function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
const sample = (a, k) => shuffle(a).slice(0, k);
const euro = c => (c / 100).toFixed(2).replace(".", ",") + " €";
const euroSay = c => { const e = Math.floor(c / 100), ct = c % 100; return ct ? `${e} Euro ${ct}` : `${e} Euro`; };

/* Bereiche */
const AREAS = [
  { id: "ged", n: "Gedächtnis", i: "🧠", c: "#7a5cc7", d: "Merken und wiederfinden" },
  { id: "spr", n: "Sprache", i: "💬", c: "#2f7fc1", d: "Wörter, Sprichwörter, Gegenteile" },
  { id: "rech", n: "Rechnen und Alltag", i: "🛒", c: "#d9822b", d: "Einkaufen, Geld, Uhrzeit" },
  { id: "auf", n: "Aufmerksamkeit", i: "👀", c: "#c0504d", d: "Genau hinschauen" },
  { id: "log", n: "Logik", i: "🧩", c: "#2e8b6e", d: "Reihen, Abläufe, Ordnung" },
  { id: "wis", n: "Erinnerungen und Wissen", i: "🕰️", c: "#8a6d3b", d: "Damals, Märchen, Allgemeinwissen" },
  { id: "lied", n: "Lieder und Gedichte", i: "🎵", c: "#b8467a", d: "Bekannte Zeilen ergänzen" }
];
const AREA = Object.fromEntries(AREAS.map(a => [a.id, a]));

/* nicht zu oft dasselbe: S.seen merkt sich, wann ein Inhalt zuletzt dran war */
function fresh(list, keyFn, k = 1) {
  const today = dayNum(), seen = S.seen;
  const scored = shuffle(list).map(x => ({ x, age: seen[keyFn(x)] == null ? 9999 : today - seen[keyFn(x)] }));
  scored.sort((a, b) => b.age - a.age);
  return scored.slice(0, k).map(o => o.x);
}
function markSeen(key) { if (key) S.seen[key] = dayNum(); }

/* Antwort-Möglichkeiten mischen, Index der richtigen merken */
function mk(o, right, wrongs) {
  const opts = shuffle([right, ...wrongs]);
  return Object.assign({ type: "choice", opts, a: opts.indexOf(right), ans: right }, o);
}

/* ---------------- GEDÄCHTNIS ---------------- */
function tMemory(lvl) {
  const n = [3, 5, 8][lvl - 1];
  const cards = sample(BILDER, n).map(b => b.e);
  return { type: "memory", area: "ged", q: A("Finden Sie die Paare! Tippen Sie zwei Karten an.", "Finde die Paare! Tippe zwei Karten an."), say: A("Finden Sie die Paare. Tippen Sie immer zwei Karten an.", "Finde die Paare. Tippe immer zwei Karten an."), cards };
}
function tMerk(lvl) {
  const n = [3, 4, 5][lvl - 1], pool = sample(BILDER.filter(b => b.food), n * 2);
  const items = pool.slice(0, n);
  return { type: "merk", area: "ged", items, pool: shuffle(pool),
    q: A("Ihr Einkaufszettel – merken Sie sich diese Sachen:", "Dein Einkaufszettel – merk dir diese Sachen:"),
    say: A("Ihr Einkaufszettel. Merken Sie sich bitte: ", "Dein Einkaufszettel. Merk dir bitte: ") + items.map(b => b.n).join(", ") + ".",
    q2: A("Was stand auf dem Einkaufszettel? Tippen Sie alles an.", "Was stand auf dem Einkaufszettel? Tippe alles an."),
    say2: A("Was stand auf dem Einkaufszettel? Tippen Sie alles an, woran Sie sich erinnern.", "Was stand auf dem Einkaufszettel? Tippe alles an, woran du dich erinnerst.") };
}
function tZahl(lvl) {
  const len = [3, 4, 5][lvl - 1];
  let digs = [1 + rnd(9), ...Array.from({ length: len - 1 }, () => rnd(10))];
  const num = digs.join("");
  const vars = new Set([num]);
  let guard = 0;
  while (vars.size < 3 && guard++ < 50) {
    const d = digs.slice();
    if (rnd(2)) { const i = rnd(len - 1); [d[i], d[i + 1]] = [d[i + 1], d[i]]; } else { const i = 1 + rnd(len - 1); d[i] = (d[i] + 1 + rnd(8)) % 10; }
    vars.add(d.join(""));
  }
  const fmt = s => s.replace(/(\d)(?=(\d{2})+$)/g, "$1 ");
  const wr = [...vars].filter(v => v !== num).map(fmt);
  return mk({ area: "ged", key: null, layout: "big",
    pre: { html: `<div class="bignum">${fmt(num)}</div>`, q: A("Merken Sie sich diese Zahl:", "Merk dir diese Zahl:"), say: A("Merken Sie sich diese Zahl: ", "Merk dir diese Zahl: ") + [...num].join(" "), btn: A("Ich habe sie mir gemerkt", "Ich habe sie mir gemerkt") },
    q: A("Welche Zahl haben Sie sich gemerkt?", "Welche Zahl hast du dir gemerkt?"), say: A("Welche Zahl haben Sie sich gemerkt?", "Welche Zahl hast du dir gemerkt?") }, fmt(num), wr);
}
function tChange(lvl) {
  const n = [4, 6, 8][lvl - 1], pool = sample(BILDER, n + 1), grid = pool.slice(0, n).map(b => b.e);
  const i = rnd(n), now = grid.slice(); now[i] = pool[n].e;
  return { type: "choice", area: "ged", layout: "grid", opts: now, a: i, ans: pool[n].n,
    pre: { html: `<div class="egrid c${n > 4 ? (n > 6 ? 4 : 3) : 2}">${grid.map(e => `<span>${e}</span>`).join("")}</div>`, q: A("Schauen Sie sich die Bilder genau an.", "Schau dir die Bilder genau an."), say: A("Schauen Sie sich die Bilder genau an. Gleich verändert sich eines.", "Schau dir die Bilder genau an. Gleich verändert sich eines."), btn: "Weiter" },
    q: A("Ein Bild ist neu. Welches?", "Ein Bild ist neu. Welches?"), say: A("Ein Bild hat sich verändert. Tippen Sie auf das neue Bild.", "Ein Bild hat sich verändert. Tippe auf das neue Bild.") };
}

/* ---------------- SPRACHE ---------------- */
function tSprich() {
  const [r] = fresh(SPRICH_L, r => "sp:" + r[0]); const [anf, ok, ...wr] = r;
  return mk({ area: "spr", key: "sp:" + anf, layout: "list", mic: true, q: `Wie geht das Sprichwort weiter?<div class="quote">„${esc(anf)} …“</div>`, say: `Wie geht das Sprichwort weiter? ${anf} …` }, ok, wr);
}
const GEGEN_NOT = { alt: ["neu"], neu: ["alt", "jung"], hoch: ["unten", "tief"], oben: ["tief"], tief: ["oben", "hoch"], unten: ["hoch"], jung: ["neu"], gebraucht: ["alt"], kalt: ["heiß"], weinen: ["lachen"], fröhlich: ["lachen"] };
function tGegen(lvl) {
  const [r] = fresh(GEGEN_L, r => "ge:" + r[0]); const sw = rnd(2), w = r[sw], ok = r[1 - sw];
  const isNoun = /^[A-ZÄÖÜ]/.test(w);
  const no = GEGEN_NOT[w] || [];
  const others = shuffle(GEGEN_L.filter(x => x !== r).flat().filter(x => /^[A-ZÄÖÜ]/.test(x) === isNoun && x !== w && x !== ok && !no.includes(x))).slice(0, lvl === 1 ? 2 : 3);
  return mk({ area: "spr", key: "ge:" + r[0], layout: "list", mic: true, q: `Was ist das Gegenteil von<div class="quote">„${esc(w)}“?</div>`, say: `Was ist das Gegenteil von ${w}?` }, ok, others);
}
function tBild(lvl) {
  const [b] = fresh(BILDER, b => "bi:" + b.n);
  const wr = sample(BILDER.filter(x => x !== b), lvl === 1 ? 2 : 3).map(x => x.n);
  return mk({ area: "spr", key: "bi:" + b.n, layout: "list", mic: true, alt: { [b.n]: b.alt }, pic: `<div class="bigemo">${b.e}</div>`,
    q: A("Was ist das? Sie können es auch sagen 🎤", "Was ist das? Du kannst es auch sagen 🎤"), say: "Was ist das?" }, b.n, wr);
}
function tSalat(lvl) {
  const max = [5, 7, 10][lvl - 1], min = [3, 5, 6][lvl - 1];
  const cand = BILDER.filter(b => !b.n.includes(" ") && b.n.length <= max && b.n.length >= min);
  const [b] = fresh(cand, b => "sa:" + b.n);
  const word = b.n.toUpperCase();
  let letters = shuffle([...word]); let g = 0;
  while (letters.join("") === word && g++ < 10) letters = shuffle([...word]);
  return { type: "scramble", area: "spr", key: "sa:" + b.n, word, letters, pic: lvl < 3 ? b.e : "", ans: b.n,
    q: lvl < 3 ? A("Die Buchstaben sind durcheinander. Tippen Sie sie in der richtigen Reihenfolge an.", "Die Buchstaben sind durcheinander. Tippe sie in der richtigen Reihenfolge an.") : A("Welches Wort ist das? Tippen Sie die Buchstaben der Reihe nach an.", "Welches Wort ist das? Tippe die Buchstaben der Reihe nach an."),
    say: lvl < 3 ? A("Die Buchstaben sind durcheinander. Das Bild hilft Ihnen.", "Die Buchstaben sind durcheinander. Das Bild hilft dir.") : A("Welches Wort ist das? Tippen Sie die Buchstaben der Reihe nach an.", "Welches Wort ist das? Tippe die Buchstaben der Reihe nach an.") };
}
function tSatz(lvl) {
  const [r] = fresh(SAETZE_L, r => "sz:" + r[1]); const [s, ok] = r;
  const wr = sample(SAETZE_L.filter(x => x[1] !== ok).map(x => x[1]), lvl === 1 ? 2 : 3);
  return mk({ area: "spr", key: "sz:" + ok, layout: "list", mic: true, q: `Welches Wort fehlt?<div class="quote">${esc(s).replace("___", '<span class="gap">?</span>')}</div>`, say: "Welches Wort fehlt? " + s.replace("___", "…") }, ok, wr);
}
function tOber(lvl) {
  const [g] = fresh(GRUPPEN, g => "ob:" + g.n); const m = sample(g.m, 3);
  const wr = lvl === 3 ? [g.nah, ...sample(GRUPPEN.filter(x => x.n !== g.n && x.n !== g.nah).map(x => x.n), 2)] : sample(GRUPPEN.filter(x => x.n !== g.n).map(x => x.n), 2);
  return mk({ area: "spr", key: "ob:" + g.n, layout: "list", mic: true, q: `Was haben diese Wörter gemeinsam?<div class="quote">${m.join(" · ")}</div>`, say: "Was haben diese Wörter gemeinsam? " + m.join(", ") + "." }, g.n, wr);
}
function tPaar(lvl) {
  const [r] = fresh(PAARE_L, r => "pa:" + r[0]); const sw = rnd(2), w = r[sw], ok = r[1 - sw];
  const wr = sample(PAARE_L.filter(x => x !== r).map(x => x[rnd(2)]), lvl === 1 ? 2 : 3);
  return mk({ area: "spr", key: "pa:" + r[0], layout: "list", mic: true, q: `Was gehört zusammen mit<div class="quote">„${esc(w)}“?</div>`, say: `Was gehört zusammen mit ${w}?` }, ok, wr);
}

/* ---------------- RECHNEN UND ALLTAG ---------------- */
function numOpts(ok, spread, n = 3, min = 0) {
  const s = new Set([ok]); let g = 0;
  while (s.size < n && g++ < 100) { const d = (1 + rnd(spread)) * (rnd(2) ? 1 : -1), v = ok + d; if (v >= min) s.add(v); }
  return [...s].filter(v => v !== ok);
}
function tKopf(lvl) {
  let a, b, op, r;
  if (lvl === 1) { op = pick(["+", "−"]); if (op === "+") { a = 2 + rnd(9); b = 1 + rnd(9); r = a + b; } else { a = 6 + rnd(14); b = 1 + rnd(a - 2); r = a - b; } }
  else if (lvl === 2) { op = pick(["+", "−", "+"]); if (op === "+") { a = 12 + rnd(60); b = 5 + rnd(25); r = a + b; } else { a = 30 + rnd(70); b = 5 + rnd(25); r = a - b; } }
  else { op = pick(["·", "+", "−"]); if (op === "·") { a = 2 + rnd(9); b = 2 + rnd(9); r = a * b; } else if (op === "+") { a = 25 + rnd(150); b = 15 + rnd(80); r = a + b; } else { a = 100 + rnd(150); b = 15 + rnd(90); r = a - b; } }
  const term = `${a} ${op} ${b}`;
  const wr = numOpts(r, lvl === 1 ? 3 : lvl === 2 ? 10 : 12, lvl === 1 ? 3 : 4).map(String);
  return mk({ area: "rech", key: null, layout: "row", mic: true, q: `Rechnen Sie:<div class="term">${term} = ?</div>`.replace("Rechnen Sie", A("Rechnen Sie", "Rechne")), say: `${a} ${op === "+" ? "plus" : op === "−" ? "minus" : "mal"} ${b}. Wie viel ist das?` }, String(r), wr);
}
function tGeld(lvl) {
  const w = pick(WAREN.filter(x => (lvl === 1 ? x.p % 50 === 0 : true)));
  let total = w.p; const list = [w];
  if (lvl === 3) { const w2 = pick(WAREN.filter(x => x !== w)); total += w2.p; list.push(w2); }
  const pay = total < 500 ? 500 : total < 1000 ? 1000 : 2000, back = pay - total;
  const step = lvl === 1 ? 50 : 10;
  const wr = numOpts(back / step, lvl === 1 ? 3 : 8, 3, 1).map(v => euro(v * step));
  return mk({ area: "rech", key: null, layout: "row", pic: `<div class="money">🛒 ${list.map(x => `<span>${esc(x.n)}: <b>${euro(x.p)}</b></span>`).join("")}<span>${A("Sie bezahlen", "Du bezahlst")} mit <b>${euro(pay)}</b></span></div>`,
    q: A("Wie viel Geld bekommen Sie zurück?", "Wie viel Geld bekommst du zurück?"),
    say: A("Sie kaufen ", "Du kaufst ") + list.map(x => `${x.n} für ${euroSay(x.p)}`).join(" und ") + A(". Sie bezahlen mit ", ". Du bezahlst mit ") + euroSay(pay) + A(". Wie viel Geld bekommen Sie zurück?", ". Wie viel Geld bekommst du zurück?"), ansSay: euroSay(back) }, euro(back), wr);
}
function tSumme(lvl) {
  const n = lvl === 3 ? 3 : 2, ws = sample(WAREN.filter(x => (lvl === 1 ? x.p % 100 === 0 || x.p % 50 === 0 : true)), n);
  const total = ws.reduce((s, x) => s + x.p, 0), step = lvl === 1 ? 50 : 10;
  const wr = numOpts(total / step, lvl === 1 ? 3 : 6, 3, 1).map(v => euro(v * step));
  return mk({ area: "rech", key: null, layout: "row", pic: `<div class="money">🧾 ${ws.map(x => `<span>${esc(x.n)}: <b>${euro(x.p)}</b></span>`).join("")}</div>`,
    q: "Wie viel kostet das zusammen?", say: ws.map(x => `${x.n} für ${euroSay(x.p)}`).join(", ") + ". Wie viel kostet das zusammen?", ansSay: euroSay(total) }, euro(total), wr);
}
function uhrText(h, m) {
  const H = x => ((x + 11) % 12) + 1;
  if (m === 0) return `${H(h)} Uhr`;
  if (m === 30) return `halb ${H(h + 1)}`;
  if (m === 15) return `Viertel nach ${H(h)}`;
  if (m === 45) return `Viertel vor ${H(h + 1)}`;
  if (m < 30) return `${m} nach ${H(h)}`;
  return `${60 - m} vor ${H(h + 1)}`;
}
function clockSvg(h, m) {
  const ticks = Array.from({ length: 12 }, (_, i) => { const a = i * Math.PI / 6; return `<line x1="${50 + 40 * Math.sin(a)}" y1="${50 - 40 * Math.cos(a)}" x2="${50 + 45 * Math.sin(a)}" y2="${50 - 45 * Math.cos(a)}" stroke="#333" stroke-width="${i % 3 ? 1.5 : 3}"/>`; }).join("");
  const nums = Array.from({ length: 12 }, (_, i) => { const a = (i + 1) * Math.PI / 6; return `<text x="${50 + 33 * Math.sin(a)}" y="${50 - 33 * Math.cos(a) + 3.6}" font-size="10" text-anchor="middle" font-weight="700" fill="#333">${i + 1}</text>`; }).join("");
  const ha = ((h % 12) + m / 60) * Math.PI / 6, ma = m * Math.PI / 30;
  return `<svg class="clock" viewBox="0 0 100 100"><circle cx="50" cy="50" r="48" fill="#fff" stroke="#333" stroke-width="3"/>${ticks}${nums}<line x1="50" y1="50" x2="${50 + 22 * Math.sin(ha)}" y2="${50 - 22 * Math.cos(ha)}" stroke="#222" stroke-width="5" stroke-linecap="round"/><line x1="50" y1="50" x2="${50 + 36 * Math.sin(ma)}" y2="${50 - 36 * Math.cos(ma)}" stroke="#c0392b" stroke-width="3" stroke-linecap="round"/><circle cx="50" cy="50" r="3.5" fill="#222"/></svg>`;
}
function tUhr(lvl) {
  const mins = [[0, 30], [0, 15, 30, 45], [5, 10, 20, 25, 35, 40, 50, 55, 15, 45]][lvl - 1];
  const h = 1 + rnd(12), m = pick(mins), ok = uhrText(h, m);
  const s = new Set([ok]); let g = 0;
  while (s.size < 3 && g++ < 50) { const hh = rnd(3) ? h : (h % 12) + 1, mm = rnd(2) ? pick(mins) : m; const t = rnd(3) ? uhrText(hh, mm) : uhrText(Math.round(m / 5) % 12 || 12, (h % 12) * 5); s.add(t); }
  return mk({ area: "rech", key: null, layout: "list", mic: true, pic: clockSvg(h, m), q: "Wie spät ist es?", say: "Wie spät ist es? Der kleine Zeiger zeigt die Stunden, der große rote Zeiger die Minuten." }, ok, [...s].filter(x => x !== ok));
}

/* ---------------- AUFMERKSAMKEIT ---------------- */
function tAnders(lvl) {
  const [same, odd] = pick(ANDERS[lvl - 1]), n = [9, 16, 20][lvl - 1], i = rnd(n);
  const opts = Array.from({ length: n }, (_, k) => (k === i ? odd : same));
  return { type: "choice", area: "auf", layout: "grid", cols: n === 9 ? 3 : 4, txt: lvl === 3, opts, a: i, ans: "",
    q: A("Ein Bild ist anders. Finden Sie es!", "Ein Bild ist anders. Finde es!"), say: A("Ein Bild ist anders als die anderen. Tippen Sie es an.", "Ein Bild ist anders als die anderen. Tippe es an.") };
}
function tZaehlen(lvl) {
  const [t, d] = sample(BILDER, 2);
  const n = [3 + rnd(4), 5 + rnd(5), 7 + rnd(6)][lvl - 1], tot = [8, 14, 20][lvl - 1];
  const extra = lvl === 3 ? sample(BILDER.filter(b => b !== t && b !== d), 1)[0] : null;
  const arr = shuffle([...Array(n).fill(t.e), ...Array.from({ length: tot - n }, () => (extra && rnd(2) ? extra.e : d.e))]);
  const wr = numOpts(n, 2, 3, 1).map(String);
  return mk({ area: "auf", key: null, layout: "row", mic: true, pic: `<div class="egrid c${lvl === 1 ? 4 : 5} small">${arr.map(e => `<span>${e}</span>`).join("")}</div>`,
    q: `Wie oft ${A("sehen Sie", "siehst du")} <span class="emo-in">${t.e}</span>?`, say: `Wie oft ${A("sehen Sie", "siehst du")} dieses Bild: ${t.n}?` }, String(n), wr);
}
function tTrail(lvl) {
  const seq = lvl === 1 ? ["1", "2", "3", "4", "5", "6"] : lvl === 2 ? Array.from({ length: 10 }, (_, i) => String(i + 1)) : ["1", "A", "2", "B", "3", "C", "4", "D", "5", "E"];
  return { type: "trail", area: "auf", seq,
    q: lvl < 3 ? A("Tippen Sie die Zahlen der Reihe nach an: 1, 2, 3 …", "Tippe die Zahlen der Reihe nach an: 1, 2, 3 …") : A("Abwechselnd Zahl und Buchstabe: 1, A, 2, B …", "Abwechselnd Zahl und Buchstabe: 1, A, 2, B …"),
    say: lvl < 3 ? A("Tippen Sie die Zahlen der Reihe nach an. Eins, zwei, drei und so weiter.", "Tippe die Zahlen der Reihe nach an. Eins, zwei, drei und so weiter.") : A("Tippen Sie abwechselnd eine Zahl und einen Buchstaben an. Eins, A, zwei, B und so weiter.", "Tippe abwechselnd eine Zahl und einen Buchstaben an. Eins, A, zwei, B und so weiter.") };
}
function tSuchen(lvl) {
  const [t, d] = sample(BILDER, 2), tot = [9, 16, 20][lvl - 1], n = [3, 4, 5][lvl - 1];
  const others = lvl === 1 ? [d] : sample(BILDER.filter(b => b !== t), lvl === 2 ? 2 : 3);
  const pool = shuffle([...Array(n).fill(t), ...Array.from({ length: tot - n }, () => pick(others))]);
  return { type: "merk", area: "auf", find: true, items: [t], pool, cols: tot === 9 ? 3 : 4,
    q2: `${A("Tippen Sie", "Tippe")} alle <span class="emo-in">${t.e}</span> an!`, say2: `Gesucht ist: ${t.n}. ${A("Tippen Sie", "Tippe")} alle diese Bilder an.` };
}

/* ---------------- LOGIK ---------------- */
function tReihe(lvl) {
  let s;
  const st = 1 + rnd(9);
  if (lvl === 1) { const d = pick([1, 2, 10, 5]); s = Array.from({ length: 5 }, (_, i) => st * (d === 10 ? 10 : 1) + i * d); }
  else if (lvl === 2) { const d = pick([3, 4, 5, -2, -3]); const a0 = d < 0 ? 30 + rnd(20) : st; s = Array.from({ length: 5 }, (_, i) => a0 + i * d); }
  else { const k = rnd(3); if (k === 0) s = Array.from({ length: 5 }, (_, i) => (1 + rnd(1) + st % 3) * 2 ** i); else if (k === 1) { s = [st]; for (let i = 1; i < 5; i++) s.push(s[i - 1] + i); } else { const a = 2 + rnd(3), b = 1; s = [st]; for (let i = 1; i < 5; i++) s.push(s[i - 1] + (i % 2 ? a : -b)); } }
  const ok = s.pop(), wr = numOpts(ok, 4, 3, 0).map(String);
  return mk({ area: "log", key: null, layout: "row", mic: true, q: `Wie geht die Reihe weiter?<div class="term">${s.join(", ")}, ?</div>`, say: "Wie geht die Reihe weiter? " + s.join(", ") + ", und dann?" }, String(ok), wr);
}
function tMuster(lvl) {
  const pats = lvl === 1 ? ["AB", "AAB", "ABB"] : lvl === 2 ? ["ABC", "AABB", "ABAC"] : ["ABCD", "AABC", "ABCB", "ABBC"];
  const p = pick(pats), sym = sample(["🔴", "🔵", "🟡", "🟢", "⭐", "❤️", "🌙", "🍀", "🔶"], 4), L = p.length;
  const len = L * 2 + 1 + rnd(L - 1), arr = Array.from({ length: len + 1 }, (_, i) => sym["ABCD".indexOf(p[i % L])]);
  const ok = arr.pop(), wr = shuffle(sym.filter(x => x !== ok)).slice(0, 2);
  return mk({ area: "log", key: null, layout: "row", emo: true, q: `Was kommt als Nächstes?<div class="pattern">${arr.join("")}<span class="gap">?</span></div>`, say: "Was kommt als Nächstes in der Reihe?" }, ok, wr);
}
function tAblauf(lvl) {
  const [ab] = fresh(ABLAUF, a => "ab:" + a.n), n = [3, 4, 5][lvl - 1];
  let steps = ab.s;
  if (steps.length > n) { const keep = new Set(sample(steps.map((_, i) => i), n)); steps = steps.filter((_, i) => keep.has(i)); }
  return { type: "order", area: "log", key: "ab:" + ab.n, title: ab.n, steps, ans: steps.join(", "),
    q: `${esc(ab.n)}: ${A("Was kommt zuerst? Tippen Sie der Reihe nach.", "Was kommt zuerst? Tippe der Reihe nach.")}`, say: `${ab.n}. ${A("Bringen Sie alles in die richtige Reihenfolge. Was kommt zuerst?", "Bring alles in die richtige Reihenfolge. Was kommt zuerst?")}` };
}
function tPasst(lvl) {
  const [g] = fresh(GRUPPEN.filter(g => g.n !== "Wochentage" && g.n !== "Monate"), g => "pn:" + g.n);
  const m = sample(g.m, lvl === 1 ? 2 : 3);
  const from = lvl === 3 ? GRUPPEN.find(x => x.n === g.nah) : pick(GRUPPEN.filter(x => x.n !== g.n && x.n !== g.nah));
  const odd = pick(from.m.filter(x => !g.m.includes(x)));
  return mk({ area: "log", key: "pn:" + g.n, layout: "list", mic: true, why: `Die anderen gehören zu: ${g.n}.`, q: "Was passt nicht dazu?", say: "Was passt nicht dazu?", sayOpts: true }, odd, m);
}
function tKal(lvl) {
  const useM = lvl > 1 && rnd(2), L = useM ? MONATE : TAGE, i = rnd(L.length);
  const d = lvl === 1 ? pick([1, -1]) : pick([1, -1, 2, -2]), ok = L[(i + d + L.length * 3) % L.length];
  const word = useM ? "Monat" : "Tag";
  const q = d === 1 ? `Welcher ${word} kommt nach ${L[i]}?` : d === -1 ? `Welcher ${word} kommt vor ${L[i]}?` : d === 2 ? `Welcher ${word} kommt zwei ${useM ? "Monate" : "Tage"} nach ${L[i]}?` : `Welcher ${word} war zwei ${useM ? "Monate" : "Tage"} vor ${L[i]}?`;
  const wr = sample(L.filter(x => x !== ok && x !== L[i]), 2);
  return mk({ area: "log", key: null, layout: "list", mic: true, q, say: q }, ok, wr);
}

/* ---------------- ERINNERUNGEN UND WISSEN ---------------- */
function tQuiz(list, pre, area = "wis", title = "") {
  const [r] = fresh(list, r => pre + r[0]); const [q, ok, ...wr] = r;
  return mk({ area, key: pre + q, layout: "list", mic: true, q: (title ? `<div class="qtag">${title}</div>` : "") + esc(q), say: q }, ok, wr);
}
const tDamals = () => tQuiz(DAMALS_L, "da:", "wis", "🕰️ Damals");
const tMaerchen = () => tQuiz(MAERCHEN_L, "mä:", "wis", "📖 Märchen");
const tWissen = () => tQuiz(WISSEN_L, "wi:", "wis", "💡 Wissen");
function tFoto() {
  const ph = photos(); if (ph.length < 3) return null;
  const [p] = fresh(ph, p => "fo:" + p.id);
  const names = [...new Set(ph.map(x => x.name).filter(n => n && n !== p.name))];
  if (names.length < 2) return null;
  return mk({ area: "wis", key: "fo:" + p.id, layout: "list", mic: true, pic: `<img class="foto" src="${p.img}" alt="">`, q: A("Wer ist das?", "Wer ist das?") + (p.hint ? `<div class="qtag">${esc(p.hint)}</div>` : ""), say: "Wer ist das?" }, p.name, sample(names, 2));
}

/* ---------------- LIEDER UND GEDICHTE ---------------- */
function tLied() {
  const [r] = fresh(LIEDER_L, r => "li:" + r[1]); const [t, line, ok, ...wr] = r;
  return mk({ area: "lied", key: "li:" + line, layout: "list", mic: true, q: `<div class="qtag">🎵 ${esc(t)}</div>Welches Wort fehlt?<div class="quote">${esc(line).replace("___", '<span class="gap">?</span>')}</div>`, say: "Welches Wort fehlt? " + line.replace("___", "…") }, ok, wr);
}

/* ---------------- Auswahl je Bereich ---------------- */
const GEN = {
  ged: [[tMemory, 2], [tMerk, 2], [tZahl, 2], [tChange, 2]],
  spr: [[tSprich, 3], [tGegen, 2], [tBild, 2], [tSalat, 2], [tSatz, 2], [tOber, 1], [tPaar, 1]],
  rech: [[tKopf, 3], [tGeld, 2], [tSumme, 2], [tUhr, 2]],
  auf: [[tAnders, 3], [tZaehlen, 2], [tTrail, 2], [tSuchen, 2]],
  log: [[tReihe, 2], [tMuster, 2], [tAblauf, 2], [tPasst, 2], [tKal, 1]],
  wis: [[tDamals, 3], [tMaerchen, 1], [tWissen, 2], [tFoto, 2]],
  lied: [[tLied, 1]]
};
const BIG = new Set(["memory", "merk", "trail", "order"]); // längere Aufgaben zählen wie zwei
function genOne(area, lvl, avoid) {
  for (let g = 0; g < 20; g++) {
    const opts = GEN[area].filter(([f]) => !avoid || !avoid.has(f) || GEN[area].length < 2);
    const tot = opts.reduce((s, [, w]) => s + w, 0); let r = Math.random() * tot, f = opts[0][0];
    for (const [fn, w] of opts) { r -= w; if (r <= 0) { f = fn; break; } }
    const t = f(lvl);
    if (!t) continue;
    if (avoid) avoid.add(f);
    t.area = area; t.lvl = lvl;
    if (t.key) markSeen(t.key);
    return t;
  }
  return tKopf(lvl);
}
/* ein Block aus einem Bereich: n Punkte, große Aufgaben zählen 2 */
function genBlock(area, n) {
  const lvl = curLvl(area), out = [], used = new Set();
  let pts = 0;
  while (pts < n) {
    const t = genOne(area, lvl, used);
    if (used.size >= GEN[area].length) used.clear();
    out.push(t); pts += BIG.has(t.type) ? 2 : 1;
  }
  return out;
}
