/* WiK-Kurs · Geschäftsbrief: Informationsblock ausfüllen, IBAN, offene Rechnungen, Briefdiktat. Briefblatt, Schreibwerkstatt und Detektiv kommen aus brief.js.

   Geschaeft.info(el, { fest: true, onDone })   auf einen erhaltenen Brief antworten: Welche Zeichen und Daten kommen in den Informationsblock? (fest = ein Fall, sonst endlos neue)
   Geschaeft.iban(el, { fest: true })           IBAN in Vierergruppen schreiben und Fehler beim Abschreiben finden (fest = vier Aufgaben, sonst endlos)
   Geschaeft.konto(el, { fest: true })          offene Rechnung: warten, erinnern, mahnen oder erledigt? (fest = vier Fälle, sonst endlos)
   Geschaeft.detektiv(el)                       Fehlerdetektiv mit Geschäftsbriefen
   Geschaeft.diktat(el, texte)                  Briefdiktat zu zweit: eine Person liest vor, die andere schreibt in Writer und lässt vergleichen
   Regeln und Quellen: docs/bereiche/geschaeftsbrief.md · Test: tools/geschaeft_test.mjs. Nichts wird gespeichert oder verschickt.
   Alle IBAN sind erfunden: Bankleitzahlen mit 999 am Anfang gibt es nicht.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function (root) {
  "use strict";
  const wahl = (a) => a[Math.floor(Math.random() * a.length)];
  const zahl = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Datum ---------- */
  const TAG = 864e5, MON = "januar februar märz april mai juni juli august september oktober november dezember".split(" ");
  const zwei = (n) => String(n).padStart(2, "0");
  const dt = (d) => `${zwei(d.getUTCDate())}.${zwei(d.getUTCMonth() + 1)}.${d.getUTCFullYear()}`;
  const plus = (d, n) => new Date(d.getTime() + n * TAG);
  const werktag = (d) => { while ([0, 6].includes(d.getUTCDay())) d = plus(d, 1); return d; };
  const start = () => werktag(new Date(Date.UTC(2027, zahl(1, 10), zahl(1, 28))));
  /* liest 12.04.2027, 12. April 2027 und 2027-04-12; "kurz", wenn das Jahr nicht vier Ziffern hat */
  function liesDatum(s) {
    s = String(s).trim().toLowerCase(); let m;
    if ((m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/))) return dt(new Date(Date.UTC(+m[1], m[2] - 1, +m[3])));
    if ((m = s.match(/^(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})$/))) return `${zwei(m[1])}.${zwei(m[2])}.${m[3]}`;
    if ((m = s.match(/^(\d{1,2})\.?\s*([a-zä]+)\s+(\d{4})$/)) && MON.includes(m[2])) return `${zwei(m[1])}.${zwei(MON.indexOf(m[2]) + 1)}.${m[3]}`;
    return /^\d{1,2}\.\s*(\d{1,2}|[a-zä]+)\.?\s*(\d{2})?$/.test(s) ? "kurz" : "";
  }

  /* ---------- Informationsblock ---------- */
  const PARTNER = [["Holzhandel Steiger GmbH", "Karin Nowak", "kn", "Eichenplatten"], ["Beschläge Ott", "Paul Pfister", "pp", "Scharniere"], ["Farben Reindl", "Leyla Kaya", "lk", "Holzöl"], ["Werkzeug Huber GmbH", "Jan Janssen", "jj", "Sägeblätter"], ["Café Morgenrot", "Aylin Yilmaz", "ay", "Tische für die Terrasse"], ["Kindergarten Sonnenhof", "Martin Fuchs", "mf", "Garderobe"], ["Buchladen Seitenweise", "Ruth Engel", "re", "Regale"]];
  const SCHREIBT = ["mo", "ta", "he", "wi", ""], CHEF = [["Eva Brandl", "eb"], ["Tobias Klee", "tk"]];
  function infofall(fest) {
    const p = fest ? PARTNER[0] : wahl(PARTNER), c = fest ? CHEF[0] : wahl(CHEF), vorher = fest ? true : Math.random() < .7, s = fest ? "mo" : wahl(SCHREIBT);
    const d1 = fest ? new Date(Date.UTC(2027, 3, 14)) : start(), d0 = fest ? new Date(Date.UTC(2027, 3, 8)) : werktag(plus(d1, -zahl(5, 12))), heute = fest ? new Date(Date.UTC(2027, 3, 19)) : werktag(plus(d1, zahl(2, 6)));
    const ihr = p[2] + (s ? "-" + s : ""), unser = c[1] + "-rs";
    return { firma: p[0], person: p[1], thema: p[3], chef: c[0], vorher, brief: { ihr: vorher ? unser : "", ihre: vorher ? dt(d0) : "", unser: ihr, datum: dt(d1) }, heute: dt(heute),
      soll: { ihr, ihre: dt(d1), unser, unsere: vorher ? dt(d0) : "", datum: dt(heute) } };
  }
  const FELD = { ihr: "Ihr Zeichen", ihre: "Ihre Nachricht vom", unser: "Unser Zeichen", unsere: "Unsere Nachricht vom", datum: "Datum" };
  const zeichen = (s) => String(s).toLowerCase().replace(/[^a-zäöü]/g, "");
  /* Hinweis zu einem Feld oder "" (richtig). Nennt nie die Lösung. */
  function infohinweis(f, k, wert) {
    const w = String(wert).trim(), soll = f.soll[k], leer = /^[-–—]?$/.test(w);
    if (!soll) return leer ? "" : "Gibt es einen früheren Brief von euch? Im Brief oben müsste er erwähnt sein. Sonst bleibt das Feld leer.";
    if (leer) return k === "unsere" ? "Ihr habt schon einmal geschrieben. Im Brief oben steht, wann." : "Hier fehlt noch etwas.";
    if (k === "ihr" || k === "unser") {
      if (zeichen(w) === zeichen(soll)) return "";
      if (zeichen(w) === zeichen(k === "ihr" ? f.soll.unser : f.soll.ihr)) return "Vertauscht. Jetzt schreibt ihr. „Ihr“ ist also die andere Firma.";
      return k === "ihr" ? "Such im Brief oben das Kürzel der Leute, die ihn geschrieben haben." : `Zuerst das Kürzel von ${f.chef}, dann deins.`;
    }
    const d = liesDatum(w); if (d === "kurz") return "Schreib das Datum mit vierstelligem Jahr."; if (!d) return "Schreib das Datum so: Tag.Monat.Jahr."; if (d === soll) return "";
    if (k === "datum") return "Hier steht der Tag, an dem du den Brief schreibst.";
    if (d === f.soll[k === "ihre" ? "unsere" : "ihre"]) return "Vertauscht. Wer hat an diesem Tag geschrieben: die andere Firma oder ihr?";
    return k === "ihre" ? "Wann wurde der Brief geschrieben, der vor dir liegt?" : "Wann habt ihr zuletzt geschrieben? Im Brief oben steht es.";
  }

  /* ---------- IBAN ---------- */
  const mod97 = (s) => { let r = 0; for (const c of s) r = (r * 10 + +c) % 97; return r; };
  function ibanGueltig(s) { s = String(s).replace(/\s/g, "").toUpperCase(); return /^DE\d{20}$/.test(s) && mod97(s.slice(4) + "1314" + s.slice(2, 4)) === 1; }
  function ibanNeu() { const r = "999" + Array.from({ length: 15 }, () => zahl(0, 9)).join(""); return "DE" + zwei(98 - mod97(r + "131400")) + r; }
  const gruppen = (s) => s.match(/.{1,4}/g).join(" ");
  function ibanhinweis(soll, wert) {
    const w = String(wert).trim().replace(/\u00a0/g, " "), roh = w.replace(/\s/g, "").toUpperCase();
    if (w.toUpperCase() === gruppen(soll)) return "";
    if (!w) return "Schreib die IBAN in das Feld.";
    if (/[^0-9A-Z]/.test(roh)) return "Zwischen den Gruppen stehen nur Leerzeichen, keine Punkte und keine Striche.";
    if (!roh.startsWith("DE")) return "Die IBAN beginnt mit zwei Buchstaben für das Land.";
    if (roh.length !== 22) return `Eine deutsche IBAN hat 22 Stellen. Bei dir sind es ${roh.length}.`;
    if (roh !== soll) { const a = soll.match(/.{1,4}/g), b = roh.match(/.{1,4}/g), i = a.findIndex((x, j) => x !== b[j]); return `Vergleich Gruppe ${i + 1} noch einmal, Ziffer für Ziffer.`; }
    return /\s/.test(w) ? "Die Ziffern stimmen. Teil sie anders ein: immer vier Zeichen, am Ende bleiben zwei." : "Die Ziffern stimmen. So lang am Stück kann man sie aber kaum vergleichen. Mach Vierergruppen.";
  }
  /* ein Fehler beim Abschreiben: Zahlendreher, andere Ziffer oder eine Ziffer fehlt; g = Gruppe (1–6), in der er steckt */
  function ibanFehler(s) {
    for (;;) {
      const g = zahl(2, 5), i = (g - 1) * 4 + zahl(0, 2), art = wahl(["dreher", "ziffer"]); let t;
      if (art === "dreher") { if (s[i] === s[i + 1]) continue; t = s.slice(0, i) + s[i + 1] + s[i] + s.slice(i + 2); } else t = s.slice(0, i) + ((+s[i] + zahl(1, 8)) % 10) + s.slice(i + 1);
      if (!ibanGueltig(t)) return { t, g, art };
    }
  }

  /* ---------- Offene Rechnungen ---------- */
  const KUNDEN = ["Café Morgenrot", "Kindergarten Sonnenhof", "Buchladen Seitenweise", "Hausverwaltung Kolb", "Praxis Dr. Weiß", "Musikschule Lindenbrunn"];
  const SCHRITT = { warten: "noch warten", erinnern: "Zahlungserinnerung schreiben", mahnen: "Mahnung schreiben", fertig: "nichts mehr, die Rechnung ist bezahlt" };
  const betrag = (c) => (c / 100).toFixed(2).replace(".", ",").replace(/\B(?=(\d{3})+(?!\d),)/g, ".") + " €";
  function rechnung(art) {
    const r = start(), ziel = plus(r, 14), c = zahl(12, 240) * 1000 + wahl([0, 0, 500, 990]), nr = "RE-" + zahl(1020, 1980), kunde = wahl(KUNDEN); let erinnert = null, heute, zahlung = null;
    const mit = art === "warten" ? Math.random() < .5 : art === "fertig" ? Math.random() < .4 : art === "mahnen";
    if (mit) erinnert = werktag(plus(ziel, zahl(3, 6)));
    if (art === "warten") heute = mit ? plus(erinnert, zahl(3, 10)) : plus(r, zahl(5, 11)); else if (art === "erinnern") heute = plus(ziel, zahl(3, 9)); else if (art === "mahnen") heute = plus(erinnert, zahl(17, 24)); else heute = mit ? plus(erinnert, zahl(16, 22)) : plus(ziel, zahl(4, 9));
    heute = werktag(heute); if (art === "fertig") zahlung = { datum: dt(werktag(plus(heute, -zahl(3, 5)))), von: kunde, zweck: nr, c };
    /* auf dem Kontoauszug steht immer auch etwas anderes */
    let fremd; do { fremd = { datum: dt(werktag(plus(heute, -zahl(3, 6)))), von: wahl(KUNDEN), zweck: "RE-" + zahl(1020, 1980), c: zahl(12, 240) * 1000 }; } while (fremd.von === kunde || fremd.zweck === nr);
    return { art, kunde, nr, c, vom: dt(r), ziel: dt(ziel), erinnert: erinnert && dt(erinnert), heute: dt(heute), tage: { ziel: Math.round((heute - ziel) / TAG), erinnert: erinnert && Math.round((heute - erinnert) / TAG) }, konto: mix([fremd, ...(zahlung ? [zahlung] : [])]) };
  }
  function kontohinweis(f, w) {
    if (f.art === "fertig") return `Schau auf das Konto. Such die Nummer ${f.nr}.`;
    if (w === "fertig") return "Das Geld auf dem Konto gehört zu einer anderen Rechnung. Vergleich die Nummern.";
    if (f.art === "warten") return f.erinnert ? "Die Erinnerung ist noch keine 14 Tage her." : "Vergleich das heutige Datum mit dem Tag, bis zu dem bezahlt werden soll.";
    if (f.art === "erinnern") return w === "mahnen" ? "So streng fängt man nicht an. Vielleicht wurde die Rechnung nur vergessen." : "Der Tag ist schon vorbei.";
    return w === "erinnern" ? "Eine Erinnerung haben die Kunden schon bekommen." : "Seit der Erinnerung sind schon mehr als 14 Tage vorbei.";
  }

  /* ---------- Fehlerdetektiv ---------- */
  const FUSS = "Geschäftsführerin: Eva Brandl · Sitz: Lindenbrunn · Amtsgericht München, HRB 000000\nIBAN DE29 9990 1234 0005 6789 12", KOPF = "Schreinerei Brandl GmbH";
  const B1 = (o) => ({ kopf: KOPF, gruss: "Freundliche Grüße", firma: KOPF, name: "i. A. Robin Sommer", fuss: FUSS, ...o });
  const BRIEFE = [
    B1({ anschrift: "Holzhandel Steiger GmbH\nFrau Karin Nowak\nSägewerkstraße 12\n86150 Augsburg", info: "Ihr Zeichen: kn-mo\nIhre Nachricht vom: 14.04.2027\nUnser Zeichen: eb-rs\nUnsere Nachricht vom: 08.04.2027\nName: Robin Sommer\nTelefon: 089 99998-610\nDatum: 19.04.2027", betreff: "Bestellung: 20 Eichenplatten", anrede: "Sehr geehrte Frau Nowak,", text: "vielen Dank für Ihr Angebot. Wir bestellen bei Ihnen 20 Eichenplatten zu je 64 €, zusammen 1.280 €.\n\nEine Zeichnung mit den Maßen liegt bei. Bitte bestätigen Sie uns die Lieferung bis zum 7. Mai.", anlage: "Anlage\nZeichnung" }),
    B1({ anschrift: "Café Morgenrot\nFrau Aylin Yilmaz\nMarktplatz 5\n86998 Lindenbrunn", info: "Ihr Zeichen: ay\nIhre Nachricht vom: 06.05.2027\nUnser Zeichen: eb-rs\nName: Robin Sommer\nTelefon: 089 99998-610\nDatum: 10.05.2027", betreff: "Angebot: Tische für Ihre Terrasse", anrede: "Sehr geehrte Frau Yilmaz,", text: "gern bauen wir Ihnen 2 Tische zu je 320 €, zusammen 640 €. Ab dem 21. Juni können wir liefern.\n\nEin Foto von einem ähnlichen Tisch liegt bei. Gefällt er Ihnen? Dann freuen wir uns auf Ihren Auftrag.", anlage: "Anlage\nFoto" }),
    B1({ anschrift: "Beschläge Ott\nHerrn Paul Pfister\nIndustriestraße 30\n93047 Regensburg", info: "Ihr Zeichen: pp-ta\nIhre Nachricht vom: 02.09.2027\nUnser Zeichen: eb-rs\nUnsere Nachricht vom: 30.08.2027\nName: Robin Sommer\nTelefon: 089 99998-610\nDatum: 08.09.2027", betreff: "Bestellung: 40 Scharniere", anrede: "Sehr geehrter Herr Pfister,", text: "danke für die schnelle Antwort. Wir bestellen bei Ihnen 40 Scharniere zu je 3 €, zusammen 120 €.\n\nEin Muster legen wir dazu. Können Sie uns genau dieses Modell bis zum 24. September schicken?", anlage: "Anlage\n1 Scharnier als Muster" })];
  const FEHLER = {
    wort: ["betreff", "Das Wort „Betreff“ schreibt man nicht dazu.", (b) => { b.betreff = "Betreff: " + b.betreff; }],
    name: ["anrede", "Im Anschriftfeld steht ein Name. Dann gehört er auch in die Anrede.", (b) => { b.anrede = "Sehr geehrte Damen und Herren,"; }],
    komma: ["anrede", "Nach der Anrede fehlt das Komma.", (b) => { b.anrede = b.anrede.slice(0, -1); }],
    summe: ["text", "Die Summe ist falsch ausgerechnet.", (b) => { b.text = b.text.replace(/zusammen ([\d.]+) €/, (_, z) => `zusammen ${z === "1.280" ? "1.820" : z === "640" ? "460" : "210"} €`); }],
    gross: ["text", "Nach dem Komma der Anrede beginnt der Text klein.", (b) => { b.text = b.text[0].toUpperCase() + b.text.slice(1); }],
    datum: ["info", "Die Nachricht der anderen Firma kann nicht jünger sein als dieser Brief.", (b) => { const d = b.info.match(/Datum: (\d\d)\.(\d\d)/); b.info = b.info.replace(/vom: \d\d\.\d\d/, `vom: ${zwei(+d[1] + 7)}.${d[2]}`); }],
    heute: ["info", "Das Datum vom Brief fehlt.", (b) => { b.info = b.info.replace(/Datum: .*$/, "Datum:"); }],
    iban: ["fuss", "In der IBAN fehlt eine Ziffer.", (b) => { b.fuss = b.fuss.replace("6789", "679"); }],
    firma: ["firma", "Unter dem Gruß fehlt der Name der Firma.", (b) => { b.firma = ""; }],
    ia: ["name", "Nach „i.“ gehört ein Leerzeichen: „i. A.“", (b) => { b.name = b.name.replace("i. A.", "i.A."); }],
    gruss: ["gruss", "Nach dem Gruß steht kein Komma.", (b) => { b.gruss += ","; }],
    mfg: ["gruss", "Den Gruß schreibt man aus.", (b) => { b.gruss = "MfG"; }],
    anlage: ["anlage", "Im Text steht, dass etwas beiliegt. Unten fehlt der Hinweis „Anlage“.", (b) => { b.anlage = ""; }],
  };

  /* ---------- Briefdiktat: Vergleich ---------- */
  const glatt = (s) => String(s).replace(/\u00a0/g, " ").replace(/[„“”»«]/g, '"').replace(/[‐‑–—]/g, "-").replace(/\r/g, "");
  function vergleiche(soll, ist) {
    const A = glatt(soll).split(/\s+/).filter(Boolean), B = glatt(ist).split(/\s+/).filter(Boolean), n = A.length, m = B.length, L = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
    for (let i = n - 1; i >= 0; i--) for (let j = m - 1; j >= 0; j--) L[i][j] = A[i] === B[j] ? L[i + 1][j + 1] + 1 : Math.max(L[i + 1][j], L[i][j + 1]);
    const teile = []; let i = 0, j = 0, fehler = 0;
    while (i < n || j < m) {
      if (i < n && j < m && A[i] === B[j]) { teile.push({ ok: A[i] }); i++; j++; continue; }
      const s = [], t = []; while (i < n || j < m) { if (i < n && j < m && A[i] === B[j]) break; if (j < m && (i >= n || L[i][j + 1] >= L[i + 1][j])) t.push(B[j++]); else s.push(A[i++]); }
      fehler += Math.max(s.length, t.length); teile.push({ soll: s.join(" "), ist: t.join(" ") });
    }
    const zeilen = (x) => { const r = []; glatt(x).trim().split("\n").forEach((z) => { if (z.trim()) r.push({ z: z.trim(), frei: 0 }); else if (r.length) r[r.length - 1].frei++; }); return r; };
    const a = zeilen(soll), b = zeilen(ist), luecken = []; if (a.length === b.length) a.forEach((z, k) => { if (k < a.length - 1 && z.frei !== b[k].frei) luecken.push({ nach: z.z.split(" ").slice(0, 4).join(" "), soll: z.frei, ist: b[k].frei }); });
    return { fehler, teile, luecken, absaetze: a.length === b.length, genug: L[0][0] >= n * .6, woerter: n };
  }

  const API = { infofall, infohinweis, liesDatum, ibanGueltig, ibanNeu, ibanhinweis, ibanFehler, gruppen, rechnung, kontohinweis, betrag, BRIEFE, FEHLER, vergleiche, PARTNER };
  if (typeof document === "undefined") { root.Geschaeft = API; return; }

  /* ---------- Oberfläche ---------- */
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const knopf = (t, cls = "btn") => { const b = h("button", cls, t); b.type = "button"; return b; };
  const sicher = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>");
  const melder = (el) => { const fb = el.appendChild(h("p", "br-fb")); fb.setAttribute("aria-live", "polite"); return (t, art) => { fb.className = "br-fb " + art; fb.innerHTML = t; }; };
  const punkteleiste = (el) => { const p = el.appendChild(h("p", "br-punkte")), reihe = []; p.setAttribute("aria-live", "polite"); let gut = 0, alle = 0; return (art) => { alle++; if (art === "gut") gut++; reihe.push(`<i class="${art}"></i>`); p.innerHTML = `${reihe.slice(-15).join("")} <span>${gut} von ${alle} beim ersten Versuch</span>`; }; };
  const art = (n) => (n === 1 ? "gut" : n === 2 ? "spaeter" : "nicht");
  /* Rahmen für alle drei Trainer: baue(platz, geschafft) je Aufgabe; mit anzahl endet die Reihe (Lernblock), sonst läuft sie endlos */
  function reihe(el, anzahl, baue, onDone) {
    el.innerHTML = ""; el.classList.add("br-block"); if (anzahl) { el.classList.add("schrittweise"); el.classList.remove("fertig"); } let nr = 0;
    const stand = anzahl > 1 ? el.appendChild(h("p", "br-stand")) : null, platz = el.appendChild(h("div")), leiste = el.appendChild(h("div", "btn-row")), weiter = leiste.appendChild(knopf("Nächste Aufgabe →")), punkt = anzahl === 1 ? () => {} : punkteleiste(el);
    const neu = () => { weiter.hidden = true; platz.innerHTML = ""; if (stand) stand.textContent = `Aufgabe ${nr + 1} von ${anzahl}`; baue(platz, (versuche) => { nr++; punkt(art(versuche)); if (anzahl && nr >= anzahl) { el.classList.add("fertig"); if (onDone) onDone(); return; } weiter.hidden = false; weiter.focus({ preventScroll: true }); }, nr); };
    weiter.addEventListener("click", neu); neu();
  }

  function info(el, o = {}) {
    reihe(el, o.fest ? 1 : 0, (platz, geschafft) => {
      const f = infofall(o.fest), b = f.brief; let n = 0;
      const sp = platz.appendChild(h("div", "br-spalten ge-breit")), links = sp.appendChild(h("div")), rechts = sp.appendChild(h("div", "ge-info"));
      links.appendChild(h("p", "", "<b>Dieser Brief liegt auf deinem Tisch:</b>"));
      links.appendChild(h("div", "br-blatt ge-post", `<p class="ge-kopf">${sicher(f.firma)}</p><table><tr><td>Ihr Zeichen:</td><td>${b.ihr}</td></tr><tr><td>Ihre Nachricht vom:</td><td>${b.ihre}</td></tr><tr><td>Unser Zeichen:</td><td>${b.unser}</td></tr><tr><td>Name:</td><td>${f.person}</td></tr><tr><td>Datum:</td><td>${b.datum}</td></tr></table><p><b>${f.vorher ? "Ihr Schreiben" : "Anfrage"}: ${f.thema}</b></p><p>…</p>`));
      links.appendChild(h("div", "br-quelle", `<p>Heute ist der <b>${f.heute}</b>.</p><p>Du bist Robin Sommer, Kürzel <b>rs</b>. Du schreibst die Antwort für <b>${f.chef}</b>, Kürzel <b>${f.soll.unser.slice(0, 2)}</b>.</p>`));
      rechts.appendChild(h("p", "", "<b>Dein Antwortbrief</b>")); const felder = {};
      Object.entries(FELD).forEach(([k, t]) => { const l = rechts.appendChild(h("label", "br-feld", `<span>${t}</span>`)), e = l.appendChild(h("input")), hin = l.appendChild(h("span", "br-hin")); e.type = "text"; e.autocomplete = "off"; e.autocapitalize = "none"; e.spellcheck = false; e.maxLength = 30; felder[k] = { e, hin, l }; e.addEventListener("input", () => { hin.textContent = ""; l.classList.remove("offen"); }); });
      rechts.appendChild(h("p", "note", "Was es nicht gibt, bleibt leer."));
      const leiste = rechts.appendChild(h("div", "btn-row")), pr = leiste.appendChild(knopf("Prüfen")), melde = melder(rechts);
      pr.addEventListener("click", () => {
        n++; let falsch = 0; Object.entries(felder).forEach(([k, x]) => { const t = infohinweis(f, k, x.e.value); x.hin.textContent = t; x.l.classList.toggle("offen", !!t); if (t) falsch++; });
        if (falsch) { melde(falsch === 1 ? "Ein Feld noch." : `${falsch} Felder passen noch nicht.`, "no"); return; }
        Object.values(felder).forEach((x) => { x.e.disabled = true; }); pr.hidden = true; melde("✔ Richtig! So findet die andere Firma sofort den passenden Vorgang.", "ok"); geschafft(n);
      });
    }, o.onDone);
  }

  function iban(el, o = {}) {
    reihe(el, o.fest ? 4 : 0, (platz, geschafft, nr) => {
      const s = ibanNeu(); let n = 0;
      if (nr % 2 === 0) {
        platz.appendChild(h("p", "bs-aufgabe", "So steht die IBAN in einer Datei. Schreib sie so, wie sie in einen Brief gehört.")); platz.appendChild(h("p", "ge-iban", s));
        const l = platz.appendChild(h("label", "br-feld", "<span>IBAN im Brief</span>")), e = l.appendChild(h("input")); e.type = "text"; e.autocomplete = "off"; e.spellcheck = false; e.maxLength = 40; e.className = "ge-zahl";
        const leiste = platz.appendChild(h("div", "btn-row")), pr = leiste.appendChild(knopf("Prüfen")), melde = melder(platz);
        const pruefe = () => { if (e.disabled) return; n++; const t = ibanhinweis(s, e.value); if (t) { melde(t, "no"); return; } e.disabled = true; pr.hidden = true; melde("✔ Richtig! So lässt sie sich gut vergleichen.", "ok"); geschafft(n); };
        pr.addEventListener("click", pruefe); e.addEventListener("keydown", (x) => { if (x.key === "Enter") pruefe(); }); return;
      }
      const f = Math.random() < .8 ? ibanFehler(s) : null, t = f ? f.t : s;
      platz.appendChild(h("p", "bs-aufgabe", "Oben steht die IBAN auf der Rechnung, unten die Abschrift. Tipp die Gruppe an, in der etwas nicht stimmt.")); platz.appendChild(h("p", "ge-iban", `<small>Rechnung</small> ${gruppen(s)}`));
      const r = platz.appendChild(h("div", "ge-gruppen", "<small>Abschrift</small>")), leiste = platz.appendChild(h("div", "btn-row")), ok = leiste.appendChild(knopf("Alles gleich", "btn secondary")), melde = melder(platz);
      const ende = (x) => { r.querySelectorAll("button").forEach((b) => { b.disabled = true; }); ok.hidden = true; melde(x, "ok"); geschafft(n); };
      t.match(/.{1,4}/g).forEach((g, i) => { const b = r.appendChild(knopf(g, "ge-gruppe")); b.addEventListener("click", () => { n++; if (f && f.g === i + 1) { b.classList.add("offen"); ende(f.art === "dreher" ? "✔ Gefunden! Zwei Ziffern sind vertauscht." : "✔ Gefunden! Eine Ziffer ist falsch."); } else { b.disabled = true; melde("Diese Gruppe stimmt.", "no"); } }); });
      ok.addEventListener("click", () => { n++; if (f) { ok.disabled = true; melde("Eine Gruppe ist anders. Vergleich sie der Reihe nach.", "no"); } else ende("✔ Genau. Hier ist alles gleich."); });
    }, o.onDone);
  }

  function konto(el, o = {}) {
    const fest = o.fest ? mix(Object.keys(SCHRITT)) : null; let letzte = "";
    reihe(el, fest ? 4 : 0, (platz, geschafft, nr) => {
      const a = fest ? fest[nr] : wahl(Object.keys(SCHRITT).filter((k) => k !== letzte || Math.random() < .3)), f = rechnung(a); let n = 0; letzte = a;
      platz.appendChild(h("div", "br-sendung ge-akte", `<p>Heute ist der <b>${f.heute}</b>.</p><div class="br-rollen"><table><tr><td>Kunde</td><td>${f.kunde}</td></tr><tr><td>Rechnung</td><td>${f.nr} vom ${f.vom}</td></tr><tr><td>Betrag</td><td>${betrag(f.c)}</td></tr><tr><td>zu zahlen bis</td><td>${f.ziel}</td></tr><tr><td>Zahlungserinnerung</td><td>${f.erinnert ? "geschickt am " + f.erinnert : "noch keine"}</td></tr></table></div><p><b>Neu auf dem Konto</b></p><div class="br-rollen"><table>${f.konto.map((k) => `<tr><td>${k.datum} · ${k.von} · ${k.zweck}</td><td>${betrag(k.c)}</td></tr>`).join("")}</table></div>`));
      platz.appendChild(h("p", "bs-aufgabe", "Was ist jetzt dran?")); const c = platz.appendChild(h("div", "choices")), melde = melder(platz);
      Object.entries(SCHRITT).forEach(([k, t]) => { const b = c.appendChild(knopf(t, "choice")); b.addEventListener("click", () => { n++; if (k !== f.art) { b.disabled = true; melde(kontohinweis(f, k), "no"); return; } c.querySelectorAll("button").forEach((x) => { x.disabled = true; }); b.classList.add("richtig"); melde("✔ Richtig!", "ok"); geschafft(n); }); });
    }, o.onDone);
  }

  const detektiv = (el) => root.Brief.detektiv(el, { briefe: BRIEFE, fehler: FEHLER, klasse: "ge-detektiv", stellen: ["kopf", "anschrift", "info", "betreff", "anrede", "text", "gruss", "firma", "name", "anlage", "fuss"] });

  /* Briefdiktat zu zweit: texte = [{ titel, klasse, text, lesen: [Abschnitt mit Ansage] }] */
  function diktat(el, texte) {
    el.innerHTML = ""; el.classList.add("br-block"); const wer = el.appendChild(h("div", "choices ge-wahl")), platz = el.appendChild(h("div"));
    const auswahl = (ziel, dann) => { ziel.appendChild(h("p", "bs-aufgabe", "Welcher Brief?")); const c = ziel.appendChild(h("div", "choices")), raum = ziel.appendChild(h("div")); texte.forEach((t) => { const b = c.appendChild(knopf(t.titel, "choice")); b.addEventListener("click", () => { c.querySelectorAll("button").forEach((x) => x.classList.toggle("an", x === b)); raum.innerHTML = ""; dann(raum, t); }); }); };
    const lesen = (raum, t) => {
      let i = 0; raum.appendChild(h("p", "", "Lies erst den ganzen Abschnitt vor. Dann noch einmal langsam, in kleinen Stücken. Komma und Punkt sagst du mit. Was <i>schräg</i> steht, sagst du als Hinweis dazu.")); const st = raum.appendChild(h("p", "br-stand")), box = raum.appendChild(h("div", "br-blatt ge-lesen")), leiste = raum.appendChild(h("div", "btn-row")), zur = leiste.appendChild(knopf("← Zurück", "btn secondary")), vor = leiste.appendChild(knopf("Nächster Abschnitt →"));
      const zeig = () => { st.textContent = `Abschnitt ${i + 1} von ${t.lesen.length}`; box.innerHTML = t.lesen[i]; zur.disabled = !i; vor.disabled = i === t.lesen.length - 1; }; zur.addEventListener("click", () => { i--; zeig(); }); vor.addEventListener("click", () => { i++; zeig(); }); zeig();
    };
    const schreiben = (raum, t) => {
      raum.appendChild(h("ol", "", "<li>Öffne ein leeres Dokument in Writer. Du schreibst vom Betreff bis zum Schluss.</li><li>Setz die freien Zeilen selbst. Beim Zuhören sagt sie dir niemand.</li><li>Fertig? Lies alles noch einmal. Dann markier den Text mit Strg + A, kopier ihn mit Strg + C und füg ihn hier mit Strg + V ein.</li>"));
      const l = raum.appendChild(h("label", "br-feld", "<span>Dein Brief</span>")), e = l.appendChild(h("textarea")); e.rows = 10; e.spellcheck = false; e.maxLength = 4000; const leiste = raum.appendChild(h("div", "btn-row")), pr = leiste.appendChild(knopf("Vergleichen")), aus = raum.appendChild(h("div"));
      pr.addEventListener("click", () => {
        aus.innerHTML = ""; const v = vergleiche(t.text, e.value), melde = melder(aus); if (!v.genug) { melde("Hier fehlt noch viel. Schreib erst den ganzen Brief, und prüf, ob du den richtigen ausgewählt hast.", "no"); return; }
        melde(v.fehler ? `${v.fehler} ${v.fehler === 1 ? "Stelle ist" : "Stellen sind"} anders als in der Vorlage.` : "✔ Wort für Wort richtig!", v.fehler ? "no" : "ok");
        if (v.fehler) { aus.appendChild(h("div", "br-blatt", "<p>" + v.teile.map((x) => (x.ok ? sicher(x.ok) : `${x.ist ? `<del>${sicher(x.ist)}</del> ` : ""}${x.soll ? `<ins>${sicher(x.soll)}</ins>` : ""}`)).join(" ") + "</p>")); aus.appendChild(h("p", "note", "Durchgestrichen ist, was du geschrieben hast. Unterstrichen ist die Vorlage. Auch ein fehlendes Komma zählt.")); }
        aus.appendChild(h("p", "", v.absaetze ? (v.luecken.length ? "<b>Freie Zeilen:</b> " + v.luecken.map((x) => `nach „${sicher(x.nach)} …“ gehören ${x.soll}, bei dir sind es ${x.ist}`).join("; ") + "." : "<b>Freie Zeilen:</b> ✔ alle richtig") : "<b>Freie Zeilen:</b> Dein Brief hat andere Absätze als die Vorlage. Vergleich selbst, oder besser die Absätze aus und prüf noch einmal."));
        aus.appendChild(h("details", "", `<summary>Die Vorlage ansehen</summary><div class="br-blatt" style="white-space:pre-line">${sicher(t.text)}</div>`));
      });
    };
    [["Ich lese vor", lesen], ["Ich schreibe", schreiben]].forEach(([t, f]) => { const b = wer.appendChild(knopf(t, "choice")); b.addEventListener("click", () => { wer.querySelectorAll("button").forEach((x) => x.classList.toggle("an", x === b)); platz.innerHTML = ""; auswahl(platz, f); }); });
  }

  root.Geschaeft = Object.assign(API, { info, iban, konto, detektiv, diktat });
})(typeof window !== "undefined" ? window : globalThis);
