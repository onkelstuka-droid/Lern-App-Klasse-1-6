/* ======================= MINI-SPIELE (1.14, 1.15) =======================
   Freigeschaltet über Punkte (REWARDS t:"game"), jede Runde kostet GAME_COST Taler.
   Je nach Ergebnis Pokal 🥉🥈🥇 → 2/4/6 Taler zurück; Lernspiele (learn) geben 2 Punkte je richtige Antwort (max. 40). */
let GAME = null; // { id, el, stop, on }
/* Spiele: Name, Funktion, Lernspiel (gibt auch Punkte), Pokal-Stufen (Punktzahl für 🥉 🥈 🥇) */
const GAME_DEFS = {
  g_memory: { n: "Memory", f: () => gMemory, tiers: [8, 14, 20] },
  g_balloons: { n: "Ballon-Rechnen", f: () => gBalloons, learn: true, tiers: [5, 10, 15] },
  g_puzzle: { n: "Bilder-Puzzle", f: () => gPuzzle, tiers: [15, 25, 32] },
  g_stars: { n: "Sterne fangen", f: () => gStars, tiers: [15, 30, 45] },
  g_race: { n: "Rechen-Rennen", f: () => gRace, learn: true, tiers: [8, 15, 22] },
  g_ttt: { n: "Tic-Tac-Toe", f: () => gTTT, tiers: [1, 2, 3] },
  g_hang: { n: "Wort-Detektiv", f: () => gHang, learn: true, tiers: [2, 4, 5] },
  g_mole: { n: "Hamster hauen", f: () => gMole, tiers: [15, 25, 35] },
  g_scramble: { n: "Buchstaben-Salat", f: () => gScramble, learn: true, tiers: [3, 5, 6] },
  g_simon: { n: "Farben-Melodie", f: () => gSimon, tiers: [4, 7, 10] },
  g_four: { n: "Vier gewinnt", f: () => gFour, tiers: [1, 2, 3] },
  g_tf: { n: "Wahr oder falsch?", f: () => gTF, learn: true, tiers: [8, 11, 14] },
  g_snake: { n: "Schlange", f: () => gSnake, tiers: [5, 12, 20] }
};
const GAME_INFO = Object.fromEntries(Object.entries(GAME_DEFS).map(([k, v]) => [k, v.n]));
const TIER_COINS = [0, 2, 4, 6];
function startGame(id, again) {
  const d = D();
  if (!owns(id)) return toast("Dieses Spiel ist noch nicht freigeschaltet.");
  if (d.coins < GAME_COST) return toast(`Ein Spiel kostet ${GAME_COST} Taler 🪙 – du hast ${d.coins}. Mach eine Übung, dann bekommst du neue Taler!`);
  d.coins -= GAME_COST; save();
  if (GAME && GAME.stop) GAME.stop();
  let el = $("#game");
  if (!el) { el = document.createElement("div"); el.id = "game"; el.className = "game"; document.body.appendChild(el); }
  document.body.classList.add("noscroll");
  if (!again) pushLayer(gameBack);
  immersive(true);
  GAME = { id, el, stop: null, on: null };
  const def = GAME_DEFS[id];
  el.innerHTML = `<div class="g-top"><button class="icon-btn" data-act="game-close" aria-label="Spiel beenden">✖</button><b class="sp">${RW[id].e} ${def.n}</b><span class="pill" id="gInfo"></span><span class="pill">🪙 ${d.coins}</span></div><div class="g-body" id="gBody"></div>`;
  def.f()($("#gBody"));
}
/* Zurück-Taste des Handys während eines Spiels (1.27): nicht einfach rausgehen, sondern fragen.
   Wunsch: „aus Versehen zurück ins Menü und konnten nicht weiterspielen“. ✖ oben beendet ohne Frage. */
