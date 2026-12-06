/* ======================= LUMIS HAUS (1.17) – seit 1.30 ein Baumhaus =======================
   1.30: Baumhaus mit 4 Etagen (Spielzimmer, Schlafzimmer, Bad, Wohnzimmer mit Küche) + 2 Gärten unten. Jedes Teil gehört in bestimmte Zimmer (ROOM_OF / KIND_ROOMS) –
   gekauft und eingestellt wird nur, was ins Zimmer passt. Daten: D().house = {rooms:{<zimmer>:{items,lumi,wall,floor}}, lroom}.
   Wunsch: ein Haus für die Eule, Möbel kaufen und ins Haus stellen.
   Möbel/Tapeten/Böden sind Belohnungen wie im Shop (t: furn | wall | floor, gekauft mit Taler → D().owned, `free` = von Anfang an da).
   Einrichtung: D().house = {items:[{id,x,y,s,f}], lumi:{x,y,s,f}, wall, floor}  – x/y in % des Zimmers (Fußpunkt), s = Größe (% der Breite), f = gespiegelt. */
const HOUSE_ITEMS = [
  // Möbel
  { id: "h_bett", k: "m", e: "🛏️", n: "Bett", free: true },
  { id: "h_fenster", k: "f", e: "🪟", n: "Fenster", w: 1, free: true },
  { id: "h_sofa", k: "m", e: "🛋️", n: "Sofa", cost: 10 },
  { id: "h_stuhl", k: "m", e: "🪑", n: "Stuhl", cost: 5 },
  { id: "h_schrank", k: "m", e: "🗄️", n: "Schrank", cost: 8 },
  { id: "h_tuer", k: "m", e: "🚪", n: "Tür", cost: 6 },
  { id: "h_spiegel", k: "m", e: "🪞", n: "Spiegel", w: 1, cost: 6 },
  { id: "h_wanne", k: "m", e: "🛁", n: "Badewanne", cost: 12 },
  { id: "h_dusche", k: "m", e: "🚿", n: "Dusche", w: 1, cost: 8 },
  { id: "h_klo", k: "m", e: "🚽", n: "Klo", cost: 6 },
  { id: "h_tv", k: "m", e: "📺", n: "Fernseher", cost: 12 },
  { id: "h_pc", k: "m", e: "💻", n: "Computer", cost: 12 },
  { id: "h_klavier", k: "m", e: "🎹", n: "Klavier", cost: 15 },
  { id: "h_koffer", k: "m", e: "🧳", n: "Koffer", cost: 5 },
  // Deko
  { id: "h_pflanze", k: "d", e: "🪴", n: "Pflanze", free: true },
  { id: "h_nest", k: "d", e: "🪺", n: "Eulen-Nest", cost: 8 },
  { id: "h_kaktus", k: "d", e: "🌵", n: "Kaktus", cost: 4 },
  { id: "h_blumen", k: "d", e: "💐", n: "Blumenstrauß", cost: 5 },
  { id: "h_bild", k: "d", e: "🖼️", n: "Bild", w: 1, cost: 6 },
  { id: "h_uhr", k: "d", e: "🕰️", n: "Uhr", cost: 8 },
  { id: "h_lampe", k: "d", e: "💡", n: "Lampe", w: 1, cost: 5 },
  { id: "h_kerze", k: "d", e: "🕯️", n: "Kerze", cost: 4 },
  { id: "h_buecher", k: "d", e: "📚", n: "Bücher", cost: 5 },
  { id: "h_korb", k: "d", e: "🧺", n: "Korb", cost: 4 },
  { id: "h_laterne", k: "d", e: "🏮", n: "Laterne", w: 1, cost: 6 },
  { id: "h_disco", k: "d", e: "🪩", n: "Discokugel", w: 1, cost: 12 },
  { id: "h_regenbogen", k: "d", e: "🌈", n: "Regenbogen", w: 1, cost: 8 },
  { id: "h_stern", k: "d", e: "⭐", n: "Stern", w: 1, cost: 4 },
  { id: "h_mond", k: "d", e: "🌙", n: "Mond", w: 1, cost: 4 },
  { id: "h_fisch", k: "d", e: "🐠", n: "Goldfisch", cost: 8 },
  { id: "h_baum", k: "d", e: "🎄", n: "Weihnachtsbaum", cost: 10 },
  // Spielsachen
  { id: "h_teddy", k: "s", e: "🧸", n: "Teddy", cost: 6 },
  { id: "h_puppe", k: "s", e: "🪆", n: "Puppe", cost: 6 },
  { id: "h_ball", k: "s", e: "🏀", n: "Ball", cost: 4 },
  { id: "h_yoyo", k: "s", e: "🪀", n: "Jo-Jo", cost: 4 },
  { id: "h_puzzle", k: "s", e: "🧩", n: "Puzzle", cost: 4 },
  { id: "h_konsole", k: "s", e: "🎮", n: "Spielkonsole", cost: 10 },
  { id: "h_zug", k: "s", e: "🚂", n: "Eisenbahn", cost: 8 },
  { id: "h_trommel", k: "s", e: "🥁", n: "Trommel", cost: 8 },
  { id: "h_drachen", k: "s", e: "🪁", n: "Drachen", w: 1, cost: 6 },
  { id: "h_ballons", k: "s", e: "🎈", n: "Luftballons", w: 1, cost: 4 },
  { id: "h_rutsche", k: "s", e: "🛝", n: "Rutsche", cost: 15 },
  { id: "h_karussell", k: "s", e: "🎠", n: "Karussell", cost: 15 },
  // Essen
  { id: "h_torte", k: "e", e: "🎂", n: "Torte", cost: 8 },
  { id: "h_kekse", k: "e", e: "🍪", n: "Kekse", cost: 4 },
  { id: "h_muffin", k: "e", e: "🧁", n: "Muffin", cost: 4 },
  { id: "h_pizza", k: "e", e: "🍕", n: "Pizza", cost: 5 },
  { id: "h_melone", k: "e", e: "🍉", n: "Melone", cost: 4 },
  { id: "h_obst", k: "e", e: "🍎", n: "Apfel", cost: 4 },
  // Fenster (1.19)
  { id: "h_f_rund", k: "f", e: "⭕", n: "Rundes Fenster", w: 1, cost: 6, art: `<span class="win rund"></span>` },
  { id: "h_f_bogen", k: "f", e: "🪟", n: "Bogenfenster", w: 1, cost: 6, art: `<span class="win bogen"></span>` },
  { id: "h_f_breit", k: "f", e: "🪟", n: "Großes Fenster", w: 1, cost: 8, art: `<span class="win breit"></span>` },
  { id: "h_f_vorhang", k: "f", e: "🪟", n: "Fenster mit Vorhang", w: 1, cost: 8, art: `<span class="win vh"><i class="dr l"></i><i class="dr r"></i><i class="val"></i></span>` },
  { id: "h_f_blumen", k: "f", e: "🌷", n: "Fenster mit Blumen", w: 1, cost: 8, art: `<span class="win"><i class="fbox">🌷🌼🌷</i></span>` },
  { id: "h_f_nacht", k: "f", e: "🌙", n: "Nacht-Fenster", w: 1, cost: 8, art: `<span class="win nacht"><i class="mo">🌙</i><i class="st1 twk">✨</i></span>` },
  { id: "h_f_bunt", k: "f", e: "🌈", n: "Buntglas-Fenster", w: 1, cost: 10, art: `<span class="win bunt"></span>` },
  // Tiere (drinnen und draußen)
  { id: "h_katze", k: "t", e: "🐈", n: "Katze", cost: 10, anim: "live" },
  { id: "h_hund", k: "t", e: "🐕", n: "Hund", cost: 10, anim: "live" },
  { id: "h_hase", k: "t", e: "🐇", n: "Hase", cost: 8, anim: "live" },
  { id: "h_igel", k: "t", e: "🦔", n: "Igel", cost: 6, anim: "live" },
  { id: "h_eichhorn", k: "t", e: "🐿️", n: "Eichhörnchen", cost: 8, anim: "live" },
  { id: "h_huhn", k: "t", e: "🐔", n: "Huhn", cost: 6, anim: "live" },
  { id: "h_vogel", k: "t", e: "🐦", n: "Vogel", cost: 6, anim: "fly" },
  { id: "h_falter", k: "t", e: "🦋", n: "Schmetterling", cost: 5, anim: "fly" },
  { id: "h_biene", k: "t", e: "🐝", n: "Biene", cost: 4, anim: "fly" },
  { id: "h_frosch", k: "t", e: "🐸", n: "Frosch", cost: 5, anim: "live" },
  { id: "h_schnecke", k: "t", e: "🐌", n: "Schnecke", cost: 4 },
  { id: "h_pony", k: "t", e: "🐎", n: "Pony", cost: 15, anim: "live" },
  // Garten: Bäume und Pflanzen
  { id: "h_tanne", k: "g", e: "🌲", n: "Tannenbaum", free: true },
  { id: "h_obstbaum", k: "g", e: "🌳", n: "Apfelbaum", free: true, art: `<span class="cmp">🌳<i style="left:20%;top:30%">🍎</i><i style="left:55%;top:42%">🍎</i><i style="left:40%;top:10%">🍎</i><i style="left:66%;top:16%">🍎</i><i style="left:30%;top:50%">🍎</i></span>` },
  { id: "h_birnbaum", k: "g", e: "🌳", n: "Birnbaum", cost: 8, art: `<span class="cmp">🌳<i style="left:24%;top:26%">🍐</i><i style="left:58%;top:38%">🍐</i><i style="left:44%;top:8%">🍐</i></span>` },
  { id: "h_kirschbaum", k: "g", e: "🌸", n: "Kirschblüten-Baum", cost: 10, art: `<span class="cmp">🌳<i style="left:18%;top:22%">🌸</i><i style="left:52%;top:36%">🌸</i><i style="left:38%;top:6%">🌸</i><i style="left:66%;top:12%">🌸</i><i style="left:30%;top:46%">🌸</i></span>` },
  { id: "h_laubbaum", k: "g", e: "🌳", n: "Laubbaum", cost: 6 },
  { id: "h_palme", k: "g", e: "🌴", n: "Palme", cost: 8 },
  { id: "h_busch", k: "g", e: "🌿", n: "Busch", cost: 4 },
  { id: "h_beet", k: "g", e: "🌷", n: "Blumenbeet", cost: 6, ds: 14, art: `<span class="bed">🌷🌼🌷🌸🌷</span>` },
  { id: "h_sonnenblume", k: "g", e: "🌻", n: "Sonnenblume", cost: 4 },
  { id: "h_pilz", k: "g", e: "🍄", n: "Pilz", cost: 4 },
  { id: "h_kuerbis", k: "g", e: "🎃", n: "Kürbis", cost: 5 },
  { id: "h_felsen", k: "g", e: "🪨", n: "Felsen", cost: 4 },
  // Garten: Weihnachten
  { id: "h_lichterkette", k: "x", e: "💡", n: "Lichterkette", w: 1, cost: 8, ds: 14, art: "LK" },
  { id: "h_lichtertanne", k: "x", e: "🎄", n: "Tanne mit Lichtern", cost: 12, art: "LT" },
  { id: "h_schneemann", k: "x", e: "⛄", n: "Schneemann", cost: 8 },
  { id: "h_rentier", k: "x", e: "🦌", n: "Leucht-Rentier", cost: 10, anim: "glow" },
  { id: "h_schlitten", k: "x", e: "🛷", n: "Schlitten", cost: 6 },
  { id: "h_geschenke", k: "x", e: "🎁", n: "Geschenke", cost: 4 },
  { id: "h_nikolaus", k: "x", e: "🎅", n: "Nikolaus", cost: 10 },
  { id: "h_wstern", k: "x", e: "🌟", n: "Leuchtstern", w: 1, cost: 5, anim: "twk" },
  { id: "h_flocke", k: "x", e: "❄️", n: "Schneeflocke", w: 1, cost: 4, anim: "twk" },
  // Garten-Sachen
  { id: "h_teich", k: "o", e: "🦆", n: "Teich mit Enten", cost: 15, ds: 15, art: `<span class="pond"><i class="reed">🌾</i><i class="duck">🦆</i><i class="duck d2">🦆</i></span>` },
  { id: "h_huette", k: "o", e: "🛖", n: "Hundehütte", cost: 10, art: `<span class="dh"><i class="dh-roof"></i><i class="dh-door"></i></span>` },
  { id: "h_zaun", k: "o", e: "🪵", n: "Gartenzaun", cost: 4, ds: 13, art: `<span class="zaun"></span>` },
  { id: "h_sandkasten", k: "o", e: "🪣", n: "Sandkasten", cost: 8, ds: 15, art: `<span class="sand"><i>🪣</i></span>` },
  { id: "h_schaukel", k: "o", e: "🎠", n: "Schaukel", cost: 12, art: `<span class="swing"><i class="sw-s"></i></span>` },
  { id: "h_trampolin", k: "o", e: "🤸", n: "Trampolin", cost: 12, ds: 17, art: `<span class="tramp"></span>` },
  { id: "h_brunnen", k: "o", e: "⛲", n: "Brunnen", cost: 12 },
  { id: "h_zelt", k: "o", e: "⛺", n: "Zelt", cost: 8 },
  { id: "h_fahrrad", k: "o", e: "🚲", n: "Fahrrad", cost: 8 },
  { id: "h_briefkasten", k: "o", e: "📫", n: "Briefkasten", cost: 5 },
  { id: "h_holz", k: "o", e: "🪵", n: "Holzstapel", cost: 4 },
  // Baumhaus (1.30): Teile für Bad, Küche, Schlaf- und Spielzimmer
  { id: "h_waschbecken", k: "m", e: "🚰", n: "Waschbecken", cost: 8 },
  { id: "h_waage", k: "m", e: "⚖️", n: "Waage", cost: 5 },
  { id: "h_seife", k: "d", e: "🧼", n: "Seife", cost: 3 },
  { id: "h_zahnbuerste", k: "d", e: "🪥", n: "Zahnbürste", cost: 3 },
  { id: "h_duschgel", k: "d", e: "🧴", n: "Duschgel", cost: 3 },
  { id: "h_schwamm", k: "d", e: "🧽", n: "Schwamm", cost: 3 },
  { id: "h_badeente", k: "s", e: "🦆", n: "Badeente", cost: 4 },
  { id: "h_herd", k: "m", e: "🍳", n: "Herd mit Pfanne", cost: 10 },
  { id: "h_kuehlschrank", k: "m", e: "🧊", n: "Kühlschrank", cost: 10 },
  { id: "h_esstisch", k: "m", e: "🍽️", n: "Esstisch", cost: 8 },
  { id: "h_kamin", k: "m", e: "🔥", n: "Kamin", cost: 12 },
  { id: "h_topf", k: "e", e: "🍲", n: "Suppe", cost: 5 },
  { id: "h_kaffee", k: "e", e: "☕", n: "Kaffee", cost: 4 },
  { id: "h_wecker", k: "d", e: "⏰", n: "Wecker", cost: 4 },
  { id: "h_pferd", k: "s", e: "🐴", n: "Schaukelpferd", cost: 8 },
  { id: "h_klotz", k: "s", e: "🧱", n: "Bauklötze", cost: 4 },
  { id: "h_staffelei", k: "s", e: "🎨", n: "Mal-Ecke", cost: 8 }
].map(r => Object.assign(r, { t: "furn" }));
const HOUSE_WALLS = [
  { id: "w_creme", n: "Creme", css: "#fff4d6", free: true },
  { id: "w_himmel", n: "Himmelblau", css: "#d6efff", cost: 6 },
  { id: "w_rosa", n: "Rosa", css: "#ffe0ef", cost: 6 },
  { id: "w_mint", n: "Mint", css: "#dcf7e6", cost: 6 },
  { id: "w_streifen", n: "Streifen", css: "repeating-linear-gradient(90deg,#fff4d6 0 18px,#ffe1a1 18px 36px)", cost: 8 },
  { id: "w_punkte", n: "Punkte", css: "radial-gradient(#ffb3d1 3px,transparent 3.5px) 0 0/24px 24px,#fff", cost: 8 },
  { id: "w_karo", n: "Karo", css: "repeating-linear-gradient(0deg,rgba(80,160,255,.18) 0 10px,transparent 10px 30px),repeating-linear-gradient(90deg,rgba(80,160,255,.18) 0 10px,transparent 10px 30px),#fff", cost: 8 },
  { id: "w_sterne", n: "Sternenhimmel", css: "radial-gradient(#fff 1.3px,transparent 1.8px) 0 0/22px 22px,radial-gradient(#ffe066 1.5px,transparent 2px) 11px 11px/22px 22px,#2b3a75", cost: 10 }
].map(r => Object.assign(r, { t: "wall", e: "🎨" }));
const HOUSE_FLOORS = [
  { id: "fl_holz", n: "Holz", css: "repeating-linear-gradient(90deg,#c8915a 0 28px,#b07a45 28px 30px)", free: true },
  { id: "fl_teppich", n: "Blauer Teppich", css: "radial-gradient(#9cc6ff 2px,transparent 2.5px) 0 0/14px 14px,#6aa6f5", cost: 6 },
  { id: "fl_rosa", n: "Rosa Teppich", css: "radial-gradient(#ffe0ef 2px,transparent 2.5px) 0 0/14px 14px,#ffa8cc", cost: 6 },
  { id: "fl_gras", n: "Wiese", css: "radial-gradient(#9be08d 2px,transparent 2.5px) 0 0/10px 12px,#6cc25e", cost: 8 },
  { id: "fl_fliesen", n: "Fliesen", free: true, css: "conic-gradient(#fff 25%,#d4dde8 0 50%,#fff 0 75%,#d4dde8 0) 0 0/36px 36px", cost: 8 },
  { id: "fl_stein", n: "Steinboden", css: "repeating-linear-gradient(90deg,#b9b4ad 0 40px,#8d8780 40px 42px),#b9b4ad", cost: 8 }
].map(r => Object.assign(r, { t: "floor", e: "🟫" }));
[...HOUSE_ITEMS, ...HOUSE_WALLS, ...HOUSE_FLOORS].forEach(r => { REWARDS.push(r); RW[r.id] = r; });
/* Lichter: Lichterkette (Bogen) und Tanne mit Lichtern – bunte, blinkende Punkte */
(function () {
  const cols = ["#ff4d4d", "#ffd23f", "#3ddc84", "#4cc9f0", "#ff7ad9"];
  let lk = "";
  for (let i = 0; i < 11; i++) { const t = (i + 0.5) / 11; lk += `<b style="left:${(t * 100).toFixed(1)}%;top:${(8 + 62 * Math.sin(Math.PI * t)).toFixed(1)}%;color:${cols[i % 5]};animation-delay:-${(i * 0.37) % 1.2}s"></b>`; }
  RW.h_lichterkette.art = `<span class="lk">${lk}</span>`;
  const pts = [[48, 14], [38, 32], [58, 36], [30, 52], [50, 50], [66, 56], [24, 70], [42, 68], [60, 72], [74, 74]];
  RW.h_lichtertanne.art = `<span class="cmp">🌲${pts.map(([x, y], i) => `<b style="left:${x}%;top:${y}%;color:${cols[i % 5]};animation-delay:-${(i * 0.41) % 1.2}s"></b>`).join("")}</span>`;
})();
const HOUSE_CATS = [["m", "🛋️ Möbel"], ["f", "🪟 Fenster"], ["d", "🪴 Deko"], ["s", "🧸 Spielsachen"], ["e", "🧁 Leckeres"], ["t", "🐾 Tiere"]];
const GARDEN_CATS = [["g", "🌲 Bäume und Pflanzen"], ["t", "🐾 Tiere"], ["x", "🎄 Weihnachten"], ["o", "⛺ Garten-Sachen"]];
const hArt = r => r.art || (r.anim ? `<span class="${r.anim}">${r.e}</span>` : r.e);

