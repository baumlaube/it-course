/* Klassenpost, Seite der Lehrkraft: das Postamt. Alles liegt nur im Speicher dieses Fensters.
   KlassenpostAmt.start(el, { relay, adresse: "it…/klassenpost", domain, postfaecher: [Name, …], module: [{ nr, titel, fertig, kann: ["cc", "anhang"] }], vorlagen: [{ titel, text, betreff }] })
   Protokoll siehe klassenpost.js. Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const KP = window.Klassenpost;
  const el = (tag, kl, text) => { const e = document.createElement(tag); if (kl) e.className = kl; if (text != null) e.textContent = text; return e; };
  const knopf = (text, tu, zweit) => { const b = el("button", "btn" + (zweit ? " secondary" : ""), text); b.type = "button"; b.addEventListener("click", tu); return b; };
  const zeit = () => new Date().toLocaleTimeString("de-DE", { hour: "2-digit", minute: "2-digit" });
  const kurz = (x, n) => String(x == null ? "" : x).slice(0, n);
  const FUNKTIONEN = [["schreiben", "Schüler dürfen sich gegenseitig schreiben"], ["cc", "CC, BCC und „Allen antworten“"], ["anhang", "Dateien anhängen (nur gespielt, es wird nichts hochgeladen)"]];
  const WEG = 100000;           // so lange ohne Lebenszeichen gilt ein Postfach als getrennt

  function start(box, o) {
    KP.relay(o.relay);
    const LEHRER = { name: "Deine Lehrkraft", adresse: "lehrkraft@" + o.domain };
    const ein = { module: [], schreiben: true, cc: false, anhang: false };
    const faecher = new Map(), boxen = new Map(), mails = [], kennung = new Set();   // Postfächer nach Adresse, Verbindungen nach Nummer
    let raum, hub, ich, leitung, lfd = 0, gewaehlt = null, offen = null, leuteNeu = false, aktiv = 0, laeuft = false, stelle = null;
    o.postfaecher.forEach((n) => { const a = window.Post.adr(n, o.domain); faecher.set(a, { name: n, adresse: a, box: null, stand: null, will: null, post: [] }); });

    formular();

    /* ---------- Vor der Stunde ---------- */
    function schalter(liste, tu) {
      const f = el("fieldset", "kp-schalter"); f.append(el("legend", "", "Module"));
      const alle = {};
      const haken = (text, an, aus, tun, name) => { const l = el("label"), i = el("input"); i.type = "checkbox"; i.checked = an; i.disabled = aus; i.addEventListener("change", () => tun(i.checked)); l.append(i, el("span", "", text)); if (name) alle[name] = i; return l; };
      o.module.forEach((m) => f.append(haken(`${m.name || "Modul " + m.nr}: ${m.titel}${m.fertig ? "" : " (noch nicht fertig)"}`, ein.module.includes(m.nr), !m.fertig, (an) => {
        ein.module = o.module.filter((x) => (x.nr === m.nr ? an : ein.module.includes(x.nr))).map((x) => x.nr);
        if (an) (m.kann || []).forEach((k) => { ein[k] = true; alle[k].checked = true; });
        tu(); })));
      const g = el("fieldset", "kp-schalter"); g.append(el("legend", "", "Funktionen"));
      FUNKTIONEN.forEach(([k, t]) => g.append(haken(t, ein[k], false, (an) => { ein[k] = an; tu(); }, k)));
      liste.append(f, g);
    }
    function formular(meldung) {
      box.innerHTML = ""; const f = el("form", "kp-start"); f.append(el("h2", "", "Stunde öffnen"));
      ein.module = ein.module.length ? ein.module : o.module.filter((m) => m.fertig).slice(0, 1).map((m) => m.nr); schalter(f, () => {});
      const l = el("label", "kp-pw"), p = el("input"); p.type = "password"; p.autocomplete = "off"; l.append(el("span", "", "Passwort"), p);
      const b = el("button", "btn", "Stunde öffnen"); b.type = "submit"; const mel = el("p", "kp-fehler", meldung || ""); mel.setAttribute("role", "alert");
      f.append(l, mel, b); box.append(f);
      if (!KP.geht) { mel.textContent = "Dieser Browser kann nicht verschlüsseln. Bitte einen aktuellen Browser benutzen."; b.disabled = true; }
      f.addEventListener("submit", async (e) => {
        e.preventDefault(); mel.textContent = "Einen Moment …"; b.disabled = true;
        try { await oeffnen(p.value); p.value = ""; } catch (x) {
          b.disabled = false; mel.textContent = { 0: "Keine Verbindung. Ist das Internet da?", 403: "Das Passwort stimmt nicht.", 404: "Die Klassenpost ist hier nicht eingerichtet.", 429: "Es laufen gerade zu viele Stunden gleichzeitig.", 503: "Die Klassenpost ist hier noch nicht eingerichtet: Es fehlt das Passwort auf dem Server." }[x && x.status] || "Das hat nicht geklappt. Bitte noch einmal versuchen."; if (!x || x.status === undefined) console.error(x); }
      });
    }
    async function oeffnen(pw) {
      const kopf = /^[\x20-\x7e]*$/.test(pw) ? pw : unescape(encodeURIComponent(pw));   // Umlaute im Passwort: als UTF-8-Bytes in die Kopfzeile
      hub = KP.zufall(); ich = await KP.paar(); const code = KP.neuerCode(); raum = { code, ...(await KP.vomCode(code)) };
      await KP.ruf({ a: "auf", r: raum.raum, h: hub }, await KP.zu(raum.key, { pub: ich.pub }), { "X-PW": kopf });
      leitung = KP.leitung({ q: { r: raum.raum, h: hub }, pause: () => (Date.now() - aktiv < 60000 ? 1000 : 2000), paket,
        schicke: async (l) => KP.ruf({ a: "teil", r: raum.raum, h: hub }, JSON.stringify(await Promise.all(l.map(async (x) => ({ b: x.box, t: await KP.zu(x.key, x.o) }))))),
        lage: (w) => { if (w === "ende") { laeuft = false; formular("Die Verbindung war zu lange weg. Der Server hat die Stunde gelöscht. Bitte neu öffnen."); } else netz(w === "gut"); } });
      laeuft = true; bauen();
    }
    window.addEventListener("beforeunload", (e) => { if (laeuft) e.preventDefault(); });

    /* ---------- Postamt ---------- */
    const an = (v, x) => { if (v) leitung.rein({ box: v.box, key: v.key, o: x }); };
    const allen = (x) => faecher.forEach((f) => an(f.box, x));
    const da = (f) => !!f.box && Date.now() - f.box.zuletzt < WEG;
    const freie = () => [...faecher.values()].filter((f) => !f.box && !f.will).map((f) => f.name);
    async function paket(text) {
      const j = JSON.parse(text); aktiv = Date.now();
      if (j.neu) { const n = await KP.auf(raum.key, j.neu); if (!/^[0-9a-f]{32}$/.test(n.box)) return; let v = boxen.get(n.box);
        if (!v) { if (boxen.size > 300) return; v = { box: n.box, key: await KP.gemeinsam(ich, n.pub), zuletzt: Date.now(), fach: null }; boxen.set(n.box, v); }
        an(v, { art: "frei", liste: freie(), belegt: belegte() }); return; }
      const v = boxen.get(j.von); if (!v) return; const m = await KP.auf(v.key, j.t); v.zuletzt = Date.now();
      const k = v.box + m.id; if (kennung.has(k)) return; kennung.add(k);            // doppelt geschickt, weil das Netz kurz weg war
      const f = v.fach;
      if (m.art === "nimm") nimm(v, String(m.name), !!m.zurueck); else if (!f) return;
      else if (m.art === "stand") { f.stand = { modul: +m.s.modul || 0, nr: +m.s.nr, titel: kurz(m.s.titel, 80), farben: (Array.isArray(m.s.farben) ? m.s.farben : []).slice(0, 12).map((x) => (["gruen", "gelb"].includes(x) ? x : "")), versuche: +m.s.versuche || 0, geloest: !!m.s.geloest }; }
      else if (m.art === "mail" || m.art === "kopie") annehmen(f, m.m, m.art === "kopie");
      male();
    }
    const belegte = () => [...faecher.values()].filter((f) => f.box && !f.will).map((f) => f.name);
    function nimm(v, name, zurueck) {
      const f = [...faecher.values()].find((x) => x.name === name); if (!f || v.fach) return;
      if (!f.box) return einlassen(f, v);
      if (!zurueck || f.will) return an(v, { art: "besetzt", liste: freie(), belegt: belegte() });
      f.will = v; an(v, { art: "warte" });                                           // Fenster war zu oder neu geladen: Die Lehrkraft entscheidet
    }
    function einlassen(f, v) {
      const alt = f.post; if (f.box && f.box !== v) { f.box.fach = null; an(f.box, { art: "raus" }); }
      f.box = v; f.will = null; v.fach = f; f.stand = null;
      an(v, { art: "drin", ich: { name: f.name, adresse: f.adresse }, ein, alt: alt.slice(-40).map((m) => fuer(m)), leute: leute() }); leuteNeu = true;
    }
    const leute = () => [...faecher.values()].filter((f) => f.box).map((f) => ({ name: f.name, adresse: f.adresse }));
    const fuer = (m) => ({ netz: m.nr, name: m.von.name, adresse: m.von.adresse, an: m.an, cc: m.cc, betreff: m.betreff, text: m.text, anhang: m.anhang, verlauf: m.verlauf, zeit: m.zeit, amt: m.amt });
    const adressen = (l) => (Array.isArray(l) ? l : []).slice(0, 60).map((x) => kurz(x, 120).toLowerCase());
    function annehmen(f, r, kopie) {
      const m = { nr: ++lfd, von: { name: f.name, adresse: f.adresse }, an: adressen(r.an), cc: adressen(r.cc), bcc: adressen(r.bcc), betreff: kurz(r.betreff, 300), text: kurz(r.text, 20000), verlauf: kurz(r.verlauf, 20000), anhang: (Array.isArray(r.anhang) ? r.anhang : []).slice(0, 10).map((a) => ({ name: kurz(a.name, 80), kb: +a.kb || 0 })), zeit: zeit(), kopie };
      mails.unshift(m); if (kopie) return;
      const ziele = [...new Set([...m.an, ...m.cc, ...m.bcc])].filter((a) => faecher.has(a)), leer = [];
      if (!ein.schreiben && ziele.length) { m.halt = true; zurueckAn(f, m, "Eure Lehrkraft hat das Schreiben untereinander gerade ausgeschaltet. Deine E-Mail wurde nicht zugestellt."); return; }
      ziele.forEach((a) => { const z = faecher.get(a); if (!z.box) { leer.push(a); return; } z.post.push(m); an(z.box, { art: "mail", m: fuer(m) }); });
      if (leer.length) zurueckAn(f, m, `Dieses Postfach benutzt gerade niemand:\n${leer.join("\n")}\n\nIm Adressbuch stehen alle, die da sind.`);
    }
    function zurueckAn(f, m, text) { an(f.box, { art: "mail", m: { netz: -(++lfd), amt: true, name: "Postdienst", adresse: "postdienst@" + o.domain, an: [f.adresse], cc: [], betreff: "Nicht zugestellt: " + (m.betreff || "(kein Betreff)"), text, anhang: [], zeit: zeit() } }); }
    function vonMir(ziel, betreff, text) {
      const z = ziel ? [faecher.get(ziel)] : [...faecher.values()].filter((f) => f.box), m = { nr: ++lfd, von: LEHRER, an: [ziel || "klasse@" + o.domain], cc: [], bcc: [], betreff, text, anhang: [], zeit: zeit() };
      mails.unshift(m); z.forEach((f) => { f.post.push(m); an(f.box, { art: "mail", m: fuer(m) }); }); male();
    }
    function zuruecknehmen(m) { m.zurueck = true; faecher.forEach((f) => { if (f.post.includes(m)) { f.post = f.post.filter((x) => x !== m); an(f.box, { art: "weg", netz: m.nr }); } }); male(); }
    function schliessen(f) { if (f.box) { an(f.box, { art: "raus" }); f.box.fach = null; } f.box = null; f.will = null; f.stand = null; f.post = []; leuteNeu = true; male(); }

    /* ---------- Übersicht ---------- */
    let kacheln, strom, lesen, zahl, netzfeld, seitlich;
    const netz = (gut) => { netzfeld.textContent = gut ? "" : "⚠ Keine Verbindung zum Server. Ich versuche es weiter. Nach drei Minuten löscht er die Stunde."; };
    function bauen() {
      box.innerHTML = ""; const kopf = el("div", "kp-kopf"), c = el("div", "kp-code"); c.append(el("span", "", `${o.adresse} · Code`), el("b", "", raum.code));
      zahl = el("span", "kp-zahl"); const r = el("div", "btn-row");
      r.append(knopf("Code groß zeigen", gross), knopf("✉ E-Mail schreiben", () => schreiben(gewaehlt)), knopf("Module und Funktionen", () => { stelle = stelle ? null : true; einstellen(); }, true), knopf("Stunde beenden", beenden, true));
      kopf.append(c, zahl, r); netzfeld = el("p", "kp-fehler"); netzfeld.setAttribute("role", "status"); seitlich = el("div");
      kacheln = el("div", "kp-kacheln"); strom = el("div", "kp-strom"); lesen = el("div", "kp-lesen"); const zwei = el("div", "kp-zwei"); zwei.append(strom, lesen);
      box.append(kopf, netzfeld, seitlich, el("p", "note", "Lassen Sie dieses Fenster offen. Wenn Sie es schließen oder neu laden, ist die Stunde zu Ende. Hängt Ihr Bildschirm am Beamer, liest die Klasse hier mit."), kacheln, zwei); male();
    }
    function einstellen() { seitlich.innerHTML = ""; if (!stelle) return; const k = el("div", "kp-start"); schalter(k, () => allen({ art: "ein", ein })); seitlich.append(k); }
    function gross() {
      const d = el("dialog", "kp-gross"); d.append(el("p", "", "Öffne im Browser"), el("p", "kp-adr", o.adresse), el("p", "", "und gib diesen Code ein"), el("p", "kp-riesig", raum.code), knopf("Schließen", () => d.close()));
      d.addEventListener("close", () => d.remove()); box.append(d); d.showModal();
    }
    function frage(text, ja, tu) { const d = el("dialog", "kp-frage"); d.append(el("p", "", text)); const r = el("div", "btn-row"); r.append(knopf(ja, () => { d.close(); tu(); }), knopf("Abbrechen", () => d.close(), true)); d.append(r); d.addEventListener("close", () => d.remove()); box.append(d); d.showModal(); }
    function beenden() {
      frage("Stunde beenden? Alle Postfächer schließen sich, und alle Mails sind weg.", "Stunde beenden", async () => {
        laeuft = false; boxen.forEach((v) => an(v, { art: "ende" })); const t = Date.now(); while (!leitung.leer() && Date.now() - t < 5000) await new Promise((r) => setTimeout(r, 200));
        box.innerHTML = ""; box.append(el("p", "note", "Die Stunde wird geschlossen …")); await new Promise((r) => setTimeout(r, 9000));   // Zeit, damit alle die Nachricht abholen
        leitung.ende(); let gut = true; for (let i = 0; i < 3; i++) try { await KP.ruf({ a: "zu", r: raum.raum, h: hub }); gut = true; break; } catch (e) { gut = false; if (e.status === 404) { gut = true; break; } }
        mails.length = 0; faecher.forEach((f) => { f.box = f.will = f.stand = null; f.post = []; }); boxen.clear(); kennung.clear(); gewaehlt = offen = stelle = null; raum = hub = null;
        formular(gut ? "Die Stunde ist beendet. Alle Mails sind gelöscht." : "Die Stunde ist beendet. Der Server war gerade nicht erreichbar, er löscht die verschlüsselten Reste nach drei Minuten beim nächsten Aufruf.");
      });
    }
    function schreiben(ziel) {
      const d = el("dialog", "kp-frage kp-schreiben"), f = el("form", "post-form"); f.append(el("h3", "", "E-Mail schreiben"));
      const w = el("select"); [["", "Alle in der Klasse"], ...[...faecher.values()].filter((x) => x.box).map((x) => [x.adresse, x.name])].forEach(([v, t]) => { const p = el("option", "", t); p.value = v; p.selected = v === (ziel || ""); w.append(p); });
      const feld = (t, e) => { const l = el("label"); l.append(el("span", "", t), e); f.append(l); return e; };
      feld("An", w); const vorl = el("select"); vorl.append(el("option", "", "selbst schreiben")); o.vorlagen.forEach((v) => vorl.append(el("option", "", v.titel))); feld("Vorlage", vorl);
      const be = feld("Betreff", el("input")), t = feld("Text", el("textarea")); t.rows = 8; vorl.addEventListener("change", () => { const v = o.vorlagen[vorl.selectedIndex - 1]; if (v) { be.value = v.betreff; t.value = v.text; } });
      const r = el("div", "btn-row"), s = el("button", "btn", "Senden ➤"); s.type = "submit"; r.append(s, knopf("Abbrechen", () => d.close(), true)); f.append(r);
      f.addEventListener("submit", (e) => { e.preventDefault(); if (!t.value.trim()) { t.focus(); return; } vonMir(w.value, be.value.trim() || "Nachricht an euch", t.value.trim()); d.close(); });
      d.append(f); d.addEventListener("close", () => d.remove()); box.append(d); d.showModal();
    }
    let geplant = false;
    function male() { if (geplant) return; geplant = true; setTimeout(() => { geplant = false; if (laeuft) zeichne(); }, 150); }
    KP.takt(3000, () => { if (!laeuft) return; if (leuteNeu) { leuteNeu = false; allen({ art: "leute", leute: leute() }); } zeichne(); });   // gesammelt: 30 Anmeldungen, wenige Rundsendungen
    const hilfe = (f) => f.stand && !f.stand.geloest && f.stand.versuche >= 3;
    function zeichne() {
      const fokus = document.activeElement && document.activeElement.dataset ? document.activeElement.dataset.id : null;
      const alle = [...faecher.values()].filter((f) => f.box || f.will); zahl.textContent = `${alle.filter(da).length} von ${alle.length} Postfächern verbunden`;
      kacheln.innerHTML = ""; if (!alle.length) kacheln.append(el("p", "note", "Noch ist niemand da. Zeigen Sie der Klasse den Code."));
      alle.forEach((f) => {
        const k = el("div", "kp-kachel" + (gewaehlt === f.adresse ? " an" : "") + (hilfe(f) ? " hilfe" : "") + (da(f) ? "" : " fort")), b = el("button"); b.type = "button"; b.dataset.id = "f" + f.adresse; b.setAttribute("aria-pressed", String(gewaehlt === f.adresse));
        b.append(el("b", "", f.name)); const s = f.stand, a = el("span", "kp-ampel"); if (s && s.modul) { a.append(el("small", "", s.modul === 6 ? "KA" : `M${s.modul}`)); s.farben.forEach((x, i) => { const p = el("i", x + (i === s.nr ? " jetzt" : ""), String(i + 1)); a.append(p); }); a.setAttribute("aria-label", `${s.modul === 6 ? "Komplexe Aufgabe" : "Modul " + s.modul}, Auftrag ${s.nr + 1}, gelöst: ${s.farben.filter(Boolean).length} von ${s.farben.length}`); } b.append(a);
        b.append(el("small", "", !da(f) ? "nicht verbunden" : hilfe(f) ? `braucht Hilfe: ${s.versuche} Versuche` : ((n) => `${n} ${n === 1 ? "Mail" : "Mails"} geschrieben`)(mails.filter((m) => m.von.adresse === f.adresse).length)));
        b.addEventListener("click", () => { gewaehlt = gewaehlt === f.adresse ? null : f.adresse; zeichne(); }); k.append(b);
        if (f.will) { const w = el("div", "btn-row"); w.append(el("small", "", "möchte wieder hinein"), knopf("Einlassen", () => { einlassen(f, f.will); male(); }), knopf("Nein", () => { an(f.will, { art: "besetzt", liste: freie(), belegt: belegte() }); f.will = null; male(); }, true)); k.append(w); }
        kacheln.append(k);
      });
      const g = gewaehlt && faecher.get(gewaehlt), oben = strom.scrollTop; strom.innerHTML = ""; const kopf = el("div", "kp-stromkopf"); kopf.append(el("h3", "", g ? `Mails von und an ${g.name}` : "Alle Mails"));
      if (g) kopf.append(knopf("Alle zeigen", () => { gewaehlt = null; zeichne(); }, true), knopf("Postfach leeren und freigeben", () => frage(`${g.name}: Postfach leeren und freigeben? Wer es gerade benutzt, fliegt hinaus.`, "Freigeben", () => { schliessen(g); gewaehlt = null; }), true)); strom.append(kopf);
      const l = mails.filter((m) => !g || m.von.adresse === g.adresse || [...m.an, ...m.cc, ...m.bcc].includes(g.adresse) || g.post.includes(m)); if (!l.length) strom.append(el("p", "post-leer", "Noch keine Mails."));
      l.slice(0, 150).forEach((m) => { const b = el("button", "post-zeile" + (m === offen ? " an" : "")); b.type = "button"; b.dataset.id = "m" + m.nr; const zu = [...m.an, ...m.cc, ...m.bcc].map((a) => (faecher.has(a) ? faecher.get(a).name : a === LEHRER.adresse ? "Sie" : a.split("@")[0])).join(", ");
        b.append(el("b", "", `${m.von === LEHRER ? "Sie" : m.von.name} → ${zu}`), el("small", "", m.zeit), el("span", "", m.betreff || "(kein Betreff)")); if (m.zurueck || m.halt || m.kopie) b.append(el("em", "", m.zurueck ? "zurückgeholt" : m.halt ? "nicht zugestellt" : "Übung")); b.addEventListener("click", () => { offen = m; zeichne(); }); strom.append(b); }); strom.scrollTop = oben;
      if (lesen.dataset.nr !== String(offen && offen.nr) + (offen && offen.zurueck)) { lesen.dataset.nr = String(offen && offen.nr) + (offen && offen.zurueck); zeigeMail(); }
      if (fokus) { const x = [...box.querySelectorAll("[data-id]")].find((e) => e.dataset.id === fokus); if (x) x.focus({ preventScroll: true }); }
    }
    function zeigeMail() {
      lesen.innerHTML = ""; const m = offen; if (!m) { lesen.append(el("p", "post-leer", "Tippen Sie auf eine E-Mail, um sie zu lesen.")); return; }
      lesen.append(el("h4", "", m.betreff || "(kein Betreff)")); const dl = el("dl", "post-daten"); [["Von", `${m.von.name} <${m.von.adresse}>`], ["An", m.an.join(", ")], ["CC", m.cc.join(", ")], ["BCC", m.bcc.join(", ")], ["Zeit", m.zeit], ["Anhang", m.anhang.map((a) => a.name).join(", ")]].forEach(([k, v]) => { if (v) dl.append(el("dt", "", k), el("dd", "", v)); });
      lesen.append(dl, el("div", "post-text", m.text)); if (m.verlauf) { const d = el("details", "post-verlauf"); d.append(el("summary", "", "Frühere Nachrichten"), el("blockquote", "post-text", m.verlauf)); lesen.append(d); }
      const r = el("div", "btn-row"); if (m.von !== LEHRER && faecher.has(m.von.adresse)) r.append(knopf("Dieser Person schreiben", () => schreiben(m.von.adresse), true));
      if (!m.kopie && !m.zurueck && !m.halt) r.append(knopf("Bei allen Empfängern löschen", () => zuruecknehmen(m), true)); lesen.append(r);
    }
  }
  window.KlassenpostAmt = { start };
})();
