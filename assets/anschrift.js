/* WiK-Kurs · Anschriften: Anschriftfeld zum Legen und Tippen, Generator, Trainer, Fehlerdetektiv.
   Grundprinzip „Adressen immer neu zusammenwürfeln, mit Schaltern“: Idee einer Lehrkraft, hier eigener Code und eigene, erfundene Daten.

   Anschrift.feld(el, fall, { modus: "legen"|"tippen", onDone })   ein Anschriftfeld mit Prüfung (Lernbaustein: .schrittweise/.fertig)
   Anschrift.trainer(el, { modus, was: [...], immer: [...] })       endlos neue Anschriften, Punkte zeigen den ersten Versuch
   Anschrift.mischpult(el)                                          Trainer mit Schaltern
   Anschrift.detektiv(el, { schwer: false })                        acht Anschriften, in den meisten steckt ein Fehler
   fall: { text: HTML der Angaben, von: Rücksendeangabe, v: [Vermerke], a: [[erlaubte Schreibweisen der Zeile], …], stoer: [falsche Karten], erw: Vermerkzone zeigen }
   Regeln: DIN 5008 (2020) und Leitfaden der Post (2027), siehe docs/bereiche/anschriften.md. Nichts wird gespeichert.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function (root) {
  "use strict";
  /* ---------- Zufall und Wortlisten (alles erfunden, nur Orte und Postleitzahlen gibt es wirklich) ---------- */
  const wahl = (a) => a[Math.floor(Math.random() * a.length)];
  const zahl = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const mix = (a) => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const FRAUEN = "Lena Aylin Sara Nele Emine Julia Marta Hanna Zeynep Clara Elif Paula Ivana Theresa Leyla Nora Amira Franziska Sofia Katharina".split(" ");
  const MAENNER = "Lukas Emre Jonas Milan Ben Karim Tobias Yusuf Felix Dario Simon Adem Moritz Ivan Paul Samir Florian Luca Anton Mehmet".split(" ");
  const NACHNAMEN = "Vogt Demir Lechner Novak Brandl Yilmaz Hartl Petrovic Sommer Aydin Kastner Ferrari Wieland Öztürk Zeller Kowalski Graf Haddad Reindl Schubert Falk Arslan Heinrich Marković Lindner Osman Pfeiffer Rossi Winkler Bauer".replace("Marković", "Markovic").split(" ");
  const STRASSEN = ["Parkstraße", "Lindenweg", "Schulstraße", "Gartenstraße", "Am Weiher", "Rosenstraße", "Birkenallee", "Mühlgasse", "Ahornweg", "Bergstraße", "Kirchplatz", "Wiesenweg", "Amselweg", "Bahnhofstraße", "Ringstraße"];
  const ORTE = [["86150", "Augsburg"], ["80331", "München"], ["93047", "Regensburg"], ["97070", "Würzburg"], ["90402", "Nürnberg"], ["89231", "Neu-Ulm"], ["87435", "Kempten"], ["86609", "Donauwörth"], ["95444", "Bayreuth"], ["94032", "Passau"], ["85049", "Ingolstadt"], ["86830", "Schwabmünchen"]];
  const ORTSTEILE = [["86199", "Augsburg", "Göggingen"], ["86179", "Augsburg", "Haunstetten"], ["86167", "Augsburg", "Lechhausen"], ["97084", "Würzburg", "Heidingsfeld"], ["90471", "Nürnberg", "Langwasser"]];
  const AUSLAND = [["1070", "WIEN", "ÖSTERREICH", "Wien"], ["5020", "SALZBURG", "ÖSTERREICH", "Salzburg"], ["6020", "INNSBRUCK", "ÖSTERREICH", "Innsbruck"], ["8002", "ZÜRICH", "SCHWEIZ", "Zürich"], ["4051", "BASEL", "SCHWEIZ", "Basel"]];
  const FIRMEN = ["Zeltverleih Morgenrot GmbH", "Druckerei Papierfuchs GmbH", "Autohaus Sommerfeld KG", "Hotel Silberahorn GmbH", "Elektro Lichtblick GmbH", "Verlag Blaue Feder GmbH", "Gärtnerei Grünzeit OHG", "Großbäckerei Sonnenkorn GmbH", "Holzbau Ahornblatt GmbH", "Spielwaren Kreisel KG"];
  const ABTEILUNGEN = ["Einkauf", "Personalabteilung", "Kundendienst", "Buchhaltung", "Ausbildung"];
  const BERUFE = [["Rektorin", "Rektor"], ["Rechtsanwältin", "Rechtsanwalt"], ["Bürgermeisterin", "Bürgermeister"], ["Steuerberaterin", "Steuerberater"]];
  const VERMERKE = [["Einschreiben", ["Einschreiben"], "Der Brief ist wichtig. Schick ihn als Einschreiben."], ["Persönlich", ["Persönlich", "Persönlich!"], "Niemand anderes soll den Brief öffnen. Schreib den Vermerk „Persönlich“ dazu."],
    ["Nicht nachsenden", ["Nicht nachsenden", "Nicht nachsenden!"], "Falls die Person umgezogen ist, soll der Brief zu uns zurückkommen: „Nicht nachsenden“."]];
  const ABSENDER = ["Jugendtreff Sternwiese, Hauptstr. 3, 86150 Augsburg", "N. Winter, Ahornweg 8, 86150 Augsburg", "Schülerfirma Werkbank, Schulstr. 1, 86150 Augsburg"];

  const gruppen2 = (n) => String(n).replace(/\B(?=(\d\d)+$)/g, " ");

  /* Würfelt eine Anschrift. s: Menge aus firma, titel, beruf, postfach, wohnung, ortsteil, bei, ausland, vermerk */
  function wuerfeln(s) {
    const hat = (x) => s.includes(x), w = Math.random() < .5, g = (f, m) => (w ? f : m);
    const vor = wahl(w ? FRAUEN : MAENNER), nach = wahl(NACHNAMEN), an = g("Frau", "Herrn"), er = g("Sie", "Er"), dr = hat("titel") ? wahl(["Dr. ", "Dr. ", "Prof. Dr. "]) : "";
    const ausland = hat("ausland") ? wahl(AUSLAND) : null;
    const ot = hat("ortsteil") && !ausland ? wahl(ORTSTEILE) : null, ort = ausland ? [ausland[0], ausland[3]] : ot || wahl(ORTE);
    const nr = zahl(1, 89) + (Math.random() < .12 ? " a" : ""), str = wahl(STRASSEN) + " " + nr;
    const pf = hat("postfach") && !ausland ? zahl(1001, 999999) : 0, whg = hat("wohnung") && !pf ? zahl(2, 48) : 0;
    const beruf = hat("beruf") && !hat("firma") ? g(...wahl(BERUFE)) : "", bei = hat("bei") && !hat("firma") && !pf && !beruf ? wahl(NACHNAMEN.filter((n) => n !== nach)) : "";
    const firma = hat("firma") ? wahl(FIRMEN) : "", abt = firma && Math.random() < .5 ? wahl(ABTEILUNGEN) : "";
    const verm = hat("vermerk") ? wahl(VERMERKE) : null, person = `${dr}${vor} ${nach}`, herr = g("Frau", "Herr");
    const a = [];
    if (firma) { a.push([firma, "Firma " + firma]); if (abt) a.push([abt, "Abteilung " + abt]); a.push([`${an} ${person}`]); }
    else { a.push([beruf ? `${an} ${beruf}` : an]); a.push([person]); }
    if (bei) a.push([`bei Familie ${bei}`, `bei ${bei}`, `c/o Familie ${bei}`, `c/o ${bei}`]);
    if (ot) a.push([ot[2], "OT " + ot[2], "Ortsteil " + ot[2]]);
    a.push(pf ? ["Postfach " + gruppen2(pf)] : whg ? [`${str} // Wohnung ${whg}`, `${str} // Whg. ${whg}`] : [str]);
    a.push([`${ort[0]} ${ausland ? ausland[1] : ort[1]}`]);
    if (ausland) a.push([ausland[2]]);
    /* Angaben zum Herauslesen: gemischt, mit Dingen, die nicht in die Anschrift gehören */
    const tel = "0171 39200" + zahl(10, 99), mail = `${nach.toLowerCase().replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ä/g, "ae")}@post.example`;
    const land = ausland ? ausland[2][0] + ausland[2].slice(1).toLowerCase() : "";
    let text;
    if (firma) {
      text = `<p class="af-art">Visitenkarte</p><p><b>${herr} ${person}</b>${abt ? "<br>" + abt : ""}</p><p>${firma}<br>${[pf ? "Postfach " + pf : str + (whg ? `, Wohnung ${whg}` : ""), ort[1] + (ot ? `, Ortsteil ${ot[2]}` : ""), "Postleitzahl " + ort[0]].join("<br>")}${land ? "<br>" + land : ""}</p><p>Mobil: ${tel}<br>${mail}</p>`;
    } else if (Math.random() < .5) {
      const z = mix([`wohnt in ${ort[1]}${ot ? `, Ortsteil ${ot[2]}` : ""}${land ? ` (${land})` : ""}`, "Postleitzahl: " + ort[0], pf ? "Postfach " + pf : str + (whg ? `, Wohnung ${whg}` : ""), Math.random() < .5 ? "Handy: " + tel : mail]);
      text = `<p class="af-art">Notizzettel</p><ul><li><b>${herr} ${person}</b>${beruf ? `, ${beruf}` : ""}</li>${z.map((x) => `<li>${x}</li>`).join("")}${bei ? `<li>${w ? "sie" : "er"} wohnt dort bei Familie ${bei}</li>` : ""}</ul>`;
    } else {
      text = `<p class="af-art">So hat es dir jemand gesagt</p><p>„${g("Die Empfängerin", "Der Empfänger")} ist <b>${herr} ${nach}</b>. ${g("Ihr", "Sein")} Vorname ist ${vor}.${dr ? ` ${er} hat einen Titel: ${dr.trim()}` : ""}${beruf ? ` ${er} ist ${beruf}.` : ""} `
        + `${er} ${pf ? "hat ein Postfach" : "wohnt"} in ${ort[1]}${ot ? `, im Ortsteil ${ot[2]}` : ""}${land ? `, das ist in ${land === "Schweiz" ? "der Schweiz" : land}` : ""}. `
        + `${pf ? "Die Nummer vom Postfach ist " + pf : "Die Adresse ist " + str + (whg ? `, Wohnung ${whg}` : "")}.${bei ? ` ${er} wohnt dort bei Familie ${bei}.` : ""} Die Postleitzahl ist ${ort[0]}. Du erreichst ${g("sie", "ihn")} auch am Handy: ${tel}.“</p>`;
    }
    if (verm) text += `<p>${verm[2]}</p>`;
    return { text, von: wahl(ABSENDER), v: verm ? [verm[1]] : [], a, erw: !!verm, stoer: [w ? "Fr." : "Herr", "Handy " + tel, ausland ? ausland[3] : "DEUTSCHLAND"], teile: { an, herr, w, person, beruf, firma, str, ort, pf, ausland, dr, vor, nach, whg, tel } };
  }

  /* ---------- Prüfen (reine Funktionen, getestet in tools/anschriften_test.mjs) ---------- */
  const glatt = (s) => String(s || "").replace(/[\s\u00a0]+/g, " ").trim();
  const norm = (s) => glatt(s).replace(/([sS])tr\.(?= |$)/g, "$1traße").replace(/([sS])trasse\b/g, "$1traße").replace(/(\d) ([a-z])(?= |$)/g, "$1$2");
  const grob = (s) => norm(s).toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const nah = (x, y) => {                                   // höchstens zwei Tippfehler
    x = grob(x); y = grob(y); if (x === y) return true; if (!x || Math.abs(x.length - y.length) > 2 || y.length < 5) return false;
    let z = Array.from({ length: y.length + 1 }, (_, i) => i);
    for (let i = 1; i <= x.length; i++) { const n = [i]; for (let j = 1; j <= y.length; j++) n[j] = Math.min(z[j] + 1, n[j - 1] + 1, z[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1)); z = n; }
    return z[y.length] <= 2;
  };
  const ist = (s, alts) => alts.some((x) => norm(s) === norm(x));

  /* Anrede und Name dürfen auch zusammen in einer Zeile stehen oder getrennt in zwei. */
  function fassungen(a) {
    const r = [a];
    if (/^(Frau|Herrn)/.test(a[0][0]) && a[0][0].split(" ").length <= 2) r.push([a[0].flatMap((x) => a[1].map((y) => x + " " + y)), ...a.slice(2)]);
    const i = a.findIndex((z, k) => k > 0 && /^(Frau|Herrn) \S+ ?\S* /.test(z[0] + " "));
    if (i > 0) { const m = a[i][0].match(/^(Frau|Herrn) (.*)$/); r.push([...a.slice(0, i), [m[1]], [m[2]], ...a.slice(i + 1)]); }
    return r.filter((x) => x.length <= 6);
  }

  function pruefe(fall, V, A) {
    V = V.map(glatt); A = A.map(glatt); while (A.length < 6) A.push(""); while (V.length < 4) V.push("");
    const voll = fassungen(fall.a), belegt = A.filter(Boolean), alle = fall.a.flat();
    const treffer = (f) => f.filter((z, i) => ist(A[i], z)).length;
    const best = voll.reduce((x, y) => (treffer(y) > treffer(x) ? y : x));
    const gruenA = A.map((x, i) => !!x && !!best[i] && ist(x, best[i])), gruenV = V.map((x) => !!x && fall.v.some((z) => ist(x, z)));
    const vZahl = V.filter(Boolean).length, vOk = vZahl === fall.v.length && fall.v.every((z) => V.some((x) => ist(x, z))) && V.slice(0, vZahl).every(Boolean);
    const aOk = belegt.length === best.length && best.every((z, i) => ist(A[i], z));
    const r = (hinweis) => ({ ok: false, a: gruenA, v: gruenV, hinweis });
    if (aOk && vOk) return { ok: true, a: gruenA, v: gruenV, hinweis: "" };
    if (!belegt.length && !vZahl) return r("Das Feld ist noch leer.");
    const verm = (x) => VERMERKE.some((z) => z[1].some((y) => grob(y) === grob(x))), nr = (f) => A.findIndex((x) => x && f(x)) + 1;
    let n;
    if ((n = nr(verm))) return r("Ein Vermerk gehört nicht zur Anschrift. Er steht oben in der Vermerkzone.");
    if (V.some((x) => x && alle.some((z) => nah(x, z)))) return r("In der Vermerkzone steht etwas, das in die Anschrift gehört.");
    if (!A[0]) return r("Die Anschrift beginnt ganz oben in Zeile 1.");
    if (A.slice(0, A.findLastIndex(Boolean)).some((x) => !x)) return r("Mitten in der Anschrift ist eine Zeile leer. Die Zeilen stehen direkt untereinander.");
    if (vZahl && !V.slice(0, vZahl).every(Boolean)) return r("Der Vermerk steht zu weit oben. Zwischen Vermerk und Anschrift bleibt keine Zeile leer.");
    if ((n = nr((x) => /^(Herr|Hr\.?)( |$)/.test(x)))) return r(`Zeile ${n}: Denk dir „An“ davor. Wie heißt es dann?`);
    if ((n = nr((x) => /^Fr\.?( |$)/.test(x)))) return r(`Zeile ${n}: Die Anrede wird nicht abgekürzt.`);
    if ((n = nr((x) => /^An( |$|:)/i.test(x)))) return r(`Zeile ${n}: „An“ denkst du dir nur. Es wird nicht geschrieben.`);
    if ((n = nr((x) => /z\. ?H|zu H[äa]nden/i.test(x)))) return r(`Zeile ${n}: „Zu Händen“ schreibt man heute nicht mehr.`);
    if ((n = nr((x) => /@|handy|mobil|telefon|^tel\b|0171/i.test(x)))) return r(`Zeile ${n}: Braucht die Post diese Angabe, um den Brief zuzustellen?`);
    const land = fall.a[fall.a.length - 1][0], ausland = !/\d/.test(land) && land === land.toUpperCase();
    if (!ausland && (n = nr((x) => grob(x) === "deutschland"))) return r(`Zeile ${n}: Der Brief bleibt im Land. Muss das Land dabeistehen?`);
    if ((n = nr((x) => /^[A-Z]{1,2} ?- ?\d{4,5}/.test(x)))) return r(`Zeile ${n}: Vor die Postleitzahl kommt kein Länderkürzel.`);
    if ((n = nr((x) => /[,;:]$/.test(x)))) return r(`Zeile ${n}: Am Ende einer Zeile steht kein Satzzeichen.`);
    if ((n = nr((x) => /plz|postleitzahl/i.test(x)))) return r(`Zeile ${n}: Schreib nur die Ziffern, nicht das Wort davor.`);
    const plzSoll = alle.map((x) => (x.match(/^(\d{4,5}) /) || [])[1]).find(Boolean);
    if (plzSoll && belegt.length >= best.length - 1 && !belegt.some((x) => x.replace(/ /g, "").startsWith(plzSoll))) return r("Schau dir die Postleitzahl noch einmal genau an. Sie steht vor dem Ort.");
    const pf = fall.a.find((z) => z[0].startsWith("Postfach"));
    if (pf && (n = nr((x) => grob(x) === grob(pf[0]) && !ist(x, pf)))) return r(`Zeile ${n}: Die Postfachnummer wird in Zweiergruppen geschrieben. Fang rechts an zu zählen.`);
    if (ausland && (n = nr((x) => alle.some((z) => grob(z) === grob(x) && z === z.toUpperCase() && x !== z)))) return r(`Zeile ${n}: Bei Briefen ins Ausland schreibst du Ort und Land in Großbuchstaben.`);
    if (ausland && belegt.length < best.length && !belegt.some((x) => grob(x) === grob(land))) return r("Der Brief geht ins Ausland. Was muss in der letzten Zeile stehen?");
    if (belegt.length === best.length && voll.some((f) => f.length === belegt.length && f.every((z) => belegt.some((x) => ist(x, z))))) return aOk ? r("Die Anschrift stimmt. Schau dir die Vermerkzone noch einmal an.") : r("Alle Zeilen sind richtig geschrieben. Nur die Reihenfolge stimmt noch nicht.");
    if (/^(Frau|Herrn)$/.test(fall.a[0][0]) && !belegt.some((x) => /^(Frau|Herrn)/.test(x))) return r("Du kennst die Anrede. Dann schreib sie auch hinein.");
    const whg = fall.a.find((z) => z[0].includes(" // "));
    if (whg && (n = nr((x) => !ist(x, whg) && whg.some((z) => grob(z).startsWith(grob(x)) || grob(z) === grob(x)) && /\d/.test(x)))) return r(`Zeile ${n}: Die Wohnungsnummer steht hinter der Hausnummer, mit zwei Schrägstrichen dazwischen: „ // “.`);
    for (let i = 0; i < 6; i++) if (A[i] && !gruenA[i] && alle.some((z) => !ist(A[i], [z]) && nah(A[i], z))) return r(`Zeile ${i + 1}: Fast. Vergleich die Zeile Zeichen für Zeichen mit den Angaben.`);
    if (aOk) return r(vZahl < fall.v.length ? "Die Anschrift stimmt. Es fehlt noch der Vermerk." : "Die Anschrift stimmt. Schau dir die Vermerkzone noch einmal an.");
    if (belegt.length < best.length) return r("Es fehlt noch etwas. Lies die Angaben noch einmal.");
    if (belegt.length > best.length) return r("Eine Zeile ist zu viel, oder eine Angabe steht in einer eigenen Zeile, die zu einer anderen gehört.");
    return r("Schau dir die Zeilen ohne Haken noch einmal an.");
  }

  /* ---------- Fehlerdetektiv: baut in eine richtige Anschrift genau einen Fehler ein ---------- */
  const FEHLER = {
    herr: ["Der Brief geht an Herrn … Hier fehlt das „n“.", 0], plz: ["Die Postleitzahl hat fünf Ziffern. Hier fehlt eine.", 0], leer: ["Mitten in der Anschrift bleibt keine Zeile leer.", 0], land: ["In einem Brief innerhalb von Deutschland steht das Land nicht dabei.", 0],
    folge: ["Die Straße steht über dem Ort, nicht darunter.", 0], tel: ["Eine Telefonnummer gehört nicht in die Anschrift.", 0], haus: ["Die Hausnummer fehlt.", 0], kuerzel: ["Vor der Postleitzahl steht kein „D-“.", 0],
    haenden: ["„z. Hd.“ schreibt man heute nicht mehr.", 1], titel: ["Ein Titel wie „Dr.“ gehört direkt vor den Namen.", 1], beruf: ["Der Beruf oder das Amt steht oben hinter „Frau“ oder „Herrn“.", 1], pf: ["Die Postfachnummer wird von rechts in Zweiergruppen geteilt.", 1],
    klein: ["Ins Ausland schreibst du den Ort in Großbuchstaben.", 1], verm: ["Ein Vermerk steht über der Anschrift, nicht darin.", 1], wohnung: ["Zwischen Hausnummer und Wohnung stehen zwei Schrägstriche.", 1],
  };
  function fehlerfall(schwer, art) {
    const leicht = ["herr", "plz", "leer", "land", "folge", "tel", "haus", "kuerzel"], voll = ["haenden", "titel", "beruf", "pf", "klein", "verm", "wohnung", "herr", "leer"];
    art = art || (Math.random() < .2 ? "ok" : wahl(schwer ? voll : leicht));
    const braucht = { haenden: ["firma"], titel: ["titel"], beruf: ["beruf"], pf: ["postfach"], klein: ["ausland"], verm: [], wohnung: ["wohnung"] }[art] || (schwer ? [wahl(["firma", "titel", "beruf", "postfach", "ausland"])] : []);
    let f; do { f = wuerfeln(braucht); } while ((art === "herr" && (f.teile.w || f.teile.firma)) || (art === "pf" && f.teile.pf < 1000) || (art === "folge" && f.teile.ausland));
    const gut = f.a.map((z) => z[0]), z = [...gut], ort = z.findIndex((x) => /^\d{4,5} /.test(x)), t = f.teile; let wo = [];
    if (art === "herr") { z[0] = z[0].replace("Herrn", "Herr"); wo = [0]; }
    if (art === "plz") { z[ort] = z[ort].replace(/^(\d)(\d)(\d+)/, "$1$3"); wo = [ort]; }
    if (art === "leer") { z.splice(ort, 0, ""); wo = [ort]; }
    if (art === "land") { z.push("Deutschland"); wo = [z.length - 1]; }
    if (art === "folge") { [z[ort], z[ort - 1]] = [z[ort - 1], z[ort]]; wo = [ort, ort - 1]; }
    if (art === "tel") { z.push("Tel. " + t.tel); wo = [z.length - 1]; }
    if (art === "haus") { z[ort - 1] = z[ort - 1].replace(/ \d+( a)?$/, ""); wo = [ort - 1]; }
    if (art === "kuerzel") { z[ort] = "D-" + z[ort]; wo = [ort]; }
    if (art === "haenden") { const i = z.findIndex((x) => /^(Frau|Herrn) /.test(x)); z[i] = "z. Hd. " + z[i]; wo = [i]; }
    if (art === "titel") { z[0] += " " + t.dr.trim(); z[1] = z[1].replace(t.dr, ""); wo = [0, 1]; }
    if (art === "beruf") { z[0] = t.an; z[1] += ", " + t.beruf; wo = [1, 0]; }
    if (art === "pf") { const s = String(t.pf); z[ort - 1] = "Postfach " + (s.length % 2 ? s.replace(/(\d\d)(?=\d)/g, "$1 ") : s); wo = [ort - 1]; }
    if (art === "klein") { z[ort] = t.ausland[0] + " " + t.ausland[3]; wo = [ort]; }
    if (art === "verm") { z.splice(2, 0, "Einschreiben"); wo = [2]; }
    if (art === "wohnung") { z[ort - 1] = z[ort - 1].replace(" // ", " "); wo = [ort - 1]; }
    const andere = mix(Object.keys(FEHLER).filter((k) => k !== art && FEHLER[k][1] === (FEHLER[art] || [0, 0])[1])).slice(0, 2);
    return { art, zeilen: z, gut, gutV: art === "verm" ? "Einschreiben" : "", wo, grund: art === "ok" ? "" : FEHLER[art][0], falsch: andere.map((k) => FEHLER[k][0]) };
  }

  const API = { wuerfeln, pruefe, fehlerfall, FEHLER, gruppen2, fassungen };
  if (typeof document === "undefined") { root.Anschrift = API; return; }

  /* ---------- Oberfläche ---------- */
  const h = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const knopf = (t, cls = "btn") => { const b = h("button", cls, t); b.type = "button"; return b; };

  function feld(el, fall, opts = {}) {
    const legen = opts.modus === "legen";
    el.innerHTML = ""; el.classList.add("af-block", "schrittweise"); el.classList.remove("fertig");
    const spalten = el.appendChild(h("div", "af-spalten")), quelle = spalten.appendChild(h("div", "af-quelle", fall.text)), rechts = spalten.appendChild(h("div"));
    const f = rechts.appendChild(h("div", "af")); f.setAttribute("role", "group"); f.setAttribute("aria-label", "Anschriftfeld");
    const zeilen = { v: [], a: [] }; let gewaehlt = null, versuche = 0, fertig = false;
    const wert = (z) => (legen ? z.karte ? z.karte.dataset.t : "" : z.el.value);
    const ruecksende = () => {                          // die Rücksendeangabe steht immer über dem obersten Vermerk
      if (!fall.erw) return; const oben = zeilen.v.findLastIndex((z) => glatt(wert(z)));
      zeilen.v.forEach((z, i) => { z.von.textContent = i === oben + 1 ? fall.von || ABSENDER[0] : ""; z.reihe.classList.toggle("af-hatvon", i === oben + 1); });
    };
    const loeschen = () => f.querySelectorAll(".af-reihe").forEach((r) => r.classList.remove("gut", "offen"));
    const reihe = (zone, i) => {
      const r = h("div", "af-reihe"); r.appendChild(h("span", "af-nr", String(i + 1)));
      const name = (zone === "v" ? "Vermerkzone" : "Anschrift") + ", Zeile " + (i + 1); let e;
      if (legen) { e = knopf("", "af-platz"); e.setAttribute("aria-label", name + ", leer"); }
      else { e = h("input", "af-ein"); Object.assign(e, { type: "text", spellcheck: false, autocomplete: "off", maxLength: 70 }); e.setAttribute("autocapitalize", "off"); e.setAttribute("autocorrect", "off"); e.setAttribute("aria-label", name); }
      r.appendChild(e); const von = r.appendChild(h("span", "af-von")); r.appendChild(h("span", "af-haken")).setAttribute("aria-hidden", "true");
      const z = { reihe: r, el: e, von, karte: null, name }; zeilen[zone][i] = z;
      if (legen) e.addEventListener("click", () => {
        if (fertig) return; loeschen();
        if (gewaehlt) { if (z.karte) zurueck(z); setzen(z, gewaehlt); gewaehlt.classList.remove("an"); gewaehlt = null; } else if (z.karte) zurueck(z);
        ruecksende();
      });
      else {
        e.addEventListener("input", () => { r.classList.remove("gut", "offen"); ruecksende(); });
        e.addEventListener("keydown", (ev) => {
          const liste = [...f.querySelectorAll(".af-ein")], k = liste.indexOf(e);
          if (ev.key === "Enter" || ev.key === "ArrowDown") { ev.preventDefault(); (liste[k + 1] || pruefen).focus(); }
          if (ev.key === "ArrowUp" && k > 0) { ev.preventDefault(); liste[k - 1].focus(); }
        });
      }
      return r;
    };
    const setzen = (z, k) => { z.karte = k; k.hidden = true; z.el.textContent = k.dataset.t; z.el.classList.add("voll"); z.el.setAttribute("aria-label", `${z.name}: ${k.dataset.t}`); };
    const zurueck = (z) => { z.karte.hidden = false; z.karte = null; z.el.textContent = ""; z.el.classList.remove("voll"); z.el.setAttribute("aria-label", z.name + ", leer"); };
    if (fall.erw) { const v = f.appendChild(h("div", "af-zone af-v")); v.appendChild(h("p", "af-name", "Vermerkzone")); for (let i = 4; i >= 0; i--) v.appendChild(reihe("v", i)); }
    const a = f.appendChild(h("div", "af-zone af-a")); if (fall.erw) a.appendChild(h("p", "af-name", "Anschriftzone")); for (let i = 0; i < 6; i++) a.appendChild(reihe("a", i));
    if (legen) {
      quelle.appendChild(h("p", "af-hilfe", "Tipp eine Karte an, dann die Zeile. Nicht jede Karte gehört ins Feld."));
      const ablage = quelle.appendChild(h("div", "af-karten"));
      mix([...fall.v.map((z) => z[0]), ...fall.a.map((z) => z[0]), ...(fall.stoer || [])]).forEach((t) => {
        const k = ablage.appendChild(knopf("", "af-karte")); k.textContent = t; k.dataset.t = t;
        k.addEventListener("click", () => { if (fertig) return; ablage.querySelectorAll(".an").forEach((x) => x.classList.remove("an")); gewaehlt = gewaehlt === k ? null : k; if (gewaehlt) k.classList.add("an"); });
      });
    }
    const leiste = rechts.appendChild(h("div", "btn-row")), pruefen = leiste.appendChild(knopf("Prüfen")), loesung = leiste.appendChild(knopf("Lösung ansehen", "btn secondary")), fb = rechts.appendChild(h("p", "af-fb"));
    loesung.hidden = true; fb.setAttribute("aria-live", "polite");
    const ende = (gut) => { fertig = true; el.classList.add("fertig"); pruefen.hidden = loesung.hidden = true; zeilen.a.concat(zeilen.v).forEach((z) => { if (!legen) z.el.readOnly = true; }); if (opts.onDone) opts.onDone(gut, versuche); };
    pruefen.addEventListener("click", () => {
      const r = pruefe(fall, zeilen.v.map(wert), zeilen.a.map(wert));
      if (r.hinweis !== "Das Feld ist noch leer.") versuche++;
      [["a", r.a], ["v", r.v]].forEach(([k, g]) => zeilen[k].forEach((z, i) => { const t = !!glatt(wert(z)); z.reihe.classList.toggle("gut", t && !!g[i]); z.reihe.classList.toggle("offen", t && !g[i]); }));
      fb.className = "af-fb " + (r.ok ? "ok" : "no"); fb.textContent = r.ok ? "✔ Richtig! Dieser Brief kommt an." : r.hinweis;
      if (r.ok) ende(true); else if (versuche >= 3) loesung.hidden = false;
    });
    loesung.addEventListener("click", () => {
      fb.className = "af-fb no"; fb.innerHTML = "So ist es richtig:"; const d = h("div", "af-loesung", [...fall.v.map((z) => z[0] + " <small>(Vermerkzone)</small>"), ...fall.a.map((z) => z[0])].join("<br>"));
      fb.after(d); ende(false);
    });
    ruecksende();
  }

  function punkteleiste(el) {
    const p = el.appendChild(h("p", "af-punkte")); p.setAttribute("aria-live", "polite"); let gut = 0, alle = 0; const reihe = [];
    return (art) => { alle++; if (art === "gut") gut++; reihe.push(`<i class="${art}"></i>`); p.innerHTML = `${reihe.slice(-15).join("")} <span>${gut} von ${alle} beim ersten Versuch</span>`; };
  }

  /* was: daraus wird je Anschrift etwas ausgewählt · immer: kommt immer vor */
  function auswahl(was, immer = []) {
    const s = new Set(immer), typ = mix((was || []).filter((x) => x !== "vermerk"));
    if (typ.length) s.add(typ[0]);
    if (typ.length > 2 && Math.random() < .5) s.add(typ[1]);
    if ((was || []).includes("vermerk") && Math.random() < .6) s.add("vermerk");
    for (const [x, y] of [["postfach", "wohnung"], ["postfach", "ortsteil"], ["postfach", "bei"], ["ausland", "ortsteil"], ["ausland", "postfach"], ["firma", "wohnung"], ["firma", "bei"], ["firma", "beruf"], ["beruf", "bei"], ["beruf", "wohnung"]]) if (s.has(x) && s.has(y)) s.delete(y);
    return [...s];
  }

  function trainer(el, o = {}) {
    el.innerHTML = ""; const platz = el.appendChild(h("div")), leiste = el.appendChild(h("div", "btn-row")), weiter = leiste.appendChild(knopf("Nächste Anschrift →")), punkt = punkteleiste(el);
    const neu = () => { weiter.hidden = true; platz.innerHTML = ""; const b = platz.appendChild(h("div")); feld(b, wuerfeln(auswahl(o.was, o.immer)), { modus: o.modus, onDone: (gut, n) => { punkt(gut && n === 1 ? "gut" : gut ? "spaeter" : "nicht"); weiter.hidden = false; weiter.focus({ preventScroll: true }); } }); };
    weiter.addEventListener("click", neu); neu();
  }

  const SCHALTER = [["firma", "Firma"], ["titel", "Titel (Dr.)"], ["beruf", "Beruf oder Amt"], ["postfach", "Postfach"], ["wohnung", "Wohnungsnummer"], ["ortsteil", "Ortsteil"], ["bei", "wohnt bei …"], ["ausland", "Ausland"], ["vermerk", "Vermerk"]];
  function mischpult(el) {
    el.innerHTML = ""; const box = el.appendChild(h("fieldset", "af-schalter", "<legend>Was soll vorkommen?</legend>"));
    SCHALTER.forEach(([k, t]) => { const l = box.appendChild(h("label", "", `<input type="checkbox" value="${k}"> ${t}`)); if (["firma", "vermerk"].includes(k)) l.firstChild.checked = true; });
    const zeile = el.appendChild(h("div", "btn-row")), los = zeile.appendChild(knopf("Anschriften mischen")), platz = el.appendChild(h("div"));
    los.addEventListener("click", () => { trainer(platz, { modus: "tippen", was: [...box.querySelectorAll("input:checked")].map((x) => x.value) }); platz.scrollIntoView({ behavior: "smooth", block: "nearest" }); });
  }

  function detektiv(el, o = {}) {
    const ANZAHL = 8; let nr = 0, gut = 0, arten = [];
    el.classList.add("af-block");
    const neu = () => {
      if (nr === 0) { const alle = Object.keys(FEHLER).filter((k) => (FEHLER[k][1] === 1) === !!o.schwer); arten = mix([...mix(alle).slice(0, 6), "ok", "ok"]); gut = 0; }
      const f = fehlerfall(!!o.schwer, arten[nr]); nr++; let erst = true;
      el.innerHTML = ""; el.appendChild(h("p", "af-stand", `Anschrift ${nr} von ${ANZAHL}`)); el.appendChild(h("p", "bs-aufgabe", "Stimmt diese Anschrift? Tipp die falsche Zeile an. Ist nichts falsch, drück „Alles richtig“."));
      const a = el.appendChild(h("div", "af af-klick")), zone = a.appendChild(h("div", "af-zone af-a")), leiste = el.appendChild(h("div", "btn-row")), ok = leiste.appendChild(knopf("Alles richtig", "btn secondary")), fb = el.appendChild(h("p", "af-fb")); fb.setAttribute("aria-live", "polite");
      const melde = (t, art) => { fb.className = "af-fb " + art; fb.innerHTML = t; }, sperren = () => { zone.querySelectorAll("button").forEach((b) => { b.disabled = true; }); ok.hidden = true; };
      const fertig = (voll) => {
        sperren(); if (voll) gut++;
        if (f.art !== "ok") el.appendChild(h("div", "af-loesung", "<small>So ist es richtig:</small><br>" + (f.gutV ? f.gutV + " <small>(Vermerkzone)</small><br>" : "") + f.gut.join("<br>")));
        const w = el.appendChild(h("div", "btn-row")).appendChild(knopf(nr < ANZAHL ? "Nächste Anschrift →" : "Zum Ergebnis"));
        w.addEventListener("click", () => (nr < ANZAHL ? neu() : ergebnis())); w.focus({ preventScroll: true });
      };
      f.zeilen.forEach((t, i) => {
        const r = zone.appendChild(h("div", "af-reihe")); r.appendChild(h("span", "af-nr", String(i + 1))); const b = r.appendChild(knopf("", "af-platz voll")); b.textContent = t; b.setAttribute("aria-label", `Zeile ${i + 1}: ${t || "leer"}`);
        b.addEventListener("click", () => {
          if (!f.wo.includes(i)) { erst = false; b.disabled = true; r.classList.add("gut"); melde("Diese Zeile ist in Ordnung. Such weiter.", "no"); return; }
          sperren(); r.classList.add("offen"); melde("✔ Gefunden! Was stimmt hier nicht?", "ok"); const c = el.appendChild(h("div", "choices"));
          mix([f.grund, ...f.falsch]).forEach((g) => { const k = c.appendChild(knopf(g, "choice")); k.addEventListener("click", () => { if (g !== f.grund) { erst = false; k.disabled = true; k.classList.add("falsch"); melde("Das ist hier nicht das Problem.", "no"); return; } c.remove(); melde("✔ " + f.grund, "ok"); fertig(erst); }); });
        });
      });
      ok.addEventListener("click", () => { if (f.art === "ok") { melde("✔ Genau. Hier ist alles richtig.", "ok"); fertig(erst); } else { erst = false; ok.disabled = true; melde("Ein Fehler ist noch drin. Lies Zeile für Zeile.", "no"); } });
    };
    const ergebnis = () => {
      el.innerHTML = ""; const farbe = gut >= 7 ? "gut" : gut >= 4 ? "spaeter" : "nicht";
      el.appendChild(h("p", "af-ergebnis " + farbe, `<b>${gut} von ${ANZAHL}</b> sofort erkannt`)); el.appendChild(h("p", "", gut >= 7 ? "Dir entgeht kaum etwas." : "Beim nächsten Mal: Lies jede Zeile einzeln, von oben nach unten."));
      const b = el.appendChild(h("div", "btn-row")).appendChild(knopf("Nochmal, neu gemischt")); nr = 0; b.addEventListener("click", neu);
    };
    neu();
  }

  root.Anschrift = Object.assign(API, { feld, trainer, mischpult, detektiv });
})(typeof window !== "undefined" ? window : globalThis);
