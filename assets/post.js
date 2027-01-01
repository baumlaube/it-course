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
   Post.regel: fertige Prüfungen für Anrede, Gruß, Betreff. Tolerant: lieber eine schwache Mail durchlassen als eine gute abweisen.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const T = (x) => (window.T ? window.T(x) : x);
  const el = (tag, kl, text) => { const e = document.createElement(tag); if (kl) e.className = kl; if (text != null) e.textContent = T(text); return e; };
  const knopf = (text, tu, zweit) => { const b = el("button", "btn" + (zweit ? " secondary" : ""), text); b.type = "button"; b.addEventListener("click", tu); return b; };
  const zeit = () => new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  const adr = (name, domain) => name.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss").replace(/\s+/g, ".") + "@" + domain;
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

  function start(box, o) {
    const K = o.klasse; let module = o.module || [{ auftraege: o.auftraege }], modul = module[0]; const farben = new Map();
    const auftraege = () => (modul ? modul.auftraege : []), farbe = () => { if (!farben.has(modul)) farben.set(modul, auftraege().map(() => "")); return farben.get(modul); };
    box.classList.add("post", "schrittweise");
    const ordner = { ein: [], aus: [], entwurf: [], muell: [] };
    const NAMEN = { ein: "Posteingang", aus: "Gesendet", entwurf: "Entwürfe", muell: "Papierkorb" };
    const z = { ich: null, leute: o.leute, gemerkt: {}, vor: null };
    let nr = -1, offen = "ein", mail = null, lfd = 0, gelesen = null, fehl = {}, versuche = 0, uhr = [], schreiben = null, geloest = false;
    const bekannt = new Set();
    let leiste, seiten, liste, lese, melde, huelle;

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
      kopf.append(el("span", "post-ich", `${z.ich.name} · ${z.ich.adresse}`), knopf("✎ Neue E-Mail", () => verfassen("neu")));
      seiten = el("nav", "post-ordner"); seiten.setAttribute("aria-label", T("Ordner")); liste = el("div", "post-liste"); lese = el("div", "post-lese");
      const drei = el("div", "post-drei"); drei.append(seiten, liste, lese); huelle.append(kopf, drei);
      box.append(leiste, melde, huelle); auftrag(auftraege().length ? 0 : -1);
    }

    /* ---------- Aufträge ---------- */
    function auftrag(i) {
      uhr.forEach(clearTimeout); uhr = []; nr = i; fehl = {}; versuche = 0; geloest = false;
      const a = auftraege()[i]; ((a && a.kennt) || []).forEach((k) => bekannt.add(k)); zeigeAuftrag();
      const p = (a && a.post ? a.post(z) : []); if (p.length) spaeter(p, i ? 900 : 300); zeichne();
    }
    function zeigeAuftrag(tipp) {
      const a = auftraege()[nr]; leiste.innerHTML = "";
      if (K) K.stand({ modul: modul ? modul.nr : 0, nr, titel: a ? a.titel : "", farben: [...farbe()], versuche, geloest });
      if (module.length > 1) { const w = el("div", "post-module"); module.forEach((x) => { const b = knopf(`${T("Modul")} ${x.nr}: ${T(x.titel)}`, () => { if (x !== modul && darfWeg()) { modul = x; auftrag(0); } }, x !== modul); if (x === modul) b.setAttribute("aria-current", "true"); w.append(b); }); leiste.append(w); }
      if (!a) { leiste.append(el("h3", "", "Klassenpost"), el("p", "post-tun", "Schreib den anderen Postfächern. Tippe dazu auf „Neue E-Mail“ und öffne das Adressbuch.")); sichernKnopf(); return; }
      const n = el("ol", "post-nummern"); auftraege().forEach((x, i) => { const li = el("li"), b = el("button", farbe()[i] + (i === nr ? " jetzt" : ""), x.stern ? "★" : String(i + 1)); b.type = "button";
        b.setAttribute("aria-label", `${T("Auftrag")} ${i + 1}: ${T(x.titel)}${farbe()[i] ? ", " + T("gelöst") : ""}`); if (i === nr) b.setAttribute("aria-current", "step"); b.addEventListener("click", () => { if (i !== nr && darfWeg()) auftrag(i); }); li.append(b); n.append(li); });
      const h = el("h3", "", a.titel); leiste.append(n, h);
      const t = el("p", "post-tun"); t.innerHTML = T(a.tun); leiste.append(t);
      if (a.erklaert) { const d = el("details", "post-erklaert"); d.open = !versuche && !geloest; d.append(el("summary", "", "Kurz erklärt")); const c = el("div"); c.innerHTML = T(a.erklaert); d.append(c); leiste.append(d); }
      if (tipp) { const p = el("p", "post-tipp"); p.textContent = "💡 " + T(tipp); leiste.append(p); }
      if (geloest) {
        const f = el("p", "post-ok", "✔ Geschafft! Lies noch die Antwort im Posteingang."), r = el("div", "btn-row");
        if (auftraege()[nr + 1]) r.append(knopf(auftraege()[nr + 1].stern ? "★ Freiwilliger Auftrag" : "Nächster Auftrag →", () => { if (darfWeg()) auftrag(nr + 1); }));
        leiste.append(f, r);
      }
      if (a.beispiel && (geloest || versuche >= 3)) { const d = el("details", "post-beispiel"); d.append(el("summary", "", "So könnte die Mail aussehen")); const q = el("blockquote", "post-text"); const b = typeof a.beispiel === "function" ? a.beispiel(z) : a.beispiel; q.textContent = `${T("An")}: ${b.an}\n${T("Betreff")}: ${b.betreff}\n\n${b.text}`; d.append(q); leiste.append(d); }
      sichernKnopf();
    }
    function sichernKnopf() { if (ordner.aus.length) { const s = el("p", "post-klein"); s.append(knopf("Meine gesendeten Mails als Datei speichern", sichern, true)); leiste.append(s); } }
    const zitat = (m) => `${T("Von")}: ${m.name} <${m.adresse}>\n${T("Betreff")}: ${m.betreff}\n\n${m.text}${m.verlauf ? "\n\n" + m.verlauf : ""}`;
    const darfWeg = () => { if (schreiben) entwurfSichern(); return true; };

    function spaeter(mails, ms) {
      const n = nr, mo = modul;
      mails.forEach((m, k) => uhr.push(setTimeout(() => {
        if (n !== nr || mo !== modul) return;
        const wer = z.leute[m.von] || { name: "Postdienst", adresse: "postdienst@" + o.domain };
        ordner.ein.unshift({ id: ++lfd, name: wer.name, adresse: wer.adresse, an: m.an || [z.ich.adresse], cc: m.cc || [], betreff: m.betreff, text: m.text, anhang: m.anhang || [], zeit: zeit(), neu: true, wer: m.von, verlauf: m.verlauf });
        if (m.von) bekannt.add(m.von);
        melde.textContent = `✉ ${T("Neue E-Mail von")} ${wer.name}: ${m.betreff}`; melde.classList.add("da"); zeichne();
      }, ms + k * 1200)));
    }

    function bewerte(m) {
      const a = auftraege()[nr], anKlasse = K ? m.alle.filter(K.kennt) : [];
      if (K) { if (anKlasse.length) K.sende(m); else K.kopie(m); }
      const re = /^(aw|re):/i.test(m.betreff) ? m.betreff : "AW: " + (m.betreff || T("(kein Betreff)"));
      const alt = zitat(m);
      const falsch = m.alle.filter((x) => !Object.values(z.leute).some((l) => l.adresse === x) && !anKlasse.includes(x));
      if (a && !geloest && anKlasse.length < m.alle.length && !(K && falsch.length)) versuche++;   // Post an die Klasse zählt nicht als Versuch
      if (falsch.length) {
        spaeter([{ von: null, betreff: "Nicht zugestellt: " + (m.betreff || T("(kein Betreff)")), text: `Deine E-Mail konnte nicht zugestellt werden.\n\nDiese Adresse gibt es nicht:\n${falsch.join("\n")}\n\nVergleich die Adresse Zeichen für Zeichen. Öffne dann deine Mail unter „Gesendet“ und wähle „Noch einmal bearbeiten“.` }], 1500);
        zeigeAuftrag(); return;
      }
      if (!a || geloest || anKlasse.length === m.alle.length) { zeigeAuftrag(); return; }
      const i = a.regeln.findIndex((r) => !r.ok(m, z));
      if (i >= 0) {
        const r = a.regeln[i]; fehl[i] = (fehl[i] || 0) + 1;
        const von = r.von || Object.keys(z.leute).find((k) => z.leute[k].adresse === m.alle[0]);
        spaeter([{ von, betreff: r.betreff || re, text: typeof r.antwort === "function" ? r.antwort(m, z) : r.antwort, verlauf: alt }], 1700);
        zeigeAuftrag(fehl[i] > 1 ? r.tipp : ""); return;
      }
      geloest = true; farbe()[nr] = versuche === 1 ? "gruen" : "gelb"; spaeter(a.gut(m, z).map((g) => (g.betreff ? g : { betreff: re, verlauf: alt, ...g })), 1700); zeigeAuftrag();
      if (auftraege().every((x, k) => x.stern || farbe()[k]) && !box.classList.contains("fertig")) { box.classList.add("fertig"); box.dispatchEvent(new CustomEvent("fertig", { bubbles: true })); if (o.onDone) o.onDone(); }
    }

    /* ---------- Ordner, Liste, Lesen ---------- */
    function zeichne() {
      seiten.innerHTML = ""; const neu = ordner.ein.filter((m) => m.neu).length;
      Object.keys(ordner).forEach((k) => { const b = el("button", k === offen ? "an" : ""); b.type = "button"; b.append(el("span", "", NAMEN[k])); const n = k === "ein" ? neu : k === "entwurf" ? ordner.entwurf.length : 0; if (n) b.append(el("i", "", String(n)));
        if (k === offen) b.setAttribute("aria-current", "true"); b.addEventListener("click", () => { if (schreiben) entwurfSichern(); offen = k; mail = null; zeichne(); }); seiten.append(b); });
      liste.innerHTML = "";
      if (!ordner[offen].length) liste.append(el("p", "post-leer", "Hier ist nichts."));
      ordner[offen].forEach((m) => { const b = el("button", "post-zeile" + (m.neu ? " neu" : "") + (m === mail ? " an" : "")); b.type = "button";
        const wer = offen === "ein" || (offen === "muell" && m.wer !== undefined) ? m.name : `${T("An")}: ${m.anText || "…"}`; b.append(el("b", "", wer), el("small", "", m.zeit), el("span", "", m.betreff || "(kein Betreff)")); if (m.neu) b.append(el("em", "", "neu"));
        b.addEventListener("click", () => { if (schreiben) entwurfSichern(); if (offen === "entwurf") { ordner.entwurf = ordner.entwurf.filter((x) => x !== m); verfassen(m.art, m.quelle, m); return; } mail = m; m.neu = false; if (offen === "ein") gelesen = m; zeichne(); lese.focus({ preventScroll: true }); if (schmal()) huelle.scrollIntoView({ block: "start" }); }); liste.append(b); });
      if (!schreiben) lesen();
      huelle.classList.toggle("tief", !!(mail || schreiben));
    }
    const zurueck = () => { const b = knopf("← Zur Liste", () => { if (schreiben) entwurfSichern(); mail = null; zeichne(); }, true); b.classList.add("post-zurueck"); return b; };
    function lesen() {
      lese.innerHTML = ""; lese.tabIndex = -1;
      if (!mail) { lese.append(el("p", "post-leer", "Tippe links auf eine E-Mail, um sie zu lesen.")); return; }
      const m = mail, h = el("h4", "", m.betreff || "(kein Betreff)"); lese.append(zurueck(), h);
      const dl = el("dl", "post-daten"), zeile = (k, v) => { dl.append(el("dt", "", k)); const d = el("dd"); d.textContent = v; dl.append(d); };
      zeile("Von", `${m.name} <${m.adresse}>`); zeile("An", m.an.join(", ")); if (m.cc.length) zeile("CC", m.cc.join(", ")); if (m.bcc && m.bcc.length) zeile("BCC", m.bcc.join(", ")); zeile("Zeit", `${T("heute")}, ${m.zeit}`);
      lese.append(dl); const t = el("div", "post-text"); t.textContent = m.text; lese.append(t);
      if (m.verlauf) lese.append(verlaufKasten(m.verlauf, offen === "ein" ? "Frühere Nachrichten" : ""));
      if (m.anhang.length) { const a = el("ul", "post-anhang"); m.anhang.forEach((x) => { const li = el("li"); li.textContent = `📎 ${x.name} (${x.kb} KB)`; a.append(li); }); lese.append(a); }
      const r = el("div", "btn-row");
      if (offen === "muell") r.append(knopf("Zurückholen", () => { ordner.muell = ordner.muell.filter((x) => x !== m); ordner[m.wer !== undefined ? "ein" : "aus"].unshift(m); mail = null; zeichne(); }));
      else {
        if (offen === "ein" && m.wer) { r.append(knopf("↩ Antworten", () => verfassen("antwort", m))); if (o.cc) r.append(knopf("↩↩ Allen antworten", () => verfassen("allen", m), true)); }
        if (offen === "aus") r.append(knopf("✎ Noch einmal bearbeiten", () => verfassen(m.art, m.quelle, m)));
        r.append(knopf("↪ Weiterleiten", () => verfassen("weiter", m), true), knopf("🗑 Löschen", () => { ordner[offen] = ordner[offen].filter((x) => x !== m); ordner.muell.unshift(m); mail = null; zeichne(); }, true));
      }
      lese.append(r);
    }
    function verlaufKasten(v, titel) { const d = el("details", "post-verlauf"); d.open = !titel; d.append(el("summary", "", titel || "Das hängt unten an deiner Mail")); const q = el("blockquote", "post-text"); q.textContent = v; d.append(q); return d; }

    /* ---------- Schreiben ---------- */
    function verfassen(art, quelle, vorlage) {
      if (schreiben) entwurfSichern();
      const b0 = quelle ? quelle.betreff.replace(/^((aw|wg|re|fwd?):\s*)+/i, "") : "";
      const v = vorlage || { anText: art === "antwort" ? quelle.adresse : art === "allen" ? [quelle.adresse, ...quelle.an, ...quelle.cc].filter((x, i, a) => x !== z.ich.adresse && a.indexOf(x) === i).join(", ") : "", ccText: "", bccText: "",
        betreff: art === "neu" ? "" : (art === "weiter" ? "WG: " : "AW: ") + b0, text: "", anhang: art === "weiter" ? [...quelle.anhang] : [] };
      const verlauf = art !== "neu" && quelle ? zitat(quelle) : "";
      mail = null; lese.innerHTML = "";
      const f = el("form", "post-form"); f.noValidate = true;
      const feld = (name, wert, hilfe) => { const l = el("label"), i = el("input"); i.type = "text"; i.autocomplete = "off"; i.autocapitalize = "off"; i.spellcheck = false; i.value = wert || ""; if (hilfe) i.placeholder = T(hilfe); l.append(el("span", "", name), i); f.append(l); return i; };
      f.append(zurueck(), el("h4", "", { neu: "Neue E-Mail", antwort: "Antworten", allen: "Allen antworten", weiter: "Weiterleiten" }[art]));
      if (gelesen && gelesen !== quelle && art !== "weiter") { const d = el("details", "post-merk"); d.open = !schmal(); const s = el("summary"); s.textContent = `${T("Zum Nachlesen")}: ${gelesen.name}, „${gelesen.betreff}“`; const q = el("div", "post-text"); q.textContent = gelesen.text; d.append(s, q); f.append(d); }
      const an = feld("An", v.anText, "E-Mail-Adresse"); let ziel = an;
      if (bekannt.size && art !== "antwort") { const c = el("div", "post-chips"); [...bekannt].forEach((k) => { const l = z.leute[k]; c.append(Object.assign(knopf("+ " + l.name, () => { const da = teile(an.value); if (!da.includes(l.adresse)) an.value = [...da, l.adresse].join(", "); an.focus(); }, true), { title: l.adresse })); }); if (!(auftraege()[nr] || {}).tippen) f.append(c); }
      if (K && art !== "antwort") { const d = el("details", "post-buch"); d.append(el("summary", "", "📒 Adressbuch der Klasse")); const c = el("div", "post-chips"); d.append(el("p", "post-klein", "Tippe zuerst in ein Adressfeld, dann auf einen Namen."), c);
        const fuelle = () => { c.innerHTML = ""; const l = K.liste(); if (!l.length) c.append(el("p", "post-leer", "Noch ist niemand anderes da.")); l.forEach((l) => c.append(knopf("+ " + l.name, () => { const da = teile(ziel.value); if (!da.includes(l.adresse)) ziel.value = [...da, l.adresse].join(", "); }, true))); };
        d.addEventListener("toggle", fuelle); fuelle(); f.append(d); }
      const cc = o.cc ? feld("CC", v.ccText) : null, bcc = o.cc ? feld("BCC", v.bccText) : null; [an, cc, bcc].forEach((x) => x && x.addEventListener("focus", () => { ziel = x; }));
      const be = feld("Betreff", v.betreff); be.autocapitalize = "sentences"; be.spellcheck = true;
      const l = el("label"), t = el("textarea"); t.rows = 9; t.value = v.text; l.append(el("span", "", "Text"), t); f.append(l);
      const anhang = [...(v.anhang || [])], ah = el("div", "post-anhang");
      if (o.anhaenge || anhang.length) {
        const male = () => { ah.innerHTML = ""; anhang.forEach((x) => { const s = el("span"); s.textContent = `📎 ${x.name} (${x.kb} KB) `; s.append(knopf("✕", () => { anhang.splice(anhang.indexOf(x), 1); male(); }, true)); ah.append(s); });
          if (o.anhaenge) { const d = el("details"); d.append(el("summary", "", "📎 Datei anhängen")); o.anhaenge.filter((x) => !anhang.includes(x)).forEach((x) => d.append(knopf(`${x.name} (${x.kb} KB)`, () => { anhang.push(x); male(); }, true))); ah.append(d); } };
        male(); f.append(ah);
      }
      if (verlauf) f.append(verlaufKasten(verlauf));
      const mel = el("div", "post-fehler"); mel.setAttribute("role", "alert");
      const r = el("div", "btn-row"), senden = el("button", "btn", "Senden ➤"); senden.type = "submit"; r.append(senden, knopf("Verwerfen", () => { schreiben = null; zeichne(); }, true)); f.append(mel, r);
      const stand = () => ({ art, quelle, anText: an.value.trim(), ccText: cc ? cc.value.trim() : "", bccText: bcc ? bcc.value.trim() : "", betreff: be.value.trim(), text: t.value.trim(), anhang: [...anhang], zeit: zeit() });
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
      const t = [...ordner.aus].reverse().map((m) => `${T("Von")}: ${m.adresse}\n${T("An")}: ${m.an.join(", ")}${m.cc.length ? "\nCC: " + m.cc.join(", ") : ""}\n${T("Betreff")}: ${m.betreff}\n${T("Zeit")}: ${m.zeit}\n\n${m.text}\n`).join("\n----------------------------------------\n\n");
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
