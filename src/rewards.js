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
  { id: "g_race", t: "game", e: "🏎️", n: "Rechen-Rennen", xp: 1600 },
  { id: "th_weltall", t: "theme", e: "🌌", n: "Hintergrund: Weltall", xp: 1700 },
  { id: "p_kueken", t: "lumi", slot: "pet", e: "🐣", n: "Küken als Freund für Lumi", xp: 1800 },
  { id: "tp_mandala2", t: "tpl", e: "🌀", n: "10 neue Mandalas", xp: 1900 },
  { id: "g_ttt", t: "game", e: "⭕", n: "Tic-Tac-Toe", xp: 2000 },
  { id: "a_hai", t: "avatar", e: "🦈", n: "Hai", xp: 2100 },
  { id: "st_meer", t: "stamps", e: "🐠", n: "Stempel: Meer", xp: 2200, list: ["🐠", "🐙", "🦀", "🐚", "🐳", "🪸"] },
  { id: "l_medaille", t: "lumi", slot: "neck", e: "🏅", n: "Medaille für Lumi", xp: 2300 },
  { id: "g_hang", t: "game", e: "🔎", n: "Wort-Detektiv", xp: 2400 },
  { id: "b_stars", t: "brush", e: "🌟", n: "Sternen-Pinsel", xp: 2500 },
  { id: "th_meer", t: "theme", e: "🌊", n: "Hintergrund: Unterwasser", xp: 2600 },
  { id: "a_otter", t: "avatar", e: "🦦", n: "Otter", xp: 2700 },
  { id: "g_mole", t: "game", e: "🐹", n: "Hamster hauen", xp: 2800 },
  { id: "tp_zahlen2", t: "tpl", e: "🔢", n: "Zahlen 11 bis 20 zum Ausmalen", xp: 2900 },
  { id: "l_pokal", t: "lumi", slot: "hand", e: "🏆", n: "Pokal für Lumi", xp: 3000 },
  { id: "p_katze", t: "lumi", slot: "pet", e: "🐱", n: "Kätzchen als Freund für Lumi", xp: 3100 },
  { id: "g_scramble", t: "game", e: "🔤", n: "Buchstaben-Salat", xp: 3200 },
  { id: "c_pastell", t: "color", e: "🎨", n: "Pastellfarben", xp: 3300, list: ["#ffd1dc", "#c1e1c1", "#aec6cf", "#fdfd96", "#e0bbe4"] },
  { id: "th_wald", t: "theme", e: "🌲", n: "Hintergrund: Wald", xp: 3400 },
  { id: "a_pfau", t: "avatar", e: "🦚", n: "Pfau", xp: 3500 },
  { id: "g_simon", t: "game", e: "🎵", n: "Farben-Melodie", xp: 3600 },
  { id: "st_gesichter", t: "stamps", e: "😎", n: "Stempel: Gesichter", xp: 3700, list: ["😀", "😎", "🤩", "😜", "🥳", "😴"] },
  { id: "tp_muster", t: "tpl", e: "🔷", n: "Muster zum Ausmalen", xp: 3800 },
  { id: "l_gitarre", t: "lumi", slot: "hand", e: "🎸", n: "Gitarre für Lumi", xp: 3900 },
  { id: "g_four", t: "game", e: "🔴", n: "Vier gewinnt", xp: 4000 },
  { id: "a_krokodil", t: "avatar", e: "🐊", n: "Krokodil", xp: 4100 },
  { id: "th_abend", t: "theme", e: "🌅", n: "Hintergrund: Sonnenuntergang", xp: 4200 },
  { id: "p_hund", t: "lumi", slot: "pet", e: "🐶", n: "Hündchen als Freund für Lumi", xp: 4300 },
  { id: "g_tf", t: "game", e: "✅", n: "Wahr oder falsch?", xp: 4400 },
  { id: "b_chalk", t: "brush", e: "🖍️", n: "Kreide-Pinsel", xp: 4500 },
  { id: "st_musik", t: "stamps", e: "🎹", n: "Stempel: Musik", xp: 4600, list: ["🎸", "🎹", "🥁", "🎺", "🎻", "🎵"] },
  { id: "l_helm", t: "lumi", slot: "hat", e: "⛑️", n: "Helm für Lumi", xp: 4700 },
  { id: "g_snake", t: "game", e: "🐍", n: "Schlange", xp: 4800 },
  { id: "th_regenbogen", t: "theme", e: "🌈", n: "Hintergrund: Regenbogen", xp: 4900 },
  { id: "bd_champion", t: "badge", e: "🏆", n: "Titel: Lern-Champion", xp: 5000 },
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
  { id: "c_neon", t: "color", e: "💡", n: "Neonfarben", cost: 10, list: ["#39ff14", "#ff1493", "#00e5ff"] },
  { id: "l_eis", t: "lumi", slot: "hand", e: "🍦", n: "Eis", cost: 6 },
  { id: "l_lolli", t: "lumi", slot: "hand", e: "🍭", n: "Lolli", cost: 6 },
  { id: "l_drachen", t: "lumi", slot: "hand", e: "🪁", n: "Drachen", cost: 8 },
  { id: "l_kette", t: "lumi", slot: "neck", e: "📿", n: "Kette", cost: 8 },
  { id: "p_maus", t: "lumi", slot: "pet", e: "🐭", n: "Mäuschen als Freund", cost: 15 },
  { id: "p_frosch", t: "lumi", slot: "pet", e: "🐸", n: "Frosch als Freund", cost: 15 },
  { id: "p_schildi", t: "lumi", slot: "pet", e: "🐢", n: "Schildkröte als Freund", cost: 15 },
  { id: "p_falter", t: "lumi", slot: "pet", e: "🦋", n: "Schmetterling als Freund", cost: 15 },
  { id: "a_robbe", t: "avatar", e: "🦭", n: "Robbe", cost: 12 },
  { id: "a_faultier", t: "avatar", e: "🦥", n: "Faultier", cost: 12 },
  { id: "a_kaenguru", t: "avatar", e: "🦘", n: "Känguru", cost: 12 },
  { id: "a_hoernchen", t: "avatar", e: "🐿️", n: "Eichhörnchen", cost: 12 },
  { id: "a_lama", t: "avatar", e: "🦙", n: "Lama", cost: 12 },
  { id: "st_natur", t: "stamps", e: "🍄", n: "Stempel: Natur", cost: 10, list: ["🌳", "🍄", "🌵", "🌻", "🍀", "🐝"] },
  { id: "c_erde", t: "color", e: "🪵", n: "Erdfarben", cost: 10, list: ["#6b4f3a", "#a67c52", "#c8a165", "#556b2f"] },
  { id: "th_blumen", t: "theme", e: "🌸", n: "Hintergrund: Blumenwiese", cost: 20 },
  { id: "th_suess", t: "theme", e: "🍬", n: "Hintergrund: Süßigkeiten", cost: 20 }
];
const RW = Object.fromEntries(REWARDS.map(r => [r.id, r]));
const coinsOf = () => (D() ? D().coins : 0);
function owns(id) {
  const r = RW[id], d = D();
  if (!r || !d) return false;
  if (r.free) return true;
  return r.xp ? d.xp >= r.xp : d.owned.includes(id);
}
const ownedOf = t => REWARDS.filter(r => r.t === t && owns(r.id));
const LADDER = REWARDS.filter(r => r.xp).sort((a, b) => a.xp - b.xp);
/* Nach dem Üben: neue Punkte → Taler, und was ist neu freigeschaltet? */
function gainPoints(oldXp, newXp, withCoins = true) {
  const d = D();
  if (withCoins) d.coins += Math.max(1, Math.round((newXp - oldXp) / 10));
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
function lumi(cls = "", seasonal = false) {
  const d = G.cur && D();
  const L = (d && d.lumi) || {};
  const sa = seasonal && typeof curSeason === "function" && curSeason(); // Jahreszeit-Sachen nur, wenn der Platz frei ist (1.22)
  const it = slot => { const r = RW[L[slot]]; return r && owns(r.id) ? `<i class="l-${slot}">${r.e}</i>` : sa && sa.acc[0] === slot ? `<i class="l-${slot}">${sa.acc[1]}</i>` : ""; };
  return `<span class="lumi ${cls}">🦉${it("hat")}${it("face")}${it("neck")}${it("hand")}${it("pet")}</span>`;
}

/* ---------- Bildschirm „Belohnungen“ ---------- */
function rewardCard(r) {
  const has = owns(r.id), d = D();
  const L = d.lumi || {};
  let state = "", act = "";
  if (has) {
    if (r.t === "lumi") { const on = L[r.slot] === r.id; state = on ? "✅ an" : "anziehen"; act = `data-rwequip="${r.id}"`; }
    else if (r.t === "avatar") { const on = P().av === r.e; state = on ? "✅ dein Tier" : "auswählen"; act = `data-rwequip="${r.id}"`; }
    else if (r.t === "game") { const tr = (d.troph || {})[r.id] || 0; state = `${["", "🥉", "🥈", "🥇"][tr]} ▶️ ${GAME_COST} 🪙`; act = `data-game="${r.id}"`; }
    else if (r.t === "theme") { const on = d.theme === r.id; state = on ? "✅ an" : "anschalten"; act = `data-rwequip="${r.id}"`; }
    else state = "✅ hast du";
  } else if (r.xp) state = `🔒 ab ${r.xp} Punkten`;
  else { state = `🪙 ${r.cost}`; act = `data-rwbuy="${r.id}"`; }
  const learn = r.t === "game" && typeof GAME_DEFS !== "undefined" && GAME_DEFS[r.id] && GAME_DEFS[r.id].learn;
  return `<button class="rw ${has ? "has" : r.xp ? "lock" : "buy"}" ${act}><span class="rw-e">${r.e}</span><span class="rw-n">${learn ? "📚 " : ""}${esc(r.n)}</span><span class="rw-s">${state}</span></button>`;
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
    <div class="muted" style="margin:10px 2px">Alle <b>100 Punkte</b> wird etwas Neues frei (bis 5000). Für je <b>10 Punkte</b> bekommst du <b>1 Taler 🪙</b>. Ein Mini-Spiel kostet <b>${GAME_COST} Taler</b> – wer gut spielt, gewinnt Taler zurück: 🥉 2, 🥈 4, 🥇 6 Taler. Lernspiele (📚) geben auch Punkte!</div>
    <div class="lumi-box"><div class="lumi-big">${lumi("big")}</div><div><b>Lumi verkleiden</b><div class="muted">Tippe auf ein Teil zum An- oder Ausziehen.</div></div></div>
    <button class="tile c-sun" data-go="house" style="--c:#e0782f;margin-top:12px;width:100%"><span class="ic">🏠</span><span><b>Lumis Haus</b><small>Möbel kaufen und einrichten</small></span></button>
    <button class="tile c-grn" data-act="horse" style="--c:#c9772f;margin-top:12px;width:100%"><span class="ic">🐎</span><span><b>Pferderennen</b><small>Für 1–4 Spieler – kostenlos</small></span></button>
    <button class="tile c-grn" data-act="car" style="--c:#e53935;margin-top:12px;width:100%"><span class="ic">🏎️</span><span><b>Autorennen</b><small>Mit Boxenstopp – für 1–4 Spieler, kostenlos</small></span></button>
    ${sec("🎮 Mini-Spiele", REWARDS.filter(r => r.t === "game"))}
    ${sec("🦉 Sachen und Freunde für Lumi", REWARDS.filter(r => r.t === "lumi"))}
    ${sec("🐾 Tiere fürs Profil", REWARDS.filter(r => r.t === "avatar"))}
    ${sec("🎨 Malsachen", REWARDS.filter(r => ["stamps", "brush", "color", "tpl"].includes(r.t)))}
    ${sec("🖼️ Hintergründe für die App", REWARDS.filter(r => r.t === "theme"))}
    ${sec("🏆 Titel", REWARDS.filter(r => r.t === "badge"))}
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
      if (r.t === "theme") { d.theme = r.id; applyTheme(); }
      save(); confetti(16); tone([523, 659, 784, 1047]); renderShop();
      toast(`🎉 ${r.n} gehört jetzt dir!`);
    });
    return true;
  }
  if (ds.rwequip) {
    const r = RW[ds.rwequip];
    if (r.t === "lumi") { d.lumi = d.lumi || {}; d.lumi[r.slot] = d.lumi[r.slot] === r.id ? null : r.id; }
    if (r.t === "avatar") P().av = r.e;
    if (r.t === "theme") { d.theme = d.theme === r.id ? null : r.id; applyTheme(); }
    save(); tone([880], "sine", 0, 0.1, 0.05); renderShop();
    return true;
  }
  if (ds.game) { startGame(ds.game); return true; }
  return false;
}

/* ---------- App-Hintergründe (1.15) ---------- */
function applyTheme() {
  const d = G.cur && G.data[G.cur];
  const t = d && d.theme && owns(d.theme) ? d.theme.replace("th_", "") : "";
  if (t) document.body.dataset.theme = t; else delete document.body.dataset.theme;
}
