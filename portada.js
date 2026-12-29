/* Portada: muro 3D con todos los proyectos. Los datos salen de datos.js */
const $ = (id) => document.getElementById(id);
const conRaton = matchMedia("(hover: hover)").matches;
const crear = (tag, props = {}, ...hijos) => { const e = Object.assign(document.createElement(tag), props); e.append(...hijos); return e; };
const aPoster = (a) => `poster/${a.split("/").pop().replace(/\.\w+$/, ".webp")}`;
const esVideo = (a) => /\.(webm|mp4)$/i.test(a);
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

/* id = categoría que se abre en la galería */
const banners = [...DATOS.bannerGif.map((d) => ({ ...d, movil: d.archivo, fija: d.poster || aPoster(d.archivo) })), ...DATOS.bannerStatic];
const GRUPOS = [
  { id: "xatspace", nombre: "Xatspace", lista: DATOS.xatspace },
  { id: "pcback-gif", nombre: "Pcback GIF", lista: DATOS.pcbackGif },
  { id: "pcback", nombre: "Pcback", lista: DATOS.pcbackStatic },
  { id: "banners", nombre: "Banners", lista: banners, entera: true },
  { id: "fondos", nombre: "Fondos", lista: DATOS.fondos },
  { id: "reproductores", nombre: "Reproductores", lista: DATOS.reproductores.filter((d) => d.imagen) },
];
const proyectos = GRUPOS.flatMap((g) => g.lista.map((d, i) => ({ g, d, i })));

/* ---------- Perfil ---------- */
$("xatId").textContent = `${DATOS.contacto.nombre} (${DATOS.contacto.xatId})`;

/* Cada letra del título gira por su cuenta */
const titulo = $("titulo");
titulo.replaceChildren(...[...titulo.textContent].map((l, i) => {
  const s = crear("span", { textContent: l === " " ? "\u00a0" : l, ariaHidden: "true" });
  s.style.setProperty("--i", i);
  return s;
}));

/* El texto se escribe solo, se borra y sigue con el siguiente */
if (!quieto) {
  const frases = [
    "Diseño xatspaces con tus fotos, tu música y tus amigos.",
    "Pcbacks animados o estáticos con tu nombre.",
    "Banners y fondos de sala a tu medida.",
    "Tu radio propia, las 24 horas del día.",
    "TV streaming con player personalizado.",
  ];
  const p = $("sobre");
  const escrito = crear("span", { ariaHidden: "true" });
  p.replaceChildren(crear("span", { className: "oculto", textContent: p.textContent }), escrito, crear("i", { className: "raya" }));
  let f = 0, n = 0, borra = false;
  const tecla = () => {
    n += borra ? -2 : 1;
    n = Math.max(0, n);
    escrito.textContent = frases[f].slice(0, n);
    let espera = borra ? 18 : 42 + Math.random() * 40;
    if (!borra && n >= frases[f].length) { borra = true; espera = 2600; }
    else if (borra && n === 0) { borra = false; f = (f + 1) % frases.length; espera = 350; }
    setTimeout(tecla, espera);
  };
  alCargar.push(() => setTimeout(tecla, 500));
}

/* Radio */
const audio = new Audio();
audio.preload = "none";
audio.volume = 0.6;
let encendida = false;
const sinRadio = () => { if (encendida) { encendida = false; apagarRadio(audio); sonando(false, "No se pudo conectar"); } };
audio.addEventListener("sinsenal", sinRadio);
const sonando = (on, texto) => {
  $("sonar").setAttribute("aria-pressed", on);
  $("sonar").setAttribute("aria-label", on ? "Pausar la radio" : "Escuchar la radio");
  $("radioTexto").textContent = texto;
};
function encender() {
  encendida = true;
  sonando(true, "Conectando…");
  return encenderRadio(audio).catch((e) => {
    if (e.name === "NotAllowedError") { encendida = false; apagarRadio(audio); sonando(false, "Radio streaming"); throw e; }
    if (e.name !== "AbortError") sinRadio();
  });
}
$("sonar").addEventListener("click", () => {
  recordarRadio(!encendida);
  if (!encendida) return encender().catch(() => {});
  encendida = false;
  apagarRadio(audio);
  sonando(false, "Radio streaming");
});
autoRadio(encender, () => encendida);
audio.addEventListener("playing", () => sonando(true, `En vivo: ${DATOS.radio.nombre}`));

