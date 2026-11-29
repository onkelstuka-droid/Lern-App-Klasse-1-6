/* ======================= BELOHNUNGEN, SHOP, LUMI (1.14) =======================
   Punkte (D().xp) gehen nie weg: alle 100 Punkte wird automatisch etwas freigeschaltet (`xp`).
   Taler 🪙 (D().coins): 1 Taler je 10 Punkte – damit kauft man im Shop (`cost`) und spielt Mini-Spiele (GAME_COST). */
const GAME_COST = 3;
const REWARDS = [
  // --- freigeschaltet alle 100 Punkte ---
  { id: "g_memory", t: "game", e: "🃏", n: "Memory", xp: 100 },
  { id: "st_tiere", t: "stamps", e: "🐶", n: "Stempel: Tiere", xp: 200, list: ["🐶", "🐱", "🐰", "🦄", "🐼", "🐸"] },
  { id: "l_zylinder", t: "lumi", slot: "hat", e: "🎩", n: "Zylinder für Lumi", xp: 300 },
  { id: "a_dino", t: "avatar", e: "🦖", n: "Dino", xp: 400 },
  { id: "g_balloons", t: "game", e: "🎈", n: "Ballon-Rechnen", xp: 500 },
  { id: "b_glitter", t: "brush", e: "✨", n: "Glitzer-Pinsel", xp: 600 },
  { id: "tp_fantasie", t: "tpl", e: "🦄", n: "Fantasie-Ausmalbilder", xp: 700 },
  { id: "l_krone", t: "lumi", slot: "hat", e: "👑", n: "Krone für Lumi", xp: 800 },
  { id: "g_puzzle", t: "game", e: "🧩", n: "Bilder-Puzzle", xp: 900 },
  { id: "b_rainbow", t: "brush", e: "🌈", n: "Regenbogen-Pinsel", xp: 1000 },
  { id: "a_drache", t: "avatar", e: "🐉", n: "Drache", xp: 1100 },
  { id: "g_stars", t: "game", e: "⭐", n: "Sterne fangen", xp: 1200 },
  { id: "l_sonnenbrille", t: "lumi", slot: "face", e: "🕶️", n: "Sonnenbrille für Lumi", xp: 1300 },
  { id: "st_spass", t: "stamps", e: "🚀", n: "Stempel: Spaß", xp: 1400, list: ["🚀", "🚗", "⚽", "🎈", "🏰", "🍦"] },
  { id: "a_roboter", t: "avatar", e: "🤖", n: "Roboter", xp: 1500 },
  // --- im Shop für Taler ---
  { id: "l_kappe", t: "lumi", slot: "hat", e: "🧢", n: "Kappe", cost: 10 },
  { id: "l_sonnenhut", t: "lumi", slot: "hat", e: "👒", n: "Sonnenhut", cost: 10 },
  { id: "l_doktorhut", t: "lumi", slot: "hat", e: "🎓", n: "Doktorhut", cost: 15 },
  { id: "l_brille", t: "lumi", slot: "face", e: "👓", n: "Brille", cost: 8 },
  { id: "l_taucher", t: "lumi", slot: "face", e: "🥽", n: "Taucherbrille", cost: 12 },
  { id: "l_schleife", t: "lumi", slot: "neck", e: "🎀", n: "Schleife", cost: 8 },
  { id: "l_schal", t: "lumi", slot: "neck", e: "🧣", n: "Schal", cost: 10 },
  { id: "l_zauberstab", t: "lumi", slot: "hand", e: "🪄", n: "Zauberstab", cost: 15 },
  { id: "l_ballon", t: "lumi", slot: "hand", e: "🎈", n: "Luftballon", cost: 6 },
  { id: "l_ball", t: "lumi", slot: "hand", e: "⚽", n: "Fußball", cost: 6 },
  { id: "l_blume", t: "lumi", slot: "hand", e: "🌻", n: "Blume", cost: 6 },
  { id: "a_delfin", t: "avatar", e: "🐬", n: "Delfin", cost: 12 },
  { id: "a_flamingo", t: "avatar", e: "🦩", n: "Flamingo", cost: 12 },
  { id: "a_wal", t: "avatar", e: "🐳", n: "Wal", cost: 12 },
  { id: "a_papagei", t: "avatar", e: "🦜", n: "Papagei", cost: 12 },
  { id: "a_biene", t: "avatar", e: "🐝", n: "Biene", cost: 10 },
  { id: "a_alien", t: "avatar", e: "👽", n: "Außerirdischer", cost: 15 },
  { id: "st_suess", t: "stamps", e: "🍭", n: "Stempel: Süßes", cost: 10, list: ["🍭", "🧁", "🍩", "🍓", "🍪"] },
  { id: "st_weltall", t: "stamps", e: "🪐", n: "Stempel: Weltall", cost: 12, list: ["🌙", "🪐", "☄️", "👽", "🛸"] },
  { id: "c_gold", t: "color", e: "🥇", n: "Gold und Silber", cost: 10, list: ["#d4a017", "#b8bec6"] },
  { id: "c_neon", t: "color", e: "💡", n: "Neonfarben", cost: 10, list: ["#39ff14", "#ff1493", "#00e5ff"] }
];
const RW = Object.fromEntries(REWARDS.map(r => [r.id, r]));
const coinsOf = () => (D() ? D().coins : 0);
function owns(id) {
  const r = RW[id], d = D();
  if (!r || !d) return false;
  return r.xp ? d.xp >= r.xp : d.owned.includes(id);
}
const ownedOf = t => REWARDS.filter(r => r.t === t && owns(r.id));
const LADDER = REWARDS.filter(r => r.xp).sort((a, b) => a.xp - b.xp);
/* Nach dem Üben: neue Punkte → Taler, und was ist neu freigeschaltet? */
function gainPoints(oldXp, newXp) {
  const d = D();
  d.coins += Math.max(1, Math.round((newXp - oldXp) / 10));
  const fresh = LADDER.filter(r => r.xp > oldXp && r.xp <= newXp);
  // nach der letzten Stufe: alle 100 Punkte 5 Bonus-Taler
  const last = LADDER[LADDER.length - 1].xp;
  let bonus = 0;
  for (let k = Math.max(last + 100, Math.floor(oldXp / 100) * 100 + 100); k <= newXp; k += 100) bonus += 5;
  d.coins += bonus;
  return { fresh, bonus };
}
function nextReward() {
  const d = D(), r = LADDER.find(x => x.xp > d.xp);
  if (r) return { r, need: r.xp - d.xp, p: 1 - (r.xp - d.xp) / 100 };
  const nx = Math.floor(d.xp / 100) * 100 + 100;
  return { r: { e: "🎁", n: "Überraschung: 5 Bonus-Taler" }, need: nx - d.xp, p: (d.xp % 100) / 100 };
}

