/* Telefonieren üben (Bereich Kommunikation › Telefon). CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic.
   Telefon.gespraech(el, { zeilen: [["Noah","Text"], …], ich: "Noah", danach: "HTML", ton: "ton/x.mp3", zeiten: [Sekunde je Satz], film: { name: "film/x", was: "Beschreibung" }, onDone })   Anruf zum Mitlesen, Satz für Satz
   Telefon.anruf(el, daten)    selbst telefonieren: Zettel, Gegenüber, laut sprechen, Notiz. Daten: tools/telefon_daten.py
   Kein Mikrofon, nichts wird gespeichert. Geprüft wird die Notiz, nicht das Klicken. Trägt wie die Lernbausteine „schrittweise“/„fertig“ (register.js). */
(() => {
  "use strict";
  const T = (x) => (window.T ? window.T(x) : x);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = T(text); return e; };
  const knopf = (text, tu, zweit) => { const b = el("button", "btn" + (zweit ? " secondary" : ""), text); b.type = "button"; b.addEventListener("click", tu); return b; };
  const fertig = (box, onDone) => { if (box.classList.contains("fertig")) return; box.classList.add("fertig"); if (onDone) onDone(); };
  const fokus = (e) => { e.tabIndex = -1; e.focus({ preventScroll: true }); e.scrollIntoView({ block: "nearest", behavior: "smooth" }); };

  function gespraech(box, { zeilen, ich, danach, ton, zeiten, film, onDone }) {
    box.classList.add("schrittweise", "tel-gespraech");
    const liste = el("ol", "tel-zeilen"), reihe = el("div", "btn-row"), ende = el("div", "tel-danach");
    ende.hidden = true; ende.innerHTML = danach || "";
    let i = 0, player = null;
    const zeile = () => {
      const [wer, text] = zeilen[i++], li = el("li", wer === ich ? "ich" : "");
      li.append(el("b", "", wer), el("span", "", text)); liste.append(li);
      if (i > 1) li.scrollIntoView({ block: "nearest", behavior: "smooth" });
      if (i === zeilen.length) { weiter.hidden = alles.hidden = true; ende.hidden = false; fertig(box, onDone); }
    };
    const weiter = knopf("Nächster Satz", zeile), alles = knopf("Ganzes Gespräch zeigen", () => { while (i < zeilen.length) zeile(); }, true);
    reihe.append(weiter, alles);
    if (ton) {                                            // erst hören, dann lesen
      player = el("audio"); player.controls = true; player.preload = "none"; player.src = ton;
      player.setAttribute("aria-label", T("Gespräch anhören"));
      if (zeiten) player.addEventListener("timeupdate", () => { while (!player.paused && i < zeilen.length && player.currentTime >= zeiten[i]) zeile(); });   // Satz erscheint, wenn er gesprochen wird
      player.addEventListener("ended", () => alles.click());
      box.append(player);
    }
    box.append(liste, reihe, ende);
    if (film) {                                           // Film mit Ton: der gesprochene Satz steht darunter, das ganze Gespräch erst am Ende
      const v = el("video"), satz = el("p", "tel-mit", "Drück auf Abspielen.");
      v.controls = v.playsInline = true; v.preload = "metadata"; v.width = 960; v.height = 540; v.poster = film.name + "-anfang.jpg"; v.setAttribute("aria-label", T(film.was));
      ["webm", "mp4"].forEach((x) => { const q = el("source"); q.src = `${film.name}.${x}`; q.type = "video/" + x; v.append(q); });
      let da = -1;
      v.addEventListener("timeupdate", () => {
        const n = zeiten.filter((z) => z <= v.currentTime).length - 1;
        if (n === da || n < 0) return;
        da = n; satz.className = "tel-mit" + (zeilen[n][0] === ich ? " ich" : ""); satz.replaceChildren(el("b", "", zeilen[n][0]), el("span", "", zeilen[n][1]));
      });
      v.addEventListener("ended", () => alles.click());
      weiter.hidden = true; box.prepend(v, satz);
    } else if (!ton) zeile();
  }

  const platt = (s) => s.toLowerCase().replace(/[\s.,:;/()'"„“–-]+/g, "");
  const fast = (a, b) => {                                // höchstens ein Tippfehler
    if (Math.abs(a.length - b.length) > 1) return false;
    let i = 0; while (i < a.length && a[i] === b[i]) i++;
    let j = 0; while (j < Math.min(a.length, b.length) - i && a[a.length - 1 - j] === b[b.length - 1 - j]) j++;
    return Math.max(a.length, b.length) - i - j <= 1;
  };
  const passt = (eingabe, muster) => muster.some((m) => m[0] === "~"
    ? eingabe.toLowerCase().split(/[^\p{L}\d]+/u).some((w) => w && fast(w, m.slice(1)))
    : new RegExp(m).test(platt(eingabe)));

  /* Freizeichen, selbst erzeugt; nur wenn mit Ton geübt wird */
  function freizeichen(danach) {
    try {
      const c = new (window.AudioContext || window.webkitAudioContext)(), o = c.createOscillator(), g = c.createGain();
      o.frequency.value = 425; g.gain.value = 0.05; o.connect(g).connect(c.destination); o.start(); o.stop(c.currentTime + 1);
      o.onended = () => { c.close(); setTimeout(danach, 500); };
    } catch (e) { danach(); }
  }

  function anruf(box, d) {
    box.classList.add("schrittweise", "tel");
    const annehmen = d.art === "annehmen", hatTon = !!d.ton;
    let v = Math.floor(Math.random() * d.varianten.length), art = hatTon ? "ton" : "text", versuche = 0, uhr = 0, lauf = 0;
    const audio = hatTon ? new Audio() : null;   // ein Element für alle Sätze: iPads erlauben Ton nur auf einem Element, das beim Antippen gestartet wurde
    const fuell = (s) => s.replace(/\{(\w+)\}/g, (_, k) => d.varianten[v][k] ?? "");
    const satz = (s) => fuell(s).replace(/(^|[.!?] )([a-zäöü])/g, (_, davor, b) => davor + b.toUpperCase());   // Satzanfang groß, auch wenn er aus der Karte kommt
    const ruhe = () => { clearTimeout(uhr); lauf++; if (audio) audio.pause(); };

    // Lage und Art zu üben
    const lage = el("div", "tel-lage"); lage.innerHTML = d.lage;
    const wahl = el("div", "tel-wahl"); wahl.setAttribute("role", "group"); wahl.setAttribute("aria-label", T("Wie übst du?"));
    const arten = [...(hatTon ? [["ton", "🎧 Allein mit Ton"]] : []), ["text", "📖 Allein mit Text"], ["zweit", "👥 Zu zweit: Ich telefoniere"], ["rolle", "👥 Zu zweit: Ich spiele die andere Seite"]];
    arten.forEach(([k, t]) => { const b = el("button", "", t); b.type = "button"; b.dataset.k = k; b.addEventListener("click", () => { art = k; neu(false); }); wahl.append(b); });

    // Zettel: links Planung, rechts Notiz
    const zettel = el("div", "tel-zettel"), links = el("div"), rechts = el("div");
    links.append(el("h4", "", annehmen ? "Das weißt du" : "Vorher: mein Plan")); rechts.append(el("h4", "", "Dabei: meine Notiz"));
    const feld = (frage, hilfe, gross) => {
      const l = el("label"), i = el(gross ? "textarea" : "input"); l.append(el("span", "", frage)); if (gross) i.rows = 2; else i.type = "text";
      i.autocomplete = "off"; i.spellcheck = false; if (hilfe) i.placeholder = T(hilfe); l.append(i); return [l, i];
    };
    d.zettel.forEach(([frage, hilfe]) => { if (annehmen) { const p = el("p"); p.innerHTML = `<b>${T(frage)}</b> ${T(hilfe)}`; links.append(p); } else links.append(feld(frage, hilfe, true)[0]); });
    const felder = d.notiz.map((n) => { const [l, i] = feld(n.f); const m = el("em", "tel-marke"); l.append(m); rechts.append(l); return { n, l, i, m }; });
    zettel.append(links, rechts);

    const buehne = el("div", "tel-buehne"), stand = el("p", "tel-stand"); stand.setAttribute("role", "status");
    const inhalt = el("div", "tel-inhalt"); buehne.append(stand, inhalt);
    const schluss = el("div", "tel-schluss");
    box.append(lage, wahl, zettel, buehne, schluss);

    const leeren = () => felder.forEach((f) => { f.i.value = ""; f.m.textContent = ""; f.l.className = ""; });
    const buchstabe = () => String.fromCharCode(65 + v);

    const neuerStand = () => [...wahl.children].forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.k === art)));

    function neu(andere) {
      ruhe();
      if (andere) { v = (v + 1) % d.varianten.length; versuche = 0; leeren(); }
      neuerStand();
      zettel.hidden = art === "rolle"; schluss.innerHTML = ""; inhalt.innerHTML = "";
      if (art === "rolle") return rollenkarte();
      if (art === "zweit") {
        stand.textContent = T("Setzt euch Rücken an Rücken.");
        const p = el("p"); p.innerHTML = `${T("Die andere Person öffnet dieselbe Übung und wählt „Ich spiele die andere Seite“, <b>Karte")} ${buchstabe()}</b>. ${T(annehmen ? "Sie ruft an, du meldest dich." : "Du rufst an, sie meldet sich.")}`;
        const r = el("div", "btn-row"); r.append(knopf("Aufgelegt, Notiz vergleichen", pruefe));
        inhalt.append(p, r); return;
      }
      stand.textContent = T(annehmen ? "Dein Telefon ist frei." : "Plan fertig? Sprich deinen ersten Satz zweimal halblaut. Dann ruf an.");
      inhalt.append(el("p", "note", "Die andere Seite hat einen festen Text. Bleib bei dem, was oben steht, dann passen die Antworten."));
      const r = el("div", "btn-row"); r.append(knopf(annehmen ? "☎ Es klingelt: abnehmen" : "☎ Anrufen", () => { if (art === "ton") freischalten(); if (art === "ton" && !annehmen) { stand.textContent = T("Es klingelt …"); inhalt.innerHTML = ""; const n = lauf; freizeichen(() => { if (n === lauf) schritt(0); }); } else schritt(0); }));
      inhalt.append(r);
    }

    function rollenkarte() {
      stand.textContent = "";
      const h = el("h4", "", "Deine Rolle: "); h.append(document.createTextNode(d.wer));
      const w = el("div", "tel-wahl");
      d.varianten.forEach((_, k) => { const b = el("button", "", `Karte ${String.fromCharCode(65 + k)}`); b.type = "button"; b.setAttribute("aria-pressed", String(k === v)); b.addEventListener("click", () => { v = k; neu(false); }); w.append(b); });
      const p = el("p", "", annehmen ? "Du rufst an. Lies deine Sätze der Reihe nach vor. Warte nach jedem Satz auf die Antwort." : "Melde dich mit dem ersten Satz. Lies der Reihe nach vor. Warte nach jedem Satz auf die Antwort.");
      const ol = el("ol", "tel-rolle");
      d.schritte.forEach((s) => { const li = el("li", s.er ? "" : "warten"); li.textContent = s.er ? satz(s.er) : `(${T("Warte.")} ${T("Erwartet wird:")} ${fuell(s.du)})`; ol.append(li); });
      const q = el("p", "note", "Bittet dich die andere Person um eine Wiederholung? Dann lies den letzten Satz noch einmal, langsamer. Sagt sie etwas anderes als erwartet? Antworte kurz und lies weiter.");
      inhalt.append(h, w, p, ol, q);
      fertig(box, d.onDone);
    }

    const datei = (nr, langsam) => `ton/${d.id}-${buchstabe().toLowerCase()}-${nr + 1}${langsam ? "-langsam" : ""}.mp3`;
    function freischalten() {                                      // im Antippen selbst: ersten Satz stumm anspielen, lädt ihn auch vor
      const n = ++lauf;
      audio.onended = audio.onerror = null; audio.muted = true; audio.src = datei(d.schritte.findIndex((s) => s.er));
      audio.play().then(() => { if (n === lauf) audio.pause(); }).catch(() => {});
    }
    function spiele(nr, langsam, danach) {
      ruhe();
      const n = lauf;
      audio.onended = () => { if (n === lauf) danach(); };
      audio.onerror = () => { if (n !== lauf) return; if (langsam) spiele(nr, false, danach); else { art = "text"; neuerStand(); schritt(nr); } };
      audio.muted = false; audio.src = datei(nr, langsam);
      audio.play().catch((e) => {                                  // Browser will ein eigenes Antippen: Knopf anbieten statt stumm warten
        if (n !== lauf || e.name !== "NotAllowedError" || inhalt.querySelector(".tel-an")) return;
        const b = knopf("▶ Anhören", () => { b.remove(); spiele(nr, langsam, danach); }); b.classList.add("tel-an"); inhalt.querySelector(".btn-row").prepend(b);
      });
    }

    function schritt(i) {
      ruhe(); inhalt.innerHTML = "";
      const s = d.schritte[i];
      if (!s) { stand.textContent = T("Aufgelegt. Vervollständige jetzt deine Notiz."); const r = el("div", "btn-row"); r.append(knopf("Notiz prüfen", pruefe)); inhalt.append(r); fokus(stand); return; }
      if (s.er) {
        const weiter = () => schritt(i + 1);
        stand.textContent = `${d.wer} ${T("spricht.")}`;
        if (art === "ton") { inhalt.append(el("p", "tel-hoert", "Hör zu und schreib mit."), el("div", "btn-row")); inhalt.lastChild.append(knopf("Text zeigen", () => { ruhe(); art = "text"; neuerStand(); schritt(i); }, true)); spiele(i, false, weiter); }
        else { const p = el("blockquote", "tel-satz"); p.textContent = satz(s.er); const r = el("div", "btn-row"); r.append(knopf("Gehört", weiter)); inhalt.append(p, r); }
        return;
      }
      stand.textContent = T("Du bist dran. Sprich laut oder halblaut:");
      const p = el("p", "tel-du", s.du), r = el("div", "btn-row"), noch = el("div", "tel-noch"); noch.setAttribute("aria-live", "polite");
      const gesagt = knopf("Gesagt", () => schritt(i + 1)); gesagt.disabled = true;
      uhr = setTimeout(() => { gesagt.disabled = false; }, 2500);
      r.append(gesagt);
      const vorher = d.schritte[i - 1];
      if (vorher && vorher.er) r.append(knopf("„Können Sie das bitte wiederholen?“", () => {
        if (art === "ton") { spiele(i - 1, true, () => {}); return; }
        noch.innerHTML = ""; const b = el("blockquote", "tel-satz"); b.textContent = satz(vorher.noch || vorher.er); noch.append(b);
      }, true));
      inhalt.append(p, r, noch);
    }

    function pruefe() {
      ruhe();
      let gut = 0;
      felder.forEach((f) => {
        const ok = f.i.value.trim() && passt(f.i.value, f.n.ok.map(fuell));
        f.l.className = ok ? "ok" : "offen"; f.m.textContent = T(ok ? "✔ stimmt" : f.i.value.trim() ? "stimmt noch nicht" : "fehlt noch"); gut += ok ? 1 : 0;
      });
      versuche++; schluss.innerHTML = ""; inhalt.innerHTML = "";
      const alle = gut === felder.length, r = el("div", "btn-row");
      stand.textContent = alle ? T("Alles steht richtig auf deinem Zettel.") : `${gut} ${T("von")} ${felder.length} ${T("Angaben stimmen.")} ${T(annehmen ? "Du darfst dir den Anruf noch einmal anhören." : "Ruf noch einmal an. Das darf man auch in echt.")}`;
      if (!alle) r.append(knopf(annehmen ? "Noch einmal hören" : "Noch einmal anrufen", () => neu(false)), knopf("Nur die Notiz ändern", () => { inhalt.innerHTML = ""; stand.textContent = ""; const q = el("div", "btn-row"); q.append(knopf("Notiz prüfen", pruefe)); inhalt.append(q); }, true));
      if (alle || versuche >= 2) { r.append(knopf("Mit einem Beispiel vergleichen", vergleich, !alle)); }
      inhalt.append(r); fokus(stand);
    }

    function vergleich() {
      schluss.innerHTML = "";
      const ol = el("ol", "tel-zeilen");
      d.schritte.forEach((s) => { const li = el("li", s.er ? "" : "ich"); li.append(el("b", "", s.er ? d.wer : "Du"), el("span")); li.lastChild.textContent = satz(s.er || s.bsp); ol.append(li); });
      const n = el("div", "tel-muster"); n.append(el("h4", "", "So könnte die Notiz aussehen"));
      const ul = el("ul"); d.notiz.forEach((x) => { const li = el("li"); li.append(el("b", "", x.f), document.createTextNode(" " + fuell(x.m))); ul.append(li); }); n.append(ul);
      const f = el("div"); f.append(el("h4", "", "Frag dich selbst")); const fl = el("ul");
      (d.selbst || ["Habe ich meinen Namen gesagt?", "Kam mein Anliegen in einem Satz?", "Habe ich das Wichtige wiederholt?"]).forEach((x) => fl.append(el("li", "", x))); f.append(fl);
      const r = el("div", "btn-row"); if (d.varianten.length > 1) r.append(knopf("Nochmal mit anderen Angaben", () => { neu(true); fokus(stand); }));
      schluss.append(el("h4", "", "Ein Beispiel, wie du es sagen könntest"), ol, n, f, r);
      fertig(box, d.onDone); schluss.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
    neu(false);
  }
  window.Telefon = { gespraech, anruf };
})();
