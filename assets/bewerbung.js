/* WiK-Kurs · Bewerbung: Detektiv für Lebenslauf und Anschreiben, Übungsformular.

   Bewerbung.detektiv(el, { art: "lebenslauf"|"anschreiben" })   sechs Unterlagen, in fünf steckt ein Fehler
   Bewerbung.formular(el, "lena"|"noah")                         Onlineformular zum Üben, es wird nichts verschickt
   Regeln und Quellen: docs/bereiche/bewerbung.md. Test: tools/bewerbung_test.mjs. Nichts wird gespeichert.
   Aussehen: brief.css (br-…) und bewerbung.css (bw-…).
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function (root) {
  "use strict";
  const wahl = (a) => a[Math.floor(Math.random() * a.length)];
  const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Lebensläufe (Stand Februar 2027, 8. Klasse) ---------- */
  const PERSONEN = [
    { name: "Lena Hartl", adresse: "Amselweg 4, 86998 Lindenbrunn", tel: "0171 3920021", mail: "lena.hartl@wikpost.example", geb: "12.05.2013 in Lindenbrunn", praxis: ["seit 10/2026", "Helferin in der Schülerbücherei: Bücher ausgeben, Listen führen"], schule: [["seit 09/2023", "Mittelschule Lindenbrunn"], ["09/2019 – 07/2023", "Grundschule Lindenbrunn"]], sprachen: "Deutsch (Muttersprache), Englisch (Schulkenntnisse)", pc: "Textverarbeitung, Tabellenkalkulation", hobby: "Volleyball im Verein" },
    { name: "Noah Berger", adresse: "Mühlgasse 11, 86998 Lindenbrunn", tel: "0171 3920034", mail: "noah.berger@wikpost.example", geb: "03.11.2012 in Lindenbrunn", praxis: ["04/2026 – 09/2026", "Zeitungen ausgetragen, jeden Samstag"], schule: [["seit 09/2023", "Mittelschule Lindenbrunn"], ["09/2019 – 07/2023", "Grundschule Lindenbrunn"]], sprachen: "Deutsch (Muttersprache), Englisch (Schulkenntnisse)", pc: "Textverarbeitung, Präsentationen", hobby: "Fußball, Fahrräder reparieren" },
    { name: "Sara Falk", adresse: "Am Anger 7, 86998 Lindenbrunn", tel: "0171 3920047", mail: "sara.falk@wikpost.example", geb: "21.02.2013 in Lindenbrunn", praxis: ["seit 03/2026", "Hilfe im Hofladen der Nachbarn: Regale füllen, an der Kasse helfen"], schule: [["seit 09/2023", "Mittelschule Lindenbrunn"], ["09/2019 – 07/2023", "Grundschule am Anger, Lindenbrunn"]], sprachen: "Deutsch und Polnisch (Muttersprachen), Englisch (Schulkenntnisse)", pc: "Textverarbeitung, Bildbearbeitung", hobby: "Zeichnen, Schulchor" },
    { name: "Emre Demir", adresse: "Ringstraße 30, 86998 Lindenbrunn", tel: "0171 3920052", mail: "emre.demir@wikpost.example", geb: "30.08.2012 in Lindenbrunn", praxis: ["seit 09/2025", "Betreuer der jüngsten Gruppe im Basketballverein"], schule: [["seit 09/2023", "Mittelschule Lindenbrunn"], ["09/2019 – 07/2023", "Grundschule Lindenbrunn"]], sprachen: "Türkisch (Muttersprache), Deutsch (fließend), Englisch (Schulkenntnisse)", pc: "Textverarbeitung, Tabellenkalkulation", hobby: "Basketball" }];
  const eintrag = (z, t) => `<span class="bw-zeit">${z}</span><span>${t}</span>`;
  /* Reihenfolge der Stellen; h = Überschrift davor */
  function lebenslauf(p) {
    return [
      { k: "name", t: eintrag("Name", p.name), h: "Angaben zur Person" }, { k: "adresse", t: eintrag("Anschrift", p.adresse) }, { k: "tel", t: eintrag("Telefon", p.tel) }, { k: "mail", t: eintrag("E-Mail", p.mail) }, { k: "geb", t: eintrag("Geboren", p.geb) },
      { k: "praxis", t: eintrag(...p.praxis), h: "Praktische Erfahrung" }, { k: "schule", t: p.schule.map((x) => eintrag(...x)).join(""), h: "Schulbildung" },
      { k: "sprachen", t: eintrag("Sprachen", p.sprachen), h: "Kenntnisse und Interessen" }, { k: "pc", t: eintrag("Computer", p.pc) }, { k: "hobby", t: eintrag("Hobbys", p.hobby) },
      { k: "datum", t: "Lindenbrunn, 1. Februar 2027" }];
  }
  const setze = (s, k, t) => { s.find((x) => x.k === k).t = t; return k; };
  const dazu = (s, nach, k, t) => { s.splice(s.findIndex((x) => x.k === nach) + 1, 0, { k, t }); return k; };
  const FL = {
    mail: { f: (s, p) => setze(s, "mail", eintrag("E-Mail", wahl(["zocker-king99", "prinzessin2013", "chilltyp4ever"]) + "@wikpost.example")), grund: "Die E-Mail-Adresse passt nicht zu einer Bewerbung.", falsch: ["Eine E-Mail-Adresse gehört nicht in den Lebenslauf.", "Der Name ist falsch geschrieben."] },
    eltern: { f: (s) => dazu(s, "geb", "eltern", eintrag("Eltern", wahl(["Vater Lagerist, Mutter Pflegekraft", "Mutter Verkäuferin, Vater Maler"]))), grund: "Die Berufe der Eltern gehören nicht hinein. Es geht um dich.", falsch: ["Die Eltern müssen mit Namen dastehen.", "Die Zeile steht an der falschen Stelle."] },
    religion: { f: (s) => dazu(s, "geb", "religion", eintrag("Religion", wahl(["evangelisch", "katholisch", "muslimisch"]))), grund: "Die Religion ist privat. Sie gehört normalerweise nicht hinein.", falsch: ["Hier fehlt das Datum.", "Die Zeile gehört zu den Hobbys."] },
    monat: { f: (s, p) => setze(s, "praxis", eintrag(p.praxis[0].startsWith("seit") ? "seit " + p.praxis[0].slice(-4) : "2026", p.praxis[1])), grund: "Der Monat fehlt. So weiß niemand, wie lange das war.", falsch: ["Das ist keine richtige Erfahrung.", "Hier muss der genaue Tag stehen."] },
    dreher: { f: (s, p) => setze(s, "praxis", eintrag("09/2026 – 04/2026", p.praxis[1])), grund: "Das Ende liegt vor dem Anfang. Die Monate sind vertauscht.", falsch: ["Die Zeit ist zu kurz für einen Lebenslauf.", "Hier muss der genaue Tag stehen."] },
    folge: { f: (s, p) => setze(s, "schule", [...p.schule].reverse().map((x) => eintrag(...x)).join("")), grund: "Die neueste Schule gehört nach oben.", falsch: ["Eine Schule fehlt.", "Die Noten fehlen."] },
    sterne: { f: (s) => setze(s, "sprachen", eintrag("Sprachen", "Deutsch ★★★★★, Englisch ★★★")), grund: "Sterne sagen nicht, was jemand kann. Wörter sind klarer.", falsch: ["Sprachen gehören nicht in den Lebenslauf.", "Englisch muss zuerst stehen."] },
    jahr: { f: (s, p) => setze(s, "geb", eintrag("Geboren", p.geb.replace(/20\d\d/, "2027"))), grund: "Das Geburtsjahr stimmt nicht. Da steht das Jahr von heute.", falsch: ["Das Geburtsdatum gehört nicht hinein.", "Der Geburtsort fehlt."] },
    alt: { f: (s) => setze(s, "datum", "Lindenbrunn, 1. Februar 2025"), grund: "Das Datum ist alt. Der Lebenslauf enthält Dinge, die erst später waren.", falsch: ["Der Ort gehört nicht dazu.", "Ein Datum gehört nur ins Anschreiben."] },
  };
  /* ---------- Anschreiben: passt es zur Stelle und zum Lebenslauf? ---------- */
  const STELLEN = [
    { firma: "Sternwiese Veranstaltungen", ort: "Hallenweg 2", frau: "Frau Mayr", nach: "Mayr", fast: "Meier", tage: ["8. bis 12. März 2027", "8. bis 12. April 2027"], andere: "Gärtnerei Seidel", p: 0, warum: "Beim Schulfest habe ich gemerkt, wie viel vorher geplant wird. Darum interessiert mich {firma}.", kann: ["Seit Oktober 2026 helfe ich in der Schülerbücherei und führe dort Listen.", "Seit Oktober 2023 helfe ich in der Schülerbücherei und führe dort Listen."] },
    { firma: "Radhaus Lindenbrunn", ort: "Bahnhofstraße 15", frau: "Herr Schmitt", nach: "Schmitt", fast: "Schmidt", tage: ["3. bis 7. Mai 2027", "3. bis 7. März 2027"], andere: "Bäckerei Wimmer", p: 1, warum: "Ich repariere gern Fahrräder. Darum interessiert mich die Arbeit in Ihrer Werkstatt. {firma} kenne ich vom letzten Radtag.", kann: ["Von April bis September 2026 habe ich jeden Samstag Zeitungen ausgetragen, auch bei Regen.", "Von April bis September 2026 habe ich jeden Samstag in einer Bäckerei verkauft."] },
    { firma: "Hofmarkt Kern", ort: "Am Anger 20", frau: "Frau Thoma", nach: "Thoma", fast: "Thomas", tage: ["3. bis 7. Mai 2027", "13. bis 17. Mai 2027"], andere: "Radhaus Lindenbrunn", p: 2, warum: "Ich habe gern mit Menschen zu tun. Viele aus unserer Straße kennen {firma}.", kann: ["Seit März 2026 helfe ich in einem Hofladen und fülle dort Regale.", "Seit März 2026 helfe ich in einer Gärtnerei und gieße dort Pflanzen."] },
    { firma: "Sporthaus Lechner", ort: "Marktplatz 6", frau: "Herr Wolff", nach: "Wolff", fast: "Wolf", tage: ["8. bis 12. März 2027", "8. bis 12. Mai 2027"], andere: "Hofmarkt Kern", p: 3, warum: "Ich spiele Basketball und kenne mich mit Sportschuhen aus. Darum interessiert mich {firma}.", kann: ["Seit September 2025 betreue ich die jüngste Gruppe in unserem Verein.", "Seit September 2025 bin ich Kassenwart in unserem Verein."] }];
  const anrede = (frau, nach) => `Sehr geehrte${frau.startsWith("Herr") ? "r Herr" : " Frau"} ${nach},`;
  function anschreiben(c) {
    const p = PERSONEN[c.p];
    return [{ k: "absender", t: `${p.name}<br>${p.adresse.replace(", ", "<br>")}<br>${p.tel}` }, { k: "anschrift", t: `${c.firma}<br>${c.frau}<br>${c.ort}<br>86998 Lindenbrunn` }, { k: "datum", t: "1. Februar 2027" }, { k: "betreff", t: `<b>Bewerbung um ein Praktikum vom ${c.tage[0]}</b>` }, { k: "anrede", t: anrede(c.frau, c.nach) },
      { k: "wer", t: "ich gehe in die 8. Klasse der Mittelschule Lindenbrunn und suche einen Platz für mein Praktikum." }, { k: "warum", t: c.warum.replace("{firma}", c.firma) }, { k: "kann", t: c.kann[0] }, { k: "weiter", t: `Gern stelle ich mich persönlich vor. Sie erreichen mich unter ${p.tel}.` }, { k: "gruss", t: "Mit freundlichen Grüßen<br>" + p.name }, { k: "anlage", t: "Anlagen<br>Lebenslauf<br>Zeugnis" }];
  }
  const FA = {
    firma: { f: (s, c) => setze(s, "warum", c.warum.replace("{firma}", c.andere)), grund: "Hier steht der Name einer anderen Firma.", falsch: ["Der Grund ist zu kurz.", "Die Firma darf man im Text nicht nennen."] },
    name: { f: (s, c) => setze(s, "anrede", anrede(c.frau, c.fast)), grund: "Der Name ist falsch geschrieben.", falsch: ["Die Anrede ist zu höflich.", "Hier muss auch der Vorname stehen."] },
    tage: { f: (s, c) => setze(s, "betreff", `<b>Bewerbung um ein Praktikum vom ${c.tage[1]}</b>`), grund: "Die Tage stimmen nicht mit dem Zettel überein.", falsch: ["Im Betreff darf kein Datum stehen.", "Das Wort „Betreff“ fehlt."] },
    kann: { f: (s, c) => setze(s, "kann", c.kann[1]), grund: "Im Lebenslauf steht etwas anderes.", falsch: ["In einem Anschreiben darf kein Beispiel stehen.", "Das gehört nur in den Lebenslauf."] },
    sorte: { f: (s, c) => setze(s, "wer", "ich gehe in die 8. Klasse der Mittelschule Lindenbrunn und suche einen Ausbildungsplatz."), grund: "Gesucht ist ein Praktikum, keine Ausbildung.", falsch: ["Die Schule gehört nicht in das Anschreiben.", "Der Satz muss groß beginnen."] },
    anlage: { f: (s) => setze(s, "anlage", "Anlage<br>Lebenslauf"), grund: "Das Zeugnis fehlt. Die Firma möchte beides.", falsch: ["Anlagen muss man nicht nennen.", "Die Anlage gehört nach oben."] },
    spaet: { f: (s) => setze(s, "datum", "19. Februar 2027"), grund: "Das ist zu spät. Die Firma wartet nur bis zum 12. Februar.", falsch: ["Das Datum muss links stehen.", "Hier fehlt die Uhrzeit."] },
    telefon: { f: (s, c) => setze(s, "weiter", `Gern stelle ich mich persönlich vor. Sie erreichen mich unter ${PERSONEN[c.p].tel.replace(/(\d)(\d)$/, "$2$1")}.`), grund: "Die Telefonnummer ist anders als im Lebenslauf.", falsch: ["Die Telefonnummer gehört nicht in den Text.", "Der Satz klingt unhöflich."] },
  };
  function zettel(c) {
    const p = PERSONEN[c.p];
    return `<p><b>Der Zettel vom Telefonat</b></p><p>${c.firma}, ${c.ort}<br>zuständig: <b>${c.frau}</b><br>Praktikum vom ${c.tage[0]}<br>schicken: Anschreiben, Lebenslauf, Zeugnis<br>bis spätestens 12. Februar</p><p><b>Aus dem Lebenslauf</b></p><p>${p.name}, ${p.tel}<br>${p.schule[0][1]}, 8. Klasse<br>${p.praxis[0]}: ${p.praxis[1]}</p>`;
  }
  /* Eine Aufgabe: { stellen, wo, grund, falsch, quelle }; fehler = Schlüssel aus FL/FA oder "ok" */
  function aufgabe(art, fehler) {
    const lebens = art === "lebenslauf", c = lebens ? null : wahl(STELLEN), p = lebens ? wahl(PERSONEN) : PERSONEN[c.p], s = lebens ? lebenslauf(p) : anschreiben(c), F = (lebens ? FL : FA)[fehler];
    return { art: fehler, stellen: s, wo: F ? F.f(s, lebens ? p : c) : "", grund: F && F.grund, falsch: F && F.falsch, quelle: lebens ? "" : zettel(c) };
  }

  /* ---------- Formular ---------- */
  const DATEIEN = (n) => [{ t: `Bewerbung_${n}.pdf`, g: "2,4 MB", ok: true }, { t: `Bewerbung_${n}.odt`, g: "1,1 MB", warum: "Das ist eine Writer-Datei. Verlangt ist eine PDF-Datei." }, { t: `Bewerbung_${n}_Scans.pdf`, g: "18 MB", warum: "Diese Datei ist zu groß. Erlaubt sind höchstens 5 MB." }, { t: "Zeugnis.pdf", g: "0,8 MB", warum: "Das ist nur das Zeugnis. Es soll alles in einer Datei sein." }];
  const FORMULARE = {
    lena: { firma: "Sternwiese Veranstaltungen", vor: "Lena", nach: "Hartl", geb: "12.05.2013", mail: "lena.hartl@wikpost.example", tel: "0171 3920021", stelle: "Praktikum", tage: "8. bis 12. März 2027", datei: "Lena_Hartl", info: "Beim Schulfest hat Lena die Helferliste geführt. Sie möchte sehen, wie eine Firma so etwas plant." },
    noah: { firma: "Radhaus Lindenbrunn", vor: "Noah", nach: "Berger", geb: "03.11.2012", mail: "noah.berger@wikpost.example", tel: "0171 3920034", stelle: "Praktikum", tage: "3. bis 7. Mai 2027", datei: "Noah_Berger", info: "Noah repariert Fahrräder, auch die von seinen Freunden. Er möchte lernen, wie man Bremsen richtig einstellt." } };
  const STELLENWAHL = ["Ausbildung", "Ferienjob", "Praktikum"];
  const eng = (s) => String(s || "").trim().replace(/\s+/g, " ");
  const tage = (s) => (String(s).match(/\d+/g) || []).map(Number);
  function pruefeFormular(f, x) {
    const r = {}, leer = "Das ist ein Pflichtfeld. Hier muss etwas stehen.";
    const gleich = (k, soll, t) => { if (!eng(x[k])) r[k] = leer; else if (eng(x[k]).toLowerCase() !== soll.toLowerCase()) r[k] = t; };
    gleich("vor", f.vor, "Vergleich mit den Angaben: Hier gehört nur der Vorname hin."); gleich("nach", f.nach, "Vergleich mit den Angaben: Hier gehört nur der Nachname hin.");
    gleich("mail", f.mail, "Lies die Adresse Zeichen für Zeichen nach. Sonst kommt keine Antwort an.");
    const g = tage(x.geb), gs = tage(f.geb); if (!eng(x.geb)) r.geb = leer; else if (g.length !== 3 || g[0] !== gs[0] || g[1] !== gs[1] || (g[2] !== gs[2] && g[2] !== gs[2] % 100)) r.geb = "Schreib Tag, Monat und Jahr mit Punkten und vergleich mit den Angaben.";
    if (eng(x.tel) && x.tel.replace(/^\s*(\+|00)\s*49[\s(0)]*/, "0").replace(/\D/g, "") !== f.tel.replace(/\D/g, "")) r.tel = "Die Nummer ist anders als in den Angaben.";
    if (!x.stelle) r.stelle = leer; else if (x.stelle !== f.stelle) r.stelle = "Lies noch einmal nach, worum es hier geht.";
    const z = tage(x.zeit), zs = tage(f.tage), monat = f.tage.match(/\p{L}{3,}/gu).pop().toLowerCase(), mz = monat === "mai" ? 5 : 3;
    if (!eng(x.zeit)) r.zeit = leer; else if (!z.includes(zs[0]) || !z.includes(zs[1]) || !(eng(x.zeit).toLowerCase().includes(monat) || z.slice(1).includes(mz))) r.zeit = "Nenn den ersten und den letzten Tag, mit Monat.";
    const w = eng(x.warum); if (!w) r.warum = leer; else if (w.length < 40) r.warum = "Das ist noch sehr kurz. Nenn einen Grund, der zu dieser Firma passt."; else if (w.length > 300) r.warum = "Hier passen nur 300 Zeichen hinein. Was kannst du streichen?";
    const d = DATEIEN(f.datei).find((q) => q.t === x.datei); if (!d) r.datei = "Wähl eine Datei aus."; else if (!d.ok) r.datei = d.warum;
    if (!x.ds) r.ds = "Ohne dieses Häkchen kannst du nicht weiter. Lies vorher, was mit den Daten passiert.";
    return r;
  }

  const API = { PERSONEN, STELLEN, FL, FA, FORMULARE, DATEIEN, lebenslauf, anschreiben, aufgabe, pruefeFormular };
  if (typeof document === "undefined") { root.Bewerbung = API; return; }

  /* ---------- Oberfläche ---------- */
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const knopf = (t, cls = "btn") => { const b = h("button", cls, t); b.type = "button"; return b; };
  const sicher = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const meldung = (el) => { const fb = el.appendChild(h("p", "br-fb")); fb.setAttribute("aria-live", "polite"); return (t, art) => { fb.className = "br-fb " + art; fb.innerHTML = t; }; };

  function detektiv(el, o) {
    const N = 6, L = o.art === "lebenslauf", was = L ? "Lebenslauf" : "Anschreiben"; let nr = 0, gut = 0, arten = []; el.classList.add("br-block");
    const neu = () => {
      if (!nr) { arten = mix([...mix(Object.keys(L ? FL : FA)).slice(0, N - 1), "ok"]); gut = 0; }
      const a = aufgabe(o.art, arten[nr]); nr++; let erst = true; el.innerHTML = "";
      el.appendChild(h("p", "br-stand", `${was} ${nr} von ${N}`));
      el.appendChild(h("p", "bs-aufgabe", (L ? "Heute ist der 1. Februar 2027. Stimmt dieser Lebenslauf?" : "Passt das Anschreiben zum Zettel und zum Lebenslauf?") + " Tipp die Stelle mit dem Fehler an. Ist nichts falsch, drück „Alles richtig“."));
      const sp = L ? el : el.appendChild(h("div", "br-spalten")); if (!L) sp.appendChild(h("div", "br-quelle", a.quelle));
      const blatt = sp.appendChild(h("div", "br-blatt bw-blatt" + (L ? " bw-lauf" : ""))), leiste = el.appendChild(h("div", "btn-row")), ok = leiste.appendChild(knopf("Alles richtig", "btn secondary")), melde = meldung(el);
      if (L) blatt.appendChild(h("p", "bw-titel", "Lebenslauf"));
      const sperren = () => { blatt.querySelectorAll("button").forEach((x) => { x.disabled = true; }); ok.hidden = true; };
      const fertig = () => { sperren(); if (erst) gut++; const w = el.appendChild(h("div", "btn-row")).appendChild(knopf(nr < N ? "Weiter →" : "Zum Ergebnis")); w.addEventListener("click", () => (nr < N ? neu() : ergebnis())); w.focus({ preventScroll: true }); };
      a.stellen.forEach((s) => {
        if (s.h) blatt.appendChild(h("p", "bw-h", s.h));
        const t = blatt.appendChild(knopf(s.t, `br-stelle bw-s bw-${s.k}`));
        t.addEventListener("click", () => {
          if (s.k !== a.wo) { erst = false; t.disabled = true; t.classList.add("gut"); melde("Hier ist alles in Ordnung. Such weiter.", "no"); return; }
          sperren(); t.classList.add("offen"); melde("✔ Gefunden! Was stimmt hier nicht?", "ok"); const c = el.appendChild(h("div", "choices"));
          mix([a.grund, ...a.falsch]).forEach((g) => { const x = c.appendChild(knopf(g, "choice")); x.addEventListener("click", () => { if (g !== a.grund) { erst = false; x.disabled = true; melde("Das ist hier nicht das Problem.", "no"); return; } c.remove(); melde("✔ " + a.grund, "ok"); fertig(); }); });
        });
      });
      if (L) blatt.appendChild(h("p", "br-hand", a.stellen[0].t.replace(/<span class="bw-zeit">.*?<\/span>/, "")));
      ok.addEventListener("click", () => { if (a.art === "ok") { melde("✔ Genau. Hier stimmt alles.", "ok"); fertig(); } else { erst = false; ok.disabled = true; melde("Ein Fehler ist noch drin. Lies Zeile für Zeile.", "no"); } });
    };
    const ergebnis = () => { el.innerHTML = ""; el.appendChild(h("p", "br-gesamt " + (gut >= 5 ? "gut" : gut >= 3 ? "spaeter" : "nicht"), `<b>${gut} von ${N}</b> sofort erkannt`)); const b = el.appendChild(h("div", "btn-row")).appendChild(knopf("Nochmal, neu gemischt")); nr = 0; b.addEventListener("click", neu); };
    neu();
  }

  let lfd = 0;
  function formular(el, wer) {
    const f = FORMULARE[wer], id = "bwf" + (++lfd); el.innerHTML = ""; el.classList.add("br-block", "schrittweise"); el.classList.remove("fertig");
    el.appendChild(h("p", "bs-aufgabe", `Füll das Formular für ${f.vor} aus. Felder mit * sind Pflicht. Alle anderen dürfen leer bleiben.`));
    const sp = el.appendChild(h("div", "br-spalten"));
    sp.appendChild(h("div", "br-quelle", `<p><b>${f.vor}s Angaben</b></p><p>${f.vor} ${f.nach}<br>geboren am ${f.geb}<br>${f.mail}<br>${f.tel}</p><p>${f.stelle} vom ${f.tage}</p><p>${f.info}</p>`));
    const form = sp.appendChild(h("form", "bw-formular", `<p class="bw-kopf"><b>${f.firma}</b><br>Online bewerben</p>`)); form.noValidate = true; const felder = {};
    const rahmen = (k, name, e, pflicht) => { const d = form.appendChild(h("div", "br-feld")), l = d.appendChild(h("label", "bw-label", name + (pflicht ? " *" : ""))); e.id = `${id}-${k}`; l.htmlFor = e.id; d.appendChild(e); const hin = d.appendChild(h("span", "br-hin")); felder[k] = { d, hin, wert: () => e.value }; e.addEventListener("input", () => { hin.textContent = ""; d.classList.remove("offen"); }); return d; };
    const text = (k, name, pflicht) => { const e = h("input"); e.type = "text"; e.autocomplete = "off"; e.maxLength = 120; rahmen(k, name, e, pflicht); };
    text("vor", "Vorname", true); text("nach", "Nachname", true); text("geb", "Geburtsdatum", true); text("mail", "E-Mail-Adresse", true); text("tel", "Telefon", false); text("staat", "Staatsangehörigkeit", false);
    const s = h("select", "", '<option value="">Bitte wählen</option>' + STELLENWAHL.map((x) => `<option>${x}</option>`).join("")); rahmen("stelle", "Ich bewerbe mich um", s, true); text("zeit", "Zeitraum", true);
    const ta = h("textarea"); ta.rows = 4; ta.maxLength = 600; const td = rahmen("warum", "Warum möchtest du zu uns? (höchstens 300 Zeichen)", ta, true), zl = h("span", "bw-zahl", "0 von 300"); ta.after(zl); ta.addEventListener("input", () => { const n = eng(ta.value).length; zl.textContent = `${n} von 300`; zl.classList.toggle("viel", n > 300); });
    const gruppe = (k, titel, html) => { const d = form.appendChild(h("fieldset", "br-liste bw-gruppe", `<legend>${titel}</legend>${html}`)), hin = d.appendChild(h("span", "br-hin")); felder[k] = { d, hin, wert: () => { const e = d.querySelector("input:checked"); return e ? e.value : ""; } }; d.addEventListener("change", () => { hin.textContent = ""; d.classList.remove("offen"); }); };
    gruppe("datei", "Deine Bewerbung als eine PDF-Datei, höchstens 5 MB *", mix(DATEIEN(f.datei)).map((d) => `<label><input type="radio" name="${id}-datei" value="${d.t}"> <span>${d.t} <small>(${d.g})</small></span></label>`).join(""));
    gruppe("ds", "Datenschutz *", `<details><summary>Was passiert mit den Daten?</summary><p>Wir nutzen die Angaben nur für diese Bewerbung. Sechs Monate nach der Entscheidung löschen wir sie.</p></details><label><input type="checkbox" value="ja"> <span>Ich habe die Hinweise zum Datenschutz gelesen.</span></label>`);
    const leiste = form.appendChild(h("div", "btn-row")), weiter = leiste.appendChild(knopf("Eingaben prüfen")), melde = meldung(form); form.addEventListener("submit", (e) => e.preventDefault());
    weiter.addEventListener("click", () => {
      const x = Object.fromEntries(Object.entries(felder).map(([k, q]) => [k, q.wert()])), r = pruefeFormular(f, x), n = Object.keys(r).length;
      Object.entries(felder).forEach(([k, q]) => { q.hin.textContent = r[k] || ""; q.d.classList.toggle("offen", !!r[k]); });
      if (n) { melde(n === 1 ? "Ein Feld ist noch offen." : `${n} Felder sind noch offen. Sie sind markiert.`, "no"); return; }
      sp.hidden = true; const k = el.appendChild(h("div", "bw-formular", `<p class="bw-kopf"><b>Stimmt alles?</b></p><dl class="bw-dl">${[["Name", x.vor + " " + x.nach], ["Geburtsdatum", x.geb], ["E-Mail-Adresse", x.mail], ["Telefon", x.tel], ["Staatsangehörigkeit", x.staat], ["Bewerbung um", x.stelle], ["Zeitraum", x.zeit], ["Warum zu uns?", x.warum], ["Datei", x.datei]].map(([a, b]) => `<dt>${a}</dt><dd>${sicher(eng(b)) || "<i>leer</i>"}</dd>`).join("")}</dl>`)), z = k.appendChild(h("div", "btn-row")), ab = z.appendChild(knopf("Absenden")), zu = z.appendChild(knopf("Zurück", "btn secondary"));
      zu.addEventListener("click", () => { k.remove(); sp.hidden = false; });
      ab.addEventListener("click", () => { k.innerHTML = `<p class="bw-kopf"><b>Vielen Dank für deine Bewerbung!</b></p><p>Deine Vorgangsnummer (damit findet die Firma deine Bewerbung wieder): <b>2027-${100 + Math.floor(Math.random() * 900)}</b></p><p>Eine Bestätigung geht an ${sicher(x.mail)}.</p>`; el.classList.add("fertig"); meldung(el)("✔ Geschafft! Das war nur eine Übung, es wurde nichts verschickt. Im echten Leben schreibst du dir die Vorgangsnummer auf.", "ok"); });
      ab.focus({ preventScroll: true }); k.scrollIntoView({ block: "nearest" });
    });
  }
  root.Bewerbung = { ...API, detektiv, formular };
})(typeof window === "undefined" ? globalThis : window);
