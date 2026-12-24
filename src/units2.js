/* ======================= NEUE FÄCHER (1.21) =======================
   Wunsch: „Erdkunde und so weiter – alles reinbauen“. Englisch, Lesen, Welt und Natur (Sachunterricht + Erdkunde),
   Formen (Geometrie), dazu Geld und Zeitspannen beim Rechnen. Englische Wörter im Vorlesetext stehen in [en:…]
   → say() liest sie mit englischer Stimme. Aufgaben mit englischer Antwort haben alang: "en", Sprech-Aufgaben lang: "en". */
AREAS.push(
  { id: "lesen", name: "Lesen", icon: "📚", c: "teal" },
  { id: "engl", name: "Englisch", icon: "🇬🇧", c: "berry" },
  { id: "welt", name: "Welt und Natur", icon: "🌍", c: "leaf" },
  { id: "form", name: "Formen", icon: "📐", c: "indigo" }
);
Object.assign(AREA, Object.fromEntries(AREAS.map(a => [a.id, a])));
const enT = s => `[en:${s}]`;
V.text = t => `<div class="v-text">${t}</div>`;
/* mehrere Antworten ohne doppelte Bilder/Wörter */
/* Bilder, auf die auch das andere Wort passt (duck ist auch ein bird) → nicht zusammen beim Hören */
const EN_BROAD = { bird: "duck,owl,chicken", boat: "ship", tired: "sleep", book: "read", happy: "laugh", cold: "snow", hungry: "eat", play: "run" };
const enClash = (a, b) => (EN_BROAD[a.en] || "").split(",").includes(b.en) || (EN_BROAD[b.en] || "").split(",").includes(a.en);
function distinctPick(pool, it, n, keys) {
  const out = [], seen = new Set(keys.map(k => it[k]));
  for (const x of shuffle(pool)) { if (out.length >= n) break; if (keys.some(k => seen.has(x[k])) || (keys.includes("e") && enClash(x, it))) continue; keys.forEach(k => seen.add(x[k])); out.push(x); }
  return out;
}
/* Fragen-Zeilen mit festen Paaren „a|b,c|d“ */
const pairsOf = s => s.split(",").map(x => x.split("|"));

