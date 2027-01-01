/* Post: ein Übungs-Mailprogramm. Aufträge und Antworten kommen als simulierte Mails, alles läuft nur in diesem Browserfenster.
   Nichts wird gesendet, nichts gespeichert (Kioskmodus, Datenschutz).
   Post.start(el, {
     domain: "wikpost.example", postfaecher: ["Robin Sommer", …],
     leute: { noah: { name: "Noah Winter", adresse: "noah.winter@…" }, … },
     cc: false, anhaenge: null | [{ name: "plakat.pdf", kb: 240 }, …],          // spätere Module: CC/BCC und Anhänge einschalten
     auftraege: [{ titel, tun: "ein Satz", erklaert: "HTML", stern: false, kennt: ["mira"],   // kennt: schon bekannte Adressen zum Antippen
                   post: (z) => [{ von: "mira", betreff, text, an?, cc? }],       // kommt zu Beginn; z = Zustand { ich, vor, gemerkt }
                   regeln: [{ ok: (m, z) => bool, von: "mira", betreff?, antwort: "Text" | (m, z) => "Text", tipp: "…" }],
                   gut: (m, z) => [{ von, betreff?, text }], beispiel: { an, betreff, text } }],
     onDone,
     // nur in der Klassenpost (klassenpost-fach.js):
     ich: { name, vor, adresse }, module: [{ nr, titel, auftraege }, …] statt auftraege,
     klasse: { liste: () => [{ name, adresse }], kennt: (adresse) => bool, sende(m), kopie(m), stand({ … }) } })
   → gibt { einwerfen(mail), entfernen(netzId), module(liste), frisch() } zurück. o.cc und o.anhaenge dürfen sich unterwegs ändern.
   m = { art: "neu" | "antwort" | "allen" | "weiter", quelle, an: [], cc: [], bcc: [], betreff, text, anhang: [] }, Adressen klein geschrieben.
   Fehlt etwas, antwortet die Figur wie im echten Leben. Der Tipp erscheint erst ab dem 2. Fehlversuch derselben Art, das Beispiel ab dem 3. Versuch.
   Betrug erkennen (Modul 2): { …, melden: true, kontakte: ["mira", …] } am Modul schaltet „Melden“, Ordner „Spam“ und die zugeklappte Absenderadresse ein.
     Mail in post: falsch: { ja: ["adresse", …], egal: [] } = Betrug mit diesen Zeichen (ZEICHEN) · echt: "warum sie echt ist" · statt: "Hinweis statt Melden"
       · link: { text, ziel } · anhang: [{ name, kb, zeigt }] · oeffnen: true = muss geöffnet werden.
     Auftrag ohne regeln: gelöst, wenn alles Falsche gemeldet und alles Nötige geöffnet ist · auf: (wer, m, z) => ({ text, fehler?, tipp? }) antwortet auf Mails
       · wahl: { frage, antworten: [{ text, richtig?, folge }] } · danach: "HTML nach dem Lösen".
   An wen geht das? (Modul 3): { …, cc: true, dateien: [{ name, kb }, …] } am Modul schaltet CC/BCC mit „Wer sieht was?“ und eigene Dateien zum Anhängen ein.
   Mailen im Betrieb (Modul 4): { …, server: true } am Modul = Fehlermeldungen wie in echt, vom „Mailer-Daemon“.
     Auftrag: panne: (m, z) => null | { an: [adresse], grund, code, tipp, weiter? } = geplante Fehlermeldung, die erste zählt nicht als Fehlversuch; weiter: andere Empfänger bekommen die Mail trotzdem.
     Regel mit frei: true = nützliche Rückfrage, zählt nicht als Fehlversuch. Datei mit klein: { name, kb } lässt sich beim Anhängen verkleinern.
   Büroprofi (Modul 5): { …, buero: true } am Modul = „⚙ Einstellungen“ (Signatur, Abwesenheitsnotiz) und beim Schreiben Lese- und Übermittlungsbestätigung.
     m.sig = Signatur (steht nicht in m.text) · m.lesen, m.zustell = Bestätigung angefordert; die Bestätigungen verschickt das Programm selbst.
     Auftrag mit notiz: (z) => Mail: Beim Einschalten der Abwesenheitsnotiz kommt diese Mail, die Notiz geht als m.art "auto" durch die Regeln.
     Mail: wunsch: true = bittet um Lesebestätigung · kopf: [[Zeile, Erklärung?], …] = Kopfzeilen zum Anzeigen · antwortAn: Adresse (Reply-To).
     wahl darf eine Liste sein (Fragen nacheinander). Auftrag mit melden: true, kontakte, zeichen: { kürzel: "Grund" } = Betrug erkennen nur in diesem Auftrag.
   Eine Woche im Postfach (komplexe Aufgabe): Auftrag = ein Tag mit mehreren Aufgaben zugleich, faelle statt regeln. Fertig erst mit „Feierabend“.
     { titel, kurz: "Mo", tun, zettel: "HTML, immer offen", erklaert, post: (z) => [{ …, fall: "id" }], danach,
       faelle: [{ id, was: "erledigt, wenn …", hinweis, passt: (m, z) => bool, regeln, gut, beispiel } | { id, was, hinweis } = gelöst durch Melden der Mail] }
     Regeln sehen m.bisher (frühere Texte zu diesem Fall: Nachreichen genügt) und m.schon (Empfänger früherer Teilmails). Regel mit teil: true = Mail war gut, es fehlen nur noch andere Empfänger.
     Am Modul: name statt „Modul 6“, sonst: (wer, m, z) => ({ text, fehler? }) = Antwort auf Mails, die zu keinem Fall gehören.
   Post.regel: fertige Prüfungen für Anrede, Gruß, Betreff. Tolerant: lieber eine schwache Mail durchlassen als eine gute abweisen.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const T = (x) => (window.T ? window.T(x) : x);
  const el = (tag, kl, text) => { const e = document.createElement(tag); if (kl) e.className = kl; if (text != null) e.textContent = T(text); return e; };
  const knopf = (text, tu, zweit) => { const b = el("button", "btn" + (zweit ? " secondary" : ""), text); b.type = "button"; b.addEventListener("click", tu); return b; };
  const zeit = () => new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  const adr = (name, domain) => name.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/\s+/g, ".") + "@" + domain;
  const gross = (kb) => kb < 1000 ? kb + " KB" : (kb / 1000).toLocaleString("de-DE", { maximumFractionDigits: 1 }) + " MB";
  const schmal = () => window.matchMedia("(max-width: 760px)").matches;
  const zeilen = (t) => t.split("\n").map((z) => z.trim()).filter(Boolean);
  const LEER = /^(hallo|hi|hey|wichtig|sehr wichtig|dringend|frage|eine frage|mail|e-?mail|nachricht|info|betreff|test|bitte lesen|lies das|antwort|ohne betreff|kein betreff|moin|servus|an \S+|für \S+)$/i;

  const GRUSS = /gr(ü|ue|u)(ß|ss|s)|(^|\s)(lg|vg|mfg)(?![a-zäöüß])|tsch(ü|ue|au)|(^|\s)(ciao|servus)(?![a-zäöüß])|(^|\s)bis (dann|bald|freitag|samstag|später|morgen|zum)/i;
  const DANK = /^(vielen |herzlichen |besten )?danke?[\s,.!]*(\S+)?(\s\S+)?$/i;
  const regel = {
    anrede: (m) => /^(hall?o|hallöchen|hi|hey|hej|na|moin|servus|liebe|lieber|guten|gute[nr]?|sehr|grüß|grüss|gruess|tag|werte|geehrte)(?![a-zäöüß])|^(mira|noah|ayla|frau adler)(?![a-zäöüß])/i.test(zeilen(m.text)[0] || ""),
    gruss: (m) => zeilen(m.text).slice(-3).some((z) => GRUSS.test(z)) || zeilen(m.text).slice(-2).some((z) => DANK.test(z)),
    name: (m) => { const l = zeilen(m.text).slice(-3), i = l.findIndex((z) => GRUSS.test(z) || DANK.test(z)); if (i < 0) return false;
      const rest = l.slice(i).join(" "), k = rest.search(GRUSS); return rest.slice(Math.max(k, 0)).split(/[\s,.!]+/).filter((w) => /^[a-zäöüß-]{2,}$/i.test(w)).length >= 2; },
    schluss: (m, z) => (regel.gruss(m) && regel.name(m)) || new RegExp("(^|\\s)" + z.ich.vor + "(\\s+\\S+)?[\\s.!]*$", "i").test(m.text),   // unter Freunden genügt der Name
    betreff: (m) => { const b = m.betreff.replace(/^((re|aw|wg|fwd?):\s*)+/i, "").replace(/[!?.…]+$/g, "").trim(); return b.length >= 5 && !LEER.test(b); },
    hat: (re) => (m) => re.test(m.text),
    an: (...wer) => (m, z) => wer.every((w) => m.an.includes(z.leute[w].adresse)),
  };

  const ZEICHEN = { adresse: "Die Adresse steht nicht bei meinen Kontakten.", druck: "Ich soll mich beeilen oder nichts verraten.", daten: "Jemand will Geld, ein Passwort oder einen Code.", anhang: "Da hängt eine Datei dran, die ich nicht erwarte." };

  function start(box, o) {
    const K = o.klasse; let module = o.module || [{ auftraege: o.auftraege }], modul = module[0]; const farben = new Map();
    const mitCC = () => !!(o.cc || (modul && modul.cc)), dateien = () => (modul && modul.dateien) || o.anhaenge;
    const auftraege = () => (modul ? modul.auftraege : []), farbe = () => { if (!farben.has(modul)) farben.set(modul, auftraege().map(() => "")); return farben.get(modul); };
    box.classList.add("post", "schrittweise");
    const ordner = { ein: [], aus: [], entwurf: [], spam: [], muell: [] };
    const NAMEN = { ein: "Posteingang", aus: "Gesendet", entwurf: "Entwürfe", spam: "Spam", muell: "Papierkorb" };
    const z = { ich: null, leute: o.leute, gemerkt: {}, vor: null };
    let nr = -1, offen = "ein", mail = null, lfd = 0, gelesen = null, fehl = {}, versuche = 0, uhr = [], schreiben = null, geloest = false, getan = new Set(), gewaehlt = new Map(), gesehen = false, letzte = null, frage = 0, einst = false, faelle = new Map(), abends = 0, beginn = 0;
    const konto = { sig: "", sigE: "", notiz: "", an: false }, buero = () => !!(modul && modul.buero), pruefen = () => !!(modul && (modul.melden || (auftraege()[nr] || {}).melden));
    const voll = (m) => m.text + (m.sig ? "\n\n" + m.sig : "");
    const bekannt = new Set();
    let leiste, seiten, liste, lese, melde, huelle, zahnrad;

    if (o.ich) { z.ich = o.ich; bauen(); } else anmelden();

    function anmelden() {
      box.innerHTML = "";
      const k = el("div", "post-start"); k.append(el("h3", "", "Such dir ein Postfach aus"));
      k.append(el("p", "", "Die Namen sind erfunden. Auf dieser Seite bist du diese Person. Unterschreib deine Mails also mit ihrem Namen, nicht mit deinem eigenen."));
      const w = el("div", "post-wahl");
      o.postfaecher.forEach((n) => { const b = el("button", "post-fach"); b.type = "button"; b.append(el("b", "", n), el("span", "", adr(n, o.domain)));
        b.addEventListener("click", () => { z.ich = { name: n, vor: n.split(" ")[0], adresse: adr(n, o.domain) }; bauen(); }); w.append(b); });
      k.append(w, el("p", "post-klein", "Hier wird nichts verschickt und nichts gespeichert. Schließt du die Seite, ist das Postfach weg."));
      box.append(k);
    }

    function bauen() {
      box.innerHTML = "";
      leiste = el("div", "post-auftrag"); melde = el("p", "post-melde"); melde.setAttribute("role", "status");
      huelle = el("div", "post-programm"); const kopf = el("div", "post-kopf");
      zahnrad = knopf("⚙ Einstellungen", einstellungen, true); const rk = el("div", "post-knoepfe"); rk.append(zahnrad, knopf("✎ Neue E-Mail", () => verfassen("neu")));
      kopf.append(el("span", "post-ich", `${z.ich.name} · ${z.ich.adresse}`), rk);
      seiten = el("nav", "post-ordner"); seiten.setAttribute("aria-label", T("Ordner")); liste = el("div", "post-liste"); lese = el("div", "post-lese");
      const drei = el("div", "post-drei"); drei.append(seiten, liste, lese); huelle.append(kopf, drei);
      box.append(leiste, melde, huelle); auftrag(auftraege().length ? 0 : -1);
    }

    /* ---------- Aufträge ---------- */
    function auftrag(i) {
      uhr.forEach(clearTimeout); uhr = []; nr = i; fehl = {}; versuche = 0; geloest = false; getan = new Set(); gewaehlt = new Map(); gesehen = false; letzte = null; frage = 0; faelle = new Map(); abends = 0; beginn = Date.now(); konto.an = false; einst = false;
      const a = auftraege()[i]; ((a && a.kennt) || []).forEach((k) => bekannt.add(k)); zeigeAuftrag();
      const p = (a && a.post ? a.post(z) : []); if (p.length) spaeter(p, i ? 900 : 300); zeichne();
    }
    function zeigeAuftrag(tipp) {
      const a = auftraege()[nr]; leiste.innerHTML = "";
      if (K) K.stand({ modul: modul ? modul.nr : 0, nr, titel: a ? a.titel : "", farben: [...farbe()], versuche, geloest });
      if (module.length > 1) { const w = el("div", "post-module"); module.forEach((x) => { const b = knopf(`${x.name ? T(x.name) : T("Modul") + " " + x.nr}: ${T(x.titel)}`, () => { if (x !== modul && darfWeg()) { modul = x; auftrag(0); } }, x !== modul); if (x === modul) b.setAttribute("aria-current", "true"); w.append(b); }); leiste.append(w); }
      if (!a) { leiste.append(el("h3", "", "Klassenpost"), el("p", "post-tun", "Schreib den anderen Postfächern. Tippe dazu auf „Neue E-Mail“ und öffne das Adressbuch.")); sichernKnopf(); return; }
      const n = el("ol", "post-nummern"); auftraege().forEach((x, i) => { const li = el("li"), b = el("button", farbe()[i] + (i === nr ? " jetzt" : ""), x.stern ? "★" : x.kurz || String(i + 1)); b.type = "button";
        b.setAttribute("aria-label", `${T("Auftrag")} ${i + 1}: ${T(x.titel)}${farbe()[i] ? ", " + T("gelöst") : ""}`); if (i === nr) b.setAttribute("aria-current", "step"); b.addEventListener("click", () => { if (i !== nr && darfWeg()) auftrag(i); }); li.append(b); n.append(li); });
      const h = el("h3", "", a.titel); leiste.append(n, h);
      const t = el("p", "post-tun"); t.innerHTML = T(a.tun); leiste.append(t);
      if (a.zettel) { const d = el("div", "post-zettel"); d.innerHTML = T(a.zettel); leiste.append(d); }
      if (a.erklaert) { const d = el("details", "post-erklaert"); d.open = !versuche && !geloest && !a.faelle; d.append(el("summary", "", a.faelle ? "Hilfe für heute" : "Kurz erklärt")); const c = el("div"); c.innerHTML = T(a.erklaert); d.append(c); leiste.append(d); }
      if (modul.kontakte || a.kontakte) { const d = el("details", "post-erklaert"), u = el("ul"); d.append(el("summary", "", "📒 Deine Kontakte: Diese Adressen sind echt")); (a.kontakte || modul.kontakte).forEach((k) => { const li = el("li"); li.textContent = `${z.leute[k].name}: ${z.leute[k].adresse}`; u.append(li); }); d.append(u); leiste.append(d); }
      if (a.wahl && !geloest) {
        const fragen = [].concat(a.wahl), f = fragen[Math.min(frage, fragen.length - 1)], w = el("div", "post-wahlfrage"); w.append(el("p", "", gesehen ? (fragen.length > 1 ? `${T("Frage")} ${frage + 1} ${T("von")} ${fragen.length}: ` : "") + T(f.frage) : T(a.erst || "Öffne zuerst die Mail. Danach kannst du hier antworten.")));
        if (gesehen) f.antworten.forEach((x) => { const b = knopf(x.text, () => { gewaehlt.set(x, true); if (x.richtig) { if (frage < fragen.length - 1) { frage++; zeigeAuftrag(); } else geschafft(!versuche); } else { versuche++; zeigeAuftrag(); } }, true); b.disabled = gewaehlt.has(x); w.append(b); if (gewaehlt.has(x)) w.append(el("p", "post-tipp", x.folge)); });
        leiste.append(w);
      }
      if (a.faelle) { const da = a.faelle.filter((f) => fall(f.id).fertig); if (da.length) { const u = el("ul", "post-erledigt"); da.forEach((f) => u.append(el("li", "", "✔ " + T(f.was)))); leiste.append(u); } }
      if (letzte) leiste.append(sicht(letzte));
      if (tipp) { const p = el("p", "post-tipp"); p.textContent = "💡 " + T(tipp); leiste.append(p); }
      if (geloest) {
        const f = el("p", "post-ok", a.gut ? "✔ Geschafft! Lies noch die Antwort im Posteingang." : a.faelle ? "✔ Feierabend! Für heute ist alles erledigt." : "✔ Geschafft!"), r = el("div", "btn-row");
        if (auftraege()[nr + 1]) r.append(knopf(auftraege()[nr + 1].stern ? "★ Freiwilliger Auftrag" : a.faelle ? "Nächster Tag →" : "Nächster Auftrag →", () => { if (darfWeg()) auftrag(nr + 1); }));
        leiste.append(f); if (a.danach) { const d = el("div", "post-danach"); d.innerHTML = T(a.danach); leiste.append(d); } leiste.append(r);
      }
      if (a.faelle) {
        if (!geloest) { const r = el("div", "btn-row"); r.append(knopf("🏠 Feierabend: Für heute ist alles erledigt", feierabend)); leiste.append(r); }
        a.faelle.filter((f) => f.beispiel && (geloest || fall(f.id).versuche >= 3)).forEach((f) => beispielKasten(f.beispiel, `${T("Beispiel")}: ${T(f.was)}`));
      }
      if (a.beispiel && (geloest || versuche >= 3)) beispielKasten(a.beispiel, "So könnte die Mail aussehen");
      sichernKnopf();
    }
    function beispielKasten(x, titel) { const d = el("details", "post-beispiel"), s = el("summary"), q = el("blockquote", "post-text"), b = typeof x === "function" ? x(z) : x; s.textContent = T(titel); q.textContent = `${T("An")}: ${b.an}\n${T("Betreff")}: ${b.betreff}\n\n${b.text}`; d.append(s, q); leiste.append(d); }

    /* ---------- Ein Tag mit mehreren Aufgaben ---------- */
    function fall(id) { if (!faelle.has(id)) faelle.set(id, { fertig: false, versuche: 0, fehl: {}, bisher: "", schon: [] }); return faelle.get(id); }
    function feierabend() {
      const a = auftraege()[nr], offene = a.faelle.filter((f) => !fall(f.id).fertig); if (schreiben) { entwurfSichern(); zeichne(); }
      if (Date.now() - beginn < 1400 + 1200 * a.post(z).length) { zeigeAuftrag("Warte kurz, es kommt gerade noch Post."); return; }
      if (!offene.length) { geschafft(!versuche); return; }
      versuche++; abends++; const n = offene.length === 1 ? T("Eine Aufgabe ist noch offen.") : `${offene.length} ${T("Aufgaben sind noch offen.")}`;
      zeigeAuftrag(abends < 2 ? `${n} ${T("Lies die Mails von heute noch einmal: Wer wartet auf etwas?")}` : `${n} ${offene.map((f) => T(f.hinweis)).join(" ")}`);
    }
    function tagesmail(a, m, re, alt) {
      const passend = a.faelle.filter((f) => f.regeln && f.passt(m, z)), q = m.quelle && m.quelle.fall, f = passend.find((x) => x.id === q) || passend.find((x) => !fall(x.id).fertig) || passend[0] || a.faelle.find((x) => x.id === q && x.regeln);
      const wer = Object.keys(z.leute).find((w) => m.alle.includes(z.leute[w].adresse));
      if (!f) { const r = wer && modul.sonst && modul.sonst(wer, m, z); if (r) { if (r.fehler) versuche++; spaeter([{ von: wer, betreff: re, verlauf: alt, k: -1, text: r.text }], 1700); } zeigeAuftrag(); return; }
      const s = fall(f.id); if (s.fertig) { zeigeAuftrag(); return; }
      const x = { ...m, bisher: s.bisher, schon: s.schon }, r = f.regeln.find((y) => !y.ok(x, z)); s.bisher += `\n${m.betreff}\n${m.text}${m.art === "weiter" ? "\n" + m.verlauf : ""}`;
      if (!r) { s.fertig = true; spaeter(f.gut(x, z).map((g) => (g.betreff ? { k: -1, fall: f.id, ...g } : { k: -1, fall: f.id, betreff: re, verlauf: alt, ...g })), 1700); zeigeAuftrag(); return; }
      const i = f.regeln.indexOf(r); s.fehl[i] = (s.fehl[i] || 0) + 1; if (r.teil) s.schon.push(...m.alle); if (!r.frei && !r.teil) { s.versuche++; versuche++; }
      spaeter([{ von: typeof r.von === "function" ? r.von(x, z) : r.von || wer, k: -1, fall: f.id, betreff: r.betreff || re, text: r.antwort(x, z), verlauf: r.betreff ? undefined : alt }], 1700); zeigeAuftrag(s.fehl[i] > 1 ? r.tipp : "");
    }
    function sichernKnopf() { if (ordner.aus.length) { const s = el("p", "post-klein"); s.append(knopf("Meine gesendeten Mails als Datei speichern", sichern, true)); leiste.append(s); } }
    const zitat = (m) => `${T("Von")}: ${m.name} <${m.adresse}>\n${T("Betreff")}: ${m.betreff}\n\n${voll(m)}${m.verlauf ? "\n\n" + m.verlauf : ""}`;
    // Wer sieht welche Adressen? An und CC sehen alle, BCC niemand außer der Person selbst.
    function sicht(m) {
      const name = (a) => { const l = Object.values(z.leute).find((x) => x.adresse === a) || (K ? K.liste().find((x) => x.adresse === a) : null); return a === z.ich.adresse ? z.ich.name : l ? l.name : a; }, reihe = (l) => l.map(name).join(" · ") || "–";
      const d = el("details", "post-sicht"), t = el("table"), zeile = (art, ...x) => { const r = el("tr"); x.forEach((y) => { const c = el(art); c.textContent = y; r.append(c); }); t.append(r); };
      d.append(el("summary", "", "👁 Wer sieht was in deiner letzten Mail?")); zeile("th", T("Diese Person"), T("sieht bei An"), T("sieht bei CC"), T("sieht bei BCC"));
      [...new Set(m.alle)].forEach((a) => zeile("td", name(a), reihe(m.an), reihe(m.cc), m.bcc.includes(a) ? T("nur sich selbst") : m.bcc.length ? T("nichts") : "–"));
      const w = el("div", "post-tabelle"); w.append(t); d.append(w); d.open = true; return d;
    }
    const darfWeg = () => { if (schreiben) entwurfSichern(); return true; };

    function spaeter(mails, ms) {
      const n = nr, mo = modul;
      mails.forEach((m, k) => uhr.push(setTimeout(() => {
        if (n !== nr || mo !== modul) return;
        const wer = (m.ich && z.ich) || (m.server && { name: "Mailer-Daemon", adresse: "mailer-daemon@" + o.domain }) || z.leute[m.von] || { name: "Postdienst", adresse: "postdienst@" + o.domain };
        ordner.ein.unshift({ id: ++lfd, name: wer.name, adresse: wer.adresse, an: m.an || [z.ich.adresse], cc: m.cc || [], betreff: m.betreff, text: m.text, anhang: m.anhang || [], zeit: zeit(), neu: true, wer: m.von, verlauf: m.verlauf,
          link: m.link, falsch: m.falsch, echt: m.echt, statt: m.statt, fall: m.fall, wunsch: m.wunsch, kopf: m.kopf, antwortAn: m.antwortAn, pruef: pruefen() && !!m.von, ort: [mo, n], k: m.k === undefined ? k : m.k });
        if (m.von && !wer.falsch) bekannt.add(m.von);
        melde.textContent = `✉ ${T("Neue E-Mail von")} ${wer.name}: ${m.betreff}`; melde.classList.add("da"); zeichne();
      }, ms + k * 1200)));
    }

    function bewerte(m) {
      const a = auftraege()[nr], anKlasse = K ? m.alle.filter(K.kennt) : [];
      if (K) { const x = m.sig ? { ...m, text: voll(m) } : m; if (anKlasse.length) K.sende(x); else K.kopie(x); }
      const re = /^(aw|re):/i.test(m.betreff) ? m.betreff : "AW: " + (m.betreff || T("(kein Betreff)"));
      const alt = zitat(m); letzte = mitCC() && (m.alle.length > 1 || m.bcc.length) ? m : null;
      if (m.alle.includes(z.ich.adresse) && !K) spaeter([{ von: null, ich: true, an: m.an, cc: m.cc, betreff: m.betreff, text: voll(m), anhang: m.anhang, k: -1 }], 900);
      const falsch = m.alle.filter((x) => x !== z.ich.adresse && !Object.values(z.leute).some((l) => l.adresse === x) && !anKlasse.includes(x));
      const serverpost = (adressen, grund, code) => ({ von: null, server: true, betreff: "Nicht zugestellt: " + (m.betreff || T("(kein Betreff)")), verlauf: alt,
        text: `Das ist eine automatische Nachricht vom Mailserver.\n\nDeine E-Mail konnte nicht zugestellt werden.\n\nEmpfänger:\n${adressen.join("\n")}\n\nGrund:\n${grund}\n${code}` });
      const p = a && !geloest && a.panne && a.panne(m, z);
      if (p) {
        fehl.p = (fehl.p || 0) + 1; if (fehl.p > 1) versuche++;
        spaeter([serverpost(p.an, p.grund, p.code)], 1500); m = { ...m }; ["an", "cc", "bcc", "alle"].forEach((k) => { m[k] = m[k].filter((x) => !p.an.includes(x)); });
        if (!p.weiter || !m.alle.length) { zeigeAuftrag(fehl.p > 1 ? p.tipp : ""); return; }
      }
      if (a && !geloest && !a.auf && !a.faelle && anKlasse.length < m.alle.length && !(K && falsch.length)) versuche++;   // Post an die Klasse zählt nicht als Versuch
      if (falsch.length) {
        if (modul && modul.server) { const domain = falsch[0].split("@")[1], da = Object.values(z.leute).some((l) => l.adresse.endsWith("@" + domain));
          spaeter([serverpost(falsch, da ? "Den Namen vor dem @ gibt es dort nicht." : "Der Teil nach dem @ wurde nicht gefunden.", da ? "User unknown (Fehler 5.1.1)" : "Host not found (Fehler 5.1.2)")], 1500); zeigeAuftrag(); return; }
        spaeter([{ von: null, betreff: "Nicht zugestellt: " + (m.betreff || T("(kein Betreff)")), text: `Deine E-Mail konnte nicht zugestellt werden.\n\nDiese Adresse gibt es nicht:\n${falsch.join("\n")}\n\nVergleich die Adresse Zeichen für Zeichen. Öffne dann deine Mail unter „Gesendet“ und wähle „Noch einmal bearbeiten“.` }], 1500);
        zeigeAuftrag(); return;
      }
      if (m.zustell) spaeter([{ von: null, server: true, k: -1, betreff: "Zugestellt: " + m.betreff, text: `Das ist eine automatische Nachricht vom Mailserver.\n\nDeine E-Mail ist im Postfach angekommen:\n${m.alle.join("\n")}\n\nOb sie dort im Spam liegt oder ob jemand sie gelesen hat, wissen wir nicht.` }], 800);
      if (m.lesen) { const k = Object.keys(z.leute).find((w) => m.alle.includes(z.leute[w].adresse)); if (k) spaeter([{ von: k, k: -1, betreff: "Gelesen: " + m.betreff, text: `Automatische Lesebestätigung\n\nDeine E-Mail wurde geöffnet.\nVon: ${z.leute[k].name}\nBetreff: ${m.betreff}` }], 1250); }
      if (!a || geloest || anKlasse.length === m.alle.length) { zeigeAuftrag(); return; }
      if (a.faelle) { tagesmail(a, m, re, alt); return; }
      if (!a.regeln) {                                                                  // Betrugsmails: Die Gegenseite antwortet, gelöst wird durch Melden
        const k = Object.keys(z.leute).find((w) => m.alle.includes(z.leute[w].adresse)), r = k && a.auf && a.auf(k, m, z); if (r) { if (r.fehler) versuche++; spaeter([{ von: k, betreff: re, verlauf: alt, k: -1, ...r }], 1700); }
        zeigeAuftrag(r && r.tipp); return;
      }
      const i = a.regeln.findIndex((r) => !r.ok(m, z));
      if (i >= 0) {
        const r = a.regeln[i]; fehl[i] = (fehl[i] || 0) + 1; if (r.frei) versuche--;
        const von = r.von || (r.anders && Object.keys(z.leute).find((k) => m.alle.includes(z.leute[k].adresse) && k !== "adler")) || Object.keys(z.leute).find((k) => z.leute[k].adresse === m.alle[0]);
        spaeter([{ von, betreff: r.betreff || re, text: typeof r.antwort === "function" ? r.antwort(m, z) : r.antwort, verlauf: alt }], 1700);
        zeigeAuftrag(fehl[i] > 1 ? r.tipp : ""); return;
      }
      geschafft(versuche === 1, a.gut(m, z).map((g) => (g.betreff ? g : { betreff: re, verlauf: alt, ...g })));
    }
    function geschafft(gleich, mails) {
      const a = auftraege()[nr]; geloest = true; farbe()[nr] = gleich ? "gruen" : "gelb"; if (!mails && a.gut) mails = a.gut(null, z); if (mails) spaeter(mails.map((g) => ({ k: -1, ...g })), 1700); zeigeAuftrag();
      if (auftraege().every((x, k) => x.stern || farbe()[k]) && !box.classList.contains("fertig")) { box.classList.add("fertig"); box.dispatchEvent(new CustomEvent("fertig", { bubbles: true })); if (o.onDone) o.onDone(); }
    }

    /* ---------- Betrug erkennen ---------- */
    const jetzt = (m) => !geloest && m.ort && m.ort[0] === modul && m.ort[1] === nr;      // gehört die Mail zum laufenden Auftrag?
    function fehler(m) { if (jetzt(m)) { versuche++; zeigeAuftrag(); } }
    function erledigt(m, was) {
      if (!jetzt(m)) return; getan.add(was + m.k); const a = auftraege()[nr]; if (a.faelle) { if (m.fall && was === "falsch") fall(m.fall).fertig = true; zeigeAuftrag(); return; } if (a.regeln || a.wahl) return;
      if (a.post(z).every((x, k) => (!x.falsch || getan.has("falsch" + k)) && (!x.oeffnen || getan.has("auf" + k)))) geschafft(!versuche);
    }
    function kasten(...kinder) { const alt = lese.querySelector(".post-frage"); if (alt) alt.remove(); const k = el("div", "post-frage"); k.tabIndex = -1; k.append(...kinder); lese.querySelector(".btn-row").before(k); k.focus({ preventScroll: true }); k.scrollIntoView({ block: "nearest" }); return k; }
    const zu = (text) => knopf(text || "Schließen", () => lesen(), true);
    const sage = (text) => kasten(el("p", "", text), zu());
    function melden(m) {
      const zeichen = (auftraege()[nr] || {}).zeichen || ZEICHEN, wahl = Object.entries(zeichen).map(([k, t]) => { const l = el("label"), i = el("input"); i.type = "checkbox"; i.value = k; l.append(i, el("span", "", t)); return l; }), mel = el("p", "post-fehler"), r = el("div", "btn-row"); mel.setAttribute("role", "alert");
      r.append(knopf("⚠ Jetzt melden", () => {
        const x = wahl.map((l) => l.firstChild).filter((i) => i.checked).map((i) => i.value); if (!x.length) { mel.textContent = T("Kreuze mindestens einen Grund an."); return; }
        if (m.statt) return sage(m.statt);
        if (!m.falsch) { fehler(m); return sage(m.echt || "Diese Mail ist echt. Du kannst sie behalten."); }
        const nein = x.find((k) => !m.falsch.ja.includes(k) && !(m.falsch.egal || []).includes(k));
        if (nein) { fehler(m); mel.textContent = `${T("Das stimmt bei dieser Mail nicht:")} „${T(zeichen[nein])}“ ${T("Lies sie noch einmal genau.")}`; return; }
        if (!x.some((k) => m.falsch.ja.includes(k))) { mel.textContent = T("Es gibt noch ein deutlicheres Zeichen. Lies die Mail noch einmal genau."); return; }
        const mehr = m.falsch.ja.filter((k) => !x.includes(k)).map((k) => T(zeichen[k]));
        ["ein", "muell"].forEach((k) => { ordner[k] = ordner[k].filter((y) => y !== m); }); ordner.spam.unshift(m); mail = null; if (gelesen === m) gelesen = null;
        melde.textContent = `✔ ${T("Gemeldet. Die Mail liegt jetzt im Ordner „Spam“.")}${mehr.length ? ` ${T("Dazu kommt noch:")} ${mehr.join(" ")}` : ""}`; melde.classList.remove("da"); erledigt(m, "falsch");
        if (jetzt(m) && !auftraege()[nr].wahl && !auftraege()[nr].regeln && !auftraege()[nr].faelle) melde.textContent += " " + T(auftraege()[nr].post(z).some((y, k) => y.falsch && !getan.has("falsch" + k)) ? "Im Posteingang liegt noch eine falsche Mail." : "Jetzt fehlt noch der Anhang, der sicher ist. Öffne ihn.");
        zeichne(); box.scrollIntoView({ block: "start" });
      }), zu("Abbrechen"));
      const h = el("p"); h.append(el("b", "", "Was ist an dieser Mail verdächtig?")); kasten(h, el("p", "post-klein", "Kreuze alles an, was du siehst."), ...wahl, mel, r);
    }
    function oeffnen(m, was, x) {
      const r = el("div", "btn-row"), p = el("p"); p.textContent = was === "link" ? `${T("Hinter dem Link steckt diese Adresse:")} ${x.ziel}` : `${T("Datei öffnen?")} ${x.name}`;
      r.append(knopf("Öffnen", () => {
        if (m.falsch) { fehler(m); return sage(was === "link" ? "Zum Glück ist das hier nur eine Übung. In echt siehst du jetzt eine nachgemachte Seite. Tippst du dort dein Passwort ein, haben es die Betrüger." : "Zum Glück ist das hier nur eine Übung. In echt kann in so einer Datei ein Virus stecken. Er startet beim Öffnen."); }
        if (jetzt(m)) melde.textContent = ""; erledigt(m, "auf"); sage(x.zeigt || "Alles in Ordnung. Hier ist nichts Gefährliches.");
      }), zu("Nicht öffnen")); kasten(p, r);
    }

    /* ---------- Ordner, Liste, Lesen ---------- */
    function zeichne() {
      seiten.innerHTML = ""; const neu = ordner.ein.filter((m) => m.neu).length; zahnrad.hidden = !buero();
      Object.keys(ordner).filter((k) => k !== "spam" || ordner.spam.length || module.some((x) => x.melden) || pruefen()).forEach((k) => { const b = el("button", k === offen ? "an" : ""); b.type = "button"; b.append(el("span", "", NAMEN[k])); const n = k === "ein" ? neu : k === "entwurf" ? ordner.entwurf.length : 0; if (n) b.append(el("i", "", String(n)));
        if (k === offen) b.setAttribute("aria-current", "true"); b.addEventListener("click", () => { if (schreiben) entwurfSichern(); einst = false; offen = k; mail = null; zeichne(); }); seiten.append(b); });
      liste.innerHTML = "";
      if (!ordner[offen].length) liste.append(el("p", "post-leer", "Hier ist nichts."));
      ordner[offen].forEach((m) => { const b = el("button", "post-zeile" + (m.neu ? " neu" : "") + (m === mail ? " an" : "")); b.type = "button";
        const wer = offen === "ein" || (offen === "muell" && m.wer !== undefined) || offen === "spam" ? m.name : `${T("An")}: ${m.anText || "…"}`; b.append(el("b", "", wer), el("small", "", m.zeit), el("span", "", m.betreff || "(kein Betreff)")); if (m.neu) b.append(el("em", "", "neu"));
        b.addEventListener("click", () => { if (schreiben) entwurfSichern(); einst = false; if (offen === "entwurf") { ordner.entwurf = ordner.entwurf.filter((x) => x !== m); verfassen(m.art, m.quelle, m); return; } mail = m; m.neu = false; if (offen === "ein") gelesen = m; if (!gesehen && jetzt(m) && !m.kopf) { gesehen = true; if (auftraege()[nr].wahl) zeigeAuftrag(); } zeichne(); lese.focus({ preventScroll: true }); if (schmal()) huelle.scrollIntoView({ block: "start" }); }); liste.append(b); });
      if (!schreiben && !einst) lesen();
      huelle.classList.toggle("tief", !!(mail || schreiben || einst));
    }
    const zurueck = () => { const b = knopf("← Zur Liste", () => { if (schreiben) entwurfSichern(); einst = false; mail = null; zeichne(); }, true); b.classList.add("post-zurueck"); return b; };
    function lesen() {
      lese.innerHTML = ""; lese.tabIndex = -1;
      if (!mail) { lese.append(el("p", "post-leer", "Tippe links auf eine E-Mail, um sie zu lesen.")); return; }
      const m = mail, h = el("h4", "", m.betreff || "(kein Betreff)"); lese.append(zurueck(), h);
      const dl = el("dl", "post-daten"), zeile = (k, v) => { dl.append(el("dt", "", k)); const d = el("dd"); d.textContent = v; dl.append(d); };
      if (m.pruef && !m.zeig) { dl.append(el("dt", "", "Von")); const d = el("dd"), b = knopf("Adresse zeigen", () => { m.zeig = true; lesen(); }, true); d.textContent = m.name + " "; d.append(b); dl.append(d); }
      else zeile("Von", `${m.name} <${m.adresse}>`); zeile("An", m.an.join(", ")); if (m.cc.length) zeile("CC", m.cc.join(", ")); if (m.bcc && m.bcc.length) zeile("BCC", m.bcc.join(", ")); zeile("Zeit", `${T("heute")}, ${m.zeit}`);
      lese.append(dl); const t = el("div", "post-text"); t.textContent = voll(m); lese.append(t);
      if (m.wunsch) { const k = el("div", "post-frage"), ja = knopf("Bestätigung senden", () => { m.wunsch = false; lesen(); melde.textContent = T("✔ Bestätigung gesendet. Die andere Person weiß jetzt, dass du die Mail geöffnet hast."); }), nein = knopf("Nicht senden", () => { m.wunsch = false; lesen(); melde.textContent = T("Keine Bestätigung gesendet. Das darfst du selbst entscheiden."); }, true), br = el("div", "btn-row"); melde.classList.remove("da"); br.append(ja, nein); k.append(el("p", "", "Diese Mail bittet um eine Lesebestätigung."), br); lese.append(k); }
      if (m.link) { const b = el("button", "post-link", m.link.text); b.type = "button"; b.addEventListener("click", () => oeffnen(m, "link", m.link)); lese.append(b); }
      if (m.verlauf) lese.append(verlaufKasten(m.verlauf, offen === "ein" ? "Frühere Nachrichten" : ""));
      if (m.anhang.length) { const a = el("ul", "post-anhang"); m.anhang.forEach((x) => { const li = el("li"); if (m.pruef) li.append(knopf(`📎 ${x.name} (${gross(x.kb)})`, () => oeffnen(m, "anhang", x), true)); else li.textContent = `📎 ${x.name} (${gross(x.kb)})`; a.append(li); }); lese.append(a); }
      const r = el("div", "btn-row");
      if (offen === "muell" && m.pruef && m.falsch) r.append(knopf("⚠ Melden", () => melden(m)));
      if (offen === "muell" || offen === "spam") r.append(knopf("Zurückholen", () => { ordner[offen] = ordner[offen].filter((x) => x !== m); ordner[m.wer !== undefined ? "ein" : "aus"].unshift(m); mail = null; zeichne(); }));
      else {
        if (offen === "ein" && m.wer) { r.append(knopf("↩ Antworten", () => verfassen("antwort", m))); if (mitCC()) r.append(knopf("↩↩ Allen antworten", () => verfassen("allen", m), true)); }
        if (offen === "aus") r.append(knopf("✎ Noch einmal bearbeiten", () => verfassen(m.art, m.quelle, m)));
        if (offen === "ein" && m.pruef) r.append(knopf("⚠ Melden", () => melden(m), true));
        if (m.kopf) r.append(knopf("🔎 Kopfzeilen anzeigen", () => kopfzeilen(m), true));
        r.append(knopf("↪ Weiterleiten", () => verfassen("weiter", m), true), knopf("🗑 Löschen", () => { ordner[offen] = ordner[offen].filter((x) => x !== m); ordner.muell.unshift(m); mail = null; if (m.pruef && m.falsch && jetzt(m)) { melde.textContent = T("Löschen ist nicht falsch. Hier sollst du die Mail aber melden. Sie liegt im Papierkorb, dort kannst du sie noch melden."); melde.classList.remove("da"); } zeichne(); }, true));
      }
      lese.append(r);
    }
    function kopfzeilen(m) {
      const p = el("pre", "post-kopfzeilen"), e = el("ul"), b = knopf("Wichtige Zeilen markieren", () => { const an = p.classList.toggle("markiert"); e.hidden = !an; b.textContent = T(an ? "Alles gleich zeigen" : "Wichtige Zeilen markieren"); }), r = el("div", "btn-row"); p.tabIndex = 0; e.hidden = true; const schon = new Set();
      m.kopf.forEach(([zl, sinn]) => { const s = el(sinn ? "mark" : "span"); s.textContent = zl + "\n"; p.append(s); if (sinn && !schon.has(sinn)) { schon.add(sinn); const li = el("li"); li.append(el("b", "", zl.split(":")[0] + ": "), document.createTextNode(T(sinn))); e.append(li); } });
      r.append(b, zu()); kasten(p, e, r); if (!gesehen && jetzt(m)) { gesehen = true; zeigeAuftrag(); }
    }
    function einstellungen() {
      if (schreiben) entwurfSichern(); einst = true; mail = null; zeichne(); lese.innerHTML = "";
      const f = el("div", "post-form post-einst"), feld = (name, wert, zl) => { const l = el("label"), t = el("textarea"); t.rows = zl; t.value = wert; l.append(el("span", "", name), t); f.append(l); return t; };
      f.append(zurueck(), el("h4", "", "Einstellungen")); merkzettel(f, ordner.ein.filter((m) => m.ort && m.ort[0] === modul && m.ort[1] === nr).pop());   // die erste Mail des Auftrags: dort stehen die Angaben
      const s = feld("Signatur: Das steht unter jeder Mail", konto.sigE, 6), r1 = el("div", "btn-row"); s.addEventListener("input", () => { konto.sigE = s.value; });
      r1.append(knopf("Signatur speichern", () => { konto.sig = s.value.trim(); melde.classList.remove("da"); melde.textContent = T(konto.sig ? "✔ Signatur gespeichert. Sie steht ab jetzt unter jeder neuen Mail." : "Die Signatur ist leer."); box.scrollIntoView({ block: "start" }); })); f.append(r1);
      const n = feld("Abwesenheitsnotiz: Das antwortet dein Postfach von selbst", konto.notiz, 7), r2 = el("div", "btn-row"), st = el("p", "post-klein", konto.an ? "Die Notiz ist eingeschaltet." : "Die Notiz ist ausgeschaltet."); n.addEventListener("input", () => { konto.notiz = n.value; });
      r2.append(knopf("Speichern und einschalten", () => {
        melde.classList.remove("da"); if (!n.value.trim()) { melde.textContent = T("Die Notiz ist leer. Schreib zuerst einen Text."); box.scrollIntoView({ block: "start" }); return; }
        konto.an = true; einst = false; const a = auftraege()[nr]; melde.textContent = T("✔ Abwesenheitsnotiz eingeschaltet."); zeichne(); box.scrollIntoView({ block: "start" });
        if (a && a.notiz && !geloest) { const x = a.notiz(z), n0 = nr, mo = modul; spaeter([{ k: -1, ...x }], 1100); uhr.push(setTimeout(() => { if (n0 !== nr || mo !== modul || geloest) return; const an = [z.leute[x.von].adresse];
          const m = { id: ++lfd, art: "auto", anText: an[0], name: z.ich.name, adresse: z.ich.adresse, an, cc: [], bcc: [], alle: an, betreff: "Automatische Antwort: " + x.betreff, text: konto.notiz.trim(), sig: konto.sig, anhang: [], zeit: zeit(), verlauf: "" }; ordner.aus.unshift(m); bewerte(m); zeichne(); }, 2300)); }
      }), knopf("Ausschalten", () => { konto.an = false; st.textContent = T("Die Notiz ist ausgeschaltet."); }, true)); f.append(r2, st);
      lese.append(f); if (schmal()) huelle.scrollIntoView({ block: "start" });
    }
    function merkzettel(f, welche) { const m = welche || gelesen; if (!m) return; const d = el("details", "post-merk"); d.open = !schmal(); const s = el("summary"); s.textContent = `${T("Zum Nachlesen")}: ${m.name}, „${m.betreff}“`; const q = el("div", "post-text"); q.textContent = m.text; d.append(s, q); f.append(d); }
    function verlaufKasten(v, titel) { const d = el("details", "post-verlauf"); d.open = !titel; d.append(el("summary", "", titel || "Das hängt unten an deiner Mail")); const q = el("blockquote", "post-text"); q.textContent = v; d.append(q); return d; }

    /* ---------- Schreiben ---------- */
    function verfassen(art, quelle, vorlage) {
      if (schreiben) entwurfSichern(); einst = false; if (art === "auto") art = "neu";
      const b0 = quelle ? quelle.betreff.replace(/^((aw|wg|re|fwd?):\s*)+/i, "") : "";
      const v = vorlage || { anText: art === "antwort" ? quelle.antwortAn || quelle.adresse : art === "allen" ? [quelle.adresse, ...quelle.an, ...quelle.cc].filter((x, i, a) => x !== z.ich.adresse && a.indexOf(x) === i).join(", ") : "", ccText: "", bccText: "",
        betreff: art === "neu" ? "" : (art === "weiter" ? "WG: " : "AW: ") + b0, text: "", anhang: art === "weiter" ? [...quelle.anhang] : [] };
      const verlauf = art !== "neu" && quelle ? zitat(quelle) : "";
      mail = null; lese.innerHTML = "";
      const f = el("form", "post-form"); f.noValidate = true;
      const feld = (name, wert, hilfe) => { const l = el("label"), i = el("input"); i.type = "text"; i.autocomplete = "off"; i.autocapitalize = "off"; i.spellcheck = false; i.value = wert || ""; if (hilfe) i.placeholder = T(hilfe); l.append(el("span", "", name), i); f.append(l); return i; };
      f.append(zurueck(), el("h4", "", { neu: "Neue E-Mail", antwort: "Antworten", allen: "Allen antworten", weiter: "Weiterleiten" }[art]));
      if (gelesen !== quelle && art !== "weiter") merkzettel(f);
      const an = feld("An", v.anText, "E-Mail-Adresse"); let ziel = an;
      if (bekannt.size && art !== "antwort") { const c = el("div", "post-chips"); [...bekannt].forEach((k) => { const l = z.leute[k]; c.append(Object.assign(knopf("+ " + l.name, () => { const f = ziel, da = teile(f.value); if (!da.includes(l.adresse)) f.value = [...da, l.adresse].join(", "); f.focus(); }, true), { title: l.adresse })); }); if (!(auftraege()[nr] || {}).tippen) { if (mitCC()) f.append(el("p", "post-klein", "Tippe zuerst in „An“, „CC“ oder „BCC“, dann auf einen Namen.")); f.append(c); } }
      if (K && art !== "antwort") { const d = el("details", "post-buch"); d.append(el("summary", "", "📒 Adressbuch der Klasse")); const c = el("div", "post-chips"); d.append(el("p", "post-klein", "Tippe zuerst in ein Adressfeld, dann auf einen Namen."), c);
        const fuelle = () => { c.innerHTML = ""; const l = K.liste(); if (!l.length) c.append(el("p", "post-leer", "Noch ist niemand anderes da.")); l.forEach((l) => c.append(knopf("+ " + l.name, () => { const da = teile(ziel.value); if (!da.includes(l.adresse)) ziel.value = [...da, l.adresse].join(", "); }, true))); };
        d.addEventListener("toggle", fuelle); fuelle(); f.append(d); }
      const cc = mitCC() ? feld("CC", v.ccText) : null, bcc = mitCC() ? feld("BCC", v.bccText) : null; [an, cc, bcc].forEach((x) => x && x.addEventListener("focus", () => { ziel = x; }));
      const be = feld("Betreff", v.betreff); be.autocapitalize = "sentences"; be.spellcheck = true;
      const l = el("label"), t = el("textarea"); t.rows = 9; t.value = v.text; l.append(el("span", "", "Text"), t); f.append(l);
      if (konto.sig && buero()) { const d = el("div", "post-sig"); d.append(el("small", "", "Deine Signatur, sie kommt von selbst dazu:")); const q = el("div", "post-text"); q.textContent = konto.sig; d.append(q); f.append(d); }
      const haken = {}; if (buero()) { const d = el("div", "post-haken"); [["lesen", "Lesebestätigung anfordern"], ["zustell", "Übermittlungsbestätigung anfordern"]].forEach(([k, n]) => { const l = el("label"), i = el("input"); i.type = "checkbox"; i.checked = !!v[k]; haken[k] = i; l.append(i, el("span", "", n)); d.append(l); }); f.append(d); }
      const anhang = [...(v.anhang || [])], ah = el("div", "post-anhang");
      if (dateien() || anhang.length) {
        const male = () => { ah.innerHTML = ""; anhang.forEach((x) => { const s = el("span"); s.textContent = `📎 ${x.name} (${gross(x.kb)}) `; if (x.klein) s.append(knopf("Bild verkleinern", () => { anhang.splice(anhang.indexOf(x), 1, x.klein); male(); }, true)); s.append(knopf("✕", () => { anhang.splice(anhang.indexOf(x), 1); male(); }, true)); ah.append(s); });
          if (dateien()) { const d = el("details"); d.append(el("summary", "", "📎 Datei anhängen")); dateien().filter((x) => !anhang.includes(x)).forEach((x) => d.append(knopf(`${x.name} (${gross(x.kb)})`, () => { anhang.push(x); male(); }, true))); ah.append(d); } };
        male(); f.append(ah);
      }
      if (verlauf) f.append(verlaufKasten(verlauf));
      const mel = el("div", "post-fehler"); mel.setAttribute("role", "alert");
      const r = el("div", "btn-row"), senden = el("button", "btn", "Senden ➤"); senden.type = "submit"; r.append(senden, knopf("Verwerfen", () => { schreiben = null; zeichne(); }, true)); f.append(mel, r);
      const stand = () => ({ art, quelle, anText: an.value.trim(), ccText: cc ? cc.value.trim() : "", bccText: bcc ? bcc.value.trim() : "", betreff: be.value.trim(), text: t.value.trim(), sig: buero() ? konto.sig : "", lesen: !!(haken.lesen && haken.lesen.checked), zustell: !!(haken.zustell && haken.zustell.checked), anhang: [...anhang], zeit: zeit() });
      const anfang = JSON.stringify([an.value, be.value, t.value]);
      schreiben = { stand, leer: () => !vorlage && JSON.stringify([an.value, be.value, t.value]) === anfang };
      const ab = (trotz) => {
        const s = stand(), A = teile(s.anText), C = teile(s.ccText), D = teile(s.bccText); mel.innerHTML = "";
        const halt = (x, feld) => { const p = el("p"); p.textContent = T(x); mel.append(p); if (feld) feld.focus(); };
        if (!A.length && !C.length && !D.length) return halt("Trag ein, an wen die E-Mail gehen soll.", an);
        const kaputt = [...A, ...C, ...D].find((x) => !/^[^\s@,;]+@[^\s@,;]+\.[a-z]{2,}$/i.test(x));
        if (kaputt) return halt(`„${kaputt}“ ${T(/\s/.test(kaputt) ? "kann keine Adresse sein: In einer Adresse gibt es keine Leerzeichen. Zwischen zwei Adressen steht ein Komma." : "ist keine vollständige E-Mail-Adresse.")}`, an);
        if (!s.betreff && !trotz) { halt("Der Betreff ist leer. Trotzdem senden?"); mel.append(knopf("Betreff ergänzen", () => { mel.innerHTML = ""; be.focus(); }), knopf("Ohne Betreff senden", () => ab(true), true)); return; }
        const m = { id: ++lfd, ...s, name: z.ich.name, adresse: z.ich.adresse, an: A, cc: C, bcc: D, alle: [...A, ...C, ...D], verlauf };
        ordner.aus.unshift(m); schreiben = null; offen = "ein"; melde.textContent = "✔ " + T("Gesendet."); melde.classList.remove("da"); bewerte(m); zeichne(); box.scrollIntoView({ block: "start" });
      };
      f.addEventListener("submit", (e) => { e.preventDefault(); ab(false); });
      lese.append(f); zeichne(); (art === "neu" || art === "weiter" ? an : t).focus({ preventScroll: true });
      if (schmal()) huelle.scrollIntoView({ block: "start" });
    }
    const teile = (s) => s.split(/[,;]/).map((x) => x.trim().toLowerCase().replace(/^.*<(.+)>$/, "$1")).filter(Boolean);
    function entwurfSichern() { if (!schreiben.leer()) { const s = schreiben.stand(); ordner.entwurf.unshift(s); melde.textContent = T("Deine angefangene Mail liegt jetzt unter „Entwürfe“."); melde.classList.remove("da"); } schreiben = null; }

    function sichern() {
      const t = [...ordner.aus].reverse().map((m) => `${T("Von")}: ${m.adresse}\n${T("An")}: ${m.an.join(", ")}${m.cc.length ? "\nCC: " + m.cc.join(", ") : ""}\n${T("Betreff")}: ${m.betreff}\n${T("Zeit")}: ${m.zeit}\n\n${voll(m)}\n`).join("\n----------------------------------------\n\n");
      const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([t.replace(/\n/g, "\r\n")], { type: "text/plain;charset=utf-8" })); a.download = "meine-mails.txt"; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
    function einwerfen(m) {
      ordner.ein.unshift({ id: ++lfd, name: m.name, adresse: m.adresse, an: m.an || [], cc: m.cc || [], betreff: m.betreff, text: m.text, anhang: m.anhang || [], zeit: m.zeit || zeit(), neu: true, wer: m.amt ? null : "klasse", verlauf: m.verlauf, netz: m.netz });
      melde.textContent = `✉ ${T("Neue E-Mail von")} ${m.name}: ${m.betreff}`; melde.classList.add("da"); zeichne();
    }
    function entfernen(netz) { ["ein", "muell"].forEach((k) => { ordner[k] = ordner[k].filter((m) => m.netz !== netz); }); if (mail && mail.netz === netz) mail = null; if (gelesen && gelesen.netz === netz) gelesen = null; zeichne(); }
    function setze(neu) { module = neu; if (modul && !neu.includes(modul) || !modul && neu.length) { darfWeg(); modul = neu[0]; auftrag(modul ? 0 : -1); } else zeigeAuftrag(); }
    window.addEventListener("beforeunload", (e) => { if (box.isConnected && z.ich && !K && !box.classList.contains("fertig") && ordner.aus.length) e.preventDefault(); });
    return { einwerfen, entfernen, module: setze, frisch: zeichne };
  }
  window.Post = { start, regel, adr };
})();
