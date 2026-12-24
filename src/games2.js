/* ======================= WEITERE MINI-SPIELE (1.15) ======================= */
const kidEmo = () => (P() ? P().av : "🙂");

/* ---------- Rechen-Rennen (Lernspiel): so viele Aufgaben wie möglich in 60 Sekunden ---------- */
function gRace(body) {
  const cls = P() ? P().cls : 1;
  const units = UNITS.filter(u => (u.area === "rech" || u.area === "zahl") && u.cls === cls);
  const next = () => {
    for (let k = 0; k < 40; k++) {
      let ts; try { ts = pick(units).gen(); } catch (e) { continue; }
      const t = ts.find(x => x.type === "num" && Number.isInteger(Number(x.a)) && !x.neg && !x.dec && plain(x.q).length < 48 && !x.autoSay);
      if (t) return t;
    }
    return calc(R(2, 9), "·", R(2, 9));
  };
  let t = next(), score = 0, time = 60;
  const draw = () => {
    const a = Number(t.a), opts = shuffle([a, ...nearNums(a, () => a + pick([-10, -3, -2, -1, 1, 2, 3, 10]), 0)]);
    body.innerHTML = `<div class="qcard"><div class="qtext ${t.cls || ""}">${fracHtml(t.q.replace(/\?/g, '<span class="qbox">?</span>'))}</div>${t.vis ? `<div class="race-vis">${t.vis}</div>` : ""}</div>
      <div class="opts big n4">${opts.map(o => `<button class="opt" data-gk="${o}">${fmtN(o)}</button>`).join("")}</div>`;
    gInfo(`⏱ ${time} · ✅ ${score}`);
  };
  GAME.on = (k, el) => {
    if (Number(k) === Number(t.a)) { score++; tone([660, 990], "sine", 0.06, 0.12, 0.08); t = next(); draw(); }
    else { el.classList.add("bad"); el.disabled = true; tone([220], "triangle", 0, 0.15, 0.08); }
  };
  draw();
  const tm = setInterval(() => { time--; gInfo(`⏱ ${time} · ✅ ${score}`); if (time <= 0) gameOver(`Zeit um! Du hast ${score} Aufgaben richtig gerechnet!`, score, score); }, 1000);
  GAME.stop = () => clearInterval(tm);
  say("Rechne so schnell du kannst!");
}

/* ---------- Tic-Tac-Toe gegen Lumi ---------- */
const LINES3 = [[0, 1, 2], [3, 4, 5], [6, 7, 8], [0, 3, 6], [1, 4, 7], [2, 5, 8], [0, 4, 8], [2, 4, 6]];
function gTTT(body) {
  const b = Array(9).fill(null), me = kidEmo(), lu = "🦉";
  let busy = false;
  const win = (p) => LINES3.some(l => l.every(i => b[i] === p));
  const draw = (msg) => {
    body.innerHTML = `<div class="g-msg">${msg || "Du bist " + me + ". Mach drei in eine Reihe!"}</div><div class="ttt">${b.map((v, i) => `<button class="ttt-c" data-gk="${i}">${v === "k" ? me : v === "l" ? lu : ""}</button>`).join("")}</div>`;
  };
  const aiMove = () => {
    const free = b.map((v, i) => (v ? -1 : i)).filter(i => i >= 0);
    const tryWin = p => free.find(i => { b[i] = p; const w = win(p); b[i] = null; return w; });
    let m = tryWin("l");
    if (m === undefined && Math.random() < 0.85) m = tryWin("k");
    if (m === undefined && !b[4] && Math.random() < 0.7) m = 4;
    if (m === undefined) m = pick(free);
    b[m] = "l";
  };
  const end = () => {
    if (win("k")) { draw(`🎉 Du hast gewonnen!`); setTimeout(() => gameOver("Super! Du hast Lumi besiegt!", 3), 600); return true; }
    if (win("l")) { draw(`🦉 Lumi hat gewonnen.`); setTimeout(() => gameOver("Lumi hat diesmal gewonnen. Nochmal?", 0), 600); return true; }
    if (b.every(Boolean)) { draw(`🤝 Unentschieden!`); setTimeout(() => gameOver("Unentschieden – gut gespielt!", 2), 600); return true; }
    return false;
  };
  GAME.on = k => {
    const i = Number(k);
    if (busy || b[i] || win("k") || win("l")) return;
    b[i] = "k"; tone([700], "sine", 0, 0.08, 0.05); draw();
    if (end()) return;
    busy = true;
    setTimeout(() => { aiMove(); tone([500], "sine", 0, 0.08, 0.05); busy = false; draw(); end(); }, 500);
  };
  if (Math.random() < 0.5) { aiMove(); }
  draw();
}