/* ---------- Zimmer (1.30) ---------- */
const HROOMS = [
  { id: "spiel", n: "Spielzimmer", e: "🧸", sh: "Spielen" },
  { id: "schlaf", n: "Schlafzimmer", e: "🛏️", sh: "Schlafen" },
  { id: "bad", n: "Bad", e: "🛁", sh: "Bad" },
  { id: "wohn", n: "Wohnzimmer & Küche", e: "🛋️", sh: "Wohnen" },
  { id: "garten", n: "Garten", e: "🌳", sh: "Garten", out: true },
  { id: "wiese", n: "Wiese", e: "🌻", sh: "Wiese", out: true }
];
const HRM = Object.fromEntries(HROOMS.map(r => [r.id, r]));
const HR_IN = ["spiel", "schlaf", "bad", "wohn"], HR_OUT = ["garten", "wiese"];
/* In welche Zimmer passt ein Teil? Erst die Einzelregeln, sonst nach Art (k). */
const ROOM_OF = {
  h_bett: ["schlaf"], h_koffer: ["schlaf"], h_wecker: ["schlaf"], h_schrank: ["schlaf", "wohn"], h_nest: ["schlaf", "spiel"],
  h_sofa: ["wohn"], h_stuhl: ["wohn", "spiel"], h_tv: ["wohn", "spiel"], h_pc: ["wohn", "spiel"], h_klavier: ["wohn", "spiel"],
  h_herd: ["wohn"], h_kuehlschrank: ["wohn"], h_esstisch: ["wohn"], h_kamin: ["wohn"], h_baum: ["wohn"],
  h_wanne: ["bad"], h_dusche: ["bad"], h_klo: ["bad"], h_waschbecken: ["bad"], h_waage: ["bad"], h_seife: ["bad"], h_zahnbuerste: ["bad"], h_duschgel: ["bad"], h_schwamm: ["bad"], h_badeente: ["bad"],
  h_spiegel: ["bad", "schlaf"], h_fisch: ["wohn", "bad", "spiel"],
  h_teddy: ["spiel", "schlaf"], h_puppe: ["spiel", "schlaf"], h_ball: ["spiel", "garten", "wiese"], h_rutsche: ["spiel", "garten", "wiese"], h_karussell: ["spiel", "garten", "wiese"],
  h_katze: HR_IN.concat(HR_OUT), h_hund: HR_IN.concat(HR_OUT), h_hase: HR_IN.concat(HR_OUT), h_vogel: HR_IN.concat(HR_OUT),
  h_igel: HR_OUT, h_eichhorn: HR_OUT, h_huhn: HR_OUT, h_frosch: HR_OUT, h_schnecke: HR_OUT, h_pony: HR_OUT, h_falter: HR_OUT, h_biene: HR_OUT
};
const KIND_ROOMS = { m: HR_IN, f: HR_IN, d: HR_IN, s: ["spiel"], e: ["wohn"], t: HR_IN.concat(HR_OUT), g: HR_OUT, x: HR_OUT, o: HR_OUT };
const roomsOf = r => ROOM_OF[r.id] || KIND_ROOMS[r.k] || HR_IN;
const roomList = r => roomsOf(r).map(id => HRM[id].sh).join(" / ");