/* ======================= ENGLISCH ======================= */
const ENW = EN_WORDS.trim().split(/[\n;]/).map(l => { const [e, en, de, cat, alt] = l.split("|"); return { e, en, de, cat, alt: alt ? list(alt) : [] }; });
function enTask(it, pool, kind) {
  const key = "EN:" + it.en;
  if (kind === "en2de") { const o = distinctPick(pool, it, 3, ["de", "en"]); return C(`Was heißt „${it.en}“?`, it.de, o.map(x => x.de), { vis: V.word(it.en), ot: "word", say: `Was heißt ${enT(it.en)}?`, key, hint: `${it.e} ${it.en} = ${it.de}` }); }
  if (kind === "de2en") { const o = distinctPick(pool, it, 3, ["en", "de"]); return C("Wie heißt das auf Englisch?", it.en, o.map(x => x.en), { vis: V.emo(it.e, it.de), ot: "word", say: `Wie heißt ${it.de} auf Englisch?`, alang: "en", key, hint: `${it.de} = ${it.en}` }); }
  if (kind === "hear") { const o = distinctPick(pool, it, 3, ["e", "en"]); return C("Hör zu! Welches Bild passt?", it.e, o.map(x => x.e), { ot: "emoji", say: enT(it.en), autoSay: true, alang: "en", vis: V.big("🔊"), labels: Object.fromEntries([it, ...o].map(x => [x.e, x.en])), key }); }
  return { type: "speak", lang: "en", alang: "en", q: "Wie heißt das auf Englisch? Sag es laut!", say: `Wie heißt ${it.de} auf Englisch? Sag es laut!`, vis: V.emo(it.e, it.de), a: [it.en, ...it.alt], word: it.en, key, fb: enTask(it, pool, "de2en") };
}
function enVocab(cats, kinds, n = 10) {
  const pool = ENW.filter(x => cats.includes(x.cat));
  return uniqTasks(n, () => enTask(pick(pool), pool, pick(kinds)));
}
/* Englische Fragen-Zeilen: Lücke (___ oder …) → englische Antwort; „Was heißt „x“?“ → deutsche Antwort; sonst je nach mode */
function enQ(s, n = 10, mode = "toDe") {
  return sample(qLines(s), n).map(x => {
    const gap = /___|…/.test(x.q), was = /^Was heißt/.test(x.q);
    if (gap) {
      const clean = x.q.replace(/\s*\([^)]*\)\s*$/, "").replace(/___/g, "…");
      return C(x.q, x.a, x.w, { ot: "word", alang: "en", hint: x.h, say: `Was passt? ${enT(clean)}`, vis: V.text(x.q.replace(/___|…/, '<span class="qbox">?</span>')), q2: true });
    }
    if (was) return C(x.q, x.a, x.w, { ot: "word", hint: x.h, say: x.q.replace(/„([^“]+)“/, (m, w) => enT(w)) });
    if (mode === "toEn") return C(`Wie heißt „${x.q}“ auf Englisch?`, x.a, x.w, { ot: "word", alang: "en", hint: x.h, say: `Wie heißt ${x.q} auf Englisch?` });
    return C(`Was heißt das?`, x.a, x.w, { ot: "word", hint: x.h, vis: V.text(`„${x.q}“`), say: `Was heißt ${enT(x.q)}?` });
  }).map(t => { if (t.q2) { t.q = "Was passt in die Lücke?"; delete t.q2; } return t; });
}
const ENN = list(EN_NUM), ENTENS = list(EN_TENS);
const enNum = n => (n <= 20 ? ENN[n] : ENTENS[Math.floor(n / 10) - 2] + (n % 10 ? "-" + ENN[n % 10] : ""));
function enNumTask(lo, hi) {
  const n = R(lo, hi), w = nearNums(n, () => R(lo, hi), lo);
  if (Math.random() < 0.5) return C("Welche Zahl hörst du?", n, w, { ot: "big", say: enT(enNum(n)), autoSay: true, vis: V.big("🔊"), key: "EN#" + n });
  return C(`Welche Zahl ist „${enNum(n)}“?`, n, w, { ot: "big", say: `Welche Zahl ist ${enT(enNum(n))}?`, vis: V.word(enNum(n)), key: "EN#" + n });
}
function enListTask(s, order) { // Wochentage / Monate
  const L = s.split(",").map(x => x.split("|")), i = R(0, L.length - 1), [en, de] = L[i];
  const others = sample(L.filter((_, k) => k !== i), 3);
  const k = R(0, order ? 2 : 1);
  if (k === 0) return C(`Was heißt „${en}“?`, de, others.map(x => x[1]), { ot: "word", vis: V.word(en), say: `Was heißt ${enT(en)}?`, key: "EN:" + en });
  if (k === 1) return C(`Wie heißt „${de}“ auf Englisch?`, en, others.map(x => x[0]), { ot: "word", alang: "en", say: `Wie heißt ${de} auf Englisch?`, key: "EN:" + en });
  const nx = L[(i + 1) % L.length][0];
  return C(`What comes after ${en}?`, nx, sample(L.filter(x => x[0] !== nx), 3).map(x => x[0]), { ot: "word", alang: "en", say: `Was kommt nach ${enT(en)}?`, hint: `Nach ${de} kommt ${L[(i + 1) % L.length][1]}.` });
}
const EC = c => Object.keys(EN_CATS).filter(k => EN_CATS[k][1] <= c);
U("en_farb", "engl", 1, "🎨", "Farben", () => enVocab(["farb"], ["hear", "en2de", "de2en", "hear"]));
U("en_tier", "engl", 1, "🐶", "Tiere", () => enVocab(["tier"], ["hear", "en2de", "de2en"]));
U("en_zahl", "engl", 1, "🔢", "Zahlen 1–10", T10(() => enNumTask(0, 10)));
U("en_hello", "engl", 1, "👋", "Hallo und Tschüss", () => enQ(EN_Q.hello));
for (const c of ["essen", "koerper", "familie", "kleid"]) U("en_" + c, "engl", 2, EN_CATS[c][2], EN_CATS[c][0], () => enVocab([c], ["hear", "en2de", "de2en"]));
U("en_zahl20", "engl", 2, "🔟", "Zahlen bis 20", T10(() => enNumTask(0, 20)));
U("en_sag2", "engl", 2, "🗣️", "Sag es auf Englisch!", () => enVocab(EC(2), ["speak"]));
for (const c of ["schule", "haus", "wetter", "verkehr"]) U("en_" + c, "engl", 3, EN_CATS[c][2], EN_CATS[c][0], () => enVocab([c], ["hear", "en2de", "de2en", "speak"]));
U("en_tage", "engl", 3, "📅", "Wochentage", T10(() => enListTask(EN_DAYS, true)));
U("en_saetze", "engl", 3, "💬", "Erste Sätze verstehen", () => enQ(EN_Q.saetze));
U("en_sag3", "engl", 3, "🗣️", "Sag es auf Englisch!", () => enVocab(EC(3), ["speak"]));
for (const c of ["verb", "gefuehl"]) U("en_" + c, "engl", 4, EN_CATS[c][2], EN_CATS[c][0], () => enVocab([c], ["hear", "en2de", "de2en", "speak"]));
U("en_monate", "engl", 4, "🗓️", "Monate", T10(() => enListTask(EN_MONTHS, true)));
U("en_zahl100", "engl", 4, "💯", "Zahlen bis 100", T10(() => enNumTask(20, 99)));
U("en_fragen", "engl", 4, "❓", "Fragewörter", () => enQ(EN_Q.fragen));
U("en_plural", "engl", 4, "👯", "Einzahl und Mehrzahl", () => enQ(EN_Q.plural).map(t => ({ ...t, q: "Wie heißt die Mehrzahl?", say: t.say.replace("Was passt?", "Wie heißt die Mehrzahl?") })));
U("en_be", "engl", 5, "🙋", "am, is, are", () => enQ(EN_Q.be));
U("en_have", "engl", 5, "🎁", "have oder has?", () => enQ(EN_Q.have));
U("en_simple", "engl", 5, "⚽", "Simple Present (he plays)", () => enQ(EN_Q.simple));
U("en_prep", "engl", 5, "📦", "in, on, under …", () => enQ(EN_Q.prep, 10, "toEn"));
U("en_sag5", "engl", 5, "🗣️", "Wörter-Mix: Sag es!", () => enVocab(EC(6), ["speak", "de2en", "hear"]));
U("en_past", "engl", 6, "⏪", "Simple Past (gestern)", () => enQ(EN_Q.past));
U("en_prog", "engl", 6, "🏃", "Present Progressive (-ing)", () => enQ(EN_Q.prog));
U("en_comp", "engl", 6, "📈", "Steigern (bigger, biggest)", () => enQ(EN_Q.comp));
U("en_will", "engl", 6, "🔮", "Zukunft (will, going to)", () => enQ(EN_Q.will, 9));
U("en_dodoes", "engl", 6, "🤔", "Fragen mit do und does", () => enQ(EN_Q.dodoes));
U("en_sag6", "engl", 6, "🗣️", "Alle Wörter: Sag es!", () => enVocab(EC(6), ["speak", "de2en", "en2de"]));

/* ======================= LESEN ======================= */
const R1 = READ1.trim().split("\n").map(l => { const [s, a, w] = l.split("|"); return { s, a, w: w.split(",") }; });
const R1TF = READ1TF.split(";").map(l => l.split("|"));
const STORIES = {};
for (const [k, s] of Object.entries(READ)) STORIES[k] = s.trim().split(/\n\s*\n/).map(b => { const [t, ...qs] = b.trim().split("\n"); return { t, q: qs.map(l => { const [q, a, w] = l.split("|"); return { q, a, w: w.split(";") }; }) }; });
function storyTasks(cls, n = 9) {
  const out = [];
  for (const st of shuffle(STORIES[cls])) {
    for (const x of st.q) out.push(C(x.q, x.a, x.w, { ot: "word", vis: V.text(st.t), say: (cls <= 3 ? "Lies den Text. " : "") + x.q, cls: "story" }));
    if (out.length >= n) break;
  }
  return out.slice(0, Math.max(n, out.length));
}
U("le_bild", "lesen", 1, "🖼️", "Satz lesen – Bild finden", T10(() => { const x = pick(R1); return C("Lies den Satz. Welches Bild passt?", x.a, x.w, { vis: V.text(x.s), ot: "emoji", say: "Lies den Satz. Welches Bild passt?", key: "LB:" + x.s }); }));
U("le_tf", "lesen", 1, "✅", "Stimmt das?", T10(() => { const [s, a] = pick(R1TF); return C("Lies den Satz. Stimmt das?", a === "ja" ? "stimmt" : "stimmt nicht", [a === "ja" ? "stimmt nicht" : "stimmt"], { vis: V.text(s), ot: "word", max: 2, say: "Lies den Satz. Stimmt das?", key: "LT:" + s }); }));
U("le_satz", "lesen", 2, "📝", "Welcher Satz passt zum Bild?", T10(() => { const x = pick(R1), o = sample(R1.filter(y => y.a !== x.a), 3); return C("Welcher Satz passt zum Bild?", x.s, o.map(y => y.s), { vis: V.emo(x.a), ot: "word", say: "Lies alle Sätze. Welcher Satz passt zum Bild?", key: "LS2:" + x.s }); }));
for (let k = 2; k <= 6; k++) U("le_text" + k, "lesen", k, ["", "", "🐕", "🏞️", "🐝", "🐧", "🦅"][k], k <= 3 ? "Geschichten lesen" : k === 4 ? "Sachtexte verstehen" : "Texte genau lesen", () => storyTasks(String(k)));

