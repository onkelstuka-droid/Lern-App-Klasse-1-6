/* ======================= JAHRESZEITEN (1.22) =======================
   Wunsch: Die App verändert sich mit der Jahreszeit – Winter Schnee, Sommer Sonne, Herbst Blätter, Frühling Blüten.
   Automatisch nach Datum (meteorologisch: Mär–Mai, Jun–Aug, Sep–Nov, Dez–Feb), vom 1. Advent bis 6. Januar
   Weihnachtszeit (Winter + Lichterkette). In den Einstellungen auch fest wählbar oder aus (G.set.season).
   Zwei Ebenen: #seasonBg (hinter allem: Sonne, Schneehügel, Wiese, Laub, Lichterkette) und
   #seasonFx (über dem Inhalt, aber unter Übung/Spiel/Malen: fallender Schnee, Blätter, Blüten, Schmetterlinge). */
const SEASON_DEF = {
  fruehling: { n: "Frühling", e: "🌸", p: ["🌸", "🌸", "🌼", "💮", "🌸"], fly: ["🦋"], acc: ["hand", "🌷"], deco: "🌷",
    hi: n => `Hallo ${n}! Es ist Frühling – überall blühen Blumen. 🌸` },
  sommer: { n: "Sommer", e: "☀️", p: [], fly: ["🦋", "🐝", "🦋"], acc: ["face", "🕶️"], deco: "🌻",
    hi: n => `Hallo ${n}! Es ist Sommer und die Sonne scheint! ☀️ Lust auf ein bisschen Lernen?` },
  herbst: { n: "Herbst", e: "🍂", p: ["🍂", "🍁", "🍂", "🍃", "🍁"], fly: [], acc: ["hand", "🍁"], deco: "🎃",
    hi: n => `Hallo ${n}! Es ist Herbst – die bunten Blätter fallen von den Bäumen. 🍂` },
  winter: { n: "Winter", e: "❄️", p: ["❄️", "*", "*", "*", "❄️", "*", "*"], fly: [], acc: ["neck", "🧣"], deco: "⛄",
    hi: n => `Brrr, ${n}! Es ist Winter. ❄️ Draußen schneit es – drinnen lernen wir!` },
};
const SEASON_IDS = ["fruehling", "sommer", "herbst", "winter"];
function advent1(y) { // 1. Advent = vier Sonntage vor dem 4. Advent (letzter Sonntag bis 24.12.)
  const x = new Date(y, 11, 24);
  x.setDate(24 - x.getDay() - 21);
  return x;
}
function isXmas(dt = new Date()) {
  const m = dt.getMonth(), day = dt.getDate();
  if (m === 0) return day <= 6;
  if (m < 10) return false;
  const a = advent1(dt.getFullYear());
  return dt >= new Date(a.getFullYear(), a.getMonth(), a.getDate());
}
function seasonOfDate(dt = new Date()) {
  if (isXmas(dt)) return "winter";
  const m = dt.getMonth();
  return m >= 2 && m <= 4 ? "fruehling" : m >= 5 && m <= 7 ? "sommer" : m >= 8 && m <= 10 ? "herbst" : "winter";
}
function curSeason() {
  const s = (G.set && G.set.season) || "auto";
  if (s === "aus") return null;
  const id = SEASON_DEF[s] ? s : seasonOfDate();
  return { id, xmas: id === "winter" && isXmas(), ...SEASON_DEF[id] };
}
const seasonName = s => (s.xmas ? "Weihnachtszeit" : s.n);
const seasonHi = (s, name) => (s.xmas ? `Hallo ${name}! Bald ist Weihnachten. 🎄 Lernst du heute mit mir?` : s.hi(name));

