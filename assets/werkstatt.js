/* WiK-Kurs · Gestaltungsaufgaben ab Klasse 8: kurze Fragen, Dickte und Laufweite, Bandnamen. Speichert nichts.
   CC BY-SA 4.0 · herrseibert.de */
(function () {
  "use strict";
  const neu = (tag, kl, html) => { const e = document.createElement(tag); if (kl) e.className = kl; if (html != null) e.innerHTML = html; return e; };
  const knopf = (t, f, kl) => { const b = neu("button", kl || "btn", t); b.type = "button"; b.addEventListener("click", () => f(b)); return b; };

  /* Frage mit 2–4 Antworten: [Text, richtig?, Rückmeldung]. Nach einer falschen Antwort darf man weiter probieren. */
  function wahl(el, frage, antworten) {
    el.classList.add("ws-frage");
    el.append(neu("p", "", `<strong>${frage}</strong>`));
    const reihe = neu("div", "btn-row"), fb = neu("div", "ws-fb"); fb.setAttribute("role", "status"); fb.hidden = true;
    antworten.forEach(([t, ok, text]) => reihe.append(knopf(t, (b) => {
      fb.hidden = false; fb.className = "ws-fb " + (ok ? "gut" : "tipp"); fb.innerHTML = (ok ? "✔ " : "") + text;
      if (ok) reihe.querySelectorAll("button").forEach((x) => { x.disabled = true; x.setAttribute("aria-pressed", x === b); });
    }, "btn secondary")));
    el.append(reihe, fb);
  }

  /* Dickte (Kasten je Buchstabe, echt gemessen) und Laufweite (Regler). */
  const SCHRIFTEN = [["Normale Schrift", '"Liberation Sans", Arial, Helvetica, sans-serif'], ["Schrift mit Serifen", '"Liberation Serif", "Times New Roman", Times, serif'], ["Schreibmaschine", '"Liberation Mono", "Courier New", Courier, monospace']];
  function dickte(el) {
    const ctx = document.createElement("canvas").getContext("2d"), px = 56;
    const wort = neu("input"); wort.type = "text"; wort.value = "MILLIMETER"; wort.maxLength = 14; wort.setAttribute("aria-label", "Dein Wort");
    const art = neu("select"); art.setAttribute("aria-label", "Schriftart"); SCHRIFTEN.forEach(([n], i) => art.append(new Option(n, i)));
    const lauf = neu("input"); lauf.type = "range"; lauf.min = -6; lauf.max = 24; lauf.value = 0; lauf.id = "ws-lauf";
    const aus = neu("output"), rolle = neu("div", "ws-rolle"), regler = neu("div", "ws-regler"), lab = neu("label", "", "Laufweite "); lab.append(lauf);
    regler.append(wort, art, lab, aus);
    el.append(rolle, regler);
    function zeigen() {
      const f = SCHRIFTEN[art.value][1], l = +lauf.value, t = [...(wort.value || " ")];
      ctx.font = `700 ${px}px ${f}`;
      let x = 4, h = "";
      t.forEach((z) => { const b = ctx.measureText(z).width; h += `<rect x="${x.toFixed(1)}" y="8" width="${b.toFixed(1)}" height="66"/><text x="${x.toFixed(1)}" y="60"></text>`; x += b + l; });
      const breit = Math.ceil(x - l + 4);
      rolle.innerHTML = `<svg width="${breit}" height="82" viewBox="0 0 ${breit} 82" role="img" aria-label="Wort mit einem Kasten um jeden Buchstaben">${h}</svg>`;
      rolle.querySelectorAll("text").forEach((e, i) => { e.textContent = t[i]; e.setAttribute("style", `font:700 ${px}px ${f}`); });
      aus.textContent = l === 0 ? "normal" : l < 0 ? "enger" : "weiter";
    }
    [wort, art, lauf].forEach((e) => e.addEventListener("input", zeigen));
    zeigen();
  }

  const VORN = ["Nasse", "Stille", "Graue", "Letzte", "Wilde", "Kalte", "Schräge", "Müde", "Helle", "Fremde", "Goldene", "Kaputte"];
  const HINTEN = ["Tauben", "Socken", "Sirenen", "Straßen", "Funken", "Dächer", "Wölfe", "Kabel", "Nachbarn", "Laternen", "Wespen", "Gitarren"];
  const ALLEIN = ["Querbeet", "Stromausfall", "Gleis Neun", "Nordwand", "Dachboden", "Kurz nach Acht", "Blechdose", "Zimmer Zwölf", "Gegenwind", "Hinterhof"];
  function bandname(el) {
    const z = (a) => a[Math.floor(Math.random() * a.length)], n = neu("p", "ws-name", "…"); n.setAttribute("role", "status");
    let alt = "";
    const los = () => { let x; do x = Math.random() < .35 ? z(ALLEIN) : z(VORN) + " " + z(HINTEN); while (x === alt); n.textContent = alt = x; };
    el.append(n, knopf("Anderer Name", los));
    los();
  }

  window.Werkstatt = { neu, knopf, wahl, dickte, bandname };
})();