/* ======================= WELT UND NATUR ======================= */
const SPICS = pairsOf(SEASON_PICS), BODYL = pairsOf(BODY), BAB = BABIES.split(",").map(x => x.split("|")), TGR = TIERE_GR.split(",").map(x => x.split("|"));
const VON_L = { Saarland: "dem Saarland", Niederlande: "den Niederlanden", Schweiz: "der Schweiz", Ukraine: "der Ukraine", Slowakei: "der Slowakei", USA: "den USA", Philippinen: "den Philippinen", "Türkei": "der Türkei" };
const vonL = l => VON_L[l] || l; // „die Hauptstadt von den Philippinen“ statt „von Philippinen“
const BL = pairsOf(LAENDER_DE), KT = KONT_TIERE.split(",").map(x => x.split("|"));
const LEU = LAENDER_EU.split(",").map(x => x.split("|")), LWE = LAENDER_WELT.split(",").map(x => x.split("|"));
const ringAt = (L, i) => L[(i + L.length) % L.length];
function orderTask(L, what) { // Wochentage, Monate, Jahreszeiten
  const i = R(0, L.length - 1), after = Math.random() < 0.6, a = ringAt(L, after ? i + 1 : i - 1);
  return C(`Welcher ${what} kommt ${after ? "nach" : "vor"} ${L[i]}?`, a, sample(L.filter(x => x !== a && x !== L[i]), 3), { ot: "word", key: `O:${L[i]}${after}` });
}
U("sa_jz", "welt", 1, "🍂", "Jahreszeiten", T10(() => { if (Math.random() < 0.6) { const [e, s] = pick(SPICS); return C("Welche Jahreszeit passt?", s, SEASONS.filter(x => x !== s), { vis: V.emo(e), ot: "word", key: "JZ:" + e }); } const t = orderTask(SEASONS, "Jahreszeit"); t.q = t.q.replace("Welcher", "Welche"); return t; }));
U("sa_tage", "welt", 1, "📅", "Wochentage", T10(() => { const r = Math.random(); if (r < 0.15) return C("Wie viele Tage hat eine Woche?", 7, [5, 6, 10], { ot: "big" }); if (r < 0.25) return C("Welche Tage sind Wochenende?", "Samstag und Sonntag", ["Montag und Dienstag", "Freitag und Montag", "Mittwoch und Sonntag"], { ot: "word" }); return orderTask(WEEKDAYS, "Tag"); }));
U("sa_koerper", "welt", 1, "👃", "Mein Körper und die Sinne", T10(() => { if (Math.random() < 0.5) { const [e, w] = pick(BODYL); return C("Wie heißt dieser Körperteil?", w, sample(BODYL.filter(x => x[1] !== w), 3).map(x => x[1]), { vis: V.emo(e), ot: "word", key: "KÖ:" + w }); } return qTasks(SINNE, 1)[0]; }));
U("sa_monate", "welt", 2, "🗓️", "Monate und Jahr", T10(() => { const r = R(0, 3); if (r === 0) return orderTask(MONTHS, "Monat"); if (r === 1) { const i = R(0, 11), d = MONTH_DAYS[i]; return C(`Wie viele Tage hat der ${MONTHS[i]}?`, i === 1 ? "28 (im Schaltjahr 29)" : d, i === 1 ? [30, 31, 27] : [28, 30, 31].filter(x => x !== d).concat([29]), { ot: "word", hint: "Knöchel-Regel: Monate auf dem Knöchel haben 31 Tage.", key: "MT:" + i }); } if (r === 2) { const i = R(0, 11), s = ["Winter", "Winter", "Frühling", "Frühling", "Frühling", "Sommer", "Sommer", "Sommer", "Herbst", "Herbst", "Herbst", "Winter"][i]; return C(`In welcher Jahreszeit liegt der ${MONTHS[i]}?`, s, SEASONS.filter(x => x !== s), { ot: "word", hint: "Der Frühling beginnt im März, der Sommer im Juni, der Herbst im September, der Winter im Dezember." }); } return C("Wie viele Monate hat ein Jahr?", 12, [10, 7, 52], { ot: "big" }); }));
U("sa_babys", "welt", 2, "🐣", "Tiere und ihre Kinder", T10(() => { const [e, t, b] = pick(BAB); return C(`Wie heißt das Kind vom ${t === "Katze" || t === "Kuh" || t === "Ziege" ? "der " + t : t === "Bär" ? "Bären" : t}?`.replace("vom der", "von der"), b, sample(BAB.filter(x => x[2] !== b), 3).map(x => x[2]), { vis: V.emo(e), ot: "word", key: "TK:" + t }); }));
U("sa_verkehr", "welt", 2, "🚦", "Sicher im Verkehr", () => qTasks(VERKEHR));
function compassSvg(k) {
  const a = k * 45, dirs = ["N", "O", "S", "W"].map((d, i) => `<text x="${60 + 46 * Math.sin(i * Math.PI / 2)}" y="${60 - 46 * Math.cos(i * Math.PI / 2) + 6}">${d}</text>`).join("");
  return `<svg class="v-compass" viewBox="0 0 120 120"><circle cx="60" cy="60" r="56"/>${dirs}<g transform="rotate(${a} 60 60)"><polygon points="60,26 66,60 60,65 54,60" class="nd"/></g><circle cx="60" cy="60" r="4" class="pin"/></svg>`;
}
const DIR8 = ["Norden", "Nordosten", "Osten", "Südosten", "Süden", "Südwesten", "Westen", "Nordwesten"];
U("sa_himmel", "welt", 3, "🧭", "Himmelsrichtungen", T10(() => { if (Math.random() < 0.5) { const k = R(0, 7); return C("In welche Richtung zeigt der Pfeil?", DIR8[k], sample(DIR8.filter((_, i) => i !== k), 3), { vis: compassSvg(k), ot: "word", hint: "N = Norden, O = Osten, S = Süden, W = Westen", key: "HR:" + k }); } return qTasks(HIMMEL, 1)[0]; }));
U("sa_tiere", "welt", 3, "🦎", "Tiergruppen und Pflanzen", T10(() => { if (Math.random() < 0.6) { const [e, t, g] = pick(TGR); return C(`Zu welcher Tiergruppe gehört: ${t}?`, g, sample(TIERGRUPPEN.filter(x => x !== g), 3), { vis: V.emo(e, t), ot: "word", key: "TG:" + t, hint: t === "Delfin" || t === "Wal" || t === "Fledermaus" ? `${t === "Fledermaus" ? "Fledermäuse" : t + "e"} säugen ihre Jungen mit Milch – also Säugetiere!` : undefined }); } return qTasks(NATUR3, 1)[0]; }));
U("sa_wasser", "welt", 3, "💧", "Wasser und Wetter", () => qTasks(WASSER));
U("sa_gesund", "welt", 3, "🥦", "Gesund leben und Müll trennen", () => qTasks(GESUND));
U("sa_bl", "welt", 4, "🏛️", "Bundesländer und Hauptstädte", T10(() => { const i = R(0, BL.length - 1), [l, h] = BL[i], o = sample(BL.filter((_, k) => k !== i), 3); return Math.random() < 0.6 || l === h ? C(`Was ist die Hauptstadt von ${vonL(l)}?`, h, o.map(x => x[1]), { ot: "word", key: "BL:" + l }) : C(`${h} ist die Hauptstadt von …`, l, o.map(x => x[0]), { ot: "word", key: "BL:" + l }); }));
U("sa_de", "welt", 4, "🇩🇪", "Deutschland: Flüsse, Berge, Nachbarn", () => qTasks(DEUTSCHLAND));
U("sa_strom", "welt", 4, "🧲", "Strom und Magnete", () => qTasks(STROM));
U("sa_koerper4", "welt", 4, "🫀", "Unser Körper", () => qTasks(KOERPER4));
U("sa_kont", "welt", 5, "🌎", "Kontinente und Ozeane", T10(() => { const r = R(0, 2); if (r === 0) return qTasks(KONT_Q, 1)[0]; if (r === 1) { const [e, t, k] = pick(KT); return C(`Auf welchem Kontinent lebt das Tier in freier Natur? (${t})`, k, sample(KONTINENTE.filter(x => x !== k), 3), { vis: V.emo(e, t), ot: "word", key: "KT:" + t }); } const [f, l, , k] = pick(LWE.filter(x => x[3] !== "-")); return C(`Auf welchem Kontinent ${["USA", "Philippinen"].includes(l) ? "liegen die" : "liegt"} ${l}?`, k, sample(KONTINENTE.filter(x => x !== k), 3), { vis: V.emo(f), ot: "word", key: "KL:" + l }); }));
U("sa_europa", "welt", 5, "🇪🇺", "Europa: Länder und Hauptstädte", T10(() => { const i = R(0, LEU.length - 1), [f, l, h] = LEU[i], o = sample(LEU.filter((_, k) => k !== i), 3); return Math.random() < 0.5 ? C(`Was ist die Hauptstadt von ${vonL(l)}?`, h, o.map(x => x[2]), { vis: V.emo(f), ot: "word", key: "EU:" + l }) : C(`${h} ist die Hauptstadt von …`, l, o.map(x => x[1]), { ot: "word", key: "EU:" + l }); }));
U("sa_flagge", "welt", 5, "🏳️", "Flaggen erkennen", T10(() => { const L = Math.random() < 0.7 ? LEU : LWE, i = R(0, L.length - 1), [f, l] = L[i]; return C("Zu welchem Land gehört diese Flagge?", l, sample(L.filter((_, k) => k !== i), 3).map(x => x[1]), { vis: `<div class="v-flag">${f}</div>`, ot: "word", key: "FL:" + l }); }));
U("sa_welt", "welt", 6, "🗺️", "Länder der Welt", T10(() => { const i = R(0, LWE.length - 1), [f, l, h] = LWE[i], o = sample(LWE.filter((_, k) => k !== i), 3); return Math.random() < 0.5 ? C(`Was ist die Hauptstadt von ${vonL(l)}?`, h, o.map(x => x[2]), { vis: V.emo(f), ot: "word", key: "WL:" + l }) : C("Zu welchem Land gehört diese Flagge?", l, o.map(x => x[1]), { vis: `<div class="v-flag">${f}</div>`, ot: "word", key: "WF:" + l }); }));
U("sa_erde", "welt", 6, "🪐", "Erde, Klima und Planeten", () => qTasks(ERDE));
const SCALES = [[25000, 250, "m"], [50000, 500, "m"], [100000, 1, "km"], [1000000, 10, "km"]];
U("sa_karte", "welt", 6, "🗺️", "Karten lesen und Maßstab", T10(() => { if (Math.random() < 0.5) return qTasks(KARTE, 1)[0]; const [s, v, u] = pick(SCALES), cm = R(2, 9); return N(`Maßstab 1 : ${fmtN(s)}. Auf der Karte sind es ${cm} cm. Wie viele ${u === "m" ? "Meter" : "Kilometer"} sind das in echt?`, cm * v, { hint: `1 cm auf der Karte = ${fmtN(v)} ${u} in echt.`, say: `Maßstab 1 zu ${s}. Auf der Karte sind es ${cm} Zentimeter. Wie viele ${u === "m" ? "Meter" : "Kilometer"} sind das in echt?` }); }));
U("sa_rekord", "welt", 6, "🏔️", "Welt-Rekorde", () => qTasks(REKORDE));

