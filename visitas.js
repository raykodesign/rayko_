/* Contador de visitas. Suma una sola vez por visita (mientras la pestaña siga
   abierta) y muestra el total. Si el contador no responde, no se ve nada. */
(async () => {
  const base = DATOS.visitas;
  if (!base) return;
  let ya = false;
  try { ya = Boolean(sessionStorage.getItem("rayko-visita")); } catch {}
  try {
    const r = await fetch(`https://abacus.jasoncameron.dev/${ya ? "get" : "hit"}/${base}`);
    const { value } = await r.json();
    if (!Number.isFinite(value)) return;
    try { sessionStorage.setItem("rayko-visita", "1"); } catch {}
    for (const el of document.querySelectorAll("[data-visitas]")) {
      el.querySelector("b").textContent = value.toLocaleString("es");
      el.title = value === 1 ? "1 visita" : `${value.toLocaleString("es")} visitas`;
      el.hidden = false;
    }
  } catch {}
})();