let HSEL = null; // ausgewähltes Teil: Zahl (Platz in der Liste) oder "lumi"
let HSCENE = "tree"; // "tree" = ganzer Baum, sonst die Nummer eines Zimmers (HROOMS)
const hIndoor = () => HSCENE !== "tree" && !(HRM[HSCENE] && HRM[HSCENE].out);
function hNewRoom(id, o) { return Object.assign({ items: [], lumi: { x: HRM[id].out ? 48 : 40, y: 96, s: 20 }, wall: "w_creme", floor: id === "bad" ? "fl_fliesen" : "fl_holz" }, o); }
function houseData() {
  const d = D();
  let h = d.house;
  if (!h || !h.rooms) { // neu, oder altes Haus (bis 1.29): jedes Teil kommt in ein Zimmer, in das es passt
    const old = h || {};
    h = d.house = { rooms: {}, lroom: "wohn" };
    HROOMS.forEach(r => (h.rooms[r.id] = hNewRoom(r.id)));
    if (!old.items && !old.gitems) {
      h.rooms.wohn.items = [{ id: "h_fenster", x: 50, y: 46, s: 24 }, { id: "h_pflanze", x: 12, y: 97, s: 15 }];
      h.rooms.schlaf.items = [{ id: "h_bett", x: 60, y: 95, s: 26 }];
      h.rooms.garten.items = [{ id: "h_tanne", x: 22, y: 90, s: 34 }, { id: "h_obstbaum", x: 74, y: 93, s: 36 }];
    } else {
      if (RW[old.wall]) h.rooms.wohn.wall = old.wall;
      if (RW[old.floor]) h.rooms.wohn.floor = old.floor;
      if (old.lumi) h.rooms.wohn.lumi = old.lumi;
      if (old.glumi) h.rooms.garten.lumi = old.glumi;
      const put = (it, out) => { const r = RW[it.id]; if (!r) return; const rs = roomsOf(r).filter(x => !!HRM[x].out === out); h.rooms[rs.includes(out ? "garten" : "wohn") ? (out ? "garten" : "wohn") : rs[0] || (out ? "garten" : "wohn")].items.push(it); };
      (old.items || []).forEach(it => put(it, false));
      (old.gitems || []).forEach(it => put(it, true));
    }
  }
  if (!h.lroom || !HRM[h.lroom]) h.lroom = "wohn";
  HROOMS.forEach(r => {
    const o = h.rooms[r.id] || (h.rooms[r.id] = hNewRoom(r.id));
    if (!o.lumi) o.lumi = hNewRoom(r.id).lumi;
    o.items = (o.items || []).filter(it => RW[it.id] && owns(it.id) && roomsOf(RW[it.id]).includes(r.id));
    if (!RW[o.wall] || !owns(o.wall)) o.wall = "w_creme";
    if (!RW[o.floor] || !owns(o.floor)) o.floor = "fl_holz";
  });
  return h;
}
const hRoom = h => h.rooms[HSCENE];
const hList = h => hRoom(h).items;
const hPart = (h, k) => (k === "lumi" ? hRoom(h).lumi : hList(h)[k]);
/* Räumlich (1.18): Zimmer mit Perspektive. Rückwand-Unterkante liegt bei 74 % der Höhe, Fluchtpunkt bei 35 %.
   Auf dem Boden werden Teile nach hinten kleiner, an der Rückwand haben sie die Größe der Wand (0,6). */
