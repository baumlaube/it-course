/* Klassenpost, gemeinsamer Kern: Verschlüsseln, Abholen, Zustellen.
   So hängt es zusammen: Der Browser der Lehrkraft ist das Postamt. klassenpost/relay.php reicht nur verschlossene Päckchen durch.
   Code der Stunde → PBKDF2 → Raumnummer (kennt der Server) und Raumschlüssel (kennt er nicht). Jeder Schüler-Browser macht mit dem Postamt
   einen eigenen Schlüssel aus (ECDH), so kann niemand in der Klasse fremde Post öffnen. Den Absender setzt das Postamt.
   Nichts davon wird im Browser gespeichert. Seite der Lehrkraft: klassenpost-amt.js, Seite der Schüler: klassenpost-fach.js.
   Lizenz: CC BY-SA 4.0 · herrseibert.de · Erstellt von der KI Claude von Anthropic. */
(function () {
  "use strict";
  const C = window.crypto && crypto.subtle, te = new TextEncoder(), td = new TextDecoder();
  const ZEICHEN = "ABCDEFGHJKLMNPQRTUVWXY346789";   // ohne 0/O, 1/I, 2/Z, 5/S
  const hex = (u) => [...new Uint8Array(u)].map((x) => x.toString(16).padStart(2, "0")).join("");
  const unhex = (s) => new Uint8Array((String(s).match(/../g) || []).map((x) => parseInt(x, 16)));
  const zufall = (n = 16) => hex(crypto.getRandomValues(new Uint8Array(n)));
  const b64 = (u) => { let s = ""; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
  const unb64 = (s) => Uint8Array.from(atob(s), (c) => c.charCodeAt(0));
  const ecdh = { name: "ECDH", namedCurve: "P-256" };

  const putze = (c) => c.toUpperCase().replace(/[^A-Z0-9]/g, "");
  const neuerCode = () => { let s = ""; while (s.length < 8) { const x = crypto.getRandomValues(new Uint8Array(1))[0]; if (x < 252) s += ZEICHEN[x % 28]; } return s.slice(0, 4) + "-" + s.slice(4); };
  async function vomCode(code) {
    const m = await C.importKey("raw", te.encode(putze(code)), "PBKDF2", false, ["deriveBits"]);
    const b = new Uint8Array(await C.deriveBits({ name: "PBKDF2", hash: "SHA-256", salt: te.encode("wik-klassenpost-1"), iterations: 300000 }, m, 384));
    return { raum: hex(b.subarray(0, 16)), key: await C.importKey("raw", b.subarray(16), "AES-GCM", false, ["encrypt", "decrypt"]) };
  }
  const paar = async () => { const p = await C.generateKey(ecdh, false, ["deriveKey"]); return { privat: p.privateKey, pub: hex(await C.exportKey("raw", p.publicKey)) }; };
  const gemeinsam = async (p, pub) => C.deriveKey({ name: "ECDH", public: await C.importKey("raw", unhex(pub), ecdh, false, []) }, p.privat, { name: "AES-GCM", length: 256 }, false, ["encrypt", "decrypt"]);
  async function zu(key, o) { const iv = crypto.getRandomValues(new Uint8Array(12)), c = new Uint8Array(await C.encrypt({ name: "AES-GCM", iv }, key, te.encode(JSON.stringify(o)))); const u = new Uint8Array(12 + c.length); u.set(iv); u.set(c, 12); return b64(u); }
  async function auf(key, s) { const u = unb64(s); return JSON.parse(td.decode(await C.decrypt({ name: "AES-GCM", iv: u.subarray(0, 12) }, key, u.subarray(12)))); }

  /* Aufruf der Durchreiche. Wirft { status }: 0 = keine Verbindung. */
  let RELAY = "";
  async function ruf(q, text = "", kopf = {}) {
    let r; const ab = new AbortController(), uhr = setTimeout(() => ab.abort(), 20000);
    try { r = await fetch(RELAY + "?" + new URLSearchParams(q), { method: "POST", body: text, headers: kopf, cache: "no-store", credentials: "omit", signal: ab.signal }); if (r.ok) return await r.text(); }
    catch (e) { throw { status: 0 }; } finally { clearTimeout(uhr); }
    throw { status: r.status };
  }

  /* Takt aus einem Hintergrundprogramm: Zeitgeber der Seite selbst bremst der Browser, sobald ein anderer Tab vorn ist. */
  function takt(ms, tu) {
    let w; try { const u = URL.createObjectURL(new Blob([`setInterval(() => postMessage(0), ${ms})`], { type: "text/javascript" })); w = new Worker(u); w.onmessage = tu; return () => w.terminate(); }
    catch (e) { const i = setInterval(tu, ms); return () => clearInterval(i); }
  }

  /* Leitung: holt regelmäßig ab und schickt, was in der Schlange steht. Nichts geht verloren, wenn das Netz kurz weg ist.
     o = { q: { r, h | b }, pause: () => ms bis zum nächsten Abholen, paket(text), schicke(liste) → Promise, lage("gut" | "weg" | "ende") } */
  function leitung(o) {
    let letzte = 0, holt = false, schickt = false, da = [], schlange = [], aus = false, fehl = 0; const kenn = new Set();
    const lage = (e) => { if (aus) return; if (e && (e.status === 404 || e.status === 403)) { ende(); o.lage("ende"); return; } if (e) { if (++fehl === 3) o.lage("weg"); } else { if (fehl >= 3) o.lage("gut"); fehl = 0; } };
    async function hol() {
      if (holt || aus) return; holt = true; letzte = Date.now(); const quitt = da;
      try {
        const l = JSON.parse(await ruf({ a: "hol", ...o.q }, JSON.stringify(quitt))); da = da.filter((n) => !quitt.includes(n));
        for (const p of l) { if (!da.includes(p.n)) da.push(p.n); if (kenn.has(p.n)) continue; kenn.add(p.n); try { await o.paket(p.t); } catch (e) { console.warn("Päckchen nicht lesbar", e); } }
        if (l.length) letzte = Date.now() - Math.max(0, o.pause() - 700); lage();
      } catch (e) { lage(e); } holt = false;
    }
    async function raus() { if (schickt || aus || !schlange.length) return; schickt = true; const l = schlange.slice(0, 200); try { await o.schicke(l); schlange = schlange.slice(l.length); lage(); } catch (e) { if (e && e.status === 413) schlange = schlange.slice(l.length); else lage(e); } schickt = false; }
    const stopp = takt(500, () => { if (Date.now() - letzte >= o.pause()) hol(); raus(); });
    function ende() { aus = true; stopp(); }
    return { rein: (x) => { schlange.push(x); raus(); }, hol, ende, leer: () => !schlange.length && !schickt };
  }

  window.Klassenpost = { geht: !!C, relay: (u) => { RELAY = u; }, neuerCode, putze, vomCode, paar, gemeinsam, zu, auf, ruf, leitung, takt, zufall };
})();
