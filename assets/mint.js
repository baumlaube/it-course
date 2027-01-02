/* WiK-Kurs · Linux Mint pflegen: Sicherungen prüfen, Speichergröße, Freigaben, Programme, Meldungen. Braucht rechner.js und rechner.css, dazu info.css.

   Mint.kopien(el, { fest: true, onDone })  Ein Unglück: Auf welche Kopien kannst du dich noch verlassen? Immer neu gewürfelt.
   Mint.groesse(el, { fest: true })         Wie groß muss der USB-Stick für die Sicherung sein?
   Mint.teilen(el, { fest: true })          Ansehen, bearbeiten oder gar nicht teilen?
   Mint.programm(el, { fest: true })        Installieren, nicht installieren oder erst fragen?
   Mint.meldung(el, { fest: true })         Meldungen rund um Updates: Was machst du? Zwei Antworten passen.
   Nichts wird gespeichert oder verschickt. Alle Personen, Programme und Seiten sind erfunden.
   Regeln und Quellen: docs/bereiche/linux.md · Test: tools/mint_test.mjs.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function (root) {
  "use strict";
  const wahl = (a) => a[Math.floor(Math.random() * a.length)];
  const misch = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);

  /* ---------- Kopien und Unglücke. weg: { Nummer der Kopie: Warum ist sie verloren? } ---------- */
  const KOPIEN = ["in einem zweiten Ordner auf demselben Laptop", "auf einem USB-Stick, der immer im Laptop steckt", "auf einem USB-Stick in der Laptoptasche", "auf einer externen Festplatte in der Schublade zu Hause", "auf einer externen Festplatte bei den Großeltern in einer anderen Stadt", "in einem Cloud-Ordner, der sich von selbst mit dem Laptop abgleicht"];
  const UNGLUECK = [
    ["Die Festplatte im Laptop ist kaputt. Er startet nicht mehr.", { 0: "Der zweite Ordner lag auf derselben kaputten Festplatte." }],
    ["Die Laptoptasche wurde im Zug gestohlen. Laptop und Zubehör waren darin.", { 0: "Der zweite Ordner ist mit dem Laptop weg.", 1: "Der Stick steckte im Laptop. Er ist auch weg.", 2: "Der Stick war in derselben Tasche." }],
    ["In der Wohnung hat es gebrannt. Der Laptop und seine Tasche waren zu Hause.", { 0: "Der zweite Ordner ist mit dem Laptop verbrannt.", 1: "Der Stick steckte im Laptop.", 2: "Die Tasche lag auch in der Wohnung.", 3: "Die Schublade ist in derselben Wohnung." }],
    ["Ein Erpressungsprogramm hat auf dem Laptop alle Dateien unlesbar gemacht, auch auf allem, was angesteckt ist.", { 0: "Das Programm erreicht jeden Ordner auf dem Laptop.", 1: "Was angesteckt ist, erreicht das Programm auch.", 5: "Der Abgleich lädt die unlesbaren Dateien auch in die Cloud. Manche Anbieter heben alte Fassungen auf, aber verlassen kannst du dich darauf nicht." }],
    ["Du hast die Datei gestern aus Versehen gelöscht und danach den Papierkorb geleert.", { 5: "Der Abgleich löscht die Datei auch in der Cloud. Manche Anbieter haben einen Papierkorb, aber verlassen kannst du dich darauf nicht." }]];
  const DATEIEN = ["dein Referat", "die Fotos vom Klassenausflug", "deine Bewerbung", "das Video vom Schulfest"];
  function kopienfall(u, k) { const i = u === undefined ? Math.floor(Math.random() * UNGLUECK.length) : u; let n = k; while (!n || n.every((j) => j in UNGLUECK[i][1])) n = misch(KOPIEN.map((_, j) => j)).slice(0, 4);   // mindestens eine Kopie ist heil
    return { datei: wahl(DATEIEN), lage: UNGLUECK[i][0], zeilen: n.map((j) => [KOPIEN[j], !(j in UNGLUECK[i][1]), UNGLUECK[i][1][j] || ""]) }; }
  function kopienhinweis(f, an) { const falsch = f.zeilen.find((z, i) => !z[1] && an.includes(i)); if (falsch) return `<b>${falsch[0]}</b>: ${falsch[2]}`; return f.zeilen.some((z, i) => z[1] && !an.includes(i)) ? (an.length ? "Stimmt so weit. Es gibt aber noch eine Kopie, die heil ist." : "Mindestens eine Kopie ist noch heil. Wo war sie, als es passiert ist?") : ""; }

  /* ---------- Speichergröße in MB. Auf ein Medium passt etwas weniger, als darauf steht: Die Summe liegt nie knapp an einer Grenze ---------- */
  const GROESSEN = [8, 16, 32, 64, 128, 256, 512];
  const gb = (mb) => mb < 1000 ? `${mb} MB` : `${mb / 1000} GB`;
  function groessenfall() { const r = wahl([2, 3, 4]), g = GROESSEN[r], ganz = Math.round(g * (0.58 + Math.random() * 0.28)), dok = wahl([200, 300, 400, 500, 600, 800]), musik = Math.max(1, Math.round(ganz * 0.15)), fotos = Math.round(ganz * (0.25 + Math.random() * 0.2)); return { teile: [["Dokumente", dok], ["Musik", musik * 1000], ["Fotos", fotos * 1000], ["Videos", (ganz - musik - fotos) * 1000]], summe: ganz * 1000 + dok, richtig: g, r }; }
  const groessenwahl = (f) => { const k = wahl([0, 1, 2]); return GROESSEN.slice(f.r - k, f.r - k + 3); };
  function groessenhinweis(f, w) { return w === f.richtig ? "" : w < f.richtig ? "Das reicht nicht. Zähl alles zusammen. 1000 MB sind 1 GB." : "Das passt, aber ein kleinerer Stick reicht auch. Zähl genau zusammen."; }

  /* ---------- Freigaben: [Lage, gilt, Satz] ---------- */
  const TEILENWAHL = ["Teilen: nur ansehen", "Teilen: bearbeiten", "Gar nicht teilen"];
  const TEILEN = [
    ["Ihr schreibt zu dritt ein Referat. Jeder soll seinen Teil eintragen.", [1], "Wer mitschreiben soll, muss bearbeiten dürfen. Gib die Datei nur diesen beiden frei."],
    ["Der Turnierplan ist fertig. Die Mannschaft soll nachsehen können, wann sie spielt.", [0], "So kann niemand aus Versehen eine Uhrzeit ändern."],
    ["Du hast eine Liste mit Adressen und Telefonnummern der ganzen Klasse. Jemand möchte den Link dazu im Klassenchat.", [2], "Das sind Daten von anderen. Ein Link im Chat ist schnell weitergeschickt, und du hast niemanden gefragt."],
    ["Für die Klassenfahrt soll jeder in eine Packliste schreiben, was er mitbringt.", [1], "Alle tragen etwas ein. Also dürfen alle bearbeiten."],
    ["Oma möchte deine Urlaubsbilder sehen. Außer Landschaft ist nichts darauf.", [0], "Oma soll schauen. Löschen oder ändern muss sie nichts."],
    ["Du hast eine Datei mit deinen Passwörtern. Ein Freund fragt danach.", [2], "Passwörter gibst du niemandem. Besser als in einer Datei liegen sie in einem Passwortmanager."],
    ["Nika soll deinen Entwurf lesen und dir sagen, was sie davon hält.", [0, 1], "Beides passt. Zum Lesen reicht Ansehen. Soll sie Kommentare in die Datei schreiben, braucht sie meistens das Recht zum Bearbeiten."],
    ["Der Arzt hat dir einen Brief geschickt. Eine Mitschülerin ist neugierig und will ihn lesen.", [2], "Gesundheit ist privat. Das bleibt bei dir und deiner Familie."],
    ["Die Einladung zum Spieleabend ist fertig. Zwanzig Leute sollen sie lesen.", [0], "Bei zwanzig Leuten ist es gut, wenn niemand etwas verstellen kann."]];
  function teilenhinweis(f, i) { if (f[1].includes(i)) return ""; if (i === 2) return "Hier ist Teilen in Ordnung. Was sollen die anderen mit der Datei tun?"; if (f[1][0] === 2) return "Geht das die anderen etwas an? Überleg, was passiert, wenn der Link weitergeschickt wird."; return i === 0 ? "Dann können die anderen nichts eintragen." : "Dann kann jeder etwas ändern oder löschen. Ist das hier nötig?"; }

  /* ---------- Programme: [Lage, gilt, Satz, Denkanstoß] ---------- */
  const PROGRAMMWAHL = ["Installieren", "Nicht installieren", "Erst fragen"];
  const PROGRAMME = [
    ["Dein eigener Computer. Du findest in der Anwendungsverwaltung ein Zeichenprogramm mit 800 Bewertungen, fast alle gut.", [0], "Die Anwendungsverwaltung ist der beste Weg. Updates kommen dann auch von selbst mit.", "Ist die Quelle gut, und darfst du es an diesem Computer?"],
    ["Dein eigener Computer. Ganz oben bei den Suchtreffern steht eine Anzeige: „Videoschnitt GRATIS“. Die Seite kennst du nicht.", [1, 2], "Fragen schadet nie. Du kannst hier aber auch gleich Nein sagen: Anzeigen kann jeder kaufen. Such lieber in der Anwendungsverwaltung nach einem Programm für Videos.", "Weißt du, von wem das Programm kommt?"],
    ["Ein Schulcomputer. Dir fehlt ein Programm für Mindmaps, also für Gedankenkarten.", [1, 2], "Allein installierst du hier nichts, denn am Schulcomputer entscheidet die Schule. Frag deine Lehrkraft. Vielleicht gibt es schon etwas Ähnliches.", "Wem gehört der Computer?"],
    ["Dein eigener Computer. In der Anwendungsverwaltung steht bei einem Spiel: „Ungeprüftes Flatpak“ und eine Warnung.", [1, 2], "Fragen schadet nie. Du kannst aber auch gleich Nein sagen: Niemand hat geprüft, wer hinter dem Programm steckt. Linux Mint rät davon ab und zeigt solche Programme normalerweise gar nicht an.", "Lies noch einmal genau, was dort steht."],
    ["Dein eigener Computer. In einem Video sagt jemand: „Kopiert diesen Befehl ins Terminal, dann läuft alles schneller.“ Du verstehst den Befehl nicht.", [1, 2], "Ein Befehl im Terminal darf fast alles. Was du nicht verstehst, führst du nicht aus. Du kannst aber jemanden fragen, der sich auskennt.", "Weißt du, was der Befehl macht?"],
    ["Dein eigener Computer. Eine Mail hat einen Anhang: „Wichtiges Update.deb“. Den Absender kennst du nicht.", [1, 2], "Fragen schadet nie. Du kannst die Mail aber auch gleich löschen: Updates kommen nie per Mail. Sie kommen über die Aktualisierungsverwaltung.", "Auf welchem Weg kommen echte Updates?"],
    ["Der Laptop deiner Mutter. Du möchtest ein Spiel aus der Anwendungsverwaltung darauf haben.", [2], "Die Quelle ist gut. Aber es ist nicht dein Gerät.", "Wem gehört der Computer?"],
    ["Dein eigener Computer. Das Programm gibt es nicht in der Anwendungsverwaltung. Du hast die echte Seite des Herstellers gefunden und die Adresse geprüft.", [0, 2], "Beides passt. Der Hersteller ist eine gute Quelle. Wer unsicher ist, fragt vorher. Schau nach, ob das Programm von selbst Updates bekommt.", "Woher kommt das Programm hier?"],
    ["Dein eigener Computer. Ein teures Programm wird als „Vollversion kostenlos“ angeboten, auf einer Seite voller blinkender Knöpfe.", [1], "Das ist nicht erlaubt, und in solchen Dateien steckt oft Schadsoftware. Such ein freies Programm, das dasselbe kann.", "Warum sollte jemand ein teures Programm verschenken?"],
    ["Dein eigener Computer mit Linux Mint. Auf der echten Seite des Herstellers gibt es das Programm nur für Windows, als „.exe“.", [1], "Ein Programm für Windows läuft unter Linux Mint nicht einfach so. Such in der Anwendungsverwaltung nach einem, das dasselbe kann.", "Für welches Betriebssystem ist die Datei gemacht?"]];

  /* ---------- Meldungen rund um Updates: [Lage, Meldung, [[Antwort, gilt?, Satz], …]] ---------- */
  const MELDUNG = [
    ["Dein eigener Computer. Du hast gerade Zeit.", "Aktualisierungsverwaltung: 12 Aktualisierungen verfügbar, davon 3 Sicherheitsaktualisierungen.", [["Alle installieren.", 1, "Genau. Linux Mint empfiehlt, alle Updates einzuspielen."], ["Offene Dateien speichern und dann alle installieren.", 1, "Sehr gut. So kann auch nichts verloren gehen, wenn danach ein Neustart nötig ist."], ["Wegklicken. Der Computer läuft ja.", 0, "Die Lücken sind dann weiter offen, auch wenn du nichts davon merkst."]]],
    ["Du schreibst gerade an deinem Praktikumsbericht.", "Aktualisierungsverwaltung: Neustart erforderlich.", [["Zu Ende schreiben, speichern und danach neu starten.", 1, "Gut. Vergiss den Neustart nicht. Erst dann wirken alle Updates."], ["Gleich speichern und neu starten.", 1, "Auch gut. Wichtig ist, dass du vorher speicherst."], ["Den Ausschalter drücken, bis der Bildschirm schwarz ist.", 0, "Dann ist alles Ungespeicherte weg, und es können Dateien kaputtgehen."]]],
    ["Du schaust im Browser ein Video.", "Eine Webseite zeigt: „Ihr Player ist veraltet! Jetzt Update laden!“", [["Die Seite schließen und nichts anklicken.", 1, "Richtig. Eine Webseite sieht nicht nach deinen Updates. Das ist eine Falle."], ["Die Seite schließen und in der Aktualisierungsverwaltung nachsehen.", 1, "Sehr gut. Echte Updates stehen dort."], ["Auf „Jetzt Update laden“ klicken.", 0, "So holst du dir Schadsoftware auf den Computer."]]],
    ["Du sitzt mit deinem Laptop im Bus. Der Akku hat noch 9 Prozent.", "Aktualisierungsverwaltung: 20 Aktualisierungen verfügbar.", [["Zu Hause das Ladekabel anstecken und die Updates dann machen.", 1, "Genau. Geht der Strom mitten im Update aus, kann das System beschädigt werden."], ["Jetzt nur eine Notiz machen: heute Abend Updates.", 1, "Gut. Ein paar Stunden später ist völlig in Ordnung, vergessen ist es nicht."], ["Schnell noch starten, es wird schon reichen.", 0, "Geht der Akku mitten im Update aus, startet der Laptop vielleicht nicht mehr."]]],
    ["Dein eigener Computer. Seit den Updates von heute geht das WLAN nicht mehr.", "Keine Netzwerkverbindung.", [["Einmal neu starten und dann nachsehen.", 1, "Oft reicht das schon. Manche Updates wirken erst nach dem Neustart."], ["Mit Hilfe in Timeshift den letzten Schnappschuss wiederherstellen.", 1, "Das geht, und deine eigenen Dateien bleiben dabei normalerweise, wie sie sind. Probier aber zuerst den Neustart."], ["Ab jetzt keine Updates mehr machen.", 0, "Dann bleiben Lücken offen. Ein Fehler nach einem Update ist selten und lässt sich meistens beheben."]]],
    ["Der alte Laptop von deinem Onkel.", "Ihre Version von Linux Mint wird in drei Monaten nicht mehr unterstützt.", [["Zuerst die Daten sichern, dann auf eine neue Version umsteigen.", 1, "Genau in dieser Reihenfolge. Danach gibt es wieder Updates."], ["Den Onkel fragen, wer ihm beim Umstieg helfen kann, und einen Termin ausmachen.", 1, "Gut geplant. Drei Monate sind genug Zeit."], ["Nichts tun. Der Laptop geht ja danach auch noch an.", 0, "Er geht noch an, bekommt aber keine Sicherheitsaktualisierungen mehr."]]],
    ["Ein Schulcomputer.", "Ein Fenster fragt nach dem Passwort der Verwaltung, weil Updates installiert werden sollen.", [["Das Fenster schließen und der Lehrkraft Bescheid sagen.", 1, "Richtig. Um die Schulcomputer kümmert sich die Schule."], ["Nichts eingeben und gleich die Lehrkraft fragen.", 1, "Genau. Vielleicht wartet sie schon auf diese Meldung."], ["Ein paar Passwörter ausprobieren.", 0, "Das darfst du nicht. Es ist nicht dein Zugang."]]]];

  root.Mint = { KOPIEN, UNGLUECK, kopienfall, kopienhinweis, GROESSEN, groessenfall, groessenwahl, groessenhinweis, TEILEN, teilenhinweis, PROGRAMME, MELDUNG };
  if (typeof document === "undefined") return;

  /* ================================================= Oberfläche */
  const { h, knopf, melde, rueck, reihe, auswahl, folge, mix } = root.Rechner.hilf;

  root.Mint.kopien = (el, o = {}) => { const fest = [[0, [0, 1, 3, 5]], [1, [2, 3, 1, 4]], [3, [5, 1, 4, 0]]]; reihe(el, o.fest ? 3 : 0, (p, ok, nr) => { const f = o.fest ? kopienfall(...fest[nr]) : kopienfall(), an = new Set(); let v = 0;
    p.appendChild(h("p", "re-gross", f.lage)); p.appendChild(h("p", "", `Es geht um ${f.datei}. Das Original auf dem Laptop ist weg. Die Kopien sind eine Woche alt. Tipp alle an, auf die du dich jetzt noch verlassen kannst.`)); const feld = p.appendChild(h("div", "if-zeilen"));
    f.zeilen.forEach((z, i) => { const k = feld.appendChild(knopf(z[0], "if-teil")); k.setAttribute("aria-pressed", "false"); k.addEventListener("click", () => { an.has(i) ? an.delete(i) : an.add(i); k.classList.toggle("an", an.has(i)); k.setAttribute("aria-pressed", an.has(i)); }); });
    const r = p.appendChild(h("div", "btn-row")).appendChild(knopf("Prüfen")), fb = rueck(p);
    r.addEventListener("click", () => { v++; const t = kopienhinweis(f, [...an]); if (t) return melde(fb, t); r.disabled = true; feld.querySelectorAll("button").forEach((k) => { k.disabled = true; }); const weg = f.zeilen.filter((z) => !z[1]); melde(fb, "✔ Richtig!" + (weg.length ? " Verloren ist:<br>" + weg.map((z) => `<b>${z[0]}</b>: ${z[2]}`).join("<br>") : " Hier sind alle Kopien heil."), true); ok(v); }); }, o.onDone); };
  root.Mint.groesse = (el, o = {}) => reihe(el, o.fest ? 2 : 0, (p, ok) => { const f = groessenfall(); auswahl(p, `<p class="re-gross">Das willst du sichern:</p><ul class="mi-liste">${f.teile.map((t) => `<li>${t[0]}: ${gb(t[1])}</li>`).join("")}</ul><p>Welcher USB-Stick ist der kleinste, der reicht?</p>`, groessenwahl(f).map((w) => [`${w} GB`, w]), (w) => groessenhinweis(f, w), () => `Genau. Zusammen sind es ${String(f.summe / 1000).replace(".", ",")} GB. Etwas Platz bleibt frei, und das ist gut: Auf einen Stick passt immer ein bisschen weniger, als darauf steht.`, ok); }, o.onDone);
  const faelle = (liste, antworten, hinweis, fest, frage) => (el, o = {}) => { const zieh = folge(liste); reihe(el, o.fest ? fest.length : 0, (p, ok, nr) => { const f = o.fest ? liste[fest[nr]] : zieh(); auswahl(p, `<p class="re-gross">${f[0]}</p><p>${frage}${f[1].length > 1 ? " Zwei Antworten passen." : ""}</p>`, antworten.map((t, i) => [t, i]), (i) => hinweis(f, i), () => f[2], ok); }, o.onDone); };
  root.Mint.teilen = faelle(TEILEN, TEILENWAHL, teilenhinweis, [0, 1, 2, 6], "Wie gibst du die Datei in der Cloud frei?");
  root.Mint.programm = faelle(PROGRAMME, PROGRAMMWAHL, (f, i) => f[1].includes(i) ? "" : f[3], [0, 1, 2, 3], "Was machst du?");
  root.Mint.meldung = (el, o = {}) => { const zieh = folge(MELDUNG), fest = [0, 1, 2, 4]; reihe(el, o.fest ? 4 : 0, (p, ok, nr) => { const m = o.fest ? MELDUNG[fest[nr]] : zieh(); auswahl(p, `<p class="re-gross">${m[0]}</p><div class="if-post"><p class="if-von">Auf dem Bildschirm</p><p>${m[1]}</p></div><p>Was machst du? Zwei Antworten passen.</p>`, mix(m[2]).map((a) => [a[0], a]), (a) => a[1] ? "" : a[2], (a) => a[2], ok); }, o.onDone); };
})(typeof window === "undefined" ? globalThis : window);
