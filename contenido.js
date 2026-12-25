/* Trae los diseños que Rayko agregó desde el candadito, los pone primero en
   cada sección y después enciende la página. Si el servidor no responde en
   3 segundos, la página abre igual con lo que hay en datos.js. */
(() => {
  const base = document.currentScript;
  const paginas = base.dataset.paginas.split(" ");
  const version = new URL(base.src).search;
  const poner = (src, listo, enOrden = true) => {
    const s = document.createElement("script");
    s.async = !enOrden; // la lista del servidor va aparte para no frenar a las demás
    s.onload = () => listo?.(true);
    s.onerror = () => listo?.(false);
    s.src = src;
    document.body.append(s);
  };
  let faltan = paginas.length;
  let empezo = false;
  const seguir = () => {
    if (empezo) return;
    empezo = true;
    const nuevo = window.RAYKO_CONTENIDO || {};
    for (const k of ["xatspace", "pcbackGif", "pcbackStatic", "bannerGif", "bannerStatic", "fondos", "reproductores"]) {
      if (Array.isArray(nuevo[k])) DATOS[k].unshift(...nuevo[k]);
    }
    for (const p of paginas) poner(p + version, () => { if (!--faltan) window.paginaLista = true; });
  };
  if (!DATOS.contenido) return seguir();
  setTimeout(seguir, 3000);
  poner(`${DATOS.contenido}?t=${Math.floor(Date.now() / 20000)}`, seguir, false);
})();