function seasonLayers(s) {
  const key = s ? s.id + (s.xmas ? "x" : "") : "";
  const old = $("#seasonFx");
  if (old && old.dataset.k === key) return;
  if (old) old.remove();
  const oldBg = $("#seasonBg"); if (oldBg) oldBg.remove();
  if (!s) return;
  const R = (a, b) => a + Math.random() * (b - a);
  // Hintergrund
  let bg = "";
  if (s.id === "sommer") bg += `<div class="sb-sun"><i></i></div>`;
  bg += `<div class="sb-ground"></div>`;
  if (s.xmas) bg += `<div class="sb-lights">${[...Array(24)].map((_, i) => `<i style="--c:${["#ff4d4d", "#ffd23f", "#3ecf6e", "#4da3ff"][i % 4]};animation-delay:${(i % 3) * 0.5}s"></i>`).join("")}</div>`;
  const b = document.createElement("div"); b.id = "seasonBg"; b.setAttribute("aria-hidden", "true"); b.innerHTML = bg;
  // Fallende / fliegende Teile
  let fx = "";
  const nFall = s.id === "winter" ? 26 : s.p.length ? 11 : 0;
  for (let i = 0; i < nFall; i++) {
    const e = pick(s.p), dur = s.id === "winter" ? R(9, 16) : R(10, 17);
    const inner = e === "*" ? `<b class="sf-dot"></b>` : e;
    fx += `<span class="sf-p" style="left:${R(0, 97).toFixed(1)}%;font-size:${(e === "*" ? R(5, 11) : R(16, 26)).toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:-${R(0, dur).toFixed(1)}s"><i style="animation-duration:${R(2.2, 4).toFixed(1)}s">${inner}</i></span>`;
  }
  s.fly.forEach((e, i) => {
    const dur = R(18, 28);
    fx += `<span class="sf-p fly" style="top:${R(18, 80).toFixed(0)}%;font-size:${R(20, 28).toFixed(0)}px;animation-duration:${dur.toFixed(1)}s;animation-delay:-${(dur * (i / s.fly.length) + R(0, 4)).toFixed(1)}s"><i style="animation-duration:${R(1.4, 2.4).toFixed(1)}s">${e}</i></span>`;
  });
  const f = document.createElement("div"); f.id = "seasonFx"; f.dataset.k = key; f.setAttribute("aria-hidden", "true"); f.innerHTML = fx;
  document.body.prepend(b);
  document.body.appendChild(f);
}
function applySeason() {
  const s = curSeason(), bd = document.body;
  if (s) { bd.dataset.season = s.id; if (s.xmas) bd.dataset.xmas = "1"; else delete bd.dataset.xmas; }
  else { delete bd.dataset.season; delete bd.dataset.xmas; }
  // Beim Malen und drinnen in Lumis Haus fällt nichts
  const off = typeof VIEW !== "undefined" && (VIEW.v === "paint" || (VIEW.v === "house" && typeof HSCENE !== "undefined" && HSCENE === "in"));
  if (off) bd.dataset.fxoff = "1"; else delete bd.dataset.fxoff;
  seasonLayers(s);
}
/* Deko im Garten: Schneemann, Kürbis, Tulpen, Sonnenblume (nicht verschiebbar) */
function seasonGardenDeco() {
  const s = curSeason();
  if (!s) return "";
  const list = s.id === "winter" ? [["⛄", 90, 97, 17], ...(s.xmas ? [["🎁", 79, 99, 6]] : [])] : s.id === "herbst" ? [["🎃", 9, 98, 10], ["🍂", 58, 99, 7]] : s.id === "fruehling" ? [["🌷", 7, 99, 8], ["🌷", 12, 98, 7], ["🐣", 60, 99, 7]] : [["🌻", 92, 95, 15]];
  return list.map(([e, x, y, sz]) => `<div class="hz-it fl hz-deco" style="left:${x}%;top:${y}%;font-size:${(sz * hzScale(y)).toFixed(2)}cqw;z-index:${y}"><span class="hz-in">${e}</span></div>`).join("");
}
function seasonSetHtml() {
  const s = G.set.season || "auto", cur = curSeason(), auto = SEASON_DEF[seasonOfDate()];
  const opts = [["auto", "🗓️ Automatisch"], ["fruehling", "🌸"], ["sommer", "☀️"], ["herbst", "🍂"], ["winter", "❄️"], ["aus", "🚫 Aus"]];
  return `<div class="seg">${opts.map(([k, l]) => `<button data-season-set="${k}" aria-pressed="${s === k}" aria-label="${k === "auto" ? "Automatisch" : k === "aus" ? "Aus" : SEASON_DEF[k].n}">${l}</button>`).join("")}</div>
    <div class="muted" style="margin-top:8px">${cur ? `Gerade: <b>${cur.e} ${seasonName(cur)}</b>${s === "auto" ? " (nach dem Datum)" : ""}.` : "Aus – die App sieht immer gleich aus."} Automatisch wechselt die App von selbst: 🌸 Frühling (März–Mai), ☀️ Sommer (Juni–August), 🍂 Herbst (September–November), ❄️ Winter (Dezember–Februar). Vom 1. Advent bis 6. Januar ist 🎄 Weihnachtszeit mit Schnee und Lichterkette.${s === "auto" ? "" : ` Nach dem Datum wäre jetzt ${auto.e} ${auto.n}${isXmas() ? " (Weihnachtszeit)" : ""}.`}</div>`;
}
