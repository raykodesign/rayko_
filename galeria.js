/* Los diseños, precios y contacto se editan en datos.js */
const $ = (id) => document.getElementById(id);
const xats = (d) => !d.precio ? "" : `${d.precio} xats${d.mensual ? " al mes" : ""}`;
/* Precio con la moneda de xat delante */
const precio = (d) => !d.precio ? [] : [Object.assign(document.createElement("img"), { className: "moneda", src: "img/xats.svg", alt: "" }), xats(d)];
const esVideo = (a) => /\.(webm|mp4)$/i.test(a);
const crear = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
const icono = (n) => { const t = document.createElement("template"); t.innerHTML = `<svg aria-hidden="true"><use href="#i-${n}"/></svg>`; return t.content.firstChild; };
/* Los banners animados pesan mucho: primero se ve su foto y luego se mueven */
const pesado = (d) => !d.poster && DATOS.bannerGif.includes(d) && /^img\//.test(d.archivo);
const imagen = (d) => pesado(d) ? `poster/${d.archivo.split("/").pop().replace(/\.\w+$/, ".webp")}` : d.poster ? d.poster : d.foto ? d.foto : !d.archivo ? d.fondo : esVideo(d.archivo) ? d.archivo.replace(/^video\//, "poster/").replace(/\.\w+$/, ".webp") : d.archivo;

/* Copia difuminada ya dibujada: se reduce y se agranda, sin un filtro que la
   tarjeta gráfica tenga que repetir en cada cuadro. */
const difusa = (src, clase, ajuste) => {
  const c = crear("canvas", { className: clase, width: 96, height: 64 });
  const img = crear("img", { src });
  img.decode().then(() => {
    const mini = crear("canvas", { width: 14, height: 9 });
    const m = mini.getContext("2d");
    m.filter = ajuste;
    m.drawImage(img, 0, 0, 14, 9);
    const x = c.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.drawImage(mini, 0, 0, 96, 64);
  }).catch(() => {});
  return c;
};

/* forma = ancho / alto de la imagen. ancho = tamaño máximo de la tarjeta. */
const CATEGORIAS = [
  { id: "xatspace", nombre: "Xatspace", forma: 1360 / 632, ancho: 760, texto: "Tu página de xat con tus fotos, tu música y tus amigos.", pide: "un xatspace", lista: DATOS.xatspace },
  { id: "pcback-gif", nombre: "Pcback GIF", forma: 3 / 2, ancho: 600, texto: "Fondo animado para tu chat privado.", pide: "un pcback GIF", lista: DATOS.pcbackGif },
  { id: "pcback", nombre: "Pcback", forma: 3 / 2, ancho: 600, texto: "Fondo para tu chat privado, con tu nombre y tu foto.", pide: "un pcback estático", lista: DATOS.pcbackStatic },
  { id: "banners", nombre: "Banners", forma: 3.8, ancho: 700, texto: "Banner con tu nombre y tu estilo.", pide: "un banner", lista: [...DATOS.bannerGif, ...DATOS.bannerStatic] },
  { id: "fondos", nombre: "Fondos", forma: 1365 / 700, ancho: 740, texto: "Fondo y box a juego para tu sala.", pide: "un fondo de sala", lista: DATOS.fondos },
  { id: "reproductores", nombre: "Reproductores", forma: 3 / 2, ancho: 600, texto: "Dale play y pruébalo aquí mismo.", pide: "un reproductor", lista: DATOS.reproductores },
  { id: "radio", nombre: "Radio / Streaming / Página Web", forma: 1.9, ancho: 520, texto: "Con SonicPanel y soporte 24/7.", pide: "el plan", planes: true, lista: DATOS.planes.filter((d) => d.kbps) },
];
/* Dentro de Radio / Streaming / Página Web: primero los 4 planes de radio y debajo 3 opciones */
const RADIO = CATEGORIAS[CATEGORIAS.length - 1];
const OPCIONES = [
  { boton: "Radio HD", c: RADIO },
  { boton: "TV Streaming", c: { ...RADIO, id: "tv", nombre: "TV Streaming", planes: false, lista: DATOS.planes.filter((d) => d.incluye) } },
  { boton: "Página web", c: { ...RADIO, id: "web", nombre: "Página web", planes: false, ancho: 640, texto: "Tu página web alojada en nuestro propio servidor.", pide: "una página web", lista: DATOS.paginasWeb } },
];
const TODAS = [...CATEGORIAS, ...OPCIONES.slice(1).map((o) => o.c)];
const enMenu = (c) => (CATEGORIAS.includes(c) ? c : RADIO);
const enFila = () => Boolean(cat.planes) && innerWidth >= 1340; // en PC los 4 planes se ven juntos

let cat = CATEGORIAS[0];
let actual = 0;
let tarjetas = [];
const pieza = () => cat.lista[actual];

/* ---------- Tarjetas ---------- */
function crearTarjeta(d, i) {
  const medio = crear("div", { className: "medio" });
  const t = crear("article", { className: "tarjeta lejos" });
  t.classList.toggle("fina", cat.forma > 3);
  const img = imagen(d);
  if (img) {
    t.append(difusa(img, "halo", "brightness(.42) saturate(1.3)"));
    const foto = crear("img", { src: img, alt: "", draggable: false });
    if (!foto.complete) { // aparece de a pocos, nunca a medio pintar
      foto.classList.add("falta");
      const ver = () => foto.classList.remove("falta");
      foto.decode().then(ver, ver);
    }
    medio.append(foto);
    if (d.box) medio.append(crear("img", { className: "box", src: d.box, alt: "" }));
    if (!d.foto) {
    const b = crear("button", { className: "ampliar", ariaLabel: `Ampliar ${d.nombre}` }, icono("ampliar"), "Ampliar");
    b.addEventListener("click", () => ampliar(d));
    medio.append(b);
    }
  } else if (d.enlace) {
    const marco = crear("iframe", { src: d.enlace, title: `Reproductor ${d.nombre}` });
    medio.append(marco);
    new ResizeObserver(() => { marco.style.transform = `scale(${medio.clientWidth / 598})`; }).observe(medio);
  }
  const quiero = crear("button", { className: "pedir vivo" }, crear("span", {}, d.foto ? "Elegir plan" : d.visitar ? "Quiero una así" : "Quiero uno así", icono("der")));
  quiero.addEventListener("click", () => pedir(d));
  t.append(medio, crear("div", { className: "cuerpo" },
    crear("div", { className: "cabeza" }, crear("h2", { textContent: d.nombre }), crear("span", { textContent: cat.planes ? `Plan ${i + 1}` : cat.lista.length > 1 ? `${i + 1}/${cat.lista.length}` : "" })),
    d.incluye ? crear("ul", { className: "incluye" }, ...d.incluye.map((x) => crear("li", { textContent: x })))
      : crear("p", { textContent: d.kbps ? `${d.kbps} kbps y AutoDJ de ${d.autodj}. ${cat.texto}` : cat.texto }),
    crear("div", { className: "pie" }, crear("b", {}, ...precio(d)), ...(d.visitar ? [crear("a", { className: "visitar", href: d.visitar, target: "_blank", rel: "noopener", textContent: "Visitar" })] : []), quiero)));
  t.addEventListener("click", () => { if (i !== actual) ir(i); });
  return t;
}

/* ---------- Carrusel ----------
   "pos" es el lugar exacto del carrusel (puede ser 1,4: entre la 2 y la 3).
   Al jalar, pos sigue a la mano y la tarjeta que viene crece, se endereza y
   se aclara hasta quedar en pantalla. Al soltar, termina el recorrido sola. */
let pos = 0;
let destino = 0;
let andando = false;
let previo = 0;
let alCentro = -1;
const vuelta = () => cat.lista.length >= 5; // con 5 o más, da la vuelta
const indice = (p) => { const n = cat.lista.length; return ((Math.round(p) % n) + n) % n; };
const separacion = () => (innerWidth <= 760 ? 0.8 : 0.64);
let anchoTarjeta = 600;

function dibujar() {
  const n = cat.lista.length;
  const movil = innerWidth <= 760;
  const lado = separacion();
  const fila = enFila();
  $("aro").classList.toggle("fila", fila);
  tarjetas.forEach((t, i) => {
    let d = i - pos;
    if (vuelta()) d = ((((d + n / 2) % n) + n) % n) - n / 2;
    const a = Math.abs(d);
    const s = Math.sign(d);
    const cerca = Math.min(1, a);
    const x = s * anchoTarjeta * (a < 1 ? lado * a : lado + (a - 1) * (movil ? 0.4 : 0.24));
    const z = a < 1 ? -250 * a : -140 - a * 110;
    t.style.transform = `translate3d(${x.toFixed(2)}px, 0, ${z.toFixed(2)}px) rotateY(${(-s * cerca * (movil ? 30 : 46)).toFixed(3)}deg)`;
    t.style.setProperty("--sombra", (cerca * 0.42).toFixed(3));
    const capa = 10 - Math.round(a);
    if (t.capa !== capa) { t.capa = capa; t.style.zIndex = capa; }
    if (fila) t.style.transform = `translate3d(${((i - (n - 1) / 2) * (anchoTarjeta + 16)).toFixed(2)}px, 0, 0)`;
    const lejos = !fila && a > 2.4;
    if (t.lejos !== lejos) { t.lejos = lejos; t.classList.toggle("lejos", lejos); t.inert = lejos; }
  });
  const c = indice(pos);
  if (c !== alCentro) {
    alCentro = c;
    tarjetas.forEach((t, i) => {
      t.classList.toggle("centro", i === c);
      t.querySelectorAll("button, a").forEach((b) => { b.tabIndex = i === c || fila ? 0 : -1; });
    });
    [...$("puntos").children].forEach((p, k) => p.classList.toggle("on", k === c));
    $("muelleTexto").textContent = cat.lista[c].nombre;
    iluminar(imagen(cat.lista[c]));
  }
}

function mover(t) {
  const dt = Math.min(120, t - previo) / 1000;
  previo = t;
  const falta = destino - pos;
  pos += falta * (1 - Math.exp(-dt / (inicio === null ? 0.15 : 0.035)));
  const quietoYa = Math.abs(destino - pos) < 0.0006;
  if (quietoYa || quieto) pos = destino;
  dibujar();
  if (inicio !== null || pos !== destino) requestAnimationFrame(mover);
  else { andando = false; limpiarVideos(); }
}
function andar() { if (!andando) { andando = true; previo = performance.now(); requestAnimationFrame(mover); } }

/* El video de la tarjeta del centro sigue andando mientras se jala */
const vecina = (i) => { const n = cat.lista.length; const d = Math.abs(i - actual); return d === 1 || (vuelta() && d === n - 1); };
function limpiarVideos() {
  tarjetas.forEach((t, i) => {
    const v = i !== actual && t.querySelector("video");
    if (v) vecina(i) ? v.pause() : quitarVideo(v);
  });
}
function quitarVideo(v) { v.pause(); v.remove(); v.removeAttribute("src"); v.load(); } // suelta la memoria
function ponerVideo(i) {
  const d = cat.lista[i];
  if (!d.archivo || !esVideo(d.archivo) || quieto) return null;
  const t = tarjetas[i];
  const ya = t.querySelector("video");
  if (ya) return ya;
  const v = crear("video", { src: d.archivo, muted: true, loop: true, playsInline: true, preload: "auto" });
  v.style.opacity = 0;
  const ver = () => { v.style.opacity = 1; };
  v.addEventListener("playing", () => (v.requestVideoFrameCallback ? v.requestVideoFrameCallback(ver) : ver()));
  // si este equipo no puede con el video grande, usa el liviano
  v.addEventListener("error", () => {
    v.style.opacity = 0;
    if (!v.isConnected || !d.mini || v.src.endsWith(d.mini)) return;
    v.src = d.mini;
    if (t === tarjetas[actual]) v.play().catch(() => {});
  });
  t.querySelector(".medio > img").after(v);
  return v;
}
/* Cuando el del centro ya corre, los de los lados se van bajando: al pasar ya están listos */
const ahorra = Boolean(navigator.connection?.saveData) || innerWidth <= 760;
function animar() {
  const v = ponerVideo(actual);
  if (!v) return;
  v.play().catch(() => {});
  if (ahorra) return;
  const lados = () => { if (v === tarjetas[actual].querySelector("video")) tarjetas.forEach((t, i) => { if (vecina(i)) ponerVideo(i); }); };
  if (v.readyState >= 4) lados(); else v.addEventListener("canplaythrough", lados, { once: true });
}
/* Los banners se empiezan a mover cuando ya bajaron completos, del centro hacia los lados */
async function moverBanners() {
  const mias = tarjetas, lista = cat.lista, desde = actual;
  const orden = lista.map((d, i) => i).filter((i) => pesado(lista[i])).sort((a, b) => Math.abs(a - desde) - Math.abs(b - desde));
  for (const i of orden) {
    if (mias !== tarjetas) return;
    const src = lista[i].archivo;
    try { await crear("img", { src }).decode(); } catch { continue; }
    mias[i].querySelector(".medio > img").src = src;
  }
}

function medir() {
  const alto = $("escena").clientHeight;
  const cuerpo = Math.max(100, ...tarjetas.map((t) => t.querySelector(".cuerpo").offsetHeight));
  const libre = Math.max(84, alto - cuerpo - 24); // alto que queda para la foto
  const tope = enFila() ? Math.min(330, (innerWidth - 200) / cat.lista.length - 16) : Math.min(cat.ancho, innerWidth * (innerWidth <= 760 ? 0.88 : 0.5));
  // En pantallas bajas la tarjeta no se angosta de más: se recorta la foto
  anchoTarjeta = Math.min(tope, Math.max(enFila() ? 270 : 384, libre * cat.forma));
  const forma = Math.max(cat.forma, anchoTarjeta / libre);
  $("aro").style.setProperty("--ancho", `${anchoTarjeta}px`);
  $("aro").style.setProperty("--forma", forma);
}

function iluminar(src) {
  const viejas = [...$("luz").children];
  if (src) {
    /* La imagen se reduce a 16 x 10 y se agranda: queda difuminada sin usar
       un filtro que la tarjeta gráfica tendría que repetir en cada cuadro. */
    const luz = crear("canvas", { width: 160, height: 100 });
    $("luz").append(luz);
    const img = crear("img", { src });
    img.decode().then(() => {
      const mini = crear("canvas", { width: 16, height: 10 });
      const m = mini.getContext("2d");
      m.filter = "saturate(1.6) brightness(1.5)";
      m.drawImage(img, 0, 0, 16, 10);
      const c = luz.getContext("2d");
      c.imageSmoothingQuality = "high";
      c.drawImage(mini, 0, 0, 160, 100);
      luz.classList.add("ver");
    }).catch(() => {});
  }
  viejas.forEach((x) => { x.classList.remove("ver"); setTimeout(() => x.remove(), 1200); });
}

function ir(i, guardar = true) {
  const n = cat.lista.length;
  if (vuelta()) {
    let d = (((i - destino) % n) + n) % n; // por el camino más corto
    if (d > n / 2) d -= n;
    destino = Math.round(destino) + Math.round(d);
  } else destino = Math.max(0, Math.min(n - 1, i));
  actual = indice(destino);
  animar();
  andar();
  $("anterior").disabled = $("siguiente").disabled = n < 2;
  pintarFavorito();
  if (guardar) history.replaceState(null, "", `#${cat.id}/${actual + 1}`);
}

function abrirCategoria(c, i = 0, guardar = true) {
  const salen = tarjetas.filter((t) => !t.lejos);
  for (const t of salen) { // conservan su tamaño mientras se desvanecen
    const e = getComputedStyle(t);
    for (const k of ["--ancho", "--forma"]) t.style.setProperty(k, e.getPropertyValue(k));
    t.inert = true;
    t.style.pointerEvents = "none";
  }
  const viejas = tarjetas;
  cat = c;
  actual = i;
  tarjetas = c.lista.map(crearTarjeta);
  $("aro").replaceChildren(...salen, ...tarjetas);
  for (const t of viejas) {
    const fuera = () => { const v = t.querySelector("video"); if (v) quitarVideo(v); t.remove(); };
    if (!salen.includes(t)) { fuera(); continue; }
    t.animate({ opacity: 0, scale: 0.95 }, { duration: 240, easing: "ease-out", fill: "forwards" });
    setTimeout(fuera, 260);
  }
  $("puntos").replaceChildren(...c.lista.map(() => crear("i")));
  [...$("menu").children].forEach((b, k) => {
    const on = CATEGORIAS[k] === enMenu(c);
    b.setAttribute("aria-pressed", on);
    if (on) $("menu").scrollTo({ left: b.offsetLeft - $("menu").offsetLeft - 40, behavior: quieto ? "auto" : "smooth" });
  });
  $("opciones").hidden = enMenu(c) !== RADIO;
  [...$("opciones").children].forEach((b, k) => b.setAttribute("aria-pressed", OPCIONES[k].c === c));
  ambiente(c);
  $("aro").classList.toggle("fila", enFila());
  medir();
  medir(); // el alto del texto cambia con el ancho
  pos = destino = i;
  alCentro = -1;
  dibujar();
  ir(i, guardar);
  moverBanners();
  if (viejas.length) tarjetas.forEach((t, k) => { // entran una tras otra, del centro hacia los lados
    if (!t.lejos) t.animate({ opacity: [0, 1], scale: [0.92, 1] }, { duration: 480, delay: 60 + 55 * Math.min(3, Math.abs(k - i)), easing: "cubic-bezier(.2, .8, .2, 1)", fill: "backwards" });
  });
}

$("menu").append(...CATEGORIAS.map((c) => {
  const b = crear("button", { textContent: c.nombre });
  b.addEventListener("click", () => abrirCategoria(c));
  return b;
}));

$("opciones").append(...OPCIONES.map((o) => {
  const b = crear("button", { textContent: o.boton });
  b.addEventListener("click", () => abrirCategoria(o.c));
  return b;
}));

/* ---------- El menú se jala con el mouse o con la rueda ---------- */
{
  const m = $("menu");
  let desde = null; // dónde se agarró
  let jalo = false;
  const bordes = () => {
    m.classList.toggle("izq", m.scrollLeft > 2);
    m.classList.toggle("der", m.scrollLeft < m.scrollWidth - m.clientWidth - 2);
  };
  m.addEventListener("scroll", bordes, { passive: true });
  new ResizeObserver(bordes).observe(m);
  document.fonts?.ready.then(bordes);
  m.addEventListener("pointerdown", (e) => {
    jalo = false;
    if (e.pointerType === "mouse" && !e.button && m.scrollWidth > m.clientWidth) desde = { x: e.clientX, s: m.scrollLeft };
  });
  addEventListener("pointermove", (e) => {
    if (!desde) return;
    if (!e.buttons) return soltar();
    const dx = e.clientX - desde.x;
    if (!jalo && Math.abs(dx) < 5) return;
    jalo = true;
    document.documentElement.classList.add("jalando");
    m.scrollTo({ left: desde.s - dx, behavior: "instant" });
  });
  const soltar = () => { if (desde) { desde = null; document.documentElement.classList.remove("jalando"); setTimeout(() => { jalo = false; }, 50); } };
  addEventListener("pointerup", soltar);
  addEventListener("pointercancel", soltar);
  m.addEventListener("click", (e) => { if (jalo) { e.stopPropagation(); e.preventDefault(); } }, true); // jalar no elige
  m.addEventListener("wheel", (e) => {
    if (m.scrollWidth <= m.clientWidth) return;
    e.preventDefault();
    m.scrollLeft += Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  }, { passive: false });
}

/* ---------- Mover: botones, teclado, rueda y arrastre ---------- */
$("anterior").addEventListener("click", () => ir(actual - 1));
$("siguiente").addEventListener("click", () => ir(actual + 1));
addEventListener("keydown", (e) => {
  if (document.querySelector("dialog[open]") || e.target.matches("input, textarea")) return;
  if (e.key === "ArrowLeft") ir(actual - 1);
  if (e.key === "ArrowRight") ir(actual + 1);
});
let ultimaRueda = 0;
$("escena").addEventListener("wheel", (e) => {
  const fuerza = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
  if (Math.abs(fuerza) < 12 || Date.now() - ultimaRueda < 420) return;
  ultimaRueda = Date.now();
  ir(actual + Math.sign(fuerza));
}, { passive: true });
let inicio = null; // dónde empezó a jalar
let arrastro = false;
const soltarMano = () => { inicio = null; document.documentElement.classList.remove("jalando"); setTimeout(() => { arrastro = false; }, 50); };
$("escena").addEventListener("pointerdown", (e) => {
  if (e.button || cat.lista.length < 2 || enFila()) return;
  inicio = { x: e.clientX, pos, t: performance.now(), ultimo: e.clientX, v: 0 };
  arrastro = false;
});
addEventListener("pointermove", (e) => {
  if (inicio === null) return;
  const dx = e.clientX - inicio.x;
  if (!arrastro) {
    if (Math.abs(dx) < 6) return;
    arrastro = true;
    document.documentElement.classList.add("jalando");
  }
  const ahora = performance.now();
  inicio.v = inicio.v * 0.6 + ((e.clientX - inicio.ultimo) / Math.max(4, ahora - inicio.t)) * 0.4;
  inicio.ultimo = e.clientX;
  inicio.t = ahora;
  let p = inicio.pos - dx / (anchoTarjeta * separacion());
  const fin = cat.lista.length - 1;
  if (!vuelta()) p = p < 0 ? p * 0.25 : p > fin ? fin + (p - fin) * 0.25 : p; // tope suave
  destino = p;
  andar();
}, { passive: true });
addEventListener("pointerup", () => {
  if (inicio === null) return;
  const { pos: desde, v, t } = inicio;
  if (!arrastro) return soltarMano();
  const impulso = performance.now() - t < 90 ? v : 0; // píxeles por milisegundo
  const recorrido = destino - desde;
  let hasta = Math.round(destino);
  if (hasta === Math.round(desde) && (Math.abs(recorrido) > 0.14 || Math.abs(impulso) > 0.35)) hasta += Math.sign(recorrido) || 0;
  destino = Math.round(desde) + Math.round(hasta - Math.round(desde));
  soltarMano();
  const n = cat.lista.length;
  if (!vuelta()) destino = Math.max(0, Math.min(n - 1, destino));
  ir(vuelta() ? indice(destino) : destino);
});
addEventListener("pointercancel", () => { if (inicio === null) return; const p = Math.round(inicio.pos); soltarMano(); destino = p; andar(); });
/* Después de jalar, el clic no abre nada */
$("escena").addEventListener("click", (e) => { if (arrastro) { e.stopPropagation(); e.preventDefault(); } }, true);

/* Profundidad: la sala y las tarjetas siguen al cursor */
if (!quieto && matchMedia("(hover: hover)").matches) {
  let mx = 0, my = 0, x = 0, y = 0, previo = 0, activo = false;
  const seguir = (t) => {
    const k = 1 - Math.exp(-Math.min(50, t - previo) / 220);
    previo = t;
    x += (mx - x) * k;
    y += (my - y) * k;
    document.body.style.setProperty("--giro-x", x.toFixed(4));
    document.body.style.setProperty("--giro-y", y.toFixed(4));
    activo = Math.abs(mx - x) + Math.abs(my - y) > 0.002;
    if (activo) requestAnimationFrame(seguir);
  };
  addEventListener("pointermove", (e) => {
    mx = (e.clientX / innerWidth) * 2 - 1;
    my = (e.clientY / innerHeight) * 2 - 1;
    if (!activo) { activo = true; previo = performance.now(); requestAnimationFrame(seguir); }
  }, { passive: true });
}
addEventListener("resize", () => { medir(); medir(); dibujar(); });

/* ---------- Ampliar ---------- */
function ampliar(d) {
  const m = $("visorMedio");
  m.classList.toggle("doble", Boolean(d.box));
  if (d.box) m.replaceChildren(crear("img", { src: d.fondo, alt: `Fondo de ${d.nombre}` }), crear("img", { src: d.box, alt: `Box de ${d.nombre}` }));
  else if (esVideo(d.archivo)) m.replaceChildren(crear("video", { src: d.archivo, poster: imagen(d), muted: true, loop: true, playsInline: true, autoplay: !quieto, controls: quieto }));
  else m.replaceChildren(crear("img", { src: d.archivo, alt: `Diseño de ${d.nombre}` }));
  $("visor").showModal();
}
$("visor").addEventListener("close", () => $("visorMedio").replaceChildren());

/* ---------- Favoritos y mosaico ---------- */
const clave = (c, d) => `${c.id}|${d.archivo || d.fondo || d.enlace || d.nombre}`;
let favoritos = [];
try { favoritos = JSON.parse(localStorage.getItem("rayko-favoritos")) || []; } catch {}
const todos = TODAS.flatMap((c) => c.lista.map((d, i) => ({ c, d, i })));
const guardados = () => todos.filter(({ c, d }) => favoritos.includes(clave(c, d)));
function pintarFavorito() {
  const si = favoritos.includes(clave(cat, pieza()));
  $("meGusta").setAttribute("aria-pressed", si);
  const n = guardados().length;
  $("cuenta").hidden = !n;
  $("cuenta").textContent = n;
}
$("meGusta").addEventListener("click", () => {
  const k = clave(cat, pieza());
  const estaba = favoritos.includes(k);
  favoritos = estaba ? favoritos.filter((x) => x !== k) : [...favoritos, k];
  try { localStorage.setItem("rayko-favoritos", JSON.stringify(favoritos)); } catch {}
  pintarFavorito();
  avisar(estaba ? "Quitado de favoritos" : "Guardado en favoritos");
});
function abrirMosaico(titulo, items, vacio) {
  $("mosaicoTitulo").textContent = titulo;
  $("mosaicoLista").replaceChildren(...items.map(({ c, d, i }) => {
    const src = imagen(d);
    const b = crear("button", {}, src ? crear("img", { src, alt: "", loading: "lazy" }) : crear("span", { className: "kbps", textContent: "♪" }),
      crear("div", {}, crear("b", { textContent: d.nombre }), crear("span", {}, ...precio(d))));
    b.addEventListener("click", () => { $("mosaico").close(); abrirCategoria(c, i); });
    return b;
  }));
  if (!items.length) $("mosaicoLista").append(crear("p", { textContent: vacio }));
  $("mosaico").showModal();
}
$("verTodo").addEventListener("click", () => abrirMosaico(enMenu(cat).nombre, todos.filter((x) => enMenu(x.c) === enMenu(cat))));
$("verFavoritos").addEventListener("click", () => abrirMosaico("Tus favoritos", guardados(), "Aún no guardas ninguno. Toca el corazón de abajo cuando un diseño te guste."));

/* ---------- Compartir ---------- */
let reloj;
function avisar(t) {
  $("aviso").textContent = t;
  $("aviso").classList.add("ver");
  clearTimeout(reloj);
  reloj = setTimeout(() => $("aviso").classList.remove("ver"), 2200);
}
$("compartir").addEventListener("click", async () => {
  if (navigator.share && matchMedia("(pointer: coarse)").matches) {
    return navigator.share({ title: `${pieza().nombre}, Rayko Design`, url: location.href }).catch(() => {});
  }
  avisar(await copiarTexto(location.href) ? "Enlace de este diseño copiado" : "No se pudo copiar el enlace");
});

/* ---------- Pedido ----------
   El cliente escribe /f106080 en el chat de xat, agrega a Rayko y le escribe.
   Si prefiere, deja el pedido en el buzón con el diseño ya anotado. */
let pedido = "";
function pedir(d) {
  const que = d.visitar ? `una página web como la de ${d.nombre}` : d.incluye ? `el plan de ${d.nombre}` : d.kbps ? `${cat.pide} ${d.nombre}, ${d.kbps} kbps` : `${cat.pide} como el de ${d.nombre}`;
  pedido = `Hola Rayko, quiero ${que}${xats(d) && ` (${xats(d)})`}.\nMi idea: `;
  const img = imagen(d);
  $("pedidoFoto").hidden = !img;
  if (img) $("pedidoFoto").src = img;
  $("pedidoQue").textContent = que[0].toUpperCase() + que.slice(1);
  $("pedidoPrecio").replaceChildren(...precio(d));
  $("pedido").showModal();
}
$("pedirBarra").addEventListener("click", () => pedir(pieza()));
$("codigo").value = `/f${DATOS.contacto.xatId}`;
$("codigo").addEventListener("click", () => $("codigo").select());
$("aBuzon").addEventListener("click", () => { $("pedido").close(); abrirBuzon(pedido); });
$("abrirXat").href = DATOS.contacto.sala;
$("abrirXat").textContent = `Ir a ${DATOS.contacto.sala.replace("https://", "")}`;
$("aQuien").textContent = DATOS.contacto.nombre;
for (const d of document.querySelectorAll("dialog")) {
  d.addEventListener("click", (e) => { if (e.target === d || e.target.closest("[data-cerrar]")) d.close(); });
}

/* ---------- Radio ---------- */
const audio = $("audio");
audio.volume = 0.5;
$("radioNombre").textContent = DATOS.radio.nombre;
let encendida = false;
function estado(texto, on) {
  encendida = on;
  $("radioEstado").textContent = texto;
  $("radioPlay").classList.toggle("sonando", on);
  $("radioPlay").setAttribute("aria-label", on ? "Pausar la radio" : "Escuchar la radio");
  $("radioIcono").setAttribute("href", on ? "#i-pausa" : "#i-play");
}
function apagar() { estado("", false); apagarRadio(audio); }
const sinRadio = () => { if (encendida) { apagar(); $("radioEstado").textContent = "No se pudo conectar"; } };
audio.addEventListener("sinsenal", sinRadio);
function encender() {
  estado("Conectando…", true);
  return encenderRadio(audio).catch((e) => {
    if (e.name === "NotAllowedError") { apagar(); throw e; }
    if (e.name !== "AbortError") sinRadio();
  });
}
$("radioPlay").addEventListener("click", () => {
  recordarRadio(!encendida);
  $("radioPanel").hidden = encendida;
  if (encendida) apagar(); else encender().catch(() => {});
});
autoRadio(encender, () => encendida);
audio.addEventListener("playing", () => estado("En vivo", true));
$("radioVolumen").addEventListener("input", (e) => { audio.volume = e.target.value / 100; });


/* ---------- Inicio: abre el diseño del enlace (#fondos/3) ---------- */
function desdeEnlace() {
  const [id, n] = location.hash.slice(1).split("/");
  const c = TODAS.find((x) => x.id === id) || CATEGORIAS[0];
  abrirCategoria(c, Math.max(0, Math.min(c.lista.length - 1, (parseInt(n, 10) || 1) - 1)), false);
}
addEventListener("hashchange", desdeEnlace);
desdeEnlace();
document.fonts?.ready.then(() => { medir(); medir(); dibujar(); });

/* Con la página ya abierta, trae en silencio las fotos de las demás secciones */
const traidas = [];
alCargar.push(() => setTimeout(async () => {
  if (navigator.connection?.saveData) return;
  for (const src of new Set(TODAS.flatMap((c) => c.lista.flatMap((d) => [imagen(d), d.box])).filter(Boolean))) {
    const img = crear("img", { fetchPriority: "low", src });
    traidas.push(img);
    await img.decode().catch(() => {});
  }
}, 900));
