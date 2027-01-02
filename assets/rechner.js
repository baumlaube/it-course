/* WiK-Kurs · Den Computer verstehen: Übungen mit immer neuen Aufgaben, Tastenkürzel, zwei Fenster, Arbeitsplatz, Rechner zusammenstellen.

   Rechner.teile(el, { fest: true, onDone })   Gerät oder Programm: Eingabe, Verarbeitung, Ausgabe oder Speicherung? (fest = kurze Reihe im Lernblock, sonst endlos)
   Rechner.platz(el, { fest: true })           Welcher Speicher reicht für diese Dateien? (rechnen mit MB und GB)
   Rechner.format(el, { fest: true })          Welches Dateiformat passt?
   Rechner.ziehen(el, { fest: true })          Datei mit der Maus ziehen: verschoben oder kopiert?
   Rechner.tasten(el, { fest: true })          Tastenkürzel wirklich drücken (oder antippen)
   Rechner.fenster(el, { onDone })             Angaben aus einer Mail mit Kopieren und Einfügen in eine Liste übertragen
   Rechner.sitz(el, { onDone })                Arbeitsplatz richtig einstellen (Zeichnung ändert sich mit)
   Rechner.kauf(el, { onDone })                Rechner für den Jugendtreff zusammenstellen; mehrere Lösungen gelten
   Regeln und Quellen: docs/bereiche/computer.md · Test: tools/computer_test.mjs. Nichts wird gespeichert oder verschickt.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function (root) {
  "use strict";
  const wahl = (a) => a[Math.floor(Math.random() * a.length)];
  const zahl = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const punkte = (n) => String(n).replace(/\B(?=(\d{3})+(?!\d))/g, ".");

  /* ---------- EVAS ---------- */
  const EVAS = ["Eingabe", "Verarbeitung", "Ausgabe", "Speicherung"];
  /* [was, gültige Körbe, Satz danach] – wo zwei Antworten stimmen, gelten beide */
  const TEILE = [["Du tippst auf der Tastatur.", [0], "So kommen Buchstaben in den Computer."], ["Du klickst mit der Maus.", [0], "Der Klick ist ein Befehl an den Computer."], ["Das Mikrofon nimmt deine Stimme auf.", [0], "Dein Ton geht in den Computer hinein."], ["Die Kamera nimmt dein Bild auf.", [0], "Das Bild geht in den Computer hinein."], ["Der Scanner liest ein Blatt Papier ein.", [0], "Aus dem Papier wird eine Datei. Sie geht in den Computer hinein."],
    ["Der Prozessor rechnet.", [1], "Der Prozessor führt alle Befehle aus."], ["Das Programm zählt die Wörter in deinem Text.", [1], "Zählen ist Rechenarbeit."], ["Die Rechtschreibprüfung sucht nach Fehlern.", [1], "Der Computer vergleicht jedes Wort mit einer Liste."], ["Der Computer macht dein Foto heller.", [1], "Für jeden Bildpunkt wird neu gerechnet."], ["Der Computer rechnet 17 × 23 aus.", [1], "Rechnen ist Verarbeitung."],
    ["Der Bildschirm zeigt deinen Text.", [2], "Jetzt kannst du sehen, was der Computer gemacht hat."], ["Der Drucker druckt dein Plakat.", [2], "Das Ergebnis kommt aus dem Computer heraus."], ["Aus dem Kopfhörer kommt Musik.", [2], "Ton kommt aus dem Computer heraus."], ["Der Beamer wirft deine Folien an die Wand.", [2], "Das Bild kommt aus dem Computer heraus."], ["Der Lautsprecher spielt einen Ton ab.", [2], "Ton kommt aus dem Computer heraus."],
    ["Dein Text liegt auf der SSD im Computer.", [3], "Er ist auch nach dem Ausschalten noch da."], ["Die Fotos liegen auf dem USB-Stick.", [3], "Dort bleiben sie, auch ohne Strom."], ["Dein Referat liegt auf dem Laufwerk der Schule.", [3], "Es bleibt dort, bis du es löschst."], ["Die Bilder liegen auf der Speicherkarte der Kamera.", [3], "Dort bleiben sie, auch ohne Strom."],
    ["Du tippst auf den Touchscreen und siehst das Ergebnis.", [0, 2], "Ein Touchscreen kann beides: Er nimmt deine Eingabe an und zeigt das Ergebnis. Eingabe und Ausgabe sind richtig."]];

  /* ---------- Speicherplatz: 1 GB = 1.000 MB ---------- */
  const SPEICHER = [8, 16, 32, 64, 128], DATEIEN = [["Fotos", [3, 4, 5, 6]], ["Lieder", [5, 8, 10]], ["kurze Videos", [100, 150, 200, 300]], ["Filme", [2000, 4000, 5000]], ["Aufnahmen", [40, 60, 80]]];
  /* Ergebnis liegt nie knapp an einer Grenze: Der richtige Speicher ist zu 55 bis 90 Prozent voll, der nächstkleinere ist zu klein. */
  function platzfall(fest) {
    if (fest != null) return [{ was: "Fotos", n: 2000, mb: 5, soll: 16 }, { was: "kurze Videos", n: 30, mb: 200, soll: 8 }, { was: "Filme", n: 12, mb: 4000, soll: 64 }][fest];
    for (;;) { const [was, g] = wahl(DATEIEN), mb = wahl(g), n = mb >= 2000 ? zahl(2, 25) : mb >= 100 ? zahl(2, 30) * 10 : zahl(2, 40) * 100, gb = n * mb / 1000, soll = SPEICHER.find((s) => gb <= s); if (soll && gb >= soll * .55 && gb <= soll * .9) return { was, n, mb, soll }; }
  }
  const gbText = (mb) => `${punkte(mb)} MB`, alsGb = (mb) => `${String(mb / 1000).replace(".", ",")} GB`;
  function platzhinweis(f, wert) { const gb = f.n * f.mb / 1000; if (wert === f.soll) return ""; return wert < gb ? "Das ist zu klein. Rechne: Anzahl mal Größe. 1.000 MB sind 1 GB." : "Darauf passt alles. Es gibt aber einen kleineren Speicher, der auch reicht."; }

  /* ---------- Dateiformate: [Lage, richtige Endungen, falsche, Satz danach] ---------- */
  const FORMATE = [["Du schreibst an einem Referat in Writer. Morgen willst du daran weiterarbeiten.", [".odt"], [".pdf", ".jpg", ".mp3"], "In .odt bleibt alles erhalten und lässt sich ändern. Das ist das eigene Format von Writer."],
    ["Dein Flyer ist fertig. Die Druckerei soll ihn genau so sehen wie du.", [".pdf"], [".odt", ".txt", ".mp4"], "Eine PDF-Datei sieht auf jedem Gerät gleich aus."],
    ["Du schickst deinen Lebenslauf an eine Firma.", [".pdf"], [".odt", ".txt", ".zip"], "PDF sieht überall gleich aus, und niemand ändert aus Versehen etwas."],
    ["Du willst ein Urlaubsfoto per Mail verschicken. Die Datei soll klein sein.", [".jpg"], [".xcf", ".odt", ".mp3"], "JPG macht Fotos klein. Dabei gehen feine Einzelheiten verloren, die man meistens nicht sieht."],
    ["Du hast ein Logo mit durchsichtigem Hintergrund. Der Hintergrund soll durchsichtig bleiben.", [".png"], [".jpg", ".txt", ".mp3"], "PNG kann durchsichtige Stellen speichern. JPG kann das nicht."],
    ["Du bearbeitest ein Bild in GIMP und bist noch nicht fertig. Die Ebenen sollen erhalten bleiben.", [".xcf"], [".jpg", ".pdf", ".txt"], "In .xcf merkt sich GIMP alle Ebenen."],
    ["Du hast eine Umfrage in Calc ausgewertet. Nächste Woche kommen neue Zahlen dazu.", [".ods"], [".pdf", ".jpg", ".odt"], "In .ods bleiben Tabelle und Formeln erhalten."],
    ["Du baust Folien in Impress und willst sie später noch ändern.", [".odp"], [".pdf", ".jpg", ".ods"], "In .odp kannst du alle Folien weiter bearbeiten."],
    ["Du willst 40 Fotos als eine einzige Datei weitergeben.", [".zip"], [".jpg", ".txt", ".mp3"], "Eine ZIP-Datei ist wie ein Paket: viele Dateien, zusammen in einer."],
    ["Du hast ein Interview aufgenommen, nur mit Ton.", [".mp3"], [".jpg", ".odt", ".png"], "MP3 ist ein Format für Ton."], ["Du hast ein kurzes Video gedreht und willst es zeigen.", [".mp4"], [".mp3", ".jpg", ".odt"], "MP4 speichert Bild und Ton zusammen."],
    ["Der Hausmeister soll deinen Aushang ausdrucken. Auf seinem Computer gibt es kein Writer.", [".pdf"], [".odt", ".ods", ".mp4"], "PDF-Dateien lassen sich auf fast jedem Computer öffnen und drucken."]];

  /* ---------- Ziehen: gleiches Gerät = verschieben, anderes Gerät = kopieren; Strg erzwingt Kopieren, Umschalt Verschieben ---------- */
  const ORTE = [["Ordner „Schule“", 0], ["Ordner „Fotos“", 0], ["Ordner „Fertig“", 0], ["USB-Stick", 1], ["externe Festplatte", 2], ["Laufwerk der Schule", 3]], NAMEN = ["plakat.odt", "ausflug.jpg", "referat.odt", "einladung.pdf", "umfrage.ods"];
  function ziehfall(fest) {
    const fall = (von, nach, taste, datei) => ({ von: von[0], nach: nach[0], taste, datei, kopie: taste === "Strg" ? true : taste === "Umschalt" ? false : von[1] !== nach[1], gleich: von[1] === nach[1] });
    if (fest != null) return [fall(ORTE[0], ORTE[2], "", "plakat.odt"), fall(ORTE[0], ORTE[3], "", "plakat.odt"), fall(ORTE[1], ORTE[2], "Strg", "ausflug.jpg")][fest];
    const [a, b] = mix(ORTE); return fall(a, b, Math.random() < .55 ? "" : wahl(["Strg", "Umschalt"]), wahl(NAMEN));
  }
  const ziehgrund = (f) => f.taste === "Strg" ? "Mit Strg wird immer kopiert." : f.taste === "Umschalt" ? "Mit Umschalt wird immer verschoben." : f.gleich ? "Beide Ordner sind im selben Computer oder auf demselben Gerät. Dann wird verschoben." : "Das Ziel ist ein anderes Gerät. Auch das Laufwerk der Schule zählt als anderes Gerät. Dann wird kopiert.";

  /* ---------- Tastenkürzel: [Lage, gültige Kürzel, Satz danach] ---------- */
  const KUERZEL = [["Kopiere den markierten Satz.", ["Strg+C"], "C wie das englische „copy“."], ["Füge den kopierten Satz hier ein.", ["Strg+V"], "V liegt direkt neben C."], ["Schneide den markierten Satz aus. Er soll hier verschwinden und später woanders hin.", ["Strg+X"], "Das X sieht aus wie eine offene Schere."], ["Du hast aus Versehen etwas gelöscht. Mach das rückgängig.", ["Strg+Z"], "Mehrmals drücken geht auch. Dann gehst du weiter zurück."], ["Speichere deine Datei.", ["Strg+S"], "S wie Speichern. Drück es oft."],
    ["Markiere den ganzen Text.", ["Strg+A"], "A wie Alles."], ["Such ein Wort in einem langen Text.", ["Strg+F"], "F wie Finden. Das geht auch im Browser."], ["Drucke die Seite.", ["Strg+P"], "P wie das englische „print“."], ["Spring an den Anfang der Zeile.", ["Pos1"], "Pos1 heißt: Position 1, ganz vorn."], ["Spring ans Ende der Zeile.", ["Ende"], "Ende liegt auf vielen Tastaturen unter Pos1."],
    ["Spring an den Anfang vom ganzen Dokument.", ["Strg+Pos1"], "Mit Strg geht der Sprung weiter: nicht nur die Zeile, sondern das ganze Dokument."], ["Spring ans Ende vom ganzen Dokument.", ["Strg+Ende"], "Praktisch bei langen Texten."], ["Du hast zu oft „Rückgängig“ gedrückt. Hol den letzten Schritt zurück.", ["Strg+Y", "Strg+Umschalt+Z"], "In LibreOffice ist es Strg + Y. In manchen anderen Programmen ist es Strg + Umschalt + Z."]];
  const TASTEN = ["Strg", "Umschalt", "A", "C", "F", "P", "S", "V", "X", "Y", "Z", "Pos1", "Ende"];
  /* macht aus einem Tastendruck einen Namen wie „Strg+C“; "" bei reinen Umschalttasten */
  function kuerzel(e) { const k = { Home: "Pos1", End: "Ende", Delete: "Entf", Insert: "Einfg" }[e.key] || (e.key.length === 1 ? e.key.toUpperCase() : e.key); if (["Control", "Shift", "Alt", "Meta", "AltGraph", "CapsLock"].includes(e.key)) return ""; return [(e.ctrlKey || e.metaKey) && "Strg", e.altKey && "Alt", e.shiftKey && "Umschalt", k].filter(Boolean).join("+"); }
  function tastenhinweis(a, k) { if (a[1].includes(k)) return ""; const strg = a[1][0].startsWith("Strg"); if (strg && !k.includes("Strg")) return "Halt zuerst Strg fest und drück dann die zweite Taste."; if (!strg && k.includes("Strg")) return "Hier brauchst du Strg nicht. Eine einzige Taste reicht."; return strg ? "Strg stimmt. Such eine andere zweite Taste." : "Noch nicht. Such die Taste rechts neben den Buchstaben."; }

  /* ---------- zwei Fenster ---------- */
  const POST = [{ von: "Noah", ware: "Kettenöl", link: "https://teile.example/oel?nr=4471-b", nr: "KO-7F29-Q4M", preis: "7,90 €" }, { von: "Mira", ware: "Fahrradlicht, vorn", link: "https://licht.example/vorn/set-180", nr: "LX-08B3-8TT", preis: "24,50 €" }, { von: "Emre", ware: "Flickzeug", link: "https://rad.example/flicken/p-60021", nr: "FZ-5S5D-1JI", preis: "4,75 €" }];
  function fensterhinweis(soll, wert) { const w = String(wert).replace(/\u00a0/g, " ").trim(); if (w === soll) return ""; if (!w) return "fehlt noch"; if (w.includes(soll)) return "da ist zu viel mitkopiert"; if (soll.includes(w)) return "da fehlt ein Stück"; return w.toLowerCase() === soll.toLowerCase() ? "achte auf große und kleine Buchstaben" : "stimmt nicht genau"; }

  /* ---------- Arbeitsplatz ---------- */
  const SITZ = { stuhl: { name: "Stuhl", werte: ["niedrig", "mittel", "hoch"], ok: [1], hinweis: ["Die Knie sind höher als die Hüfte.", "", "Die Füße hängen in der Luft."] }, hoehe: { name: "Oberkante vom Bildschirm", werte: ["über den Augen", "auf Augenhöhe", "etwas tiefer"], ok: [1, 2], hinweis: ["Der Kopf muss nach hinten. Das tut irgendwann weh.", "", ""] },
    weite: { name: "Abstand der Augen zum Bildschirm", werte: ["30 cm", "60 cm", "105 cm"], ok: [1], hinweis: ["So nah strengt es die Augen an.", "", "So weit weg beugst du dich nach vorn, um etwas zu lesen."] }, licht: { name: "Fenster im Zimmer", werte: ["hinter dem Bildschirm", "neben dir", "hinter dir"], ok: [1], hinweis: ["Das helle Fenster blendet dich.", "", "Das Fenster spiegelt sich im Bildschirm."] } };
  const sitzfehler = (s) => Object.keys(SITZ).filter((k) => !SITZ[k].ok.includes(s[k]));

  /* ---------- Rechner für den Jugendtreff: Preise in Euro, Eigenschaften je Teil ---------- */
  const LADEN = { rechner: { name: "Rechner", frei: false, wahl: [{ t: "Kleiner PC, gebraucht", d: "16 GB Arbeitsspeicher, SSD mit 500 GB, HDMI und USB. Ohne Bildschirm, Maus und Tastatur.", p: 250, gb: 500, hdmi: 1, schirm: 0, kamera: 0, maus: 0 }, { t: "Günstiger Laptop, neu", d: "4 GB Arbeitsspeicher, 64 GB Speicher, HDMI und USB. Mit Kamera und Mikrofon.", p: 260, gb: 64, hdmi: 1, schirm: 1, kamera: 1, maus: 1 }, { t: "Laptop, gebraucht und geprüft", d: "16 GB Arbeitsspeicher, SSD mit 500 GB, HDMI und USB. Mit Kamera und Mikrofon.", p: 450, gb: 500, hdmi: 1, schirm: 1, kamera: 1, maus: 1 }, { t: "Spiele-PC, neu", d: "32 GB Arbeitsspeicher, SSD mit 2.000 GB, HDMI und USB. Ohne Bildschirm, Maus und Tastatur.", p: 1150, gb: 2000, hdmi: 1, schirm: 0, kamera: 0, maus: 0 }] },
    schirm: { name: "Bildschirm", frei: true, wahl: [{ t: "24 Zoll mit HDMI", d: "Mit Lautsprechern. Das Kabel ist dabei.", p: 110 }, { t: "32 Zoll mit HDMI", d: "Mit Lautsprechern. Das Kabel ist dabei.", p: 290 }] }, kamera: { name: "Kamera", frei: true, wahl: [{ t: "Kamera mit Mikrofon", d: "Wird mit USB angeschlossen.", p: 35 }] }, maus: { name: "Maus", frei: true, wahl: [{ t: "Maus mit USB", d: "", p: 10 }] },
    sicher: { name: "Speicher für die zweite Kopie", frei: true, wahl: [{ t: "USB-Stick, 64 GB", d: "", p: 10, gb: 64 }, { t: "USB-Stick, 256 GB", d: "", p: 30, gb: 256 }, { t: "Externe Festplatte, 1.000 GB", d: "", p: 60, gb: 1000 }] }, extra: { name: "Lautsprecher", frei: true, wahl: [{ t: "Zwei Lautsprecher", d: "", p: 25 }] } };
  const GELD = 600;
  const kosten = (w) => Object.entries(w).reduce((s, [k, i]) => s + (i == null ? 0 : LADEN[k].wahl[i].p), 0);
  /* w: { rechner: 0, schirm: null, … } → Liste [Punkt, erfüllt] */
  function kaufpruefung(w) {
    const r = w.rechner == null ? null : LADEN.rechner.wahl[w.rechner], s = w.sicher == null ? null : LADEN.sicher.wahl[w.sicher];
    return [[`Alles zusammen kostet höchstens ${GELD} €.`, kosten(w) <= GELD], ["Die 120 GB Fotos passen auf den Rechner, und es bleibt Platz für neue.", !!r && r.gb > 200], ["Man sieht etwas: Es gibt einen Bildschirm.", !!r && (!!r.schirm || w.schirm != null)], ["Man kann den Rechner bedienen: mit Tastatur und Maus oder Touchpad.", !!r && (!!r.maus || w.maus != null)], ["Ein Videogespräch ist möglich: mit Kamera und Mikrofon.", !!r && (!!r.kamera || w.kamera != null)], ["Für alle 120 GB Fotos gibt es Platz für eine zweite Kopie.", !!s && s.gb > 120]];
  }

  root.Rechner = { EVAS, TEILE, SPEICHER, platzfall, platzhinweis, FORMATE, ziehfall, KUERZEL, TASTEN, kuerzel, tastenhinweis, POST, fensterhinweis, SITZ, sitzfehler, LADEN, GELD, kosten, kaufpruefung };
  if (typeof document === "undefined") return;

  /* ================================================= Oberfläche */
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const knopf = (t, cls = "btn") => { const b = h("button", cls, t); b.type = "button"; return b; };
  const melde = (fb, t, gut) => { fb.className = "re-fb " + (gut ? "gut" : "tipp"); fb.innerHTML = t; };
  const rueck = (el) => { const fb = el.appendChild(h("p", "re-fb")); fb.setAttribute("aria-live", "polite"); return fb; };
  /* Aufgaben nacheinander: baue(platz, geschafft, nr); mit anzahl endet die Reihe (Lernblock), sonst läuft sie endlos */
  function reihe(el, anzahl, baue, onDone) {
    el.innerHTML = ""; el.classList.add("re-block"); el.classList.toggle("schrittweise", !!anzahl); el.classList.remove("fertig"); let nr = 0, gut = 0;
    const stand = el.appendChild(h("p", "re-stand")), platz = el.appendChild(h("div")), leiste = el.appendChild(h("div", "btn-row")), weiter = leiste.appendChild(knopf("Nächste Aufgabe →")), zeile = el.appendChild(h("p", "re-punkte"));
    const neu = () => { weiter.hidden = true; platz.innerHTML = ""; if (anzahl) stand.textContent = `Aufgabe ${nr + 1} von ${anzahl}`; else stand.hidden = true;
      baue(platz, (versuche) => { nr++; if (versuche === 1) gut++; zeile.innerHTML += `<i class="v${Math.min(versuche, 3)}"></i>`; if (!anzahl && nr % 20 === 1 && nr > 1) zeile.innerHTML = `<i class="v${Math.min(versuche, 3)}"></i>`; stand.hidden = false; stand.textContent = `${gut} von ${nr} beim ersten Versuch`;
        if (anzahl && nr >= anzahl) { el.classList.add("fertig"); if (onDone) onDone(); } else weiter.hidden = false; }, nr); };
    weiter.addEventListener("click", neu); neu();
  }
  /* eine Auswahlaufgabe: pruefe(wert) liefert "" (richtig) oder einen Hinweis */
  function auswahl(platz, kopf, werte, pruefe, danach, geschafft) {
    platz.appendChild(h("div", "re-frage", kopf)); const c = platz.appendChild(h("div", "choices")), fb = rueck(platz); let v = 0;
    werte.forEach(([t, wert]) => { const b = c.appendChild(knopf(t, "choice")); b.addEventListener("click", () => { v++; const p = pruefe(wert); if (p) { b.disabled = true; b.classList.add("wrong"); return melde(fb, p); } b.classList.add("right"); c.querySelectorAll("button").forEach((x) => { x.disabled = true; }); melde(fb, "✔ " + danach(wert), true); geschafft(v); }); });
  }
  const folge = (liste) => { let v = []; return () => { if (!v.length) v = mix(liste); return v.pop(); }; };

  root.Rechner.hilf = { h, knopf, melde, rueck, reihe, auswahl, folge, mix, wahl, zahl };   // auch für ordnung.js
  root.Rechner.teile = (el, o = {}) => { const zieh = folge(TEILE), fest = [0, 5, 10, 15].map((i) => TEILE[i + zahl(0, 3)]), feste = mix(fest).concat([TEILE[19]]); reihe(el, o.fest ? 5 : 0, (p, ok, nr) => { const t = o.fest ? feste[nr] : zieh(); auswahl(p, `<p class="re-gross">${t[0]}</p><p>Was ist das?</p>`, EVAS.map((x, i) => [x, i]), (i) => t[1].includes(i) ? "" : ["Eingabe heißt: Etwas geht in den Computer hinein.", "Verarbeitung heißt: Der Computer rechnet oder ändert etwas.", "Ausgabe heißt: Du siehst, hörst oder bekommst ein Ergebnis.", "Speicherung heißt: Etwas bleibt liegen, auch nach dem Ausschalten."][i] + " Passt das hier?", () => t[2], ok); }, o.onDone); };
  root.Rechner.platz = (el, o = {}) => reihe(el, o.fest ? 3 : 0, (p, ok, nr) => { const f = platzfall(o.fest ? nr : null), mb = f.n * f.mb; auswahl(p, `<p class="re-gross">${punkte(f.n)} ${f.was}, jede Datei hat ${gbText(f.mb)}.</p><p>Welcher leere Speicher ist der kleinste, auf den alles passt?</p>`, SPEICHER.map((s) => [`${s} GB`, s]), (w) => platzhinweis(f, w), () => `Genau. ${punkte(f.n)} × ${gbText(f.mb)} = ${gbText(mb)}. Das sind ${alsGb(mb)}.`, ok); }, o.onDone);
  root.Rechner.format = (el, o = {}) => { const zieh = folge(FORMATE), fest = [0, 1, 3, 4]; reihe(el, o.fest ? 4 : 0, (p, ok, nr) => { const f = o.fest ? FORMATE[fest[nr]] : zieh(); auswahl(p, `<p class="re-gross">${f[0]}</p><p>Welche Endung passt am besten?</p>`, mix([...f[1], ...f[2]]).map((x) => [`<code>${x}</code>`, x]), (x) => f[1].includes(x) ? "" : "Das passt hier nicht gut. Überleg: Was soll mit der Datei als Nächstes passieren?", () => f[3], ok); }, o.onDone); };
  root.Rechner.ziehen = (el, o = {}) => reihe(el, o.fest ? 3 : 0, (p, ok, nr) => {
    const f = ziehfall(o.fest ? nr : null), karte = '<span class="re-datei">📄 ' + f.datei + "</span>"; let bild;
    auswahl(p, `<p>Du ziehst die Datei mit der Maus von links nach rechts${f.taste ? `. Dabei hältst du die Taste <kbd>${f.taste}</kbd> fest` : ""}.</p><div class="re-orte"><div><b>${f.von}</b><span class="a">${karte}</span></div><span class="re-pfeil" aria-hidden="true">${f.taste ? `<kbd>${f.taste}</kbd>` : ""}➜</span><div><b>${f.nach}</b><span class="b"></span></div></div><p>Wo ist die Datei danach?</p>`, [["nur noch rechts", false], ["links und rechts", true]], (w) => w === f.kopie ? "" : "Schau noch einmal: Sind beide Orte im selben Gerät? Hältst du eine Taste fest?",
      () => { bild = p.querySelector(".re-orte"); bild.querySelector(".b").innerHTML = karte; if (!f.kopie) bild.querySelector(".a").innerHTML = ""; return `${f.kopie ? "Kopiert: Die Datei gibt es jetzt zweimal." : "Verschoben: Links ist sie weg."} ${ziehgrund(f)}`; }, ok);
  }, o.onDone);

  root.Rechner.tasten = (el, o = {}) => { const zieh = folge(KUERZEL); reihe(el, o.fest ? 6 : 0, (p, ok, nr) => {
    const a = o.fest ? KUERZEL[nr] : zieh(); let v = 0, aus = false, mod = new Set();
    const feld = p.appendChild(h("div", "re-tastfeld", `<p class="re-gross">${a[0]}</p><p class="re-gedrueckt">Drück das Tastenkürzel.</p>`)); feld.tabIndex = 0; feld.setAttribute("role", "application"); feld.setAttribute("aria-label", a[0] + " Drück das Tastenkürzel.");
    const fb = rueck(p), pad = p.appendChild(h("details", "re-pad", "<summary>Ohne Tastatur: Tasten antippen</summary>")), reiheT = pad.appendChild(h("div", "re-tasten"));
    const zeig = (k) => { feld.querySelector(".re-gedrueckt").innerHTML = k.split("+").map((x) => `<kbd>${x}</kbd>`).join(" + "); };
    const druck = (k) => { if (aus) return; v++; zeig(k); const t = tastenhinweis(a, k); if (t) return melde(fb, v >= 3 ? `${t} Lösung: ${a[1][0].replace(/\+/g, " + ")}. Drück es jetzt selbst.` : t); aus = true; feld.classList.add("gut"); melde(fb, "✔ " + a[2], true); ok(v); };
    feld.addEventListener("keydown", (e) => { if (e.key === "Tab" || (aus && !e.ctrlKey)) return; e.preventDefault(); if (e.repeat) return; const k = kuerzel(e); if (k) druck(k); });
    TASTEN.forEach((t) => { const b = reiheT.appendChild(knopf(t, "re-taste")); b.addEventListener("click", () => { if (t === "Strg" || t === "Umschalt") { mod.has(t) ? mod.delete(t) : mod.add(t); b.setAttribute("aria-pressed", mod.has(t)); b.classList.toggle("an", mod.has(t)); return; } druck([...["Strg", "Umschalt"].filter((m) => mod.has(m)), t].join("+")); mod = new Set(); reiheT.querySelectorAll(".an").forEach((x) => { x.classList.remove("an"); x.setAttribute("aria-pressed", "false"); }); }); });
    if (root.matchMedia && matchMedia("(pointer: coarse)").matches) pad.open = true;
    if (nr > 0) feld.focus({ preventScroll: true });
  }, o.onDone); };

  root.Rechner.fenster = (el, o = {}) => {
    el.innerHTML = ""; el.classList.add("re-block", "schrittweise"); el.classList.remove("fertig"); let eingefuegt = 0;
    const wrap = el.appendChild(h("div", "re-zwei")), links = wrap.appendChild(h("div", "re-fenster", '<div class="re-leiste"><b>Posteingang</b><span aria-hidden="true">– ▢ ✕</span></div>')), rechts = wrap.appendChild(h("div", "re-fenster", '<div class="re-leiste"><b>einkaufsliste.ods</b><span aria-hidden="true">– ▢ ✕</span></div>'));
    links.appendChild(h("div", "re-inhalt re-mails", POST.map((m) => `<div class="re-mail"><p><b>Von: ${m.von}</b></p><p>Hallo, wir brauchen noch: ${m.ware}. Hier gibt es das:<br>${m.link}<br>Die Bestellnummer ist ${m.nr} und es kostet ${m.preis}.</p></div>`).join(""))); const t = rechts.appendChild(h("div", "re-inhalt")), felder = [];
    POST.forEach((m) => { const g = t.appendChild(h("fieldset", "", `<legend>Von ${m.von}</legend>`)); [["ware", "Ware"], ["link", "Adresse"], ["nr", "Bestellnummer"]].forEach(([k, n]) => { const l = g.appendChild(h("label", "", n)), i = l.appendChild(h("input")); i.type = "text"; i.autocomplete = "off"; i.spellcheck = false; i.addEventListener("paste", () => { eingefuegt++; }); felder.push([i, m[k], `${n} von ${m.von}`]); }); });
    const r = el.appendChild(h("div", "btn-row")), b = r.appendChild(knopf("Prüfen")), fb = rueck(el);
    b.addEventListener("click", () => { const f = felder.map(([i, s, n]) => { const x = fensterhinweis(s, i.value); i.classList.toggle("falsch", !!x); return x && `${n}: ${x}`; }).filter(Boolean); if (f.length) return melde(fb, f.length > 4 ? `${9 - f.length} von 9 Feldern stimmen schon.` : f.join("<br>")); melde(fb, eingefuegt >= 5 ? "✔ Alles richtig übertragen, und das meiste hast du eingefügt. So passieren keine Tippfehler." : "✔ Alles richtig übertragen. Probier es beim nächsten Mal mit Kopieren und Einfügen. Das geht schneller.", true); el.classList.add("fertig"); if (o.onDone) o.onDone(); });
  };

  function sitzbild(s) {
    const sy = [205, 185, 158][s.stuhl], knie = s.stuhl === 0 ? [152, 180] : [165, sy - 4], fuss = s.stuhl === 2 ? [167, sy + 53] : [s.stuhl ? 165 : 172, 238], d = sy - 185, ob = [46, 88, 104][s.hoehe], bx = [205, 275, 385][s.weite], auge = [128, 88 + d], kx = Math.max(172, bx - 62), kipp = s.hoehe === 0 ? -14 : s.hoehe === 2 ? 8 : 0;
    const fen = (x, b, kl = "") => `<g class="fe ${kl}"><rect x="${x}" y="24" width="${b}" height="96" rx="3"/><path d="M${x + b / 2} 24v96M${x} 72h${b}"/></g>`;
    return `<svg viewBox="0 0 440 250" role="img" aria-label="Eine Person sitzt seitlich am Schreibtisch. Stuhl ${SITZ.stuhl.werte[s.stuhl]}, Bildschirm ${SITZ.hoehe.werte[s.hoehe]}, Abstand ${SITZ.weite.werte[s.weite]}, Fenster ${SITZ.licht.werte[s.licht]}.">${[fen(404, 26, "hell"), fen(150, 110), fen(8, 26, "hell")][s.licht]}<path class="bo" d="M4 240h432"/><path class="mo" d="M168 150h240M182 150v90M398 150v90"/><path class="st" d="M84 ${sy}h74M90 ${sy}l-8 -76M120 ${sy}V232M96 238h48"/>
<path class="kr" d="M108 ${sy - 8}L112 ${sy - 72}M108 ${sy - 8}L${knie[0]} ${knie[1]}L${fuss[0]} ${fuss[1]}h16M112 ${sy - 66}L132 ${146 + Math.min(d, 0) * .4}L${kx + 8} 145"/><g transform="rotate(${kipp} 112 ${sy - 76})"><circle class="ko" cx="115" cy="${sy - 96}" r="15"/><circle class="au" cx="${auge[0] - 3}" cy="${auge[1]}" r="2"/></g>
<path class="ta" d="M${kx} 147h28"/><path class="sc" d="M${bx} ${ob}v50M${bx + 3} ${ob + 46}L${bx + 6} 148M${bx - 8} 149h28"/><path class="li" d="M${auge[0] + 6} ${auge[1]}L${bx - 3} ${ob + 8}"/><text x="${(auge[0] + bx) / 2}" y="16">${SITZ.weite.werte[s.weite]}</text></svg>`;
  }
  root.Rechner.sitz = (el, o = {}) => {
    const s = { stuhl: 2, hoehe: 0, weite: 0, licht: 0 }; el.innerHTML = ""; el.classList.add("re-block", "schrittweise"); el.classList.remove("fertig"); const bild = el.appendChild(h("div", "re-sitz")), tafel = el.appendChild(h("div", "re-regler")), male = () => { bild.innerHTML = sitzbild(s); };
    Object.entries(SITZ).forEach(([k, x]) => { const g = tafel.appendChild(h("div", "", `<b>${x.name}</b>`)), z = g.appendChild(h("div", "re-werte")); x.werte.forEach((w, i) => { const b = z.appendChild(knopf(w, "re-wert")); const an = () => z.querySelectorAll("button").forEach((y, j) => { y.classList.toggle("an", j === s[k]); y.setAttribute("aria-pressed", j === s[k]); }); b.addEventListener("click", () => { s[k] = i; an(); male(); fb.textContent = ""; fb.className = "re-fb"; }); if (i === 2) an(); }); });
    const b = el.appendChild(h("div", "btn-row")).appendChild(knopf("Prüfen")), fb = rueck(el); male();
    b.addEventListener("click", () => { const f = sitzfehler(s); if (f.length) return melde(fb, `${f.length === 1 ? "Eine Sache passt" : f.length + " Sachen passen"} noch nicht. ${SITZ[f[0]].hinweis[s[f[0]]]}`); melde(fb, "✔ So kann man gut arbeiten.", true); el.classList.add("fertig"); if (o.onDone) o.onDone(); });
  };

  root.Rechner.kauf = (el, o = {}) => {
    const w = {}; el.innerHTML = ""; el.classList.add("re-block");
    Object.entries(LADEN).forEach(([k, g]) => { w[k] = null; const f = el.appendChild(h("fieldset", "re-laden", `<legend>${g.name}</legend>`)); const liste = g.frei ? [null, ...g.wahl.keys()] : [...g.wahl.keys()];
      liste.forEach((i) => { const x = i == null ? { t: "brauchen wir nicht", d: "" } : g.wahl[i], l = f.appendChild(h("label", "", `<input type="radio" name="re-${k}"${i == null ? " checked" : ""}><span><b>${x.t}</b>${x.d ? `<small>${x.d}</small>` : ""}</span><em>${i == null ? "" : punkte(x.p) + " €"}</em>`)); l.querySelector("input").addEventListener("change", () => { w[k] = i; summe(); }); }); });
    const sum = el.appendChild(h("p", "re-summe")), summe = () => { const s = kosten(w); sum.innerHTML = `Zusammen: <b>${punkte(s)} €</b> von ${GELD} €`; sum.classList.toggle("drueber", s > GELD); liste.innerHTML = ""; fb.textContent = ""; fb.className = "re-fb"; };
    const b = el.appendChild(h("div", "btn-row")).appendChild(knopf("Prüfen")), fb = rueck(el), liste = el.appendChild(h("ul", "re-liste")); summe();
    b.addEventListener("click", () => { const p = kaufpruefung(w), offen = p.filter((x) => !x[1]).length; liste.innerHTML = p.map(([t, ok]) => `<li class="${ok ? "ja" : "nein"}">${ok ? "✔" : "✘"} ${t}</li>`).join(""); if (offen) return melde(fb, offen === 1 ? "Ein Punkt fehlt noch." : `${offen} Punkte fehlen noch.`); melde(fb, "✔ Damit kann der Jugendtreff arbeiten. Es gibt mehrere gute Lösungen.", true); if (o.onDone) o.onDone(); });
  };
})(typeof window === "undefined" ? globalThis : window);
