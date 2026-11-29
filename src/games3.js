/* ======================= PFERDERENNEN – mehrere Spieler (1.18) =======================
   Wunsch: Spiele mit mehreren Personen (Namen Spieler 1–4), Zeitlimit pro Aufgabe einstellbar.
   Wer richtig antwortet, dessen Tier läuft vorwärts – je schneller, desto weiter (8 bis 22 Schritte).
   Falsch oder Zeit um → kein Schritt. Jeder Spieler hat seine eigene Klasse (Geschwister!). Kostenlos, keine Taler.
   Einstellungen bleiben in G.set.horse. Nach jeder vollen Runde: Hat jemand das Ziel erreicht, gewinnt der Weiteste. */
const HR_ANIMALS = ["🐎", "🐆", "🐅", "🐖", "🐄", "🐐", "🐫", "🐢", "🐓", "🦕", "🦖", "🐘", "🦒", "🦘", "🐁", "🦔"];
const HR_RIGHT = ["🐄", "🐢", "🐓", "🦔"]; // diese schauen schon nach rechts, alle anderen werden gespiegelt (Rennen läuft nach rechts)
const hrA = e => `<span class="hr-a${HR_RIGHT.includes(e) ? "" : " hr-f"}">${e}</span>`;
const HR_COLORS = ["#ff6b6b", "#3a9cff", "#22b573", "#a77bf3"];
const HR_LIMITS = [5, 10, 15, 20, 30];
const HR_LENS = [["kurz", 60], ["normal", 100], ["lang", 150]];
let HR = null;
function hrSet() {
  const p = P();
  const s = (G.set.horse = G.set.horse || {});
  s.n = s.n || 2; s.limit = s.limit || 15; s.topic = s.topic || "rech"; s.len = s.len || 100;
  s.names = s.names || []; s.cls = s.cls || []; s.an = s.an || [];
  for (let i = 0; i < 4; i++) {
    if (!s.names[i]) s.names[i] = i === 0 && p ? p.name : `Spieler ${i + 1}`;
    if (!s.cls[i]) s.cls[i] = p ? p.cls : 1;
    if (!s.an[i]) s.an[i] = HR_ANIMALS[i];
  }
  return s;
}
function startHorse() {
  if (GAME && GAME.stop) GAME.stop();
  let el = $("#game");
  if (!el) { el = document.createElement("div"); el.id = "game"; el.className = "game"; document.body.appendChild(el); }
  document.body.classList.add("noscroll");
  pushLayer(() => closeGame());
  GAME = { id: "horse", el, stop: null, on: null };
  el.innerHTML = `<div class="g-top"><button class="icon-btn" data-act="game-close" aria-label="Spiel beenden">✖</button><b class="sp">🐎 Pferderennen</b><span class="pill" id="gInfo"></span></div><div class="g-body hr-body" id="gBody"></div>`;
  GAME.on = hrOn;
  GAME.stop = () => { if (HR) clearInterval(HR.tm); };
  hrSetup();
}
/* ---------- Einstellungen ---------- */
function hrSetup() {
  const s = hrSet();
  if (HR) clearInterval(HR.tm);
  HR = null; gInfo("");
  const seg = (vals, cur, key, lab = v => v) => `<div class="seg">${vals.map(v => `<button data-gk="${key}:${v}" aria-pressed="${cur == v}">${lab(v)}</button>`).join("")}</div>`;
  $("#gBody").innerHTML = `<div class="hr-setup">
    <div class="card"><b>👥 Wie viele spielen mit?</b>${seg([1, 2, 3, 4], s.n, "n")}</div>
    <div class="card"><b>✏️ Namen, Tier und Klasse</b><div class="muted">Tippe auf das Tier, um ein anderes zu nehmen.</div>
      ${[...Array(s.n).keys()].map(i => `<div class="hr-pl" style="--c:${HR_COLORS[i]}"><button class="hr-an" data-gk="an:${i}">${hrA(s.an[i])}</button>
        <input class="textin hr-name" id="hrName${i}" maxlength="14" value="${esc(s.names[i])}" autocomplete="off" onfocus="this.select()">
        <select class="hr-cls" id="hrCls${i}" aria-label="Klasse">${[1, 2, 3, 4, 5, 6].map(k => `<option value="${k}"${s.cls[i] == k ? " selected" : ""}>Kl. ${k}</option>`).join("")}</select></div>`).join("")}</div>
    <div class="card"><b>⏱️ Zeit pro Aufgabe</b>${seg(HR_LIMITS, s.limit, "lim", v => v + " s")}</div>
    <div class="card"><b>📚 Aufgaben</b>${seg(["rech", "mix"], s.topic, "top", v => (v === "rech" ? "➕ Rechnen" : "🎲 Alles gemischt"))}</div>
    <div class="card"><b>🏁 Rennbahn</b>${seg(HR_LENS.map(l => l[1]), s.len, "len", v => HR_LENS.find(l => l[1] == v)[0])}</div>
    <div class="muted" style="margin:4px 2px 12px">Wer richtig antwortet, dessen Tier läuft los – je schneller, desto weiter! Falsch oder zu langsam: Das Tier bleibt stehen.</div>
    <button class="btn green wide" data-gk="start">🏁 Rennen starten!</button></div>`;
}
function hrReadNames() {
  const s = hrSet();
  for (let i = 0; i < s.n; i++) {
    const n = $("#hrName" + i), c = $("#hrCls" + i);
    if (n) s.names[i] = n.value.trim().slice(0, 14) || `Spieler ${i + 1}`;
    if (c) s.cls[i] = Number(c.value) || 1;
  }
  save();
}
/* ---------- Aufgaben (wie Rechen-Rennen / Wahr oder falsch) ---------- */
function hrTask(cls, topic) {
  const units = UNITS.filter(u => u.cls === cls && (topic === "rech" ? ["rech", "zahl"].includes(u.area) : !["schr", "wort", "lesen"].includes(u.area)));
  for (let k = 0; k < 60 && units.length; k++) {
    let ts; try { ts = pick(units).gen(); } catch (e) { continue; }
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
/* ---------- Rennen ---------- */
function hrStart() {
  hrReadNames();
  const s = hrSet();
  HR = { s, pl: [...Array(s.n).keys()].map(i => ({ name: s.names[i], cls: s.cls[i], an: s.an[i], c: HR_COLORS[i], pos: 0, ok: 0, all: 0 })), turn: 0, round: 1, tm: null, q: null };
  hrDraw(); hrReady();
  say("Auf die Plätze, fertig, los!");
}
function hrTrack() {
  return `<div class="hr-track">${HR.pl.map((p, i) => `<div class="hr-lane${i === HR.turn ? " on" : ""}" style="--c:${p.c}"><span class="hr-lab">${esc(p.name)}</span>
    <span class="hr-run" id="hrRun${i}" style="left:${hrLeft(p)}"><span class="hr-ani">${hrA(p.an)}</span></span></div>`).join("")}<div class="hr-goal"></div></div>`;
}
const hrLeft = p => `calc((100% - 58px) * ${Math.min(1, p.pos / HR.s.len).toFixed(3)})`;
function hrDraw() {
  $("#gBody").innerHTML = `${hrTrack()}<div id="hrPanel" class="hr-panel"></div>`;
}
function hrMove() {
  HR.pl.forEach((p, i) => { const r = $("#hrRun" + i); if (r && r.style.left !== hrLeft(p)) { r.style.left = hrLeft(p); r.classList.remove("run"); void r.offsetWidth; r.classList.add("run"); } });
  document.querySelectorAll(".hr-lane").forEach((l, i) => l.classList.toggle("on", i === HR.turn));
}
function hrReady() {
  const p = HR.pl[HR.turn];
  gInfo(`Runde ${HR.round}`);
  $("#hrPanel").innerHTML = `<div class="hr-turn" style="--c:${p.c}"><div class="hr-big">${hrA(p.an)}</div><div><div class="muted">${HR.pl.length > 1 ? "Jetzt ist dran:" : "Bereit?"}</div><b>${esc(p.name)}</b><div class="muted">Klasse ${p.cls} · ${HR.s.limit} Sekunden</div></div></div>
    <button class="btn orange wide" data-gk="go">▶️ Los!</button>`;
  if (HR.pl.length > 1) say(`${p.name} ist dran!`);
}
function hrAsk() {
  const p = HR.pl[HR.turn];
  const q = (HR.q = hrTask(p.cls, HR.s.topic));
  q.t0 = Date.now(); q.done = false;
  const t = q.t;
  $("#hrPanel").innerHTML = `<div class="hr-who" style="--c:${p.c}">${hrA(p.an)} <b>${esc(p.name)}</b><span class="sp"></span><b id="hrSec">${HR.s.limit}</b> s</div>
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
  const p = HR.pl[HR.turn], rem = Math.max(0, HR.s.limit - (Date.now() - q.t0) / 1000);
  const ok = i >= 0 && String(q.opts[i]) === String(q.ans);
  p.all++;
  const btns = document.querySelectorAll(".hr-panel .opt");
  btns.forEach((b, k) => { b.disabled = true; if (String(q.opts[k]) === String(q.ans)) b.classList.add("good"); else if (k === i) b.classList.add("bad"); });
  let msg;
  if (ok) {
    const step = Math.round(8 + 14 * (rem / HR.s.limit));
    p.ok++; p.pos += step;
    msg = `🎉 Richtig! ${p.an}💨 <b>+${step}</b> ${step >= 18 ? "– blitzschnell!" : step >= 13 ? "– schnell!" : ""}`;
    tone([392, 330, 392, 330, 392], "triangle", 0.07, 0.06, 0.07); // Galopp
    say(pick(["Richtig!", "Super!", "Klasse!", "Schnell!"]));
  } else {
    msg = i < 0 ? `⏰ Zeit um! Richtig ist: <b>${fracHtml(esc(String(q.ans)))}</b>` : `Leider falsch. Richtig ist: <b>${fracHtml(esc(String(q.ans)))}</b>`;
    tone([220], "triangle", 0, 0.2, 0.08);
  }
  hrMove();
  $("#hrPanel").insertAdjacentHTML("beforeend", `<div class="hr-msg ${ok ? "ok" : "no"}">${msg}</div><button class="btn green wide" data-gk="next">Weiter ➡️</button>`);
  const nx = $("#hrPanel .btn.green"); if (nx) nx.scrollIntoView({ behavior: "smooth", block: "nearest" });
}
function hrNext() {
  HR.turn++;
  if (HR.turn >= HR.pl.length) {
    HR.turn = 0;
    if (HR.pl.some(p => p.pos >= HR.s.len)) return hrEnd();
    HR.round++;
  }
  hrMove(); hrReady();
}
function hrEnd() {
  const order = HR.pl.slice().sort((a, b) => b.pos - a.pos || b.ok - a.ok);
  let place = 0;
  const rows = order.map((p, k) => { if (k === 0 || p.pos !== order[k - 1].pos || p.ok !== order[k - 1].ok) place = k; return { p, place }; });
  const winners = rows.filter(r => r.place === 0).map(r => r.p.name);
  const text = HR.pl.length === 1 ? `Geschafft, ${HR.pl[0].name}! Im Ziel nach ${HR.round} Aufgaben.` : winners.length > 1 ? `Unentschieden! ${winners.join(" und ")} sind gleich schnell!` : `${winners[0]} gewinnt das Rennen!`;
  gInfo("🏁 Ziel");
  $("#hrPanel").innerHTML = `<div class="card hr-end"><div style="font-size:54px">🏆</div><b class="hr-wtext">${esc(text)}</b>
    ${rows.map(({ p, place }) => `<div class="hr-row" style="--c:${p.c}"><span class="hr-med">${["🥇", "🥈", "🥉", "4."][place]}</span><span class="hr-ra">${hrA(p.an)}</span><b class="sp">${esc(p.name)}</b><span class="muted">✅ ${p.ok} von ${p.all}</span></div>`).join("")}
    <div class="padbar"><button class="btn orange" data-gk="again">🔄 Nochmal</button><button class="btn ghost" data-gk="setup">⚙️ Ändern</button><button class="btn green" data-act="game-close">Fertig</button></div></div>`;
  confetti(40); fanfare(); say(text);
}
function hrOn(k) {
  const [cmd, v] = String(k).split(":");
  const s = hrSet();
  if (!HR) { // Einstellungen
    if (["n", "an", "lim", "top", "len"].includes(cmd)) hrReadNames();
    if (cmd === "n") { s.n = Number(v); save(); return hrSetup(); }
    if (cmd === "an") { const i = Number(v), used = s.an.slice(0, s.n); let j = HR_ANIMALS.indexOf(s.an[i]); do j = (j + 1) % HR_ANIMALS.length; while (used.includes(HR_ANIMALS[j])); s.an[i] = HR_ANIMALS[j]; save(); tone([660], "sine", 0, 0.08, 0.05); return hrSetup(); }
    if (cmd === "lim") { s.limit = Number(v); save(); return hrSetup(); }
    if (cmd === "top") { s.topic = v; save(); return hrSetup(); }
    if (cmd === "len") { s.len = Number(v); save(); return hrSetup(); }
    if (cmd === "start") return hrStart();
    return;
  }
  if (cmd === "go") return hrAsk();
  if (cmd === "a") return hrAnswer(Number(v));
  if (cmd === "say" && HR.q) return say(HR.q.t.say || plain(HR.q.t.q));
  if (cmd === "next") return hrNext();
  if (cmd === "again") { HR.pl.forEach(p => { p.pos = 0; p.ok = 0; p.all = 0; }); HR.turn = 0; HR.round = 1; hrDraw(); hrReady(); say("Auf die Plätze, fertig, los!"); return; }
  if (cmd === "setup") return hrSetup();
}