const HZ_BACK = 74, HZ_EYE = 35;
const hzScale = y => (y >= HZ_BACK ? (y - HZ_EYE) / (100 - HZ_EYE) : (HZ_BACK - HZ_EYE) / (100 - HZ_EYE));
const hzSize = it => (it.s * hzScale(it.y)).toFixed(2) + "cqw";
const hzTf = () => ""; // Drehen/Umdrehen auf Wunsch wieder entfernt (1.20) – alte Werte f/r werden ignoriert
function hItemHtml(h, k) {
  const it = hPart(h, k), lu = k === "lumi";
  if (!it) return "";
  return `<div class="hz-it${HSEL === k ? " sel" : ""}${it.y >= HZ_BACK ? " fl" : ""}${lu ? "" : " k-" + RW[it.id].k}" data-hk="${k}" style="left:${it.x}%;top:${it.y}%;font-size:${hzSize(it)};z-index:${Math.round(it.y) + (lu ? 1 : 0)}"><span class="hz-in">${lu ? lumi() : hArt(RW[it.id])}</span></div>`;
}
function hBar(h) {
  if (HSEL === null || !hPart(h, HSEL)) return `<div class="muted" style="text-align:center;padding:10px 4px">👆 Tippe auf ein Teil und schieb es mit dem Finger an einen anderen Platz.</div>`;
  const name = HSEL === "lumi" ? "Lumi" : RW[hList(h)[HSEL].id].n;
  return `<div class="hz-sel"><b>${esc(name)}</b>
    <button class="btn ghost" data-hz="small" aria-label="kleiner">➖</button>
    <button class="btn ghost" data-hz="big" aria-label="größer">➕</button>
    ${HSEL === "lumi" ? "" : `<button class="btn ghost" data-hz="away">📦 Weg</button>`}</div>`;
}
function hWhere(h, id) { const r = HROOMS.find(x => h.rooms[x.id].items.some(it => it.id === id)); return r ? r.id : null; }
function hCard(r, h) {
  const sw = r.t === "furn" ? `<span class="rw-e">${hArt(r)}</span>` : `<span class="hz-sw" style="background:${r.css}"></span>`;
  const has = owns(r.id);
  let st, act;
  if (!has) { st = `🪙 ${r.cost}`; act = `data-hbuy="${r.id}"`; }
  else if (r.t === "furn") { const w = hWhere(h, r.id); st = !w ? "➕ reinstellen" : w === HSCENE ? "✅ hier" : `${HRM[w].e} ${HRM[w].sh} – holen`; act = `data-hput="${r.id}"`; }
  else { const on = hRoom(h)[r.t] === r.id; st = on ? "✅ an" : "nehmen"; act = `data-hput="${r.id}"`; }
  return `<button class="rw ${has ? "has" : "buy"}" ${act}>${sw}<span class="rw-n">${esc(r.n)}</span><span class="rw-s">${st}</span></button>`;
}
/* Ganzer Baum: 4 Hütten übereinander im Baum, unten die zwei Gärten. Antippen = hineingehen. */
function hMiniItems(o, owl) {
  return o.items.map(it => `<i style="left:${it.x}%;top:${it.y}%">${RW[it.id].e}</i>`).join("") + (owl ? `<i class="owl" style="left:${o.lumi.x}%;top:${o.lumi.y}%">🦉</i>` : "");
}
function treeHtml(h) {
  const cab = id => {
    const o = h.rooms[id], R = HRM[id];
    return `<button class="tr-cab ${id}" data-hgo="${id}" style="--wall:${RW[o.wall].css};--floor:${RW[o.floor].css}" aria-label="${R.n}"><span class="tr-mini">${hMiniItems(o, h.lroom === id)}</span><b class="tr-name">${R.e} ${R.n}</b></button>`;
  };
  const gd = id => `<button class="tr-gd ${id}" data-hgo="${id}"><span class="tr-gdin">${hMiniItems(h.rooms[id], h.lroom === id)}</span><b>${HRM[id].e} ${HRM[id].n}</b></button>`;
  return `<div class="tr-wrap"><div class="tr-sky"><div class="tr-crown"></div><div class="tr-trunk"></div><div class="tr-roots"></div>
    ${["spiel", "schlaf", "bad", "wohn"].map(cab).join("")}</div>
    <div class="tr-ground">${gd("garten")}${gd("wiese")}</div></div>`;
}
function renderHouse() {
  applySeason();
  const d = D(), h = houseData();
  if (HSCENE !== "tree" && !HRM[HSCENE]) HSCENE = "tree";
  const tree = HSCENE === "tree", R = HRM[HSCENE], out = !tree && !!R.out;
  if (!tree && HSEL !== null && !hPart(h, HSEL)) HSEL = null;
  const tabs = `<div class="hz-tabs">${[["tree", "🌳", "Baum"]].concat(HROOMS.map(r => [r.id, r.e, r.sh])).map(([id, e, n]) => `<button class="hz-tab${HSCENE === id ? " on" : ""}" data-hgo="${id}" aria-label="${id === "tree" ? "Ganzer Baum" : HRM[id].n}"><span>${e}</span><small>${n}</small></button>`).join("")}</div>`;
  const head = `<div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">${tree ? "🌳 Lumis Baumhaus" : `${R.e} ${R.n}`}</div><span class="pill">🪙 ${d.coins}</span></div>`;
  if (tree) {
    app().innerHTML = `<div class="wrap">${head}${tabs}${treeHtml(h)}
      <div class="muted" style="margin:10px 2px">Das ist Lumis Baumhaus! 🦉 Tippe ein Zimmer an, um hineinzugehen. Unten im Baum liegen der Garten und die Wiese. Jedes Zimmer hat eigene Sachen zum Kaufen – die Dusche gibt es im Bad, den Herd in der Küche.</div></div>`;
    return;
  }
  const o = hRoom(h);
  h.lroom = HSCENE;
  const sec = (title, list) => `<div class="sec"><h3>${title}</h3></div><div class="rw-grid">${list.map(r => hCard(r, h)).join("")}</div>`;
  const faces = out
    ? `<div class="hz-f hz-back"></div><div class="hz-f hz-left"></div><div class="hz-f hz-right"></div><div class="hz-f hz-floor"></div>`
    : `<div class="hz-f hz-back" style="background:${RW[o.wall].css}"></div><div class="hz-f hz-left" style="background:${RW[o.wall].css}"></div><div class="hz-f hz-right" style="background:${RW[o.wall].css}"></div><div class="hz-f hz-ceil"></div><div class="hz-f hz-floor" style="background:${RW[o.floor].css}"></div>`;
  const shop = (out ? GARDEN_CATS : HOUSE_CATS).map(([k, t]) => { const L = HOUSE_ITEMS.filter(r => r.k === k && roomsOf(r).includes(HSCENE)); return L.length ? sec(t, L) : ""; }).join("");
  app().innerHTML = `<div class="wrap">${head}${tabs}
    <div class="hz-house${out ? " out" : ""}">${out ? "" : `<div class="hz-sign">${R.e} ${R.n}</div>`}
      <div class="hz-room${out ? " out" : " ind"}" id="hzRoom"><div class="hz-box">${faces}</div>
        ${out ? seasonGardenDeco() : ""}${hList(h).map((_, i) => hItemHtml(h, i)).join("")}${hItemHtml(h, "lumi")}</div></div>
    <div id="hzBar">${hBar(h)}</div>
    <div class="muted" style="margin:6px 2px">${out ? `Das ist Lumis ${R.n}! Hier gibt es Bäume, Tiere und Garten-Sachen.` : `Im ${R.n} gibt es nur Sachen, die hier hineinpassen.`} Tippe ein Teil an und schieb es mit dem Finger. ➖ ➕ macht es kleiner oder größer, 📦 räumt es weg.</div>
    ${shop}
    ${out ? "" : sec("🎨 Tapeten", HOUSE_WALLS) + sec("🟫 Fußböden", HOUSE_FLOORS)}
    <button class="btn orange wide hz-tree-btn" data-hgo="tree">⬅️ 🌳 Zurück zum Baum</button>
  </div>`;
  initHouseDrag();
}
function hSelect(k) {
  HSEL = k;
  document.querySelectorAll(".hz-it").forEach(el => el.classList.toggle("sel", el.dataset.hk === String(k)));
  const bar = $("#hzBar"); if (bar) bar.innerHTML = hBar(D().house);
}
function initHouseDrag() {
  const room = $("#hzRoom");
  if (!room) return;
  let drag = null;
  room.addEventListener("pointerdown", e => {
    const el = e.target.closest(".hz-it");
    if (!el) { hSelect(null); return; }
    if (el.classList.contains("hz-deco")) return;
    e.preventDefault();
    const h = D().house, k = el.dataset.hk === "lumi" ? "lumi" : Number(el.dataset.hk), it = hPart(h, k), R = room.getBoundingClientRect();
    hSelect(k);
    drag = { el, it, R, id: e.pointerId, dx: e.clientX - (R.left + it.x / 100 * R.width), dy: e.clientY - (R.top + it.y / 100 * R.height), moved: false };
    try { el.setPointerCapture(e.pointerId); } catch (er) {}
  });
  room.addEventListener("pointermove", e => {
    if (!drag || e.pointerId !== drag.id) return;
    const { R, it, el } = drag;
    it.x = Math.round(Math.max(2, Math.min(98, (e.clientX - drag.dx - R.left) / R.width * 100)) * 10) / 10;
    it.y = Math.round(Math.max(12, Math.min(100, (e.clientY - drag.dy - R.top) / R.height * 100)) * 10) / 10;
    el.style.left = it.x + "%"; el.style.top = it.y + "%"; el.style.zIndex = Math.round(it.y) + (el.dataset.hk === "lumi" ? 1 : 0);
    el.style.fontSize = hzSize(it); el.classList.toggle("fl", it.y >= HZ_BACK);
    drag.moved = true;
  });
  const end = e => { if (!drag || e.pointerId !== drag.id) return; if (drag.moved) save(); drag = null; };
  room.addEventListener("pointerup", end);
  room.addEventListener("pointercancel", end);
}
/* Zimmer wechseln. Beim Betreten eines Zimmers aus der Übersicht kommt eine „Zurück“-Ebene dazu, damit auch die Zurück-Taste des Handys erst zur Übersicht führt (1.31.1). */
let HLAYER = false;
function hGo(id) {
  const h = houseData();
  HSEL = null;
  if (id === "tree") {
    if (HLAYER) { HLAYER = false; history.back(); return; } // popstate setzt die Übersicht
    HSCENE = "tree"; tone([784, 659, 523], "sine", 0.07, 0.15, 0.06); renderHouse(); window.scrollTo(0, 0); return;
  }
  if (HSCENE === "tree" && !HLAYER) { HLAYER = true; pushLayer(() => { HLAYER = false; HSCENE = "tree"; HSEL = null; if (VIEW.v === "house") { renderHouse(); window.scrollTo(0, 0); } }); }
  HSCENE = id;
  if (HRM[id]) { h.lroom = id; save(); }
  tone([523, 659, 784], "sine", 0.07, 0.15, 0.06);
  renderHouse(); window.scrollTo(0, 0);
}
function houseClick(ds) {
  const d = D(), h = houseData();
  if (ds.act === "back" && HSCENE !== "tree") return hGo("tree"), true; // Pfeil oben: erst zurück zur Übersicht
  if (ds.hgo) return hGo(ds.hgo), true;
  if (HSCENE === "tree") return false;
  if (ds.hz) {
    const it = hPart(h, HSEL);
    if (!it) return true;
    if (ds.hz === "small") it.s = Math.max(6, Math.round(it.s / 1.2));
    if (ds.hz === "big") it.s = Math.min(60, Math.round(it.s * 1.2));
    if (ds.hz === "away") { hList(h).splice(HSEL, 1); HSEL = null; save(); tone([523, 392], "sine", 0.08, 0.15, 0.08); renderHouse(); return true; }
    save(); tone([880], "sine", 0, 0.08, 0.05);
    const el = document.querySelector(`.hz-it[data-hk="${HSEL}"]`);
    if (el) { el.style.fontSize = hzSize(it); }
    return true;
  }
  if (ds.hput) {
    const r = RW[ds.hput];
    if (r.t === "furn") {
      if (!roomsOf(r).includes(HSCENE)) { toast(`${r.n} passt hier nicht hin. Es gehört: ${roomList(r)}.`); return true; }
      const w = hWhere(h, r.id);
      if (w === HSCENE) { hSelect(hList(h).findIndex(it => it.id === r.id)); $("#hzRoom").scrollIntoView({ behavior: "smooth", block: "center" }); return true; }
      if (w) { const L = h.rooms[w].items; L.splice(L.findIndex(it => it.id === r.id), 1); } // aus dem anderen Zimmer holen
      housePlace(h, r);
    } else { hRoom(h)[r.t] = r.id; save(); tone([660, 880], "sine", 0.06, 0.15, 0.06); renderHouse(); }
    return true;
  }
  if (ds.hbuy) {
    const r = RW[ds.hbuy];
    if (d.coins < r.cost) { toast(`Dafür brauchst du ${r.cost} Taler 🪙. Du hast ${d.coins}. Mach noch eine Übung!`); return true; }
    const pic = r.t === "furn" ? `<span class="hz-buy">${hArt(r)}</span>` : `<span class="hz-sw big" style="background:${r.css}"></span>`;
    ask(`${pic}<br>${esc(r.n)} für <b>${r.cost} 🪙</b> kaufen?`, "Ja, kaufen!", "Nein", "🛒").then(ok => {
      if (!ok) return;
      d.coins -= r.cost; d.owned.push(r.id);
      confetti(16); tone([523, 659, 784, 1047]);
      toast(`🎉 ${r.n} gehört jetzt Lumi!`);
      if (r.t === "furn") housePlace(h, r); else { hRoom(h)[r.t] = r.id; save(); renderHouse(); }
    });
    return true;
  }
  return false;
}
function housePlace(h, r) {
  const L = hList(h);
  L.push({ id: r.id, x: 30 + Math.round(Math.random() * 40), y: r.w ? 46 : 90, s: r.ds || 20 });
  HSEL = L.length - 1;
  save(); tone([660, 880], "sine", 0.06, 0.15, 0.06); renderHouse();
  $("#hzRoom").scrollIntoView({ behavior: "smooth", block: "center" });
}
