/* Probebühne (Bereich Präsentieren): Schritte aus der Seite, Sprechuhr als Balken, große Ansicht für den Beamer.
   Aufbau: <section class="pb" id="probebuehne"> … <ol class="pb-schritte"><li data-uhr="30-60"><h3>…</h3><p>…</p></li></ol>
   data-uhr="von-bis" in Sekunden: Ab „von“ darf man aufhören, bei „bis“ soll man zum Schluss kommen. Ohne Ton, nichts wird gespeichert.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const T = (x) => (window.T ? window.T(x) : x);
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = T(text); return e; };
  const knopf = (text, cls) => { const b = el("button", cls || "btn", text); b.type = "button"; return b; };

  /** Sprechuhr in host. Rückgabe: Funktion zum Anhalten. */
  function uhr(host, von, bis) {
    const box = el("div", "pb-uhr"), balken = el("div", "pb-balken"), voll = el("span"), marke = el("i");
    const stand = el("p", "pb-stand"), start = knopf("▶ Sprechuhr starten");
    const ganz = bis;
    stand.setAttribute("role", "status");
    marke.style.left = (100 * von / ganz) + "%";
    marke.hidden = von >= bis;
    balken.append(voll, marke);
    const zeit = el("p", "pb-zeit", von < bis ? `Ab ${von} Sekunden darfst du aufhören. Nach ${bis} Sekunden ist Schluss.` : `${bis} Sekunden`);
    box.append(balken, zeit, stand, start);
    host.appendChild(box);
    let t0 = 0, lauf = 0, text = "";
    const sage = (x) => { if (x !== text) { text = x; stand.textContent = T(x); } };
    function halt() { clearInterval(lauf); lauf = 0; start.textContent = T("▶ Sprechuhr starten"); }
    function tick() {
      const s = (performance.now() - t0) / 1000;
      voll.style.width = Math.min(100, 100 * s / ganz) + "%";
      box.classList.toggle("reicht", s >= von && s < bis);
      box.classList.toggle("ende", s >= bis);
      if (s >= bis) { sage("Die Zeit ist um. Sag noch deinen letzten Satz."); halt(); }
      else sage(s >= von ? "Das reicht schon. Du darfst zum Schluss kommen." : "Sprich ruhig. Du hast Zeit.");
    }
    start.addEventListener("click", () => {
      if (lauf) { halt(); sage("Angehalten."); return; }
      t0 = performance.now(); lauf = setInterval(tick, 200); start.textContent = T("■ Anhalten"); tick();
    });
    return halt;
  }
  const zeiten = (li) => (li.dataset.uhr || "").split("-").map(Number);

  function beamer(section, schritte) {
    const flaeche = el("div", "pb-beamer " + [...section.classList].filter((c) => /^t\d$/.test(c)).join(" "));
    flaeche.setAttribute("role", "dialog"); flaeche.setAttribute("aria-modal", "true"); flaeche.setAttribute("aria-label", T("Probebühne für den Beamer"));
    const gross = el("div", "pb-gross"), fuss = el("div", "pb-fuss");
    const zurueck = knopf("← Zurück", "btn secondary"), weiter = knopf("Weiter →"), zu = knopf("Schließen", "btn secondary"), zahl = el("span", "pb-zahl");
    fuss.append(zurueck, weiter, zu, zahl);
    flaeche.append(gross, fuss);
    let i = 0, halt = null;
    const vorher = document.activeElement;
    function zeige() {
      if (halt) halt();
      halt = null;
      gross.innerHTML = "";
      [...schritte[i].children].filter((c) => !c.classList.contains("pb-uhr")).forEach((c) => gross.appendChild(c.cloneNode(true)));
      const [von, bis] = zeiten(schritte[i]);
      if (bis) halt = uhr(gross, von, bis);
      const ziel = Number(schritte[i].dataset.zurueck);      // „Wechseln“: mit einem Klick zurück zum Sprechen
      if (ziel) { const z = knopf(schritte[i].querySelector("h3").textContent === "Wechseln" ? `↺ Nächste Person: zurück zu Schritt ${ziel}` : `↺ Noch einmal: zurück zu Schritt ${ziel}`); z.addEventListener("click", () => { i = ziel - 1; zeige(); weiter.focus(); }); gross.appendChild(z); }
      zurueck.disabled = i === 0; weiter.disabled = i === schritte.length - 1;
      zahl.textContent = `${i + 1} / ${schritte.length}`;
    }
    function ende() {
      if (halt) halt();
      document.removeEventListener("keydown", taste);
      if (document.fullscreenElement) document.exitFullscreen();
      document.body.style.overflow = "";
      flaeche.remove();
      if (vorher) vorher.focus();
    }
    const geh = (d) => { const n = i + d; if (n >= 0 && n < schritte.length) { i = n; zeige(); } };
    function taste(ev) {
      if (ev.key === "ArrowRight" || ev.key === "PageDown") { geh(1); ev.preventDefault(); }
      else if (ev.key === "ArrowLeft" || ev.key === "PageUp") { geh(-1); ev.preventDefault(); }
      else if (ev.key === "Escape") ende();
      else if (ev.key === "Tab") {                       // Fokus bleibt in der großen Ansicht
        const k = [...flaeche.querySelectorAll("button:not(:disabled)")], a = document.activeElement;
        if (ev.shiftKey && a === k[0]) { k[k.length - 1].focus(); ev.preventDefault(); }
        else if (!ev.shiftKey && a === k[k.length - 1]) { k[0].focus(); ev.preventDefault(); }
      }
    }
    zurueck.addEventListener("click", () => geh(-1)); weiter.addEventListener("click", () => geh(1)); zu.addEventListener("click", ende);
    document.addEventListener("keydown", taste);
    document.body.appendChild(flaeche);
    document.body.style.overflow = "hidden";
    zeige();
    weiter.focus();
    if (flaeche.requestFullscreen) flaeche.requestFullscreen().catch(() => { /* ohne Vollbild geht es auch */ });
  }

  document.addEventListener("DOMContentLoaded", () => document.querySelectorAll(".pb").forEach((section) => {
    const schritte = [...section.querySelectorAll(".pb-schritte > li")];
    schritte.forEach((li) => { const [von, bis] = zeiten(li); if (bis) uhr(li, von, bis); });
    const b = section.querySelector(".pb-beamer-auf");
    if (b) b.addEventListener("click", () => beamer(section, schritte));
  }));
})();
