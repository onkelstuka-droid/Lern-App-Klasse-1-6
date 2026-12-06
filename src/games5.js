/* ======================= KATZENRENNEN (1.28) =======================
   Wunsch: Gemeinschaftsspiel „Katzenrennen“ – Trockenfutter sammeln, Kratzbaum, Spielball, Katze muss mal zum Tierarzt.
   Läuft im gemeinsamen Renn-Ablauf von games3.js (HR_MODE = "cat"). Hier: Katzen (selbst gezeichnet), Bahn-Sachen,
   Tierarzt-Besuch, Miau-Geräusch.
   - Trockenfutter liegt auf der Bahn (gleiche Stellen für alle) → wer drüberläuft, sammelt es. Am Ende: „Meistes Futter“.
   - 🌳 Kratzbaum: Katze bleibt davor stehen. Nächste Aufgabe richtig → hochklettern und weit springen (+12).
     Falsch → rutscht ab, läuft danach unten weiter (kein Bonus).
   - Spielball: wer drüberläuft, jagt ihm hinterher (+5).
   - 3-mal hintereinander richtig → 🐾 Katzen-Sprint (+8).
   - 2-mal hintereinander falsch → Bauchweh → 🏥 Tierarzt: 4 Sachen antippen (abhören, Fieber, Medizin, streicheln),
     danach gesund + 1 Leckerli als Belohnung fürs Tapfersein. Falsch: 🙀 erschreckt, Zeit um: 💤 eingeschlafen. */
