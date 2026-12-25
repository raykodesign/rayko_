/* Dónde está Rayy: verde y el chat si está en línea en xat, rojo si no. El dato
   lo publica recstreamlive.com cada 30 segundos y solo conoce los chats donde
   hay un bot (contacto.lugares). Sin dato reciente queda desconectado. */
(() => {
  const url = DATOS.contacto.estado;
  const LUGARES = DATOS.contacto.lugares || [];
  const enlace = (sala) => `https://xat.com/${sala}`;
  const chat = (sala) => { const b = document.createElement("span"); b.className = "xatcom"; b.textContent = "xat.com/"; return [b, sala]; };
  const pintar = () => {
    const e = window.RAYKO_XAT;
    const si = Boolean(e && e.enLinea && Date.now() / 1000 - e.t < 300);
    const sala = si && /^\w+$/.test(e.sala) ? e.sala : "";
    for (const el of document.querySelectorAll("[data-estado]")) {
      el.classList.toggle("en-linea", si);
      if (el.matches("a")) el.href = sala ? enlace(sala) : DATOS.contacto.sala;
      const texto = el.querySelector("[data-estado-texto]");
      const frase = si ? "En línea" : "Desconectado";
      if (texto) texto.textContent = "estadoCorto" in el.dataset ? frase : sala ? `En línea en xat.com/${sala}` : "Desconectado de xat";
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
  const pedir = () => {
    if (document.hidden) return;
    const s = document.createElement("script");
    s.src = `${url}?t=${Date.now()}`;
    s.onload = s.onerror = () => { s.remove(); pintar(); };
    document.head.append(s);
  };
  pintar();
  if (!url) return;
  pedir();
  setInterval(pedir, 45000);
  document.addEventListener("visibilitychange", pedir);
})();
