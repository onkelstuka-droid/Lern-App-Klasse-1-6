/* ======================= RENNEN – mehrere Spieler (1.18 Pferderennen, 1.25 Autorennen) =======================
   Wunsch 1.18: Spiele mit mehreren Personen (Namen Spieler 1–4), Zeitlimit pro Aufgabe einstellbar.
   Wer richtig antwortet, dessen Pferd/Auto fährt vor – je schneller, desto weiter (8 bis 22 Schritte).
   Falsch oder Zeit um → kein Schritt. Jeder Spieler hat seine eigene Klasse (Geschwister!). Kostenlos, keine Taler.
   Wunsch 1.25: zusätzlich Autorennen mit Schikanen, Reifenplatzer + Boxenstopp; jeder sucht sich sein eigenes
   Pferd/Auto aus (gezeichnete Pferde HORSES, Autos CARS, beim Pferderennen auch die alten Tiere HR_ANIMALS).
   Spieler (Anzahl, Namen, Klassen) gemeinsam in G.set.race, je Rennen G.set.horse / G.set.car {pick, limit, topic, len|laps, chi}.
   Nach jeder vollen Runde: Hat jemand das Ziel erreicht, gewinnt der Weiteste. */
const HR_ANIMALS = ["🐆", "🐅", "🐖", "🐄", "🐐", "🐫", "🐢", "🐓", "🦕", "🦖", "🐘", "🦒", "🦘", "🐁", "🦔"];
const HR_RIGHT = ["🐄", "🐢", "🐓", "🦔"]; // diese schauen schon nach rechts, alle anderen werden gespiegelt (Rennen läuft nach rechts)
const hrA = e => `<span class="hr-a${HR_RIGHT.includes(e) ? "" : " hr-f"}">${e}</span>`;
const HR_COLORS = ["#ff6b6b", "#3a9cff", "#22b573", "#a77bf3"];
const HR_LIMITS = [5, 10, 15, 20, 30];
const HR_LENS = [["kurz", 60], ["normal", 100], ["lang", 150]];

