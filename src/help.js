/* ======================= ANLEITUNG + WAS IST NEU (1.32) =======================
   Wunsch: „eine Anleitung und die Rubrik ‚Was ist neu?‘, damit man immer weiß, was bei der neuen Version dazugekommen ist“.
   BEI JEDER NEUEN VERSION: oben in CHANGELOG einen Eintrag ergänzen (kurze, einfache Sätze für Eltern/Kinder) und die GUIDE anpassen,
   wenn sich etwas ändert, das dort erklärt wird. Dann erscheint nach dem Update einmal der Hinweis „Neu in Version …“. */
const CHANGELOG = [
  { v: "1.34.1", d: "25.12.2026", t: [
    "📱 <b>Fenster passen jetzt auf jedes Handy:</b> Auf manchen Handys waren die Knöpfe unten nicht zu sehen und man kam nicht weiter. Jetzt bleiben die Knöpfe immer sichtbar, langer Text lässt sich mit dem Finger schieben." ] },
  { v: "1.34.0", d: "24.12.2026", t: [
    "🔍 <b>Große Durchsicht:</b> Alle 227 Lektionen und die Spiele wurden geprüft und Fehler behoben.",
    "🕐 Bei „Zusammen spielen“ (bunt gemischt) und bei „Wahr oder falsch“ sieht man bei Uhr-Aufgaben jetzt auch die <b>Uhr</b>. Vorher fehlte das Bild.",
    "✅ Aufgaben, bei denen <b>zwei Antworten richtig</b> waren, gibt es nicht mehr (zum Beispiel grünes Quadrat: „grün“ oder „Quadrat“?).",
    "🎤 Gesprochene <b>Komma- und Minuszahlen</b> („zwei Komma fünf“, „minus drei“) werden jetzt richtig verstanden.",
    "⭐ Wer eine Übung mittendrin beendet, <b>behält seine Punkte</b>.",
    "🎧 Diktat: Bei Wörtern, die gleich klingen (wahr und war), wird ein Satz dazu vorgelesen." ] },
  { v: "1.33.0", d: "11.12.2026", t: [
    "🔳 <b>QR-Code:</b> Die App kannst du jetzt auch per QR-Code weitergeben. Tippe auf der Startseite auf „🔳 QR-Code“ (oder ⚙️ → „App an andere schicken“). Das andere Handy scannt den Code einfach mit der Kamera.",
    "📱 Es gibt zwei Codes: einen für die <b>Android-App</b> und einen für den <b>Browser</b> – der klappt auf jedem Handy, auch auf dem iPhone." ] },
  { v: "1.32.0", d: "07.12.2026", t: [
    "📖 <b>Anleitung:</b> Hier steht jetzt alles Wichtige zur App in einfachen Worten – auf der Startseite und in den Einstellungen.",
    "🆕 <b>Was ist neu?</b> Die Liste hier. Nach jedem Update zeigt die App einmal einen Hinweis, was dazugekommen ist." ] },
  { v: "1.31.1", d: "06.12.2026", t: [
    "🌳 <b>Lumis Baumhaus:</b> Aus jedem Zimmer kommst du jetzt leicht zurück zur Übersicht: großer Knopf „Zurück zum Baum“ unten, der Pfeil oben links und die Zurück-Taste vom Handy." ] },
  { v: "1.31.0", d: "06.12.2026", t: [
    "🌳 <b>Lumis Haus ist jetzt ein Baumhaus</b> mit 4 Etagen: Spielzimmer, Schlafzimmer, Bad und Wohnzimmer mit Küche. Du siehst den ganzen Baum und tippst ein Zimmer an.",
    "🛁 Jedes Teil gehört in ein passendes Zimmer: Dusche, Badewanne, Klo und Waschbecken ins Bad, Herd und Kühlschrank in die Küche. Im Zimmer gibt es nur Sachen zu kaufen, die dort hineinpassen.",
    "🧼 17 neue Teile: Waschbecken, Waage, Seife, Zahnbürste, Badeente, Herd, Kühlschrank, Esstisch, Kamin, Suppe, Kaffee, Wecker, Schaukelpferd, Bauklötze, Mal-Ecke und mehr.",
    "🌻 Der Garten ist größer: unten im Baum gibt es jetzt <b>zwei Gärten</b>, den Garten und die Wiese.",
    "📦 Dein altes Haus zieht beim ersten Öffnen automatisch in die passenden Zimmer um. Nichts geht verloren." ] },
  { v: "1.30.0", d: "06.12.2026", t: [
    "🎯 <b>Zusammen spielen:</b> Passendere Aufgaben. Kein Englisch mehr in Klasse 1 und 2, in Klasse 6 deutlich weniger Bruchrechnen.",
    "👆 Nach jeder Antwort scrollt die Ansicht von selbst nach oben, damit du siehst, wie die Spielfiguren laufen. Der Knopf „Weiter“ bleibt unten sichtbar." ] },
  { v: "1.29.1", t: [
    "🦊 <b>Hasen-Abenteuer:</b> Der Fuchs schleicht herum und klaut Karotten. Wer ihn austrickst, bekommt die Beute zurück. Fuchs und Jäger lassen sich einzeln abschalten." ] },
  { v: "1.29.0", t: [
    "🐰 <b>Hasen-Abenteuer</b> – neues Brettspiel für 1–4 Spieler: Karotten sammeln, durch den Hasenbau abkürzen, dem Jäger entkommen, zum Hasenarzt gehen." ] },
  { v: "1.28", t: [
    "🐱 <b>Katzenrennen</b> mit Trockenfutter, Spielball, Kratzbaum und Tierarzt. 12 gezeichnete Katzen.",
    "🎲 Im Würfel-Abenteuer geht man bei einer falschen Antwort jetzt ein Feld <b>zurück</b>." ] },
  { v: "1.27", t: [
    "🛡️ Spiele sind geschützt: Wer aus Versehen „Zurück“ drückt, wird erst gefragt, ob das Spiel wirklich enden soll.",
    "📺 Spiele und Malen im Vollbild, ohne Handy-Knöpfe.",
    "🐢 Die Aufgaben passen sich an: Wer oft falsch liegt, bekommt leichtere, wer gut ist, wieder normale.",
    "🖍️ Beim Malen entstehen beim Vergrößern der Stempel keine neuen Stempel mehr." ] },
  { v: "1.26", t: [
    "👥 <b>Zusammen spielen:</b> neue Kachel mit Pferderennen, Autorennen, <b>Würfel-Abenteuer</b> (Leitern, Rutschen, Schatzkisten) und <b>Memory für mehrere</b>." ] },
  { v: "1.25", t: [
    "🏎️ <b>Autorennen</b> mit Schikanen, Reifenplatzer und Boxenstopp. Jeder sucht sich sein eigenes Pferd oder Auto aus (12 Pferde, 12 Autos)." ] },
  { v: "1.24", t: [
    "ℹ️ <b>Über die App:</b> Idee, Umsetzung, Hinweise und Datenschutz in den Einstellungen." ] },
  { v: "1.23", t: [
    "🔄 Fortschritt zurücksetzen (nur Lernfortschritt oder alles) – mit „Zurückholen“.",
    "🎨 Gemalte Bilder werden automatisch gespeichert.",
    "💾 Erinnerung, den Fortschritt als Sicherung zu speichern." ] },
  { v: "1.22", t: [
    "🌦️ <b>Jahreszeiten:</b> Die App ändert sich mit Frühling, Sommer, Herbst und Winter – mit Schnee, Blättern oder Blüten. Ab dem 1. Advent gibt es Weihnachtslichter.",
    "📲 App direkt per WhatsApp weiterschicken." ] },
  { v: "1.21", t: [
    "🇬🇧 <b>Englisch</b>, 📚 <b>Lesen</b>, 🌍 <b>Welt und Natur</b> und 📐 <b>Formen</b> als neue Fächer – zusammen über 100 neue Lektionen für Klasse 1–6." ] },
  { v: "1.0 – 1.20", t: [
    "🦉 Die Grundlagen: Buchstaben, Zahlen, Rechnen, Schreiben mit dem Finger, Deutsch, Textaufgaben und „Was ist das?“ mit Sprechen.",
    "🎁 Punkte, Taler, Belohnungen, Shop und Mini-Spiele.",
    "🏠 Lumis Haus mit Möbeln und Garten, Lumi verkleiden.",
    "🎨 Malen mit 100 Ausmalbildern, Stempeln und Pinseln.",
    "📱 Als Android-App zum Installieren, mit Vorlesen und Spracherkennung.",
    "🔥 Serien-Lob mit „Wow“-Ton, Wiederholen mit Lernkästen, Sterne und Sticker." ] }
];