/* ======================= FORMEN UND GEOMETRIE ======================= */
const SHAPE_COL = ["#ff7a6b", "#3a9cff", "#1fbf9f", "#ffbf1f", "#9a78ff", "#ff64ab"];
const regPoly = (n, r = 40, rot = -90) => [...Array(n)].map((_, i) => { const a = ((rot + (360 / n) * i) * Math.PI) / 180; return `${(60 + r * Math.cos(a)).toFixed(1)},${(50 + r * Math.sin(a)).toFixed(1)}`; }).join(" ");
function shapeSvg(kind) {
  const c = pick(SHAPE_COL);
  const g = { Kreis: `<circle cx="60" cy="50" r="40"/>`, Dreieck: pick([`<polygon points="60,8 104,90 16,90"/>`, `<polygon points="20,90 100,90 30,14"/>`, `<polygon points="14,20 106,30 50,92"/>`]),
    Quadrat: `<rect x="22" y="12" width="76" height="76" rx="2"/>`, Rechteck: pick([`<rect x="8" y="22" width="104" height="56" rx="2"/>`, `<rect x="34" y="6" width="52" height="88" rx="2"/>`]),
    Fünfeck: `<polygon points="${regPoly(5)}"/>`, Sechseck: `<polygon points="${regPoly(6, 42, 0)}"/>`, Achteck: `<polygon points="${regPoly(8, 42, 22.5)}"/>` }[kind];
  return `<svg class="v-shape" viewBox="0 0 120 100" style="--sc:${c}">${g}</svg>`;
}
const CORNERS = { Kreis: 0, Dreieck: 3, Quadrat: 4, Rechteck: 4, Fünfeck: 5, Sechseck: 6, Achteck: 8 };
function solidSvg(kind) {
  const s = {
    Würfel: `<polygon points="20,40 70,40 70,90 20,90" class="f1"/><polygon points="20,40 45,18 95,18 70,40" class="f2"/><polygon points="70,40 95,18 95,68 70,90" class="f3"/>`,
    Quader: `<polygon points="10,48 80,48 80,88 10,88" class="f1"/><polygon points="10,48 32,30 102,30 80,48" class="f2"/><polygon points="80,48 102,30 102,70 80,88" class="f3"/>`,
    Kugel: `<circle cx="60" cy="52" r="40" class="f1"/><ellipse cx="60" cy="52" rx="40" ry="11" class="ln"/><ellipse cx="46" cy="36" rx="9" ry="6" class="hl"/>`,
    Zylinder: `<path d="M28,22 L28,82 A32,10 0 0 0 92,82 L92,22" class="f1"/><ellipse cx="60" cy="22" rx="32" ry="10" class="f2"/>`,
    Kegel: `<path d="M60,8 L92,82 A32,10 0 0 1 28,82 Z" class="f1"/><path d="M28,82 A32,10 0 0 1 92,82" class="ln dash"/>`,
    Pyramide: `<polygon points="60,8 20,80 70,92" class="f1"/><polygon points="60,8 70,92 102,74" class="f3"/><path d="M20,80 L52,64 L102,74 M52,64 L60,8" class="ln dash"/>`
  }[kind];
  return `<svg class="v-solid" viewBox="0 0 120 100" style="--sc:${pick(SHAPE_COL)}">${s}</svg>`;
}
const SOLID_OBJ = "⚽|Ball|Kugel,🎲|Spielwürfel|Würfel,📦|Paket|Quader,🥫|Dose|Zylinder,🍦|Eistüte|Kegel,🌍|Globus|Kugel,🧱|Ziegelstein|Quader,🕯️|Kerze|Zylinder";
const SOLIDS = ["Würfel", "Quader", "Kugel", "Zylinder", "Kegel", "Pyramide"];
function patternTask() {
  const sets = [["🔴", "🔵", "🟡", "🟢"], ["🍎", "🍌", "🍇", "🍓"], ["⭐", "🌙", "☀️", "☁️"], ["🐶", "🐱", "🐭", "🐰"], ["🔺", "🟦", "🟣", "🔶"]];
  const S = shuffle(pick(sets)), pat = pick([[0, 1], [0, 1, 1], [0, 0, 1], [0, 1, 2], [0, 0, 1, 1]]).map(i => S[i]);
  const len = pat.length * 2 + R(0, pat.length - 1), seq = [...Array(len)].map((_, i) => pat[i % pat.length]), nx = pat[len % pat.length];
  return C("Was kommt als Nächstes?", nx, S.filter(x => x !== nx), { vis: V.big(`<span class="v-pat">${seq.join("")}<span class="qbox">?</span></span>`), ot: "emoji", say: "Schau dir das Muster an. Was kommt als Nächstes?" });
}
const SYM_YES = "AHIMOTUVWXY", SYM_NO = "BCDEFGJKLNPQRSZ";
function gridSvg(cells, W, H, extra = "") {
  let g = "";
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) g += `<rect x="${x * 16}" y="${y * 16}" width="16" height="16" class="${cells.has(x + "," + y) ? "on" : ""}"/>`;
  return `<svg class="v-grid" viewBox="-2 -2 ${W * 16 + 4} ${H * 16 + 4}">${g}${extra}</svg>`;
}
function symTask() {
  if (Math.random() < 0.5) { const y = pick([...SYM_YES]); return C("Welcher Buchstabe ist spiegelgleich (senkrechte Achse in der Mitte)?", y, sample([...SYM_NO], 3), { ot: "big", hint: `${y} sieht links und rechts gleich aus.` }); }
  const W = 6, H = 5, cells = new Set();
  for (let y = 0; y < H; y++) for (let x = 0; x < 3; x++) if (Math.random() < 0.45) { cells.add(x + "," + y); cells.add(5 - x + "," + y); }
  if (cells.size < 4) { cells.add("2,2"); cells.add("3,2"); cells.add("1,1"); cells.add("4,1"); }
  const sym = Math.random() < 0.5;
  if (!sym) { const x = R(3, 5), y = R(0, H - 1), k = x + "," + y; cells.has(k) ? cells.delete(k) : cells.add(k); }
  return C("Ist das Muster symmetrisch (links und rechts spiegelgleich)?", sym ? "ja" : "nein", [sym ? "nein" : "ja"], { vis: gridSvg(cells, W, H, `<line x1="48" y1="-2" x2="48" y2="${H * 16 + 2}" class="axis"/>`), ot: "word", max: 2, hint: "Klapp in Gedanken an der gestrichelten Linie: Liegt alles aufeinander?" });
}
function polyomino(n, W = 7, H = 5) {
  const cells = new Set(["3,2"]);
  while (cells.size < n) { const [x, y] = pick([...cells]).split(",").map(Number), [dx, dy] = pick([[1, 0], [-1, 0], [0, 1], [0, -1]]), nx = x + dx, ny = y + dy; if (nx >= 0 && ny >= 0 && nx < W && ny < H) cells.add(nx + "," + ny); }
  return cells;
}
function angleSvg(a) {
  const r = 58, x2 = 70 + r * Math.cos((-a * Math.PI) / 180), y2 = 82 + r * Math.sin((-a * Math.PI) / 180), ar = 18, ax = 70 + ar * Math.cos((-a * Math.PI) / 180), ay = 82 + ar * Math.sin((-a * Math.PI) / 180);
  const arc = a === 90 ? `<path d="M82,82 L82,70 L70,70" class="arc"/>` : `<path d="M${70 + ar},82 A${ar},${ar} 0 ${a > 180 ? 1 : 0} 0 ${ax.toFixed(1)},${ay.toFixed(1)}" class="arc"/>`;
  return `<svg class="v-angle" viewBox="0 0 140 96"><line x1="70" y1="82" x2="${70 + r}" y2="82"/><line x1="70" y1="82" x2="${x2.toFixed(1)}" y2="${y2.toFixed(1)}"/>${arc}<circle cx="70" cy="82" r="3"/></svg>`;
}
const ANGLE_T = a => (a < 90 ? "spitzer Winkel" : a === 90 ? "rechter Winkel" : a < 180 ? "stumpfer Winkel" : "gestreckter Winkel");
function coordSvg(px, py) {
  let g = "";
  for (let i = 0; i <= 6; i++) g += `<line x1="${14 + i * 16}" y1="6" x2="${14 + i * 16}" y2="102" class="gl"/><line x1="14" y1="${102 - i * 16}" x2="110" y2="${102 - i * 16}" class="gl"/><text x="${14 + i * 16}" y="114">${i}</text>${i ? `<text x="6" y="${106 - i * 16}">${i}</text>` : ""}`;
  return `<svg class="v-coord" viewBox="0 0 118 118">${g}<line x1="14" y1="102" x2="112" y2="102" class="ax"/><line x1="14" y1="102" x2="14" y2="4" class="ax"/><circle cx="${14 + px * 16}" cy="${102 - py * 16}" r="5" class="pt"/></svg>`;
}
U("fo_form", "form", 1, "🔺", "Formen erkennen", T10(() => { const k = pick(["Kreis", "Dreieck", "Quadrat", "Rechteck"]); return C("Welche Form ist das?", k, ["Kreis", "Dreieck", "Quadrat", "Rechteck"].filter(x => x !== k), { vis: shapeSvg(k), ot: "word", key: "FO:" + k + R(0, 99) }); }));
U("fo_ecken", "form", 1, "📍", "Ecken zählen", T10(() => { const k = pick(["Kreis", "Dreieck", "Quadrat", "Rechteck", "Fünfeck", "Sechseck"]), n = CORNERS[k]; return C("Wie viele Ecken hat diese Form?", n, [0, 3, 4, 5, 6].filter(x => x !== n), { vis: shapeSvg(k), ot: "big", hint: `Ein ${k} hat ${n} Ecken.` }); }));
U("fo_muster", "form", 1, "🔁", "Muster weitermachen", T10(patternTask));
U("fo_koerper", "form", 2, "🧊", "Körper: Würfel, Kugel …", T10(() => { if (Math.random() < 0.6) { const k = pick(SOLIDS); return C("Wie heißt dieser Körper?", k, sample(SOLIDS.filter(x => x !== k), 3), { vis: solidSvg(k), ot: "word", key: "KO:" + k + R(0, 9) }); } const [e, o, k] = pick(SOLID_OBJ.split(",")).split("|"); return C(`Welche Form hat: ${o}?`, k, sample(SOLIDS.filter(x => x !== k), 3), { vis: V.emo(e), ot: "word", key: "KOO:" + o }); }));
U("fo_sym", "form", 2, "🦋", "Symmetrie (spiegeln)", T10(symTask));
U("fo_form2", "form", 2, "🛑", "Vielecke", T10(() => { const k = pick(["Dreieck", "Quadrat", "Fünfeck", "Sechseck", "Achteck", "Rechteck"]); return Math.random() < 0.5 ? C("Welche Form ist das?", k, sample(["Dreieck", "Quadrat", "Fünfeck", "Sechseck", "Achteck", "Rechteck"].filter(x => x !== k), 3), { vis: shapeSvg(k), ot: "word" }) : C("Wie viele Ecken hat diese Form?", CORNERS[k], [3, 4, 5, 6, 8].filter(x => x !== CORNERS[k]), { vis: shapeSvg(k), ot: "big" }); }));
U("fo_wq", "form", 3, "🎲", "Würfel, Quader und Spiegelachsen", () => qTasks(FORM_Q3));
U("fo_umfang", "form", 3, "📏", "Umfang von Rechtecken", T10(() => { const a = R(2, 12), b = Math.random() < 0.3 ? a : R(2, 12); return N(`Wie lang ist der Umfang (in cm)?`, 2 * (a + b), { vis: V.rect(a, b), hint: `Alle vier Seiten zusammenzählen: ${a} + ${b} + ${a} + ${b}`, say: `Das Rechteck ist ${a} Zentimeter lang und ${b} Zentimeter breit. Wie lang ist der Umfang?` }); }));
U("fo_kaest", "form", 3, "🟩", "Flächen mit Kästchen", T10(() => { const n = R(4, 13); return N("Wie viele Kästchen ist die Fläche groß?", n, { vis: gridSvg(polyomino(n), 7, 5), say: "Zähle die bunten Kästchen. Wie groß ist die Fläche?" }); }));
U("fo_winkel", "form", 4, "📐", "Winkelarten", T10(() => { const a = pick([20, 30, 45, 60, 75, 90, 90, 110, 120, 135, 150, 165, 180]), t = ANGLE_T(a); return C("Was für ein Winkel ist das?", t, ["spitzer Winkel", "rechter Winkel", "stumpfer Winkel", "gestreckter Winkel"].filter(x => x !== t), { vis: angleSvg(a), ot: "word", hint: "spitz: kleiner als 90°, recht: genau 90°, stumpf: zwischen 90° und 180°, gestreckt: 180°" }); }));
U("fo_mass", "form", 4, "🗺️", "Maßstab", T10(() => { const [s, v, u] = pick([[100, 1, "m"], [1000, 10, "m"], [10, 10, "cm"], [50, 50, "cm"]]), cm = R(2, 9); return N(`Maßstab 1 : ${fmtN(s)}. Auf dem Plan sind es ${cm} cm. Wie viele ${u === "m" ? "Meter" : "Zentimeter"} sind es in echt?`, cm * v, { hint: `1 cm auf dem Plan = ${v} ${u} in echt.`, say: `Maßstab 1 zu ${s}. Auf dem Plan sind es ${cm} Zentimeter. Wie viele ${u === "m" ? "Meter" : "Zentimeter"} sind es in echt?` }); }));
U("fo_flaeche", "form", 4, "⬛", "Fläche von Rechtecken", T10(() => { const a = R(2, 12), b = R(2, 10); return N("Wie groß ist die Fläche (in cm²)?", a * b, { vis: V.rect(a, b), hint: `Länge mal Breite: ${a} · ${b}`, say: `Das Rechteck ist ${a} Zentimeter lang und ${b} Zentimeter breit. Wie groß ist die Fläche in Quadratzentimetern?` }); }));
U("fo_grad", "form", 5, "🎯", "Winkel schätzen", T10(() => { const a = pick([30, 45, 60, 90, 120, 135, 150]), o = sample([30, 45, 60, 90, 120, 135, 150, 180].filter(x => Math.abs(x - a) >= 30), 3); return C("Wie groß ist der Winkel ungefähr?", a + "°", o.map(x => x + "°"), { vis: angleSvg(a), ot: "big", say: "Wie groß ist der Winkel ungefähr? Ein rechter Winkel hat 90 Grad.", hint: "Ein rechter Winkel hat 90°, ein halber rechter 45°." }); }));
U("fo_koord", "form", 5, "📍", "Koordinaten", T10(() => { const x = R(0, 6), y = R(0, 6), f = (a, b) => `(${a}|${b})`, o = new Set(); if (x !== y) o.add(f(y, x)); while (o.size < 3) { const c = f(Math.max(0, Math.min(6, x + R(-1, 1))), Math.max(0, Math.min(6, y + R(-1, 1)))); if (c !== f(x, y)) o.add(c); } return C("Welche Koordinaten hat der Punkt?", f(x, y), [...o], { vis: coordSvg(x, y), ot: "big", say: "Welche Koordinaten hat der rote Punkt? Erst nach rechts, dann nach oben.", hint: "Erst die x-Achse (nach rechts), dann die y-Achse (nach oben)." }); }));
U("fo_vol", "form", 5, "🧊", "Volumen von Quadern", T10(() => { const l = R(2, 9), b = R(2, 6), h = R(2, 6); return N(`Ein Quader ist ${l} cm lang, ${b} cm breit und ${h} cm hoch. Wie groß ist das Volumen (in cm³)?`, l * b * h, { vis: solidSvg("Quader"), hint: `Volumen = Länge · Breite · Höhe = ${l} · ${b} · ${h}`, say: `Ein Quader ist ${l} Zentimeter lang, ${b} Zentimeter breit und ${h} Zentimeter hoch. Wie groß ist das Volumen in Kubikzentimetern?` }); }));
U("fo_kreis", "form", 6, "⭕", "Kreis: Radius, Durchmesser, Umfang", T10(() => { const r = R(2, 12), k = R(0, 3); if (k === 0) return N(`Der Radius ist ${r} cm. Wie lang ist der Durchmesser (in cm)?`, 2 * r, { hint: "Durchmesser = 2 · Radius" }); if (k === 1) return N(`Der Durchmesser ist ${2 * r} cm. Wie lang ist der Radius (in cm)?`, r, { hint: "Radius = Durchmesser : 2" }); if (k === 2) { const d = pick([1, 2, 5, 10, 20, 100]), u = Math.round(d * 3.14 * 100) / 100; return C(`Der Durchmesser ist ${d} cm. Wie lang ist der Umfang ungefähr?`, fmtN(u) + " cm", [fmtN(d * 2) + " cm", fmtN(d * 4) + " cm", fmtN(Math.round(d * 1.57 * 100) / 100) + " cm"], { ot: "word", hint: "Umfang = π · Durchmesser ≈ 3,14 · d" }); } return qTasks(FORM_Q6, 1)[0]; }));
U("fo_dreieck", "form", 6, "🔺", "Dreiecke und Winkelsumme", T10(() => { if (Math.random() < 0.5) return qTasks(FORM_Q6, 1)[0]; const a = R(20, 100), b = R(20, 150 - a); return N(`Ein Dreieck hat die Winkel ${a}° und ${b}°. Wie groß ist der dritte Winkel (in Grad)?`, 180 - a - b, { hint: "Im Dreieck sind alle Winkel zusammen 180°.", say: `Ein Dreieck hat die Winkel ${a} Grad und ${b} Grad. Wie groß ist der dritte Winkel?` }); }));
U("fo_wuerfel", "form", 6, "🎲", "Würfel: Volumen und Oberfläche", T10(() => { const a = R(2, 10); return Math.random() < 0.5 ? N(`Ein Würfel hat die Kantenlänge ${a} cm. Wie groß ist das Volumen (in cm³)?`, a ** 3, { vis: solidSvg("Würfel"), hint: `V = a · a · a = ${a} · ${a} · ${a}`, say: `Ein Würfel hat die Kantenlänge ${a} Zentimeter. Wie groß ist das Volumen in Kubikzentimetern?` }) : N(`Ein Würfel hat die Kantenlänge ${a} cm. Wie groß ist die Oberfläche (in cm²)?`, 6 * a * a, { vis: solidSvg("Würfel"), hint: `6 Quadrate: 6 · ${a} · ${a}`, say: `Ein Würfel hat die Kantenlänge ${a} Zentimeter. Wie groß ist die Oberfläche in Quadratzentimetern?` }); }));