/* ---------- Pferde (selbst gezeichnet, Seitenansicht nach rechts) ---------- */
// b Fell, m Mähne/Schweif, l Beine unten (Socken), mu Maul, sp Flecken [cx,cy,rx,ry], fx Extra
const HORSES = [
  { id: "h-blitz", n: "Blitz", d: "Brauner", b: "#8b5a2b", m: "#2a1a10", l: "#2a1a10", mu: "#5e3b1c" },
  { id: "h-schnee", n: "Schneeflocke", d: "Schimmel", b: "#f3efe8", m: "#d4cdc2", l: "#e6e0d6", mu: "#c9bfb2" },
  { id: "h-nacht", n: "Nachtwind", d: "Rappe", b: "#2f2b2b", m: "#111", l: "#111", mu: "#1b1818", blaze: 1 },
  { id: "h-fuchs", n: "Karotte", d: "Fuchs", b: "#c8642a", m: "#e08a4c", l: "#c8642a", mu: "#9c4a1d", blaze: 1, socks: 1 },
  { id: "h-gold", n: "Goldi", d: "Palomino", b: "#e3b55c", m: "#fff4d6", l: "#e3b55c", mu: "#b98a3a", socks: 1 },
  { id: "h-tupfer", n: "Tupfer", d: "Tigerschecke", b: "#f5f1ea", m: "#3a2c22", l: "#f5f1ea", mu: "#8b7b6b",
    sp: [[36, 34, 3, 2.5], [44, 42, 2.5, 2], [52, 33, 3, 2.4], [30, 41, 2.4, 2], [58, 41, 2.6, 2], [47, 29, 2, 1.8], [40, 46, 2, 1.6], [62, 34, 2.2, 1.8], [26, 35, 2, 1.8]], spc: "#3a2c22" },
  { id: "h-schecke", n: "Pünktchen", d: "Schecke", b: "#fbf8f3", m: "#6b3f1e", l: "#fbf8f3", mu: "#c9a98a",
    sp: [[32, 36, 9, 7], [55, 42, 8, 5], [66, 28, 5, 6]], spc: "#8b5a2b" },
  { id: "h-grau", n: "Grauchen", d: "Apfelschimmel", b: "#9ea6ad", m: "#4b5157", l: "#4b5157", mu: "#6e767d",
    sp: [[34, 34, 3, 2.4], [42, 40, 3, 2.4], [52, 35, 3, 2.4], [60, 41, 2.6, 2], [30, 42, 2.6, 2], [47, 46, 2.4, 1.8]], spc: "#c3cad0" },
  { id: "h-pony", n: "Flocke", d: "Pony", b: "#6b4428", m: "#f2e3b8", l: "#6b4428", mu: "#4a2e1a", pony: 1 },
  { id: "h-zebra", n: "Streifi", d: "Zebra", b: "#fafafa", m: "#111", l: "#fafafa", mu: "#222", zebra: 1 },
  { id: "h-einhorn", n: "Sternchen", d: "Einhorn", b: "#fbf7ff", m: "rainbow", l: "#fbf7ff", mu: "#e6d6f2", horn: 1 },
  { id: "h-pegasus", n: "Wolke", d: "Pegasus mit Flügeln", b: "#eef6ff", m: "#9cc8f0", l: "#eef6ff", mu: "#c6dbef", wings: 1 },
];
const HORSE = Object.fromEntries(HORSES.map(h => [h.id, h]));
function horseSvg(h) {
  const L = h.pony ? 17 : 24, gy = 44 + L + 4, mane = h.m === "rainbow" ? "url(#hrRb)" : h.m;
  const rb = h.m === "rainbow" ? `<defs><linearGradient id="hrRb" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ff6b9d"/><stop offset=".25" stop-color="#ffb03a"/><stop offset=".5" stop-color="#ffe14d"/><stop offset=".75" stop-color="#5fd37c"/><stop offset="1" stop-color="#6aa8ff"/></linearGradient></defs>` : "";
  const leg = (x, cls, far) => `<g class="lg ${cls}"><rect x="${x}" y="42" width="6" height="${L + 2}" rx="3" fill="${h.b}"/>${h.socks || h.l !== h.b ? `<rect x="${x}" y="${42 + L * 0.55}" width="6" height="${L * 0.45 + 2}" rx="2.5" fill="${h.socks ? "#fff" : h.l}"/>` : ""}${h.zebra ? `<path d="M${x} ${48} h6 M${x} ${54} h6 M${x} ${60} h6" stroke="#111" stroke-width="2"/>` : ""}<rect x="${x - 0.5}" y="${44 + L}" width="7" height="4" rx="1.5" fill="#3b2a20"/>${far ? `<rect x="${x - 0.5}" y="42" width="7" height="${L + 6}" fill="#000" opacity=".2"/>` : ""}</g>`;
  const spots = (h.sp || []).map(([cx, cy, rx, ry]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${h.spc}"/>`).join("");
  const zebra = h.zebra ? `<g stroke="#111" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M30 28 q-3 10 0 20"/><path d="M38 26 q-3 12 0 24"/><path d="M46 25 q-3 13 0 26"/><path d="M54 26 q-3 12 0 24"/><path d="M62 29 q-3 9 -1 18"/><path d="M66 22 l7 -2"/><path d="M64 28 l8 -3"/><path d="M68 15 l7 -1"/></g>` : "";
  return `<svg class="hs${h.pony ? " pony" : ""}" viewBox="0 -12 100 ${gy + 13}" aria-hidden="true">${rb}
    ${h.wings ? `<path d="M40 30 C30 8 44 -10 60 -4 C54 0 56 6 52 8 C58 8 58 14 52 16 C56 18 54 24 50 26 Z" fill="#fff" stroke="#9cc8f0" stroke-width="1.5" opacity=".95"/>` : ""}
    <path d="M24 30 C12 32 9 46 13 ${gy - 14}" stroke="${mane}" stroke-width="6" fill="none" stroke-linecap="round"/><path d="M24 32 C16 36 16 46 19 ${gy - 18}" stroke="${mane}" stroke-width="4" fill="none" stroke-linecap="round"/>
    ${leg(31, "l2", 1)}${leg(66, "l4", 1)}
    <path d="M60 30 L69 6 L80 9 L73 42 Z" fill="${h.b}"/>
    <ellipse cx="46" cy="37" rx="24" ry="13" fill="${h.b}"/>${spots}${zebra}
    ${leg(24, "l1")}${leg(60, "l3")}
    <ellipse cx="83" cy="17" rx="11.5" ry="6.2" transform="rotate(32 83 17)" fill="${h.b}"/>
    <ellipse cx="89.5" cy="22.5" rx="4.4" ry="3.8" fill="${h.mu}"/><circle cx="91" cy="22" r=".9" fill="#222"/>
    ${h.blaze ? `<path d="M77 9 L89 19" stroke="#fff" stroke-width="2.6" stroke-linecap="round"/>` : ""}
    <polygon points="71,8 73,-1 78,7" fill="${h.b}"/><polygon points="72.5,6 73.4,1.5 76,6" fill="${h.mu}"/>
    ${h.horn ? `<polygon points="76,5 85,-11 80,6" fill="#ffd54a" stroke="#e0a800" stroke-width=".8"/><path d="M78 2 l3 -1 M79.5 -2 l3 -1 M81 -6 l2.5 -1" stroke="#e0a800" stroke-width=".8"/>` : ""}
    <circle cx="80" cy="14" r="1.5" fill="#222"/><circle cx="80.5" cy="13.5" r=".5" fill="#fff"/>
    <path d="M72 3 Q64 10 67 16 Q61 21 64 27 Q58 30 61 35" stroke="${mane}" stroke-width="5" fill="none" stroke-linecap="round" stroke-linejoin="round"/><path d="M73 4 Q78 6 79 9" stroke="${mane}" stroke-width="3" fill="none" stroke-linecap="round"/>
    <path d="M37 25 h18 v13 q-9 4 -18 0 z" fill="var(--c,#e74c3c)" stroke="#fff" stroke-width="1.2"/><path d="M38 26 q8 -5 16 0 v3 q-8 -3 -16 0 z" fill="#6b3f1e"/>
  </svg>`;
}

/* ---------- Autos (selbst gezeichnet) ---------- */
const CARS = [
  { id: "c-rot", n: "Roter Blitz", d: "Formel-Rennwagen", f: "formel", c: "#e53935", a: "#fff" },
  { id: "c-silber", n: "Silberpfeil", d: "Formel-Rennwagen", f: "formel", c: "#b7c0c7", a: "#1e88e5" },
  { id: "c-blau", n: "Blauer Flitzer", d: "Sportwagen", f: "sport", c: "#1e6fe0", a: "#fff" },
  { id: "c-lila", n: "Lila Rakete", d: "Sportwagen", f: "sport", c: "#8e44ad", a: "#ffd54a" },
  { id: "c-gelb", n: "Biene", d: "Käfer", f: "kaefer", c: "#ffd23f", a: "#222" },
  { id: "c-pink", n: "Rosalie", d: "Käfer", f: "kaefer", c: "#ff7eb6", a: "#fff" },
  { id: "c-gruen", n: "Gecko", d: "Rallye-Auto", f: "rallye", c: "#2eaa4f", a: "#ffd54a" },
  { id: "c-polizei", n: "Polizei", d: "mit Blaulicht", f: "rallye", c: "#f4f6f8", a: "#1e5bd8", siren: 1 },
  { id: "c-feuer", n: "Feuerwehr", d: "mit Blaulicht", f: "rallye", c: "#d62828", a: "#fff", siren: 1 },
  { id: "c-monster", n: "Monster", d: "Monstertruck", f: "monster", c: "#ff8a00", a: "#222" },
  { id: "c-gold", n: "Goldi", d: "Formel-Rennwagen", f: "formel", c: "#f0b429", a: "#222" },
  { id: "c-schwarz", n: "Schatten", d: "Sportwagen", f: "sport", c: "#2b2f36", a: "#ff3b3b" },
];
const CAR = Object.fromEntries(CARS.map(c => [c.id, c]));
function carSvg(c, num) {
  const wh = (x, y, r, rear) => `<g class="wh${rear ? " r" : ""}"><circle cx="${x}" cy="${y}" r="${r}" fill="#1d1d1d"/><circle cx="${x}" cy="${y}" r="${r * 0.55}" fill="#c9ced3"/><path d="M${x - r * 0.5} ${y} h${r} M${x} ${y - r * 0.5} v${r}" stroke="#7d858c" stroke-width="${r * 0.16}"/><circle cx="${x}" cy="${y}" r="${r * 0.16}" fill="#555"/></g>`;
  const glass = "#a9dcff";
  let body = "", wheels = "", nx = 50, ny = 30;
  if (c.f === "formel") {
    body = `<rect x="4" y="9" width="14" height="5" rx="1.5" fill="${c.a}"/><rect x="9" y="13" width="3" height="10" fill="#333"/>
      <path d="M6 24 L24 22 L44 24 L54 15 L68 15 L76 23 L108 27 L114 31 L114 36 L6 36 Z" fill="${c.c}"/>
      <path d="M24 30 L108 31" stroke="${c.a}" stroke-width="2.5"/><circle cx="62" cy="15" r="6.5" fill="${c.a}"/><path d="M62 12 h6 v4 h-6 z" fill="#333"/>
      <path d="M100 36 L119 36 L119 39 L98 39 Z" fill="${c.a}"/>`;
    wheels = wh(24, 37, 11, 1) + wh(96, 38, 9.5); nx = 44; ny = 29;
  } else if (c.f === "sport") {
    body = `<path d="M6 36 Q5 25 18 23 L38 21 Q50 8 70 9 Q84 10 92 20 L108 23 Q117 25 117 36 Z" fill="${c.c}"/>
      <path d="M44 21 Q54 12 68 12 L70 21 Z M74 12 Q83 13 88 21 L74 21 Z" fill="${glass}"/>
      <path d="M8 29 H114" stroke="${c.a}" stroke-width="2.5"/><rect x="110" y="25" width="6" height="3" rx="1.5" fill="#ffe680"/>`;
    wheels = wh(28, 37, 10, 1) + wh(94, 37, 10); nx = 60; ny = 30;
  } else if (c.f === "kaefer") {
    body = `<path d="M12 36 Q10 14 48 9 Q84 6 102 26 Q108 30 108 36 Z" fill="${c.c}"/>
      <path d="M34 21 Q44 12 58 12 L59 22 Z M64 12 Q78 13 86 23 L64 23 Z" fill="${glass}"/>
      <path d="M14 30 H106" stroke="${c.a}" stroke-width="2" stroke-dasharray="3 3"/><circle cx="102" cy="27" r="3" fill="#ffe680"/>`;
    wheels = wh(30, 37, 10, 1) + wh(88, 37, 10); nx = 60; ny = 29;
  } else if (c.f === "rallye") {
    body = `<path d="M6 36 L6 21 L28 19 L40 7 L86 7 L98 19 L114 22 L114 36 Z" fill="${c.c}"/>
      <path d="M44 9 L62 9 L62 19 L34 19 Z M66 9 L84 9 L94 19 L66 19 Z" fill="${glass}"/>
      <path d="M6 27 H114" stroke="${c.a}" stroke-width="4"/><rect x="109" y="22" width="5" height="3" fill="#ffe680"/>
      ${c.siren ? `<rect class="siren" x="56" y="1" width="14" height="6" rx="2" fill="#2f7bff"/>` : `<rect x="50" y="3" width="26" height="4" rx="2" fill="#333"/>`}`;
    wheels = wh(28, 37, 10, 1) + wh(92, 37, 10); nx = 50; ny = 31;
  } else { // monster
    body = `<rect x="14" y="26" width="92" height="6" fill="#444"/><path d="M8 26 L8 12 L36 10 L46 0 L80 0 L90 10 L112 13 L112 26 Z" fill="${c.c}"/>
      <path d="M50 2 L64 2 L64 10 L42 10 Z M68 2 L78 2 L86 10 L68 10 Z" fill="${glass}"/><path d="M8 19 H112" stroke="${c.a}" stroke-width="3" stroke-dasharray="6 4"/>`;
    wheels = wh(28, 36, 14, 1) + wh(92, 36, 14); nx = 60; ny = 17;
  }
  const numDisc = `<circle cx="${nx}" cy="${ny}" r="5.5" fill="var(--c,#fff)" stroke="#fff" stroke-width="1.2"/>${num ? `<text x="${nx}" y="${ny + 2.6}" text-anchor="middle" font-size="7.5" font-weight="700" fill="#fff" font-family="sans-serif">${num}</text>` : ""}`;
  return `<svg class="cs" viewBox="0 -4 122 54" aria-hidden="true">${body}${numDisc}${wheels}</svg>`;
}
/* Ein Rennteilnehmer: gezeichnetes Pferd/Auto oder Tier-Emoji */
const racerHtml = (id, num) => (HORSE[id] ? horseSvg(HORSE[id]) : CAR[id] ? carSvg(CAR[id], num) : CAT[id] ? catSvg(CAT[id]) : BUNNY[id] ? bunnySvg(BUNNY[id]) : hrA(id));
const racerName = id => (HORSE[id] ? HORSE[id].n : CAR[id] ? CAR[id].n : CAT[id] ? CAT[id].n : BUNNY[id] ? BUNNY[id].n : "");
const racerSay = id => (HORSE[id] ? `dem Pferd ${HORSE[id].n}` : CAR[id] ? `dem Auto ${CAR[id].n}` : CAT[id] ? `der Katze ${CAT[id].n}` : BUNNY[id] ? `dem Hasen ${BUNNY[id].n}` : "");

/* ---------- Rennarten ---------- */
const RACE_MODES = {
  horse: { t: "🐎 Pferderennen", what: "Pferd", the: "das Pferd", your: "dein Pferd", own: "dein eigenes Pferd", list: () => [...HORSES.map(h => h.id), ...HR_ANIMALS], def: i => HORSES[i].id },
  car: { t: "🏎️ Autorennen", what: "Auto", the: "das Auto", your: "dein Auto", own: "dein eigenes Auto", list: () => CARS.map(c => c.id), def: i => CARS[[0, 2, 4, 6][i]].id },
  cat: { t: "🐈 Katzenrennen", what: "Katze", the: "die Katze", your: "deine Katze", own: "deine eigene Katze", list: () => CATS.map(c => c.id), def: i => CATS[[0, 1, 4, 5][i]].id },
};
const CR_LAP = 50, CR_CHI = [18, 36]; // Autorennen: eine Runde = 50 Schritte, Schikanen bei 18 und 36
let HR = null, HR_MODE = "horse", HR_PICK = -1;
function hrPlayers() {
  const p = P(), old = G.set.horse || {};
  const r = (G.set.race = G.set.race || { n: old.n || 2, names: (old.names || []).slice(), cls: (old.cls || []).slice() });
  for (let i = 0; i < 4; i++) {
    if (!r.names[i]) r.names[i] = i === 0 && p ? p.name : `Spieler ${i + 1}`;
    if (!r.cls[i]) r.cls[i] = p ? p.cls : 1;
  }
  r.n = r.n || 2;
  return r;
}
function hrSet() {
  const m = RACE_MODES[HR_MODE], s = (G.set[HR_MODE] = G.set[HR_MODE] || {});
  s.limit = s.limit || 15; s.topic = s.topic || "rech";
  if (HR_MODE !== "car") s.len = s.len || 100; else { s.laps = s.laps || 2; if (s.chi === undefined) s.chi = true; }
  s.pick = s.pick || [];
  const list = m.list();
  for (let i = 0; i < 4; i++) if (!list.includes(s.pick[i])) s.pick[i] = m.def(i);
  return s;
}
const hrTotal = () => (HR_MODE === "car" ? HR.s.laps * CR_LAP : HR.s.len);
function startHorse() { startRace("horse"); }
function startCar() { startRace("car"); }
function startCat() { startRace("cat"); }
function startRace(mode) {
  if (GAME && GAME.stop) GAME.stop();
  HR_MODE = mode; HR_PICK = -1;
  let el = $("#game");
  if (!el) { el = document.createElement("div"); el.id = "game"; el.className = "game"; document.body.appendChild(el); }
  document.body.classList.add("noscroll");
  pushLayer(gameBack); immersive(true);
  GAME = { id: mode, el, stop: null, on: null };
  el.innerHTML = `<div class="g-top"><button class="icon-btn" data-act="game-close" aria-label="Spiel beenden">✖</button><b class="sp">${RACE_MODES[mode].t}</b><span class="pill" id="gInfo"></span></div><div class="g-body hr-body hr-${mode}" id="gBody"></div>`;
  GAME.on = hrOn;
  GAME.stop = () => { if (HR) { clearInterval(HR.tm); clearInterval(HR.pt); } };
  hrSetup();
}
/* ---------- Einstellungen ---------- */
function hrSetup() {
  const s = hrSet(), r = hrPlayers(), m = RACE_MODES[HR_MODE], car = HR_MODE === "car", cat = HR_MODE === "cat";
  if (HR) { clearInterval(HR.tm); clearInterval(HR.pt); }
  HR = null; HR_PICK = -1; gInfo("");
  const seg = (vals, cur, key, lab = v => v) => `<div class="seg">${vals.map(v => `<button data-gk="${key}:${v}" aria-pressed="${cur == v}">${lab(v)}</button>`).join("")}</div>`;
  $("#gBody").innerHTML = `<div class="hr-setup">
    <div class="card"><b>👥 Wie viele spielen mit?</b>${seg([1, 2, 3, 4], r.n, "n")}</div>
    <div class="card"><b>✏️ Name, ${m.what} und Klasse</b><div class="muted">Tippe auf ${m.the}, um dir ${m.own} auszusuchen.</div>
      ${[...Array(r.n).keys()].map(i => `<div class="hr-pl" style="--c:${HR_COLORS[i]}"><button class="hr-an" data-gk="pick:${i}" aria-label="${m.what} aussuchen"><span class="hr-pic">${racerHtml(s.pick[i], i + 1)}</span><small>${esc(racerName(s.pick[i]) || "Tier")}</small></button>
        <input class="textin hr-name" id="hrName${i}" maxlength="14" value="${esc(r.names[i])}" autocomplete="off" onfocus="this.select()">
        <select class="hr-cls" id="hrCls${i}" aria-label="Klasse">${[1, 2, 3, 4, 5, 6].map(k => `<option value="${k}"${r.cls[i] == k ? " selected" : ""}>Kl. ${k}</option>`).join("")}</select></div>`).join("")}</div>
    <div class="card"><b>⏱️ Zeit pro Aufgabe</b>${seg(HR_LIMITS, s.limit, "lim", v => v + " s")}</div>
    <div class="card"><b>📚 Aufgaben</b>${seg(["rech", "mix"], s.topic, "top", v => (v === "rech" ? "➕ Rechnen" : "🎲 Alles gemischt"))}</div>
    ${car ? `<div class="card"><b>🏁 Wie viele Runden?</b>${seg([1, 2, 3], s.laps, "laps", v => (v === 1 ? "1 Runde" : v + " Runden"))}</div>
    <div class="card"><b>🚧 Schikanen</b>${seg(["1", "0"], s.chi ? "1" : "0", "chi", v => (v === "1" ? "✅ Mit Schikanen" : "Ohne"))}</div>
    <div class="card cr-rules"><b>So geht's</b>
      <div>✅ <b>Richtig</b> → dein Auto fährt los. Je schneller du antwortest, desto weiter!</div>
      <div>⚡ <b>3-mal hintereinander richtig</b> → Turbo! Dein Auto fährt ein Stück weiter.</div>
      ${s.chi ? `<div>🚧 <b>Schikane</b> → vor der Kurve musst du bremsen. Bei der nächsten Aufgabe kommst du mit einer richtigen Antwort durch. Falsch → du drehst dich! 🌀</div>` : ""}
      <div>💥 <b>Falsch oder zu langsam</b> → Reifen geplatzt! Ab in die Box 🔧: Tippe ganz schnell alle 4 Reifen an. Wer hat den schnellsten Boxenstopp?</div></div>`
    : `<div class="card"><b>🏁 Rennbahn</b>${seg(HR_LENS.map(l => l[1]), s.len, "len", v => HR_LENS.find(l => l[1] == v)[0])}</div>
    ${cat ? `<div class="card cr-rules"><b>So geht's</b>
      <div>✅ <b>Richtig</b> → deine Katze rennt los. Je schneller du antwortest, desto weiter!</div>
      <div><span class="kt-ic">${KT_FOOD}</span> <b>Trockenfutter</b> liegt auf der Bahn – wer drüberläuft, sammelt es. Wer hat am Ende am meisten?</div>
      <div><span class="kt-ic">${KT_BALL}</span> <b>Spielball</b> → deine Katze jagt ihm hinterher und kommt weiter.</div>
      <div>🌳 <b>Kratzbaum</b> → deine Katze bleibt stehen. Nächste Aufgabe richtig → hochklettern und ganz weit springen!</div>
      <div>🐾 <b>3-mal hintereinander richtig</b> → Katzen-Sprint!</div>
      <div>🏥 <b>2-mal hintereinander falsch</b> → Bauchweh! Ab zum Tierarzt.</div></div>`
    : `<div class="muted" style="margin:4px 2px 12px">Wer richtig antwortet, dessen Pferd galoppiert los – je schneller, desto weiter! Falsch oder zu langsam: Das Pferd bleibt stehen.</div>`}`}
    <button class="btn green wide" data-gk="start">🏁 Rennen starten!</button></div>`;
}
/* Auswahl: eigenes Pferd / Auto */
function hrPicker(i) {
  hrReadNames();
  const s = hrSet(), r = hrPlayers(), m = RACE_MODES[HR_MODE];
  HR_PICK = i;
  const taken = id => { const k = s.pick.slice(0, r.n).findIndex((x, j) => j !== i && x === id); return k; };
  const card = id => { const k = taken(id), it = HORSE[id] || CAR[id];
    return `<button class="hr-choice${s.pick[i] === id ? " on" : ""}${k >= 0 ? " taken" : ""}" data-gk="choose:${id}"${k >= 0 ? " disabled" : ""}>
      <span class="hr-pic">${racerHtml(id, i + 1)}</span>${it ? `<b>${esc(it.n)}</b><small>${esc(it.d)}</small>` : ""}${k >= 0 ? `<em style="--c:${HR_COLORS[k]}">${esc(r.names[k])}</em>` : ""}</button>`; };
  const own = HR_MODE === "car" ? CARS.map(c => c.id) : HR_MODE === "cat" ? CATS.map(c => c.id) : HORSES.map(h => h.id);
  $("#gBody").innerHTML = `<div class="hr-setup" style="--c:${HR_COLORS[i]}">
    <div class="hr-pickhead"><button class="icon-btn" data-gk="pickback" aria-label="Zurück">⬅️</button><b>${esc(r.names[i])}, such dir ${m.your} aus!</b></div>
    <div class="hr-grid">${own.map(card).join("")}</div>
    ${HR_MODE === "horse" ? `<h3 class="hr-sub">🐾 Oder ein anderes Tier</h3><div class="hr-grid small">${HR_ANIMALS.map(card).join("")}</div>` : ""}</div>`;
  $("#gBody").scrollTop = 0;
  say(`${r.names[i]}, such dir ${m.your} aus!`);
}
function hrReadNames() {
  const r = hrPlayers();
  for (let i = 0; i < r.n; i++) {
    const n = $("#hrName" + i), c = $("#hrCls" + i);
    if (n) r.names[i] = n.value.trim().slice(0, 14) || `Spieler ${i + 1}`;
    if (c) r.cls[i] = Number(c.value) || 1;
  }
  save();
}
/* ---------- Aufgaben (wie Rechen-Rennen / Wahr oder falsch) ---------- */
/* Schwierigkeit passt sich an (1.27, Wunsch: Aufgaben besser anpassen): 2-mal hintereinander falsch → leichtere Aufgaben
   (aus der Klasse davor, in Klasse 1 nur die ersten Lektionen), 3-mal hintereinander richtig → wieder normal.
   Schriftliches Rechnen (große Zahlen) kommt in Spielen mit Zeit nicht vor. */
const HR_NO_GAME = ["r_schr", "r_mult", "r_div4", "r_divr"];
const HR_EASY1 = ["z_10", "z_nach", "z_vgl", "r_p10", "r_m10", "r_zer", "b_g0", "b_gk", "d_reim", "sa_jz", "sa_tage", "fo_form", "fo_ecken"];
/* 1.30 (Wunsch: in Klasse 1 kam schon Englisch, in Klasse 6 zu viel Bruchrechnung):
   - Englisch kommt in den Gemeinschaftsspielen erst ab Klasse 3 (Klasse 1 und 2: nie).
   - Die Bruch-Lektionen (kürzen, plus/minus, mal/geteilt, Brüche verstehen) sind zusammen nur noch ein kleiner Teil:
     meistens (7 von 8 Aufgaben) werden sie weggelassen, so kommen andere Themen (Prozent, Dezimal, Dreisatz, Textaufgaben …) viel öfter dran. */
const HR_FRAC = ["r_bruch5", "r_bkurz", "r_badd", "r_bmul"];
const HR_FRAC_SHARE = 0.05, HR_ENG_SHARE = 0.08; // Anteil Brüche bzw. Englisch an den Aufgaben (ab Klasse 3)
const mpFigures = () => { const b = $("#gBody"); if (b && b.scrollTo) b.scrollTo({ top: 0, behavior: "smooth" }); }; // 1.30: zu den Spielfiguren hochscrollen
function hrAdapt(p, ok) {
  if (ok) { p.miss = 0; if (p.easy && (p.hit = (p.hit || 0) + 1) >= 3) { p.easy = false; p.hit = 0; return `<br>💪 Super, ${esc(p.name)}! Ab jetzt wieder normale Aufgaben.`; } }
  else { p.hit = 0; if (!p.easy && (p.miss = (p.miss || 0) + 1) >= 2) { p.easy = true; p.miss = 0; return `<br>🐢 Ab jetzt kommen für ${esc(p.name)} etwas leichtere Aufgaben.`; } }
  return "";
}
const hrLvl = p => (p.easy ? ` · <span class="hr-easy">🐢 leichter</span>` : "");
function hrTask(cls, topic, easy) {
  const c = easy && cls > 1 ? cls - 1 : cls;
  const units = UNITS.filter(u => u.cls === c && !HR_NO_GAME.includes(u.id) && (!easy || cls > 1 || HR_EASY1.includes(u.id)) && (cls >= 3 || u.area !== "engl") && (topic === "rech" ? ["rech", "zahl"].includes(u.area) : !["schr", "wort", "lesen"].includes(u.area)));
  const isFrac = u => HR_FRAC.includes(u.id), isEng = u => u.area === "engl";
  const fracU = units.filter(isFrac), engU = units.filter(isEng), baseU = units.filter(u => !isFrac(u) && !isEng(u));
  const r0 = Math.random(); // Gruppe einmal pro Aufgabe wählen (sonst werden Gruppen mit kurzen Aufgaben bevorzugt)
  const grp = r0 < HR_FRAC_SHARE ? (fracU.length ? fracU : baseU) : r0 < HR_FRAC_SHARE + HR_ENG_SHARE ? (engU.length ? engU : baseU) : baseU;
  for (let k = 0; k < 60 && units.length; k++) {
    let ts; try { ts = pick(k < 40 ? grp : units).gen(); } catch (e) { continue; }
    const t = pick(ts);
    if (!t || t.autoSay) continue;
    if (t.type === "num" && Number.isInteger(Number(t.a)) && !t.neg && !t.dec && plain(t.q).length < 70) {
      const a = Number(t.a);
      return { t, opts: shuffle([a, ...nearNums(a, () => a + pick([-10, -3, -2, -1, 1, 2, 3, 10]), 0)]).map(fmtN), ans: fmtN(a), big: true };
    }
    if (topic === "mix" && t.type === "choice" && t.opts.length >= 2 && t.opts.length <= 4 && plain(t.q).length < 90) return { t, opts: shuffle(t.opts), ans: t.a, ot: t.ot || "word" };
  }
  const x = R(2, 9), y = R(1, 9);
  return { t: { q: `${x} + ${y} = ?`, cls: "calc", say: `Wie viel ist ${x} plus ${y}?` }, opts: shuffle([x + y, x + y + 1, x + y - 1, x + y + 2]).map(fmtN), ans: fmtN(x + y), big: true };
}
/* ---------- Geräusche ---------- */
function hrNoise(len = 0.25, freq = 900, vol = 0.8) { // Knall (Reifen platzt)
  if (!G.set.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const n = Math.round(AC.sampleRate * len), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
    for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / n, 2.5);
    const src = AC.createBufferSource(), f = AC.createBiquadFilter(), g = AC.createGain();
    src.buffer = buf; f.type = "lowpass"; f.frequency.value = freq; g.gain.value = vol;
    src.connect(f).connect(g).connect(AC.destination); src.start();
  } catch (e) {}
}
const hrEngine = turbo => tone(turbo ? [90, 130, 180, 240, 320, 420] : [80, 105, 135, 170, 210], "sawtooth", 0.08, 0.14, 0.035);
/* ---------- Rennen ---------- */
const hrGoSay = () => { say(HR_MODE === "car" ? "Motoren an! Drei, zwei, eins, los!" : HR_MODE === "cat" ? "Auf die Plätze, fertig, miau!" : "Auf die Plätze, fertig, los!"); if (HR_MODE === "cat") meow(); };
function hrStart() {
  hrReadNames();
  const s = hrSet(), r = hrPlayers();
  HR = { s, pl: [...Array(r.n).keys()].map(i => ({ name: r.names[i], cls: r.cls[i], an: s.pick[i], num: i + 1, c: HR_COLORS[i], pos: 0, ok: 0, all: 0, streak: 0, lap: 0, atChi: false, flat: false, pit: 0, turbo: 0, food: 0, got: [], bgot: [], atTree: false, sick: false, wrong: 0, vet: 0 })), turn: 0, round: 1, tm: null, q: null };
  if (HR_MODE === "cat") HR.kt = ktMakeTrack(s.len);
  hrDraw(); hrReady(); hrGoSay();
}
const hrFrac = p => {
  const tot = hrTotal();
  if (p.pos >= tot) return 1;
  return HR_MODE === "car" ? (p.pos % CR_LAP) / CR_LAP : p.pos / tot;
};
const hrLeft = f => `calc((100% - 78px) * ${Math.min(1, f).toFixed(3)})`;
const lapOf = p => Math.min(HR.s.laps - 1, Math.floor(p.pos / CR_LAP));
function hrTrack() {
  const car = HR_MODE === "car", cat = HR_MODE === "cat";
  const chi = car && HR.s.chi ? CR_CHI.map(c => `<span class="cr-chi" style="left:calc(${hrLeft(c / CR_LAP)} + 66px)"></span>`).join("") : "";
  return `<div class="hr-track${car ? " cr-track" : cat ? " kt-track" : ""}">${HR.pl.map((p, i) => `<div class="hr-lane${i === HR.turn ? " on" : ""}" style="--c:${p.c}"><span class="hr-lab">${esc(p.name)}${car ? ` · <span class="cr-lap" id="hrLap${i}">${hrLapTxt(p)}</span>` : cat ? ` · <span class="kt-cnt" id="ktC${i}">${ktFood(p.food)}</span>` : ""}</span>${chi}${cat ? ktLaneItems(p, i) : ""}
    <span class="hr-run${p.flat ? " flat" : ""}${p.sick ? " sick" : ""}${p.atTree ? " tree" : ""}" id="hrRun${i}" style="left:${hrLeft(hrFrac(p))}"><span class="hr-ani">${racerHtml(p.an, p.num)}</span><span class="hr-fx"></span></span></div>`).join("")}<div class="hr-goal"></div></div>`;
}
const hrLapTxt = p => (p.pos >= hrTotal() ? "🏁 Ziel" : `Runde ${lapOf(p) + 1}/${HR.s.laps}`);
function hrDraw() {
  $("#gBody").innerHTML = `${hrTrack()}<div id="hrPanel" class="hr-panel"></div>`;
}
function hrMove(fx) { // fx: {i, cls} – Sonder-Bewegung (turbo, spin, flat)
  HR.pl.forEach((p, i) => {
    const r = $("#hrRun" + i);
    if (!r) return;
    r.classList.toggle("flat", !!p.flat);
    const go = () => { r.classList.remove("run", "turbo"); void r.offsetWidth; r.classList.add("run"); if (fx && fx.i === i && fx.cls === "turbo") r.classList.add("turbo"); };
    if (fx && fx.i === i && (fx.cls === "spin" || fx.cls === "jump")) { r.classList.remove(fx.cls); void r.offsetWidth; r.classList.add(fx.cls); }
    if (HR.kt) { r.classList.toggle("tree", !!p.atTree); const c = $("#ktC" + i); if (c) c.innerHTML = ktFood(p.food); }
    const target = hrLeft(hrFrac(p));
    if (HR_MODE === "car" && p.pos < hrTotal() && lapOf(p) > p.lap) { // über die Ziellinie in die nächste Runde
      p.lap = lapOf(p); go();
      r.style.left = hrLeft(1);
      setTimeout(() => {
        r.style.transition = "none"; r.style.left = hrLeft(0); void r.offsetWidth; r.style.transition = "";
        r.style.left = target;
        const l = $("#hrLap" + i); if (l) { l.textContent = hrLapTxt(p); l.classList.remove("pop"); void l.offsetWidth; l.classList.add("pop"); }
      }, 750);
      return;
    }
    if (r.style.left !== target) { r.style.left = target; go(); }
    const l = $("#hrLap" + i); if (l) l.textContent = hrLapTxt(p);
  });
  document.querySelectorAll(".hr-lane").forEach((l, i) => l.classList.toggle("on", i === HR.turn));
}
function hrReady() {
  const p = HR.pl[HR.turn];
  gInfo(`Runde ${HR.round}`);
  const note = HR_MODE === "car" ? (p.atChi ? `<div class="cr-note">🚧 Du stehst vor der Schikane! Richtig antworten, dann kommst du durch die Kurve.</div>` : p.streak === 2 ? `<div class="cr-note">⚡ Noch eine richtig – dann gibt es Turbo!</div>` : "") : HR_MODE === "cat" ? (p.atTree ? `<div class="cr-note">🌳 Deine Katze steht am Kratzbaum! Richtig antworten → hochklettern und weit springen.</div>` : p.streak === 2 ? `<div class="cr-note">🐾 Noch eine richtig – dann gibt es einen Katzen-Sprint!</div>` : p.wrong === 1 ? `<div class="cr-note">🙀 Pass auf – noch ein Fehler und deine Katze bekommt Bauchweh!</div>` : "") : "";
  $("#hrPanel").innerHTML = `<div class="hr-turn" style="--c:${p.c}"><div class="hr-big">${racerHtml(p.an, p.num)}</div><div><div class="muted">${HR.pl.length > 1 ? "Jetzt ist dran:" : "Bereit?"}</div><b>${esc(p.name)}</b><div class="muted">Klasse ${p.cls} · ${HR.s.limit} Sekunden${hrLvl(p)}</div></div></div>${note}
    <button class="btn orange wide" data-gk="go">▶️ Los!</button>`;
  if (HR.pl.length > 1) say(`${p.name} ist dran!${p.atChi ? " Achtung, Schikane!" : p.atTree ? " Kratzbaum!" : ""}`);
  else if (p.atChi) say("Achtung, Schikane!");
  else if (p.atTree) say("Kratzbaum!");
}
function hrAsk() {
  const p = HR.pl[HR.turn];
  const q = (HR.q = hrTask(p.cls, HR.s.topic, p.easy));
  q.t0 = Date.now(); q.done = false;
  const t = q.t;
  $("#hrPanel").innerHTML = `<div class="hr-who" style="--c:${p.c}"><span class="hr-mini">${racerHtml(p.an, p.num)}</span> <b>${esc(p.name)}</b>${p.atChi ? " 🚧" : p.atTree ? " 🌳" : ""}<span class="sp"></span><b id="hrSec">${HR.s.limit}</b> s</div>
    <div class="hr-time"><i id="hrBar"></i></div>
    <div class="qcard"><button class="say-btn" data-gk="say" aria-label="Vorlesen">🔊</button><div class="qtext ${t.cls || ""}">${fracHtml(t.cls === "calc" ? t.q.replace(/\?/g, '<span class="qbox">?</span>') : t.q)}</div>${t.vis && t.vis.length < 1500 ? `<div class="race-vis">${t.vis}</div>` : ""}</div>
    <div class="opts ${q.big ? "big" : q.ot} n${q.opts.length}${q.ot === "word" && q.opts.some(o => o.length > 16) ? " long" : ""}">${q.opts.map((o, i) => `<button class="opt" data-gk="a:${i}">${fracHtml(esc(String(o)))}</button>`).join("")}</div>`;
  if (G.set.auto) say(t.say || plain(t.q));
  let last = HR.s.limit;
  clearInterval(HR.tm);
  HR.tm = setInterval(() => {
    const rem = HR.s.limit - (Date.now() - q.t0) / 1000, bar = $("#hrBar"), sec = $("#hrSec");
    if (bar) { bar.style.width = Math.max(0, (rem / HR.s.limit) * 100) + "%"; bar.classList.toggle("low", rem < 4); }
    const c = Math.ceil(Math.max(0, rem));
    if (sec) sec.textContent = c;
    if (c < last) { last = c; if (c > 0 && c <= 3) tone([880], "square", 0, 0.05, 0.04); }
    if (rem <= 0) hrAnswer(-1);
  }, 100);
}
function hrAnswer(i) {
  const q = HR.q;
  if (!q || q.done) return;
  q.done = true; clearInterval(HR.tm);
  mpFigures();
  const p = HR.pl[HR.turn], rem = Math.max(0, HR.s.limit - (Date.now() - q.t0) / 1000);
  const ok = i >= 0 && String(q.opts[i]) === String(q.ans);
  const car = HR_MODE === "car";
  p.all++;
  const btns = document.querySelectorAll(".hr-panel .opt");
  btns.forEach((b, k) => { b.disabled = true; if (String(q.opts[k]) === String(q.ans)) b.classList.add("good"); else if (k === i) b.classList.add("bad"); });
  const sol = `Richtig ist: <b>${fracHtml(esc(String(q.ans)))}</b>`;
  let msg, fx = null, btn = `<button class="btn green wide" data-gk="next">Weiter ➡️</button>`;
  if (ok) {
    let step = Math.round(8 + 14 * (rem / HR.s.limit));
    p.ok++; p.streak++;
    const extra = [];
    if (car) {
      if (p.streak % 3 === 0) { step += 8; p.turbo++; fx = { i: HR.turn, cls: "turbo" }; extra.push("⚡ <b>TURBO!</b>"); }
      if (p.atChi) { p.atChi = false; extra.push("🚧 Gut durch die Schikane!"); }
      let np = p.pos + step;
      const tot = hrTotal();
      if (HR.s.chi) {
        const next = [...Array(HR.s.laps).keys()].flatMap(l => CR_CHI.map(c => l * CR_LAP + c)).find(c => c > p.pos);
        if (next !== undefined && np >= next && next < tot) { np = next; p.atChi = true; extra.push("🚧 Schikane! Bremsen!"); }
      }
      step = np - p.pos; p.pos = np;
      hrEngine(fx);
      say(fx ? "Turbo!" : p.atChi ? "Richtig! Achtung, Schikane, bremsen!" : pick(["Richtig!", "Super!", "Brumm, brumm!", "Klasse!"]));
    } else if (HR_MODE === "cat") {
      p.wrong = 0;
      const g = ktGo(p, step);
      step = g.step; fx = g.fx; extra.push(...g.extra);
      meow(!!fx);
      say(fx && fx.cls === "jump" ? "Hochgeklettert und gesprungen!" : fx ? "Katzen-Sprint!" : p.atTree ? "Richtig! Da ist ein Kratzbaum!" : pick(["Richtig!", "Miau, super!", "Klasse!", "Schnurr!"]));
    } else {
      p.pos += step;
      tone([392, 330, 392, 330, 392], "triangle", 0.07, 0.06, 0.07); // Galopp
      say(pick(["Richtig!", "Super!", "Klasse!", "Schnell!"]));
    }
    msg = `🎉 Richtig! ${HR_MODE === "cat" && p.atTree ? "" : `<b>+${step}</b>`} ${HR_MODE === "horse" && step >= 18 ? "– blitzschnell!" : HR_MODE === "horse" && step >= 13 ? "– schnell!" : ""}${extra.length ? "<br>" + extra.join("<br>") : ""}`;
  } else {
    p.streak = 0;
    const why = i < 0 ? "⏰ Zeit um!" : "Leider falsch.";
    if (car && p.atChi) {
      fx = { i: HR.turn, cls: "spin" };
      msg = `${why} 🌀 <b>Dreher in der Schikane!</b><br>${sol}`;
      tone([520, 420, 330, 250, 190], "sawtooth", 0.07, 0.1, 0.04);
      say("Oh nein, ein Dreher!");
    } else if (car) {
      p.flat = true;
      msg = `${why} 💥 <b>Reifen geplatzt!</b><br>${sol}`;
      btn = `<button class="btn orange wide" data-gk="pit">🔧 Schnell in die Box!</button>`;
      hrNoise(); say("Peng! Reifen geplatzt! Schnell in die Box!");
    } else if (HR_MODE === "cat") {
      p.wrong = (p.wrong || 0) + 1;
      const tree = p.atTree ? "<br>🌳 Die Katze rutscht vom Kratzbaum ab und läuft nächstes Mal unten weiter." : "";
      p.atTree = false;
      if (p.wrong >= 2) {
        p.sick = true; p.wrong = 0; p.vet++;
        msg = `${why} 🤒 <b>Oh je, ${esc(racerName(p.an) || "die Katze")} hat Bauchweh!</b>${tree}<br>${sol}`;
        btn = `<button class="btn orange wide" data-gk="vet">🏥 Schnell zum Tierarzt!</button>`;
        tone([500, 420, 360], "sine", 0.12, 0.1, 0.05); say("Oh je, Bauchweh! Schnell zum Tierarzt!");
      } else {
        msg = `${i < 0 ? "⏰ Zeit um! 💤 Deine Katze ist eingeschlafen." : "Leider falsch. 🙀 Deine Katze hat sich erschreckt und bleibt sitzen."}${tree}<br>${sol}`;
        tone([220], "triangle", 0, 0.2, 0.08);
      }
    } else {
      msg = `${i < 0 ? "⏰ Zeit um!" : "Leider falsch."} ${sol}`;
      tone([220], "triangle", 0, 0.2, 0.08);
    }
  }
  msg += hrAdapt(p, ok);
  hrMove(fx);
  $("#hrPanel").insertAdjacentHTML("beforeend", `<div class="hr-msg ${ok ? "ok" : "no"}">${msg}</div>${btn}`);
  mpFigures();
}
/* Boxenstopp: alle 4 Reifen so schnell wie möglich antippen */
function hrPit() {
  const p = HR.pl[HR.turn];
  HR.pit = { t0: Date.now(), done: [false, false, false, false] };
  $("#hrPanel").innerHTML = `<div class="cr-pit" style="--c:${p.c}"><div class="cr-pith">🔧 Boxenstopp! Tippe alle 4 Reifen an!</div>
    <div class="cr-box"><span class="cr-crew">👷</span><div class="cr-car flat">${racerHtml(p.an, p.num)}</div><span class="cr-crew r">👷‍♀️</span>
      ${[0, 1, 2, 3].map(k => `<button class="cr-tyre t${k}" data-gk="tyre:${k}" aria-label="Reifen ${k + 1}">${CR_TYRE}</button>`).join("")}</div>
    <div class="cr-clock"><b id="hrPitT">0,0</b> Sekunden${p.pit ? ` · dein Rekord: ${fmtS(p.pit)} s` : ""}</div></div>`;
  clearInterval(HR.pt);
  HR.pt = setInterval(() => { const t = $("#hrPitT"); if (t && HR.pit) t.textContent = fmtS((Date.now() - HR.pit.t0) / 1000); }, 100);
  say("Alle vier Reifen antippen!");
}
const CR_TYRE = `<svg viewBox="0 0 40 40" aria-hidden="true"><circle cx="20" cy="20" r="19" fill="#262626"/><circle cx="20" cy="20" r="15" fill="none" stroke="#3a3a3a" stroke-width="2" stroke-dasharray="3 3"/><circle cx="20" cy="20" r="10" fill="#c9ced3"/>${[0, 72, 144, 216, 288].map(a => `<circle cx="${(20 + 6 * Math.cos((a * Math.PI) / 180)).toFixed(1)}" cy="${(20 + 6 * Math.sin((a * Math.PI) / 180)).toFixed(1)}" r="1.6" fill="#555"/>`).join("")}<circle cx="20" cy="20" r="2.5" fill="#777"/></svg>`;
const fmtS = s => s.toFixed(1).replace(".", ",");
function hrTyre(k) {
  const pt = HR.pit;
  if (!pt || pt.done[k] || pt.end) return;
  pt.done[k] = true;
  const b = $(`.cr-tyre.t${k}`); if (b) { b.classList.add("ok"); b.textContent = "✅"; b.disabled = true; }
  tone([1500, 1900, 1500], "square", 0.035, 0.03, 0.035); // Schrauber
  if (pt.done.every(Boolean)) {
    pt.end = true; clearInterval(HR.pt);
    const p = HR.pl[HR.turn], sec = (Date.now() - pt.t0) / 1000, rec = !p.pit || sec < p.pit;
    if (rec) p.pit = sec;
    p.flat = false;
    const c = $(".cr-car"); if (c) c.classList.remove("flat");
    hrMove();
    tone([523, 659, 784], "sine", 0.08, 0.15, 0.08);
    const t = $("#hrPitT"); if (t) t.textContent = fmtS(sec);
    const best = Math.min(...HR.pl.filter(x => x.pit).map(x => x.pit));
    $("#hrPanel").insertAdjacentHTML("beforeend", `<div class="hr-msg ok">🔧 Neue Reifen in <b>${fmtS(sec)} Sekunden</b>!${rec && sec <= best && HR.pl.length > 1 ? "<br>🏆 Schnellster Boxenstopp!" : rec ? "<br>Das ist dein Rekord!" : ""}</div><button class="btn green wide" data-gk="next">Weiter ➡️</button>`);
    say(`Neue Reifen in ${fmtS(sec)} Sekunden!`);
    mpFigures();
  }
}
function hrNext() {
  if (HR.pit && !HR.pit.end) return;
  if (HR.vet && !HR.vet.end) return;
  HR.pit = null; HR.vet = null;
  HR.turn++;
  if (HR.turn >= HR.pl.length) {
    HR.turn = 0;
    if (HR.pl.some(p => p.pos >= hrTotal())) return hrEnd();
    HR.round++;
  }
  hrMove(); hrReady();
}
function hrEnd() {
  HR.ended = true;
  const order = HR.pl.slice().sort((a, b) => b.pos - a.pos || b.ok - a.ok);
  let place = 0;
  const rows = order.map((p, k) => { if (k === 0 || p.pos !== order[k - 1].pos || p.ok !== order[k - 1].ok) place = k; return { p, place }; });
  const winners = rows.filter(r => r.place === 0).map(r => r.p.name);
  const text = HR.pl.length === 1 ? `Geschafft, ${HR.pl[0].name}! Im Ziel nach ${HR.round} Aufgaben.` : winners.length > 1 ? `Unentschieden! ${winners.join(" und ")} sind gleich schnell!` : `${winners[0]} gewinnt das Rennen!`;
  const car = HR_MODE === "car", cat = HR_MODE === "cat", pits = HR.pl.filter(p => p.pit).sort((a, b) => a.pit - b.pit);
  const fmax = Math.max(...HR.pl.map(p => p.food)), fbest = HR.pl.filter(p => p.food === fmax);
  gInfo("🏁 Ziel");
  $("#hrPanel").innerHTML = `<div class="card hr-end"><div style="font-size:54px">🏆</div><b class="hr-wtext">${esc(text)}</b>
    ${rows.map(({ p, place }) => `<div class="hr-row" style="--c:${p.c}"><span class="hr-med">${["🥇", "🥈", "🥉", "4."][place]}</span><span class="hr-ra">${racerHtml(p.an, p.num)}</span><b class="sp">${esc(p.name)}</b><span class="muted">✅ ${p.ok} von ${p.all}${car && p.turbo ? ` · ⚡ ${p.turbo}` : ""}${cat ? ` · ${ktFood(p.food)}` : ""}</span></div>`).join("")}
    ${cat && fmax > 0 ? `<div class="cr-pitbest">Meistes Trockenfutter: <b>${fbest.map(p => esc(p.name)).join(" und ")}</b> mit ${ktFood(fmax)}</div>` : ""}
    ${car && pits.length ? `<div class="cr-pitbest">🔧 Schnellster Boxenstopp: <b>${esc(pits[0].name)}</b> mit ${fmtS(pits[0].pit)} Sekunden</div>` : ""}
    <div class="padbar"><button class="btn orange" data-gk="again">🔄 Nochmal</button><button class="btn ghost" data-gk="setup">⚙️ Ändern</button><button class="btn green" data-act="game-close">Fertig</button></div></div>`;
  confetti(40); fanfare(); say(text);
}
function hrOn(k) {
  const ix = String(k).indexOf(":"), cmd = ix < 0 ? k : k.slice(0, ix), v = ix < 0 ? "" : k.slice(ix + 1);
  const s = hrSet(), r = hrPlayers();
  if (!HR) { // Einstellungen und Auswahl
    if (cmd === "choose") { if (HR_PICK >= 0) { s.pick[HR_PICK] = v; save(); tone([660, 880], "sine", 0.08, 0.12, 0.06); const nm = racerName(v); if (nm) say(nm + "!"); } return hrSetup(); }
    if (cmd === "pickback") return hrSetup();
    if (["n", "pick", "lim", "top", "len", "laps", "chi"].includes(cmd)) hrReadNames();
    if (cmd === "n") { r.n = Number(v); save(); return hrSetup(); }
    if (cmd === "pick") return hrPicker(Number(v));
    if (cmd === "lim") { s.limit = Number(v); save(); return hrSetup(); }
    if (cmd === "top") { s.topic = v; save(); return hrSetup(); }
    if (cmd === "len") { s.len = Number(v); save(); return hrSetup(); }
    if (cmd === "laps") { s.laps = Number(v); save(); return hrSetup(); }
    if (cmd === "chi") { s.chi = v === "1"; save(); return hrSetup(); }
    if (cmd === "start") { // zwei Spieler mit demselben Pferd/Auto? Dann bekommt der zweite ein freies.
      const list = RACE_MODES[HR_MODE].list();
      for (let i = 1; i < r.n; i++) if (s.pick.slice(0, i).includes(s.pick[i])) s.pick[i] = list.find(id => !s.pick.slice(0, r.n).includes(id));
      return hrStart();
    }
    return;
  }
  if (cmd === "go") return hrAsk();
  if (cmd === "a") return hrAnswer(Number(v));
  if (cmd === "say" && HR.q) return say(HR.q.t.say || plain(HR.q.t.q));
  if (cmd === "pit") return hrPit();
  if (cmd === "tyre") return hrTyre(Number(v));
  if (cmd === "vet") return v === "" ? ktVet() : ktVetTap(Number(v));
  if (cmd === "next") return hrNext();
  if (cmd === "again") { HR.pl.forEach(p => Object.assign(p, { pos: 0, ok: 0, all: 0, streak: 0, lap: 0, atChi: false, flat: false, pit: 0, turbo: 0, easy: false, miss: 0, hit: 0, food: 0, got: [], bgot: [], atTree: false, sick: false, wrong: 0, vet: 0, sprint: 0, climb: 0 })); HR.turn = 0; HR.round = 1; HR.pit = null; HR.vet = null; HR.ended = false; if (HR_MODE === "cat") HR.kt = ktMakeTrack(HR.s.len); hrDraw(); hrReady(); hrGoSay(); return; }
  if (cmd === "setup") return hrSetup();
}