const GUIDE = [
  { e: "🦉", n: "So fängt es an", p: [
    "Beim ersten Start legst du ein Kind an: <b>Name, Klasse (1–6) und ein Tier</b>. Du kannst mehrere Kinder anlegen – jedes hat seinen eigenen Fortschritt.",
    "Zum Wechseln tippst du oben links auf das Tier-Bild. Name oder Klasse änderst du dort auch.",
    "Auf der Startseite siehst du Lumi, die Lern-Eule, deine Sterne, die Tage in Folge und das <b>Tagesziel</b> (einstellbar unter ⚙️). Der große Knopf „Heute dran“ schlägt dir eine passende Übung vor." ] },
  { e: "📚", n: "Lernen und Sterne", p: [
    "Tippe ein Fach an (zum Beispiel Rechnen) und dann eine Lektion. Jede Runde hat mehrere Aufgaben. Die Aufgaben passen zur Klasse des Kindes.",
    "Bei einer falschen Antwort gibt es eine zweite Chance. Was beim ersten Mal falsch war, kommt am Ende der Runde noch einmal.",
    "<b>Sterne:</b> 3 Sterne bei mindestens 90 % richtig im ersten Versuch, 2 Sterne ab 70 %. Ab 2 Sternen gibt es einen neuen <b>Sticker</b> fürs Sticker-Album (unter „Mein Fortschritt“).",
    "Mehrere richtige Antworten hintereinander gibt eine 🔥 Serie mit Lob und Bonus-Punkten.",
    "Aufgaben werden <b>vorgelesen</b>. Tippe auf den Lautsprecher, um sie noch einmal zu hören. Ob automatisch vorgelesen wird, stellst du unter ⚙️ ein." ] },
  { e: "✍️", n: "Schreiben und Sprechen", p: [
    "Beim <b>Schreiben</b> fährst du die Buchstaben und Zahlen mit dem Finger nach. Die grünen Punkte zeigen den Start, „Zeig mir“ malt die Striche vor.",
    "Bei Aufgaben mit 🎤 sprichst du die Antwort. Das klappt, wenn das Handy eine Spracherkennung hat (Chrome oder die Android-App) und das Mikrofon erlaubt ist. Sonst tippst du auf „Lieber antippen“." ] },
  { e: "🔁", n: "Wiederholen", p: [
    "Jede Aufgabe, die du übst, merkt sich die App. Fehler und ältere Aufgaben kommen nach ein paar Tagen wieder – das ist die Kachel „🔁 Wiederholen“. Eine rote Zahl zeigt, wie viele gerade dran sind.",
    "Lektionen, die schon länger nicht geübt wurden, stehen unter „Schon länger nicht geübt“." ] },
  { e: "🎁", n: "Punkte, Taler und Belohnungen", p: [
    "Für richtige Antworten gibt es <b>Punkte</b>. Alle 150 Punkte steigt das Level. Punkte gehen nie weg und schalten nach und nach Belohnungen frei.",
    "Aus Punkten werden auch <b>Taler 🪙</b> (Spielgeld). Mit Talern kaufst du im Shop Verkleidungen für Lumi, Haustiere, Hintergründe, Malsachen und Teile für Lumis Haus.",
    "Die Mini-Spiele im Shop kosten 3 Taler pro Runde. Wer gut spielt, bekommt einen Pokal 🥉🥈🥇 und Taler zurück. Lernspiele mit 📚 bringen sogar Punkte." ] },
  { e: "🌳", n: "Lumis Baumhaus", p: [
    "Auf der Startseite findest du „Lumis Haus“. Du siehst einen <b>großen Baum mit 4 Hütten</b>: Spielzimmer, Schlafzimmer, Bad und Wohnzimmer mit Küche. Unten im Baum liegen der <b>Garten</b> und die <b>Wiese</b>.",
    "<b>Zimmer betreten:</b> Tippe eine Hütte an oder nutze die Knöpfe ganz oben (🌳 🧸 🛏️ 🛁 🛋️ 🌳 🌻). Zurück zur Übersicht kommst du mit dem großen Knopf „Zurück zum Baum“ unten oder mit dem Pfeil oben links.",
    "<b>Einrichten:</b> Unter dem Zimmer stehen die Sachen zum Kaufen. Jedes Zimmer zeigt nur Teile, die dort hineinpassen – die Dusche gibt es nur im Bad, der Herd nur in der Küche. Dekoration, Fenster und Türen passen überall.",
    "Tippe ein Teil an und schieb es mit dem Finger an einen anderen Platz. Mit ➖ und ➕ machst du es kleiner oder größer, mit 📦 räumst du es wieder weg (es gehört dir weiter). Auch Lumi kannst du verschieben.",
    "Jedes Teil kann nur an einem Ort stehen. Steht es schon in einem anderen Zimmer, holst du es mit „holen“ hierher.",
    "Tapeten und Fußböden stellst du für jedes Zimmer einzeln ein." ] },
  { e: "👥", n: "Zusammen spielen", p: [
    "Die Kachel „Zusammen spielen“ hat Spiele für <b>1–4 Spieler</b>: Pferderennen, Autorennen, Katzenrennen, Würfel-Abenteuer, Hasen-Abenteuer und Memory für mehrere. Sie kosten keine Taler.",
    "Jeder Spieler hat einen <b>Namen</b> und seine <b>eigene Klasse</b>, bekommt also Aufgaben, die zu ihm passen. Das Handy wird weitergegeben: „X ist dran“ – ▶️ Los.",
    "Richtig antworten heißt vorankommen, bei Rennen je schneller, desto weiter. Wer oft falsch liegt, bekommt automatisch leichtere Aufgaben (🐢).",
    "Nach jeder Antwort scrollt die Ansicht hoch zu den Spielfiguren. Der Knopf „Weiter“ bleibt unten sichtbar.",
    "Aus Versehen „Zurück“ gedrückt? Die App fragt erst, ob das Spiel wirklich enden soll." ] },
  { e: "🎨", n: "Malen", p: [
    "Unter „Malen“ gibt es ein leeres Blatt und über 100 Ausmalbilder. Du hast Pinsel, 🪣 Füllen, Schwamm und Stempel. ↩️ macht den letzten Schritt rückgängig.",
    "Mit „⛶ Ganzer Bildschirm“ wird die Malfläche größer. Bilder werden automatisch unter „Meine Bilder“ gespeichert; mit 💾 kommen sie als Datei aufs Handy." ] },
  { e: "💾", n: "Sicherung und Zurücksetzen", p: [
    "Alles wird nur auf diesem Handy gespeichert. Damit nichts verloren geht, speicherst du unter ⚙️ → „Sicherung“ eine <b>Datei</b>. Dort lädst du sie auch wieder ein, zum Beispiel auf einem neuen Handy. Die App erinnert dich auch daran.",
    "Unter ⚙️ kannst du den Fortschritt eines Kindes zurücksetzen (nur Lernfortschritt oder alles). „Zurückholen“ macht es rückgängig, bis du wieder zurücksetzt." ] },
  { e: "📲", n: "App installieren, weitergeben, Updates", p: [
    "<b>Android-App:</b> Installieren mit der APK-Datei. Den Link findest du unter ⚙️ → „App an andere schicken“. Falls das auf deinem Handy nicht geht, kannst du die App im Browser (Chrome) öffnen und mit ⋮ → „App installieren“ auf den Startbildschirm legen.",
    "Mit „💬 Per WhatsApp schicken“ verschickst du die App an Familie und Freunde. Jedes Handy hat seinen eigenen Fortschritt.",
    "Mit „🔳 QR-Code“ zeigst du einen Code, den das andere Handy einfach mit der Kamera scannt – einmal für die Android-App, einmal für den Browser (geht auch auf dem iPhone).",
    "<b>Updates:</b> Neue Inhalte kommen von selbst. Schließe die App ganz und öffne sie neu, falls noch die alte Version zu sehen ist. Was neu ist, steht unter „🆕 Was ist neu?“ – nach einem Update erscheint auch ein Hinweis." ] },
  { e: "❓", n: "Wenn etwas nicht klappt", p: [
    "<b>Kein Ton:</b> Lautstärke und „Töne“ unter ⚙️ prüfen. Zum Vorlesen braucht das Handy eine deutsche Stimme.",
    "<b>Mikrofon geht nicht:</b> Erlaube das Mikrofon, wenn das Handy fragt (Android: Einstellungen → Apps → Lern-App → Berechtigungen). Sonst auf „Lieber antippen“ tippen.",
    "<b>Alte Version sichtbar:</b> App ganz schließen (aus der Übersicht wegwischen) und neu öffnen.",
    "<b>Neues Handy:</b> Auf dem alten Handy eine Sicherung speichern, auf dem neuen unter ⚙️ laden." ] }
];

