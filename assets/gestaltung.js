/* Gestaltungsaufgaben (Dokumentgestaltung): Texte kopieren, Bild-Baukasten für das KI-Werkzeug.
   Speichert nichts im Browser (Schul-PCs im Kioskmodus). */
(function () {
  "use strict";

  function kopiere(text, knopf) {
    function fertig(ok) {
      var alt = knopf.dataset.alt || knopf.textContent;
      knopf.dataset.alt = alt;
      knopf.textContent = ok ? "✓ Kopiert" : "Bitte markieren und kopieren";
      knopf.classList.toggle("ok", ok);
      clearTimeout(knopf._t);
      knopf._t = setTimeout(function () { knopf.textContent = alt; knopf.classList.remove("ok"); }, 2200);
    }
    function ersatz() {
      var ta = document.createElement("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta);
      fertig(ok);
    }
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(function () { fertig(true); }, ersatz);
    } else {
      ersatz();
    }
  }

  function baukasten(box) {
    var ausgabe = box.querySelector(".auftrag");
    function satz() {
      var s = box.dataset.satz;
      box.querySelectorAll("select[data-teil]").forEach(function (sel) {
        s = s.replace("{" + sel.dataset.teil + "}", sel.value);
      });
      return s;
    }
    function zeigen() { ausgabe.textContent = satz(); }
    box.addEventListener("change", zeigen);
    box.querySelector(".kopieren").addEventListener("click", function (ev) { kopiere(satz(), ev.currentTarget); });
    zeigen();
  }

  document.addEventListener("DOMContentLoaded", function () {
    document.querySelectorAll("button.kopieren[data-text]").forEach(function (b) {
      b.addEventListener("click", function () { kopiere(b.dataset.text, b); });
    });
    document.querySelectorAll(".baukasten").forEach(baukasten);
  });
})();
