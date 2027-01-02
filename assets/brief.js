/* WiK-Kurs · Privatbrief: Briefblatt zum Legen, freie Zeilen einstellen, Schreibwerkstatt, Fehlerdetektiv, Porto-Trainer.

   Brief.legen(el, { form: "blatt"|"umschlag"|"hand", aufgabe, teile: [{ k, t, tipp }], stoer: [html], ok, onDone })   Karten an ihren Platz auf dem Blatt
   Brief.abstand(el, { teile: [{ k, t }], onDone })      freie Zeilen zwischen den Teilen mit − und + einstellen
   Brief.werkstatt(el, fall)                             selbst schreiben; geprüft wird nur die Form, den Inhalt prüft man mit einer Liste selbst
   Brief.detektiv(el, { briefe, fehler, stellen, klasse, frage })  sechs Briefe, in den meisten steckt ein Fehler (ohne Angaben: halbprivate Briefe)
   Brief.portotrainer(el, { stufe: 1|2 })                    endlos neue Sendungen: Welche Marke reicht?
   fall: { art: "privat"|"halb", text: HTML der Lage, name: "Frau Kern", punkte: [Inhalt], muster: { betreff, anrede, text, gruss } }
   fall.bewerbung: true prüft zusätzlich Betreff und ersten Satz einer Bewerbung (Thema Bewerbung)
   fall.firma und fall.von setzen im fertigen Brief den Briefschluss einer Firma (Thema Geschäftsbrief, geschaeft.js)
   fall.anlage: Anlagenvermerk, den das Programm unter den fertigen Brief setzt
   Regeln und Quellen: docs/bereiche/privatbrief.md. Nichts wird gespeichert.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function (root) {
  "use strict";
  const wahl = (a) => a[Math.floor(Math.random() * a.length)];
  const zahl = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };

  /* ---------- Porto (Stand Januar 2027; bei neuen Preisen nur hier und in tools/privatbrief_seiten.py ändern) ---------- */
  const MARKEN = [
    { name: "Standardbrief", preis: "1,15 €", l: [14, 23.5], b: [9, 12.5], h: .5, g: 20, form: true },
    { name: "Kompaktbrief", preis: "1,25 €", l: [10, 23.5], b: [7, 12.5], h: 1, g: 50, form: true },
    { name: "Großbrief", preis: "2,35 €", l: [10, 35.3], b: [7, 25], h: 3, g: 1000 },
    { name: "Maxibrief", preis: "5,00 €", l: [10, 38.1], b: [7, 30.5], h: 3, g: 2000 }];
  const passt = (m, s) => s.l >= m.l[0] && s.l <= m.l[1] && s.b >= m.b[0] && s.b <= m.b[1] && s.h <= m.h && s.g <= m.g && (!m.form || s.l / s.b >= 1.4);
  const porto = (s) => MARKEN.findIndex((m) => passt(m, s));
  const komma = (x) => String(x).replace(".", ",");

  const HUELLEN = {
    klein: { t: "kleiner Umschlag", l: 16.2, b: 11.4, g: 4, falt: "zweimal gefaltet" }, lang: { t: "langer Umschlag", l: 22, b: 11, g: 5, falt: "zweimal gefaltet" },
    halb: { t: "halbgroßer Umschlag", l: 22.9, b: 16.2, g: 8, falt: "einmal gefaltet" }, gross: { t: "großer Umschlag", l: 32.4, b: 22.9, g: 16, falt: "nicht gefaltet" },
    quadrat: { t: "quadratischer Umschlag", l: 14, b: 14, g: 6 } };
  const BEILAGEN = [["ein Freundschaftsband", 6, .8], ["ein Foto", 4, 0], ["zwei Fotos", 8, 0], ["ein Lesezeichen aus Filz", 7, .7], ["ein flacher Magnet", 15, .6]];
  function sendung(stufe) {
    const arten = stufe === 1 ? ["lang", "lang", "lang", "klein", "gross"] : ["lang", "lang", "klein", "halb", "halb", "gross", "quadrat"];
    for (;;) {
      const k = wahl(arten), u = HUELLEN[k], karte = k === "quadrat", n = karte ? 0 : k === "gross" ? zahl(2, stufe === 1 ? 12 : 30) : zahl(1, k === "klein" ? 3 : 8);
      const bei = Math.random() < (stufe === 1 ? .2 : .45) ? wahl(BEILAGEN) : null, teile = [];
      if (karte) teile.push(["eine Glückwunschkarte", 9]); if (n) teile.push([`${n} ${n === 1 ? "Blatt" : "Blätter"} Papier${k === "gross" ? "" : `, ${u.falt}`}`, n * 5]); if (bei) teile.push([bei[0], bei[1]]); teile.push([`${u.t} (${komma(u.l)} × ${komma(u.b)} cm)`, u.g]);
      const falt = { klein: 4, lang: 3, halb: 2, gross: 1 }[k] || 2, h = Math.max(.1, Math.ceil(n * falt * .1 + .5) / 10), dick = Math.round((bei && bei[2] ? bei[2] + h : h) * 10) / 10;
      const s = { l: u.l, b: u.b, h: dick, g: teile.reduce((x, y) => x + y[1], 0), teile, art: k, n };
      if (k !== "klein" && dick > .5 && dick <= .6 && !bei) continue;             // keine Grenzfälle, die nur an der Falztechnik hängen
      if (porto(s) >= 0 && !(stufe === 1 && dick > 1)) return s;
    }
  }
  /* Warum reicht diese Marke nicht? (ohne die Lösung zu nennen) */
  function portohinweis(s, i) {
    const m = MARKEN[i], r = porto(s);
    if (i > r) return "Diese Marke reicht auch, aber du zahlst zu viel. Es geht günstiger.";
    if (s.g > m.g) return `Rechne das Gewicht zusammen. Ein ${m.name} darf höchstens ${m.g} g wiegen.`;
    if (s.b > m.b[1] || s.l > m.l[1]) return `Vergleich den Umschlag mit den Maßen. Ein ${m.name} darf höchstens ${komma(m.l[1])} × ${komma(m.b[1])} cm groß sein.`;
    if (s.h > m.h) return `Schau auf die Dicke. Ein ${m.name} darf höchstens ${komma(m.h)} cm dick sein.`;
    return "Der Umschlag ist quadratisch. Die beiden kleinsten Marken gelten nur für längliche Umschläge.";
  }

  /* ---------- Schreibwerkstatt: Prüfung der Form (reine Funktion, getestet in tools/privatbrief_test.mjs) ---------- */
  const KLEIN = "Ich Wir Mein Meine Meinen Am Im In An Vielen Danke Es Heute Gestern Morgen Letzte Letzten Letztes Seit Hiermit Gerne Gern Da Weil Wie Auf Für Mit Bei Vor Nach Ein Eine Einen Der Die Das Den Unser Unsere Und Wenn Als Ob Hier Jetzt Leider Bitte Zu Zum Zur Von Vom Aus Über Durch Könnten Können Haben Hast Habt Bist Erst Nun Endlich Hoffentlich Schon Nächste Nächsten Herzlichen Diese Dieser Dieses Zuerst Weißt Geht Kannst Ist Laut Bisher Bis Falls Würden Könnte Sollten Trotz Nachdem Obwohl Dafür".split(" ");
  const glatt = (s) => String(s || "").replace(/[ \t\u00a0]+/g, " ").trim();
  function pruefeForm(fall, x) {
    const halb = fall.art === "halb", b = glatt(x.betreff), a = glatt(x.anrede), t = glatt(x.text), g = glatt(x.gruss), r = [];
    const f = (feld, text) => r.push({ feld, text });
    if (halb) {
      if (!b) f("betreff", "Der Betreff fehlt. Worum geht es, in wenigen Wörtern?");
      else if (/^(betreff|betr\b|betrifft)/i.test(b)) f("betreff", "Das Wort „Betreff“ schreibst du nicht dazu. Die Zeile steht für sich.");
      else if (/[.,;:]$/.test(b)) f("betreff", "Am Ende vom Betreff steht kein Satzzeichen.");
      else if (fall.bewerbung && !/bewerb|praktik|ausbildung/i.test(b)) f("betreff", "Im Betreff soll sofort stehen, worum du dich bewirbst.");
      else if (b.length > 90) f("betreff", "Das ist schon fast ein ganzer Satz. Nimm nur die wichtigsten Wörter.");
    }
    if (!a) f("anrede", "Die Anrede fehlt. Wen sprichst du an?");
    else {
      if (!/[,!]$/.test(a)) f("anrede", "Nach der Anrede kommt ein Komma.");
      if (halb && /^(hi|hey|hallo|moin|servus|liebe[rs]?)\b/i.test(a)) f("anrede", "Das klingt nach Familie und Freunden. Wie sprichst du jemanden an, den du nicht kennst?");
      if (/geehrter\s+(frau|damen)/i.test(a) || /(geehrte|liebe)\s+herr\b/i.test(a)) f("anrede", "Lies die Anrede laut vor. „geehrte Frau“, „geehrter Herr“.");
      if (fall.name && !a.toLowerCase().includes(fall.name.split(" ").pop().toLowerCase())) f("anrede", "Du weißt, wer den Brief liest. Schreib den Namen in die Anrede, genau wie in den Angaben.");
      else if (halb && fall.name && !new RegExp(fall.name.split(" ")[0], "i").test(a)) f("anrede", "Vor den Nachnamen gehört „Frau“ oder „Herr“.");
    }
    if (t.length < 60) f("text", t ? "Das ist noch sehr kurz. Weiß die andere Person schon alles, was sie wissen muss?" : "Der Text fehlt noch.");
    else {
      const wort = (t.match(/^\p{L}+/u) || [""])[0];
      if (/,$/.test(a) && KLEIN.includes(wort)) f("text", `Nach dem Komma geht der Satz weiter. Darum beginnt dein Text klein: „${wort.toLowerCase()} …“`);
      if (/!$/.test(a) && /^\p{Ll}/u.test(t)) f("text", "Nach einem Ausrufezeichen beginnt ein neuer Satz, also groß.");
      if (fall.bewerbung && /^hiermit/i.test(t)) f("text", "So fangen sehr viele Bewerbungen an. Beginn mit etwas, das nur zu dir passt.");
      if (halb && /(^|[^\p{L}])(du|dich|dir|dein|deine|deinen|euch|euer|eure)(?![\p{L}])/iu.test(t)) f("text", "Du schreibst an jemanden, den du nicht duzt. Nimm „Sie“, „Ihnen“ und „Ihr“, immer großgeschrieben.");
      if (!/[.!?…)“"]$/.test(t)) f("text", "Am Ende vom letzten Satz fehlt ein Satzzeichen.");
      if (t.length > 320 && !/\n/.test(String(x.text).trim())) f("text", "Dein Text ist ein langer Block. Mach Absätze: Für jeden neuen Gedanken eine freie Zeile.");
    }
    if (!g) f("gruss", "Der Gruß am Ende fehlt.");
    else {
      if (/[,.;]$/.test(g)) f("gruss", "Nach dem Gruß steht kein Komma und kein Punkt.");
      if (/^(mfg|m\. ?f\. ?g\.?|lg|vg|hdl)\b/i.test(g)) f("gruss", "Schreib den Gruß aus. Eine Abkürzung wirkt, als hättest du keine Zeit.");
      else if (halb && /(tschüss|tschau|ciao|bis bald|bis dann|küss|dein)/i.test(g)) f("gruss", "So verabschiedest du dich von Freunden. Was passt bei einem Amt oder einer Firma?");
    }
    return r;
  }

  /* ---------- Fehlerdetektiv ---------- */
  const BRIEFE = [
    { absender: "Lena Hartl\nAmselweg 4\n86998 Lindenbrunn", anschrift: "Stadtbücherei Lindenbrunn\nFrau Kern\nKirchplatz 2\n86998 Lindenbrunn", datum: "14. Mai 2027", betreff: "Kinderbücher für Ihre Bücherei", anrede: "Sehr geehrte Frau Kern,", text: "ich möchte der Bücherei 30 Kinderbücher schenken. Sie sind alle gut erhalten.\n\nEine Liste der Bücher liegt bei. Passen sie zu Ihnen? Ich bringe sie gern vorbei.", gruss: "Freundliche Grüße", name: "Lena Hartl", anlage: "Anlage\nBücherliste" },
    { absender: "Emre Demir\nParkstraße 21\n86998 Lindenbrunn", anschrift: "Turnverein Lindenbrunn\nHerrn Jonas Brandl\nSportweg 1\n86998 Lindenbrunn", datum: "03.09.2027", betreff: "Helfer beim Sommerfest", anrede: "Sehr geehrter Herr Brandl,", text: "beim Sommerfest möchte ich am Grill helfen. Ich habe von 14:00 bis 18:00 Uhr Zeit.\n\nDie Zustimmung meiner Eltern liegt bei. Wann soll ich bei Ihnen sein?", gruss: "Mit freundlichen Grüßen", name: "Emre Demir", anlage: "Anlage\nZustimmung der Eltern" },
    { absender: "Sara Falk\nMühlgasse 9\n86998 Lindenbrunn", anschrift: "Fundbüro der Stadt\nRathausplatz 1\n86998 Lindenbrunn", datum: "22. Oktober 2027", betreff: "Verlorene Jacke am 20. Oktober", anrede: "Sehr geehrte Damen und Herren,", text: "am 20. Oktober habe ich im Stadtpark meine blaue Jacke liegen lassen. In der Tasche steckt ein roter Schal.\n\nEin Foto der Jacke liegt bei. Wurde sie bei Ihnen abgegeben?", gruss: "Freundliche Grüße", name: "Sara Falk", anlage: "Anlage\nFoto der Jacke" }];
  const FEHLER = {
    wort: ["betreff", "Das Wort „Betreff“ schreibt man nicht dazu.", (b) => { b.betreff = "Betreff: " + b.betreff; }],
    punkt: ["betreff", "Am Ende vom Betreff steht kein Punkt.", (b) => { b.betreff += "."; }],
    komma: ["anrede", "Nach der Anrede fehlt das Komma.", (b) => { b.anrede = b.anrede.slice(0, -1); }],
    hallo: ["anrede", "Die Anrede ist zu locker für einen Brief an ein Amt oder einen Verein.", (b) => { b.anrede = "Hey Leute,"; }],
    gross: ["text", "Nach dem Komma der Anrede beginnt der Text klein.", (b) => { b.text = b.text[0].toUpperCase() + b.text.slice(1); }],
    ihnen: ["text", "In der höflichen Anrede schreibt man „Ihnen“ groß.", (b) => { b.text = b.text.replace("Ihnen", "ihnen"); }],
    gruss: ["gruss", "Nach dem Gruß steht kein Komma.", (b) => { b.gruss += ","; }],
    mfg: ["gruss", "Den Gruß schreibt man aus.", (b) => { b.gruss = "MfG"; }],
    datum: ["datum", "Im Datum fehlt das Jahr.", (b) => { b.datum = b.datum.replace(/ ?2027$/, ""); }],
    anlage: ["anlage", "Im Text steht, dass etwas beiliegt. Unten fehlt der Hinweis „Anlage“.", (b) => { b.anlage = ""; }],
    plz: ["absender", "In der Adresse oben fehlt die Postleitzahl.", (b) => { b.absender = b.absender.replace("86998 ", ""); }],
  };
  function fehlerbrief(art, briefe = BRIEFE, FEHLER = API.FEHLER) {
    const b = { ...wahl(briefe) }; if (art !== "ok") FEHLER[art][2](b);
    const andere = art === "ok" ? [] : mix(Object.keys(FEHLER).filter((k) => k !== art && FEHLER[k][0] !== FEHLER[art][0])).slice(0, 2).map((k) => FEHLER[k][1]);
    return { b, art, wo: art === "ok" ? "" : FEHLER[art][0], grund: art === "ok" ? "" : FEHLER[art][1], falsch: andere };
  }

  /* Freie Zeilen nach jedem Teil (DIN 5008, siehe Notizen) */
  const FREI = { datum: 2, betreff: 2, anrede: 1, text: 1, absatz: 1, gruss: 3 };
  const API = { MARKEN, porto, sendung, portohinweis, pruefeForm, BRIEFE, FEHLER, fehlerbrief, FREI };
  if (typeof document === "undefined") { root.Brief = API; return; }

  /* ---------- Oberfläche ---------- */
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const knopf = (t, cls = "btn") => { const b = h("button", cls, t); b.type = "button"; return b; };
  const sicher = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/\n/g, "<br>");
  const meldung = (el) => { const fb = el.appendChild(h("p", "br-fb")); fb.setAttribute("aria-live", "polite"); return (t, art) => { fb.className = "br-fb " + art; fb.innerHTML = t; }; };
  const punkteleiste = (el) => {
    const p = el.appendChild(h("p", "br-punkte")), reihe = []; p.setAttribute("aria-live", "polite"); let gut = 0, alle = 0;
    return (art) => { alle++; if (art === "gut") gut++; reihe.push(`<i class="${art}"></i>`); p.innerHTML = `${reihe.slice(-15).join("")} <span>${gut} von ${alle} beim ersten Versuch</span>`; };
  };
  const PLATZ = { absender: "oben links", anschrift: "im Anschriftfeld", datum: "rechts, unter dem Anschriftfeld", ort: "oben rechts", betreff: "in der Zeile über der Anrede", anrede: "über dem Text", text: "in der Mitte", gruss: "unter dem Text", name: "unter dem Gruß", anlage: "ganz unten", marke: "oben rechts", ziel: "rechts unten", kopf: "ganz oben", info: "rechts neben der Anschrift", schluss: "unter dem Text", fuss: "ganz unten am Rand" };

  function legen(el, o) {
    el.innerHTML = ""; el.classList.add("br-block", "schrittweise"); el.classList.remove("fertig");
    if (o.aufgabe) el.appendChild(h("p", "bs-aufgabe", o.aufgabe));
    const sp = el.appendChild(h("div", "br-spalten")), ablage = sp.appendChild(h("div", "br-karten")), blatt = sp.appendChild(h("div", `br-blatt br-${o.form || "blatt"}`)), leiste = el.appendChild(h("div", "btn-row")), pruefen = leiste.appendChild(knopf("Prüfen")), melde = meldung(el);
    let gewaehlt = null, versuche = 0, fertig = false; const plaetze = [];
    const waehle = (k) => { ablage.querySelectorAll(".an").forEach((x) => x.classList.remove("an")); gewaehlt = k; if (k) k.classList.add("an"); blatt.classList.toggle("wartet", !!k); };
    const raus = (p) => { p.karte.hidden = false; p.karte = null; p.b.innerHTML = ""; p.b.classList.remove("voll", "gut"); p.b.setAttribute("aria-label", "Freier Platz " + p.wo); };
    o.teile.forEach((t) => {
      const b = blatt.appendChild(knopf("", `br-platz p-${t.k}`)), p = { k: t.k, tipp: t.tipp, b, karte: null, wo: PLATZ[t.k] }; b.setAttribute("aria-label", "Freier Platz " + p.wo); plaetze.push(p);
      b.addEventListener("click", () => {
        if (fertig || b.classList.contains("gut")) return;
        if (gewaehlt) { const k = gewaehlt; if (p.karte) raus(p); p.karte = k; k.hidden = true; b.innerHTML = k.innerHTML; b.classList.add("voll"); b.setAttribute("aria-label", `${p.wo}: ${k.textContent}`); waehle(null); } else if (p.karte) raus(p);
      });
    });
    mix([...o.teile.map((t) => [t.t, t.k]), ...(o.stoer || []).map((t) => [t, ""])]).forEach(([t, k]) => { const c = ablage.appendChild(knopf(t, "br-karte")); c.dataset.k = k; c.addEventListener("click", () => { if (!fertig) waehle(gewaehlt === c ? null : c); }); });
    pruefen.addEventListener("click", () => {
      const leer = plaetze.filter((p) => !p.karte).length; if (leer) { melde(leer === 1 ? "Ein Platz ist noch frei." : `${leer} Plätze sind noch frei.`, "no"); return; }
      versuche++; const falsch = plaetze.filter((p) => p.karte.dataset.k !== p.k); plaetze.forEach((p) => { if (!falsch.includes(p)) p.b.classList.add("gut"); });
      if (!falsch.length) { fertig = true; el.classList.add("fertig"); leiste.hidden = true; melde(o.ok || "✔ Richtig!", "ok"); if (o.onDone) o.onDone(); return; }
      const tipp = versuche > 1 && falsch[0].tipp ? " Tipp: " + falsch[0].tipp : ""; falsch.forEach(raus);
      melde(`${falsch.length === 1 ? "Eine Karte passt" : falsch.length + " Karten passen"} noch nicht. Was richtig liegt, bleibt liegen.${tipp}`, "no");
    });
  }

  function abstand(el, o) {
    el.innerHTML = ""; el.classList.add("br-block", "schrittweise"); el.classList.remove("fertig");
    el.appendChild(h("p", "bs-aufgabe", "Hier klebt alles aneinander. Stell mit + und − ein, wie viele Zeilen frei bleiben."));
    const blatt = el.appendChild(h("div", "br-blatt br-zeilen")), leiste = el.appendChild(h("div", "btn-row")), pruefen = leiste.appendChild(knopf("Prüfen")), melde = meldung(el), luecken = []; let versuche = 0;
    o.teile.forEach((t, i) => {
      blatt.appendChild(h("div", `br-teil t-${t.k}`, t.t)); if (i === o.teile.length - 1) return;
      const l = blatt.appendChild(h("div", "br-luecke")), x = { n: 0, soll: t.frei == null ? FREI[t.k] : t.frei, el: l, nach: t.n }, weniger = l.appendChild(knopf("−", "br-pm")), z = l.appendChild(h("span", "br-n")), mehr = l.appendChild(knopf("+", "br-pm"));
      const zeig = () => { z.textContent = x.n === 1 ? "1 Zeile frei" : `${x.n} Zeilen frei`; l.style.minHeight = `${Math.max(40, x.n * 24)}px`; l.classList.remove("gut", "offen"); };
      weniger.setAttribute("aria-label", `Nach ${t.n}: eine Zeile weniger`); mehr.setAttribute("aria-label", `Nach ${t.n}: eine Zeile mehr`);
      weniger.addEventListener("click", () => { if (x.n > 0) x.n--; zeig(); }); mehr.addEventListener("click", () => { if (x.n < 5) x.n++; zeig(); }); zeig(); luecken.push(x);
    });
    pruefen.addEventListener("click", () => {
      versuche++; const falsch = luecken.filter((x) => x.n !== x.soll); luecken.forEach((x) => { x.el.classList.toggle("gut", x.n === x.soll); x.el.classList.toggle("offen", x.n !== x.soll); });
      if (!falsch.length) { el.classList.add("fertig"); leiste.hidden = true; blatt.querySelectorAll(".br-pm").forEach((b) => { b.disabled = true; }); melde("✔ Richtig! Jetzt sieht man auf einen Blick, was zusammengehört.", "ok"); if (o.onDone) o.onDone(); return; }
      const x = falsch[0]; melde(`${falsch.length === 1 ? "Eine Stelle stimmt" : falsch.length + " Stellen stimmen"} noch nicht.` + (versuche > 1 ? ` Nach ${x.nach}: ${x.n < x.soll ? "etwas mehr" : "etwas weniger"} Platz.` : ""), "no");
    });
  }

  const alsBrief = (x, halb) => `<div class="br-blatt br-fertig">${halb ? `<p><b>${sicher(x.betreff)}</b></p>` : ""}<p>${sicher(x.anrede)}</p><p>${sicher(x.text)}</p><p>${sicher(x.gruss)}</p>${x.firma ? `<p>${sicher(x.firma)}</p><p class="br-hand">${sicher(String(x.name).replace(/^i\. A\. /, ""))}</p><p>${sicher(x.name)}</p>` : `<p class="br-hand">${sicher(x.name || "")}</p>`}${x.anlage ? `<p>${sicher(x.anlage)}</p>` : ""}</div>`;
  function werkstatt(el, fall) {
    const halb = fall.art === "halb"; el.innerHTML = ""; el.classList.add("br-block", "schrittweise"); el.classList.remove("fertig");
    const sp = el.appendChild(h("div", "br-spalten")), links = sp.appendChild(h("div", "br-quelle", fall.text)), rechts = sp.appendChild(h("div", "br-form")), felder = {};
    const feld = (k, name, gross) => {
      const l = rechts.appendChild(h("label", "br-feld", `<span>${name}</span>`)), e = l.appendChild(h(gross ? "textarea" : "input")), hin = l.appendChild(h("span", "br-hin")); if (gross) e.rows = 9; else e.type = "text";
      e.autocomplete = "off"; e.maxLength = gross ? 3000 : 160; felder[k] = { e, hin, l }; e.addEventListener("input", () => { hin.textContent = ""; l.classList.remove("offen"); });
    };
    if (halb) feld("betreff", "Betreff"); feld("anrede", "Anrede"); feld("text", "Text", true); feld("gruss", "Gruß");
    const liste = rechts.appendChild(h("fieldset", "br-liste", "<legend>Steht das alles drin? Lies nach und hak ab.</legend>")); fall.punkte.forEach((p) => liste.appendChild(h("label", "", `<input type="checkbox"> <span>${p}</span>`)));
    const leiste = rechts.appendChild(h("div", "btn-row")), pruefen = leiste.appendChild(knopf("Prüfen")), melde = meldung(rechts);
    pruefen.addEventListener("click", () => {
      const x = Object.fromEntries(Object.entries(felder).map(([k, f]) => [k, f.e.value])), r = pruefeForm(fall, x); Object.values(felder).forEach((f) => { f.hin.textContent = ""; f.l.classList.remove("offen"); });
      r.forEach((z) => { const f = felder[z.feld]; if (!f.hin.textContent) { f.hin.textContent = z.text; f.l.classList.add("offen"); } });
      const offen = [...liste.querySelectorAll("input")].filter((c) => !c.checked).length;
      if (r.length) { melde(r.length === 1 ? "Eine Stelle noch, dann passt die Form." : "Schau dir die markierten Stellen an.", "no"); return; }
      if (offen) { melde("Die Form stimmt. Geh jetzt noch die Liste durch: Steht alles drin?", "no"); return; }
      el.classList.add("fertig"); melde("✔ Die Form stimmt. Ob es freundlich und klar klingt, kann dir nur ein Mensch sagen. Lass es jemanden lesen.", "ok"); pruefen.hidden = true;
      const aus = el.appendChild(h("div", "br-ergebnis", `<h4>So sieht es aus</h4>${alsBrief({ ...x, name: fall.von, firma: fall.firma, anlage: fall.anlage }, halb)}`)), z = aus.appendChild(h("div", "btn-row")), kopie = z.appendChild(knopf("Text kopieren", "btn secondary"));
      kopie.addEventListener("click", async () => { const t = [x.betreff, x.anrede, x.text, x.gruss].filter(Boolean).join("\n\n"); try { await navigator.clipboard.writeText(t); kopie.textContent = "✔ Kopiert"; } catch (_) { kopie.textContent = "Markier den Text und kopier ihn mit Strg + C"; } });
      aus.appendChild(h("details", "", `<summary>Zum Vergleichen: So könnte es auch gehen</summary>${alsBrief({ ...fall.muster, name: fall.von, firma: fall.firma, anlage: fall.anlage }, halb)}`));
    });
  }

  function detektiv(el, o = {}) {
    const N = 6, FEHLER = o.fehler || API.FEHLER, stellen = o.stellen || ["absender", "anschrift", "datum", "betreff", "anrede", "text", "gruss", "name", "anlage"]; let nr = 0, gut = 0, arten = []; el.classList.add("br-block");
    const neu = () => {
      if (!nr) { arten = mix([...mix(Object.keys(FEHLER)).slice(0, N - 1), "ok"]); gut = 0; }
      const f = fehlerbrief(arten[nr], o.briefe, FEHLER), b = f.b; nr++; let erst = true; el.innerHTML = "";
      el.appendChild(h("p", "br-stand", `Brief ${nr} von ${N}`)); el.appendChild(h("p", "bs-aufgabe", "Stimmt dieser Brief? Tipp die Stelle mit dem Fehler an. Ist nichts falsch, drück „Alles richtig“."));
      const blatt = el.appendChild(h("div", `br-blatt br-detektiv ${o.klasse || ""}`)), leiste = el.appendChild(h("div", "btn-row")), ok = leiste.appendChild(knopf("Alles richtig", "btn secondary")), melde = meldung(el);
      const sperren = () => { blatt.querySelectorAll("button").forEach((x) => { x.disabled = true; }); ok.hidden = true; };
      const fertig = () => { sperren(); if (erst) gut++; const w = el.appendChild(h("div", "btn-row")).appendChild(knopf(nr < N ? "Nächster Brief →" : "Zum Ergebnis")); w.addEventListener("click", () => (nr < N ? neu() : ergebnis())); w.focus({ preventScroll: true }); };
      stellen.forEach((k) => {
        const t = blatt.appendChild(knopf(b[k] ? sicher(b[k]) : "&nbsp;", `br-stelle s-${k}`)); if (!b[k]) t.setAttribute("aria-label", "Leere Stelle");
        t.addEventListener("click", () => {
          if (k !== f.wo) { erst = false; t.disabled = true; t.classList.add("gut"); melde("Hier ist alles in Ordnung. Such weiter.", "no"); return; }
          sperren(); t.classList.add("offen"); melde("✔ Gefunden! Was stimmt hier nicht?", "ok"); const c = el.appendChild(h("div", "choices"));
          mix([f.grund, ...f.falsch]).forEach((g) => { const x = c.appendChild(knopf(g, "choice")); x.addEventListener("click", () => { if (g !== f.grund) { erst = false; x.disabled = true; melde("Das ist hier nicht das Problem.", "no"); return; } c.remove(); melde("✔ " + f.grund, "ok"); fertig(); }); });
        });
      });
      ok.addEventListener("click", () => { if (f.art === "ok") { melde("✔ Genau. Dieser Brief kann so weg.", "ok"); fertig(); } else { erst = false; ok.disabled = true; melde("Ein Fehler ist noch drin. Lies Stelle für Stelle.", "no"); } });
    };
    const ergebnis = () => { el.innerHTML = ""; el.appendChild(h("p", "br-gesamt " + (gut >= 5 ? "gut" : gut >= 3 ? "spaeter" : "nicht"), `<b>${gut} von ${N}</b> sofort erkannt`)); const b = el.appendChild(h("div", "btn-row")).appendChild(knopf("Nochmal, neu gemischt")); nr = 0; b.addEventListener("click", neu); };
    neu();
  }

  function portotrainer(el, o = {}) {
    el.innerHTML = ""; el.classList.add("br-block"); const platz = el.appendChild(h("div")), leiste = el.appendChild(h("div", "btn-row")), weiter = leiste.appendChild(knopf("Nächster Brief →")), punkt = punkteleiste(el);
    const neu = () => {
      weiter.hidden = true; platz.innerHTML = ""; const s = sendung(o.stufe || 1), r = porto(s); let n = 0;
      platz.appendChild(h("div", "br-sendung", `<p><b>Das soll verschickt werden:</b></p><table>${s.teile.map(([t, g]) => `<tr><td>${t}</td><td>${g} g</td></tr>`).join("")}</table><p>Zugeklebt ist der Brief ${komma(s.h)} cm dick.</p>`));
      platz.appendChild(h("p", "bs-aufgabe", "Welche Marke reicht gerade so?")); const c = platz.appendChild(h("div", "choices")), melde = meldung(platz);
      MARKEN.forEach((m, i) => { const b = c.appendChild(knopf(`<b>${m.preis}</b> ${m.name}`, "choice")); b.addEventListener("click", () => {
        n++; if (i !== r) { b.disabled = true; melde(portohinweis(s, i), "no"); return; }
        c.querySelectorAll("button").forEach((x) => { x.disabled = true; }); b.classList.add("richtig"); melde(`✔ Richtig! ${s.teile.map((t) => t[1]).join(" + ")} = ${s.g} g. Das passt zum ${m.name}.`, "ok"); punkt(n === 1 ? "gut" : n === 2 ? "spaeter" : "nicht"); weiter.hidden = false; weiter.focus({ preventScroll: true });
      }); });
    };
    weiter.addEventListener("click", neu); neu();
  }

  root.Brief = Object.assign(API, { legen, abstand, werkstatt, detektiv, portotrainer });
})(typeof window !== "undefined" ? window : globalThis);