const newsUnseen = () => { try { return localStorage.getItem("lernapp_seen") !== APP_VER; } catch (e) { return false; } };
const newsMark = () => { try { localStorage.setItem("lernapp_seen", APP_VER); } catch (e) {} };

function renderGuide() {
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">📖 Anleitung</div></div>
    <p class="muted" style="margin:6px 2px 12px">Alles Wichtige in einfachen Worten. Tippe auf ein Thema, um es aufzuklappen.</p>
    ${GUIDE.map((g, i) => `<details class="gd"${i === 0 ? " open" : ""}><summary><span class="e">${g.e}</span>${g.n}</summary><div class="gd-b">${g.p.map(x => `<p>${x}</p>`).join("")}</div></details>`).join("")}
    <button class="unit" data-go="news" style="--c:var(--sky);margin-top:14px"><span class="ic">🆕</span><span class="sp"><span class="n">Was ist neu?</span><span class="muted">Das ist in den neuen Versionen dazugekommen</span></span><span style="font-size:22px">›</span></button>
    <p class="muted" style="text-align:center;margin-top:18px">Lern-App Klasse 1–6 · Version ${APP_VER}</p>
  </div>`;
}
function renderNews() {
  newsMark();
  app().innerHTML = `<div class="wrap">
    <div class="head"><button class="icon-btn" data-act="back" aria-label="Zurück">⬅️</button><div class="t">🆕 Was ist neu?</div></div>
    <p class="muted" style="margin:6px 2px 12px">Du hast Version <b>${APP_VER}</b>. Oben steht das Neueste.</p>
    ${CHANGELOG.map((c, i) => `<section class="card news${i === 0 ? " cur" : ""}"><div class="news-h"><b>Version ${c.v}</b>${c.d ? `<span class="muted">${c.d}</span>` : ""}${i === 0 ? `<span class="news-tag">aktuell</span>` : ""}</div><ul>${c.t.map(x => `<li>${x}</li>`).join("")}</ul></section>`).join("")}
    <button class="unit" data-go="guide" style="--c:var(--sky);margin-top:6px"><span class="ic">📖</span><span class="sp"><span class="n">Anleitung</span><span class="muted">So funktioniert die App</span></span><span style="font-size:22px">›</span></button>
  </div>`;
}

/* Nach einem Update einmal fragen, ob man sehen will, was neu ist (nicht bei ganz frischer Installation) */
function newsPopup(tries = 0) {
  let last = null;
  try { last = localStorage.getItem("lernapp_seen"); } catch (e) { return; }
  if (last === APP_VER) return;
  if (!P()) { if (!(G.profiles && G.profiles.length)) newsMark(); return; } // noch kein Kind angelegt: nichts anzeigen
  if (!last && !(G.profiles && G.profiles.length)) { newsMark(); return; }
  if (SES || GAME || document.querySelector(".modal")) { if (tries < 20) setTimeout(() => newsPopup(tries + 1), 15000); return; }
  newsMark();
  const c = CHANGELOG[0];
  ask(`🆕 <b>Neu in Version ${APP_VER}</b><small class="news-pop">${c.t.slice(0, 3).map(x => `<span>${x}</span>`).join("")}${c.t.length > 3 ? `<span>… und noch mehr</span>` : ""}</small>`, "Alles ansehen", "Okay", "🎉")
    .then(ok => { if (ok) go({ v: "news" }); });
}
setTimeout(newsPopup, 3000);
