/* Buzón: el cliente deja un mensaje y vuelve otro día a leer la respuesta.
   El candadito abre el buzón de Rayko con su clave. Si el buzón no responde,
   queda la nota para agregarlo por xat. */
(() => {
  const URL_BUZON = DATOS.mensajes;
  const NOTA = `/f${DATOS.contacto.xatId}`;
  const el = (tag, props = {}, ...hijos) => { const n = Object.assign(document.createElement(tag), props); n.append(...hijos); return n; };
  const leer = (k, si) => { try { return JSON.parse(localStorage.getItem(k)) ?? si; } catch { return si; } };
  const guardar = (k, v) => { try { v === null ? localStorage.removeItem(k) : localStorage.setItem(k, JSON.stringify(v)); return true; } catch { return false; } };
  /* xat.me muestra la página en un marco que no deja enviar formularios.
     Por eso el botón y la tecla Enter llaman directo a la función. */
  function alEnviar(f, hacer) {
    const b = f.querySelector("button:not([type])") || f.querySelector("button");
    b.type = "button";
    const va = () => { if (!b.disabled && f.reportValidity()) hacer(); };
    b.addEventListener("click", va);
    f.addEventListener("keydown", (e) => { if (e.key === "Enter" && e.target.matches("input")) { e.preventDefault(); va(); } });
    f.addEventListener("submit", (e) => e.preventDefault());
  }
  const fecha = (s) => new Date(s * 1000).toLocaleString("es", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  async function llamar(accion, datos = {}) {
    let r;
    try {
      if (!URL_BUZON) throw 0;
      const c = new AbortController();
      const t = setTimeout(() => c.abort(), 20000);
      r = await (await fetch(URL_BUZON, { method: "POST", body: JSON.stringify({ accion, ...datos }), signal: c.signal })).json();
      clearTimeout(t);
    } catch { r = { ok: false, caido: true }; }
    if (r.ok) return r;
    throw Object.assign(new Error(r.error || "El buzón no responde."), { caido: Boolean(r.caido) });
  }

  function ventana(id, titulo) {
    const cuerpo = el("div", { className: "bz-cuerpo" });
    const h = el("h2", { id: `${id}T`, textContent: titulo });
    const x = el("button", { type: "button", className: "bz-x", textContent: "×", ariaLabel: "Cerrar" });
    const d = el("dialog", { id, className: "bz" }, h, cuerpo, x);
    d.setAttribute("aria-labelledby", h.id);
    x.onclick = () => d.close();
    d.addEventListener("pointerdown", (e) => { if (e.target === d) d.close(); });
    document.body.append(d);
    return { d, h, cuerpo };
  }
  const burbujas = (textos, yo) => el("div", { className: "bz-hilo" }, ...textos.map((t) =>
    el("div", { className: `bz-globo${Boolean(t.mio) === yo ? " mio" : ""}` }, el("p", { textContent: t.texto }),
      el("small", { textContent: `${t.mio ? "Rayko" : yo ? "Cliente" : "Tú"}, ${fecha(t.fecha)}` }))));
  const nota = () => {
    const b = el("button", { type: "button", className: "bz-copia", textContent: `Copiar ${NOTA}` });
    b.onclick = async () => { b.textContent = await copiarTexto(NOTA) ? "Copiado" : NOTA; };
    return el("div", { className: "bz-nota" }, el("p", {}, "Agrégame mandando por chat ", el("b", { textContent: NOTA }), ". Espero poder escribirnos y hacer tu diseño a tu gusto."), b);
  };

  /* ---------- Cliente ---------- */
  const cli = ventana("bzCliente", "Deja tu mensaje");
  const misCodigos = () => leer("rayko-codigos", []);
  let respuestas = [];

  function formulario() {
    const q = el("input", { id: "bzQuien", autocomplete: "nickname", maxLength: 60, required: true, placeholder: "Ejemplo: Rayy o 106080" });
    const eres = el("p", { className: "bz-eres" }); eres.setAttribute("role", "status");
    const t = el("textarea", { id: "bzTexto", rows: 4, maxLength: 1000, required: true, placeholder: "Cuéntame qué diseño quieres" });
    const trampa = el("input", { name: "web", tabIndex: -1, autocomplete: "off", className: "bz-trampa", ariaHidden: "true" });
    const b = el("button", { className: "bz-boton", textContent: "Enviar mensaje" });
    const aviso = el("p", { className: "bz-aviso" }); aviso.setAttribute("role", "status");
    let turno = 0;
    q.oninput = () => { turno++; eres.textContent = ""; };
    q.onchange = async () => {
      const mio = ++turno;
      if (!q.value.trim()) return;
      eres.textContent = "Buscando en xat...";
      let dice = "";
      try {
        const r = await llamar("quien", { quien: q.value });
        dice = r.encontrado ? `Hola, ${r.nombre} (${r.id})` : "No pude confirmar tu nombre en xat, pero puedes escribirme igual.";
      } catch (e) { dice = e.caido ? "" : e.message; }
      if (mio === turno) eres.textContent = dice;
    };
    const f = el("form", {}, el("label", { htmlFor: "bzQuien", textContent: "Tu nombre o ID de xat" }), q, eres,
      el("label", { htmlFor: "bzTexto", textContent: "Tu mensaje" }), t, trampa, b, aviso);
    alEnviar(f, async () => {
      b.disabled = true; aviso.textContent = "Enviando...";
      try {
        const r = await llamar("enviar", { quien: q.value, texto: t.value, web: trampa.value });
        const guardado = guardar("rayko-codigos", [r.codigo, ...misCodigos()].slice(0, 20));
        enviado(r, guardado);
      } catch (err) {
        aviso.textContent = err.caido ? "Tu mensaje no se envió: el buzón no está disponible ahora. Escríbeme por xat." : err.message;
        if (err.caido && !f.querySelector(".bz-nota")) f.append(nota());
      }
      b.disabled = false;
    });
    return f;
  }
  function enviado(r, guardado) {
    cli.h.textContent = "Mensaje enviado";
    cli.cuerpo.replaceChildren(
      el("p", { textContent: `Gracias, ${r.nombre}. Te responderé aquí mismo: vuelve otro día y abre "Mis mensajes".` }),
      el("p", {}, guardado ? "Para leerlo desde otro equipo, guarda este código: " : "Guarda este código para leer la respuesta: ", el("b", { className: "bz-codigo", textContent: r.codigo })),
      nota());
  }
  function conCodigo() {
    const i = el("input", { id: "bzCodigo", maxLength: 20, autocomplete: "off", required: true });
    const aviso = el("p", { className: "bz-aviso" }); aviso.setAttribute("role", "status");
    const f = el("form", { className: "bz-corto" }, el("label", { htmlFor: "bzCodigo", textContent: "¿Tienes un código de otro equipo?" }), el("div", { className: "bz-fila" }, i, el("button", { className: "bz-copia", textContent: "Ver" })), aviso);
    alEnviar(f, async () => {
      try {
        const r = await llamar("ver", { codigos: [i.value] });
        if (!r.hilos.length) { aviso.textContent = "No encuentro ese código."; return; }
        guardar("rayko-codigos", [...new Set([r.hilos[0].codigo, ...misCodigos()])].slice(0, 20));
        await mios(r.hilos);
      } catch (err) { aviso.textContent = err.message; }
    });
    return f;
  }
  async function mios(extra) {
    cli.cuerpo.replaceChildren(pestanas(1), el("p", { textContent: "Abriendo..." }));
    let hilos = extra || [], fallo = "";
    if (misCodigos().length) { try { hilos = (await llamar("ver", { codigos: misCodigos() })).hilos; } catch (e) { fallo = e.message; } }
    respuestas = hilos;
    if (!fallo) { guardar("rayko-leidas", cuantas(hilos)); marcar(0); }
    cli.cuerpo.replaceChildren(pestanas(1), ...(fallo ? [el("p", { textContent: fallo }), nota()] : hilos.length ? hilos.map((h) => {
      const i = el("textarea", { rows: 2, maxLength: 1000, required: true, ariaLabel: "Escribe algo más", placeholder: "Escribe algo más" });
      const aviso = el("p", { className: "bz-aviso" });
      const f = el("form", {}, i, el("button", { className: "bz-copia", textContent: "Enviar" }), aviso);
      alEnviar(f, async () => {
        const b = f.querySelector("button"); b.disabled = true;
        try { await llamar("seguir", { codigos: [h.codigo], texto: i.value }); await mios(); } catch (err) { aviso.textContent = err.message; b.disabled = false; }
      });
      return el("section", { className: "bz-caja" }, burbujas(h.textos, false), ...(h.textos.some((t) => t.mio) ? [] : [el("p", { className: "bz-suave", textContent: "Rayko todavía no responde." })]), f);
    }) : [el("p", { textContent: "Aquí verás tus mensajes y mis respuestas." })]), conCodigo());
  }
  function pestanas(cual) {
    const b = ["Escribir", "Mis mensajes"].map((t, i) => { const x = el("button", { type: "button", textContent: t }); x.setAttribute("aria-pressed", i === cual); return x; });
    b[0].onclick = () => escribir(); b[1].onclick = () => mios();
    return el("div", { className: "bz-pest" }, ...b);
  }
  function escribir(texto = "") {
    cli.h.textContent = "Deja tu mensaje";
    cli.cuerpo.replaceChildren(pestanas(0), formulario());
    if (texto) cli.cuerpo.querySelector("#bzTexto").value = texto;
  }
  window.abrirBuzon = (texto) => { cli.d.showModal(); escribir(texto); };

  const cuantas = (hs) => hs.reduce((n, h) => n + h.textos.filter((t) => t.mio).length, 0);
  function marcar(n) {
    for (const b of document.querySelectorAll("[data-mensaje]")) {
      b.classList.toggle("bz-nuevo", n > 0);
      b.title = n > 0 ? "Rayko te respondió" : "";
    }
  }
  for (const b of document.querySelectorAll("[data-mensaje]")) b.addEventListener("click", () => {
    const hay = b.classList.contains("bz-nuevo");
    cli.d.showModal();
    if (hay) { cli.h.textContent = "Rayko te respondió"; mios(); } else escribir();
  });
  if (URL_BUZON && misCodigos().length) llamar("ver", { codigos: misCodigos() }).then((r) => marcar(cuantas(r.hilos) - leer("rayko-leidas", 0))).catch(() => {});

  /* ---------- Rayko: candadito ---------- */
  const due = ventana("bzRayko", "Mis mensajes");
  let vistaR = 0; // 0 = mensajes, 1 = contenido
  let relojC = 0;
  due.d.addEventListener("close", () => clearTimeout(relojC));
  let pase = leer("rayko-pase", null);
  const salirDe = () => { pase = null; guardar("rayko-pase", null); entrar(); };

  function entrar(dice = "") {
    due.h.textContent = "Buzón de Rayko";
    const i = el("input", { id: "bzClave", type: "password", autocomplete: "current-password", required: true });
    const aviso = el("p", { className: "bz-aviso", textContent: dice }); aviso.setAttribute("role", "status");
    const b = el("button", { className: "bz-boton", textContent: "Entrar" });
    const f = el("form", {}, el("p", { className: "bz-suave", textContent: "Solo para Rayko." }), el("label", { htmlFor: "bzClave", textContent: "Tu clave" }), i, b, aviso);
    alEnviar(f, async () => {
      b.disabled = true;
      try { pase = (await llamar("entrar", { clave: i.value })).pase; guardar("rayko-pase", pase); await abrirR(); }
      catch (err) { aviso.textContent = err.message; b.disabled = false; }
    });
    due.cuerpo.replaceChildren(f);
    i.focus();
  }
  async function hacer(accion, datos) {
    try { pintar((await llamar(accion, { pase, ...datos })).hilos); return true; }
    catch (e) { if (!e.caido && /clave/.test(e.message)) { salirDe(); return true; } return e.message; }
  }
  async function lista() {
    vistaR = 0;
    due.cuerpo.replaceChildren(pestanasR(), el("p", { textContent: "Abriendo..." }));
    const r = await hacer("lista");
    if (r !== true) due.cuerpo.replaceChildren(pestanasR(), el("p", { textContent: r }));
  }
  function pintar(hilos) {
    if (vistaR) return;
    const n = hilos.filter((h) => h.nuevo).length;
    due.h.textContent = n ? `Buzón: ${n} sin leer` : "Buzón de Rayko";
    const act = el("button", { type: "button", className: "bz-copia", textContent: "Actualizar", onclick: lista });
    const sal = el("button", { type: "button", className: "bz-copia", textContent: "Cerrar sesión", onclick: () => { llamar("salir", { pase }).catch(() => {}); salirDe(); } });
    due.cuerpo.replaceChildren(pestanasR(), el("div", { className: "bz-fila" }, act, sal), ...(hilos.length ? hilos.map((h) => {
      const t = el("textarea", { rows: 2, maxLength: 1000, required: true, placeholder: "Tu respuesta", ariaLabel: `Responder a ${h.nombre || h.xat}` });
      const aviso = el("p", { className: "bz-aviso" });
      const f = el("form", {}, t, el("button", { className: "bz-boton", textContent: "Responder" }), aviso);
      alEnviar(f, async () => { const b = f.querySelector("button"); b.disabled = true; const r = await hacer("responder", { id: h.id, texto: t.value }); if (r !== true) { aviso.textContent = r; b.disabled = false; } });
      const borrar = el("button", { type: "button", className: "bz-copia", textContent: "Borrar" });
      borrar.onclick = async () => { if (borrar.dataset.si) { const r = await hacer("borrar", { id: h.id }); if (r !== true) aviso.textContent = r; } else { borrar.dataset.si = 1; borrar.textContent = "¿Borrar? Toca otra vez"; } };
      const ult = h.textos[h.textos.length - 1];
      const caja = el("details", { className: `bz-caja${h.nuevo ? " bz-sin" : ""}` }, el("summary", {},
        el("b", { textContent: h.nombre || "Sin nombre" }), el("span", { textContent: h.xat ? ` (${h.xat})` : "" }),
        el("small", { textContent: `${h.nuevo ? "Nuevo, " : ""}${ult ? fecha(ult.fecha) : ""}` })),
        ...(h.confirmado ? [] : [el("p", { className: "bz-suave", textContent: "Nombre escrito por el cliente, xat no lo confirmó." })]),
        burbujas(h.textos, true), f, borrar);
      caja.addEventListener("toggle", () => { if (caja.open && h.nuevo) { h.nuevo = 0; caja.classList.remove("bz-sin"); llamar("leido", { pase, id: h.id }).catch(() => {}); } });
      return caja;
    }) : [el("p", { textContent: "Todavía no tienes mensajes." })]));
  }
  const abrirR = () => (vistaR ? contenido() : lista());
  function pestanasR() {
    const b = ["Mensajes", "Agregar contenido"].map((t, i) => { const x = el("button", { type: "button", textContent: t }); x.setAttribute("aria-pressed", i === vistaR); return x; });
    b[0].onclick = lista; b[1].onclick = contenido;
    return el("div", { className: "bz-pest" }, ...b);
  }

  /* ---------- Rayko: agregar contenido ---------- */
  const SECC = [
    { id: "xatspace", nombre: "Xatspace", ir: "xatspace", precio: 3500, pide: "Enlace directo del diseño", ej: "https://tunombre.github.io/diseno/", ayuda: "Lo abro, recorro sus secciones y lo convierto en video. No sirve el enlace de xat.me.", sube: "video/mp4,video/webm", subeTxt: "O sube tu propio video", clic: true },
    { id: "pcbackGif", nombre: "Pcback GIF", ir: "pcback-gif", precio: 1000, pide: "Enlace de la imagen animada", ej: "https://xatimg.com/image/....gif", ayuda: "Solo el enlace. Se guarda una copia con movimiento.", sube: "image/gif,image/webp,video/mp4,video/webm", subeTxt: "O sube el archivo" },
    { id: "pcbackStatic", nombre: "Pcback", ir: "pcback", precio: 600, pide: "Enlace de la imagen", ej: "https://xatimg.com/image/....jpg", ayuda: "Solo el enlace. Se guarda una copia.", sube: "image/*", subeTxt: "O sube la imagen" },
    { id: "banner", nombre: "Banner", ir: "banners", precio: 600, pide: "Enlace del banner", ej: "https://xatimg.com/image/....gif", ayuda: "Puede ser fijo o con movimiento.", sube: "image/*", subeTxt: "O sube el banner" },
    { id: "fondos", nombre: "Fondo", ir: "fondos", precio: 1200, pide: "Enlace del fondo", ej: "https://xatimg.com/image/....jpg", pide2: "Enlace del box", ayuda: "Van los dos enlaces: el fondo y el box." },
    { id: "reproductores", nombre: "Reproductor", ir: "reproductores", precio: 2500, pide: "Enlace de xatradio.com", ej: "https://xatradio.com/player/....html", ayuda: "Tiene que terminar en .html. Saldrá funcionando con su play." },
  ];
  const secc = (id) => SECC.find((s) => s.id === id);
  const ESTADOS = { pendiente: "En espera", trabajando: "Preparando...", listo: "Publicado", error: "No salió" };

  async function pedirC(accion, datos) {
    try { return await llamar(accion, { pase, ...datos }); }
    catch (e) { if (!e.caido && /tu clave/.test(e.message)) salirDe(); throw e; }
  }
  async function subir(archivo) {
    const f = new FormData();
    f.append("pase", pase);
    f.append("archivo", archivo);
    let r;
    try { r = await (await fetch(URL_BUZON.replace("rayko-mensajes.php", "rayko-subir.php"), { method: "POST", body: f })).json(); }
    catch { throw new Error("El archivo no se pudo subir. Revisa tu internet y prueba otra vez."); }
    if (!r.ok) throw new Error(r.error);
    return r.subida;
  }
  const campo = (id, texto, props) => { const i = el("input", { id, autocomplete: "off", ...props }); return { i, n: [el("label", { htmlFor: id, textContent: texto }), i] }; };

  function contenido() {
    vistaR = 1;
    clearTimeout(relojC);
    due.h.textContent = "Agregar contenido";
    const formu = el("div"), tuyos = el("div", { className: "bz-tuyos" }, el("p", { className: "bz-suave", textContent: "Abriendo..." }));
    due.cuerpo.replaceChildren(pestanasR(), formu, tuyos);

    const pintarLista = (r) => {
      if (!tuyos.isConnected) return;
      clearTimeout(relojC);
      const abiertos = tuyos.querySelector("form, [data-si]");
      if (!abiertos) tuyos.replaceChildren(el("h3", { textContent: r.contenido.length ? `Lo que agregaste (${r.contenido.length})` : "Lo que agregues saldrá aquí" }), ...r.contenido.map((c) => fila(c, pintarLista)));
      if (due.d.open && r.contenido.some((c) => /pendiente|trabajando/.test(c.estado))) relojC = setTimeout(refrescar, 4000);
    };
    const refrescar = () => { if (tuyos.isConnected && due.d.open) pedirC("catalogo").then(pintarLista).catch((e) => { if (!tuyos.querySelector("h3")) tuyos.replaceChildren(el("p", { textContent: e.message })); else relojC = setTimeout(refrescar, 8000); }); };

    const elegir = (s) => {
      const chips = el("div", { className: "bz-chips", role: "group", ariaLabel: "Sección" }, ...SECC.map((x) => {
        const b = el("button", { type: "button", textContent: x.nombre, onclick: () => { elegir(x); formu.querySelector(`.bz-chips button:nth-child(${SECC.indexOf(x) + 1})`).focus(); } });
        b.setAttribute("aria-pressed", x === s);
        return b;
      }));
      const nombre = campo("bzNombre", "Nombre", { maxLength: 40, required: true, placeholder: "Ejemplo: Shula" });
      const precio = campo("bzPrecio", "Precio en xats", { inputMode: "numeric", maxLength: 6, pattern: "[0-9]+", required: true, value: s.precio, title: "Solo números" });
      const enlace = campo("bzEnlace", s.pide, { inputMode: "url", maxLength: 600, required: true, placeholder: s.ej });
      const box = s.pide2 && campo("bzEnlace2", s.pide2, { inputMode: "url", maxLength: 600, required: true, placeholder: s.ej });
      const archivo = s.sube && campo("bzArchivo", s.subeTxt, { type: "file", accept: s.sube });
      const clic = s.clic && el("input", { type: "checkbox", id: "bzClic" });
      if (archivo) archivo.i.onchange = () => { enlace.i.required = !archivo.i.files.length; };
      const b = el("button", { className: "bz-boton", textContent: "Agregar a mi página" });
      const aviso = el("p", { className: "bz-aviso" }); aviso.setAttribute("role", "status");
      const f = el("form", {}, chips, el("p", { className: "bz-suave", textContent: s.ayuda }),
        el("div", { className: "bz-dos" }, el("div", {}, ...nombre.n), el("div", {}, ...precio.n)),
        ...enlace.n, ...(box ? box.n : []),
        ...(clic ? [el("label", { className: "bz-check", htmlFor: "bzClic" }, clic, "Tiene un botón de entrar al centro: dale clic antes de grabar")] : []),
        ...(archivo ? archivo.n : []), b, aviso);
      alEnviar(f, async () => {
        b.disabled = true;
        const a = archivo?.i.files[0];
        try {
          if (a && a.size > 80 * 1024 * 1024) throw new Error("El archivo pesa más de 80 MB.");
          aviso.textContent = a ? "Subiendo tu archivo..." : "Agregando...";
          if (a) await pedirC("catalogo"); // confirma la clave antes de subir
          const subida = a ? await subir(a) : "";
          const r = await pedirC("agregar", { seccion: s.id, nombre: nombre.i.value, precio: precio.i.value, enlace: enlace.i.value, enlace2: box?.i.value || "", clic: clic?.checked || false, subida });
          elegir(s);
          formu.querySelector(".bz-aviso").textContent = "Listo. Se está preparando; puedes cerrar esta ventana.";
          pintarLista(r);
        } catch (e) { aviso.textContent = e.message; b.disabled = false; }
      });
      formu.replaceChildren(f);
    };
    elegir(SECC[0]);
    refrescar();
  }

  function fila(c, pintarLista) {
    const s = secc(c.seccion) || SECC[0];
    const aviso = el("p", { className: "bz-aviso", textContent: c.error || "" });
    const boton = (textContent, onclick) => el("button", { type: "button", className: "bz-copia", textContent, onclick });
    const hazlo = async (b, accion, datos = {}) => {
      b.disabled = true;
      try { const r = await pedirC(accion, { id: c.id, ...datos }); caja.replaceChildren(); pintarLista(r); }
      catch (e) { aviso.textContent = e.message; b.disabled = false; }
    };
    const editar = boton("Editar", () => {
      const n = campo(`bzN${c.id}`, "Nombre", { maxLength: 40, required: true, value: c.nombre });
      const p = campo(`bzP${c.id}`, "Precio en xats", { inputMode: "numeric", maxLength: 6, pattern: "[0-9]+", required: true, value: c.precio, title: "Solo números" });
      const g = el("button", { className: "bz-boton", textContent: "Guardar" });
      const f = el("form", {}, ...n.n, ...p.n, g);
      alEnviar(f, () => hazlo(g, "cambiar", { nombre: n.i.value, precio: p.i.value }));
      botones.replaceWith(f);
      n.i.focus();
    });
    const borrar = boton("Borrar", () => { if (borrar.dataset.si) hazlo(borrar, "quitar"); else { borrar.dataset.si = 1; borrar.textContent = "¿Borrar? Toca otra vez"; setTimeout(() => { delete borrar.dataset.si; borrar.textContent = "Borrar"; }, 5000); } });
    const quieta = c.estado === "listo" || c.estado === "error";
    const repetir = boton(c.seccion === "xatspace" && c.enlace ? "Grabar otra vez" : "Probar otra vez", () => hazlo(repetir, "repetir"));
    const tapar = boton(c.oculto ? "Mostrar" : "Ocultar", () => hazlo(tapar, c.oculto ? "mostrar" : "ocultar"));
    const ver = boton("Ver", () => { location.href = `galeria.html?n=${Date.now()}#${s.ir}/1`; });
    const botones = el("div", { className: "bz-fila" }, ...(c.publicado && !c.oculto ? [ver] : []), editar, tapar, ...(quieta && (c.estado === "error" || c.enlace) ? [repetir] : []), borrar);
    const caja = el("section", { className: "bz-caja bz-item" },
      el("div", { className: "bz-item-cab" }, c.foto ? el("img", { src: c.foto, alt: "", loading: "lazy" }) : el("span", { className: "bz-hueco" }),
        el("div", {}, el("b", { textContent: c.nombre }), el("span", { textContent: `${s.nombre}, ${c.precio} xats` }), el("small", { className: `bz-est ${c.oculto && c.estado === "listo" ? "pendiente" : c.estado}`, textContent: c.estado === "trabajando" && c.seccion === "xatspace" && c.enlace ? "Grabando, tarda unos 5 minutos..." : c.oculto && c.estado !== "error" ? "Oculto, solo tú lo ves aquí" : ESTADOS[c.estado] || "" }))),
      aviso, botones);
    return caja;
  }
  for (const b of document.querySelectorAll("[data-candado]")) b.addEventListener("click", () => { due.d.showModal(); pase ? abrirR() : entrar(); });

  // Desde el panel xp.recstreamlive.com, "Editar" abre directo Agregar contenido
  if (location.hash === "#agregar") { vistaR = 1; due.d.showModal(); pase ? abrirR() : entrar(); }

  /* ---------- Globito que señala el botón de mensaje ---------- */
  const boton = document.querySelector("[data-mensaje]");
  let visto = false;
  try { visto = Boolean(sessionStorage.getItem("rayko-globito")); } catch {}
  if (!boton || visto) return;
  const ir = el("button", { type: "button", className: "globito-texto" }, el("b", { textContent: "¿Ya estás listo para tu diseño?" }),
    el("span", {}, "Escríbeme", el("i", { ariaHidden: "true" }, el("i"), el("i"), el("i"))));
  const x = el("button", { type: "button", className: "globito-x", textContent: "×", ariaLabel: "Cerrar aviso" });
  const g = el("div", { className: "globito" }, el("div", { className: "globito-caja" }, ir, x));
  const ubicar = () => {
    const r = boton.getBoundingClientRect();
    const lado = innerWidth > 800 && innerWidth > innerHeight;
    g.classList.toggle("abajo", !lado);
    const izq = lado ? r.right + 16 : Math.max(10, Math.min(innerWidth - g.offsetWidth - 10, r.left + r.width / 2 - g.offsetWidth / 2));
    g.style.left = `${izq}px`;
    g.style.top = `${lado ? r.top + r.height / 2 - g.offsetHeight / 2 : r.bottom + 14}px`;
    g.style.setProperty("--punta", `${r.left + r.width / 2 - izq}px`);
  };
  const quitar = (recordar) => {
    if (recordar) try { sessionStorage.setItem("rayko-globito", "1"); } catch {}
    removeEventListener("resize", ubicar);
    g.classList.remove("ver");
    setTimeout(() => g.remove(), 500);
  };
  x.onclick = () => quitar(true);
  ir.onclick = () => boton.click();
  boton.addEventListener("click", () => quitar(true));
  const salir = () => {
    if (document.getElementById("carga")) return setTimeout(salir, 300);
    setTimeout(() => {
      if (document.querySelector("dialog[open]")) return;
      document.body.append(g);
      ubicar();
      addEventListener("resize", ubicar);
      requestAnimationFrame(() => requestAnimationFrame(() => g.classList.add("ver")));
      // En celular y en la galería se va solo para no tapar; en la portada de PC se queda
      if (g.classList.contains("abajo") || !document.getElementById("muro")) setTimeout(() => quitar(false), 9000);
    }, 1800);
  };
  salir();
})();