function gameRunning() {
  if (!GAME || GAME.quit) return false;
  if (GAME.id === "horse" || GAME.id === "car" || GAME.id === "cat") return !!HR && !HR.ended;
  if (GAME.id === "board" || GAME.id === "bunny") return !!BD && !BD.over;
  if (GAME.id === "mmemo") return !!MM && MM.cards.some(c => c.got < 0);
  return !GAME.over;
}
function gameBack() {
  if (!gameRunning()) return closeGame();
  pushLayer(gameBack); // Spiel bleibt offen
  if (document.querySelector(".modal")) return;
  ask("Wollt ihr das Spiel wirklich beenden?<br><small>Dann ist der Spielstand weg.</small>", "Ja, beenden", "▶️ Weiterspielen", "🏁").then(ok => { if (ok && GAME) { GAME.quit = true; back(); } });
}
function closeGame() {
  immersive(false);
  if (GAME && GAME.stop) GAME.stop();
  const el = $("#game"); if (el) el.remove();
  GAME = null; document.body.classList.remove("noscroll");
  render();
}
/* Spielende: Pokal-Stufe → Taler zurück; Lernspiele geben zusätzlich Punkte (learnPts) */
function gameOver(text, score, learnPts = 0) {
  if (!GAME || GAME.over) return;
  GAME.over = true;
  if (GAME.stop) GAME.stop();
  const d = D(), def = GAME_DEFS[GAME.id];
  d.gbest = d.gbest || {}; d.troph = d.troph || {};
  const best = score != null && score > (d.gbest[GAME.id] || 0);
  if (best) d.gbest[GAME.id] = score;
  const tier = score == null ? 0 : def.tiers.filter(t => score >= t).length;
  const newTroph = tier > (d.troph[GAME.id] || 0);
  if (newTroph) d.troph[GAME.id] = tier;
  const coins = TIER_COINS[tier];
  d.coins += coins;
  let xp = 0, fresh = [];
  if (def.learn && learnPts > 0) { xp = Math.min(40, learnPts * 2); const old = d.xp; d.xp += xp; fresh = gainPoints(old, d.xp, false).fresh; }
  save();
  const medal = ["", "🥉 Bronze", "🥈 Silber", "🥇 Gold"][tier];
  const box = document.createElement("div");
  box.className = "g-over";
  box.innerHTML = `<div class="modal-box"><div style="font-size:60px">${tier ? ["", "🥉", "🥈", "🥇"][tier] : lumi("big")}</div><div class="modal-msg">${text}</div>
    ${tier ? `<div class="g-win">${medal}${newTroph ? " – neuer Pokal!" : ""}</div>` : `<div class="muted">Für einen Pokal brauchst du ${def.tiers[0]} Punkte im Spiel. Probier's nochmal!</div>`}
    <div class="g-win">${coins ? `🪙 +${coins} Taler` : ""}${xp ? ` · 🏅 +${xp} Punkte` : ""}</div>
    ${best ? `<div class="muted">🏆 Neuer Rekord: ${score}</div>` : score != null && d.gbest[GAME.id] ? `<div class="muted">Dein Rekord: ${d.gbest[GAME.id]}</div>` : ""}
    ${fresh.map(r => `<div class="g-win">🎁 Neu freigeschaltet: ${r.e} ${esc(r.n)}</div>`).join("")}
    <div class="padbar"><button class="btn orange" data-act="game-again">🔄 Nochmal (${GAME_COST} 🪙)</button><button class="btn green" data-act="game-close">Fertig</button></div></div>`;
  GAME.el.appendChild(box);
  if (tier) { confetti(12 + tier * 10); fanfare(); } else tone([523, 659]);
  say(text + (coins ? ` Du bekommst ${coins} Taler.` : ""));
}
function gameClick(ds, el) {
  if (ds.act === "game-close") { back(); return true; }
  if (ds.act === "game-again") { startGame(GAME.id, true); return true; }
  if (ds.mem !== undefined && GAME && GAME.mem) { GAME.mem(Number(ds.mem)); return true; }
  if (ds.tile !== undefined && GAME && GAME.tile) { GAME.tile(Number(ds.tile)); return true; }
  if (ds.gk !== undefined && GAME && GAME.on) { GAME.on(ds.gk, el); return true; }
  return false;
}
const gInfo = t => { const i = $("#gInfo"); if (i) i.textContent = t; };

/* ---------- Memory: 6 Paare finden ---------- */
function gMemory(body) {
  const pool = shuffle(["🐶", "🐱", "🦊", "🐼", "🐸", "🦁", "🐵", "🐰", "🐻", "🐨", "🦄", "🐙", "🐧", "🐢"]).slice(0, 6);
  const cards = shuffle([...pool, ...pool]).map(e => ({ e, open: false, done: false }));
  let first = null, lock = false, moves = 0, found = 0;
  const draw = () => {
    body.innerHTML = `<div class="mem">${cards.map((c, i) => `<button class="mem-c ${c.open || c.done ? "open" : ""} ${c.done ? "done" : ""}" data-mem="${i}">${c.open || c.done ? c.e : "❓"}</button>`).join("")}</div>`;
    gInfo(`Züge: ${moves}`);
  };
  GAME.mem = i => {
    const c = cards[i];
    if (lock || c.open || c.done) return;
    c.open = true; tone([700], "sine", 0, 0.08, 0.05);
    if (!first) { first = c; draw(); return; }
    moves++;
    if (first.e === c.e) {
      first.done = c.done = true; first.open = c.open = false; found++; first = null; tone([660, 990]);
      draw();
      if (found === 6) setTimeout(() => gameOver(`Super! Alle Paare gefunden in ${moves} Zügen!`, Math.max(1, 30 - moves)), 400);
    } else {
      const a = first; first = null; lock = true; draw();
      setTimeout(() => { a.open = c.open = false; lock = false; draw(); }, 850);
    }
  };
  draw();
  say("Finde die Paare! Tippe zwei Karten an.");
}

/* ---------- Ballon-Rechnen: den richtigen Ballon platzen lassen ---------- */
function balloonQuestion() {
  const cls = P() ? P().cls : 1;
  if (cls === 1) { const n = R(1, 20); return { q: `Finde die ${n}`, say: `Finde die ${n}`, a: n }; }
  if (cls === 2) { if (Math.random() < 0.5) { const a = R(2, 15), b = R(1, 20 - a); return { q: `${a} + ${b}`, say: `${a} plus ${b}`, a: a + b }; } const r = pick([2, 5, 10]), b = R(1, 10); return { q: `${r} · ${b}`, say: `${r} mal ${b}`, a: r * b }; }
  const a = R(2, 10), b = R(2, 10);
  if (cls >= 5 && Math.random() < 0.4) return { q: `${a * b} : ${a}`, say: `${a * b} geteilt durch ${a}`, a: b };
  return { q: `${a} · ${b}`, say: `${a} mal ${b}`, a: a * b };
}
function gBalloons(body) {
  body.innerHTML = `<div class="bal-q" id="balQ"></div><div class="bal-sky" id="balSky"></div>`;
  const sky = $("#balSky"), colors = ["#f2554f", "#3a9cff", "#5ec94d", "#ffbf1f", "#9a78ff", "#ff64ab", "#ff9532"];
  let q = balloonQuestion(), score = 0, time = 60, n = 0, alive = true;
  const showQ = () => { $("#balQ").textContent = q.q; if (G.set.auto) say(q.say); };
  const spawn = () => {
    if (!alive) return;
    n++;
    const hasAnswer = [...sky.children].some(b => Number(b.dataset.v) === q.a);
    const v = !hasAnswer && n % 2 === 0 ? q.a : Math.max(0, q.a + pick([-3, -2, -1, 1, 2, 3, 4, 5, -5, 10, -10]));
    const b = document.createElement("button");
    b.className = "bal"; b.dataset.v = v; b.textContent = v;
    b.style.left = R(4, 78) + "%"; b.style.background = pick(colors); b.style.animationDuration = R(55, 80) / 10 + "s";
    b.addEventListener("animationend", () => b.remove());
    b.addEventListener("pointerdown", e => {
      e.preventDefault();
      if (Number(b.dataset.v) === q.a) {
        score++; b.classList.add("pop"); tone([880, 1320], "square", 0.05, 0.12, 0.06); setTimeout(() => b.remove(), 200);
        q = balloonQuestion(); showQ(); gInfo(`⏱ ${time} · ⭐ ${score}`);
      } else { b.classList.add("no"); tone([220], "triangle", 0, 0.15, 0.08); setTimeout(() => b.classList.remove("no"), 300); }
    });
    sky.appendChild(b);
  };
  showQ(); spawn();
  const sp = setInterval(spawn, 900), tm = setInterval(() => { time--; gInfo(`⏱ ${time} · ⭐ ${score}`); if (time <= 0) gameOver(`Zeit um! Du hast ${score} Ballons richtig platzen lassen!`, score, score); }, 1000);
  gInfo(`⏱ ${time} · ⭐ ${score}`);
  GAME.stop = () => { alive = false; clearInterval(sp); clearInterval(tm); };
}

/* ---------- Bilder-Puzzle: Teile tauschen, bis das Bild stimmt ---------- */
function puzzlePic() { // buntes Bild, wenn (noch) kein eigenes gemaltes Bild da ist
  const c = document.createElement("canvas"); c.width = 300; c.height = 400;
  const x = c.getContext("2d"), cols = shuffle(["#ffd34d", "#ff9f43", "#3a9cff", "#5ec94d", "#ff64ab", "#9a78ff", "#1fbf9f"]);
  const g = x.createLinearGradient(0, 0, 300, 400); g.addColorStop(0, cols[0]); g.addColorStop(1, cols[1]); x.fillStyle = g; x.fillRect(0, 0, 300, 400);
  x.fillStyle = "rgba(255,255,255,.35)"; for (let i = 0; i < 6; i++) { x.beginPath(); x.arc(R(0, 300), R(0, 400), R(20, 70), 0, 7); x.fill(); }
  x.textAlign = "center"; x.textBaseline = "middle";
  x.font = "170px sans-serif"; x.fillText(pick(["🦁", "🐼", "🦊", "🐸", "🦄", "🐢", "🐙", "🦉", "🐬", "🦒"]), 150, 210);
  x.font = "48px sans-serif"; [[50, 50], [250, 60], [55, 350], [245, 345]].forEach(([a, b]) => x.fillText(pick(["⭐", "🌈", "🌸", "🎈", "☀️", "💖"]), a, b));
  return c.toDataURL("image/png");
}
function gPuzzle(body) {
  const pics = typeof loadPics === "function" ? loadPics() : [];
  const src = pics.length && Math.random() < 0.6 ? pick(pics).img : puzzlePic();
  const nC = P() && P().cls <= 2 ? 3 : 4, N = nC * nC;
  let perm; do { perm = shuffle([...Array(N).keys()]); } while (perm.every((v, i) => v === i));
  let sel = null, moves = 0;
  const draw = () => {
    body.innerHTML = `<div class="muted" style="text-align:center;margin-bottom:6px">Tippe zwei Teile an, um sie zu tauschen. <img src="${src}" class="pz-prev" alt="Vorlage"></div>
      <div class="pz" style="grid-template-columns:repeat(${nC},1fr)">${perm.map((v, i) => `<button class="pz-t ${sel === i ? "sel" : ""}" data-tile="${i}" style="background-image:url('${src}');background-size:${nC * 100}% ${nC * 100}%;background-position:${(v % nC) / (nC - 1) * 100}% ${Math.floor(v / nC) / (nC - 1) * 100}%"></button>`).join("")}</div>`;
    gInfo(`Züge: ${moves}`);
  };
  GAME.tile = i => {
    if (sel === null) { sel = i; tone([700], "sine", 0, 0.06, 0.04); draw(); return; }
    if (sel !== i) { [perm[sel], perm[i]] = [perm[i], perm[sel]]; moves++; tone([520, 780], "sine", 0.05, 0.1, 0.05); }
    sel = null; draw();
    if (perm.every((v, k) => v === k)) setTimeout(() => gameOver(`Geschafft! Das Puzzle ist fertig – in ${moves} Zügen!`, Math.max(1, 40 - moves)), 300);
  };
  draw();
  say("Tausche die Teile, bis das Bild wieder stimmt!");
}

/* ---------- Sterne fangen: Korb mit dem Finger bewegen ---------- */
function gStars(body) {
  body.innerHTML = `<canvas id="stCv" class="st-cv"></canvas>`;
  const cv = $("#stCv"), ctx = cv.getContext("2d");
  let W = 0, H = 0, dpr = 1, bx = 0.5, items = [], score = 0, t0 = performance.now(), last = t0, spawnT = 0, alive = true;
  const DUR = 45;
  const size = () => { const r = cv.getBoundingClientRect(); dpr = Math.min(devicePixelRatio || 1, 2); W = r.width; H = r.height; cv.width = W * dpr; cv.height = H * dpr; ctx.setTransform(dpr, 0, 0, dpr, 0, 0); };
  size();
  const move = e => { const r = cv.getBoundingClientRect(); bx = Math.max(0.05, Math.min(0.95, (e.clientX - r.left) / r.width)); };
  cv.addEventListener("pointerdown", e => { e.preventDefault(); move(e); });
  cv.addEventListener("pointermove", move);
  const loop = now => {
    if (!alive) return;
    const dt = Math.min(0.05, (now - last) / 1000), el = (now - t0) / 1000; last = now;
    const left = Math.max(0, DUR - Math.floor(el));
    spawnT -= dt;
    if (spawnT <= 0) { spawnT = Math.max(0.35, 0.9 - el * 0.012); items.push({ x: Math.random() * 0.9 + 0.05, y: -0.05, v: 0.22 + Math.random() * 0.15 + el * 0.006, gold: Math.random() < 0.15 }); }
    ctx.clearRect(0, 0, W, H);
    ctx.textAlign = "center"; ctx.textBaseline = "middle";
    const bs = Math.min(W, H) * 0.14, by = H - bs * 0.8;
    for (const it of items) {
      it.y += it.v * dt;
      const px = it.x * W, py = it.y * H;
      ctx.font = `${Math.round(bs * (it.gold ? 0.75 : 0.6))}px sans-serif`;
      ctx.fillText(it.gold ? "🌟" : "⭐", px, py);
      if (!it.hit && Math.abs(py - by) < bs * 0.45 && Math.abs(px - bx * W) < bs * 0.7) { it.hit = true; score += it.gold ? 3 : 1; tone(it.gold ? [988, 1319] : [880], "sine", 0.05, 0.1, 0.05); }
    }
    items = items.filter(it => !it.hit && it.y < 1.1);
    ctx.font = `${Math.round(bs)}px sans-serif`; ctx.fillText("🧺", bx * W, by);
    gInfo(`⏱ ${left} · ⭐ ${score}`);
    if (el >= DUR) { gameOver(`Zeit um! Du hast ${score} Sterne gefangen!`, score); return; }
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  GAME.stop = () => { alive = false; };
  say("Fang die Sterne mit dem Korb! Bewege den Finger.");
}
