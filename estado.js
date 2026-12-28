/* Cómo está Rayy en xat: verde "En línea", naranja "Disponible" o rojo
   "Desconectado". Lo dice illuxat.com para cualquier chat (contacto.estadoXat, se
   renueva cada 5 minutos). El chat donde está lo publica recstreamlive.com cada
   30 segundos y solo conoce los que tienen bot (contacto.lugares). */
(() => {
  const url = DATOS.contacto.estado;
  const LUGARES = DATOS.contacto.lugares || [];
  const enlace = (sala) => `https://xat.com/${sala}`;
  const chat = (sala) => { const b = document.createElement("span"); b.className = "xatcom"; b.textContent = "xat.com/"; return [b, sala]; };
  const FRASES = { Online: "En línea", Available: "Disponible", Offline: "Desconectado" };
  let xat = "", xatHora = 0;
  const pintar = () => {
    const e = window.RAYKO_XAT;
    const si = Boolean(e && e.enLinea && Date.now() / 1000 - e.t < 300);
    const como = si ? "Online" : Date.now() - xatHora < 9e5 && xat ? xat : "Offline";
    const sala = si && /^\w+$/.test(e.sala) ? e.sala : "";
    for (const el of document.querySelectorAll("[data-estado]")) {
      el.classList.toggle("en-linea", como === "Online");
      el.classList.toggle("disponible", como === "Available");
      if (el.matches("a")) el.href = sala ? enlace(sala) : DATOS.contacto.sala;
      const texto = el.querySelector("[data-estado-texto]");
      const frase = FRASES[como];
      if (texto) texto.textContent = "estadoCorto" in el.dataset ? frase : sala ? `En línea en xat.com/${sala}` : `${frase} ${como === "Offline" ? "de" : "en"} xat`;
      else el.title = frase;
    }
    /* El chat donde está; si no está, los chats donde suele estar */
    for (const caja of document.querySelectorAll("[data-lugar]")) {
      const clave = sala || "no";
      if (caja.dataset.lugar === clave) continue;
      caja.dataset.lugar = clave;
      const lista = sala ? [sala] : caja.hasAttribute("data-uno") ? LUGARES.slice(0, 1) : LUGARES;
      caja.replaceChildren(...lista.map((s) => {
        const a = Object.assign(document.createElement("a"), { href: enlace(s), target: "_blank", rel: "noopener", title: sala ? `Rayy está en xat.com/${s}` : `Aquí suele estar Rayy: xat.com/${s}` });
        a.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s7-6.200 7-11.500a7 7 0 0 0-14 0C5 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/></svg>`;
        const t = document.createElement("b");
        t.append(...chat(s));
        a.append(t);
        return a;
      }));
      caja.classList.toggle("aqui", Boolean(sala));
    }
  };
  const mirarXat = async () => {
    if (document.hidden || !DATOS.contacto.estadoXat || Date.now() - xatHora < 6e4) return;
    try {
      const r = await fetch(DATOS.contacto.estadoXat + encodeURIComponent(DATOS.contacto.xatId), { signal: AbortSignal.timeout(9000) });
      const s = (await r.json()).data?.status;
      if (FRASES[s]) { xat = s; xatHora = Date.now(); pintar(); }
    } catch {} // si no responde, queda lo que ven los bots
  };
  const pedir = () => {
    mirarXat();
    if (document.hidden || !url) return;
    const s = document.createElement("script");
    s.src = `${url}?t=${Date.now()}`;
    s.onload = s.onerror = () => { s.remove(); pintar(); };
    document.head.append(s);
  };
  pintar();
  pedir();
  setInterval(pedir, 45000);
  document.addEventListener("visibilitychange", pedir);
})();