/* ======================= RECHNEN: GELD UND ZEIT ======================= */
const MONEY = { 1: ["c1", "1 ct"], 2: ["c1", "2 ct"], 5: ["c1", "5 ct"], 10: ["c2", "10 ct"], 20: ["c2", "20 ct"], 50: ["c2", "50 ct"], 100: ["c3", "1 €"], 200: ["c3", "2 €"], 500: ["b5", "5 €"], 1000: ["b10", "10 €"], 2000: ["b20", "20 €"], 5000: ["b50", "50 €"] };
const moneyHtml = vals => `<div class="v-money">${vals.sort((a, b) => b - a).map(v => { const [c, t] = MONEY[v]; return `<span class="${c[0] === "b" ? "bill" : "coin"} ${c}">${t}</span>`; }).join("")}</div>`;
const euro = ct => (ct % 100 ? fmtN(ct / 100).replace(/,(\d)$/, ",$10") : String(ct / 100)) + " €";

function moneySum(choices, max, cnt) { const v = []; let s = 0; for (let k = 0; k < cnt; k++) { const c = pick(choices.filter(x => s + x <= max)); if (!c) break; v.push(c); s += c; } return [v, s]; }
U("rg_geld1", "rech", 1, "💶", "Geld zählen (Euro)", T10(() => { const [v, s] = moneySum([100, 200, 500, 1000], 2000, R(2, 4)); return N("Wie viel Euro sind das?", s / 100, { vis: moneyHtml(v), say: "Zähle das Geld. Wie viel Euro sind das?" }); }));
U("rg_geld2", "rech", 2, "🪙", "Euro und Cent", T10(() => { const k = R(0, 2); if (k === 0) { const [v, s] = moneySum([1, 2, 5, 10, 20, 50], 100, R(2, 5)); return N("Wie viel Cent sind das?", s, { vis: moneyHtml(v), say: "Zähle die Münzen. Wie viel Cent sind das?" }); } if (k === 1) { const e = R(1, 9); return N(`Wie viel Cent sind ${e} €?`, e * 100, { hint: "1 € = 100 ct", say: `Wie viel Cent sind ${e} Euro?` }); } const [v, s] = moneySum([10, 20, 50, 100, 200, 500], 1500, R(3, 5)); return C("Wie viel Geld ist das?", euro(s), nearNums(s, () => s + pick([-100, -50, -20, -10, 10, 20, 50, 100]), 10).map(euro), { vis: moneyHtml(v), ot: "word", say: "Zähle das Geld. Wie viel ist das?" }); }));
const hm = m => `${Math.floor(m / 60) % 24}:${pad2(m % 60)} Uhr`, hmSay = m => `${Math.floor(m / 60) % 24} Uhr${m % 60 ? " " + (m % 60) : ""}`;
U("rg_zeit3", "rech", 3, "⏱️", "Zeitspannen (Minuten)", T10(() => { const k = R(0, 3); if (k === 0) return C("Wie viele Minuten hat eine Stunde?", 60, [100, 30, 24], { ot: "big" }); const s = R(7 * 12, 17 * 12) * 5, d = R(2, 18) * 5; return k === 1 ? N(`Von ${hm(s)} bis ${hm(s + d)}. Wie viele Minuten sind das?`, d, { say: `Von ${hmSay(s)} bis ${hmSay(s + d)}. Wie viele Minuten sind das?`, hint: "Zähle erst bis zur vollen Stunde, dann weiter." }) : C(`Es ist ${hm(s)}. Wie spät ist es in ${d} Minuten?`, hm(s + d), nearNums(s + d, () => s + d + pick([-10, -5, 5, 10, 60, -60])).map(hm), { ot: "word", say: `Es ist ${hmSay(s)}. Wie spät ist es in ${d} Minuten?` }); }));
U("rg_zeit4", "rech", 4, "🎬", "Zeit: Stunden und Minuten", T10(() => { const k = R(0, 3); if (k === 0) { const h = R(1, 4), m = R(1, 11) * 5; return N(`${h} h ${m} min = ? min`, h * 60 + m, { hint: "1 h = 60 min", say: `${h} Stunden und ${m} Minuten sind wie viele Minuten?` }); } if (k === 1) { const t = R(7, 30) * 10; return C(`${t} min sind …`, `${Math.floor(t / 60)} h ${t % 60} min`, nearNums(t, () => t + pick([-60, -30, -10, 10, 30, 60]), 60).map(x => `${Math.floor(x / 60)} h ${x % 60} min`), { ot: "word", say: `${t} Minuten sind wie viele Stunden und Minuten?` }); } if (k === 2) { const s = R(14 * 12, 19 * 12) * 5, d = R(13, 30) * 5; return C(`Ein Film beginnt um ${hm(s)} und dauert ${Math.floor(d / 60)} h ${d % 60} min. Wann ist er zu Ende?`, hm(s + d), nearNums(s + d, () => s + d + pick([-15, -10, 10, 15, 60, -60])).map(hm), { ot: "word", say: `Ein Film beginnt um ${hmSay(s)} und dauert ${Math.floor(d / 60)} ${d >= 120 ? "Stunden" : "Stunde"}${d % 60 ? ` und ${d % 60} Minuten` : ""}. Wann ist er zu Ende?` }); } return qTasks(`Wie viele Sekunden hat eine Minute?|60|100;24;30
Wie viele Stunden hat ein Tag?|24|12;60;100
Wie viele Tage hat ein Jahr (kein Schaltjahr)?|365|360;300;400
Wie viele Tage hat ein Schaltjahr?|366|365;360;400
Wie viele Wochen hat ein Jahr ungefähr?|52|12;100;30
Wie viele Minuten sind eine Viertelstunde?|15|25;10;45`, 1)[0]; }));
UNITS.forEach(u => { UNIT[u.id] = u; });
/* Lesen 1.21 (Zusatz): Sätze ordnen, Wort passt nicht, Redewendungen */
const ORD_S = [...STORIES[2], ...STORIES[3]].flatMap(s => s.t.split(/(?<=[.!?])\s+/)).filter(x => { const n = x.split(" ").length; return n >= 4 && n <= 8 && !/[„“:]/.test(x); });
U("le_ordnen", "lesen", 3, "🧩", "Wörter zu einem Satz ordnen", T10(() => {
  const s = pick(ORD_S), w = s.replace(/[.!?]$/, "").split(" "), end = s.slice(-1);
  const wrong = new Set(); // 2. Wort nie an seinem Platz: sonst könnte ein anderer richtiger Satz dabei sein („Geburtstag hat Lea heute“)
  for (let k = 0; wrong.size < 3 && k < 80; k++) { const p = shuffle(w).join(" "); if (p !== w.join(" ") && p.split(" ")[1] !== w[1]) wrong.add(p + end); }
  return C("Welcher Satz ist richtig geordnet?", s, [...wrong], { vis: `<div class="v-chips">${shuffle(w).map(x => `<span>${x}</span>`).join("")}</div>`, ot: "word", say: "Bring die Wörter in die richtige Reihenfolge. Welcher Satz ist richtig?", key: "OR:" + s });
}));
U("le_odd", "lesen", 4, "🕵️", "Welches Wort passt nicht?", () => sample(qLines(ODD), 10).map(x => C("Welches Wort passt nicht dazu?", x.a, x.w, { vis: V.text(x.q), ot: "word", hint: x.h })));
U("le_sprich", "lesen", 5, "💡", "Redewendungen verstehen", () => sample(qLines(SPRICH), 10).map(x => C("Was bedeutet das?", x.a, x.w, { vis: V.text(`„${x.q}“`), ot: "word", say: `Was bedeutet: ${x.q}` })));
U("le_sprich6", "lesen", 6, "🎭", "Noch mehr Redewendungen", () => sample(qLines(SPRICH), 10).map(x => C("Was bedeutet das?", x.a, x.w, { vis: V.text(`„${x.q}“`), ot: "word", say: `Was bedeutet: ${x.q}` })));
UNITS.forEach(u => { UNIT[u.id] = u; });
