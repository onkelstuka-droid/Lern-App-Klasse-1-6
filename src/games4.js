/* ======================= ZUSAMMEN SPIELEN (1.26) =======================
   Wunsch: weitere Spiele für mehrere Personen – Würfel-Abenteuer (Brettspiel) und Memory für mehrere.
   Seite VIEW.v = "multi" sammelt alle Spiele für mehrere: Pferderennen, Autorennen, Katzenrennen (1.28), Würfel-Abenteuer, Memory.
   Spieler (Anzahl, Namen, Klassen) gemeinsam mit den Rennen in G.set.race (hrPlayers). Alles kostenlos. */
function renderMulti() {
  const t = (act, ic, c, n, s) => `<button class="tile mp-tile" data-act="${act}" style="--c:${c}"><span class="ic">${ic}</span><span><b>${n}</b><small>${s}</small></span></button>`;
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">👥 Zusammen spielen</div></div>
    <div class="muted" style="margin:0 2px 12px">Für 1 bis 4 Spieler an einem Handy – jeder bekommt Aufgaben aus seiner eigenen Klasse. Kostenlos, ohne Taler.</div>
    <div class="mp-list">
      ${t("horse", "🐎", "#c9772f", "Pferderennen", "Such dir dein Pferd aus – richtig antworten, dann galoppiert es los!")}
      ${t("car", "🏎️", "#e53935", "Autorennen", "Mit Schikanen, Turbo, Reifenplatzer und Boxenstopp")}
      ${t("cat", "🐈", "#f08a3c", "Katzenrennen", "Trockenfutter sammeln, Kratzbaum, Spielball – und manchmal zum Tierarzt")}
      ${t("bunny", "🐰", "#8bc34a", "Hasen-Abenteuer", "Brettspiel: Karotten sammeln, Hasenbau-Tunnel, Vorsicht vor dem Jäger!")}
      ${t("board", "🎲", "#2eaa4f", "Würfel-Abenteuer", "Brettspiel mit Leitern, Rutschen und Schatzkisten")}
      ${t("mmemo", "🃏", "#8e5cf0", "Memory für mehrere", "Wer findet die meisten Paare? Bilder, Wörter, Reime, Rechnen, Englisch")}
    </div></div>`;
}
const mpSeg = (vals, cur, key, lab = v => v) => `<div class="seg">${vals.map(v => `<button data-gk="${key}:${v}" aria-pressed="${cur == v}">${lab(v)}</button>`).join("")}</div>`;
function mpOpen(id, title, on) {
  if (GAME && GAME.stop) GAME.stop();
  let el = $("#game");
  if (!el) { el = document.createElement("div"); el.id = "game"; el.className = "game"; document.body.appendChild(el); }
  document.body.classList.add("noscroll");
  pushLayer(gameBack); immersive(true);
  GAME = { id, el, stop: null, on };
  el.innerHTML = `<div class="g-top"><button class="icon-btn" data-act="game-close" aria-label="Spiel beenden">✖</button><b class="sp">${title}</b><span class="pill" id="gInfo"></span></div><div class="g-body hr-body" id="gBody"></div>`;
}
const mpTop = () => { const b = $("#gBody"); if (b) b.scrollTop = 0; };

/* ======================= 🎲 WÜRFEL-ABENTEUER =======================
   Spielplan als Schlangenweg (6 Spalten, 30/42/60 Felder), Leitern hoch, Rutschen runter, Schatzkisten 🎁.
   Zug: Aufgabe (eigene Klasse) → richtig: würfeln 🎲 · falsch: 🐌 1 Feld ZURÜCK (seit 1.28.1, vorher 1 vor – Nutzer: „statt zurück gehe ich immer vor“; zurück löst keine Leiter/Rutsche/Kiste aus). Auf einer Rutsche gibt es eine
   Rettungs-Aufgabe: richtig = festhalten. Schatzkiste: 🚀 3 vor, 🎲 nochmal würfeln oder ⭐ Stern.
   Wer zuerst im Ziel 🏆 ist, gewinnt. Figuren: alle Pferde, Autos und Tiere aus den Rennen. G.set.board. */
const BD_COLS = 6;
let BD = null, BD_PICK = -1, BD_MODE = "board"; // "board" = Würfel-Abenteuer, "bunny" = Hasen-Abenteuer (1.29, games6.js)
const bdBunny = () => BD_MODE === "bunny";
const bdFigs = () => (bdBunny() ? BUNNIES.map(b => b.id) : [...HORSES.map(h => h.id), ...CARS.map(c => c.id), ...CATS.map(c => c.id), ...BUNNIES.map(b => b.id), ...HR_ANIMALS]);
function bdSet() {
  const key = bdBunny() ? "bunny" : "board", s = (G.set[key] = G.set[key] || {});
  s.len = s.len || 42; if (s.limit === undefined) s.limit = 0; s.topic = s.topic || "rech";
  s.pick = s.pick || [];
  const all = bdFigs(), def = bdBunny() ? ["b-schnuffel", "b-muemmel", "b-flecki", "b-karamell"] : ["h-einhorn", "c-rot", "h-pony", "c-monster"];
  for (let i = 0; i < 4; i++) if (!all.includes(s.pick[i])) s.pick[i] = def[i];
  return s;
}
function startBoard() { BD_MODE = "board"; mpOpen("board", "🎲 Würfel-Abenteuer", bdOn); GAME.stop = () => { if (BD) { clearInterval(BD.tm); BD.dead = true; } }; bdSetup(); }
function startBunny() { BD_MODE = "bunny"; mpOpen("bunny", "🐰 Hasen-Abenteuer", bdOn); GAME.stop = () => { if (BD) { clearInterval(BD.tm); BD.dead = true; } }; bdSetup(); }
function bdSetup() {
  const s = bdSet(), r = hrPlayers();
  if (BD) { clearInterval(BD.tm); BD.dead = true; }
  BD = null; BD_PICK = -1; gInfo("");
  $("#gBody").innerHTML = `<div class="hr-setup">
    <div class="card"><b>👥 Wie viele spielen mit?</b>${mpSeg([1, 2, 3, 4], r.n, "n")}</div>
    <div class="card"><b>✏️ Name, Spielfigur und Klasse</b><div class="muted">Tippe auf die Figur, um dir eine andere auszusuchen.</div>
      ${[...Array(r.n).keys()].map(i => `<div class="hr-pl" style="--c:${HR_COLORS[i]}"><button class="hr-an" data-gk="pick:${i}" aria-label="Figur aussuchen"><span class="hr-pic">${racerHtml(s.pick[i], i + 1)}</span><small>${esc(racerName(s.pick[i]) || "Tier")}</small></button>
        <input class="textin hr-name" id="hrName${i}" maxlength="14" value="${esc(r.names[i])}" autocomplete="off" onfocus="this.select()">
        <select class="hr-cls" id="hrCls${i}" aria-label="Klasse">${[1, 2, 3, 4, 5, 6].map(k => `<option value="${k}"${r.cls[i] == k ? " selected" : ""}>Kl. ${k}</option>`).join("")}</select></div>`).join("")}</div>
    <div class="card"><b>🗺️ Spielplan</b>${mpSeg([30, 42, 60], s.len, "len", v => (v === 30 ? "kurz" : v === 42 ? "normal" : "lang"))}</div>
    <div class="card"><b>📚 Aufgaben</b>${mpSeg(["rech", "mix"], s.topic, "top", v => (v === "rech" ? "➕ Rechnen" : "🎲 Alles gemischt"))}</div>
    <div class="card"><b>⏱️ Zeit pro Aufgabe</b>${mpSeg([0, 10, 20, 30], s.limit, "lim", v => (v ? v + " s" : "ohne"))}</div>
    ${bdBunny() ? `<div class="card"><b>🌳 Wer ist noch auf der Wiese?</b>${mpSeg(["1", "0"], s.fox !== false ? "1" : "0", "fox", v => (v === "1" ? "🦊 Mit Fuchs" : "Ohne Fuchs"))}${mpSeg(["1", "0"], s.hunt !== false ? "1" : "0", "hunt", v => (v === "1" ? "🧑‍🌾 Mit Jäger" : "Ohne Jäger"))}</div>
    <div class="card cr-rules"><b>So geht's</b>
      <div>✅ <b>Richtig</b> → du darfst würfeln 🎲 und hoppelst so viele Felder.</div>
      <div>🐌 <b>Falsch</b> → du musst 1 Feld zurück.</div>
      <div>🥕 <b>Karotten</b> → wer draufkommt, sammelt sie ein. 🥕🥕🥕 = ein ganzes Beet!</div>
      <div>🕳️ <b>Hasenbau</b> → Abkürzung durch den Tunnel nach vorne!</div>
      <div><span class="bn-hi bn-fx">${BN_FOX}</span> <b>Fuchs</b> → er schleicht sich an die Hasen heran (orange Felder). Landest du bei ihm: richtig = du trickst ihn aus und bekommst alle Karotten, die er geklaut hat. Falsch = er klaut dir 2 Karotten!</div>
      <div><span class="bn-hi">${BN_HUNTER}</span> <b>Jäger</b> → er läuft über die Wiese. Landest du bei ihm (rote Felder), schnell eine Aufgabe: richtig = verstecken, falsch = 3 Felder zurück und ein Dorn in der Pfote → 🏥 Hasenarzt.</div>
      <div>🍀 <b>Glücksklee</b> → nochmal würfeln!</div>
      <div>🏡 Wer zuerst bei der Hasenfamilie im Ziel ist, gewinnt.</div></div>
    <button class="btn green wide" data-gk="start">🐰 Spiel starten!</button></div>` : `<div class="card cr-rules"><b>So geht's</b>
      <div>✅ <b>Richtig</b> → du darfst würfeln 🎲 und ziehst so viele Felder.</div>
      <div>🐌 <b>Falsch</b> → du musst 1 Feld zurück.</div>
      <div>🪜 <b>Leiter</b> → hoch geht's!</div>
      <div>🛝 <b>Rutsche</b> → noch eine Aufgabe: richtig = du hältst dich fest, falsch = du rutschst runter.</div>
      <div>🎁 <b>Schatzkiste</b> → eine Überraschung!</div>
      <div>🏆 Wer zuerst im Ziel ist, gewinnt.</div></div>
    <button class="btn green wide" data-gk="start">🎲 Spiel starten!</button></div>`}`;
}
function bdPicker(i) {
  hrReadNames();
  const s = bdSet(), r = hrPlayers();
  BD_PICK = i;
  const card = id => { const k = s.pick.slice(0, r.n).findIndex((x, j) => j !== i && x === id), it = HORSE[id] || CAR[id] || CAT[id] || BUNNY[id];
    return `<button class="hr-choice${s.pick[i] === id ? " on" : ""}${k >= 0 ? " taken" : ""}" data-gk="choose:${id}"${k >= 0 ? " disabled" : ""}><span class="hr-pic">${racerHtml(id, i + 1)}</span>${it ? `<b>${esc(it.n)}</b>` : ""}${k >= 0 ? `<em style="--c:${HR_COLORS[k]}">${esc(r.names[k])}</em>` : ""}</button>`; };
  $("#gBody").innerHTML = `<div class="hr-setup" style="--c:${HR_COLORS[i]}">
    <div class="hr-pickhead"><button class="icon-btn" data-gk="pickback" aria-label="Zurück">⬅️</button><b>${esc(r.names[i])}, such dir ${bdBunny() ? "deinen Hasen" : "deine Spielfigur"} aus!</b></div>
    ${bdBunny() ? `<div class="hr-grid">${BUNNIES.map(h => card(h.id)).join("")}</div></div>` : `
    <h3 class="hr-sub">🐎 Pferde</h3><div class="hr-grid">${HORSES.map(h => card(h.id)).join("")}</div>
    <h3 class="hr-sub">🏎️ Autos</h3><div class="hr-grid">${CARS.map(c => card(c.id)).join("")}</div>
    <h3 class="hr-sub">🐈 Katzen</h3><div class="hr-grid">${CATS.map(c => card(c.id)).join("")}</div>
    <h3 class="hr-sub">🐰 Hasen</h3><div class="hr-grid">${BUNNIES.map(c => card(c.id)).join("")}</div>
    <h3 class="hr-sub">🐾 Tiere</h3><div class="hr-grid small">${HR_ANIMALS.map(card).join("")}</div></div>`}`;
  mpTop();
  say(`${r.names[i]}, such dir ${bdBunny() ? "deinen Hasen" : "deine Spielfigur"} aus!`);
}
/* Spielplan erzeugen: Leitern (unten → oben), Rutschen (oben → unten), Schatzkisten */
function bdMakeBoard(N) {
  const rowOf = f => Math.floor(f / BD_COLS), used = new Set([0, N - 1, N - 2]), links = {}, kind = {};
  const nL = Math.round(N / 12), nS = Math.round(N / 12);
  for (let t = 0, made = 0; t < 400 && made < nL; t++) {
    const a = R(2, N - 12), b = Math.min(N - 3, a + R(6, 14));
    if (used.has(a) || used.has(b) || rowOf(b) === rowOf(a)) continue;
    used.add(a); used.add(b); links[a] = b; kind[a] = "lad"; made++;
  }
  for (let t = 0, made = 0; t < 400 && made < nS; t++) {
    const a = R(9, N - 3), b = Math.max(1, a - R(6, 14));
    if (used.has(a) || used.has(b) || rowOf(b) === rowOf(a)) continue;
    used.add(a); used.add(b); links[a] = b; kind[a] = "sl"; made++;
  }
  const free = shuffle([...Array(N).keys()].filter(f => f > 2 && !used.has(f)));
  free.slice(0, Math.max(2, Math.round(N / 12))).forEach(f => (kind[f] = "chest"));
  return { N, rows: N / BD_COLS, links, kind };
}
const bdXY = f => { const r = Math.floor(f / BD_COLS), c = r % 2 === 0 ? f % BD_COLS : BD_COLS - 1 - (f % BD_COLS); return { c, r }; };
function bdStart() {
  hrReadNames();
  const s = bdSet(), r = hrPlayers();
  for (let i = 1; i < r.n; i++) if (s.pick.slice(0, i).includes(s.pick[i])) s.pick[i] = bdFigs().find(id => !s.pick.slice(0, r.n).includes(id));
  save();
  BD = { s, b: bdBunny() ? bnMakeBoard(s.len) : bdMakeBoard(s.len), pl: [...Array(r.n).keys()].map(i => ({ name: r.names[i], cls: r.cls[i], fig: s.pick[i], num: i + 1, c: HR_COLORS[i], pos: 0, ok: 0, all: 0, star: 0, car: 0 })), turn: 0, round: 1, tm: null, q: null, busy: false, hunter: bdBunny() && s.hunt !== false ? Math.round(s.len * 0.3) : -1, fox: bdBunny() && s.fox !== false ? Math.round(s.len * 0.55) : -1, foxBag: 0 };
  bdDraw(); bdReady();
  say(bdBunny() ? "Los geht's mit dem Hasen-Abenteuer! Hoppel, hoppel!" : "Los geht's mit dem Würfel-Abenteuer!");
}
function bdDraw() {
  const b = BD.b, cells = [];
  for (let vr = 0; vr < b.rows; vr++) for (let c = 0; c < BD_COLS; c++) {
    const r = b.rows - 1 - vr, f = r * BD_COLS + (r % 2 === 0 ? c : BD_COLS - 1 - c), k = b.kind[f];
    const bn = bdBunny(), cr = bn && b.car[f];
    const ic = f === 0 ? (bn ? "🌼" : "🚩") : f === b.N - 1 ? (bn ? "🏡" : "🏆") : k === "chest" ? "🎁" : k === "klee" ? "🍀" : "";
    cells.push(`<div class="bd-cell${(r + c) % 2 ? " alt" : ""}${f === 0 ? " bd-start" : f === b.N - 1 ? " bd-goal" : ""}${k ? " " + k : ""}" data-f="${f}"><span class="bd-n">${f === 0 ? "Start" : f === b.N - 1 ? "Ziel" : f}</span>${ic ? `<span class="bd-ic">${ic}</span>` : ""}${cr ? `<span class="bd-ic bn-car${cr > 1 ? " big" : ""}${b.eaten[f] ? " got" : ""}" id="bnC${f}">${cr > 1 ? "🥕🥕🥕" : "🥕"}</span>` : ""}</div>`);
  }
  const W = BD_COLS * 10, H = b.rows * 10, P = f => { const { c, r } = bdXY(f); return [c * 10 + 5, (b.rows - 1 - r) * 10 + 5]; };
  let svg = "";
  Object.entries(b.links).forEach(([a, to]) => {
    const [x1, y1] = P(+a), [x2, y2] = P(to);
    if (b.kind[a] === "bau") { // Hasenbau-Tunnel: unterirdisch (gestrichelt), Löcher an beiden Enden
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.2, my = (y1 + y2) / 2 - (x2 - x1) * 0.2, d = `M${x1} ${y1 + 2} Q${mx} ${my} ${x2} ${y2 + 2}`;
      svg += `<g class="bn-tun"><path d="${d}" class="o"/><path d="${d}" class="i"/><ellipse cx="${x1}" cy="${y1 + 2}" rx="2.8" ry="1.6" class="h"/><ellipse cx="${x2}" cy="${y2 + 2}" rx="2.8" ry="1.6" class="h"/><path d="M${x1 - 2.8} ${y1 + 2} q2.8 -2.2 5.6 0" class="m"/><path d="M${x2 - 2.8} ${y2 + 2} q2.8 -2.2 5.6 0" class="m"/></g>`;
    } else if (b.kind[a] === "lad") {
      const dx = x2 - x1, dy = y2 - y1, L = Math.hypot(dx, dy), nx = (-dy / L) * 1.7, ny = (dx / L) * 1.7, n = Math.max(2, Math.round(L / 3.2));
      svg += `<g class="bd-lad"><line x1="${x1 + nx}" y1="${y1 + ny}" x2="${x2 + nx}" y2="${y2 + ny}"/><line x1="${x1 - nx}" y1="${y1 - ny}" x2="${x2 - nx}" y2="${y2 - ny}"/>${[...Array(n).keys()].map(k => { const t = (k + 0.5) / n, x = x1 + dx * t, y = y1 + dy * t; return `<line x1="${x + nx}" y1="${y + ny}" x2="${x - nx}" y2="${y - ny}"/>`; }).join("")}</g>`;
    } else {
      const mx = (x1 + x2) / 2 + (y2 - y1) * 0.15, my = (y1 + y2) / 2 - (x2 - x1) * 0.15, d = `M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}`;
      svg += `<g class="bd-sl"><path d="${d}" class="o"/><path d="${d}" class="i"/><circle cx="${x2}" cy="${y2}" r="1.6"/></g>`;
    }
  });
  $("#gBody").innerHTML = `<div class="bd-scores" id="bdScores"></div><div class="bd-wrap" id="bdWrap"><div class="bd-board${bdBunny() ? " bn" : ""}" style="aspect-ratio:${BD_COLS}/${b.rows};grid-template-columns:repeat(${BD_COLS},1fr)">${cells.join("")}
    <svg class="bd-links" viewBox="0 0 ${W} ${H}" aria-hidden="true">${svg}</svg>
    ${BD.hunter >= 0 ? `<div class="bd-hunt" id="bdHunt">${BN_HUNTER}</div>` : ""}${BD.fox >= 0 ? `<div class="bd-hunt bd-fox" id="bdFox">${BN_FOX}<b class="bn-bag" id="bnBag"></b></div>` : ""}${BD.pl.map((p, i) => `<div class="bd-tok" id="bdTok${i}" style="--c:${p.c}">${racerHtml(p.fig, p.num)}</div>`).join("")}</div></div>
    <div id="bdPanel" class="hr-panel"></div>`;
  bdPlace(); bdScores();
}
function bdPlace(only) { // Figuren auf ihre Felder setzen (mehrere auf einem Feld: leicht versetzt)
  const b = BD.b;
  BD.pl.forEach((p, i) => {
    if (only !== undefined && only !== i) return;
    const t = $("#bdTok" + i); if (!t) return;
    const same = BD.pl.filter(q => q.pos === p.pos), k = same.indexOf(p), off = same.length > 1 ? (k - (same.length - 1) / 2) * 3.2 : 0;
    const { c, r } = bdXY(p.pos);
    t.style.left = ((c + 0.5) / BD_COLS) * 100 + off + "%";
    t.style.top = ((b.rows - 1 - r + 0.5) / b.rows) * 100 + off * 0.6 + "%";
    t.classList.toggle("on", i === BD.turn);
  });
  if (bdBunny()) bnPlaceHunter();
}
function bdFollow(i) { const t = $("#bdTok" + i), w = $("#bdWrap"); if (t && w) { const y = t.offsetTop - w.clientHeight / 2; w.scrollTo({ top: Math.max(0, y), behavior: "smooth" }); } }
function bdScores() {
  const el = $("#bdScores"); if (!el) return;
  el.innerHTML = BD.pl.map((p, i) => `<span class="bd-sc${i === BD.turn ? " on" : ""}" style="--c:${p.c}"><span class="hr-mini">${racerHtml(p.fig, p.num)}</span><b>${esc(p.name)}</b><small>Feld ${p.pos}${p.star ? ` · ⭐${p.star}` : ""}${bdBunny() ? ` · 🥕${p.car}` : ""}</small></span>`).join("");
}
function bdReady() {
  const p = BD.pl[BD.turn];
  gInfo(`Runde ${BD.round}`); bdScores(); bdPlace(); bdFollow(BD.turn);
  $("#bdPanel").innerHTML = `<div class="hr-turn" style="--c:${p.c}"><div class="hr-big">${racerHtml(p.fig, p.num)}</div><div><div class="muted">${BD.pl.length > 1 ? "Jetzt ist dran:" : "Bereit?"}</div><b>${esc(p.name)}</b><div class="muted">Klasse ${p.cls} · Feld ${p.pos}${hrLvl(p)}</div></div></div>${BD.hmsg ? `<div class="cr-note">${BD.hmsg}</div>` : ""}
    <button class="btn orange wide" data-gk="go">▶️ Aufgabe zeigen</button>`;
  if (BD.pl.length > 1) say(`${p.name} ist dran!`);
  BD.hmsg = "";
}
function bdAsk(rescue) {
  const p = BD.pl[BD.turn], q = (BD.q = hrTask(p.cls, BD.s.topic, p.easy)), t = q.t, lim = BD.s.limit;
  q.t0 = Date.now(); q.done = false; q.rescue = rescue === true; q.hunt = rescue === "hunt"; q.fox = rescue === "fox";
  $("#bdPanel").innerHTML = `${q.rescue ? `<div class="cr-note">🛝 Achtung, Rutsche! Richtig antworten – dann hältst du dich fest!</div>` : q.fox ? `<div class="cr-note bn-note"><span class="bn-hi bn-fx">${BN_FOX}</span> Der schlaue Fuchs will deine Karotten klauen! Richtig antworten – dann trickst du ihn aus${BD.foxBag ? ` und bekommst seine ${BD.foxBag} geklauten Karotten` : ""}!</div>` : q.hunt ? `<div class="cr-note bn-note"><span class="bn-hi">${BN_HUNTER}</span> Der Jäger ist ganz nah! Richtig antworten – dann versteckst du dich schnell hinter dem Busch!</div>` : ""}
    <div class="hr-who" style="--c:${p.c}"><span class="hr-mini">${racerHtml(p.fig, p.num)}</span> <b>${esc(p.name)}</b><span class="sp"></span>${lim ? `<b id="hrSec">${lim}</b> s` : ""}</div>
    ${lim ? `<div class="hr-time"><i id="hrBar"></i></div>` : ""}
    <div class="qcard"><button class="say-btn" data-gk="say" aria-label="Vorlesen">🔊</button><div class="qtext ${t.cls || ""}">${fracHtml(t.cls === "calc" ? t.q.replace(/\?/g, '<span class="qbox">?</span>') : t.q)}</div>${t.vis && t.vis.length < 1500 ? `<div class="race-vis">${t.vis}</div>` : ""}</div>
    <div class="opts ${q.big ? "big" : q.ot} n${q.opts.length}${q.ot === "word" && q.opts.some(o => o.length > 16) ? " long" : ""}">${q.opts.map((o, i) => `<button class="opt" data-gk="a:${i}">${fracHtml(esc(String(o)))}</button>`).join("")}</div>`;
  if (G.set.auto) say(t.say || plain(t.q));
  clearInterval(BD.tm);
  if (lim) {
    let last = lim;
    BD.tm = setInterval(() => {
      const rem = lim - (Date.now() - q.t0) / 1000, bar = $("#hrBar"), sec = $("#hrSec");
      if (bar) { bar.style.width = Math.max(0, (rem / lim) * 100) + "%"; bar.classList.toggle("low", rem < 4); }
      const c = Math.ceil(Math.max(0, rem)); if (sec) sec.textContent = c;
      if (c < last) { last = c; if (c > 0 && c <= 3) tone([880], "square", 0, 0.05, 0.04); }
      if (rem <= 0) bdAnswer(-1);
    }, 100);
  }
  $("#bdPanel").scrollIntoView({ behavior: "smooth", block: "start" });
}
function bdAnswer(i) {
  const q = BD.q;
  if (!q || q.done) return;
  q.done = true; clearInterval(BD.tm);
  const p = BD.pl[BD.turn], ok = i >= 0 && String(q.opts[i]) === String(q.ans);
  p.all++; if (ok) p.ok++;
  const lv = hrAdapt(p, ok);
  document.querySelectorAll("#bdPanel .opt").forEach((b, k) => { b.disabled = true; if (String(q.opts[k]) === String(q.ans)) b.classList.add("good"); else if (k === i) b.classList.add("bad"); });
  const sol = `Richtig ist: <b>${fracHtml(esc(String(q.ans)))}</b>`, add = h => { $("#bdPanel").insertAdjacentHTML("beforeend", h); const x = $("#bdPanel .btn.wide:last-of-type"); if (x) x.scrollIntoView({ behavior: "smooth", block: "nearest" }); };
  if (q.hunt) return bnHuntAnswer(ok, i, sol, lv, add);
  if (q.fox) return bnFoxAnswer(ok, i, sol, lv, add);
  if (q.rescue) { // Rettungs-Aufgabe auf der Rutsche
    if (ok) { sfx(true); say("Puh! Festgehalten!"); add(`<div class="hr-msg ok">💪 Puh! Du hast dich festgehalten!${lv}</div><button class="btn green wide" data-gk="next">Weiter ➡️</button>`); }
    else { tone([700, 600, 500, 400, 300, 220], "sine", 0.07, 0.12, 0.06); say("Huiii, runter!"); add(`<div class="hr-msg no">${i < 0 ? "⏰ Zeit um!" : "Schade!"} 🛝 Huiii – runter geht's! ${sol}${lv}</div>`); setTimeout(() => bdJump(BD.b.links[p.pos], "next"), 700); }
    return;
  }
  if (ok) { sfx(true); say(pick(["Richtig! Würfle!", "Super! Jetzt würfeln!", "Klasse! Würfle!"])); add(`<div class="hr-msg ok">🎉 Richtig! Jetzt darfst du würfeln!${lv}</div><button class="btn orange wide bd-rollbtn" data-gk="roll"><span class="bd-die" id="bdDie">${bdDie(6)}</span> Würfeln!</button>`); }
  else { tone([220], "triangle", 0, 0.2, 0.08); const st = p.pos <= 0; say(st ? "Schade. Du bleibst am Start." : bdBunny() ? "Schade. Ein Feld zurück." : "Schade. Ein Feld zurück, wie eine Schnecke."); add(`<div class="hr-msg no">${i < 0 ? "⏰ Zeit um!" : "Leider falsch."} ${sol}<br>${st ? "🐌 Du bleibst am Start." : "🐌 Du musst 1 Feld zurück."}${lv}</div><button class="btn green wide" data-gk="snail">${st ? "Weiter ➡️" : "🐌 1 Feld zurück"}</button>`); }
}
const BD_PIPS = { 1: [4], 2: [0, 8], 3: [0, 4, 8], 4: [0, 2, 6, 8], 5: [0, 2, 4, 6, 8], 6: [0, 2, 3, 5, 6, 8] };
const bdDie = n => [...Array(9).keys()].map(k => `<i${BD_PIPS[n].includes(k) ? ' class="p"' : ""}></i>`).join("");
function bdRoll() {
  if (BD.busy) return;
  BD.busy = true;
  const btn = $("#bdPanel .bd-rollbtn"); if (btn) btn.disabled = true;
  const die = $("#bdPanel #bdDie"), n = R(1, 6);
  let k = 0;
  const spin = setInterval(() => { if (die) die.innerHTML = bdDie(R(1, 6)); tone([300 + Math.random() * 400], "square", 0, 0.03, 0.03); if (++k >= 9) { clearInterval(spin); if (die) { die.innerHTML = bdDie(n); die.classList.add("done"); } say(String(n)); setTimeout(() => bdWalk(n), 500); } }, 80);
}
function bdWalk(n) { // Feld für Feld
  const p = BD.pl[BD.turn], i = BD.turn, goal = BD.b.N - 1;
  let left = n;
  const step = () => {
    if (BD.dead) return;
    if (left <= 0 || p.pos >= goal) return bdLand();
    p.pos++; left--;
    tone([520 + p.pos * 6], "triangle", 0, 0.08, 0.06);
    bdPlace(); bdFollow(i); bdScores();
    setTimeout(step, 260);
  };
  step();
}
function bdBack() { // falsch: 1 Feld zurück, ohne Leiter/Rutsche/Kiste
  const p = BD.pl[BD.turn];
  if (BD.busy) return;
  document.querySelectorAll('#bdPanel [data-gk="snail"]').forEach(b => b.remove());
  if (p.pos <= 0) return bdNext();
  BD.busy = true;
  p.pos--; tone([400, 330], "triangle", 0.1, 0.1, 0.06);
  bdPlace(); bdFollow(BD.turn); bdScores();
  setTimeout(() => { if (BD.dead) return; BD.busy = false; $("#bdPanel").insertAdjacentHTML("beforeend", `<button class="btn green wide" data-gk="next">Weiter ➡️</button>`); const x = $("#bdPanel .btn.green:last-of-type"); if (x) x.scrollIntoView({ behavior: "smooth", block: "nearest" }); }, 450);
}
function bdJump(to, then) { // Leiter / Rutsche / Rakete
  const p = BD.pl[BD.turn], t = $("#bdTok" + BD.turn);
  const dig = bdBunny() && BD.b.kind[p.pos] === "bau" && to > p.pos;
  if (t) t.classList.add("jump", ...(dig ? ["dig"] : []));
  p.pos = to; bdPlace(); bdScores();
  setTimeout(() => { if (t) t.classList.remove("jump", "dig"); bdFollow(BD.turn); if (BD.dead) return; if (then === "next") $("#bdPanel").insertAdjacentHTML("beforeend", `<button class="btn green wide" data-gk="next">Weiter ➡️</button>`); else bdLand(true); }, 900);
}
function bdLand(afterJump) {
  const p = BD.pl[BD.turn], b = BD.b, k = b.kind[p.pos], msg = (h, cls = "ok") => $("#bdPanel").insertAdjacentHTML("beforeend", `<div class="hr-msg ${cls}">${h}</div>`);
  BD.busy = false;
  const next = () => { $("#bdPanel").insertAdjacentHTML("beforeend", `<button class="btn green wide" data-gk="next">Weiter ➡️</button>`); const x = $("#bdPanel .btn.green:last-of-type"); if (x) x.scrollIntoView({ behavior: "smooth", block: "nearest" }); };
  if (p.pos >= b.N - 1) { msg(bdBunny() ? `🏡 <b>${esc(p.name)}</b> ist zu Hause bei der Hasenfamilie!` : `🏆 <b>${esc(p.name)}</b> ist im Ziel!`); setTimeout(bdEnd, 900); return; }
  if (bdBunny()) return bnLand(p, afterJump, msg, next);
  if (!afterJump && k === "lad") { msg("🪜 Eine Leiter – hoch geht's!"); tone([392, 494, 587, 698, 784], "sine", 0.08, 0.14, 0.08); say("Eine Leiter! Hoch geht's!"); return bdJump(b.links[p.pos]); }
  if (!afterJump && k === "sl") { tone([500, 380], "triangle", 0.12, 0.2, 0.07); say("Oh, eine Rutsche!"); return setTimeout(() => bdAsk(true), 700); }
  if (!afterJump && k === "chest") {
    const ev = pick(["rocket", "again", "star"]);
    tone([660, 880, 1100, 1320], "sine", 0.07, 0.16, 0.08);
    if (ev === "rocket") { msg("🎁 Schatzkiste: 🚀 <b>Rakete!</b> 3 Felder vor!"); say("Rakete! Drei Felder vor!"); return bdJump(Math.min(b.N - 1, p.pos + 3)); }
    if (ev === "again") { document.querySelectorAll("#bdPanel .bd-rollbtn").forEach(e => e.remove()); msg("🎁 Schatzkiste: 🎲 <b>Du darfst nochmal würfeln!</b>"); say("Du darfst nochmal würfeln!"); $("#bdPanel").insertAdjacentHTML("beforeend", `<button class="btn orange wide bd-rollbtn" data-gk="roll"><span class="bd-die" id="bdDie">${bdDie(6)}</span> Nochmal würfeln!</button>`); return; }
    p.star++; bdScores(); msg("🎁 Schatzkiste: ⭐ <b>Ein Stern für dich!</b>"); say("Ein Stern für dich!"); confetti(12);
  }
  next();
}
function bdNext() {
  BD.turn++;
  if (BD.turn >= BD.pl.length) { BD.turn = 0; BD.round++; if (bdBunny()) bnHunterMove(); }
  bdReady();
}
function bdEnd() {
  if (!BD || BD.over) return;
  BD.over = true;
  const bn = bdBunny(), order = BD.pl.slice().sort((a, b) => b.pos - a.pos || (bn ? b.car - a.car : b.star - a.star) || b.ok - a.ok), w = order[0];
  const text = BD.pl.length === 1 ? `Geschafft, ${w.name}! Im Ziel nach ${BD.round} Runden.` : `${w.name} gewinnt das ${bn ? "Hasen" : "Würfel"}-Abenteuer!`;
  const cmax = Math.max(...BD.pl.map(p => p.car)), cbest = BD.pl.filter(p => p.car === cmax);
  gInfo("🏆 Ziel");
  $("#bdPanel").innerHTML = `<div class="card hr-end"><div style="font-size:54px">🏆</div><b class="hr-wtext">${esc(text)}</b>
    ${order.map((p, k) => `<div class="hr-row" style="--c:${p.c}"><span class="hr-med">${["🥇", "🥈", "🥉", "4."][k]}</span><span class="hr-ra">${racerHtml(p.fig, p.num)}</span><b class="sp">${esc(p.name)}</b><span class="muted">${p.pos >= BD.b.N - 1 ? "Ziel" : "Feld " + p.pos}${p.star ? ` · ⭐${p.star}` : ""}${bn ? ` · 🥕${p.car}` : ""} · ✅ ${p.ok}/${p.all}</span></div>`).join("")}
    ${bn && cmax > 0 ? `<div class="cr-pitbest">🥕 Meiste Karotten: <b>${cbest.map(p => esc(p.name)).join(" und ")}</b> mit ${cmax}</div>` : ""}
    <div class="padbar"><button class="btn orange" data-gk="again">🔄 Nochmal</button><button class="btn ghost" data-gk="setup">⚙️ Ändern</button><button class="btn green" data-act="game-close">Fertig</button></div></div>`;
  $("#bdPanel").scrollIntoView({ behavior: "smooth", block: "start" });
  confetti(40); fanfare(); say(text);
}
function bdOn(k) {
  const ix = String(k).indexOf(":"), cmd = ix < 0 ? k : k.slice(0, ix), v = ix < 0 ? "" : k.slice(ix + 1);
  const s = bdSet(), r = hrPlayers();
  if (!BD) {
    if (cmd === "choose") { if (BD_PICK >= 0) { s.pick[BD_PICK] = v; save(); tone([660, 880], "sine", 0.08, 0.12, 0.06); const nm = racerName(v); if (nm) say(nm + "!"); } return bdSetup(); }
    if (cmd === "pickback") return bdSetup();
    if (["n", "pick", "lim", "top", "len"].includes(cmd)) hrReadNames();
    if (cmd === "n") { r.n = Number(v); save(); return bdSetup(); }
    if (cmd === "pick") return bdPicker(Number(v));
    if (cmd === "lim") { s.limit = Number(v); save(); return bdSetup(); }
    if (cmd === "top") { s.topic = v; save(); return bdSetup(); }
    if (cmd === "len") { s.len = Number(v); save(); return bdSetup(); }
    if (cmd === "fox" || cmd === "hunt") { hrReadNames(); s[cmd] = v === "1"; save(); return bdSetup(); }
    if (cmd === "start") return bdStart();
    return;
  }
  if (cmd === "go") return bdAsk();
  if (cmd === "a") return bdAnswer(Number(v));
  if (cmd === "say" && BD.q) return say(BD.q.t.say || plain(BD.q.t.q));
  if (cmd === "roll") return bdRoll();
  if (cmd === "snail") return bdBack();
  if (cmd === "doc") return v === "" ? bnDoc() : bnDocTap(Number(v));
  if (cmd === "next") { if (BD.busy || BD.over) return; return bdNext(); }
  if (cmd === "again") { clearInterval(BD.tm); BD.dead = true; return bdStart(); }
  if (cmd === "setup") return bdSetup();
}

