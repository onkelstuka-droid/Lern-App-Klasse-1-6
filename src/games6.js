/* ======================= 🐰 HASEN-ABENTEUER (1.29) =======================
   Wunsch: Gemeinschaftsspiel mit Hasen als Brettspiel – Jäger, Hasenbau als Abkürzung, Hasenarzt, Karotten sammeln.
   1.29.1: 🦊 Fuchs schleicht sich vor die Hasen (orange Felder): richtig = ausgetrickst + seine Beute, falsch = klaut 2 Karotten.
   Läuft im Spielplan des Würfel-Abenteuers (games4.js, BD_MODE = "bunny", G.set.bunny). Hier: Hasen (selbst gezeichnet),
   Spielplan, Jäger, Hasenarzt.
   - 🥕 Karotten liegen auf Feldern (Karottenbeet = 3). Wer darauf landet, sammelt sie – dann sind sie weg (für alle).
   - 🕳️ Hasenbau: Eingang → durch den Tunnel nach vorne (Abkürzung).
   - 🍀 Glücksklee: nochmal würfeln.
   - 🧑‍🌾 Jäger läuft auf dem Plan (nach jeder Runde 2–4 Felder weiter, am Ende wieder von vorn). Wer auf seinem Feld
     oder direkt daneben landet → Aufgabe: richtig = hinter dem Busch versteckt, falsch = 3 Felder zurück geflitzt,
     Dorn in der Pfote → 🏥 Hasenarzt (4 Sachen antippen) → gesund + 1 Karotte. Kein Gewehr (Kinder-Spiel): Jäger mit Fernglas.
   - Gewinner: wer zuerst im Ziel (Hasenfamilie) ist; Karotten zählen bei Gleichstand, „Meiste Karotten“ im Ergebnis. */