/* ---------- Tarjetas ---------- */
const columnas = Math.ceil(proyectos.length / 2);
const paso = 360 / columnas;
const piezas = proyectos.map(({ g, d, i }, k) => {
  const fija = d.fija || d.fondo || d.imagen || d.poster || (esVideo(d.archivo) ? aPoster(d.archivo) : d.archivo);
  const capa = (clase) => {
    const c = crear("div", { className: clase });
    if (g.entera) c.append(difusa(fija, "relleno", "brightness(.55)"));
    c.append(crear("img", { className: g.entera ? "entera" : "", src: fija, alt: "", decoding: "async" }));
    return c;
  };
  /* Los proyectos animados usan una versión liviana de la carpeta mini/ */
  const mini = d.mini ? d.mini : d.movil || esVideo(d.archivo || "") ? `mini/${d.archivo.split("/").pop().replace(/\.\w+$/, ".webm")}` : null;
  const gris = capa("gris");
  const color = mini ? null : capa("color");
  const vista = crear("div", { className: "vista" }, gris, ...(color ? [color] : []));
  const a = crear("button", { type: "button", className: "pieza", ariaLabel: `${d.nombre}, ${g.nombre}` },
    crear("span", { className: "alza" }, crear("img", { className: "aura", src: fija, alt: "" }),
      crear("span", { className: "placa" }, crear("span", { className: "franja" }, crear("b", { textContent: d.nombre }), ...(DATOS.preciosEnPortada ? [crear("span", { textContent: `${d.precio} xats` })] : [])), vista)));
  a.addEventListener("pointerenter", (e) => { if (e.pointerType === "mouse" && !arrastre) activar(k); });
  a.addEventListener("pointerleave", (e) => { if (e.pointerType === "mouse") activar(-1); });
  a.addEventListener("focus", () => { if (a.matches(":focus-visible")) { irA(Math.floor(k / 2)); activar(k); } });
  a.addEventListener("blur", () => activar(-1));
  a.addEventListener("click", () => {
    if (movido) return;
    if (!conRaton) irA(Math.floor(k / 2));
    parpadear();
  });
  $("anillo").append(a);
  return { a, gris, mini, g, col: Math.floor(k / 2), fila: k === proyectos.length - 1 && k % 2 === 0 ? 0.5 : k % 2 };
});

/* Las fotos no abren nada: solo hacen parpadear el botón Ingresar */
function parpadear() {
  const b = $("ingresar");
  b.classList.remove("parpadea");
  void b.offsetWidth;
  b.classList.add("parpadea");
  if (quieto) setTimeout(() => b.classList.remove("parpadea"), 900);
}
$("ingresar").addEventListener("animationend", (e) => e.currentTarget.classList.remove("parpadea"));

/* La tarjeta activa se levanta y toma color */
let activa = -1;
function activar(k) {
  if (k === activa) return;
  piezas[activa]?.a.classList.remove("activa");
  activa = k;
  piezas[k]?.a.classList.add("activa");
}

/* Videos del muro: andan los 4 más cercanos al centro; los demás esperan
   detenidos en su cuadro y se turnan con el giro, para que el muro vaya fluido. El video se crea la
   primera vez que su tarjeta aparece y se detiene cuando sale. */
function mover(p, si) {
  if (p.anda === si) return;
  p.anda = si;
  if (si && !p.video) {
    const v = p.video = crear("video", { muted: true, loop: true, playsInline: true, preload: "auto", src: p.mini });
    if (p.g.entera) v.className = "entera";
    v.addEventListener("playing", () => v.classList.add("lista"), { once: true });
    p.gris.append(v);
  }
  if (si) p.video.play().catch(() => { p.anda = false; });
  else p.video?.pause();
}

/* ---------- Medidas ---------- */
let radio = 0;
const vertical = matchMedia("(max-width: 800px), (orientation: portrait)");
function medir() {
  if (vertical.matches) document.body.style.setProperty("--techo", `${document.querySelector(".perfil").offsetHeight + 6}px`);
  const alto = $("muro").clientHeight;
  const w = vertical.matches ? Math.min(alto * 0.5, innerWidth * 0.52) : Math.min(alto * 0.385, innerWidth * 0.235);
  const h = w * 0.8;
  radio = (w * 1.09) / 2 / Math.tan(Math.PI / columnas);
  $("anillo").style.setProperty("--w", `${w}px`);
  $("anillo").style.setProperty("--h", `${h}px`);
  for (const p of piezas) p.y = (p.fila - 0.5) * h * 1.12;
  dibujar();
}

/* ---------- Giro ----------
   Todo se calcula con el tiempo real entre cuadros, así que se mueve igual a
   60, 120 o 144 Hz y usa todos los cuadros que dé la pantalla. */
