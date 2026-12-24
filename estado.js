/* Puntito de Rayy: verde si está en línea en xat, rojo si no. El dato lo
   publica recstreamlive.com cada 30 segundos. Sin dato reciente queda rojo. */
(() => {
  const url = DATOS.contacto.estado;
  const pintar = () => {
    const e = window.RAYKO_XAT;
    const si = Boolean(e && e.enLinea && Date.now() / 1000 - e.t < 300);
    const sala = si && /^\w+$/.test(e.sala) ? `https://xat.com/${e.sala}` : DATOS.contacto.sala;
    for (const el of document.querySelectorAll("[data-estado]")) {
      el.classList.toggle("en-linea", si);
      if (el.matches("a")) el.href = sala;
      const texto = el.querySelector("[data-estado-texto]");
      const frase = si ? `En línea en ${sala.replace("https://", "")}` : "Desconectado de xat";
      if (texto) texto.textContent = frase;
      else el.title = frase;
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