/* ---------- Wort-Detektiv (Lernspiel): Buchstaben raten ---------- */
function wordPool() {
  const cls = P() ? P().cls : 1, ok = w => /^[A-ZÄÖÜ][a-zäöü]+$/.test(w);
  const pool = cls <= 2 ? SHORTW.filter(x => ok(x.w)) : ALLW.filter(x => ok(x.w) && x.w.length >= (cls >= 5 ? 6 : 4) && x.w.length <= (cls <= 4 ? 8 : 13) && ["der", "die", "das"].includes(x.art));
  return pool.length > 10 ? pool : SHORTW;
}
function gHang(body) {
  const words = sample(wordPool(), 5);
  let wi = 0, score = 0, guessed = new Set(), lives = 6, busy = false;
  const W = () => words[wi].w.toUpperCase();
  const draw = (msg) => {
    const w = W();
    body.innerHTML = `<div class="hang-top"><span class="v-emo" style="font-size:64px">${words[wi].e}</span><div class="hang-lives">${"🌸".repeat(lives)}${"🥀".repeat(6 - lives)}</div></div>
      <div class="hang-word">${[...w].map(c => `<span>${guessed.has(c) ? c : ""}</span>`).join("")}</div>
      <div class="g-msg">${msg || `Wort ${wi + 1} von 5 – welche Buchstaben hat das Wort?`}</div>
      <div class="kbd">${[..."ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÜ"].map(c => `<button data-gk="${c}" ${guessed.has(c) ? "disabled" : ""} class="${guessed.has(c) ? (w.includes(c) ? "hit" : "miss") : ""}">${c}</button>`).join("")}</div>`;
    gInfo(`✅ ${score} / 5`);
  };
  const nextWord = () => { wi++; guessed = new Set(); lives = 6; busy = false; if (wi >= 5) gameOver(`Du hast ${score} von 5 Wörtern gefunden!`, score, score * 3); else draw(); };
  GAME.on = k => {
    if (busy || guessed.has(k)) return;
    guessed.add(k);
    const w = W();
    if (w.includes(k)) {
      tone([700, 900], "sine", 0.05, 0.1, 0.06);
      if ([...w].every(c => guessed.has(c))) { score++; busy = true; draw(`🎉 Richtig: ${words[wi].w}!`); say(words[wi].w); setTimeout(nextWord, 1400); return; }
    } else {
      lives--; tone([240], "triangle", 0, 0.15, 0.06);
      if (lives <= 0) { busy = true; [...w].forEach(c => guessed.add(c)); draw(`Das Wort war: ${words[wi].w}`); say(words[wi].w); setTimeout(nextWord, 1800); return; }
    }
    draw();
  };
  draw();
  say("Finde das Wort! Tippe auf Buchstaben.");
}

