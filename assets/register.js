/* WiK-Kurs · Register (übernommen aus dem Calc-Kurs): Die Lernschritte einer Seite als Reiter.
   Immer nur ein Schritt ist offen. Spätere Reiter sind grau, bis man mit „Weiter“ hinkommt.
   „Weiter“ erscheint sofort – außer bei Schritten mit data-wait: dort erst, wenn die Seite
   Register.done("id") meldet (Vorhersage gewählt, alle Stufen geschafft, Kurz-Check richtig …).
   Erreichte Reiter kann man jederzeit wieder anklicken. Der Stand bleibt im Browser gespeichert.
   Mit opts.offen (Übungsreiter) ist nichts gesperrt. Nur der Lernblock ist gesperrt – der Übungsblock darunter ist immer offen (Kioskmodus: nach einem Neustart
   soll niemand erst alle Lernschritte wiederholen müssen, um weiterzuüben).
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const T = (x) => (window.T ? window.T(x) : x);

  /**
   * box: Element mit den Schritt-Abschnitten (section.card) als Kindern
   * opts: { key: Speicher-Schlüssel, after: id des Abschnitts nach dem letzten Schritt, nr: Lektionsnummer, z. B. "9.3",
   *         offen: true = alle Reiter frei anklickbar, nichts gesperrt, nichts gespeichert (Übungsreiter) }
   */
  function Register(box, opts = {}) {
    const store = window.Kurs.store;
    const key = "register:" + (opts.key || location.pathname);
    const panels = Array.from(box.children).filter((e) => e.matches("section"));
    // Wartende Schritte: ausdrücklich (data-wait) oder automatisch erkannt – ein Schritt mit prüfbarem Labor,
    // Auswahlfragen oder einem Training ist erst fertig, wenn alles davon gelöst bzw. beantwortet ist.
    const aufgabeDrin = (p) => p.querySelector(".labor.pruefbar, .choices, .training, .schrittweise");
    const auto = new Set(panels.filter((p) => !p.hasAttribute("data-wait") && !p.hasAttribute("data-frei") && aufgabeDrin(p)).map((p) => p.id));
    const wait = new Set(panels.filter((p) => p.hasAttribute("data-wait") || auto.has(p.id)).map((p) => p.id));
    const erledigt = (p) => [...p.querySelectorAll(".labor.pruefbar")].every((l) => l.classList.contains("geloest") || l.closest(".training"))
      && [...p.querySelectorAll(".choices")].every((c) => [...c.querySelectorAll(".choice")].every((b) => b.disabled))
      && [...p.querySelectorAll(".training, .schrittweise")].every((t) => t.classList.contains("fertig"));   // .schrittweise = Lernbaustein
    let saved = {};
    try { saved = JSON.parse(store.get(key) || "{}"); } catch (e) { saved = {}; }
    if (opts.offen) { auto.clear(); wait.clear(); saved = {}; }
    const done = new Set((saved.done || []).filter((id) => wait.has(id)));
    panels.forEach((p) => { if (!wait.has(p.id)) done.add(p.id); });
    let reached = opts.offen ? panels.length - 1 : Math.min(Math.max(saved.reached || 0, 0), panels.length - 1);   // weitester Reiter
    let cur = opts.offen ? 0 : reached;

    const save = () => opts.offen || store.set(key, JSON.stringify({ reached, done: [...done].filter((id) => wait.has(id)) }));

    const bar = document.createElement("div");
    bar.className = "reg-tabs";
    bar.setAttribute("role", "tablist");

    const tabs = panels.map((p, i) => {
      const h = p.querySelector("h2");
      const no = (h && h.querySelector(".step-no") || {}).textContent || String(i + 1);
      const label = h ? h.cloneNode(true) : document.createElement("span");
      label.querySelectorAll(".step-no, .chip").forEach((x) => x.remove());
      const b = document.createElement("button");
      b.type = "button";
      b.className = "reg-tab";
      b.id = "reg-tab-" + p.id;
      b.setAttribute("role", "tab");
      b.setAttribute("aria-controls", p.id);
      const text = p.dataset.tab ? T(p.dataset.tab) : label.innerHTML.trim();   // data-tab: kurzer Reitername
      b.innerHTML = `<span class="reg-no">${no}</span><span class="reg-label">${text}</span>`;
      b.title = b.querySelector(".reg-label").textContent.trim();   // voller Name, falls er gekürzt ist
      b.addEventListener("click", () => { if (i <= reached) show(i, false); });

      p.classList.add("reg-panel");
      p.setAttribute("role", "tabpanel");
      p.setAttribute("aria-labelledby", b.id);
      const last = i === panels.length - 1;
      const nav = document.createElement("div");
      nav.className = "reg-next";
      const nb = document.createElement("button");
      nb.type = "button";
      nb.className = "btn";
      nb.textContent = last ? (opts.weiterText ? T(opts.weiterText) : T("Weiter zum Üben ↓")) : opts.offen ? T(opts.weiter || "Nächste Übung →") : T("Weiter →");
      nb.addEventListener("click", () => {
        if (last) {
          const after = opts.after && document.getElementById(opts.after);
          if (after) after.scrollIntoView({ behavior: "smooth", block: "start" });
          return;
        }
        reached = Math.max(reached, i + 1);
        save();
        show(i + 1, true);
      });
      nav.appendChild(nb);
      if (!(opts.offen && last)) p.appendChild(nav);   // offene Reiter: nach der letzten Übung kein Knopf
      return { b, nav, p };
    });
    bar.append(...tabs.map((t) => t.b));
    if (opts.nr) {   // Lektionsnummer rechts im Balken: Die Lehrkraft sieht im Vorbeigehen, ob die richtige Lektion offen ist
      const nr = document.createElement("span");
      nr.className = "reg-nr";
      nr.textContent = opts.nr;
      nr.setAttribute("aria-hidden", "true");
      bar.appendChild(nr);
    }
    box.prepend(bar);
    box.classList.add("register");

    // Übungsblock (opts.after) erst nach dem Kurz-Check offen – sonst weichen Schüler nach unten aus.
    // Nur mit opts.sperre (Seriendruck, Lehrkraft 16.12.2026; Vorbild Calc-Kurs). „Trotzdem öffnen“ geht immer,
    // färbt den Block aber in Warnfarbe: Die Lehrkraft sieht es vom Pult aus. Die Freischaltung hat einen eigenen
    // Speicher, „Lernblock neu starten“ löscht sie nicht.
    const ueben = opts.sperre && wait.has("check") && opts.after ? document.getElementById(opts.after) : null;
    const freiKey = "ueben-frei:" + (opts.key || location.pathname);
    const trotzKey = "ueben-trotzdem:" + (opts.key || location.pathname);
    const istFrei = () => store.get(freiKey) === "1";
    function uebenZeigen() {
      if (!ueben) return;
      if (done.has("check") && !istFrei()) { store.set(freiKey, "1"); store.set(trotzKey, ""); }
      const frei = istFrei();
      const trotz = !frei && store.get(trotzKey) === "1";
      ueben.classList.toggle("ue-zu", !frei && !trotz);
      ueben.classList.toggle("ue-warn", trotz);
    }
    if (ueben) {
      const sperre = document.createElement("div");
      sperre.className = "ue-sperre";
      sperre.innerHTML = `<p class="ue-sperre-titel">🔒 ${T("Mach zuerst den Lernblock oben fertig.")}</p>` +
        `<p>${T("Die Übungen gehen auf, sobald du den Kurz-Check geschafft hast.")}</p>` +
        `<button type="button" class="btn secondary ue-trotzdem">${T("Trotzdem öffnen")}</button>`;
      const warn = document.createElement("div");   // mit Knopf zurück: wer nur schauen wollte, klappt wieder zu
      warn.className = "ue-warnung";
      warn.innerHTML = `<span>⚠ ${T("Der Lernblock oben ist noch nicht fertig.")}</span>` +
        `<button type="button" class="btn secondary ue-wieder-zu">${T("Wieder zuklappen")}</button>`;
      warn.querySelector(".ue-wieder-zu").addEventListener("click", () => {
        store.set(trotzKey, "");
        uebenZeigen();
        if (ueben.getBoundingClientRect().top < 0) ueben.scrollIntoView({ block: "start" });
      });
      const h2 = ueben.querySelector("h2");
      if (h2) h2.after(sperre, warn); else ueben.prepend(sperre, warn);
      sperre.querySelector(".ue-trotzdem").addEventListener("click", () => { store.set(trotzKey, "1"); uebenZeigen(); });
      uebenZeigen();
    }

    function refresh() {
      tabs.forEach((t, i) => {
        const locked = i > reached;
        t.b.disabled = locked;
        t.b.classList.toggle("locked", locked);
        t.b.classList.toggle("passed", !opts.offen && i < reached);
        t.b.classList.toggle("active", i === cur);
        t.b.setAttribute("aria-selected", i === cur ? "true" : "false");
        t.b.tabIndex = i === cur ? 0 : -1;
        t.p.hidden = i !== cur;
        t.nav.hidden = !done.has(t.p.id);
      });
    }

    let gestartet = false;
    function show(i, scroll) {
      cur = i;
      refresh();
      if (gestartet) tabs[i].b.scrollIntoView({ block: "nearest", inline: "nearest" });
      else bar.scrollLeft = tabs[i].b.offsetLeft - tabs[0].b.offsetLeft;   // beim Laden nur den Balken schieben, nie die Seite (Kopf bleibt sichtbar)
      gestartet = true;
      if (scroll && bar.getBoundingClientRect().top < 0) bar.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    // Pfeiltasten im Reiterbalken
    bar.addEventListener("keydown", (ev) => {
      const d = ev.key === "ArrowRight" ? 1 : ev.key === "ArrowLeft" ? -1 : 0;
      if (!d) return;
      const n = cur + (document.dir === "rtl" ? -d : d);
      if (n >= 0 && n <= reached) { show(n, false); tabs[n].b.focus(); ev.preventDefault(); }
    });

    document.addEventListener("register-done", (ev) => {
      const id = ev.detail;
      if (!wait.has(id) || done.has(id)) return;
      done.add(id);
      save();
      refresh();
      uebenZeigen();
    });

    // Offene Reiter (Üben): Ampel an der Nummer. Grün = mind. 80 % beim ersten Versuch richtig, gelb = mind. 50 %,
    // rot = weniger (meist nur durchgeklickt). Gelber Ring = angefangen. So sieht die Lehrkraft im Vorbeigehen den Stand.
    if (opts.offen) tabs.forEach((t) => {
      const ampel = () => {
        const fragen = [...t.p.querySelectorAll(".choices")];
        const fertig = fragen.filter((c) => [...c.querySelectorAll(".choice")].every((b) => b.disabled));
        const richtig = fertig.filter((c) => !c.querySelector(".choice.wrong")).length;
        const quote = fragen.length ? richtig / fragen.length : 0;
        const stufe = !fertig.length ? "" : fertig.length < fragen.length ? "laeuft"
          : quote >= 0.8 ? "gruen" : quote >= 0.5 ? "gelb" : "rot";
        ["laeuft", "gruen", "gelb", "rot"].forEach((x) => t.b.classList.toggle("amp-" + x, x === stufe));
        const name = t.b.querySelector(".reg-label").textContent.trim();
        t.b.title = name + (stufe && stufe !== "laeuft" ? ` – ${richtig} von ${fragen.length} richtig` : stufe ? " – angefangen" : "");
      };
      new MutationObserver(ampel).observe(t.p, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "disabled"] });
      ampel();
    });

    // Automatisch erkannte Schritte beobachten
    panels.filter((p) => auto.has(p.id)).forEach((p) => {
      const pruefen = () => { if (!done.has(p.id) && erledigt(p)) Register.done(p.id); };
      new MutationObserver(pruefen).observe(p, { subtree: true, childList: true, attributes: true, attributeFilter: ["class", "disabled"] });
      setTimeout(pruefen, 0);
    });

    show(cur, false);
  }

  /** Meldet: Schritt mit dieser id ist bearbeitet – „Weiter“ erscheint. */
  Register.done = (id) => document.dispatchEvent(new CustomEvent("register-done", { detail: id }));

  window.Register = Register;
})();