let meta = 0;                  // a dónde quiere llegar el muro
let angulo = quieto ? 0 : 150; // dónde está ahora
let impulso = 0;               // inercia, en grados por segundo
let paseo = 0;                 // giro lento automático
let arrastre = null;
let movido = false;
let raton = { x: 0, y: 0 };
let vista = { x: 0, y: 0 };
let reloj = 0;
let turno = 0;                 // cuándo se vuelven a repartir los videos
const normal = (g) => ((g % 360) + 540) % 360 - 180;
const colActual = () => Math.round((((-angulo % 360) + 360) % 360) / paso) % columnas;
const acercar = (de, a, dt, tau) => a + (de - a) * Math.exp(-dt / tau);
function irA(col) { meta = angulo + normal(-col * paso - angulo); impulso = 0; }

let grupoActual = null;
let colAnterior = -1;
function dibujar() {
  const camara = `rotateZ(-2.5deg) rotateX(${(-5 - vista.y * 2.5).toFixed(3)}deg) rotateY(${(vista.x * 2.5).toFixed(3)}deg) translateZ(${-radio}px)`;
  /* Solo se dibujan las tarjetas de delante. Cada una lleva su propia
     perspectiva y un z-index según lo cerca que está. */
  if (abierta && reloj > turno) { // el que ya anda tiene ventaja: así no se prenden y apagan a cada rato
    turno = reloj + 0.4;
    const lejos = (p) => Math.abs(normal(p.col * paso + angulo)) - (p.anda ? 6 : 0) - (p.a.classList.contains("activa") ? 90 : 0);
    const cerca = piezas.filter((p) => p.mini && Math.abs(normal(p.col * paso + angulo)) < (vertical.matches ? 34 : 52)).sort((a, b) => lejos(a) - lejos(b)).slice(0, 4);
    for (const p of piezas) if (p.mini) mover(p, cerca.includes(p));
  }
  for (const p of piezas) {
    const giro = normal(p.col * paso + angulo);
    const ver = Math.abs(giro) < 66;
    if (ver !== p.ver) { p.ver = ver; p.a.style.visibility = ver ? "" : "hidden"; }
    if (!ver) continue;
    /* Cada cierto rato una tarjeta voltea, muestra el diseño a color y regresa */
    let vuelta = 0;
    if (p.gira !== undefined) {
      const t = reloj - p.gira;
      const suave = (x) => (1 - Math.cos(Math.PI * Math.min(1, x))) / 2;
      if (t >= 6) p.gira = undefined;
      else vuelta = t < 2 ? 180 * suave(t / 2) : t < 4 ? 180 : 180 + 180 * suave((t - 4) / 2);
    }
    const detras = Math.cos((giro * 0.6 + vuelta) / 57.3) < 0;
    if (detras !== p.detras) { p.detras = detras; p.a.classList.toggle("detras", detras); }
    const ola = quieto ? 0 : Math.sin(reloj * 0.9 + p.col * 0.75 + p.fila * 0.6) * radio * 0.0045;
    p.a.style.transform = `${camara} rotateY(${giro.toFixed(3)}deg) translateZ(${radio}px) translateY(${(p.y + ola).toFixed(2)}px)${vuelta ? ` rotateY(${vuelta.toFixed(2)}deg)` : ""}`;
    const z = 100 - Math.round(Math.abs(giro) / 4);
    if (z !== p.z) { p.z = z; p.a.style.zIndex = z; }
  }
  const col = colActual();
  if (col !== colAnterior || !grupoActual) {
    colAnterior = col;
    const g = piezas[Math.min(col * 2, piezas.length - 1)].g;
    if (g !== grupoActual) {
      grupoActual = g;
      const i = Math.min(GRUPOS.indexOf(g), botones.length - 1);
      botones.forEach((b, k) => b.setAttribute("aria-current", k === i));
      $("luz").style.transform = `translateX(${botones[i].offsetLeft + botones[i].offsetWidth / 2}px)`;
    }
  }
  /* En celular no hay cursor: se enciende la tarjeta del centro */
  if (!conRaton && !arrastre && Math.abs(meta - angulo) < paso) activar(Math.min(col * 2, piezas.length - 1));
}

const botones = GRUPOS.filter((g) => g.id !== "reproductores").map((g) => {
  const b = crear("button", { textContent: g.nombre });
  b.addEventListener("click", () => irA(Math.ceil(piezas.findIndex((p) => p.g === g) / 2)));
  $("regla").append(b);
  return b;
});