/* ---------- Hamster hauen ---------- */
function gMole(body) {
  let score = 0, time = 40, up = -1, kind = "", alive = true, timer = null;
  const draw = () => {
    body.innerHTML = `<div class="g-msg">Tippe auf die Hamster 🐹 – aber nicht auf den Hasen 🐰!</div><div class="mole">${[...Array(9)].map((_, i) => `<button class="mole-h ${i === up ? "up" : ""}" data-gk="${i}">${i === up ? kind : ""}</button>`).join("")}</div>`;
    gInfo(`⏱ ${time} · 🐹 ${score}`);
  };
  const pop = () => {
    if (!alive) return;
    let n; do { n = R(0, 8); } while (n === up);
    up = n; kind = Math.random() < 0.18 ? "🐰" : "🐹"; draw();
    const stay = Math.max(450, 1000 - score * 15);
    timer = setTimeout(() => { up = -1; draw(); timer = setTimeout(pop, 250); }, stay);
  };
  GAME.on = k => {
    if (Number(k) !== up) return;
    clearTimeout(timer);
    if (kind === "🐹") { score++; tone([880, 1100], "square", 0.04, 0.08, 0.05); } else { score = Math.max(0, score - 2); tone([200], "triangle", 0, 0.2, 0.08); toast("Oh nein, das war der Hase! −2"); }
    up = -1; draw(); timer = setTimeout(pop, 300);
  };
  draw(); pop();
  const tm = setInterval(() => { time--; gInfo(`⏱ ${time} · 🐹 ${score}`); if (time <= 0) gameOver(`Zeit um! Du hast ${score} Hamster erwischt!`, score); }, 1000);
  GAME.stop = () => { alive = false; clearInterval(tm); clearTimeout(timer); };
}

/* ---------- Buchstaben-Salat (Lernspiel): Wort aus durcheinander gewürfelten Buchstaben ---------- */
function gScramble(body) {
  const words = sample(wordPool().filter(x => x.w.length <= 9), 6);
  let wi = 0, score = 0, tiles = [], built = [], busy = false;
  const setup = () => {
    busy = false;
    const w = words[wi].w.toUpperCase();
    let t; do { t = shuffle([...w]); } while (t.join("") === w && w.length > 1);
    tiles = t.map((c, i) => ({ c, i, used: false })); built = [];
  };
  const draw = (msg) => {
    const w = words[wi].w.toUpperCase();
    body.innerHTML = `<div class="hang-top"><span class="v-emo" style="font-size:64px">${words[wi].e}</span></div>
      <div class="hang-word">${[...w].map((_, i) => `<span>${built[i] ? built[i].c : ""}</span>`).join("")}</div>
      <div class="g-msg">${msg || `Wort ${wi + 1} von 6 – tippe die Buchstaben in der richtigen Reihenfolge.`}</div>
      <div class="scr">${tiles.map(t => `<button data-gk="t${t.i}" ${t.used ? "disabled" : ""}>${t.c}</button>`).join("")}</div>
      <div class="padbar"><button class="btn ghost small" data-gk="del">⌫ Zurück</button><button class="btn ghost small" data-gk="skip">⏭️ Überspringen</button></div>`;
    gInfo(`✅ ${score} / 6`);
  };
  const next = () => { wi++; if (wi >= 6) gameOver(`Du hast ${score} von 6 Wörtern richtig gelegt!`, score, score * 3); else { setup(); draw(); } };
  GAME.on = k => {
    if (busy) return; // Wort ist schon fertig, gleich kommt das nächste
    const w = words[wi].w.toUpperCase();
    if (k === "del") { const t = built.pop(); if (t) t.used = false; draw(); return; }
    if (k === "skip") { busy = true; draw(`Das Wort war: ${words[wi].w}`); say(words[wi].w); setTimeout(next, 1500); return; }
    const t = tiles[Number(k.slice(1))];
    if (!t || t.used) return;
    t.used = true; built.push(t); tone([700], "sine", 0, 0.06, 0.04);
    if (built.length === w.length) {
      if (built.map(x => x.c).join("") === w) { score++; busy = true; draw(`🎉 Richtig: ${words[wi].w}!`); say(words[wi].w); tone([660, 880, 1100]); setTimeout(next, 1300); return; }
      busy = true; draw("Fast! Versuch es nochmal."); tone([240], "triangle", 0, 0.15, 0.06);
      setTimeout(() => { busy = false; tiles.forEach(x => (x.used = false)); built = []; draw(); }, 900);
      return;
    }
    draw();
  };
  setup(); draw();
  say("Bring die Buchstaben in die richtige Reihenfolge!");
}