const CATS = [
  { id: "k-tiger", n: "Tiger", d: "Getigerter Kater", b: "#e8963c", st: "#b05a17", be: "#fde6c8", e: "#8cc63f" },
  { id: "k-mohrle", n: "Mohrle", d: "Schwarze Katze", b: "#2b2a2e", e: "#f2c94c", in: "#6b4a5a" },
  { id: "k-schnee", n: "Schneeball", d: "Weiße Katze", b: "#fbfbfb", e: "#5aa7e8", line: 1 },
  { id: "k-grau", n: "Rauchi", d: "Grau getigert", b: "#a3abb3", st: "#636b73", be: "#e8ecef", e: "#e0b13a" },
  { id: "k-siam", n: "Luna", d: "Siamkatze", b: "#f4e8d6", pt: "#5a3d2b", e: "#4aa3f0" },
  { id: "k-glueck", n: "Glücki", d: "Glückskatze", b: "#fdfbf7", sp: [[40, 31, 9, 6, "#e8963c"], [56, 38, 6, 5, "#2b2a2e"], [30, 38, 5, 4, "#2b2a2e"], [74, 17, 5, 4, "#e8963c"]], e: "#8cc63f", line: 1 },
  { id: "k-socke", n: "Socke", d: "Schwarz-weiß", b: "#2b2a2e", be: "#fff", paw: "#fff", blaze: 1, e: "#8cc63f", in: "#6b4a5a" },
  { id: "k-maine", n: "Leo", d: "Maine Coon", b: "#9a6a3c", st: "#5e3f22", be: "#e9d3b5", e: "#e0b13a", fluffy: 1 },
  { id: "k-blau", n: "Wolke", d: "Britisch Kurzhaar", b: "#7d8a99", e: "#f0a830", round: 1 },
  { id: "k-bengal", n: "Flecki", d: "Bengalkatze", b: "#dca65e", ro: "#6b3f1a", be: "#f6e2c2", e: "#8cc63f" },
  { id: "k-mini", n: "Krümel", d: "Kätzchen", b: "#f2b880", st: "#d98a43", be: "#fff3e3", e: "#5aa7e8", kitten: 1 },
  { id: "k-zauber", n: "Sternchen", d: "Zauberkatze", b: "#9b7ae0", st: "#7a58c8", be: "#e7dcff", e: "#ffd84a", hat: 1 },
];
const CAT = Object.fromEntries(CATS.map(c => [c.id, c]));
// Seitenansicht nach rechts, Füße bei y≈58. Halsband in Spielerfarbe var(--c), Beine laufen (.lg), Schwanz wedelt (.tl).
function catSvg(c) {
  const pw = c.paw || c.pt || c.b, ol = c.line ? ` stroke="#b9b1a4" stroke-width="1.1"` : "";
  const leg = (x, cls, far) => `<g class="lg ${cls}"><rect x="${x}" y="40" width="5.5" height="16" rx="2.7" fill="${c.b}"${ol}/><rect x="${x - 0.5}" y="51" width="6.5" height="6" rx="3" fill="${pw}"${ol}/>${far ? `<rect x="${x}" y="40" width="5.5" height="17" rx="2.7" fill="#000" opacity=".18"/>` : ""}</g>`;
  const tail = c.pt || c.b, tw = c.fluffy ? 8.5 : 5.5;
  const stripes = c.st ? `<g stroke="${c.st}" stroke-width="2.6" fill="none" stroke-linecap="round"><path d="M34 26 q-2 6 0 11"/><path d="M42 25 q-2 7 0 12"/><path d="M50 25 q-2 7 0 12"/><path d="M58 26 q-2 6 0 10"/><path d="M71 15 l4 3 M70 20 l4 1"/></g>` : "";
  const spots = (c.sp || []).map(([cx, cy, rx, ry, f]) => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${f}"/>`).join("");
  const ros = c.ro ? [[32, 30], [40, 36], [47, 29], [55, 35], [62, 30], [36, 41], [52, 42]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="3" ry="2.3" fill="none" stroke="${c.ro}" stroke-width="1.4"/><ellipse cx="${x}" cy="${y}" rx="1.3" ry="1" fill="${c.ro}" opacity=".6"/>`).join("") : "";
  const inner = c.in || "#f6a5b8";
  const g = `
    <path class="tl" d="M24 32 C12 30 8 20 12 8" stroke="${tail}" stroke-width="${tw}" fill="none" stroke-linecap="round"/>
    ${c.st ? `<path d="M12.5 12 l5 1 M13 19 l5 0" stroke="${c.st}" stroke-width="2.2" stroke-linecap="round"/>` : ""}
    ${leg(28, "l2", 1)}${leg(60, "l4", 1)}
    <ellipse cx="46" cy="34" rx="${c.round ? 25 : 24}" ry="${c.round ? 12.5 : 11}" fill="${c.b}"${ol}/>
    ${c.be ? `<ellipse cx="49" cy="40" rx="15" ry="4.5" fill="${c.be}"/>` : ""}${stripes}${spots}${ros}
    ${leg(34, "l1")}${leg(66, "l3")}
    ${c.fluffy ? `<ellipse cx="69" cy="32" rx="7" ry="9" fill="${c.be}"/>` : ""}
    <polygon points="66,17 67,3 76,12" fill="${c.pt || c.b}"${ol}/><polygon points="68.5,14 69,7 73.5,12" fill="${inner}"/>
    <polygon points="77,11 85,0 88,14" fill="${c.pt || c.b}"${ol}/><polygon points="79.5,11 84.5,4 86,12.5" fill="${inner}"/>
    ${c.fluffy ? `<path d="M67 3 l-1 -4 M85 0 l1 -4" stroke="${c.b}" stroke-width="1.6" stroke-linecap="round"/>` : ""}
    <circle cx="77" cy="22" r="${c.round ? 13 : 12}" fill="${c.b}"${ol}/>
    ${c.pt ? `<ellipse cx="84" cy="26" rx="7.5" ry="6" fill="${c.pt}" opacity=".85"/>` : ""}
    ${c.blaze ? `<path d="M81 13 Q83 20 86 27 L80 29 Q81 20 81 13 Z" fill="#fff"/>` : ""}
    <ellipse cx="82" cy="20" rx="2.4" ry="3" fill="${c.e}"/><ellipse cx="82.6" cy="20" rx=".9" ry="2.4" fill="#111"/><circle cx="83.2" cy="18.9" r=".6" fill="#fff"/>
    <path d="M87.5 25 l2.6 -.2 l-1.3 2 z" fill="#f08aa0"/>
    <path d="M88.8 26.8 q-.6 2.2 -3 2 M88.8 26.8 q.8 2 2.8 1.4" stroke="#6b4a4a" stroke-width=".8" fill="none" stroke-linecap="round"/>
    <g stroke="${c.b === "#2b2a2e" ? "#ddd" : "#555"}" stroke-width=".6" stroke-linecap="round"><path d="M86 26 L98 23"/><path d="M86 27.5 L98 28"/><path d="M85 28.5 L96 32"/></g>
    <path d="M64 29 Q69 36 76 33" stroke="var(--c,#e74c3c)" stroke-width="3.4" fill="none" stroke-linecap="round"/><circle cx="70" cy="35.6" r="2.4" fill="#ffd23f" stroke="#c99a00" stroke-width=".7"/>
    ${c.hat ? `<polygon points="70,9 80,-9 89,8" fill="#2c3e8f"/><ellipse cx="79.5" cy="9" rx="12" ry="2.8" fill="#24337a"/><path d="M78 -1 l1 2 l2 .3 l-1.6 1.3 l.5 2 l-1.9 -1.1 l-1.9 1.1 l.5 -2 l-1.6 -1.3 l2 -.3 z" fill="#ffd84a"/><circle cx="84" cy="4" r=".9" fill="#ffd84a"/>` : ""}`;
  return `<svg class="ks" viewBox="0 -10 100 70" aria-hidden="true">${c.kitten ? `<g transform="translate(50 58) scale(.8) translate(-50 -58)">${g}</g>` : g}</svg>`;
}
/* Bahn-Sachen */
const KT_FOOD = `<svg class="kt-kib" viewBox="0 0 24 15" aria-hidden="true"><g fill="#a5652e" stroke="#7a4518" stroke-width=".5"><circle cx="7" cy="6" r="2.4"/><circle cx="11.5" cy="4.2" r="2.4"/><circle cx="16" cy="6" r="2.4"/><circle cx="9.5" cy="7.5" r="2.2"/><circle cx="14" cy="7.6" r="2.2"/></g><path d="M2 7.5 h20 l-2.5 6 h-15 z" fill="#3a9cff" stroke="#1f6fc4" stroke-width=".8"/><path d="M5 10 h14" stroke="#fff" stroke-width="1" opacity=".6"/></svg>`;
const KT_BALL = `<svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="9" fill="#ff5c8a" stroke="#d63a68" stroke-width="1"/><path d="M2 8 Q10 4 18 8 M2 12 Q10 16 18 12" stroke="#fff" stroke-width="2" fill="none"/><circle cx="7" cy="6" r="1.6" fill="#fff" opacity=".7"/></svg>`;
const KT_TREE = `<svg viewBox="0 0 30 54" aria-hidden="true"><rect x="3" y="50" width="24" height="4" rx="2" fill="#8a5a3c"/><rect x="11" y="10" width="8" height="41" fill="#e6cf9e"/><g stroke="#c7a86b" stroke-width="1.2">${[14, 18, 22, 26, 30, 34, 38, 42, 46].map(y => `<path d="M11 ${y} h8"/>`).join("")}</g><rect x="1" y="24" width="18" height="4" rx="2" fill="#a87650"/><rect x="9" y="6" width="20" height="5" rx="2.5" fill="#a87650"/><path d="M12 6 q7 -6 14 0" fill="#ff9fb8" stroke="#e57a98" stroke-width="1"/><path d="M5 28 v7" stroke="#d14" stroke-width="1"/><circle cx="5" cy="36.5" r="2" fill="#ff5c8a"/></svg>`;
const ktFood = n => `${n} <span class="kt-ic">${KT_FOOD}</span>`;
/* Bahn für ein Rennen: gleiche Stellen für alle Spieler (fair) */
function ktMakeTrack(tot) {
  const trees = [Math.round(tot * 0.38), Math.round(tot * 0.72)];
  const near = (x, arr, d) => arr.some(a => Math.abs(a - x) < d);
  const food = [], balls = [];
  for (let x = R(5, 8); x < tot - 3; x += R(7, 11)) if (!near(x, trees, 3)) food.push(x);
  const nb = Math.max(1, Math.round(tot / 50));
  for (let k = 0; k < 40 && balls.length < nb; k++) { const x = R(10, tot - 8); if (!near(x, trees, 5) && !near(x, food, 3) && !near(x, balls, 15)) balls.push(x); }
  return { trees, food, balls: balls.sort((a, b) => a - b) };
}
function ktLaneItems(p, i) {
  const T = HR.kt, tot = hrTotal(), at = (x, off) => `left:calc(${hrLeft(x / tot)} + ${off}px)`;
  return T.trees.map((x, k) => `<span class="kt-tree" style="${at(x, 62)}">${KT_TREE}</span>`).join("")
    + T.food.map((x, k) => `<span class="kt-food${p.got[k] ? " got" : ""}" id="ktF${i}_${k}" style="${at(x, 36)}">${KT_FOOD}</span>`).join("")
    + T.balls.map((x, k) => `<span class="kt-ball${p.bgot[k] ? " got" : ""}" id="ktB${i}_${k}" style="${at(x, 36)}">${KT_BALL}</span>`).join("");
}
/* Richtige Antwort: Schritt berechnen mit Kratzbaum, Ball, Futter, Sprint. Gibt {step, extra[], fx} zurück. */
function ktGo(p, step) {
  const T = HR.kt, tot = hrTotal(), extra = [];
  let fx = null;
  if (p.streak % 3 === 0) { step += 8; p.sprint = (p.sprint || 0) + 1; fx = { i: HR.turn, cls: "turbo" }; extra.push("🐾 <b>Katzen-Sprint!</b> +8"); }
  if (p.atTree) { p.atTree = false; step += 12; p.climb = (p.climb || 0) + 1; fx = { i: HR.turn, cls: "jump" }; extra.push("🌳 Hochgeklettert und ganz weit gesprungen! +12"); }
  let np = p.pos + step;
  T.balls.forEach((x, k) => { if (!p.bgot[k] && x > p.pos && x <= np) { p.bgot[k] = true; np += 5; extra.push(`<span class="kt-ic">${KT_BALL}</span> Spielball! Die Katze jagt ihm hinterher: +5`); } });
  const tree = T.trees.find(x => x > p.pos);
  if (tree !== undefined && np >= tree && tree < tot) { np = tree; p.atTree = true; extra.push("🌳 Ein Kratzbaum! Richtig antworten, dann klettert deine Katze hoch und springt."); }
  let n = 0;
  T.food.forEach((x, k) => { if (!p.got[k] && x > p.pos && x <= np) { p.got[k] = true; n++; } });
  if (n) { p.food += n; extra.push(`Trockenfutter gesammelt: +${ktFood(n)}`); }
  step = np - p.pos; p.pos = np;
  setTimeout(ktRefresh, 650);
  return { step, extra, fx };
}
function ktRefresh() { // eingesammelte Sachen verschwinden (Bahn bleibt sonst stehen)
  if (!HR || !HR.kt) return;
  HR.pl.forEach((p, i) => {
    p.got.forEach((g, k) => { const e = $(`#ktF${i}_${k}`); if (g && e && !e.classList.contains("got")) e.classList.add("got"); });
    p.bgot.forEach((g, k) => { const e = $(`#ktB${i}_${k}`); if (g && e && !e.classList.contains("got")) e.classList.add("got"); });
    const r = $("#hrRun" + i); if (r) r.classList.toggle("sick", !!p.sick);
  });
}
/* Miau (Web Audio: Sägezahn durch Formant-Filter, Tonhöhe hoch-runter) und Schnurren */
function meow(hi) {
  if (!G.set.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, o = AC.createOscillator(), f = AC.createBiquadFilter(), g = AC.createGain(), b = hi ? 1.25 : 1;
    o.type = "sawtooth"; f.type = "bandpass"; f.Q.value = 4;
    o.frequency.setValueAtTime(420 * b, t); o.frequency.linearRampToValueAtTime(760 * b, t + 0.18); o.frequency.linearRampToValueAtTime(520 * b, t + 0.5);
    f.frequency.setValueAtTime(900, t); f.frequency.linearRampToValueAtTime(1900, t + 0.2); f.frequency.linearRampToValueAtTime(800, t + 0.5);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.35, t + 0.06); g.gain.setValueAtTime(0.35, t + 0.32); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.55);
    o.connect(f).connect(g).connect(AC.destination); o.start(t); o.stop(t + 0.6);
  } catch (e) {}
}
function purr() {
  if (!G.set.sfx) return;
  try {
    AC = AC || new (window.AudioContext || window.webkitAudioContext)();
    const t = AC.currentTime, o = AC.createOscillator(), lfo = AC.createOscillator(), lg = AC.createGain(), g = AC.createGain(), f = AC.createBiquadFilter();
    o.type = "sawtooth"; o.frequency.value = 26; f.type = "lowpass"; f.frequency.value = 300;
    lfo.frequency.value = 2.2; lg.gain.value = 0.12; lfo.connect(lg).connect(g.gain);
    g.gain.setValueAtTime(0.18, t); g.gain.linearRampToValueAtTime(0, t + 1.6);
    o.connect(f).connect(g).connect(AC.destination); o.start(t); lfo.start(t); o.stop(t + 1.7); lfo.stop(t + 1.7);
  } catch (e) {}
}
/* Tierarzt: 4 Sachen antippen */
const KT_VET = [
  ["🩺", "Abhören", "Bumm-bumm, das Herz ist gesund."],
  ["🌡️", "Fieber messen", "Kein Fieber!"],
  ["💊", "Medizin", "Lecker Medizin gegen Bauchweh."],
  ["🤗", "Streicheln", "Schnurr, schnurr …"],
];
function ktVet() {
  const p = HR.pl[HR.turn];
  HR.vet = { done: [false, false, false, false] };
  $("#hrPanel").innerHTML = `<div class="kt-vet" style="--c:${p.c}"><div class="cr-pith">🏥 Beim Tierarzt</div>
    <div class="kt-room"><span class="kt-doc">🧑‍⚕️</span><div class="kt-pat sick">${racerHtml(p.an, p.num)}<span class="kt-bub" id="ktBub">Aua, Bauchweh …</span></div></div>
    <div class="muted" style="margin:6px 0 8px">Tippe alles an, damit ${esc(racerName(p.an) || "die Katze")} wieder gesund wird!</div>
    <div class="kt-tools">${KT_VET.map(([e, n], k) => `<button class="kt-tool" data-gk="vet:${k}"><span>${e}</span><small>${n}</small></button>`).join("")}</div></div>`;
  say(`Beim Tierarzt. Tippe alles an, damit ${racerName(p.an) || "die Katze"} wieder gesund wird!`);
}
function ktVetTap(k) {
  const v = HR.vet;
  if (!v || v.done[k] || v.end) return;
  v.done[k] = true;
  const b = document.querySelectorAll(".kt-tool")[k]; if (b) { b.classList.add("ok"); b.disabled = true; }
  const bub = $("#ktBub"); if (bub) { bub.textContent = KT_VET[k][2]; bub.classList.remove("pop"); void bub.offsetWidth; bub.classList.add("pop"); }
  tone([660 + k * 110, 880 + k * 110], "sine", 0.07, 0.12, 0.05);
  if (k === 3) purr();
  if (v.done.every(Boolean)) {
    v.end = true;
    const p = HR.pl[HR.turn];
    p.sick = false; p.food++;
    const pat = $(".kt-pat"); if (pat) pat.classList.remove("sick");
    ktRefresh();
    setTimeout(() => meow(true), 300);
    $("#hrPanel").insertAdjacentHTML("beforeend", `<div class="hr-msg ok">😺 Wieder gesund!<br>Für das Tapfersein gibt es ein Leckerli: +${ktFood(1)}</div><button class="btn green wide" data-gk="next">Weiter ➡️</button>`);
    say("Wieder gesund! Für das Tapfersein gibt es ein Leckerli.");
    const nx = $("#hrPanel .btn.green"); if (nx) nx.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }
}
