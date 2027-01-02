/* WiK-Kurs · Tabellen-Reihe (Dokumentgestaltung, 7. Klasse): Sudoku-Rätsel, Buchstaben ziehen, Zeilen und Spalten abzählen.

   Tabelle.sudoku(el)                 Rätsel mit Nummer. Mit der Nummer findet man später die Lösung wieder (nichts wird gespeichert).
   Tabelle.buchstabe(el)              zieht für Stadt-Land-Fluss einen Buchstaben, erst wenn alle dran waren von vorn
   Tabelle.plan(el, { zeilen, spalten, tipp, ok })   Wie viele Zeilen, wie viele Spalten?
   Regeln prüft tools/tabelle_test.mjs (jedes Rätsel hat genau eine Lösung).
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function (root) {
  "use strict";
  const STUFEN = [["● leicht", 42], ["●● mittel", 34], ["●●● schwer", 29]], MAX = 9999;
  /* Zufall aus einer Zahl: gleiche Nummer, gleiches Rätsel */
  function zufall(a) { return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function misch(a, z) { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(z() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }
  const block = (z, s) => Math.floor(z / 3) * 3 + Math.floor(s / 3);
  /* zählt Lösungen, hört bei grenze auf; immer das Feld mit den wenigsten Möglichkeiten zuerst */
  function loesungen(f, grenze = 2) {
    f = [...f]; const Z = Array(9).fill(0), S = Array(9).fill(0), B = Array(9).fill(0); let n = 0;
    for (let i = 0; i < 81; i++) if (f[i]) { const b = 1 << f[i], z = Math.floor(i / 9), s = i % 9; if ((Z[z] | S[s] | B[block(z, s)]) & b) return 0; Z[z] |= b; S[s] |= b; B[block(z, s)] |= b; }
    (function rate() {
      let best = -1, moegl = 0, wenig = 10;
      for (let i = 0; i < 81; i++) if (!f[i]) { const z = Math.floor(i / 9), s = i % 9, m = ~(Z[z] | S[s] | B[block(z, s)]) & 0x3FE; let c = 0; for (let x = m; x; x &= x - 1) c++; if (c < wenig) { wenig = c; best = i; moegl = m; if (c < 2) break; } }
      if (best < 0) { n++; return; } const z = Math.floor(best / 9), s = best % 9, k = block(z, s);
      for (let w = 1; w < 10 && n < grenze; w++) if (moegl & (1 << w)) { const b = 1 << w; f[best] = w; Z[z] |= b; S[s] |= b; B[k] |= b; rate(); f[best] = 0; Z[z] ^= b; S[s] ^= b; B[k] ^= b; }
    })(); return n;
  }
  function raetsel(stufe, nr) {
    const z = zufall(stufe * 100003 + nr * 7919), ord = () => misch([0, 1, 2], z).flatMap((b) => misch([0, 1, 2], z).map((i) => b * 3 + i)), ze = ord(), sp = ord(), zi = misch([1, 2, 3, 4, 5, 6, 7, 8, 9], z);
    const ganz = ze.flatMap((r) => sp.map((c) => zi[(r * 3 + Math.floor(r / 3) + c) % 9])), frage = [...ganz]; let voll = 81;
    for (const i of misch([...Array(81).keys()], z)) { if (voll <= STUFEN[stufe][1]) break; const alt = frage[i]; frage[i] = 0; if (loesungen(frage) === 1) voll--; else frage[i] = alt; }
    return { frage, ganz, voll };
  }
  const nummer = (stufe, nr) => `${stufe + 1}-${String(nr).padStart(4, "0")}`;
  function lies(t) { const m = /^\s*([123])\s*[-–]?\s*(\d{4})\s*$/.exec(t); return m && +m[2] > 0 ? { stufe: m[1] - 1, nr: +m[2] } : null; }
  const BUCHSTABEN = [..."ABCDEFGHIJKLMNOPRSTUVWZ"];   // ohne Q, X, Y
  function planhinweis(o, z, s) { if (z === o.zeilen && s === o.spalten) return ""; if (z === o.spalten && s === o.zeilen && o.zeilen !== o.spalten) return "Fast! Du hast Zeilen und Spalten vertauscht. Zeilen liegen waagrecht, Spalten stehen senkrecht."; return (z === o.zeilen ? "Die Zeilen stimmen. Zähl die Spalten noch einmal." : s === o.spalten ? "Die Spalten stimmen. Zähl die Zeilen noch einmal." : "Zähl noch einmal.") + " " + o.tipp; }

  root.Tabelle = { STUFEN, loesungen, raetsel, nummer, lies, BUCHSTABEN, planhinweis };
  if (typeof document === "undefined") return;

  const h = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.innerHTML = x; return e; };
  const knopf = (t, c = "btn") => { const b = h("button", c, t); b.type = "button"; return b; };
  function gitter(r, loesung) { const t = h("table", "tb-sudoku"); t.setAttribute("aria-label", loesung ? "Lösung" : "Sudoku"); for (let z = 0; z < 9; z++) { const tr = t.appendChild(h("tr")); for (let s = 0; s < 9; s++) { const i = z * 9 + s, w = r.frage[i] || (loesung ? r.ganz[i] : ""); tr.appendChild(h("td", (block(z, s) % 2 ? "" : "grau") + (loesung && !r.frage[i] ? " neu" : ""), w)); } } return t; }

  root.Tabelle.sudoku = (el) => {
    let stufe = 0; const wahl = el.appendChild(h("div", "btn-row")), kn = STUFEN.map(([n], i) => { const b = wahl.appendChild(knopf(n, "btn secondary")); b.addEventListener("click", () => { stufe = i; neu(); }); return b; });
    const kopf = el.appendChild(h("p", "tb-nummer")), platz = el.appendChild(h("div", "tb-rolle")), leiste = el.appendChild(h("div", "btn-row")), anders = leiste.appendChild(knopf("Anderes Rätsel", "btn secondary"));
    function neu() { const nr = 1 + Math.floor(Math.random() * MAX); kn.forEach((b, i) => b.setAttribute("aria-pressed", i === stufe)); kopf.innerHTML = `Rätsel-Nummer: <strong>${nummer(stufe, nr)}</strong>. Schreib sie auf dein Blatt. Damit findest du später die Lösung.`; platz.innerHTML = ""; platz.appendChild(gitter(raetsel(stufe, nr))); }
    anders.addEventListener("click", neu); neu();
    const such = el.appendChild(h("details", "hilfe")); such.appendChild(h("summary", "", "Lösung nachsehen")); const z = such.appendChild(h("p", "", '<label>Rätsel-Nummer: <input class="tb-ein" inputmode="numeric" autocomplete="off" placeholder="1-0042" maxlength="7"></label> ')), ein = z.querySelector("input"), los = z.appendChild(knopf("Zeigen")), aus = such.appendChild(h("div", "tb-rolle")); aus.setAttribute("aria-live", "polite");
    const zeig = () => { const n = lies(ein.value); aus.innerHTML = ""; aus.appendChild(n ? gitter(raetsel(n.stufe, n.nr), true) : h("p", "", "Die Nummer hat eine Ziffer, einen Strich und vier Ziffern, zum Beispiel 1-0042.")); }; los.addEventListener("click", zeig); ein.addEventListener("keydown", (e) => { if (e.key === "Enter") zeig(); });
  };
  root.Tabelle.buchstabe = (el) => { let rest = []; const a = el.appendChild(h("p", "tb-buchstabe", "?")), b = el.appendChild(h("div", "btn-row")).appendChild(knopf("Buchstabe ziehen")), i = el.appendChild(h("p", "hinweis", "Q, X und Y kommen nicht vor.")); a.setAttribute("aria-live", "assertive"); b.addEventListener("click", () => { if (!rest.length) rest = misch(BUCHSTABEN, Math.random); a.textContent = rest.pop(); i.textContent = `Noch ${rest.length} Buchstaben übrig.`; }); };
  root.Tabelle.plan = (el, o) => { const f = el.appendChild(h("p", "tb-plan", '<label>Zeilen: <input class="tb-ein kurz" inputmode="numeric" autocomplete="off" maxlength="2"></label> <label>Spalten: <input class="tb-ein kurz" inputmode="numeric" autocomplete="off" maxlength="2"></label> ')), [z, s] = f.querySelectorAll("input"), b = f.appendChild(knopf("Prüfen")), fb = el.appendChild(h("p", "tb-fb")); fb.setAttribute("aria-live", "polite");
    const pr = () => { if (!z.value.trim() || !s.value.trim()) { fb.className = "tb-fb"; fb.textContent = "Trag beide Zahlen ein."; return; } const t = planhinweis(o, +z.value, +s.value); fb.className = "tb-fb " + (t ? "tipp" : "gut"); fb.innerHTML = t || "✔ " + o.ok; }; b.addEventListener("click", pr); [z, s].forEach((x) => x.addEventListener("keydown", (e) => { if (e.key === "Enter") pr(); })); };
})(typeof window === "undefined" ? globalThis : window);