/* ---------- Farben-Melodie: Reihenfolge merken ---------- */
function gSimon(body) {
  const C = [["#f2554f", 330], ["#3a9cff", 440], ["#5ec94d", 554], ["#ffbf1f", 660]];
  const seq = [];
  let pos = 0, busy = true, alive = true, timers = [];
  const draw = (lit = -1, msg = "") => {
    body.innerHTML = `<div class="g-msg">${msg || (busy ? "Schau und hör gut zu …" : "Jetzt du! Tippe die Farben nach.")}</div><div class="simon">${C.map(([c], i) => `<button class="sim ${lit === i ? "lit" : ""}" style="background:${c}" data-gk="${i}"></button>`).join("")}</div>`;
    gInfo(`Länge: ${seq.length}`);
  };
  const play = () => {
    busy = true; pos = 0; seq.push(R(0, 3)); draw();
    seq.forEach((n, k) => {
      timers.push(setTimeout(() => { if (!alive) return; draw(n); tone([C[n][1]], "sine", 0, 0.35, 0.1); }, 700 + k * 650));
      timers.push(setTimeout(() => { if (!alive) return; draw(); }, 1050 + k * 650));
    });
    timers.push(setTimeout(() => { busy = false; if (alive) draw(); }, 800 + seq.length * 650));
  };
  GAME.on = k => {
    if (busy) return;
    const n = Number(k);
    tone([C[n][1]], "sine", 0, 0.25, 0.1); draw(n); setTimeout(() => alive && !busy && draw(), 200);
    if (n !== seq[pos]) { busy = true; tone([150], "sawtooth", 0, 0.4, 0.06); gameOver(`Du hast dir ${seq.length - 1} Farben gemerkt!`, seq.length - 1); return; }
    pos++;
    if (pos === seq.length) { busy = true; draw(-1, "🎉 Richtig! Es wird länger …"); timers.push(setTimeout(play, 900)); }
  };
  play();
  GAME.stop = () => { alive = false; timers.forEach(clearTimeout); };
}

/* ---------- Vier gewinnt gegen Lumi ---------- */
function gFour(body) {
  const COLS = 7, ROWS = 6, g = Array.from({ length: ROWS }, () => Array(COLS).fill(0));
  let busy = false;
  const drop = (c, p) => { for (let r = ROWS - 1; r >= 0; r--) if (!g[r][c]) { g[r][c] = p; return r; } return -1; };
  const undrop = c => { for (let r = 0; r < ROWS; r++) if (g[r][c]) { g[r][c] = 0; return; } };
  const wins = p => {
    for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) for (const [dr, dc] of [[0, 1], [1, 0], [1, 1], [1, -1]]) {
      let k = 0; while (k < 4 && g[r + dr * k] && g[r + dr * k][c + dc * k] === p) k++;
      if (k === 4) return true;
    }
    return false;
  };
  const free = () => [...Array(COLS).keys()].filter(c => !g[0][c]);
  const draw = msg => {
    body.innerHTML = `<div class="g-msg">${msg || "Du bist 🔴, Lumi ist 🟡. Tippe auf eine Spalte!"}</div><div class="four">${g.map(row => row.map((v, c) => `<button class="four-c" data-gk="${c}">${v === 1 ? "🔴" : v === 2 ? "🟡" : ""}</button>`).join("")).join("")}</div>`;
  };
  const ai = () => {
    const fs = free();
    for (const c of fs) { drop(c, 2); const w = wins(2); undrop(c); if (w) return c; }
    if (Math.random() < 0.85) for (const c of fs) { drop(c, 1); const w = wins(1); undrop(c); if (w) return c; }
    const safe = fs.filter(c => { drop(c, 2); const ok = !free().some(c2 => { drop(c2, 1); const w = wins(1); undrop(c2); return w; }); undrop(c); return ok; });
    const pool = safe.length ? safe : fs;
    pool.sort((a, b) => Math.abs(3 - a) - Math.abs(3 - b));
    return Math.random() < 0.6 ? pool[0] : pick(pool);
  };
  const end = () => {
    if (wins(1)) { draw("🎉 Vier in einer Reihe – du hast gewonnen!"); setTimeout(() => gameOver("Super! Du hast Lumi bei Vier gewinnt besiegt!", 3), 700); return true; }
    if (wins(2)) { draw("🦉 Lumi hat vier in einer Reihe."); setTimeout(() => gameOver("Lumi hat diesmal gewonnen. Nochmal?", 0), 700); return true; }
    if (!free().length) { draw("🤝 Unentschieden!"); setTimeout(() => gameOver("Unentschieden – gut gespielt!", 2), 700); return true; }
    return false;
  };
  GAME.on = k => {
    const c = Number(k);
    if (busy || g[0][c] || wins(1) || wins(2)) return;
    drop(c, 1); tone([600], "sine", 0, 0.08, 0.05); draw();
    if (end()) return;
    busy = true;
    setTimeout(() => { drop(ai(), 2); tone([450], "sine", 0, 0.08, 0.05); busy = false; draw(); end(); }, 550);
  };
  draw();
}