/* ---------- Lumi mit Verkleidung ---------- */
function lumi(cls = "") {
  const d = G.cur && D();
  const L = (d && d.lumi) || {};
  const it = slot => { const r = RW[L[slot]]; return r && owns(r.id) ? `<i class="l-${slot}">${r.e}</i>` : ""; };
  return `<span class="lumi ${cls}">🦉${it("hat")}${it("face")}${it("neck")}${it("hand")}</span>`;
}

/* ---------- Bildschirm „Belohnungen“ ---------- */
function rewardCard(r) {
  const has = owns(r.id), d = D();
  const L = d.lumi || {};
  let state = "", act = "";
  if (has) {
    if (r.t === "lumi") { const on = L[r.slot] === r.id; state = on ? "✅ an" : "anziehen"; act = `data-rwequip="${r.id}"`; }
    else if (r.t === "avatar") { const on = P().av === r.e; state = on ? "✅ dein Tier" : "auswählen"; act = `data-rwequip="${r.id}"`; }
    else if (r.t === "game") { state = `▶️ ${GAME_COST} 🪙`; act = `data-game="${r.id}"`; }
    else state = "✅ hast du";
  } else if (r.xp) state = `🔒 ab ${r.xp} Punkten`;
  else { state = `🪙 ${r.cost}`; act = `data-rwbuy="${r.id}"`; }
  return `<button class="rw ${has ? "has" : r.xp ? "lock" : "buy"}" ${act}><span class="rw-e">${r.e}</span><span class="rw-n">${esc(r.n)}</span><span class="rw-s">${state}</span></button>`;
}
function renderShop() {
  const d = D(), nx = nextReward();
  const sec = (title, list) => `<div class="sec"><h3>${title}</h3></div><div class="rw-grid">${list.map(rewardCard).join("")}</div>`;
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">🎁 Belohnungen</div></div>
    <div class="stats" style="grid-template-columns:1fr 1fr">
      <div class="stat"><b>🏅 ${d.xp}</b><span>Punkte gesammelt</span></div>
      <div class="stat"><b>🪙 ${d.coins}</b><span>Taler zum Ausgeben</span></div>
    </div>
    <div class="card next-rw"><div class="row"><span class="rw-e" style="font-size:44px">${nx.r.e}</span><div class="sp"><div class="muted">Nächste Belohnung – noch ${nx.need} Punkte</div><b style="font-size:19px">${esc(nx.r.n)}</b><div class="bar" style="margin-top:6px;--c:var(--sun)"><i style="width:${Math.round(nx.p * 100)}%"></i></div></div></div></div>
    <div class="muted" style="margin:10px 2px">Alle <b>100 Punkte</b> wird etwas Neues frei. Für je <b>10 Punkte</b> bekommst du <b>1 Taler 🪙</b>. Mit Talern kaufst du Sachen im Shop – und ein Mini-Spiel kostet <b>${GAME_COST} Taler</b>.</div>
    <div class="lumi-box"><div class="lumi-big">${lumi("big")}</div><div><b>Lumi verkleiden</b><div class="muted">Tippe auf ein Teil zum An- oder Ausziehen.</div></div></div>
    ${sec("🎮 Mini-Spiele", REWARDS.filter(r => r.t === "game"))}
    ${sec("🦉 Sachen für Lumi", REWARDS.filter(r => r.t === "lumi"))}
    ${sec("🐾 Tiere fürs Profil", REWARDS.filter(r => r.t === "avatar"))}
    ${sec("🎨 Malsachen", REWARDS.filter(r => ["stamps", "brush", "color", "tpl"].includes(r.t)))}
  </div>`;
}
function rewardClick(ds) {
  const d = D();
  if (ds.rwbuy) {
    const r = RW[ds.rwbuy];
    if (d.coins < r.cost) { toast(`Dafür brauchst du ${r.cost} Taler 🪙. Du hast ${d.coins}. Mach noch eine Übung!`); return true; }
    ask(`<span style="font-size:44px">${r.e}</span><br>${esc(r.n)} für <b>${r.cost} 🪙</b> kaufen?`, "Ja, kaufen!", "Nein", "🛒").then(ok => {
      if (!ok) return;
      d.coins -= r.cost; d.owned.push(r.id);
      if (r.t === "lumi") { d.lumi = d.lumi || {}; d.lumi[r.slot] = r.id; }
      if (r.t === "avatar") P().av = r.e;
      save(); confetti(16); tone([523, 659, 784, 1047]); renderShop();
      toast(`🎉 ${r.n} gehört jetzt dir!`);
    });
    return true;
  }
  if (ds.rwequip) {
    const r = RW[ds.rwequip];
    if (r.t === "lumi") { d.lumi = d.lumi || {}; d.lumi[r.slot] = d.lumi[r.slot] === r.id ? null : r.id; }
    if (r.t === "avatar") P().av = r.e;
    save(); tone([880], "sine", 0, 0.1, 0.05); renderShop();
    return true;
  }
  if (ds.game) { startGame(ds.game); return true; }
  return false;
}
