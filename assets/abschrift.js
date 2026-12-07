/* WiK-Kurs · Auswertung der 10-Minuten-Abschrift.
   Rechenweg wie in der Excel-Datei „10-Minuten-Abschriften“ (Bernhard Seibert, nach einer Vorlage von Otto Griechbaum):
   - Mindestanschlagszahl M (für 10 Minuten).
   - Bonus: Wer mehr als M + 400 Anschläge schafft, bekommt je angefangene 200 Anschläge darüber hinaus 1 Fehler erlassen
     (Excel: INT((A − (M+400) + 200) / 200), wenn A − (M+400) ≥ 1).
   - Fehlernote: Fehler (nach Erlass) × min(M, 1000) / A  ≤ 1 → 1, ≤ 2 → 2, … ≤ 5 → 5, sonst 6.
     Bei M ≥ 1000 heißt das: Fehler je 1000 Anschläge.
   - Abzug für zu wenige Anschläge: ab M 0, je angefangene 50 darunter 1 Note mehr (bis M − 250), noch weniger → 6.
   - Note = Fehlernote + Abzug, höchstens 6.
   Nichts wird gespeichert (Schul-PCs im Kioskmodus). */
(function () {
  "use strict";
  const T = (x) => (window.T ? window.T(x) : x);

  function bewerte(A, F, M) {
    const ueber = A - (M + 400);
    const erlassen = ueber >= 1 ? Math.floor((ueber + 200) / 200) : 0;
    const netto = F - erlassen;
    const basis = Math.min(M, 1000);
    let fehlernote = 6;
    for (let k = 1; k <= 5; k++) if (netto * basis <= k * A) { fehlernote = k; break; }
    let abzug = 6;
    for (let k = 0; k <= 5; k++) if (A >= M - 50 * k) { abzug = k; break; }
    return { erlassen, netto, basis, fehlernote, abzug, note: Math.min(6, fehlernote + abzug),
             proMin: A / 10, quote: (netto * basis) / A };
  }
  window.Abschrift = { bewerte };

  const zahl = (el) => { const v = el.value.trim(); return v === "" ? null : Number(v); };
  const fmt = (x, n = 1) => x.toLocaleString("de-DE", { minimumFractionDigits: n, maximumFractionDigits: n });

  /* Einzelauswertung für Schülerinnen und Schüler */
  function einzeln(root) {
    const kl = root.querySelector("[name=klasse]"), m = root.querySelector("[name=mindest]");
    const a = root.querySelector("[name=anschlaege]"), f = root.querySelector("[name=fehler]");
    const out = root.querySelector(".abschrift-ergebnis");
    kl.addEventListener("change", () => { if (kl.value) m.value = kl.value; rechne(); });
    function rechne() {
      const A = zahl(a), F = zahl(f), M = zahl(m);
      if (!A || F === null || !M || A < 1 || F < 0 || M < 1) { out.hidden = true; return; }
      const r = bewerte(A, F, M);
      const zeilen = [
        `${T("Anschläge pro Minute")}: <b>${fmt(r.proMin)}</b> (${T("Ziel")}: ${fmt(M / 10, 0)})`,
        r.erlassen ? `${T("Bonus für viele Anschläge")}: <b>${r.erlassen}</b> ${T(r.erlassen === 1 ? "Fehler erlassen" : "Fehler erlassen")}` : null,
        `${T("Fehler je")} ${r.basis} ${T("Anschläge")}: <b>${fmt(Math.max(r.quote, 0), 2)}</b> → ${T("Fehlernote")} <b>${r.fehlernote}</b>`,
        r.abzug ? `${T("Zu wenige Anschläge")}: <b>+${r.abzug}</b> ${T(r.abzug === 1 ? "Note" : "Noten")}` : `${T("Mindestanschläge erreicht")} ✓`,
      ].filter(Boolean);
      out.innerHTML = `<p class="abschrift-note">${T("Note")} <b>${r.note}</b></p><ul>${zeilen.map((z) => `<li>${z}</li>`).join("")}</ul>`;
      out.hidden = false;
    }
    [a, f, m].forEach((el) => el.addEventListener("input", rechne));
  }

  /* Klassenliste für Lehrkräfte: wie die Excel-Tabelle, mit Mittelwerten und Drucken */
  function liste(root) {
    const m = root.querySelector("[name=mindest-liste]"), body = root.querySelector("tbody");
    const foot = root.querySelector("tfoot");
    function zeile() {
      const tr = document.createElement("tr");
      tr.innerHTML = `<td class="nr"></td><td><input name="name" autocomplete="off" aria-label="${T("Name")}"></td>
        <td><input name="a" type="number" min="0" inputmode="numeric" aria-label="${T("Anschläge")}"></td>
        <td><input name="f" type="number" min="0" inputmode="numeric" aria-label="${T("Fehler")}"></td>
        <td class="erl"></td><td class="fn"></td><td class="abz"></td><td class="endnote"></td>`;
      body.appendChild(tr);
      nummern();
      return tr;
    }
    function nummern() { [...body.rows].forEach((tr, i) => { tr.cells[0].textContent = i + 1; }); }
    function rechne() {
      const M = zahl(m), noten = [], as = [], fs = [];
      for (const tr of body.rows) {
        const A = zahl(tr.querySelector("[name=a]")), F = zahl(tr.querySelector("[name=f]"));
        const [erl, fn, abz, note] = [...tr.cells].slice(4);
        if (!M || !A || F === null) { erl.textContent = fn.textContent = abz.textContent = note.textContent = ""; continue; }
        const r = bewerte(A, F, M);
        erl.textContent = r.erlassen || ""; fn.textContent = r.fehlernote; abz.textContent = r.abzug ? `+${r.abzug}` : "";
        note.textContent = r.note; noten.push(r.note); as.push(A); fs.push(F);
      }
      const mw = (xs, n) => (xs.length ? fmt(xs.reduce((s, x) => s + x, 0) / xs.length, n) : "");
      foot.innerHTML = `<tr><td></td><th scope="row">${T("Mittelwerte")}</th><td>${mw(as, 0)}</td><td>${mw(fs, 1)}</td><td></td><td></td><td></td><td>${mw(noten, 2)}</td></tr>`;
      const letzte = body.rows[body.rows.length - 1];
      if (letzte && (zahl(letzte.querySelector("[name=a]")) !== null || letzte.querySelector("[name=name]").value.trim())) zeile();
    }
    for (let i = 0; i < 5; i++) zeile();
    root.addEventListener("input", rechne);
    root.querySelector("[name=klasse-liste]").addEventListener("change", (ev) => { if (ev.target.value) m.value = ev.target.value; rechne(); });
    root.querySelector(".abschrift-drucken").addEventListener("click", () => window.print());
    root.querySelector(".abschrift-leeren").addEventListener("click", () => { body.innerHTML = ""; for (let i = 0; i < 5; i++) zeile(); rechne(); });
  }

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".abschrift-einzeln").forEach(einzeln);
    document.querySelectorAll(".abschrift-liste").forEach(liste);
  });
})();