/* ---------- Wahr oder falsch? (Lernspiel): Aufgaben aus der eigenen Klasse ---------- */
function gTF(body) {
  const cls = P() ? P().cls : 1;
  const units = UNITS.filter(u => u.cls === cls && !["schr", "wort"].includes(u.area));
  const make = () => {
    for (let k = 0; k < 40; k++) {
      let ts; try { ts = pick(units).gen(); } catch (e) { continue; }
      const t = pick(ts);
      if (!t || t.autoSay || t.cls === "story") continue; // Hör-Aufgaben und lange Texte passen hier nicht
      if (t.type === "choice" && t.ot !== "emoji" && !t.labels && t.opts.length >= 2 && plain(t.q).length < 90) {
        const right = Math.random() < 0.5, ans = right ? t.a : pick(t.opts.filter(o => o !== t.a));
        return { t, ans, right };
      }
      if (t.type === "num" && !t.autoSay && plain(t.q).length < 70) {
        const right = Math.random() < 0.5, a = Number(t.a), ans = right ? a : pick(nearNums(a, () => a + pick([-10, -2, -1, 1, 2, 10]), t.neg ? -1000 : 0));
        return { t, ans: fmtN(ans), right };
      }
    }
    const x = R(2, 9), y = R(2, 9), right = Math.random() < 0.5; // Ersatz, falls nichts Passendes gefunden wurde
    return { t: { type: "num", q: `${x} · ${y} = ?`, a: String(x * y) }, ans: fmtN(right ? x * y : x * y + pick([-1, 1, 2])), right };
  };
  let q = make(), n = 0, score = 0, busy = false;
  const draw = (fb) => {
    body.innerHTML = `<div class="qcard"><div class="qtext">${fracHtml(q.t.q)}</div>${q.t.vis ? `<div class="race-vis">${q.t.vis}</div>` : ""}<div class="tf-ans">Antwort: <b>${fracHtml(esc(String(q.ans)))}</b></div></div>
      <div class="g-msg">${fb || `Aufgabe ${n + 1} von 15 – stimmt die Antwort?`}</div>
      <div class="opts n2"><button class="opt tf-yes" data-gk="1">✅ Stimmt</button><button class="opt tf-no" data-gk="0">❌ Stimmt nicht</button></div>`;
    gInfo(`✅ ${score}`);
  };
  const me = GAME.on = k => {
    if (busy) return;
    busy = true;
    const ok = (k === "1") === q.right;
    if (ok) { score++; tone([660, 990], "sine", 0.06, 0.12, 0.08); } else tone([220], "triangle", 0, 0.15, 0.08);
    draw(ok ? "🎉 Richtig!" : `Nicht ganz – richtig ist: ${fracHtml(esc(String(q.t.type === "num" ? fmtN(Number(q.t.a)) : q.t.a)))}`);
    setTimeout(() => { if (!GAME || GAME.on !== me) return; n++; busy = false; if (n >= 15) gameOver(`Du hast ${score} von 15 richtig erkannt!`, score, score); else { q = make(); draw(); if (G.set.auto) say(speechText(q.t.say || q.t.q)); } }, ok ? 700 : 1600);
  };
  draw();
  say("Stimmt die Antwort oder stimmt sie nicht?");
}

