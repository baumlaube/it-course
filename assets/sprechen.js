/* Sprechen üben (Bereich Präsentieren): Stichwörter antippen und Blick-Trainer. CC BY-SA 4.0 · herrseibert.de
   Beide tragen wie die Lernbausteine die Klasse „schrittweise“ und bekommen „fertig“, wenn sie bearbeitet sind (register.js). */
(() => {
  const el = (tag, klasse, text) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (text) e.textContent = text; return e; };
  const knopf = (text, tu, zweit) => { const b = el("button", "btn" + (zweit ? " secondary" : ""), text); b.type = "button"; b.addEventListener("click", tu); return b; };
  const fertig = (box, onDone) => { if (box.classList.contains("fertig")) return; box.classList.add("fertig"); if (onDone) onDone(); };

  /* saetze: [{ text, gedanke: "Frage zum Gedanken", worte: ["Kabel", …] }], hoechstens: 10 */
  function stichwoerter(box, { saetze, hoechstens, ok, onDone }) {
    box.classList.add("schrittweise", "sw");
    const text = el("p", "sw-text"), zahl = el("p", "sw-zahl"), karte = el("div", "sw-karte"), fb = el("p", "fb");
    zahl.setAttribute("aria-live", "polite"); fb.setAttribute("aria-live", "polite");
    const worte = [];
    saetze.forEach((s, nr) => s.text.split(" ").forEach((w) => {
      const b = el("button", "sw-wort", w); b.type = "button"; b.setAttribute("aria-pressed", "false");
      const wort = { b, nr, rein: w.replace(/[.,!?]/g, "") };
      b.addEventListener("click", () => {
        const an = b.getAttribute("aria-pressed") === "true";
        if (!an && gewaehlt().length >= hoechstens) { zahl.textContent = `Mehr als ${hoechstens} Wörter passen nicht auf deine Karte. Tipp ein anderes Wort noch einmal an, dann ist wieder Platz.`; return; }
        b.setAttribute("aria-pressed", String(!an)); zeige();
      });
      worte.push(wort); text.append(b, " ");
    }));
    const gewaehlt = () => worte.filter((w) => w.b.getAttribute("aria-pressed") === "true");
    function zeige() {
      const g = gewaehlt();
      zahl.textContent = `${g.length} von höchstens ${hoechstens} Wörtern`;
      karte.replaceChildren(el("strong", "", "Deine Karte"));
      saetze.forEach((_, nr) => { const z = g.filter((w) => w.nr === nr).map((w) => w.rein).join(" "); if (z) karte.appendChild(el("p", "", z)); });
      fb.textContent = ""; fb.className = "fb";
    }
    const pruefe = () => {
      const g = gewaehlt(), fehlt = saetze.filter((s, nr) => s.worte.length && !g.some((w) => w.nr === nr && s.worte.includes(w.rein)));
      if (!g.length) { fb.textContent = "Tipp zuerst Wörter im Text an."; return; }
      fb.className = "fb " + (fehlt.length ? "bad" : "ok");
      fb.textContent = fehlt.length ? `Deine Karte hilft dir schon. Aber diese Frage kannst du damit noch nicht beantworten: ${fehlt[0].gedanke}` : ok;
      if (!fehlt.length) fertig(box, onDone);
    };
    const reihe = el("div", "btn-row"); reihe.append(knopf("Prüfen", pruefe));
    box.append(text, zahl, karte, reihe, fb); zeige();
  }

  /* karte: ["Stichwort", …]; zeigt jedes Stichwort kurz und verdeckt es dann. Kein Zeitdruck: weiter geht es nur per Klick. */
  function blicktrainer(box, { karte, sekunden = 3, ok, onDone }) {
    box.classList.add("schrittweise", "bt");
    const feld = el("div", "bt-feld"), reihe = el("div", "btn-row"); feld.setAttribute("aria-live", "polite");
    box.append(feld, reihe);
    let i = 0, warte = 0;
    const setze = (gross, klein, ...kn) => { feld.replaceChildren(el("strong", "", gross), el("span", "", klein)); reihe.replaceChildren(...kn); };
    function zeige() {
      clearTimeout(warte);
      setze(karte[i], `Stichwort ${i + 1} von ${karte.length}. Merk es dir.`);
      warte = setTimeout(() => {
        setze("👀 Hochschauen!", "Such dir einen Punkt im Raum. Sprich dann einen ganzen Satz.",
          knopf(i + 1 < karte.length ? "Gesagt. Nächstes Stichwort" : "Gesagt. Fertig", () => { i++; if (i < karte.length) zeige(); else ende(); }), knopf("Stichwort noch einmal zeigen", zeige, true));
        reihe.firstChild.focus({ preventScroll: true });
      }, sekunden * 1000);
    }
    function start() { i = 0; setze("Bereit?", "Sprich laut oder ganz leise. Nur im Kopf reicht nicht.", knopf("Erstes Stichwort zeigen", zeige)); }
    function ende() { setze("✔ Geschafft", ok, knopf("Noch einmal", () => { i = 0; zeige(); }, true)); fertig(box, onDone); }
    start();
  }

  window.Sprechen = { stichwoerter, blicktrainer };
})();
