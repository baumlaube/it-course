/* WiK-Kurs · Seriendruck: drei Bausteine für die Lernschritte.
   - Seriendruck.vorschau(el, opts): Brief mit Feldern, mit ◀ ▶ durch die Datensätze blättern, Feldnamen ein/aus (wie Strg+F9).
   - Seriendruck.einsetzen(el, opts): Lückenbrief – Feld antippen, dann die Lücke antippen (geht auch mit dem Finger).
   - Seriendruck.bedingung(el, opts): Bedingter Text wie in Writer – Bedingung, Dann, Sonst eintippen, sofort für jede Zeile sehen,
     was herauskommt. Erklärt typische Fehler (ein =, fehlende Anführungszeichen, W statt w, falscher Spaltenname, "60" bei Zahlen,
     => statt >=, Grenze verfehlt …). Mit versteckt: true als Versteckter Absatz (Bedingung = wann der Absatz verschwindet).
   - Seriendruck.filter(el, opts): Standardfilter wie in Calc (1–2 Bedingungen, UND/ODER) – welche Zeilen kommen ins Blatt Auswahl?
   - Seriendruck.etiketten(el, opts): Sortierschlüssel wählen, die Etiketten erscheinen in dieser Reihenfolge auf dem Bogen.
   - In der Vorschau blendet {#Bedingung} in einem <p> diesen Absatz aus (wie das Feld Versteckter Absatz).
   Nichts wird gespeichert. Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const T = (x) => (window.T ? window.T(x) : x);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const zeile = (kopf, werte) => Object.fromEntries(kopf.map((k, i) => [k, werte[i]]));

  /* ---------- Bedingung auswerten wie Writer: Feld == "Text", Feld != "Text", Feld OP Zahl (OP: == != < > <= >=) ----------
     zahlen: Spalten, in denen Zahlen stehen (dort keine Anführungszeichen – sonst trifft Writer keine Zeile). */
  function pruefe(text, kopf, zahlen) {
    zahlen = zahlen || [];
    const s = text.trim();
    if (!s) return { fehler: "Die Bedingung ist noch leer." };
    if (/[„“”‚‘’»«]/.test(s)) return { fehler: "Das sind typografische Anführungszeichen („…“). Writer braucht gerade Zeichen: \"w\". Tipp: Umschalt + 2." };
    if (/=\s*[<>]/.test(s) && !/[<>]\s*=/.test(s)) return { fehler: "Erst das Zeichen < oder >, dann das =. Also >= oder <=." };
    const m = s.match(/^([^\s=!<>"]+)\s*(==|!=|<=|>=|<|>)\s*(.*)$/);
    if (m) {
      const [, feld, op, rest] = m;
      if (!kopf.includes(feld)) {
        const nah = kopf.find((k) => k.toLowerCase() === feld.toLowerCase());
        return { fehler: nah ? `Den Spaltennamen „${feld}“ gibt es nicht. Groß und klein zählt: Er heißt „${nah}“.`
                             : `Den Spaltennamen „${feld}“ gibt es nicht. Die Spalten heißen: ${kopf.join(", ")}.` };
      }
      const zahl = zahlen.includes(feld);
      let q = rest.match(/^"([^"]*)"$/);
      if (q) {
        if (zahl) return { fehler: `In der Spalte ${feld} stehen Zahlen. Zahlen schreibst du ohne Anführungszeichen: ${feld} ${op} ${q[1] || 60}. Mit Anführungszeichen passt keine Zeile.` };
        if (op !== "==" && op !== "!=") return { fehler: "Größer und kleiner gehen nur mit Zahlen. Bei Text nimmst du == oder !=." };
        const wert = q[1];
        return { test: (r) => (op === "==" ? r[feld] === wert : r[feld] !== wert), feld, op, wert };
      }
      if (/^-?\d+$/.test(rest)) {
        if (!zahl) return { fehler: `In der Spalte ${feld} steht Text. Text steht in Anführungszeichen: "${rest}".` };
        const w = Number(rest);
        const f = { "==": (a) => a === w, "!=": (a) => a !== w, "<": (a) => a < w, ">": (a) => a > w, "<=": (a) => a <= w, ">=": (a) => a >= w }[op];
        return { test: (r) => f(Number(r[feld])), feld, op, wert: w, zahl: true };
      }
      if (/^"[^"]*$/.test(rest)) return { fehler: "Das schließende Anführungszeichen fehlt." };
      if (rest && !/[\s"]/.test(rest)) return { fehler: zahl ? "Hinter das Zeichen gehört eine Zahl, z. B. 60." : "Text steht in Anführungszeichen: \"w\" – nicht w." };
    }
    if (/^[^\s=!<>"]+\s*=\s*("[^"]*"|-?\d+)$/.test(s)) return { fehler: "Ein einzelnes = vergleicht nicht. Schreib zwei: ==" };
    return { fehler: "So versteht Writer die Bedingung nicht. Muster: Geschlecht == \"w\" oder Tage >= 60" };
  }

  const zahlSpalten = (kopf, daten) => kopf.filter((k) => daten.length && daten.every((r) => typeof r[k] === "number"));

  /* ---------- Vorlage füllen: «Feld» und {?Bedingung|Dann|Sonst} ---------- */
  function fuelle(vorlage, r, namen, kopf, zahlen) {
    vorlage = vorlage.replace(/<p>((?:(?!<\/p>).)*?)\{#([^}]*)\}((?:(?!<\/p>).)*?)<\/p>/g, (all, a, bed, b) => {
      if (namen) return `<p>${a}<span class="sd-feld bed" title="${esc(bed)}">${T("Versteckter Absatz")}</span>${b}</p>`;
      const p = pruefe(bed, kopf, zahlen);
      return p.test && p.test(r) ? "" : `<p>${a}${b}</p>`;
    });
    return vorlage.replace(/\{\?([^|}]*)\|([^|}]*)\|([^}]*)\}|«([^»]+)»/g, (all, bed, dann, sonst, feld) => {
      if (feld) return namen ? `<span class="sd-feld">${esc(feld)}</span>` : `<span class="sd-feld wert">${esc(r[feld] ?? "")}</span>`;
      if (namen) return `<span class="sd-feld bed" title="${esc(bed)}">${T("Bedingter Text")}</span>`;
      const p = pruefe(bed, kopf, zahlen);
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
      blatt.innerHTML = fuelle(o.vorlage, daten[i], namen, o.kopf, zahlSpalten(o.kopf, daten));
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
      } else window.Kurs.feedback(fb, `${ok} ${T("von")} ${luecken.length} ${T("Lücken stimmen. Füll die leeren und verbessere die roten.")}`, "hint");
    });
  }

  /* ---------- 3 · Bedingter Text ---------- */
  function bedingung(el, o) {
    // o.kopf, o.zeilen, o.ziel(r) → erwarteter Text, o.zeigen: Spalten in der Tabelle, o.start: {bed, dann, sonst}
    // o.versteckt: Versteckter Absatz statt Bedingter Text – nur eine Bedingung; o.ziel(r) → true, wenn der Absatz im Brief stehen soll.
    const daten = o.zeilen.map((w) => zeile(o.kopf, w));
    const zahlen = zahlSpalten(o.kopf, daten);
    el.classList.add("training", "sd-bedingung");
    const st = o.start || {};
    const DA = T("steht da"), WEG = T("ausgeblendet");
    el.innerHTML = `<div class="sd-dialog" role="group" aria-label="${o.versteckt ? T("Feldbefehl: Versteckter Absatz") : T("Feldbefehl: Bedingter Text")}">
        <p class="sd-dialog-titel">${o.versteckt ? T("Feldbefehle › Funktionen › Versteckter Absatz") : T("Feldbefehle › Funktionen › Bedingter Text")}</p>
        <label>${T("Bedingung")} <input class="sd-bed" spellcheck="false" autocomplete="off" autocapitalize="off" value="${esc(st.bed || "")}"></label>
        ${o.versteckt ? "" : `<label>${T("Dann")} <input class="sd-dann" spellcheck="false" autocomplete="off" value="${esc(st.dann || "")}"></label>
        <label>${T("Sonst")} <input class="sd-sonst" spellcheck="false" autocomplete="off" value="${esc(st.sonst || "")}"></label>`}
      </div>
      <p class="fb show info sd-meldung" aria-live="polite"></p>
      <div class="tabelle-scroll"><table class="sd-tab"><thead><tr>${o.zeigen.map((k) => `<th>${esc(k)}</th>`).join("")}<th>${o.versteckt ? T("Absatz im Brief") : T("Writer schreibt")}</th><th>${T("Soll")}</th><th></th></tr></thead><tbody></tbody></table></div>`;
    const [bed, dann, sonst] = [".sd-bed", ".sd-dann", ".sd-sonst"].map((s) => el.querySelector(s));
    const body = el.querySelector("tbody"), meld = el.querySelector(".sd-meldung");
    function rechne() {
      const p = pruefe(bed.value, o.kopf, zahlen);
      let ok = 0, grenze = false;
      body.innerHTML = daten.map((r) => {
        const ist = p.test ? (o.versteckt ? (p.test(r) ? WEG : DA) : (p.test(r) ? dann.value : sonst.value)) : "";
        const soll = o.versteckt ? (o.ziel(r) ? DA : WEG) : o.ziel(r), r_ = p.test && ist === soll;
        if (p.test && !r_ && p.zahl && Number(r[p.feld]) === p.wert) grenze = true;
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
        const ist = (r) => (p.test(r) ? dann.value : sonst.value), leerz = !o.versteckt && daten.some((r) => ist(r) !== o.ziel(r) && ist(r).trim() === o.ziel(r));
        const tipp = (!o.versteckt && !dann.value && !sonst.value) ? T("Die Bedingung ist lesbar. Schreib jetzt, welcher Text bei Dann und welcher bei Sonst stehen soll.")
          : leerz ? T("Bei Dann oder Sonst steht am Anfang oder Ende ein Leerzeichen zu viel. Lösch es hier. Das Leerzeichen tippst du später im Brief.")
          : (!o.versteckt && ok === 0 && daten.every((r) => (p.test(r) ? sonst.value : dann.value) === o.ziel(r))) ? T("Genau verkehrt herum! Dreh die Bedingung um oder tausch Dann und Sonst.")
          : (o.versteckt && ok === 0) ? T("Genau verkehrt herum! Beim Versteckten Absatz sagt die Bedingung, wann der Absatz verschwindet.")
          : grenze ? T(`Fast! Schau auf die Grenze: Was passiert genau bei ${p.wert}? > heißt „größer“, >= heißt „größer oder gleich“.`)
          : (keiner && p.op === "==") ? T(`Die Bedingung trifft auf keine Zeile zu. Steht „${p.wert}“ wirklich genau so in der Spalte ${p.feld}? Groß und klein, Leerzeichen!`)
          : (alle && p.op === "==") ? T("Die Bedingung trifft auf alle Zeilen zu.")
          : o.versteckt ? T("Prüf, bei welchen Zeilen der Absatz verschwinden soll.")
          : T("Schau auf eine Zeile mit ✘: Stimmt deine Bedingung dort? Dann schreibt Writer den Dann-Text, sonst den Sonst-Text. Prüf auch die Buchstaben.");
        meld.innerHTML = `${ok} ${T("von")} ${daten.length} ${T("Briefen stimmen.")} ${tipp}`;
      }
    }
    [bed, dann, sonst].forEach((x) => x && x.addEventListener("input", rechne));
    rechne();
  }

  /* ---------- 4 · Standardfilter wie in Calc (Modul 4) ----------
     o.kopf, o.zeilen, o.zeigen (Spalten in der Tabelle), o.ziel(r) → true, wenn die Zeile ins Blatt Auswahl soll,
     o.zeilenFilter: 1 oder 2 Bedingungszeilen. Vergleich wie Calc: Text ohne Groß/klein, ganze Zelle; Zahlen als Zahl. */
  const OPS = { "=": (a, b) => a === b, "<>": (a, b) => a !== b, ">": (a, b) => a > b, "<": (a, b) => a < b, ">=": (a, b) => a >= b, "<=": (a, b) => a <= b };
  function filter(el, o) {
    const daten = o.zeilen.map((w) => zeile(o.kopf, w));
    const zahlen = zahlSpalten(o.kopf, daten);
    const n = o.zeilenFilter || 1;
    el.classList.add("training", "sd-filter");
    const opt = (liste, wahl) => liste.map((x) => `<option${x === wahl ? " selected" : ""}>${esc(x)}</option>`).join("");
    const reihe = (i) => `<div class="sd-frow">
        ${i ? `<select class="sd-verkn" aria-label="${T("Verknüpfung")}">${opt(["– keine –", "UND", "ODER"], "UND")}</select>` : `<span class="sd-verkn-leer"></span>`}
        <select class="sd-feld-w" aria-label="${T("Feldname")}">${opt(["– keine –", ...o.kopf], "– keine –")}</select>
        <select class="sd-op" aria-label="${T("Bedingung")}">${opt(Object.keys(OPS), "=")}</select>
        <input class="sd-wert" aria-label="${T("Wert")}" spellcheck="false" autocomplete="off" autocapitalize="off"></div>`;
    el.innerHTML = `<div class="sd-dialog sd-fdialog" role="group" aria-label="${T("Standardfilter")}">
        <p class="sd-dialog-titel">${T("Daten › Weitere Filter › Standardfilter")}</p>
        <div class="sd-frow sd-fkopf"><span>${T("Verknüpfung")}</span><span>${T("Feldname")}</span><span>${T("Bedingung")}</span><span>${T("Wert")}</span></div>
        ${Array.from({ length: n }, (_, i) => reihe(i)).join("")}
      </div>
      <p class="fb show info sd-meldung" aria-live="polite"></p>
      <div class="tabelle-scroll"><table class="sd-tab"><thead><tr>${o.zeigen.map((k) => `<th>${esc(k)}</th>`).join("")}<th>${T("Ins Blatt Auswahl?")}</th><th>${T("Soll")}</th><th></th></tr></thead><tbody></tbody></table></div>`;
    const reihen = [...el.querySelectorAll(".sd-frow:not(.sd-fkopf)")], body = el.querySelector("tbody"), meld = el.querySelector(".sd-meldung");
    const bedingungen = () => reihen.map((r, i) => ({
      verkn: i ? r.querySelector(".sd-verkn").value : "", feld: r.querySelector(".sd-feld-w").value,
      op: r.querySelector(".sd-op").value, wert: r.querySelector(".sd-wert").value.trim() }))
      .filter((b) => b.feld !== "– keine –" && (b.verkn !== "– keine –"));
    function trifft(b, r) {
      const zahl = zahlen.includes(b.feld);
      if (zahl) { const w = Number(b.wert.replace(/\.(?=\d{3}(\D|$))/g, "").replace(",", ".")); return b.wert !== "" && !isNaN(w) && OPS[b.op](Number(r[b.feld]), w); }
      return OPS[b.op](String(r[b.feld]).toLowerCase(), b.wert.toLowerCase());
    }
    function rechne() {
      const bs = bedingungen();
      let ok = 0, treffer = 0;
      const test = (r) => bs.reduce((acc, b, i) => (i === 0 ? trifft(b, r) : b.verkn === "ODER" ? acc || trifft(b, r) : acc && trifft(b, r)), false);
      body.innerHTML = daten.map((r) => {
        const ist = bs.length ? test(r) : false, soll = o.ziel(r), r_ = bs.length && ist === soll;
        if (r_) ok++;
        if (ist) treffer++;
        return `<tr class="${!bs.length ? "" : r_ ? "ok" : "nein"}${ist ? " an" : ""}">${o.zeigen.map((k) => `<td>${esc(r[k])}</td>`).join("")}`
          + `<td><b>${bs.length ? (ist ? T("ja") : "–") : ""}</b></td><td>${soll ? T("ja") : "–"}</td><td>${bs.length ? (r_ ? "✔" : "✘") : ""}</td></tr>`;
      }).join("");
      if (!bs.length) { meld.className = "fb show info sd-meldung"; meld.innerHTML = T("Wähl einen Feldnamen und schreib einen Wert."); el.classList.remove("fertig"); return; }
      if (ok === daten.length) {
        meld.className = "fb show ok sd-meldung"; meld.innerHTML = o.gut || T("✔ Genau die Richtigen landen im Blatt Auswahl.");
        el.classList.add("fertig"); return;
      }
      el.classList.remove("fertig");
      meld.className = "fb show hint sd-meldung";
      const zuViel = daten.some((r) => test(r) && !o.ziel(r)), zuWenig = daten.some((r) => !test(r) && o.ziel(r));
      const tipp = treffer === 0 ? T("Keine Zeile passt. Steht der Wert genau so in der Spalte? Leerzeichen, Tippfehler?")
        : (zuViel && n > 1 && bs.length < 2) ? T("Zu viele! Hier reicht eine Bedingung nicht – nimm die zweite Zeile mit UND dazu.")
        : zuViel ? T("Zu viele: Es kommen Zeilen mit, die keinen Brief bekommen dürfen.")
        : zuWenig ? T("Zu wenige: Es fehlen Zeilen. Schau auf die Grenze: Gehört der Wert selbst dazu? Prüf Zeichen und Zahl.")
        : "";
      meld.innerHTML = `${ok} ${T("von")} ${daten.length} ${T("Zeilen stimmen.")} ${tipp}`;
    }
    el.querySelectorAll("select, input").forEach((x) => x.addEventListener("input", rechne));
    rechne();
  }

  /* ---------- 5 · Sortieren und Etiketten (Modul 4) ----------
     o.kopf, o.zeilen, o.aufschrift: Text mit «Feld» und \n, o.soll: Spalten in der richtigen Sortier-Reihenfolge. */
  function etiketten(el, o) {
    const daten = o.zeilen.map((w) => zeile(o.kopf, w));
    const vgl = (a, b) => String(a).localeCompare(String(b), "de", { numeric: true });
    const sortiert = (keys) => daten.slice().sort((a, b) => { for (const k of keys) { const c = vgl(a[k], b[k]); if (c) return c; } return 0; });
    const soll = sortiert(o.soll);
    el.classList.add("training", "sd-etiketten");
    const opt = ["– keine –", ...o.kopf].map((x) => `<option>${esc(x)}</option>`).join("");
    el.innerHTML = `<div class="sd-dialog" role="group" aria-label="${T("Sortieren")}">
        <p class="sd-dialog-titel">${T("Daten › Sortieren …")}</p>
        ${o.soll.map((_, i) => `<label>${T("Sortierschlüssel")} ${i + 1} <select class="sd-key">${opt}</select></label>`).join("")}
      </div>
      <p class="fb show info sd-meldung" aria-live="polite"></p>
      <p class="sd-quelle-titel">${T("So kommen die Etiketten aus dem Drucker")}</p>
      <div class="sd-bogen"></div>`;
    const keys = [...el.querySelectorAll(".sd-key")], bogen = el.querySelector(".sd-bogen"), meld = el.querySelector(".sd-meldung");
    function zeig() {
      const k = keys.map((s) => s.value).filter((v) => v !== "– keine –");
      const liste = sortiert(k);
      bogen.innerHTML = liste.map((r, i) => `<div class="sd-etikett${liste[i] === soll[i] ? "" : " falsch"}"><span class="sd-etikett-nr">${i + 1}</span>`
        + esc(o.aufschrift.replace(/«([^»]+)»/g, (a, f) => r[f] ?? "")).replace(/\n/g, "<br>") + "</div>").join("");
      const gleich = liste.every((r, i) => r === soll[i]);
      if (gleich && k.length) {
        meld.className = "fb show ok sd-meldung"; meld.innerHTML = o.gut || T("✔ Die Etiketten liegen in der richtigen Reihenfolge.");
        el.classList.add("fertig"); return;
      }
      el.classList.remove("fertig");
      meld.className = `fb show ${k.length ? "hint" : "info"} sd-meldung`;
      meld.innerHTML = !k.length ? T("Ohne Sortieren kommen die Etiketten so, wie sie in der Liste stehen. Rot heißt: Dieses Etikett liegt noch am falschen Platz. Wähl einen Sortierschlüssel.")
        : k[0] !== o.soll[0] ? T(o.tipp1 || "Was ist am wichtigsten? Das kommt in Sortierschlüssel 1.")
        : k.some((x, i) => x !== o.soll[i]) ? T(`Sortierschlüssel 1 stimmt. Bei gleichem ${o.soll[0]} zählt als Nächstes: ${o.soll[1]}. Schau auf Sortierschlüssel 2.`)
        : T(`Schon besser! Rot markiert: Innerhalb der Gruppe stimmt die Reihenfolge noch nicht – nimm Sortierschlüssel ${k.length + 1} dazu.`);
    }
    keys.forEach((s) => s.addEventListener("input", zeig));
    zeig();
  }

  window.Seriendruck = { vorschau, einsetzen, bedingung, filter, etiketten, pruefe };
})();