/* ---------- Schlange: Äpfel fressen, nicht gegen die Wand ---------- */
function gSnake(body) {
  const CW = 14, CH = 18;
  body.innerHTML = `<canvas class="st-cv" id="snCv"></canvas><div class="snake-pad"><button data-gk="u">⬆️</button><button data-gk="l">⬅️</button><button data-gk="d">⬇️</button><button data-gk="r">➡️</button></div>`;
  const cv = $("#snCv"), ctx = cv.getContext("2d");
  let snake = [[7, 9], [6, 9], [5, 9]], dir = [1, 0], nd = [1, 0], food = null, score = 0, alive = true, speed = 220, timer = null, sx = 0, sy = 0;
  const size = () => { const r = cv.getBoundingClientRect(), dpr = Math.min(devicePixelRatio || 1, 2); cv.width = r.width * dpr; cv.height = r.height * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size();
  const place = () => { do { food = [R(0, CW - 1), R(0, CH - 1)]; } while (snake.some(([x, y]) => x === food[0] && y === food[1])); };
  place();
  const draw = () => {
    const r = cv.getBoundingClientRect(), cs = Math.min(r.width / CW, r.height / CH), ox = (r.width - cs * CW) / 2, oy = (r.height - cs * CH) / 2;
    ctx.clearRect(0, 0, r.width, r.height);
    ctx.fillStyle = "#e8f8e0"; ctx.fillRect(ox, oy, cs * CW, cs * CH);
    ctx.strokeStyle = "#5ec94d"; ctx.lineWidth = 3; ctx.strokeRect(ox, oy, cs * CW, cs * CH);
    ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `${Math.round(cs * 0.9)}px sans-serif`;
    ctx.fillText("🍎", ox + (food[0] + 0.5) * cs, oy + (food[1] + 0.5) * cs);
    snake.forEach(([x, y], i) => { ctx.fillStyle = i ? "#1fbf9f" : "#168a73"; ctx.beginPath(); ctx.arc(ox + (x + 0.5) * cs, oy + (y + 0.5) * cs, cs * 0.46, 0, 7); ctx.fill(); });
    gInfo(`🍎 ${score}`);
  };
  const turn = d => { if (d[0] !== -dir[0] || d[1] !== -dir[1]) nd = d; };
  const step = () => {
    if (!alive) return;
    dir = nd;
    const h = [snake[0][0] + dir[0], snake[0][1] + dir[1]];
    if (h[0] < 0 || h[1] < 0 || h[0] >= CW || h[1] >= CH || snake.some(([x, y]) => x === h[0] && y === h[1])) { alive = false; tone([180, 120], "sawtooth", 0.1, 0.3, 0.06); gameOver(`Autsch! Deine Schlange hat ${score} Äpfel gefressen!`, score); return; }
    snake.unshift(h);
    if (h[0] === food[0] && h[1] === food[1]) { score++; tone([880, 1175], "sine", 0.05, 0.1, 0.06); place(); speed = Math.max(90, speed - 8); } else snake.pop();
    draw();
    timer = setTimeout(step, speed);
  };
  GAME.on = k => turn({ u: [0, -1], d: [0, 1], l: [-1, 0], r: [1, 0] }[k]);
  cv.addEventListener("pointerdown", e => { sx = e.clientX; sy = e.clientY; });
  cv.addEventListener("pointerup", e => { const dx = e.clientX - sx, dy = e.clientY - sy; if (Math.max(Math.abs(dx), Math.abs(dy)) < 20) return; turn(Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)]); });
  draw(); timer = setTimeout(step, 700);
  GAME.stop = () => { alive = false; clearTimeout(timer); };
  say("Wische oder tippe die Pfeile. Friss die Äpfel!");
}