/* ======================= 🃏 MEMORY FÜR MEHRERE =======================
   Abwechselnd 2 Karten aufdecken; Paar gefunden → Paar gehört dir und du bist nochmal dran.
   Karten-Arten: gleiche Bilder, Bild ↔ Wort, Reime, Rechnung ↔ Ergebnis (Klasse wählbar), Englisch (Bild ↔ englisches Wort).
   8/10/12 Paare. Allein: zählt die Züge. G.set.mmemo {type, pairs, cls}. */
let MM = null;
const MM_TYPES = [["bild", "🖼️ Gleiche Bilder"], ["wort", "🔤 Bild und Wort"], ["reim", "🎵 Reime"], ["rech", "➕ Rechnen"], ["engl", "🇬🇧 Englisch"]];
function mmSet() {
  const s = (G.set.mmemo = G.set.mmemo || {}), p = P();
  s.type = s.type || (p && p.cls <= 1 ? "bild" : "rech"); s.pairs = s.pairs || 8; s.cls = s.cls || (p ? p.cls : 1);
  return s;
}
function startMMemo() { mpOpen("mmemo", "🃏 Memory für mehrere", mmOn); GAME.stop = () => { if (MM) clearTimeout(MM.tmo); }; mmSetup(); }
function mmSetup() {
  const s = mmSet(), r = hrPlayers();
  if (MM) clearTimeout(MM.tmo);
  MM = null; gInfo("");
  $("#gBody").innerHTML = `<div class="hr-setup">
    <div class="card"><b>👥 Wie viele spielen mit?</b>${mpSeg([1, 2, 3, 4], r.n, "n")}</div>
    <div class="card"><b>✏️ Namen</b>${[...Array(r.n).keys()].map(i => `<div class="hr-pl" style="--c:${HR_COLORS[i]}"><span class="mm-dot">${i + 1}</span><input class="textin hr-name" id="hrName${i}" maxlength="14" value="${esc(r.names[i])}" autocomplete="off" onfocus="this.select()"></div>`).join("")}</div>
    <div class="card"><b>🃏 Welche Karten?</b>${mpSeg(MM_TYPES.map(t => t[0]), s.type, "type", v => MM_TYPES.find(t => t[0] === v)[1])}
      ${s.type === "rech" ? `<div class="muted" style="margin-top:10px">Rechnen für Klasse:</div>${mpSeg([1, 2, 3, 4, 5, 6], s.cls, "cls", v => "Kl. " + v)}` : ""}</div>
    <div class="card"><b>🔢 Wie viele Paare?</b>${mpSeg([8, 10, 12], s.pairs, "pairs", v => `${v} Paare`)}</div>
    <div class="muted" style="margin:4px 2px 12px">Deckt abwechselnd 2 Karten auf. Passen sie zusammen, gehört das Paar dir – und du bist nochmal dran! Wer am Ende die meisten Paare hat, gewinnt.</div>
    <button class="btn green wide" data-gk="start">🃏 Spiel starten!</button></div>`;
}
function mmMath(cls) { // Rechnung ↔ Ergebnis, Ergebnis eindeutig
  const pm = (a, b) => (Math.random() < 0.5 ? [`${a} + ${b}`, a + b] : [`${a + b} − ${b}`, a]);
  if (cls === 1) { const a = R(1, 10), b = R(1, 10); return pm(a, b); }
  if (cls === 2) { if (Math.random() < 0.5) { const a = R(2, 10), b = R(2, 5); return [`${a} · ${b}`, a * b]; } const a = R(11, 60), b = R(5, 39); return pm(a, b); }
  if (cls === 3) { const a = R(2, 10), b = R(2, 10); return Math.random() < 0.5 ? [`${a} · ${b}`, a * b] : [`${a * b} : ${a}`, b]; }
  if (cls === 4) { const r = Math.random(); if (r < 0.35) { const a = R(11, 25), b = R(3, 9); return [`${a} · ${b}`, a * b]; } if (r < 0.7) { const a = R(3, 9), b = R(11, 30); return [`${a * b} : ${a}`, b]; } const a = R(120, 600), b = R(50, 390); return pm(a, b); }
  if (cls === 5) { const r = Math.random(); if (r < 0.35) { const a = R(2, 15); return [`${a}²`, a * a]; } if (r < 0.7) { const a = R(12, 40), b = R(11, 19); return [`${a} · ${b}`, a * b]; } const a = R(2, 9), b = R(2, 9), c = R(2, 20); return [`${a} · ${b} + ${c}`, a * b + c]; }
  const r = Math.random();
  if (r < 0.35) { const a = R(-12, 12) || 4, b = R(-12, 12) || -5; return [`${a < 0 ? "(" + a + ")" : a} + ${b < 0 ? "(" + b + ")" : b}`.replace(/-/g, "−"), a + b]; }
  if (r < 0.7) { const p = pick([10, 20, 25, 50]), base = pick([40, 60, 80, 120, 200, 300]); return [`${p} % von ${base}`, (p * base) / 100]; }
  const a = R(2, 9), b = R(2, 9), c = R(1, 9); return [`(${a} + ${c}) · ${b}`, (a + c) * b];
}
function mmCards(s) {
  const n = s.pairs, pairs = [];
  if (s.type === "rech") {
    const seen = new Set();
    for (let t = 0; t < 500 && pairs.length < n; t++) { const [q, a] = mmMath(s.cls), as = fmtN(a).replace("-", "−"); if (seen.has(as)) continue; seen.add(as); pairs.push([{ h: q, cls: "calc", say: q + " =" }, { h: as, cls: "num", say: as }]); }
  } else if (s.type === "reim") {
    sample(RM, Math.min(n, RM.length)).forEach(([a, b]) => pairs.push([{ h: `<span class="mm-e">${a.e}</span><span class="mm-w">${esc(a.w)}</span>`, say: a.w }, { h: `<span class="mm-e">${b.e}</span><span class="mm-w">${esc(b.w)}</span>`, say: b.w }]));
  } else if (s.type === "engl") {
    const seen = new Set(), src = shuffle(ENW.filter(w => w.en.length <= 12));
    for (const w of src) { if (pairs.length >= n) break; if (seen.has(w.e) || seen.has(w.en)) continue; seen.add(w.e); seen.add(w.en); pairs.push([{ h: `<span class="mm-e big">${w.e}</span>`, say: "" }, { h: `<span class="mm-w">${esc(w.en)}</span>`, say: `[en:${w.en}]` }]); }
  } else {
    const seen = new Set(), src = shuffle(ALLW.filter(w => w.w.length <= 11 && !w.e.includes("\u200d") && w.cat !== "laender"));
    for (const w of src) { if (pairs.length >= n) break; if (seen.has(w.e) || seen.has(w.w)) continue; seen.add(w.e); seen.add(w.w);
      pairs.push(s.type === "bild" ? [{ h: `<span class="mm-e big">${w.e}</span>`, say: w.w }, { h: `<span class="mm-e big">${w.e}</span>`, say: w.w }] : [{ h: `<span class="mm-e big">${w.e}</span>`, say: "" }, { h: `<span class="mm-w">${esc(w.w)}</span>`, say: w.w }]); }
  }
  return shuffle(pairs.flatMap((p, k) => p.map(c => ({ ...c, k, open: false, got: -1 }))));
}
function mmStart() {
  hrReadNames();
  const s = mmSet(), r = hrPlayers(), cards = mmCards(s);
  MM = { s, cards, pl: [...Array(r.n).keys()].map(i => ({ name: r.names[i], c: HR_COLORS[i], n: 0 })), turn: 0, sel: [], lock: false, moves: 0, run: 0, tmo: null };
  $("#gBody").innerHTML = `<div class="bd-scores" id="mmScores"></div><div class="mm-grid${s.type === "rech" ? " rech" : ""}" id="mmGrid" style="grid-template-columns:repeat(4,1fr)">${cards.map((c, i) => `<button class="mm-card" data-gk="c:${i}" id="mmC${i}" aria-label="Karte ${i + 1}"><span class="mm-in"><span class="mm-back">❓</span><span class="mm-front ${c.cls || ""}">${c.h}</span></span></button>`).join("")}</div><div class="hr-msg" id="mmMsg"></div>`;
  mmScores(); mmTurnMsg();
  say(MM.pl.length > 1 ? `${MM.pl[0].name} fängt an!` : "Finde alle Paare!");
}
function mmScores() {
  const el = $("#mmScores"); if (!el) return;
  el.innerHTML = MM.pl.length === 1 ? `<span class="bd-sc on" style="--c:${MM.pl[0].c}"><b>${esc(MM.pl[0].name)}</b><small>🃏 ${MM.pl[0].n} Paare · ${MM.moves} Züge</small></span>`
    : MM.pl.map((p, i) => `<span class="bd-sc${i === MM.turn ? " on" : ""}" style="--c:${p.c}"><b>${esc(p.name)}</b><small>🃏 ${p.n} ${p.n === 1 ? "Paar" : "Paare"}</small></span>`).join("");
}
function mmTurnMsg(t) {
  const m = $("#mmMsg"), p = MM.pl[MM.turn];
  if (m) m.innerHTML = t || (MM.pl.length > 1 ? `<span style="color:${p.c}">➡️ <b>${esc(p.name)}</b> ist dran</span>` : "");
}
function mmFlip(i) {
  const c = MM.cards[i];
  if (!c || MM.lock || c.open || c.got >= 0) return;
  c.open = true; MM.sel.push(i);
  $("#mmC" + i).classList.add("open");
  tone([700], "sine", 0, 0.06, 0.05);
  if (c.say) say(c.say);
  if (MM.sel.length < 2) return;
  MM.moves++;
  const [a, b] = MM.sel.map(k => MM.cards[k]), p = MM.pl[MM.turn];
  MM.lock = true;
  if (a.k === b.k) {
    p.n++; MM.run++;
    MM.sel.forEach(k => { MM.cards[k].got = MM.turn; const el = $("#mmC" + k); el.classList.add("got"); el.style.setProperty("--c", p.c); });
    MM.sel = [];
    tone([523, 659, 784], "sine", 0.08, 0.15, 0.08);
    mmScores();
    if (MM.cards.every(x => x.got >= 0)) { mmTurnMsg("🎉 Alle Paare gefunden!"); return setTimeout(mmEnd, 700); }
    mmTurnMsg(`<span style="color:${p.c}">🎉 Ein Paar für <b>${esc(p.name)}</b>!${MM.pl.length > 1 ? " Du bist nochmal dran." : ""}</span>`);
    setTimeout(() => { say(pick(["Ein Paar!", "Super, ein Paar!", "Toll gefunden!"]) + (MM.pl.length > 1 ? ` ${p.name}, nochmal!` : "")); }, 450);
    MM.lock = false;
  } else {
    MM.run = 0;
    MM.tmo = setTimeout(() => {
      MM.sel.forEach(k => { MM.cards[k].open = false; $("#mmC" + k).classList.remove("open"); });
      MM.sel = []; MM.lock = false;
      MM.turn = (MM.turn + 1) % MM.pl.length;
      mmScores(); mmTurnMsg();
      if (MM.pl.length > 1) say(`${MM.pl[MM.turn].name} ist dran!`);
    }, 1500);
  }
}
function mmEnd() {
  const order = MM.pl.slice().sort((a, b) => b.n - a.n), best = order[0].n, win = order.filter(p => p.n === best).map(p => p.name);
  const text = MM.pl.length === 1 ? `Super, ${MM.pl[0].name}! Alle Paare in ${MM.moves} Zügen gefunden.` : win.length > 1 ? `Unentschieden! ${win.join(" und ")} haben gleich viele Paare!` : `${win[0]} gewinnt mit ${best} Paaren!`;
  let place = 0;
  gInfo("🏆");
  $("#gBody").insertAdjacentHTML("beforeend", `<div class="card hr-end" id="mmEnd"><div style="font-size:54px">🏆</div><b class="hr-wtext">${esc(text)}</b>
    ${MM.pl.length > 1 ? order.map((p, k) => { if (k && p.n !== order[k - 1].n) place = k; return `<div class="hr-row" style="--c:${p.c}"><span class="hr-med">${["🥇", "🥈", "🥉", "4."][place]}</span><b class="sp">${esc(p.name)}</b><span class="muted">🃏 ${p.n} ${p.n === 1 ? "Paar" : "Paare"}</span></div>`; }).join("") : ""}
    <div class="padbar"><button class="btn orange" data-gk="again">🔄 Nochmal</button><button class="btn ghost" data-gk="setup">⚙️ Ändern</button><button class="btn green" data-act="game-close">Fertig</button></div></div>`);
  $("#mmEnd").scrollIntoView({ behavior: "smooth", block: "start" });
  confetti(40); fanfare(); say(text);
}
function mmOn(k) {
  const ix = String(k).indexOf(":"), cmd = ix < 0 ? k : k.slice(0, ix), v = ix < 0 ? "" : k.slice(ix + 1);
  const s = mmSet(), r = hrPlayers();
  if (!MM) {
    if (["n", "type", "pairs", "cls"].includes(cmd)) hrReadNames();
    if (cmd === "n") { r.n = Number(v); save(); return mmSetup(); }
    if (cmd === "type") { s.type = v; save(); return mmSetup(); }
    if (cmd === "pairs") { s.pairs = Number(v); save(); return mmSetup(); }
    if (cmd === "cls") { s.cls = Number(v); save(); return mmSetup(); }
    if (cmd === "start") return mmStart();
    return;
  }
  if (cmd === "c") return mmFlip(Number(v));
  if (cmd === "again") { clearTimeout(MM.tmo); return mmStart(); }
  if (cmd === "setup") return mmSetup();
}