let previo = 0;
let proxima = 2.5;
let tocado = 0;
let abierta = false;
alCargar.push(() => { abierta = true; });
function cuadro(t) {
  const dt = Math.min(0.12, (t - previo) / 1000);
  previo = t;
  if (!abierta) { requestAnimationFrame(cuadro); return; }
  reloj += dt;
  if (!quieto && !arrastre && reloj > proxima) {
    proxima = reloj + 2.2;
    const vistas = piezas.filter((p, k) => p.ver && k !== activa && p.gira === undefined && Math.abs(normal(p.col * paso + angulo)) < 40);
    if (vistas.length) vistas[Math.floor(Math.random() * vistas.length)].gira = reloj;
  }
  if (!arrastre) {
    meta += impulso * dt;
    impulso *= Math.exp(-dt / 0.55);
    paseo = acercar(paseo, quieto ? 0 : conRaton ? (activa < 0 ? -5 : -1.2) : (reloj - tocado > 3 ? -4 : 0), dt, 0.5); // con el mouse encima va más lento
    if (Math.abs(paseo) < 0.02) paseo = 0;
    meta += paseo * dt;
  }
  angulo = quieto ? meta : acercar(angulo, meta, dt, arrastre ? 0.06 : 0.28);
  vista.x = acercar(vista.x, raton.x, dt, 0.25);
  vista.y = acercar(vista.y, raton.y, dt, 0.25);
  dibujar();
  requestAnimationFrame(cuadro);
}

$("muro").addEventListener("pointerdown", (e) => {
  if (e.button) return;
  arrastre = { x: e.clientX, desde: e.clientX, t: performance.now() };
  movido = false;
  tocado = reloj;
  impulso = 0;
  meta = angulo;
});
addEventListener("pointermove", (e) => {
  if (conRaton && !quieto) raton = { x: (e.clientX / innerWidth) * 2 - 1, y: (e.clientY / innerHeight) * 2 - 1 };
  if (!arrastre) return;
  const ahora = performance.now();
  const giro = ((e.clientX - arrastre.x) / radio) * 57.3 * (vertical.matches ? 1.2 : 1);
  const dt = Math.max(0.004, (ahora - arrastre.t) / 1000);
  arrastre.x = e.clientX;
  arrastre.t = ahora;
  if (Math.abs(e.clientX - arrastre.desde) > 8 && !movido) { movido = true; activar(-1); document.documentElement.classList.add("jalando"); }
  if (!movido) return;
  meta += giro;
  impulso = impulso * 0.7 + Math.max(-160, Math.min(160, giro / dt)) * 0.3;
}, { passive: true });
function soltar() {
  if (!arrastre) return;
  if (performance.now() - arrastre.t > 90) impulso = 0; // se detuvo antes de soltar
  arrastre = null;
  tocado = reloj;
  document.documentElement.classList.remove("jalando");
  if (!conRaton && movido) { // en celular siempre queda una tarjeta al centro
    meta = Math.round((meta + impulso * 0.3) / paso) * paso;
    impulso = 0;
  }
}
addEventListener("pointerup", soltar);
addEventListener("pointercancel", soltar);
$("muro").addEventListener("wheel", (e) => {
  impulso = Math.max(-140, Math.min(140, impulso - (e.deltaY + e.deltaX) * 0.35));
}, { passive: true });

new ResizeObserver(() => medir()).observe(document.querySelector(".perfil")); // el texto puede cambiar de alto
addEventListener("resize", () => { grupoActual = null; medir(); });
medir();
document.fonts?.ready.then(() => { grupoActual = null; medir(); });
requestAnimationFrame(cuadro);

/* Mientras miran la portada se deja lista la galería, para que Ingresar abra al instante */
alCargar.push(() => setTimeout(() => {
  if (navigator.connection?.saveData) return;
  const v = new URL(document.querySelector("script[data-paginas]").src).search;
  for (const [href, as] of [["galeria.html"], [`galeria.css${v}`, "style"], [`ambiente.css${v}`, "style"], [`ambiente.js${v}`, "script"], [`galeria.js${v}`, "script"], ["img/sala.webp", "image"], ["img/xats.svg", "image"]]) {
    const l = crear("link", { rel: "prefetch", href });
    if (as) l.as = as;
    document.head.append(l);
  }
  // las letras de la galería
  const letras = crear("link", { rel: "stylesheet", href: "https://fonts.googleapis.com/css2?family=Onest:wght@400;500;600&family=Unbounded:wght@700;800&display=swap" });
  letras.onload = () => ["700 16px Unbounded", "800 16px Unbounded"].forEach((f) => document.fonts.load(f).catch(() => {}));
  document.head.append(letras);
  // y el comienzo del primer video (solo en PC, para no gastar datos del celular)
  const primero = DATOS.xatspace[0]?.archivo;
  if (conRaton && primero && esVideo(primero)) window.primerVideo = crear("video", { muted: true, preload: "auto", src: primero });
}, 700));
