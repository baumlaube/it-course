/* WiK-Kurs · Seriendruck: drei Bausteine für die Lernschritte.
   - Seriendruck.vorschau(el, opts): Brief mit Feldern, mit ◀ ▶ durch die Datensätze blättern, Feldnamen ein/aus (wie Strg+F9).
   - Seriendruck.einsetzen(el, opts): Lückenbrief – Feld antippen, dann die Lücke antippen (geht auch mit dem Finger).
   - Seriendruck.bedingung(el, opts): Bedingter Text wie in Writer – Bedingung, Dann, Sonst eintippen, sofort für jede Zeile sehen,
     was herauskommt. Erklärt typische Fehler (ein =, fehlende Anführungszeichen, W statt w, falscher Spaltenname …).
   Nichts wird gespeichert. Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const T = (x) => (window.T ? window.T(x) : x);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const zeile = (kopf, werte) => Object.fromEntries(kopf.map((k, i) => [k, werte[i]]));

  /* ---------- Bedingung auswerten wie Writer (vereinfacht: Feld == "Wert" oder Feld != "Wert") ---------- */
  function pruefe(text, kopf) {
    const s = text.trim();
    if (!s) return { fehler: "Die Bedingung ist noch leer." };
    if (/[„“”‚‘’»«]/.test(s)) return { fehler: "Das sind typografische Anführungszeichen („…“). Writer braucht gerade Zeichen: \"w\". Tipp: Umschalt + 2." };
    let m = s.match(/^([^\s=!"]+)\s*(==|!=)\s*"([^"]*)"$/);
    if (m) {
      const [, feld, op, wert] = m;
      if (!kopf.includes(feld)) {
        const nah = kopf.find((k) => k.toLowerCase() === feld.toLowerCase());
        return { fehler: nah ? `Den Spaltennamen „${feld}“ gibt es nicht. Groß und klein zählt: Er heißt „${nah}“.`
                             : `Den Spaltennamen „${feld}“ gibt es nicht. Die Spalten heißen: ${kopf.join(", ")}.` };
      }
      return { test: (r) => (op === "==" ? r[feld] === wert : r[feld] !== wert), feld, op, wert };
    }
    if (/^[^\s=!"]+\s*=\s*"[^"]*"$/.test(s)) return { fehler: "Ein einzelnes = vergleicht nicht. Schreib zwei: ==" };
    if (/^[^\s=!"]+\s*(==|!=)\s*[^"\s]+$/.test(s)) return { fehler: "Text steht in Anführungszeichen: \"w\" – nicht w." };
    if (/^[^\s=!"]+\s*(==|!=)\s*"[^"]*$/.test(s)) return { fehler: "Das schließende Anführungszeichen fehlt." };
    return { fehler: "So versteht Writer die Bedingung nicht. Muster: Geschlecht == \"w\"" };
  }

  /* ---------- Vorlage füllen: «Feld» und {?Bedingung|Dann|Sonst} ---------- */
  function fuelle(vorlage, r, namen, kopf) {
    return vorlage.replace(/\{\?([^|}]*)\|([^|}]*)\|([^}]*)\}|«([^»]+)»/g, (all, bed, dann, sonst, feld) => {
      if (feld) return namen ? `<span class="sd-feld">${esc(feld)}</span>` : `<span class="sd-feld wert">${esc(r[feld] ?? "")}</span>`;
      if (namen) return `<span class="sd-feld bed" title="${esc(bed)}">${T("Bedingter Text")}</span>`;
      const p = pruefe(bed, kopf);
      return `<span class="sd-feld wert">${esc(p.test && p.test(r) ? dann : sonst)}</span>`;
    });
  }

  /* ---------- 1 · Vorschau ---------- */
  function vorschau(el, o) {
    const daten = o.zeilen.map((w) => zeile(o.kopf, w));
    let i = 0, namen = false;
    el.classList.add("sd-vorschau");
    el.innerHTML = `<div class="sd-leiste">
        <button type="button" class="btn secondary sd-zurueck" aria-label="${T("Voriger Datensatz")}">◀</button>
        <span class="sd-zahl" aria-live="polite"></span>
        <button type="button" class="btn secondary sd-vor" aria-label="${T("Nächster Datensatz")}">▶</button>
        <button type="button" class="btn secondary sd-namen" data-tipp="${T("Wie Strg + F9 in Writer: Feldnamen oder Inhalte zeigen")}">${T("Feldnamen zeigen")}</button>
      </div>
      <div class="sd-blatt ${o.klasse || ""}"></div>
      ${o.tabelle ? '<div class="sd-quelle tabelle-scroll"></div>' : ""}`;
    const blatt = el.querySelector(".sd-blatt"), zahl = el.querySelector(".sd-zahl"), nb = el.querySelector(".sd-namen");
    const quelle = el.querySelector(".sd-quelle");
    function zeig() {
      blatt.innerHTML = fuelle(o.vorlage, daten[i], namen, o.kopf);
      zahl.textContent = namen ? T("Hauptdokument") : `${T("Brief")} ${i + 1} ${T("von")} ${daten.length}`;
      nb.textContent = namen ? T("Inhalte zeigen") : T("Feldnamen zeigen");
      el.querySelector(".sd-zurueck").disabled = namen; el.querySelector(".sd-vor").disabled = namen;
      if (quelle) {
        quelle.innerHTML = `<p class="sd-quelle-titel">${T("Datenquelle")}</p><table class="sd-tab"><thead><tr><th></th>${o.kopf.map((k) => `<th>${esc(k)}</th>`).join("")}</tr></thead><tbody>`
          + o.zeilen.map((w, k) => `<tr class="${!namen && k === i ? "an" : ""}"><td>${k + 2}</td>${w.map((v) => `<td>${esc(v)}</td>`).join("")}</tr>`).join("")
          + "</tbody></table>";
      }
    }
    el.querySelector(".sd-zurueck").addEventListener("click", () => { i = (i + daten.length - 1) % daten.length; zeig(); });
    el.querySelector(".sd-vor").addEventListener("click", () => { i = (i + 1) % daten.length; zeig(); });
    nb.addEventListener("click", () => { namen = !namen; zeig(); });
    zeig();
  }

  /* ---------- 2 · Felder einsetzen ---------- */
  function einsetzen(el, o) {
    // o.text: Brief mit Lücken [[Feld]]; o.kopf: Spalten, die als Kärtchen angeboten werden; o.fb: Rückmeldung
    el.classList.add("training", "sd-einsetzen");
    const luecken = [];
    const html = esc(o.text).replace(/\[\[([^\]]+)\]\]/g, (a, f) => { luecken.push(f); return `<button type="button" class="sd-luecke" data-i="${luecken.length - 1}">?</button>`; })
      .replace(/\n/g, "<br>");
    el.innerHTML = `<p class="sd-hinweis">${T("Tipp ein Feld an – dann die Lücke, in die es gehört.")}</p>
      <div class="sd-chips">${o.kopf.map((k) => `<button type="button" class="sd-chip" data-f="${esc(k)}">«${esc(k)}»</button>`).join("")}</div>
      <div class="sd-blatt">${html}</div>
      <div class="btn-row"><button type="button" class="btn sd-pruefen">${T("Prüfen")}</button></div>
      <p class="fb" aria-live="polite"></p>`;
    let wahl = null;
    const fb = el.querySelector(".fb");
    el.querySelectorAll(".sd-chip").forEach((c) => c.addEventListener("click", () => {
      el.querySelectorAll(".sd-chip").forEach((x) => x.classList.toggle("an", x === c && wahl !== c.dataset.f));
      wahl = wahl === c.dataset.f ? null : c.dataset.f;
    }));
    el.querySelectorAll(".sd-luecke").forEach((l) => l.addEventListener("click", () => {
      if (!wahl) { window.Kurs.feedback(fb, T("Tipp zuerst oben ein Feld an."), "info"); return; }
      l.textContent = `«${wahl}»`; l.dataset.f = wahl; l.classList.add("voll"); l.classList.remove("falsch");
    }));
    el.querySelector(".sd-pruefen").addEventListener("click", () => {
      let ok = 0;
      el.querySelectorAll(".sd-luecke").forEach((l) => {
        const r = l.dataset.f === luecken[+l.dataset.i];
        l.classList.toggle("falsch", !r && !!l.dataset.f); l.classList.toggle("richtig", r);
        if (r) ok++;
      });
      if (ok === luecken.length) {
        window.Kurs.feedback(fb, o.gut || T("✔ Alle Felder sitzen."), "ok");
        el.classList.add("fertig");
      } else window.Kurs.feedback(fb, `${ok} ${T("von")} ${luecken.length} ${T("Lücken stimmen. Die roten noch einmal.")}`, "hint");
    });
  }

  /* ---------- 3 · Bedingter Text ---------- */
  function bedingung(el, o) {
    // o.kopf, o.zeilen, o.ziel(r) → erwarteter Text, o.zeigen: Spalten in der Tabelle, o.start: {bed, dann, sonst}
    const daten = o.zeilen.map((w) => zeile(o.kopf, w));
    el.classList.add("training", "sd-bedingung");
    const st = o.start || {};
    el.innerHTML = `<div class="sd-dialog" role="group" aria-label="${T("Feldbefehl: Bedingter Text")}">
        <p class="sd-dialog-titel">${T("Feldbefehle › Funktionen › Bedingter Text")}</p>
        <label>${T("Bedingung")} <input class="sd-bed" spellcheck="false" autocomplete="off" autocapitalize="off" value="${esc(st.bed || "")}"></label>
        <label>${T("Dann")} <input class="sd-dann" spellcheck="false" autocomplete="off" value="${esc(st.dann || "")}"></label>
        <label>${T("Sonst")} <input class="sd-sonst" spellcheck="false" autocomplete="off" value="${esc(st.sonst || "")}"></label>
      </div>
      <p class="fb show info sd-meldung" aria-live="polite"></p>
      <div class="tabelle-scroll"><table class="sd-tab"><thead><tr>${o.zeigen.map((k) => `<th>${esc(k)}</th>`).join("")}<th>${T("Writer schreibt")}</th><th>${T("Soll")}</th><th></th></tr></thead><tbody></tbody></table></div>`;
    const [bed, dann, sonst] = [".sd-bed", ".sd-dann", ".sd-sonst"].map((s) => el.querySelector(s));
    const body = el.querySelector("tbody"), meld = el.querySelector(".sd-meldung");
    function rechne() {
      const p = pruefe(bed.value, o.kopf);
      let ok = 0;
      body.innerHTML = daten.map((r) => {
        const ist = p.test ? (p.test(r) ? dann.value : sonst.value) : "";
        const soll = o.ziel(r), r_ = p.test && ist === soll;
        if (r_) ok++;
        return `<tr class="${r_ ? "ok" : p.test ? "nein" : ""}">${o.zeigen.map((k) => `<td>${esc(r[k]).replace(/ $/, "␣")}</td>`).join("")}`
          + `<td><b>${esc(ist) || (p.test ? "<i>" + T("(leer)") + "</i>" : "–")}</b></td><td>${esc(soll) || "<i>" + T("(leer)") + "</i>"}</td><td>${p.test ? (r_ ? "✔" : "✘") : ""}</td></tr>`;
      }).join("");
      if (p.fehler) { meld.className = "fb show hint sd-meldung"; meld.innerHTML = T(p.fehler); el.classList.remove("fertig"); return; }
      if (ok === daten.length) {
        meld.className = "fb show ok sd-meldung"; meld.innerHTML = o.gut || T("✔ Jeder Brief bekommt den richtigen Text.");
        el.classList.add("fertig");
      } else {
        meld.className = "fb show hint sd-meldung";
        const keiner = daten.every((r) => !p.test(r)), alle = daten.every((r) => p.test(r));
        const tipp = (keiner && p.op === "==") ? T(`Die Bedingung trifft auf keine Zeile zu. Steht „${p.wert}“ wirklich genau so in der Spalte ${p.feld}? Groß und klein, Leerzeichen!`)
          : (alle && p.op === "==") ? T("Die Bedingung trifft auf alle Zeilen zu.")
          : T("Die Bedingung funktioniert. Schau, ob Dann und Sonst richtig herum stehen und ob ein Buchstabe fehlt.");
        meld.innerHTML = `${ok} ${T("von")} ${daten.length} ${T("Briefen stimmen.")} ${tipp}`;
      }
    }
    [bed, dann, sonst].forEach((x) => x.addEventListener("input", rechne));
    rechne();
  }

  window.Seriendruck = { vorschau, einsetzen, bedingung, pruefe };
})();
