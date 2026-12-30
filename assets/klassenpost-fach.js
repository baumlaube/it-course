/* Klassenpost, Seite der Schüler: Code eingeben, Postfach wählen, mailen. Das Mailprogramm selbst ist post.js.
   KlassenpostFach.start(el, { relay, domain, postfaecher: [Name, …], anhaenge: [{ name, kb }] })
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const KP = window.Klassenpost, T = (x) => (window.T ? window.T(x) : x);
  const el = (tag, kl, text) => { const e = document.createElement(tag); if (kl) e.className = kl; if (text != null) e.textContent = T(text); return e; };
  const HINWEIS = "Deine Lehrkraft kann in dieser Stunde alle Mails lesen. Danach wird alles gelöscht.";

  function start(box, o) {
    KP.relay(o.relay);
    const adressen = new Set([...o.postfaecher.map((n) => window.Post.adr(n, o.domain)), "lehrkraft@" + o.domain]);
    let raum, amt, ich, nummer, leitung, post = null, opt = null, leute = [], lfd = 0, aktiv = Date.now(), drin = false, kopf;
    codeFrage();

    function codeFrage(meldung) {
      box.innerHTML = ""; const f = el("form", "kp-start kp-klein"); f.append(el("h2", "", "Mit der Klasse verbinden"));
      const l = el("label"), i = el("input", "kp-eingabe"); i.type = "text"; i.maxLength = 12; i.autocomplete = "off"; i.autocapitalize = "characters"; i.spellcheck = false; i.placeholder = "ABCD-EFGH"; l.append(el("span", "", "Code von deiner Lehrkraft"), i);
      const b = el("button", "btn", "Verbinden"); b.type = "submit"; const mel = el("p", "kp-fehler", meldung || ""); mel.setAttribute("role", "alert"); f.append(l, mel, b); box.append(f);
      f.addEventListener("submit", async (e) => {
        e.preventDefault(); const c = KP.putze(i.value); if (c.length !== 8) { mel.textContent = T("Der Code hat 8 Zeichen. Schau noch einmal genau hin."); i.focus(); return; }
        if (!KP.geht) { mel.textContent = T("Dieser Browser ist zu alt für die Klassenpost."); return; }
        b.disabled = true; mel.textContent = T("Einen Moment …");
        try { await verbinden(c); } catch (x) { b.disabled = false; mel.textContent = T(x && x.status === 0 ? "Keine Verbindung. Ist das Internet da?" : x && x.status === 404 ? "Diesen Code gibt es gerade nicht. Vergleich ihn Zeichen für Zeichen." : "Das hat nicht geklappt. Versuch es noch einmal."); if (x && x.status === undefined) console.error(x); }
      });
    }
    async function verbinden(code) {
      raum = await KP.vomCode(code); const tafel = await KP.auf(raum.key, await KP.ruf({ a: "tafel", r: raum.raum }));
      ich = await KP.paar(); nummer = KP.zufall(); amt = await KP.gemeinsam(ich, tafel.pub);
      await KP.ruf({ a: "gib", r: raum.raum }, JSON.stringify({ neu: await KP.zu(raum.key, { box: nummer, pub: ich.pub }) }));
      const streu = Math.random() * 400; aktiv = Date.now();
      leitung = KP.leitung({ q: { r: raum.raum, b: nummer }, paket, pause: () => (Date.now() - aktiv < 60000 ? 1800 : 4000) + streu,
        schicke: async (l) => { for (const x of l) await KP.ruf({ a: "gib", r: raum.raum }, JSON.stringify({ von: nummer, t: await KP.zu(amt, x) })); },
        lage: (w) => { if (w === "ende") schluss("Die Stunde ist beendet. Dein Postfach ist geschlossen, alle Mails sind gelöscht."); else if (kopf) kopf.textContent = T(w === "gut" ? HINWEIS : "Die Verbindung ist gerade weg. Schreib ruhig weiter, ich versuche es wieder."); } });
      box.innerHTML = ""; box.append(el("p", "note", "Verbunden. Gleich kannst du ein Postfach wählen …"));
    }
    const sag = (art, x) => leitung.rein({ id: ++lfd, art, ...x });
    let puls = null;
    function schluss(text) { drin = false; post = null; kopf = null; clearInterval(puls); if (leitung) leitung.ende(); leitung = null; box.className = ""; codeFrage(text); }

    function wahl(m, satz) {
      box.innerHTML = ""; const k = el("div", "post-start"); k.append(el("h3", "", "Such dir ein Postfach aus"), el("p", "", "Die Namen sind erfunden. In dieser Stunde bist du diese Person. Schreib keine echten Namen und nichts Privates."), el("p", "kp-hinweis", HINWEIS));
      if (satz) k.append(el("p", "kp-fehler", satz)); const w = el("div", "post-wahl");
      const reihe = (liste, wo, zurueck) => liste.forEach((n) => { const b = el("button", "post-fach"); b.type = "button"; b.append(el("b", "", n), el("span", "", window.Post.adr(n, o.domain))); b.addEventListener("click", () => { w.querySelectorAll("button").forEach((x) => { x.disabled = true; }); sag("nimm", { name: n, zurueck }); }); wo.append(b); });
      reihe(m.liste, w); k.append(w);
      if (m.belegt && m.belegt.length) { const d = el("details"), v = el("div", "post-wahl"); d.append(el("summary", "", "Mein Fenster war zu. Ich möchte zurück in mein Postfach."), v); reihe(m.belegt, v, true); k.append(d); }
      box.append(k);
    }
    function einstellen(e) { opt.cc = !!e.cc; opt.anhaenge = e.anhang ? o.anhaenge : null; return e.module.map((n) => window.PostModule[n]).filter(Boolean); }
    async function paket(text) {
      const m = await KP.auf(amt, text); aktiv = Date.now();
      if (m.art === "frei") { if (!drin) wahl(m); }
      else if (m.art === "besetzt") wahl(m, T("Dieses Postfach ist schon vergeben. Such dir ein anderes aus."));
      else if (m.art === "warte") { box.innerHTML = ""; box.append(el("p", "note", "Deine Lehrkraft muss dich wieder einlassen. Sag ihr kurz Bescheid.")); }
      else if (m.art === "drin") hinein(m);
      else if (m.art === "raus") schluss("Dein Postfach wurde freigegeben. Mit dem Code kannst du dich neu verbinden.");
      else if (m.art === "ende") schluss("Die Stunde ist beendet. Dein Postfach ist geschlossen, alle Mails sind gelöscht.");
      else if (m.art === "leute") leute = m.leute;
      else if (post && m.art === "mail") post.einwerfen(m.m);
      else if (post && m.art === "weg") post.entfernen(m.netz);
      else if (post && m.art === "ein") { post.module(einstellen(m.ein)); post.frisch(); }
    }
    function hinein(m) {
      drin = true; leute = m.leute; box.innerHTML = ""; kopf = el("p", "kp-hinweis", HINWEIS); const p = el("div"); box.append(kopf, p);
      const figuren = Object.assign({}, ...Object.values(window.PostModule).map((x) => x.leute));
      opt = { domain: o.domain, leute: figuren, ich: { ...m.ich, vor: m.ich.name.split(" ")[0] }, klasse: {
        liste: () => leute.filter((l) => l.adresse !== m.ich.adresse), kennt: (a) => adressen.has(a), stand: (s) => sag("stand", { s }),
        sende: (x) => sag("mail", { m: hinaus(x) }), kopie: (x) => sag("kopie", { m: hinaus(x) }) } };
      opt.module = einstellen(m.ein); post = window.Post.start(p, opt); m.alt.forEach((x) => post.einwerfen(x));
      clearInterval(puls); puls = setInterval(() => sag("puls", {}), 40000);
    }
    const hinaus = (m) => ({ an: m.an, cc: m.cc, bcc: m.bcc, betreff: m.betreff, text: m.text, anhang: m.anhang, verlauf: m.verlauf });
    window.addEventListener("beforeunload", (e) => { if (drin) e.preventDefault(); });
  }
  window.KlassenpostFach = { start };
})();
