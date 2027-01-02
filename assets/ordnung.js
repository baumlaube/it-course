/* WiK-Kurs · Organisiert arbeiten: Dateinamen, Ordner, Suche, Termine. Braucht rechner.js (Aufgabenreihe, Knöpfe) und rechner.css.

   Ordnung.name(el, { fest: true, onDone })    Welcher Dateiname hilft später beim Finden? (fest = kurze Reihe, sonst endlos)
   Ordnung.ordner(el, { onDone })              14 lose Dateien: eigene Ordner anlegen und einsortieren; eigene Namen und jede sinnvolle Ordnung gelten
   Ordnung.suche(el, { fest: true })           Dateien in einer nachgebauten Suche finden: Name, Inhalt, Datum, Größe
   Ordnung.rueck(el, { fest: true })           Vom Ziel rückwärts rechnen und den Tag im Kalender antippen
   Ordnung.termin(el, { fest: true })          Welcher Termin passt in die Woche, mit Weg?
   Ordnung.plan(el, { onDone })                Spieleabend planen; viele Pläne gelten
   Regeln und Quellen: docs/bereiche/organisiert.md · Test: tools/ordnung_test.mjs. Nichts wird gespeichert oder verschickt.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function (root) {
  "use strict";
  const wahl = (a) => a[Math.floor(Math.random() * a.length)];
  const zahl = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const TAG = ["Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag", "Sonntag"];

  /* ---------- Dateinamen: [Lage, guter Name, [[schlechter Name, Hinweis], …], Satz danach] ---------- */
  const NAMEN = [
    ["Ein Referat über Bienen.", "bienen-referat.odt", [["Unbenannt 1.odt", "Davon hast du bald fünf Stück. Was ist drin?"], ["wichtig!!!.odt", "Wichtig ist vieles. Was ist drin?"]], "Der Name sagt, worum es geht und was es ist."],
    ["Das Protokoll der Schülersprecher vom 18. März 2027. Jeden Monat kommt ein neues dazu.", "2027-03-18-protokoll-smv.odt", [["protokoll.odt", "Nächsten Monat gibt es noch eins. Welches ist dann welches?"], ["protokoll-neu.odt", "Nächsten Monat ist es nicht mehr neu."]], "Steht das Datum mit dem Jahr vorn, sortieren sich die Dateien von selbst nach der Zeit."],
    ["Du hast das Plakat für den Flohmarkt verbessert und willst die erste Fassung behalten.", "plakat-flohmarkt-v2.odt", [["plakat-neu-neu.odt", "Und wie heißt die nächste Fassung?"], ["plakat-final-wirklich.odt", "Meistens kommt danach doch noch eine Fassung."]], "v2 heißt: zweite Version, also zweite Fassung. So weiß jeder, welche die neuere ist."],
    ["Ein Foto von der Burg, Ausflug am 4. Mai 2027. Es gibt 30 solche Fotos.", "2027-05-04-burg-01.jpg", [["IMG_4471.jpg", "So nennt es die Kamera. In einem Jahr weißt du nicht mehr, was das ist."], ["foto.jpg", "Du hast 30 Fotos. Welches ist das?"]], "Datum, Ort und Nummer: Alle Bilder vom Ausflug stehen beieinander."],
    ["Dein Lebenslauf. Du schickst ihn an eine Firma, die viele Bewerbungen bekommt.", "lebenslauf-mira-kaya.pdf", [["lebenslauf.pdf", "So heißen bei der Firma vielleicht zehn Dateien. Von wem ist sie?"], ["scan0003.pdf", "Die Firma weiß nicht, was das ist und von wem."]], "Denk auch an die Person, die deine Datei bekommt."],
    ["Die Einladung zum Elternabend im Oktober 2027. Jedes Jahr gibt es eine.", "2027-10-einladung-elternabend.odt", [["einladung.odt", "Einladung wozu, und aus welchem Jahr?"], ["asdf.odt", "Das findest du nie wieder."]], "Kommt etwas jedes Jahr wieder, gehört das Jahr in den Namen."],
    ["Ein Übungsblatt zur Prozentrechnung, aus dem Internet geladen.", "mathe-prozent-uebung.pdf", [["Dokument(7).pdf", "So heißt es nach dem Herunterladen. Benenn es gleich um."], ["blatt3.pdf", "Blatt 3 in welchem Fach?"]], "Dateien aus dem Internet heißen oft unverständlich. Benenn sie gleich um."],
    ["Das Kassenbuch der Schülerfirma für März 2027.", "2027-03-kassenbuch.ods", [["kasse-aktuell.ods", "Im April ist es nicht mehr aktuell."], ["zahlen.ods", "Zahlen stehen in jeder Tabelle."]], "Jahr und Monat vorn: So stehen alle Monate in der richtigen Reihenfolge."],
    ["Eine Liste mit Vokabeln, Englisch und Deutsch.", "vokabeln-englisch-deutsch.ods", [["vokabeln-englisch/deutsch.ods", "Der Schrägstrich / ist in Dateinamen nicht erlaubt."], ["vokabeln???.ods", "Fragezeichen sind auf manchen Computern verboten. Und welche Sprache ist es?"]], "Bindestriche gehen immer. Zeichen wie / ? * : machen Ärger."],
    ["Die Tonaufnahme vom Interview mit dem Hausmeister.", "interview-hausmeister.mp3", [["aufnahme.mp3", "Aufnahme von wem?"], ["interview-hausmeister", "Da fehlt die Endung. Der Computer braucht sie oft, um das richtige Programm zu finden."]], "Der Name sagt, was es ist und mit wem. Die Endung bleibt dran."],
    ["Eine Packliste für die Klassenfahrt nach Lindau.", "klassenfahrt-lindau-packliste.odt", [["packliste-die-ich-noch-fertig-schreiben-und-ausdrucken-muss.odt", "Zu lang. In der Liste siehst du nur den Anfang. Und wofür ist sie?"], ["liste.odt", "Liste wovon?"]], "Kurz und klar. Zwei bis vier Wörter reichen meistens."],
    ["Die Rechnung für die neue Gitarre, gekauft am 12. Juni 2027.", "2027-06-12-rechnung-gitarre.pdf", [["rechnung.pdf", "Bald hast du mehrere Rechnungen. Wofür ist sie?"], ["gitarre.pdf", "Ist das ein Bild, eine Anleitung oder eine Rechnung?"]], "Geht die Gitarre kaputt, findest du die Rechnung sofort."]];

  /* ---------- Ordner: 14 lose Dateien. ordner: [{ name, in: Index des Ordners darüber oder null, dateien: [Nummern] }], lose: [Nummern] ---------- */
  const LOSE = ["mathe-prozent-uebung.pdf", "mathe-formeln.odt", "englisch-vokabeln.ods", "englisch-dialog.odt", "bienen-referat.odt", "bienen-bild.jpg", "bienen-quellen.txt", "2027-05-04-burg-01.jpg", "2027-05-04-burg-02.jpg", "burg-packliste.odt", "lebenslauf.odt", "bewerbung-praktikum-zoo.odt", "geburtstag-einladung.odt", "geburtstag-gaeste.ods"];
  const NICHTSSAGEND = /^(neuer ordner|unbenannter ordner|ordner|dateien|zeug|sachen|alles|neu|wichtig|test|\W*|(ordner|neuer ordner) ?\d*|\d{1,2}|.)$/i, REST = /^(sonstige\w*|divers\w*|verschiedene\w*|rest|anderes)$/i;
  const tiefe = (o, i) => { let n = 1; while (o[i].in != null) { i = o[i].in; n++; } return n; };
  function ordnerpruefung(o, lose) {
    const f = [];
    if (lose.length) f.push(lose.length === 1 ? "Eine Datei liegt noch lose herum." : `${lose.length} Dateien liegen noch lose herum.`);
    if (o.length < 3) f.push("Mit weniger als drei Ordnern musst du immer noch lange suchen.");
    o.forEach((x, i) => {
      const n = x.name.trim(), unter = o.some((y) => y.in === i);
      if (NICHTSSAGEND.test(n)) f.push(`„${n}“ sagt nicht, was drin ist. Nimm einen klaren Namen.`);
      if (REST.test(n) && x.dateien.length > 2) f.push(`In „${n}“ liegen ${x.dateien.length} Dateien. So ein Ordner wird schnell zum Haufen. Höchstens zwei.`);
      if (!x.dateien.length && !unter) f.push(`„${n}“ ist leer.`);
      if (x.dateien.length > 7) f.push(`In „${n}“ liegen ${x.dateien.length} Dateien. Teil den Ordner auf.`);
      if (tiefe(o, i) > 3) f.push(`„${n}“ liegt sehr tief. Mehr als drei Ebenen machen viele Klicks.`);
      if (o.some((y, j) => j < i && y.in === x.in && y.name.trim().toLowerCase() === n.toLowerCase())) f.push(`„${n}“ gibt es an dieser Stelle zweimal.`);
    });
    return f;
  }

  /* ---------- Suche: nachgebaute Dateiliste. tag = Änderungsdatum JJJJ-MM-TT, kb = Größe ---------- */
  const ARCHIV = [["plakat-flohmarkt-v1.odt", "Flohmarkt", "2027-04-12", 310, "flohmarkt schulhof samstag trödel"], ["plakat-flohmarkt-v2.odt", "Flohmarkt", "2027-04-20", 325, "flohmarkt schulhof samstag trödel uhrzeit"], ["standliste.ods", "Flohmarkt", "2027-04-22", 28, "tisch nummer name flohmarkt"], ["bienen-referat.odt", "Biologie", "2027-03-02", 84, "bienen honigwaben königin nektar"], ["bienen-quellen.txt", "Biologie", "2027-03-01", 2, "bücherei lexikon adresse"], ["wald-steckbrief.odt", "Biologie", "2027-02-11", 61, "buche eiche fuchs"],
    ["backen.odt", "Privat", "2027-01-16", 22, "waffeln mehl eier milch zucker"], ["geburtstag-gaeste.ods", "Privat", "2027-06-08", 19, "name zusage essen allergie"], ["geburtstag-einladung.odt", "Privat", "2027-06-05", 140, "einladung feier garten"], ["lebenslauf-mira.odt", "Bewerbung", "2027-05-25", 38, "schule praktikum hobbys"], ["lebenslauf-mira.pdf", "Bewerbung", "2027-05-25", 52, "schule praktikum hobbys"], ["anschreiben-zoo.odt", "Bewerbung", "2027-05-26", 31, "praktikum tierpflege zoo"],
    ["2027-05-04-burg-01.jpg", "Ausflug", "2027-05-04", 3900, ""], ["2027-05-04-burg-02.jpg", "Ausflug", "2027-05-04", 4200, ""], ["2027-05-04-burg-03.jpg", "Ausflug", "2027-05-04", 6100, ""], ["burg-packliste.odt", "Ausflug", "2027-04-29", 17, "regenjacke trinken fahrkarte"], ["2027-02-18-protokoll-smv.odt", "SMV", "2027-02-18", 26, "pausenverkauf schulhof"], ["2027-03-18-protokoll-smv.odt", "SMV", "2027-03-18", 27, "trinkbrunnen sommerfest"], ["2027-04-15-protokoll-smv.odt", "SMV", "2027-04-15", 25, "flohmarkt helfer"], ["mathe-formeln.odt", "Mathe", "2027-06-14", 44, "fläche umfang prozent"]].map(([name, ordner, tag, kb, inhalt]) => ({ name, ordner, tag, kb, inhalt }));
  const SUCHEN = [["Gesucht: die Liste mit den Gästen vom Geburtstag.", "geburtstag-gaeste.ods", "Ein Stück vom Namen reicht, zum Beispiel „gast“ oder „geburt“. Achtung: Gäste ist hier mit ae geschrieben."], ["Gesucht: das Plakat vom Flohmarkt, und zwar die neueste Fassung.", "plakat-flohmarkt-v2.odt", "Such nach „plakat“ und schau auf das Änderungsdatum oder auf die Nummer der Fassung."], ["In irgendeinem Text hast du etwas über Honigwaben geschrieben. Wo war das?", "bienen-referat.odt", "Das Wort steht nicht im Namen. Schalte die Suche im Inhalt ein."], ["Mira hat ein Rezept für Waffeln gespeichert. Den Namen der Datei weiß sie nicht mehr.", "backen.odt", "Das Wort steht nicht im Namen. Schalte die Suche im Inhalt ein."],
    ["Die Firma will den Lebenslauf als PDF.", "lebenslauf-mira.pdf", "Auch die Endung gehört zum Namen. Such nach „lebenslauf“ und schau auf die Endung."], ["Du weißt den Namen nicht mehr. Du weißt nur: Es war die letzte Datei, an der du gearbeitet hast.", "mathe-formeln.odt", "Lass das Suchfeld leer und sortiere nach dem Datum."], ["Gesucht: das Protokoll der SMV vom März.", "2027-03-18-protokoll-smv.odt", "Das Datum steht vorn im Namen: Jahr, Monat, Tag. März ist 03."], ["Du willst Platz schaffen. Welche Datei ist die größte?", "2027-05-04-burg-03.jpg", "Lass das Suchfeld leer und sortiere nach der Größe. 1.000 KB sind 1 MB."]];
  function suche(wort, inhalt, nach) { const w = wort.trim().toLowerCase(), l = ARCHIV.filter((d) => !w || d.name.toLowerCase().includes(w) || (inhalt && d.inhalt.includes(w))); return l.sort((a, b) => nach === "tag" ? b.tag.localeCompare(a.tag) || a.name.localeCompare(b.name) : nach === "kb" ? b.kb - a.kb : a.name.localeCompare(b.name)); }

  /* ---------- Rückwärts rechnen: Kalenderblatt ohne Jahr. start = Wochentag vom 1. (0 = Montag) ---------- */
  const WERK = [["die Plakate hängen", "Du gibst sie im Copyshop ab. Dort dauert das Drucken", "abgeben"], ["die T-Shirts da sein", "Du bestellst sie. Bis sie ankommen, dauert es", "bestellen"], ["die Kuchenliste voll sein", "Du hängst sie auf. Bis sich alle eingetragen haben, dauert es", "aufhängen"], ["das Geschenk da sein", "Du bestellst es. Bis es ankommt, dauert es", "bestellen"]];
  const ZWEI = [["die Einladung bei allen sein", "das Schreiben", "das Verteilen"], ["das Plakat hängen", "das Gestalten", "das Drucken"], ["der Film fertig sein", "das Drehen", "das Schneiden"], ["die Mappe beim Betrieb liegen", "das Schreiben", "die Post"]];
  const wt = (f, d) => (f.start + d - 1) % 7, frei = (f, d) => wt(f, d) > 4;
  /* Tag, an dem man fertig ist, wenn man an Tag d beginnt */
  function fertig(f, d) { if (!f.werk) return d + f.tage.reduce((a, b) => a + b, 0); let n = f.tage[0]; while (n > 0) { d++; if (!frei(f, d)) n--; } return d; }
  function rueckfall(art) {
    const a = art == null ? zahl(0, 2) : art;
    for (;;) {
      const start = zahl(0, 6), ziel = zahl(15, 30), f = { start, ziel, werk: a === 2, tage: a === 1 ? [zahl(2, 5), zahl(2, 6)] : [a === 2 ? zahl(3, 7) : zahl(3, 9)], text: a === 1 ? wahl(ZWEI) : a === 2 ? WERK[zahl(0, 1)] : wahl(WERK), art: a };
      if (a === 2 && frei(f, ziel)) continue;
      let s = ziel; while (s > 0 && (fertig(f, s) > ziel || (f.werk && frei(f, s)))) s--;
      if (s < 2 || fertig(f, s) !== ziel) continue;
      if (a === 2 && ziel - s === f.tage[0]) continue;                 // ein Wochenende soll dazwischenliegen
      f.soll = s; return f;
    }
  }
  const tage = (n) => n === 1 ? "einen Tag" : `${n} Tage`;
  function rueckhinweis(f, d) { if (d === f.soll) return ""; if (d >= f.ziel) return "Das ist zu spät. Du brauchst vorher noch Zeit."; if (f.werk && frei(f, d)) return "Am Wochenende ist der Laden zu."; const e = fertig(f, d); return e > f.ziel ? `Fängst du am ${d}. an, ist es erst ${e <= 30 ? `am ${e}.` : "im nächsten Monat"} fertig. Zu spät.` : `Das klappt auch: Dann ist es schon am ${e}. fertig. Gesucht ist der letzte mögliche Tag.`; }
  function rueckfrage(f) { const z = `Am ${f.ziel}. soll${/^die (Plakate|T-Shirts)/.test(f.text[0]) ? "en" : ""} ${f.text[0]}.`; return f.art === 1 ? `${z} Vorher dauert ${f.text[1]} ${tage(f.tage[0])} und danach ${f.text[2]} ${tage(f.tage[1])}.` : `${z} ${f.text[1]} ${tage(f.tage[0])}.${f.werk ? " Der Laden arbeitet nur von Montag bis Freitag. Samstag und Sonntag zählen nicht, und abgeben oder bestellen kannst du dort auch nur von Montag bis Freitag." : " Alle Tage zählen, auch das Wochenende."}`; }
  const rueckziel = (f) => f.art === 1 ? "Wann musst du spätestens anfangen?" : `Wann musst du spätestens ${f.text[2]}?`;
  function ruecktext(f) { return f.art === 1 ? `${f.tage[0]} + ${f.tage[1]} = ${f.tage[0] + f.tage[1]} Tage. ${f.ziel} − ${f.tage[0] + f.tage[1]} = ${f.soll}.` : f.werk ? `Vom ${f.ziel}. zählst du ${f.tage[0]} Arbeitstage zurück und überspringst das Wochenende. Das ist der ${f.soll}.` : `${f.ziel} − ${f.tage[0]} = ${f.soll}.`; }

  /* ---------- Termin finden: Zeiten in Minuten seit Mitternacht ---------- */
  const uhr = (m) => `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}`;
  const ANLASS = [["Termin beim Zahnarzt", 30], ["Nachhilfe", 60], ["Probe mit der Band", 90], ["Treffen für das Referat", 60], ["Friseur", 30]], BELEGT = ["Training", "Schule", "Gitarre", "Babysitten", "Hausaufgabengruppe", "Einkaufen mit Oma"];
  const stoert = (bl, a, b) => bl.find((x) => x.von < b && x.bis > a);
  function terminfall() {
    for (;;) {
      const [was, dauer] = wahl(ANLASS), weg = wahl([15, 30]), woche = TAG.slice(0, 5).map(() => { const schule = { was: "Schule", von: 480, bis: wahl([780, 780, 930]) }, s = Math.max(schule.bis + 30, zahl(28, 34) * 30), rest = Math.random() < .8 ? [{ was: wahl(BELEGT.filter((x) => x !== "Schule")), von: s, bis: s + wahl([60, 90, 120]) }] : []; return [schule, ...rest]; });
      const v = mix([0, 1, 2, 3, 4]).slice(0, 4).sort().map((t) => ({ t, um: zahl(27, 35) * 30 })), passt = v.filter((x) => !stoert(woche[x.t], x.um - weg, x.um + dauer + weg));
      const knapp = v.some((x) => stoert(woche[x.t], x.um - weg, x.um + dauer + weg) && !stoert(woche[x.t], x.um, x.um + dauer));
      if (passt.length === 1 && knapp) return { was, dauer, weg, woche, v, soll: v.indexOf(passt[0]) };
    }
  }
  function terminhinweis(f, i) { if (i === f.soll) return ""; const x = f.v[i], b = f.woche[x.t], mitten = stoert(b, x.um, x.um + f.dauer); if (mitten) return `Da ist noch etwas anderes: ${mitten.was} von ${uhr(mitten.von)} bis ${uhr(mitten.bis)} Uhr.`; const w = stoert(b, x.um - f.weg, x.um + f.dauer + f.weg); return `Der Termin selbst passt, der Weg nicht. ${w.was} ist von ${uhr(w.von)} bis ${uhr(w.bis)} Uhr. Denk an ${f.weg} Minuten hin und ${f.weg} Minuten zurück.`; }

  /* ---------- Spieleabend: Monat beginnt am Montag, Abend am Freitag, 26. ---------- */
  const ABEND = 26, SCHRITTE = [["raum", "Raum anfragen"], ["helfer", "Zwei Helfer fragen"], ["plakat", "Plakat gestalten"], ["druck", "Plakat im Copyshop abgeben"], ["haengen", "Plakate abholen und aufhängen"], ["zaehlen", "Anmeldungen zählen"], ["kaufen", "Getränke und Knabberzeug einkaufen"]];
  const pl = { start: 0 }, plus = (d, n) => { while (n > 0) { d++; if (!frei(pl, d)) n--; } return d; };
  const NACHMITTAGE = []; for (let d = 1; d < ABEND; d++) if (!frei(pl, d)) NACHMITTAGE.push(d);
  /* p: { raum: 1, … } → Liste [Punkt, erfüllt] */
  function planpruefung(p) {
    const da = (...k) => k.every((x) => p[x] != null), alle = SCHRITTE.map(([k]) => p[k]).filter((x) => x != null);
    return [["Jeder Schritt hat einen Tag.", da(...SCHRITTE.map((s) => s[0]))], ["Das Plakat entsteht erst, wenn der Raum feststeht. Die Antwort dauert zwei Schultage.", da("raum", "plakat") && p.plakat >= plus(p.raum, 2)], ["Erst gestalten, dann drucken.", da("plakat", "druck") && p.druck >= p.plakat], ["Der Copyshop hat drei Arbeitstage Zeit.", da("druck", "haengen") && p.haengen >= plus(p.druck, 3)], ["Die Plakate hängen mindestens eine Woche vor dem Abend.", da("haengen") && p.haengen <= ABEND - 7], ["Die Helfer wissen mindestens eine Woche vorher Bescheid.", da("helfer") && p.helfer <= ABEND - 7],
      ["Gezählt wird erst, wenn sich niemand mehr anmelden kann.", da("zaehlen") && p.zaehlen > 22], ["Eingekauft wird nach dem Zählen.", da("zaehlen", "kaufen") && p.kaufen >= p.zaehlen], ["Donnerstags und am 9. steht nichts im Plan.", alle.length > 0 && !alle.some((d) => wt(pl, d) === 3 || d === 9)], ["An keinem Tag stehen mehr als zwei Schritte.", alle.length > 0 && alle.every((d) => alle.filter((x) => x === d).length <= 2)]];
  }
  const puffer = (p) => { let n = 0, d = p.haengen; while (plus(d, 1) <= ABEND - 7) { d = plus(d, 1); n++; } return n; };

  root.Ordnung = { TAG, NAMEN, LOSE, ordnerpruefung, ARCHIV, SUCHEN, suche, rueckfall, rueckhinweis, rueckfrage, fertig, wt, terminfall, terminhinweis, stoert, uhr, SCHRITTE, NACHMITTAGE, planpruefung, puffer, plus };
  if (typeof document === "undefined") return;

  /* ================================================= Oberfläche */
  const { h, knopf, melde, rueck, reihe, auswahl, folge } = root.Rechner.hilf, esc = (t) => String(t).replace(/[&<>"]/g, (c) => `&#${c.charCodeAt(0)};`);
  const kalender = (f, art) => `<div class="or-monat" role="group" aria-label="Kalenderblatt">${TAG.map((t) => `<b><abbr title="${t}">${t.slice(0, 2)}</abbr></b>`).join("")}${"<i></i>".repeat(f.start)}${Array.from({ length: f.ende || 30 }, (_, i) => art(i + 1)).join("")}</div>`;

  root.Ordnung.name = (el, o = {}) => { const zieh = folge(NAMEN), fest = [0, 1, 2, 3]; reihe(el, o.fest ? 4 : 0, (p, ok, nr) => { const f = o.fest ? NAMEN[fest[nr]] : zieh(); auswahl(p, `<p class="re-gross">${f[0]}</p><p>Welcher Name hilft dir später am meisten?</p>`, mix([[f[1], ""], ...f[2]]).map(([n, t]) => [`<code>${n}</code>`, t]), (t) => t, () => f[3], ok); }, o.onDone); };

  root.Ordnung.ordner = (el, o = {}) => {
    let ordner, lose, hier, an;                                       // hier: offener Ordner (null = Schreibtisch), an: markierte Dateien
    el.innerHTML = ""; el.classList.add("re-block", "schrittweise"); el.classList.remove("fertig");
    const wrap = el.appendChild(h("div", "or-zwei")), baum = wrap.appendChild(h("div", "or-baum")), rechts = wrap.appendChild(h("div", "or-liste")), leiste = el.appendChild(h("div", "or-tun")), fuss = el.appendChild(h("div", "btn-row")), fb = rueck(el);
    const inhalt = () => hier == null ? lose : ordner[hier].dateien, stumm = () => { fb.className = "re-fb"; fb.textContent = ""; };
    const zweig = (i, t) => { const b = baum.appendChild(h("button", "or-knoten" + (i === hier ? " an" : ""), `${i == null ? "🖥" : "📁"} ${i == null ? "Schreibtisch" : esc(ordner[i].name)} <small>${(i == null ? lose : ordner[i].dateien).length}</small>`)); b.type = "button"; b.style.marginInlineStart = `${t * 18}px`; b.setAttribute("aria-pressed", i === hier); b.addEventListener("click", () => { hier = i; an = new Set(); male(); }); ordner.forEach((x, j) => { if (x.in === i) zweig(j, t + 1); }); };
    function male() {
      baum.innerHTML = "<p class=\"or-kopf\">Ordner</p>"; zweig(null, 0); rechts.innerHTML = `<p class="or-kopf">In „${hier == null ? "Schreibtisch" : esc(ordner[hier].name)}“</p>`;
      if (!inhalt().length) rechts.appendChild(h("p", "", "Hier liegt keine Datei."));
      inhalt().forEach((d) => { const b = rechts.appendChild(h("button", "or-datei" + (an.has(d) ? " an" : ""), `📄 ${LOSE[d]}`)); b.type = "button"; b.setAttribute("aria-pressed", an.has(d)); b.addEventListener("click", () => { an.has(d) ? an.delete(d) : an.add(d); male(); }); });
      leiste.innerHTML = "";
      const neu = leiste.appendChild(h("form", "", `<label>Neuer Ordner in „${hier == null ? "Schreibtisch" : esc(ordner[hier].name)}“<input type="text" maxlength="30" autocomplete="off"></label>`)), anl = neu.appendChild(knopf("Anlegen", "btn secondary")); anl.type = "submit";
      neu.addEventListener("submit", (e) => { e.preventDefault(); const n = neu.querySelector("input").value.trim(); if (!n) return; if (n.includes("/")) return melde(fb, "Der Schrägstrich / ist in Namen nicht erlaubt."); ordner.push({ name: n, in: hier, dateien: [] }); stumm(); male(); leiste.querySelector("input").focus({ preventScroll: true }); });
      const zu = leiste.appendChild(h("div", "or-ziele", `<p>${an.size ? `${an.size === 1 ? "Eine Datei" : an.size + " Dateien"} markiert. Wohin damit?` : "Tipp Dateien an, um sie zu markieren."}</p>`));
      if (an.size) [null, ...ordner.keys()].filter((i) => i !== hier).forEach((i) => { const b = zu.appendChild(knopf(i == null ? "🖥 Schreibtisch" : `📁 ${esc(ordner[i].name)}`, "re-wert")); b.addEventListener("click", () => { const von = inhalt(), ziel = i == null ? lose : ordner[i].dateien; [...an].forEach((d) => { von.splice(von.indexOf(d), 1); ziel.push(d); }); an = new Set(); stumm(); male(); }); });
      if (hier != null) { const r = leiste.appendChild(h("div", "btn-row")), um = r.appendChild(knopf("Ordner umbenennen", "btn secondary")), weg = r.appendChild(knopf("Ordner löschen", "btn secondary"));
        um.addEventListener("click", () => { const n = neu.querySelector("input").value.trim(); if (!n || n.includes("/")) return melde(fb, "Schreib den neuen Namen oben in das Feld und klick dann auf „Ordner umbenennen“."); ordner[hier].name = n; stumm(); male(); });
        weg.addEventListener("click", () => { if (ordner[hier].dateien.length || ordner.some((x) => x.in === hier)) return melde(fb, "Der Ordner ist nicht leer. Verschieb zuerst, was darin liegt."); const k = hier; ordner.splice(k, 1); ordner.forEach((x) => { if (x.in != null && x.in > k) x.in--; }); hier = null; stumm(); male(); }); }
    }
    const neuStart = () => { ordner = []; lose = [...LOSE.keys()]; hier = null; an = new Set(); stumm(); male(); };
    fuss.appendChild(knopf("Prüfen")).addEventListener("click", () => { const f = ordnerpruefung(ordner, lose); if (f.length) return melde(fb, f.slice(0, 3).join("<br>")); melde(fb, "✔ Aufgeräumt. Jede Datei hat einen Platz, und die Namen sagen, was drin ist.", true); el.classList.add("fertig"); if (o.onDone) o.onDone(); });
    fuss.appendChild(knopf("Von vorn", "btn secondary")).addEventListener("click", neuStart); neuStart();
  };

  root.Ordnung.suche = (el, o = {}) => { const zieh = folge(SUCHEN), fest = [0, 1, 2, 5]; reihe(el, o.fest ? 4 : 0, (p, ok, nr) => {
    const a = o.fest ? SUCHEN[fest[nr]] : zieh(); let v = 0, nach = "name", aus = false; p.appendChild(h("p", "re-gross", a[0]));
    const k = p.appendChild(h("div", "or-suche", '<label>Suchen nach<input type="text" autocomplete="off" spellcheck="false" autocapitalize="off"></label><label class="or-haken"><input type="checkbox"> auch im Inhalt der Dateien suchen</label>')), wort = k.querySelector("input"), inh = k.querySelector("[type=checkbox]"), sort = p.appendChild(h("div", "re-werte", "<span>Sortieren nach</span>")), zahlen = p.appendChild(h("p", "re-stand")), liste = p.appendChild(h("div", "or-treffer")), fb = rueck(p);
    zahlen.setAttribute("aria-live", "polite");
    const male = () => { const t = suche(wort.value, inh.checked, nach); zahlen.textContent = t.length === 1 ? "1 Datei" : `${t.length} Dateien`; liste.innerHTML = t.length ? "" : "<p>Nichts gefunden. Probier ein kürzeres Stück vom Wort.</p>"; t.forEach((d) => { const b = liste.appendChild(h("button", "or-fund", `<b>${d.name}</b><span>${d.ordner}</span><span>${d.tag.split("-").reverse().join(".")}</span><span>${d.kb >= 1000 ? String(d.kb / 1000).replace(".", ",") + " MB" : d.kb + " KB"}</span>`)); b.type = "button"; b.disabled = aus; b.addEventListener("click", () => { v++; if (d.name !== a[1]) return melde(fb, "Das ist sie nicht. " + a[2]); aus = true; male(); [...liste.children].find((x) => x.firstChild.textContent === a[1])?.classList.add("gut"); melde(fb, `✔ Gefunden: <code>${a[1]}</code> im Ordner „${d.ordner}“.`, true); ok(v); }); }); };
    [["name", "Name"], ["tag", "Datum"], ["kb", "Größe"]].forEach(([w, t]) => { const b = sort.appendChild(knopf(t, "re-wert" + (w === nach ? " an" : ""))); b.setAttribute("aria-pressed", w === nach); b.addEventListener("click", () => { nach = w; sort.querySelectorAll("button").forEach((x) => { x.classList.toggle("an", x === b); x.setAttribute("aria-pressed", x === b); }); male(); }); });
    wort.addEventListener("input", male); inh.addEventListener("change", male); male();
  }, o.onDone); };

  root.Ordnung.rueck = (el, o = {}) => reihe(el, o.fest ? 3 : 0, (p, ok, nr) => {
    const f = rueckfall(o.fest ? nr : null); let v = 0; p.appendChild(h("p", "re-gross", rueckfrage(f))); p.appendChild(h("p", "", `${rueckziel(f)} Tipp den Tag an.`));
    const k = p.appendChild(h("div", "", kalender(f, (d) => `<button type="button" data-d="${d}" class="${d === f.ziel ? "ziel" : f.werk && frei(f, d) ? "frei" : ""}">${d}${d === f.ziel ? "<small>Ziel</small>" : ""}</button>`))), fb = rueck(p);
    k.querySelectorAll("button").forEach((b) => b.addEventListener("click", () => { v++; const t = rueckhinweis(f, +b.dataset.d); if (t) { b.classList.add("falsch"); return melde(fb, t); } b.classList.add("gut"); k.querySelectorAll("button").forEach((x) => { x.disabled = true; }); melde(fb, `✔ Genau, spätestens am ${f.soll}. ${ruecktext(f)}`, true); ok(v); }));
  }, o.onDone);

  root.Ordnung.termin = (el, o = {}) => reihe(el, o.fest ? 2 : 0, (p, ok) => { const f = terminfall(); auswahl(p, `<p class="re-gross">${f.was}: ${f.dauer} Minuten. Der Weg dauert hin ${f.weg} Minuten und zurück ${f.weg} Minuten.</p><table class="re-tab or-woche"><tbody>${f.woche.map((b, i) => `<tr><th>${TAG[i]}</th><td>${b.map((x) => `${uhr(x.von)}–${uhr(x.bis)} ${x.was}`).join("<br>")}</td></tr>`).join("")}</tbody></table><p>Welcher Termin passt?</p>`, f.v.map((x, i) => [`${TAG[x.t]}, ${uhr(x.um)} Uhr`, i]), (i) => terminhinweis(f, i), (i) => `Passt. Du bist von ${uhr(f.v[i].um - f.weg)} bis ${uhr(f.v[i].um + f.dauer + f.weg)} Uhr unterwegs, und da ist alles frei.`, ok); }, o.onDone);

  root.Ordnung.plan = (el, o = {}) => {
    const p = {}; el.innerHTML = ""; el.classList.add("re-block"); const blatt = el.appendChild(h("div")), t = el.appendChild(h("div", "or-plan"));
    SCHRITTE.forEach(([k, n]) => { p[k] = null; const l = t.appendChild(h("label", "", `<span>${n}</span>`)), s = l.appendChild(h("select", "", `<option value="">Tag wählen</option>${NACHMITTAGE.map((d) => `<option value="${d}">${TAG[wt(pl, d)].slice(0, 2)}, ${d}.</option>`).join("")}`)); s.addEventListener("change", () => { p[k] = s.value ? +s.value : null; male(); liste.innerHTML = ""; fb.className = "re-fb"; fb.textContent = ""; }); });
    const male = () => { blatt.innerHTML = kalender({ start: 0, ende: 28 }, (d) => { const n = SCHRITTE.filter(([k]) => p[k] === d).length; return `<span class="${d === ABEND ? "ziel" : frei(pl, d) ? "frei" : ""}">${d}${d === ABEND ? "<small>Abend</small>" : n ? `<small>${"●".repeat(Math.min(n, 4))}</small>` : ""}</span>`; }); };
    const b = el.appendChild(h("div", "btn-row")).appendChild(knopf("Plan prüfen")), fb = rueck(el), liste = el.appendChild(h("ul", "re-liste")); male();
    b.addEventListener("click", () => { const r = planpruefung(p), offen = r.filter((x) => !x[1]).length; liste.innerHTML = r.map(([x, ok]) => `<li class="${ok ? "ja" : "nein"}">${ok ? "✔" : "✘"} ${x}</li>`).join(""); if (offen) return melde(fb, offen === 1 ? "Ein Punkt passt noch nicht." : `${offen} Punkte passen noch nicht.`); const n = puffer(p); melde(fb, `✔ Der Plan geht auf. ${n ? `Beim Aufhängen hast du ${n === 1 ? "einen Schultag" : n + " Schultage"} Puffer.` : "Beim Aufhängen hast du aber keinen Puffer. Dauert das Drucken einen Tag länger, wird es zu knapp."}`, true); if (o.onDone) o.onDone(); });
  };
})(typeof window === "undefined" ? globalThis : window);
