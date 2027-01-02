/* WiK-Kurs · Einkaufen im Netz: Shops prüfen, Endpreis rechnen, Widerrufsfrist, Widerruf oder Mangel, privat handeln. Braucht rechner.js und rechner.css.

   Kauf.shop(el, { fest: true, onDone })    Steckbrief eines Shops: Was macht dich stutzig? Immer neu gewürfelt, manchmal ist alles in Ordnung.
   Kauf.preis(el, { fest: true })           Zwei Angebote mit Versand: Was zahlst du beim günstigeren insgesamt?
   Kauf.frist(el, { fest: true })           Ware erhalten am …: Wann ist der letzte Tag für den Widerruf?
   Kauf.recht(el, { fest: true })           Widerruf, Mangel oder keins von beiden?
   Kauf.privat(el, { fest: true })          Nachrichten bei Kleinanzeigen: Was machst du? Zwei Antworten passen.
   Nichts wird gespeichert oder verschickt. Alle Shops und Personen sind erfunden (.beispiel gibt es nicht).
   Regeln und Quellen: docs/bereiche/einkaufen.md · Test: tools/kauf_test.mjs.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function (root) {
  "use strict";
  const wahl = (a) => a[Math.floor(Math.random() * a.length)];
  const misch = (a) => a.map((x) => [Math.random(), x]).sort((p, q) => p[0] - q[0]).map((x) => x[1]);
  const euro = (c) => `${Math.floor(c / 100)},${String(c % 100).padStart(2, "0")} €`;

  /* ---------- Shops: [gute Zeile, schlechte Zeile, Warum] ---------- */
  const NAMEN = ["sportladen-seeheim.beispiel", "turnschuh-welt.beispiel", "technik-huber.beispiel", "rucksack-und-co.beispiel", "lampenhaus.beispiel"];
  const MERKMALE = [
    ["Im Impressum stehen Name, Adresse, E-Mail und Telefon.", "Ein Impressum gibt es nicht.", "Ein Shop muss sagen, wer er ist. Ohne Adresse findest du bei Ärger niemanden."],
    ["Du kannst auf Rechnung, per Lastschrift oder mit einem Bezahldienst zahlen.", "Am Ende geht nur noch Überweisung im Voraus.", "Bei Vorkasse ist das Geld meistens weg, wenn nichts kommt. Darauf setzen Betrüger."],
    ["Der Artikel kostet 79 €, in anderen Shops 75 bis 90 €.", "Der Artikel kostet 19 €, überall sonst 80 €.", "So billig kann kaum jemand verkaufen. Der Preis ist der Köder."],
    ["Wenn du das Gütesiegel anklickst, öffnet sich die Seite des Prüfers mit dem Namen dieses Shops.", "Das Gütesiegel ist nur ein Bild. Beim Anklicken passiert nichts.", "Ein Bild kann jeder kopieren. Ein echtes Siegel führt zum Prüfer."],
    ["Auf anderen Seiten gibt es gute und schlechte Bewertungen.", "Im Shop stehen nur Fünf-Sterne-Bewertungen, alle aus derselben Woche.", "Echte Kunden sind nie alle gleich begeistert. Das sieht erfunden aus."],
    ["Die Texte über Versand und Rückgabe sind klar und verständlich.", "Im Text steht: „Ware zurück geben nur wenn Kunde gut Grund.“", "Schlecht übersetzt und falsch. Beim Onlinekauf brauchst du für den Widerruf keinen Grund."],
    ["Die Adresse passt zu dem, was verkauft wird.", "Die Adresse heißt „blumen-anna.de.beispiel“, verkauft werden Handys.", "Name und Ware passen nicht zusammen. Betrüger benutzen gern alte Adressen."]];
  /* fünf Zeilen, höchstens drei schlechte; schlecht = Liste von Plätzen */
  function shopfall(merk, schlecht) { const m = merk || misch(MERKMALE.map((_, i) => i)).slice(0, 5), s = schlecht || misch([0, 1, 2, 3, 4]).slice(0, wahl([0, 1, 2, 2, 3])); return { name: m.includes(6) && s.includes(m.indexOf(6)) ? "blumen-anna.de.beispiel" : wahl(NAMEN), zeilen: m.map((k, i) => s.includes(i) ? [MERKMALE[k][1], 1, MERKMALE[k][2]] : [MERKMALE[k][0], 0, ""]) }; }
  function shophinweis(f, an) { const falsch = f.zeilen.find((z, i) => !z[1] && an.includes(i)); if (falsch) return `<b>${falsch[0]}</b> Das spricht eher für den Shop.`; return f.zeilen.some((z, i) => z[1] && !an.includes(i)) ? (an.length ? "Stimmt so weit. Da ist aber noch etwas." : "Schau noch einmal genau hin. Etwas stimmt hier nicht.") : ""; }

  /* ---------- Endpreis in Cent. Versand entfällt ab einer Grenze ---------- */
  const WARE = ["ein Rucksack", "ein Spiel", "eine Lampe", "ein Kopfhörer", "ein Ball"];
  const ende = (a) => a.preis + (a.frei && a.preis >= a.frei ? 0 : a.versand);
  function preisfall() { let a, b; do { a = { preis: wahl([2490, 2790, 3190, 3490, 3890]), versand: wahl([490, 590, 690]), frei: wahl([0, 5000]) }; b = { preis: a.preis + wahl([150, 250, 350, 450]), versand: wahl([0, 290, 390]), frei: wahl([0, 3000]) }; } while (ende(a) === ende(b) || new Set([ende(a), ende(b), a.preis]).size < 3);
    const t = Math.min(ende(a), ende(b)); return { ware: wahl(WARE), a, b, richtig: t, wer: ende(a) < ende(b) ? "A" : "B" }; }
  function preiswahl(f) {   // erst den Platz der richtigen Antwort auslosen
    const teuer = Math.max(ende(f.a), ende(f.b)), klein = [...new Set([...misch([f.a.preis, f.b.preis]), f.richtig - 100, f.richtig - 200])].filter((x) => x < f.richtig), gross = [...new Set([teuer, teuer + wahl([100, 200, 300])])], k = wahl([0, 1, 2]);
    return [...klein.slice(0, k), f.richtig, ...gross.slice(0, 2 - k)].sort((x, y) => x - y); }
  function preishinweis(f, w) { return w === f.richtig ? "" : w === Math.max(ende(f.a), ende(f.b)) ? "Richtig gerechnet, aber das andere Angebot ist günstiger." : "Rechne für beide Angebote: Preis plus Versand. Ab einer Grenze fällt der Versand manchmal weg."; }

  /* ---------- Widerrufsfrist: 14 Tage, der Tag der Lieferung zählt nicht mit. Nur Dienstag bis Donnerstag und Monate ohne Feiertage, damit kein Fristende verschoben wird ---------- */
  const MONAT = ["Januar", "Februar", "März", "April", "Mai", "Juni", "Juli", "August", "September", "Oktober", "November", "Dezember"], WTAG = ["Sonntag", "Montag", "Dienstag", "Mittwoch", "Donnerstag", "Freitag", "Samstag"];
  const plus = (d, n) => new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate() + n));
  const tag = (d, w) => `${w ? WTAG[d.getUTCDay()] + ", " : ""}${d.getUTCDate()}. ${MONAT[d.getUTCMonth()]}`;
  function fristfall(start) { let d = start; if (!d) do { d = new Date(Date.UTC(2027, wahl([1, 6, 8]), 1 + Math.floor(Math.random() * 28))); } while (![2, 3, 4].includes(d.getUTCDay())); return { geliefert: d, bestellt: plus(d, -wahl([3, 4, 5])), letzter: plus(d, 14) }; }
  const fristwahl = (f) => [f.letzter, ...misch([plus(f.bestellt, 14), plus(f.letzter, -1), plus(f.letzter, -7), plus(f.letzter, 1), plus(f.letzter, 7), plus(f.letzter, 14)]).slice(0, 3)].map((d) => d.getTime()).sort((a, b) => a - b);
  function fristhinweis(f, t) { return t === f.letzter.getTime() ? "" : t === plus(f.bestellt, 14).getTime() ? "Die Frist beginnt erst, wenn die Ware da ist, nicht bei der Bestellung." : t === plus(f.letzter, -1).getTime() ? "Fast. Der Tag, an dem das Paket kommt, zählt noch nicht mit." : t < f.letzter.getTime() ? "Du hast länger Zeit. Zähl zwei Wochen ab dem Tag, an dem das Paket kommt." : "Das ist zu spät. Zähl zwei Wochen ab dem Tag, an dem das Paket kommt."; }

  /* ---------- Widerruf, Mangel oder keins von beiden: [Fall, gilt, Satz] ---------- */
  const RECHTWAHL = ["Widerruf: 14 Tage, ohne Grund", "Mangel: Der Händler muss reparieren oder ersetzen", "Keins von beiden"];
  const RECHT = [
    ["Ayla hat online eine Jacke bestellt. Sie ist seit drei Tagen da, aber die Farbe gefällt ihr nicht.", [0], "Nicht gefallen reicht. Ein Widerruf braucht keinen Grund."],
    ["Emres Kopfhörer aus dem Netz sind nach fünf Monaten auf einer Seite stumm. Heruntergefallen sind sie nicht.", [1], "Für den Widerruf ist es zu spät. Der Händler haftet aber zwei Jahre, und im ersten Jahr nimmt man an, dass der Fehler schon am Anfang da war."],
    ["Noah kauft im Laden in der Stadt ein Spiel. Zu Hause gefällt es ihm nicht.", [2], "Im Laden gibt es kein Widerrufsrecht. Viele Läden nehmen Ware trotzdem zurück. Das ist freiwillig, also freundlich fragen."],
    ["Lena hat online eine Tasse mit ihrem eigenen Foto bestellt. Jetzt findet sie das Foto doof.", [2], "Extra für sie gemacht: Da gibt es keinen Widerruf. Wäre die Tasse kaputt, müsste der Händler helfen."],
    ["Jules Lampe aus dem Onlineshop kam gestern an. Der Schalter ist gebrochen.", [0, 1], "Beides geht. Will Jule die Lampe noch, verlangt sie eine heile. Will sie keine mehr, widerruft sie."],
    ["Ben kauft auf einem Portal von einem Nachbarn ein gebrauchtes Skateboard. Am nächsten Tag hat er keine Lust mehr darauf.", [2], "Der Nachbar ist kein Händler. Beim Kauf von privat gibt es keinen Widerruf."],
    ["Mira hat online Zahnbürsten bestellt und die versiegelte Packung aufgerissen. Nun mag sie die Farbe nicht.", [2], "Ist das Siegel bei Hygieneartikeln auf, geht kein Widerruf mehr."],
    ["Samirs neue Uhr aus dem Netz geht jeden Tag zehn Minuten nach. Er hat sie seit acht Monaten.", [1], "Eine Uhr muss richtig gehen. Das ist ein Mangel."],
    ["Nika bestellt online zwei Paar Schuhe, um zu Hause in Ruhe anzuprobieren. Ein Paar passt nicht. Sie hat sie seit einer Woche.", [0], "Anprobieren ist erlaubt. Auf der Straße tragen sollte sie die Schuhe aber nicht, sonst muss sie vielleicht etwas bezahlen."],
    ["Tom ist auf sein Handy getreten. Es ist drei Monate alt und hat einen Sprung.", [2], "Den Schaden hat er selbst gemacht. Das ist kein Mangel der Ware."],
    ["Im Laden in der Stadt hat Sara einen Wecker gekauft. Nach vier Wochen klingelt er nicht mehr.", [1], "Bei einem Mangel ist es egal, ob du im Laden oder im Netz gekauft hast."]];
  function rechthinweis(f, i) { if (f[1].includes(i)) return ""; if (i === 0) return "Ein Widerruf geht beim Onlinekauf von einem Händler, in 14 Tagen und nicht bei jeder Ware. Passt das hier alles?"; if (i === 1) return "Ist an der Ware etwas kaputt oder falsch, ohne dass der Käufer schuld ist?"; return "Doch, hier gibt es ein Recht. Wo wurde gekauft, und was ist das Problem?"; }

  /* ---------- Kleinanzeigen: [Lage, Nachricht, [[Antwort, gilt?, Satz], …]] ---------- */
  const PRIVAT = [
    ["Du verkaufst dein altes Fahrrad.", "Ich nehme es! Klick auf diesen Link und gib deine Kartendaten ein, dann bekommst du das Geld.", [["Nicht klicken und die Nachricht dem Portal melden.", 1, "Wer dir Geld geben will, braucht deine Kartendaten nicht."], ["„Gern, hol es ab und zahl bar.“", 1, "Bei der Abholung siehst du das Geld. Ein Betrüger meldet sich dann meistens nicht mehr."], ["Die Kartendaten eingeben, das Geld kommt ja zu mir.", 0, "So geht das Geld von deinem Konto weg, nicht hin."]]],
    ["Du willst ein gebrauchtes Spiel kaufen. Es kostet 30 €.", "Schick das Geld bitte über „Freunde und Familie“. Dann spare ich die Gebühr.", [["Auf die Zahlungsart mit Käuferschutz bestehen.", 1, "Nur so kannst du dein Geld zurückverlangen, wenn nichts kommt."], ["Vorschlagen, das Spiel abzuholen und bar zu zahlen.", 1, "Du siehst das Spiel, bevor du zahlst."], ["So bezahlen, es sind ja nur 30 €.", 0, "Dabei gibt es keinen Käuferschutz. Kommt nichts, sind die 30 € weg."]]],
    ["Du willst ein Handy kaufen, neu für 600 €.", "Nur 90 €! Ich bin gerade im Ausland, überweise einfach, dann schicke ich es.", [["Absagen.", 1, "Viel zu billig, keine Besichtigung, Geld im Voraus: Das sind drei Warnzeichen auf einmal."], ["Dem Portal die Anzeige melden.", 1, "Damit hilfst du auch anderen."], ["Schnell überweisen, bevor es ein anderer nimmt.", 0, "Genau diese Eile will der Betrüger."]]],
    ["Du verkaufst einen Ball. Der Käufer will ihn abholen.", "Passt morgen um 16 Uhr? Ich zahle bar.", [["Zusagen und einen belebten Ort vorschlagen, zum Beispiel vor dem Supermarkt.", 1, "Gut. Geh nicht allein hin, und sag zu Hause Bescheid."], ["Zusagen und fragen, ob deine Eltern zu Hause sind und dabei sein können.", 1, "Auch gut. Zu Hause übergibst du nur, wenn ein Erwachsener da ist."], ["Ihn allein zu dir nach Hause einladen.", 0, "Du kennst die Person nicht. Nimm jemanden mit oder trefft euch draußen."]]],
    ["Du verkaufst Kopfhörer. Der linke knackt manchmal.", "Funktionieren die Kopfhörer ganz normal?", [["„Der linke knackt manchmal. Darum sind sie so günstig.“", 1, "Ehrlich und klar. So gibt es später keinen Streit."], ["Die Wahrheit sagen und einen Test bei der Abholung anbieten.", 1, "Der Käufer kann selbst hören und dann entscheiden."], ["„Ja, alles super!“", 0, "Wer einen Fehler kennt und verschweigt, haftet dafür, auch als Privatperson."]]],
    ["Du willst Schuhe kaufen.", "Lass uns lieber über eine andere App schreiben. Hier ist meine Nummer.", [["Im Chat des Portals bleiben.", 1, "Dort kann das Portal helfen, und alles ist aufgeschrieben."], ["Nach mehr Fotos fragen, im Chat des Portals.", 1, "Gute Idee. Wer die Schuhe wirklich hat, kann leicht ein neues Foto machen."], ["Wechseln und die eigene Adresse schicken.", 0, "Außerhalb des Portals schützt dich niemand. Deine Adresse braucht er noch gar nicht."]]]];

  root.Kauf = { MERKMALE, shopfall, shophinweis, ende, preisfall, preiswahl, preishinweis, fristfall, fristwahl, fristhinweis, RECHT, rechthinweis, PRIVAT };
  if (typeof document === "undefined") return;

  /* ================================================= Oberfläche */
  const { h, knopf, melde, rueck, reihe, auswahl, folge, mix } = root.Rechner.hilf;

  root.Kauf.shop = (el, o = {}) => { const fest = [[[0, 1, 2, 4, 5], [0, 1, 2]], [[2, 0, 3, 1, 4], []], [[5, 3, 0, 6, 1], [1, 3]]]; reihe(el, o.fest ? 3 : 0, (p, ok, nr) => { const f = o.fest ? shopfall(...fest[nr]) : shopfall(), schlecht = f.zeilen.filter((z) => z[1]), an = new Set(); let v = 0;
    p.appendChild(h("p", "re-gross", f.name)); p.appendChild(h("p", "", "Tipp alles an, was dich stutzig macht. Findest du nichts, klick gleich auf „Prüfen“.")); const feld = p.appendChild(h("div", "if-zeilen"));
    f.zeilen.forEach((z, i) => { const k = feld.appendChild(knopf(z[0], "if-teil")); k.setAttribute("aria-pressed", "false"); k.addEventListener("click", () => { an.has(i) ? an.delete(i) : an.add(i); k.classList.toggle("an", an.has(i)); k.setAttribute("aria-pressed", an.has(i)); }); });
    const r = p.appendChild(h("div", "btn-row")).appendChild(knopf("Prüfen")), fb = rueck(p);
    r.addEventListener("click", () => { v++; const t = shophinweis(f, [...an]); if (t) return melde(fb, t); r.disabled = true; feld.querySelectorAll("button").forEach((k) => { k.disabled = true; }); melde(fb, "✔ " + (schlecht.length ? schlecht.map((z) => `<b>${z[0]}</b> ${z[2]}`).join("<br>") + (schlecht.length > 1 ? "<br>Hier bestellst du nicht." : "<br>Auch ein einzelnes Warnzeichen zählt. Prüf den Shop genauer oder nimm einen anderen.") : "Hier ist nichts auffällig. Bei einem neuen Shop schaust du trotzdem noch, was andere über ihn schreiben."), true); ok(v); }); }, o.onDone); };
  const angebot = (n, a) => `<div class="ka-angebot"><b>Angebot ${n}</b><span>Preis: ${euro(a.preis)}</span><span>Versand: ${a.versand ? euro(a.versand) : "kostenlos"}${a.frei && a.versand ? `, ab ${euro(a.frei)} kostenlos` : ""}</span></div>`;
  root.Kauf.preis = (el, o = {}) => reihe(el, o.fest ? 3 : 0, (p, ok) => { const f = preisfall(); auswahl(p, `<p class="re-gross">Du suchst: ${f.ware}</p><div class="ka-zwei">${angebot("A", f.a)}${angebot("B", f.b)}</div><p>Du nimmst das günstigere Angebot. Was zahlst du insgesamt?</p>`, preiswahl(f).map((w) => [euro(w), w]), (w) => preishinweis(f, w), () => `Genau. A kostet zusammen ${euro(ende(f.a))}, B kostet ${euro(ende(f.b))}. Angebot ${f.wer} ist günstiger.`, ok); }, o.onDone);
  root.Kauf.frist = (el, o = {}) => reihe(el, o.fest ? 2 : 0, (p, ok) => { const f = fristfall(); auswahl(p, `<p class="re-gross">Bestellt am ${tag(f.bestellt)}. Das Paket kommt am ${tag(f.geliefert, 1)}.</p><p>An welchem Tag kannst du den Widerruf spätestens abschicken?</p>`, fristwahl(f).map((t) => [tag(new Date(t), 1), t]), (t) => fristhinweis(f, t), () => `Ja: ${tag(f.geliefert)} plus 14 Tage. Es ist derselbe Wochentag, zwei Wochen später. Nur wenn das ein Samstag, Sonntag oder Feiertag wäre, hättest du bis zum nächsten Werktag Zeit. Abschicken reicht, ankommen darf der Widerruf später.`, ok); }, o.onDone);
  root.Kauf.recht = (el, o = {}) => { const zieh = folge(RECHT), fest = [0, 1, 2, 5]; reihe(el, o.fest ? 4 : 0, (p, ok, nr) => { const f = o.fest ? RECHT[fest[nr]] : zieh(); auswahl(p, `<p class="re-gross">${f[0]}</p><p>Was hilft hier?${f[1].length > 1 ? " Zwei Antworten passen." : ""}</p>`, RECHTWAHL.map((t, i) => [t, i]), (i) => rechthinweis(f, i), () => f[2], ok); }, o.onDone); };
  root.Kauf.privat = (el, o = {}) => { const zieh = folge(PRIVAT), fest = [0, 1, 4]; reihe(el, o.fest ? 3 : 0, (p, ok, nr) => { const m = o.fest ? PRIVAT[fest[nr]] : zieh(); auswahl(p, `<p class="re-gross">${m[0]}</p><div class="if-post"><p class="if-von">Nachricht</p><p>${m[1]}</p></div><p>Was machst du? Zwei Antworten passen.</p>`, mix(m[2]).map((a) => [a[0], a]), (a) => a[1] ? "" : a[2], (a) => a[2], ok); }, o.onDone); };
})(typeof window === "undefined" ? globalThis : window);