const BUNNIES = [
  { id: "b-schnuffel", n: "Schnuffel", d: "Grauer Hase", b: "#a9a7ad", be: "#e6e4ea", e: "#3a2a20" },
  { id: "b-schnee", n: "Schneeweiß", d: "Weißer Hase", b: "#fbfbfb", e: "#e0457b", line: 1 },
  { id: "b-hoppel", n: "Hoppel", d: "Feldhase", b: "#a7774a", be: "#e8d2b4", e: "#3a2a20", tip: "#3a2a20", long: 1 },
  { id: "b-muemmel", n: "Mümmel", d: "Widder mit Hängeohren", b: "#dcb88e", be: "#f6e6d0", e: "#3a2a20", lop: 1 },
  { id: "b-flecki", n: "Flecki", d: "Scheckenhase", b: "#fbf8f3", sp: [[40, 34, 9, 6, "#7a5232"], [53, 44, 5, 4, "#7a5232"], [71, 22, 6, 7, "#7a5232"]], e: "#3a2a20", line: 1 },
  { id: "b-schoko", n: "Schoko", d: "Schwarzer Hase", b: "#3b2e2a", be: "#5a4840", e: "#d9a441", in: "#a87080" },
  { id: "b-karamell", n: "Karamell", d: "Roter Hase", b: "#dd9150", be: "#f8dcc0", e: "#3a2a20" },
  { id: "b-zwerg", n: "Krümel", d: "Zwerghase", b: "#c9b9a6", be: "#efe6da", e: "#3a2a20", small: 1 },
  { id: "b-loewe", n: "Leo", d: "Löwenkopf", b: "#e8c79a", be: "#fff1dc", e: "#3a2a20", mane: 1 },
  { id: "b-ostern", n: "Osterhase", d: "Mit Eierkorb", b: "#c49a6c", be: "#f1dfc6", e: "#3a2a20", basket: 1 },
  { id: "b-glitzer", n: "Glitzer", d: "Feenhase", b: "#f7c6dc", be: "#fff0f6", e: "#8e5cf0", wings: 1 },
  { id: "b-wolle", n: "Wolle", d: "Angorahase", b: "#ecebe6", be: "#fff", e: "#3a2a20", fluffy: 1, line: 1 },
];
const BUNNY = Object.fromEntries(BUNNIES.map(b => [b.id, b]));
function bunnySvg(h) {
  const ol = h.line ? ` stroke="#bdb6aa" stroke-width="1"` : "", inner = h.in || "#f6a5b8";
  const spots = (h.sp || []).map(([cx, cy, rx, ry, f]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}"/>`).join("");
  const ears = h.lop
    ? `<ellipse cx="63" cy="30" rx="4.5" ry="13" transform="rotate(18 63 30)" fill="${h.b}"${ol}/><ellipse cx="63.5" cy="31" rx="2.3" ry="10" transform="rotate(18 63.5 31)" fill="${inner}" opacity=".7"/>`
    : `<g class="ear"><ellipse cx="64" cy="${h.long ? 1 : 4}" rx="4.5" ry="${h.long ? 15 : 13}" transform="rotate(-18 64 14)" fill="${h.b}"${ol}/><ellipse cx="73" cy="${h.long ? 0 : 3}" rx="4.6" ry="${h.long ? 15 : 13}" transform="rotate(8 73 14)" fill="${h.b}"${ol}/><ellipse cx="73.2" cy="${h.long ? 1 : 4}" rx="2.3" ry="${h.long ? 11 : 9.5}" transform="rotate(8 73 14)" fill="${inner}"/>${h.tip ? `<ellipse cx="74.6" cy="-12" rx="3.4" ry="3" fill="${h.tip}"/>` : ""}</g>`;
  const g = `
    ${h.wings ? `<path d="M44 24 C34 4 50 -8 60 2 C54 6 56 12 50 14 C56 16 52 22 46 26 Z" fill="#fff" stroke="#c9a7f5" stroke-width="1.4" opacity=".95"/>` : ""}
    <circle cx="22" cy="36" r="${h.fluffy ? 8 : 6.5}" fill="${h.be || "#fff"}"${ol}/>
    <ellipse cx="44" cy="38" rx="${h.fluffy ? 24 : 22}" ry="${h.fluffy ? 17 : 15}" fill="${h.b}"${ol}/>
    ${h.be ? `<ellipse cx="50" cy="45" rx="13" ry="6" fill="${h.be}"/>` : ""}${spots}
    ${h.fluffy ? `<path d="M26 30 q4 -4 8 0 q4 -4 8 0 q4 -4 8 0 q4 -4 8 0" stroke="#d9d7cf" stroke-width="1.4" fill="none"/>` : ""}
    <ellipse cx="36" cy="54" rx="13" ry="4.6" fill="${h.b}"${ol}/><ellipse cx="44" cy="55" rx="4" ry="3" fill="${h.be || h.b}" opacity=".9"/>
    <rect x="58" y="44" width="6" height="12" rx="3" fill="${h.b}"${ol}/><ellipse cx="62" cy="56" rx="4.6" ry="2.6" fill="${h.be || h.b}"${ol}/>
    ${h.lop ? "" : ears}
    ${h.mane ? `<circle cx="69" cy="27" r="15" fill="${h.be}"/>` : ""}
    <circle cx="71" cy="26" r="${h.small ? 12.5 : 11.5}" fill="${h.b}"${ol}/>
    ${h.sp ? `<ellipse cx="71" cy="21" rx="5" ry="5.5" fill="#7a5232"/>` : ""}${h.lop ? ears : ""}
    <ellipse cx="76" cy="23.5" rx="2.4" ry="2.8" fill="${h.e}"/><circle cx="76.8" cy="22.5" r=".8" fill="#fff"/>
    <ellipse cx="81.5" cy="28.5" rx="2.6" ry="3.2" fill="${h.be || "#fff"}"/>
    <path d="M81.4 27 l2.4 -.3 l-1 1.7 z" fill="#f08aa0"/>
    <path d="M82.6 29.2 q-.4 2 -2.6 1.8 M82.6 29.2 q.7 1.8 2.6 1.3" stroke="#6b4a4a" stroke-width=".7" fill="none" stroke-linecap="round"/>
    <g stroke="${h.b === "#3b2e2a" ? "#ccc" : "#777"}" stroke-width=".5" stroke-linecap="round"><path d="M83 29 L94 26"/><path d="M83 30.5 L94 31"/></g>
    <path d="M60 33 q3 2 6 0 l2 3 l-4 1 l-4 -1 z" fill="var(--c,#e74c3c)"/><path d="M66 33 l-3 -3 v6 z M66 33 l3 -3 v6 z" fill="var(--c,#e74c3c)" stroke="#fff" stroke-width=".5"/>
    ${h.basket ? `<g transform="translate(52 40)"><path d="M0 6 h16 l-2 10 h-12 z" fill="#c8893a" stroke="#8a5a20" stroke-width=".8"/><path d="M1 6 q7 -10 14 0" stroke="#8a5a20" stroke-width="1.4" fill="none"/><ellipse cx="4.5" cy="5.5" rx="2.6" ry="3.2" fill="#ff7eb6"/><ellipse cx="8.5" cy="4.6" rx="2.6" ry="3.2" fill="#6ac1ff"/><ellipse cx="12" cy="5.6" rx="2.6" ry="3.2" fill="#ffd84a"/><path d="M2 11 h12" stroke="#8a5a20" stroke-width=".7"/></g>` : ""}
    ${h.wings ? `<g fill="#ffd84a"><circle cx="30" cy="12" r="1.4"/><circle cx="88" cy="10" r="1.2"/><circle cx="18" cy="22" r="1"/></g>` : ""}`;
  return `<svg class="bs" viewBox="0 -14 100 74" aria-hidden="true">${h.small ? `<g transform="translate(50 58) scale(.8) translate(-50 -58)">${g}</g>` : g}</svg>`;
}
/* Jäger (Fernglas, Hut mit Feder) */
const BN_HUNTER = `<svg viewBox="0 0 40 52" aria-hidden="true"><ellipse cx="20" cy="50" rx="12" ry="2" fill="#000" opacity=".2"/>
  <rect x="12" y="36" width="6" height="13" rx="2" fill="#4a3a28"/><rect x="22" y="36" width="6" height="13" rx="2" fill="#4a3a28"/>
  <path d="M9 22 q11 -6 22 0 v16 h-22 z" fill="#3f7a3a"/><path d="M20 20 v18" stroke="#2c5a28" stroke-width="1"/>
  <circle cx="20" cy="14" r="7.5" fill="#f2c49b"/><path d="M13 16 q7 8 14 0 q-1 6 -7 6 q-6 0 -7 -6 z" fill="#8a5a3a"/>
  <rect x="13.5" y="11" width="5" height="4" rx="1.5" fill="#333"/><rect x="21.5" y="11" width="5" height="4" rx="1.5" fill="#333"/><path d="M18.5 13 h3" stroke="#333" stroke-width="1.2"/>
  <path d="M10 26 q-2 -10 4 -13 M30 26 q2 -10 -4 -13" stroke="#3f7a3a" stroke-width="3.4" stroke-linecap="round" fill="none"/>
  <ellipse cx="20" cy="7.5" rx="11" ry="2.4" fill="#2f5a2a"/><path d="M13 7.5 q7 -9 14 0 z" fill="#3f7a3a"/><path d="M25 5 q5 -6 8 -6 q-3 3 -6 7" fill="#d94f3a"/></svg>`;
/* Fuchs (1.29.1, Wunsch: „noch einen Fuchs dazu“): sitzt, buschiger Schwanz mit weißer Spitze */
const BN_FOX = `<svg viewBox="0 0 44 48" aria-hidden="true"><ellipse cx="22" cy="46" rx="14" ry="2" fill="#000" opacity=".2"/>
  <path d="M10 44 C-2 42 0 24 10 24 C8 32 12 38 20 42 Z" fill="#e8742a"/><path d="M10 44 C4 44 1 38 3 33 C5 38 8 41 13 42 Z" fill="#fff"/>
  <ellipse cx="21" cy="34" rx="10" ry="11" fill="#e8742a"/><path d="M17 26 q5 -2 9 0 l-1 16 h-7 z" fill="#fff"/>
  <rect x="15" y="40" width="5" height="6" rx="2" fill="#3a2a20"/><rect x="23" y="40" width="5" height="6" rx="2" fill="#3a2a20"/>
  <polygon points="13,9 15,-1 21,8" fill="#e8742a"/><polygon points="15,7 16,2 19,7" fill="#3a2a20"/><polygon points="24,8 30,-1 31,10" fill="#e8742a"/><polygon points="26,7 29.5,2 30,8" fill="#3a2a20"/>
  <path d="M12 10 Q22 4 31 11 Q36 15 41 17 Q38 21 30 22 Q24 25 18 22 Q11 19 12 10 Z" fill="#e8742a"/>
  <path d="M30 22 Q36 21 41 17 Q38 23 31 24 Q26 25 22 23 Z" fill="#fff"/><circle cx="41" cy="17" r="1.8" fill="#222"/>
  <path d="M21 13 q3 -2 6 0" stroke="#222" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M14 13 q2.5 -1.6 5 0" stroke="#222" stroke-width="1.4" fill="none" stroke-linecap="round"/>
  <path d="M33 20 q2 1.5 4 1" stroke="#222" stroke-width=".7" fill="none"/></svg>`;
/* Spielplan: Tunnel (vorwärts), Karotten, Glücksklee, Startplatz des Jägers */
function bnMakeBoard(N) {
  const rowOf = f => Math.floor(f / BD_COLS), used = new Set([0, 1, N - 1, N - 2]), links = {}, kind = {}, car = {};
  for (let t = 0, made = 0, want = Math.round(N / 12); t < 400 && made < want; t++) {
    const a = R(2, N - 10), b = Math.min(N - 3, a + R(5, 12));
    if (used.has(a) || used.has(b) || rowOf(b) === rowOf(a)) continue;
    used.add(a); used.add(b); links[a] = b; kind[a] = "bau"; kind[b] = "bau2"; made++;
  }
  const free = shuffle([...Array(N).keys()].filter(f => f > 1 && !used.has(f)));
  const nk = Math.max(2, Math.round(N / 15)), nb = Math.max(2, Math.round(N / 15));
  free.slice(0, nk).forEach(f => (kind[f] = "klee"));
  free.slice(nk, nk + nb).forEach(f => (car[f] = 3));
  free.slice(nk + nb).filter(() => Math.random() < 0.5).forEach(f => (car[f] = 1));
  return { N, rows: N / BD_COLS, links, kind, car, eaten: {} };
}
const bnZone = (f, at) => at >= 0 && f > 0 && f < BD.b.N - 1 && Math.abs(f - at) <= 1;
const bnNear = f => bnZone(f, BD.hunter);
const bnFoxNear = f => bnZone(f, BD.fox);
function bnPlaceHunter() { // Jäger + Fuchs setzen, Felder markieren (rot = Jäger, orange = Fuchs)
  const put = (id, f) => { const t = $(id); if (!t || f < 0) return; const { c, r } = bdXY(f); t.style.left = ((c + 0.5) / BD_COLS) * 100 + "%"; t.style.top = ((BD.b.rows - 1 - r + 0.5) / BD.b.rows) * 100 + "%"; };
  put("#bdHunt", BD.hunter); put("#bdFox", BD.fox);
  const bag = $("#bnBag"); if (bag) { bag.textContent = BD.foxBag ? "🥕" + BD.foxBag : ""; bag.hidden = !BD.foxBag; }
  document.querySelectorAll(".bd-cell[data-f]").forEach(e => { const f = Number(e.dataset.f), h = bnZone(f, BD.hunter); e.classList.toggle("hz", h); e.classList.toggle("fz", !h && bnZone(f, BD.fox)); });
}
const bnWalkFx = id => { const t = $(id); if (t) { t.classList.remove("walk"); void t.offsetWidth; t.classList.add("walk"); } };
function bnFoxSneak() { // Fuchs schleicht sich vor einen Hasen (nicht zum Jäger, nicht in Start/Ziel)
  const N = BD.b.N, cand = BD.pl.filter(p => p.pos < N - 4);
  for (let k = 0; k < 30; k++) {
    const p = cand.length ? pick(cand) : null, f = p ? p.pos + R(2, 5) : R(4, N - 4);
    if (f > 1 && f < N - 2 && f !== BD.fox && (BD.hunter < 0 || Math.abs(f - BD.hunter) > 2) && BD.b.kind[f] !== "bau") { BD.fox = f; break; }
  }
  bnWalkFx("#bdFox");
}
function bnHunterMove() { // nach jeder vollen Runde
  const N = BD.b.N, msgs = [];
  if (BD.hunter >= 0) {
    let to = BD.hunter + R(2, 4);
    if (to >= N - 3) { to = R(3, 7); msgs.push("🧑‍🌾 Der Jäger ist zurück an den Anfang vom Wald gegangen."); }
    else msgs.push("🧑‍🌾 Der Jäger ist weitergegangen – Vorsicht bei den roten Feldern!");
    BD.hunter = to; bnWalkFx("#bdHunt");
  }
  if (BD.fox >= 0 && Math.random() < 0.6) { bnFoxSneak(); msgs.push(`🦊 Der Fuchs hat sich angeschlichen – Vorsicht bei den orangen Feldern!${BD.foxBag ? ` Er hat ${BD.foxBag} geklaute Karotten dabei.` : ""}`); }
  BD.hmsg = msgs.join("<br>");
  bnPlaceHunter();
}
/* Landen: Karotten → Hasenbau → Jäger → Glücksklee */
function bnLand(p, afterJump, msg, next) {
  const b = BD.b, k = b.kind[p.pos], c = b.car[p.pos];
  if (c && !b.eaten[p.pos]) {
    b.eaten[p.pos] = 1; p.car += c;
    const e = $("#bnC" + p.pos); if (e) e.classList.add("got");
    msg(c > 1 ? `🥕🥕🥕 Ein ganzes Karottenbeet! <b>+3 Karotten</b>` : `🥕 Mampf! <b>+1 Karotte</b>`);
    tone([660, 880], "sine", 0.07, 0.1, 0.06); say(c > 1 ? "Ein Karottenbeet! Drei Karotten!" : "Eine Karotte!"); bdScores();
  }
  if (!afterJump && k === "bau") {
    msg("🕳️ Ein Hasenbau! Schnell durch den Tunnel – Abkürzung!");
    tone([300, 250, 200, 400, 600], "triangle", 0.09, 0.12, 0.06); setTimeout(() => say("Ein Hasenbau! Abkürzung durch den Tunnel!"), 700);
    return bdJump(b.links[p.pos]);
  }
  if (bnNear(p.pos)) {
    msg("🧑‍🌾 Oh nein, der Jäger ist ganz nah!", "no");
    tone([300, 300, 300], "square", 0.12, 0.08, 0.05); say("Achtung, der Jäger!");
    return setTimeout(() => bdAsk("hunt"), 900);
  }
  if (bnFoxNear(p.pos)) {
    msg("🦊 Da ist der schlaue Fuchs!", "no");
    tone([520, 660, 520], "triangle", 0.1, 0.08, 0.05); say("Achtung, der Fuchs!");
    return setTimeout(() => bdAsk("fox"), 900);
  }
  if (!afterJump && k === "klee") {
    document.querySelectorAll("#bdPanel .bd-rollbtn").forEach(e => e.remove());
    msg("🍀 Glücksklee! <b>Du darfst nochmal würfeln!</b>"); say("Glücksklee! Du darfst nochmal würfeln!");
    $("#bdPanel").insertAdjacentHTML("beforeend", `<button class="btn orange wide bd-rollbtn" data-gk="roll"><span class="bd-die" id="bdDie">${bdDie(6)}</span> Nochmal würfeln!</button>`);
    const x = $("#bdPanel .bd-rollbtn"); if (x) x.scrollIntoView({ behavior: "smooth", block: "nearest" });
    return;
  }
  next();
}
function bnHuntAnswer(ok, i, sol, lv, add) {
  const p = BD.pl[BD.turn];
  if (ok) { sfx(true); say("Puh! Gut versteckt!"); add(`<div class="hr-msg ok">🌳 Schnell hinter den Busch! Der Jäger hat dich nicht gesehen.${lv}</div><button class="btn green wide" data-gk="next">Weiter ➡️</button>`); return; }
  p.pos = Math.max(0, p.pos - 3); p.doc = (p.doc || 0) + 1;
  const t = $("#bdTok" + BD.turn); if (t) t.classList.add("jump");
  bdPlace(); bdScores(); setTimeout(() => { if (t) t.classList.remove("jump"); bdFollow(BD.turn); }, 900);
  tone([700, 600, 500, 400], "triangle", 0.06, 0.1, 0.06); say("Der Jäger hat dich gesehen! Schnell weg! Autsch, ein Dorn in der Pfote!");
  add(`<div class="hr-msg no">${i < 0 ? "⏰ Zeit um!" : "Schade!"} Der Jäger hat dich gesehen – du flitzt 3 Felder zurück!<br>🌵 Autsch, ein Dorn in der Pfote! ${sol}${lv}</div><button class="btn orange wide" data-gk="doc">🏥 Zum Hasenarzt!</button>`);
}
function bnFoxAnswer(ok, i, sol, lv, add) {
  const p = BD.pl[BD.turn], next = `<button class="btn green wide" data-gk="next">Weiter ➡️</button>`;
  if (ok) {
    const got = BD.foxBag; p.car += got; BD.foxBag = 0; p.fox = (p.fox || 0) + 1;
    sfx(true); if (got) confetti(14);
    say(got ? `Ausgetrickst! Der Fuchs lässt ${got} Karotten fallen!` : "Ausgetrickst! Der Fuchs rennt weg!");
    add(`<div class="hr-msg ok">🦊💨 Du hast den Fuchs ausgetrickst – er rennt weg!${got ? `<br>Er lässt seine geklauten Karotten fallen: <b>+${got} 🥕</b>` : ""}${lv}</div>${next}`);
  } else {
    const st = Math.min(2, p.car); p.car -= st; BD.foxBag += st;
    tone([660, 520, 400], "triangle", 0.08, 0.1, 0.06);
    say(st ? `Oh nein, der Fuchs hat dir ${st === 1 ? "eine Karotte" : "zwei Karotten"} geklaut!` : "Glück gehabt, du hast keine Karotten. Der Fuchs zieht ab.");
    add(`<div class="hr-msg no">${i < 0 ? "⏰ Zeit um!" : "Schade!"} ${st ? `🦊 Der Fuchs hat dir <b>${st} ${st === 1 ? "Karotte" : "Karotten"}</b> geklaut!<br>Wer ihn austrickst, bekommt sie wieder.` : "🦊 Glück gehabt – du hast keine Karotten. Der Fuchs zieht ab."} ${sol}${lv}</div>${next}`);
  }
  bdScores(); bnFoxSneak(); bnPlaceHunter(); // Fuchs läuft weg / mit der Beute davon
}
/* Hasenarzt: 4 Sachen antippen */
const BN_DOC = [
  ["🔍", "Pfote ansehen", "Da ist ein Dorn!"],
  ["🤏", "Dorn raus", "Zack – der Dorn ist raus!"],
  ["🧴", "Salbe", "Die Salbe kühlt schön."],
  ["🩹", "Pflaster", "Ein buntes Pflaster drauf!"],
];
function bnDoc() {
  const p = BD.pl[BD.turn];
  BD.doc = { done: [false, false, false, false] }; BD.busy = true;
  document.querySelectorAll('#bdPanel [data-gk="doc"]').forEach(e => e.remove());
  $("#bdPanel").innerHTML = `<div class="kt-vet" style="--c:${p.c}"><div class="cr-pith">🏥 Beim Hasenarzt</div>
    <div class="kt-room bn-room"><span class="kt-doc">🧑‍⚕️</span><div class="kt-pat sick">${racerHtml(p.fig, p.num)}<span class="kt-bub" id="ktBub">Aua, meine Pfote …</span></div></div>
    <div class="muted" style="margin:6px 0 8px">Tippe der Reihe nach alles an, damit ${esc(racerName(p.fig) || "der Hase")} wieder hoppeln kann!</div>
    <div class="kt-tools">${BN_DOC.map(([e, n], k) => `<button class="kt-tool" data-gk="doc:${k}"${k ? " disabled" : ""}><span>${e}</span><small>${n}</small></button>`).join("")}</div></div>`;
  $("#bdPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  say(`Beim Hasenarzt. Tippe der Reihe nach alles an, damit ${racerName(p.fig) || "der Hase"} wieder hoppeln kann!`);
}
function bnDocTap(k) {
  const d = BD.doc;
  if (!d || d.done[k] || d.end || (k > 0 && !d.done[k - 1])) return;
  d.done[k] = true;
  const bs = document.querySelectorAll(".kt-tool"); if (bs[k]) { bs[k].classList.add("ok"); bs[k].disabled = true; } if (bs[k + 1]) bs[k + 1].disabled = false;
  const bub = $("#ktBub"); if (bub) { bub.textContent = BN_DOC[k][2]; bub.classList.remove("pop"); void bub.offsetWidth; bub.classList.add("pop"); }
  tone([660 + k * 110, 880 + k * 110], "sine", 0.07, 0.12, 0.05);
  if (d.done.every(Boolean)) {
    d.end = true; BD.busy = false;
    const p = BD.pl[BD.turn]; p.car++; bdScores();
    const pat = $(".kt-pat"); if (pat) pat.classList.remove("sick");
    $("#bdPanel").insertAdjacentHTML("beforeend", `<div class="hr-msg ok">🐰 Wieder gesund – hoppel, hoppel!<br>Für das Tapfersein gibt es eine Karotte: <b>+1 🥕</b></div><button class="btn green wide" data-gk="next">Weiter ➡️</button>`);
    sfx(true); say("Wieder gesund! Für das Tapfersein gibt es eine Karotte.");
    const nx = $("#bdPanel .btn.green"); if (nx) nx.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}
