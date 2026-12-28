/* La página siempre se mueve */
const quieto = false;

/* 70 px libres arriba, porque el menú de xat.me tapa esa parte */
document.documentElement.classList.add("en-xat");

/* Entrada: tus diseños flotan en el espacio, la cámara retrocede y todo se junta
   en una esfera que gira mientras carga. Al terminar se pone borrosa y se
   desvanece sobre la página. Un clic la acelera. */
const alCargar = [];
(() => {
  const listo = () => { document.documentElement.classList.add("cargada"); alCargar.forEach((f) => f()); };
  const galeria = /galeria/.test(location.pathname);
  // La galería abre directo, sin pantalla de carga
  if (quieto || galeria) { const ver = () => (window.paginaLista ? listo() : setTimeout(ver, 50)); ver(); return; }
  let vista = false;
  try { vista = Boolean(sessionStorage.getItem("rayko-entrada")); sessionStorage.setItem("rayko-entrada", "1"); } catch {}
  let minimo = vista ? 2.2 : 4;

  const portada = (a) => /\.(webm|mp4|gif)$/i.test(a) ? `poster/${a.split("/").pop().replace(/\.\w+$/, ".webp")}` : a;
  const grupos = [DATOS.xatspace, DATOS.pcbackGif, DATOS.fondos, DATOS.pcbackStatic, DATOS.bannerGif, DATOS.bannerStatic, DATOS.planes]
    .map((l) => l.map((d) => d.poster || portada(d.archivo || d.fondo || d.foto)));
  const fotos = [];
  for (let k = 0; fotos.length < (innerWidth < 760 ? 24 : 38); k++) {
    const quedan = grupos.filter((g) => g[k]);
    if (!quedan.length) break;
    fotos.push(...quedan.map((g) => g[k])); // uno de cada tipo, por turnos
  }
  const textos = ["Xatspace", "Pcbacks", "Banners", "Fondos", "Radio", "TV Streaming", "Reproductores", "Rayko Design"];

  const caja = document.createElement("div");
  caja.id = "carga";
  caja.setAttribute("role", "status");
  caja.setAttribute("aria-label", "Cargando");
  caja.innerHTML = `<div class="espacio" aria-hidden="true"></div>
    <p aria-hidden="true"><span class="carga-texto">${[..."Cargando..."].map((l, i) => `<i style="--i:${i}">${l}</i>`).join("")}</span><b>0%</b></p>`;
  document.body.prepend(caja);
  const espacio = caja.querySelector(".espacio");
  const numero = caja.querySelector("b");

  let semilla = 7;
  const azar = () => { semilla = (semilla * 16807) % 2147483647; return semilla / 2147483647; };
  const total = fotos.length + textos.length;
  const cosas = Array.from({ length: total }, (_, i) => {
    const texto = i % 5 === 2 && Math.floor(i / 5) < textos.length ? textos[Math.floor(i / 5)] : null;
    const e = document.createElement("div");
    if (texto) { e.className = "etiqueta"; e.textContent = texto; }
    else {
      const src = fotos.shift();
      if (!src) return null;
      e.className = "lamina";
      const img = new Image();
      img.alt = "";
      img.onload = () => { e.style.aspectRatio = Math.min(2.6, img.naturalWidth / img.naturalHeight); e.classList.add("llena"); };
      img.src = src;
      e.append(img);
    }
    espacio.append(e);
    // lugar en la esfera (repartidos parejo) y lugar suelto en el espacio
    const y = 1 - (2 * (i + 0.5)) / total;
    const a = i * 2.39996;
    const r = Math.sqrt(1 - y * y);
    return { e, ex: Math.cos(a) * r, ey: y, ez: Math.sin(a) * r,
      sx: (azar() * 2 - 1) * 1.5, sy: (azar() * 2 - 1) * 1.25, sz: (i / total) * 3000 + azar() * 160, orden: azar() };
  }).filter(Boolean);

  const suave = (t) => { t = Math.max(0, Math.min(1, t)); return t * t * (3 - 2 * t); };
  const mezcla = (a, b, t) => a + (b - a) * t;
  const inicio = performance.now();
  let visto = 0, previo = inicio, giro = 0, documentoListo = false, fin = 0;
  addEventListener("DOMContentLoaded", () => { documentoListo = true; });
  caja.addEventListener("pointerup", () => { minimo = Math.min(minimo, 0.3); });
  const real = () => {
    if (!documentoListo || !window.paginaLista) return 0.1;
    const imgs = [...document.images].filter((i) => i.loading !== "lazy");
    return 0.15 + 0.85 * (imgs.length ? imgs.filter((i) => i.complete).length / imgs.length : 1);
  };

  const cuadro = (t) => {
    if (!caja.isConnected) return;
    const dt = Math.min(120, t - previo) / 1000;
    previo = t;
    const pasado = (t - inicio) / 1000;
    const meta = pasado > 9 && window.paginaLista ? 1 : Math.min(real(), pasado / minimo); // sigue la carga real, sin saltos
    visto = Math.min(1, visto + Math.max(0, meta - visto) * (1 - Math.exp(-dt * 8)));
    if (visto > 0.985 && meta >= 1) visto = 1;
    if (visto === 1 && !fin) {
      fin = t;
      caja.classList.add("abre");
      setTimeout(listo, 150);
      setTimeout(() => caja.remove(), 1200);
    }
    const W = innerWidth, H = innerHeight, foco = 900;
    const radio = Math.min(W * 0.36, H * 0.34);
    const camara = mezcla(1500, -500, suave(visto / 0.72)); // la cámara retrocede
    giro += dt * (0.35 + 0.5 * suave((visto - 0.5) * 2));
    const cg = Math.cos(giro), sg = Math.sin(giro);
    for (const c of cosas) {
      const junta = suave((visto - 0.42 - c.orden * 0.16) / 0.34);
      const rx = c.ex * cg + c.ez * sg, rz = c.ez * cg - c.ex * sg;
      const x = mezcla(c.sx * W * 0.8, rx * radio * 1.5, junta);
      const y = mezcla(c.sy * H * 0.8, c.ey * radio * 1.5, junta);
      const z = mezcla(c.sz - camara, 450 + rz * radio * 1.5, junta);
      if (z < -foco + 260) { if (c.on !== false) { c.on = false; c.e.style.visibility = "hidden"; } continue; }
      const escala = foco / (foco + z);
      if (c.on !== true) { c.on = true; c.e.style.visibility = "visible"; }
      const cerca = Math.min(1, (z + foco - 260) / 160); // aparece al pasar junto a la cámara
      const lejos = mezcla(Math.max(0.12, Math.min(1, 1.5 - z / 1900)), 0.55 + 0.45 * (1 - (rz + 1) / 2), junta);
      c.e.style.transform = `translate3d(${(W / 2 + x * escala).toFixed(1)}px, ${(H * 0.45 + y * escala).toFixed(1)}px, 0) scale(${(escala * (1 - 0.3 * junta)).toFixed(4)}) translate(-50%, -50%)`;
      c.e.style.opacity = (cerca * lejos).toFixed(3);
      const capa = 5000 - Math.round(z);
      if (c.capa !== capa) { c.capa = capa; c.e.style.zIndex = capa; }
    }
    numero.textContent = `${Math.round(visto * 100)}%`;
    requestAnimationFrame(cuadro);
  };
  requestAnimationFrame(cuadro);
})();
