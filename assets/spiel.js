/* WiK-Kurs · Übungsspiel mit Leveln, Kasse und Serienprämien (Idee und Regeln: die Lehrkraft, 09.12.2026).
   Jede richtige Antwort bringt einen Betrag, jede falsche kostet ihn. Serien in einem Level bringen Prämien
   (3, 5, 8, 10 richtige in Folge), angezeigt wie an einem Spielautomaten. Nach 10 richtigen kommt das nächste Level.
   Nach einem Fehler erscheint die Erklärung und muss bestätigt werden; die Frage kommt später im Level noch einmal.
   Am Ende steht eine Abrechnung zum Vergleichen am Bildschirm. Es wird nichts gespeichert (Schul-PCs im Kioskmodus).
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const T = (x) => (window.T ? window.T(x) : x);
  const ruhig = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));

  /**
   * el: leeres Element. opts:
   *  level: [{ titel, satz, fragen: [{q, options, right, why, fest?}] | () => Frage }] – eine Funktion erzeugt beliebig viele Fragen
   *  betrag: 10, geld: (x) => "10 €", ziel: 10 (richtige je Level)
   *  praemien: { 3: 1, 5: 2, 8: 3, 10: 5 } (Vielfache von betrag), begriffe: [...], jackpot: "JACKPOT!"
   *  titel: [[ab, "Name"], …] aufsteigend, abrechnung(r) → HTML (optional)
   *  q.fest: Antworten nicht mischen (feste Kategorien, aufsteigende Zahlen)
   *  q.thema (optional): Fehler je Thema stehen für die Abrechnung in s.fehler { thema: Anzahl }
   *  bilder (optional): { kasse, automat, level: [url je Level], muenzen (Jackpot), abzeichen: [url je Titel], banner (Start und Abrechnung) }; fenster: { kasse: [links, oben, breite, höhe] in %, automat: […] }
   *    – die Kasse zeigt den Kassenstand in ihrer Anzeige, der Automat die Walze in seinem Fenster
   */
  function Spiel(el, opts) {
    const o = Object.assign({ betrag: 10, ziel: 10, praemien: { 3: 1, 5: 2, 8: 3, 10: 5 }, jackpot: "JACKPOT!" }, opts);
    const B = o.bilder || {}, F = o.fenster || {};
    const lage = (f) => (f ? `--l:${f[0]}%;--t:${f[1]}%;--w:${f[2]}%;--h:${f[3]}%` : "");
    const geld = o.geld || ((x) => (x < 0 ? "−" : "") + Math.abs(x).toLocaleString("de-DE") + " €");
    let s;

    function neu() {
      s = { lv: 0, richtig: 0, falsch: 0, praemie: 0, kasse: 0, serie: 0, imLevel: 0, stapel: [], frage: null, zuletzt: [], fehler: {} };
      levelStart();
    }

    function levelStart() {
      const L = o.level[s.lv];
      s.imLevel = 0; s.serie = 0;
      s.stapel = typeof L.fragen === "function" ? [] : mix(L.fragen);
      const bild = B.level && B.level[s.lv] ? `<img class="sp-level-bild" src="${B.level[s.lv]}" alt="">` : "";
      const banner = s.lv === 0 && B.banner ? `<img class="sp-banner" src="${B.banner}" alt="">` : "";
      zeigeKarte(`${banner}<div class="sp-level">${bild}<div><p class="sp-level-nr">${T("Level")} ${s.lv + 1}</p><h3>${esc(L.titel)}</h3><p>${L.satz || ""}</p></div></div>`,
        s.lv === 0 ? T("Los geht's") : T("Weiter zu Level") + " " + (s.lv + 1), naechste, s.lv > 0);
    }

    function ziehe() {
      const L = o.level[s.lv];
      if (typeof L.fragen === "function") {
        if (s.stapel.length && s.stapel[0].wieder <= 0) return s.stapel.shift();
        // Erzeugte Fragen: keine, die unter den letzten acht schon dran war
        let f = L.fragen();
        for (let n = 0; n < 20 && s.zuletzt.includes(f.q); n++) f = L.fragen();
        return f;
      }
      if (!s.stapel.length) s.stapel = mix(L.fragen);
      return s.stapel.shift();
    }

    function kopf() {
      const punkte = Array.from({ length: o.ziel }, (_, i) => `<i class="${i < s.imLevel ? "an" : ""}"></i>`).join("");
      const imZiel = s.lv >= o.level.length;
      const schild = imZiel ? `<span class="sp-schild"><b>🏁</b><span>${T("Ziel")}</span></span>`
        : `<span class="sp-schild"><small>${T("Level")}</small><b>${s.lv + 1}</b><span>/${o.level.length}</span></span>`;
      return `<div class="sp-kopf">
        <div class="sp-status">
          <div class="sp-zeile">${schild}<span class="sp-lvname">${imZiel ? T("Alle Level geschafft") : esc(o.level[s.lv].titel)}</span></div>
          <div class="sp-zeile">
            <span class="sp-fort" role="img" aria-label="${s.imLevel} ${T("von")} ${o.ziel}">${punkte}</span>
            <span class="sp-serie${s.serie >= 3 ? " heiss" : ""}" title="${T("richtige in Folge")}">🔥 ${s.serie}</span>
          </div>
        </div>
        ${B.kasse
          ? `<span class="sp-registrierkasse" style="${lage(F.kasse)}"><img src="${B.kasse}" alt=""><span class="sp-anzeige"><b class="sp-kasse${s.kasse < 0 ? " minus" : ""}">${geld(s.kasse)}</b></span></span>`
          : `<span class="sp-kasse${s.kasse < 0 ? " minus" : ""}">${geld(s.kasse)}</span>`}
      </div>`;
    }

    function zeigeKarte(innen, knopf, weiter, feiern) {
      el.innerHTML = kopf() + `<div class="sp-karte${feiern ? " sp-feier" : ""}">${innen}<div class="btn-row"><button type="button" class="btn">${knopf}</button></div></div>`;
      el.querySelector(".sp-karte .btn").addEventListener("click", weiter);
    }

    function naechste() {
      const f = ziehe();
      s.frage = f;
      s.zuletzt = [f.q].concat(s.zuletzt).slice(0, 8);
      const idx = f.fest ? f.options.map((_, i) => i) : mix(f.options.map((_, i) => i));
      el.innerHTML = kopf() + `<div class="sp-karte">${f.nochmal ? `<p class="sp-nochmal">🔁 ${T("Diese Frage hattest du falsch. Noch ein Versuch:")}</p>` : ""}<div class="sp-frage">${f.q}</div><div class="sp-antworten">${
        idx.map((i) => `<button type="button" class="choice" data-i="${i}">${f.options[i]}</button>`).join("")}</div>
        <div class="sp-rueck" aria-live="polite"></div></div>`;
      el.querySelectorAll(".sp-antworten .choice").forEach((b) => b.addEventListener("click", () => antwort(+b.dataset.i, b)));
      el.querySelector(".sp-karte").scrollIntoView({ block: "nearest" });
    }

    function antwort(i, knopf) {
      const f = s.frage, ok = i === f.right;
      el.querySelectorAll(".sp-antworten .choice").forEach((b) => {
        b.disabled = true;
        if (+b.dataset.i === f.right) b.classList.add("right");
      });
      // Fragen aus Funktionen zählen ihre Wartezeit herunter
      s.stapel.forEach((x) => { if (x.wieder) x.wieder--; });
      let praemie = 0;
      if (ok) {
        s.richtig++; s.imLevel++; s.serie++; s.kasse += o.betrag;
        if (o.praemien[s.serie]) { praemie = o.praemien[s.serie] * o.betrag; s.praemie += praemie; s.kasse += praemie; }
      } else {
        knopf.classList.add("wrong");
        s.falsch++; s.serie = 0; s.kasse -= o.betrag;
        if (f.thema) s.fehler[f.thema] = (s.fehler[f.thema] || 0) + 1;
        // Die Frage kommt später im Level noch einmal (nach 3–5 anderen)
        const wieder = Object.assign({}, f, { wieder: 3 + Math.floor(Math.random() * 3), nochmal: true });
        if (typeof o.level[s.lv].fragen === "function") s.stapel.push(wieder);
        else s.stapel.splice(Math.min(s.stapel.length, wieder.wieder), 0, wieder);
      }
      // Kopf aktualisieren
      el.querySelector(".sp-kopf").outerHTML = kopf();
      const rueck = el.querySelector(".sp-rueck");
      const fertigLevel = ok && s.imLevel >= o.ziel;
      const knopfText = !ok ? T("Verstanden") : fertigLevel ? (s.lv + 1 < o.level.length ? T("Level geschafft →") : T("Zur Abrechnung →")) : T("Nächste Frage →");
      rueck.innerHTML = `<p class="fb show ${ok ? "ok" : "hint"}">${ok ? "✔ +" + geld(o.betrag) : "✘ −" + geld(o.betrag) + " · " + T("Lies, warum:")} ${f.why ? T(f.why) : ""}</p>`
        + (praemie ? walze(s.serie, praemie) : "")
        + `<div class="btn-row"><button type="button" class="btn">${knopfText}</button></div>`;
      const btn = rueck.querySelector(".btn");
      btn.addEventListener("click", () => {
        if (!fertigLevel) return naechste();
        s.lv++;
        if (s.lv < o.level.length) levelStart(); else ende();
      });
      if (!ok || praemie) btn.scrollIntoView({ block: "nearest" });
      if (praemie && !ruhig) drehen(rueck.querySelector(".sp-walze"));
    }

    function walze(serie, praemie) {
      const jackpot = serie >= 10;
      const wort = jackpot ? o.jackpot : o.begriffe[Math.floor(Math.random() * o.begriffe.length)];
      const fenster = `<div class="sp-fenster"><span class="sp-band" data-wort="${esc(wort)}">${esc(wort)}</span></div>`;
      return `<div class="sp-walze${jackpot ? " jackpot" : ""}${B.automat ? " mit-bild" : ""}" role="status">
        ${jackpot && B.muenzen ? `<img class="sp-muenzen" src="${B.muenzen}" alt="">` : ""}
        ${B.automat ? `<div class="sp-automat" style="${lage(F.automat)}"><img src="${B.automat}" alt="">${fenster}</div>` : fenster}
        <p class="sp-plus">${serie} ${T("richtige in Folge")}: <b>+${geld(praemie)} ${T("Prämie")}</b></p></div>`;
    }

    function drehen(w) {
      const band = w.querySelector(".sp-band");
      const ziel = band.dataset.wort;
      const woerter = mix(o.begriffe.concat([o.jackpot, "🚲", "🔧", "💶"]));
      let n = 0;
      w.classList.add("dreht");
      const tick = () => {
        n++;
        if (n < 14) { band.textContent = woerter[n % woerter.length]; setTimeout(tick, 40 + n * 9); }
        else { band.textContent = ziel; w.classList.remove("dreht"); w.classList.add("steht"); }
      };
      tick();
    }

    function ende() {
      const stufe = (o.titel || []).reduce((n, [ab], i) => (s.kasse >= ab ? i : n), -1);
      const titel = stufe >= 0 ? o.titel[stufe][1] : "";
      const abz = stufe >= 0 && B.abzeichen && B.abzeichen[stufe] ? `<img class="sp-abzeichen" src="${B.abzeichen[stufe]}" alt="">` : "";
      const zeilen = o.abrechnung ? o.abrechnung(s, geld) : `<p>${geld(s.kasse)}</p>`;
      zeigeKarte(`${B.banner ? `<img class="sp-banner" src="${B.banner}" alt="">` : ""}<h3>${T("Abrechnung")}</h3>${zeilen}${titel ? `<div class="sp-ehrung">${abz}<p class="sp-titel">${esc(titel)}</p></div>` : ""}
        <p class="sp-klein">${T("Zeig dein Ergebnis deinem Nachbarn – oder spiel noch eine Runde. Die Fragen kommen neu gemischt.")}</p>`,
        T("↻ Neue Runde"), () => { neu(); el.scrollIntoView({ block: "start" }); }, true);
    }

    neu();
  }

  window.Spiel = Spiel;
})();
