/* Fondo en movimiento de cada sección:
   Xatspace y Página web = código HTML, diseños = tus propios diseños, radio y
   reproductores = ondas de sonido. Todo se mueve con transform u opacidad. */
const ambiente = (() => {
  const caja = document.getElementById("ambiente");
  const nodo = (clase, ...hijos) => { const n = document.createElement("div"); n.className = clase; n.append(...hijos); return n; };
  const portada = (a) => /\.(webm|mp4|gif)$/i.test(a) ? `poster/${a.split("/").pop().replace(/\.\w+$/, ".webp")}` : a;
  let actual = "";
  let turno = 0;

  /* ----- Código HTML ----- */
  function codigo(nombres) {
    const lineas = nombres.flatMap((n) => [
      `<!-- ${n} -->`, `<section class="xatspace">`, `  <h1>${n}</h1>`, `  <img src="${n.toLowerCase().replace(/\W/g, "")}.webp">`,
      `  <video autoplay loop muted>`, `    <source src="fondo.webm">`, `  </video>`, `  <audio src="musica.mp3">`, `  <ul class="amigos">`,
      `    <li>Mis amigos</li>`, `  </ul>`, `</section>`, ``, `<style>`, `  h1 { animation: brillo 3s infinite; }`, `  img { border-radius: 24px; }`, `</style>`, ``]);
    const pintar = (l) => {
      const s = document.createElement("span");
      const partes = l.startsWith("<!--") ? [["c", l]] : [...l.matchAll(/("[^"]*")|(<\/?[\w!]+|\/?>)|([^"<>]+|<)/g)].map((m) => [m[1] ? "s" : m[2] ? "t" : "", m[0]]);
      for (const [k, t] of partes) { const i = document.createElement("i"); i.className = k; i.textContent = t; s.append(i); }
      s.append("\n");
      return s;
    };
    const n = innerWidth < 760 ? 2 : 4;
    return nodo("codigo", ...Array.from({ length: n }, (_, k) => {
      const corte = Math.floor((lineas.length / n) * k);
      const orden = [...lineas.slice(corte), ...lineas.slice(0, corte)].slice(0, 72);
      const col = nodo("codigo-col", ...orden.map(pintar), ...orden.map(pintar)); // dos veces: el giro no se nota
      col.style.setProperty("--t", `${70 + k * 14}s`);
      return col;
    }));
  }

  /* ----- Tus diseños en filas que se cruzan ----- */
  function disenos(lista, forma) {
    const fotos = lista.map((d) => d.poster || portada(d.archivo || d.fondo || d.imagen)).filter(Boolean);
    const alto = forma > 3 ? 104 : 178;
    const filas = Math.ceil((innerHeight * 1.35) / (alto + 16));
    return nodo("disenos", ...Array.from({ length: filas }, (_, k) => {
      const minimo = Math.ceil((innerWidth * 1.3) / (alto * Math.min(forma, 3.8) + 16));
      const serie = Array.from({ length: Math.max(minimo, fotos.length) }, (_, i) => fotos[(i + k * 2) % fotos.length]);
      const fila = nodo("disenos-fila", ...[...serie, ...serie].map((src) => Object.assign(document.createElement("img"), { src, alt: "", decoding: "async" })));
      fila.style.setProperty("--t", `${serie.length * (9 + (k % 3) * 2)}s`);
      fila.style.setProperty("--alto", `${alto}px`);
      fila.style.setProperty("--forma", forma);
      if (k % 2) fila.classList.add("reves");
      return fila;
    }));
  }

  /* ----- Radio: ondas y ecualizador ----- */
  function ondas(barras) {
    const c = document.createElement("canvas");
    c.className = "ondas";
    const x = c.getContext("2d");
    const mio = turno;
    let w = 0, h = 0;
    const dibujar = (ms) => {
      if (mio !== turno) return;
      const t = ms / 1000;
      if (w !== innerWidth || h !== innerHeight) { w = c.width = innerWidth; h = c.height = innerHeight; }
      x.clearRect(0, 0, w, h);
      const golpe = 0.72 + 0.28 * Math.sin(t * 2.1) * Math.sin(t * 0.9);
      if (barras) {
        const paso = w < 760 ? 18 : 26;
        const n = Math.ceil(w / paso);
        for (let i = 0; i < n; i++) {
          const f = i / n;
          const v = Math.abs(Math.sin(t * 1.7 + i * 0.55) * 0.5 + Math.sin(t * 2.6 + i * 1.3) * 0.3 + Math.sin(t * 0.8 + i * 0.21) * 0.4);
          const a = h * (0.05 + 0.4 * v * golpe);
          x.fillStyle = `rgb(${216 + 39 * f} ${30 + 70 * v} ${52 + 60 * f} / .5)`;
          x.beginPath(); x.roundRect(i * paso + 3, h / 2 - a, paso - 8, a * 2, 8); x.fill();
        }
      } else {
        for (let r = 0; r < 5; r++) { // señal que sale de la antena
          const p = ((t * 0.13 + r / 5) % 1);
          x.strokeStyle = `rgb(255 90 110 / ${(1 - p) * 0.6})`;
          x.lineWidth = 2.5;
          x.beginPath(); x.arc(w / 2, h * 0.52, p * Math.max(w, h) * 0.75, 0, 7); x.stroke();
        }
        for (let k = 0; k < 6; k++) {
          x.strokeStyle = k % 3 ? `rgb(255 ${70 + k * 14} ${90 + k * 14} / .85)` : "rgb(255 255 255 / .75)";
          x.lineWidth = k % 3 ? 2.5 : 3.5;
          x.beginPath();
          for (let i = 0; i <= w + 12; i += 12) {
            const f = i / w;
            const y = h * 0.52 + Math.sin(f * (7 + k) + t * (0.9 + k * 0.16)) * Math.sin(f * 3.1 + t * 0.4 + k) * h * (0.2 + k * 0.03) * golpe;
            i ? x.lineTo(i, y) : x.moveTo(i, y);
          }
          x.stroke();
        }
      }
      requestAnimationFrame(dibujar);
    };
    requestAnimationFrame(dibujar);
    return c;
  }

  function poner(c) {
    actual = c.id;
    turno++;
    const viejos = [...caja.children];
    const capa = nodo("ambiente-capa");
    capa.append(c.id === "xatspace" || c.id === "web" ? codigo(DATOS.xatspace.map((d) => d.nombre))
      : c.id === "reproductores" ? ondas(true)
        : c.id === "radio" || c.id === "tv" ? ondas(false) : disenos(c.lista, c.forma));
    caja.append(capa);
    requestAnimationFrame(() => requestAnimationFrame(() => capa.classList.add("ver")));
    viejos.forEach((v) => { v.classList.remove("ver"); setTimeout(() => v.remove(), 900); });
    return c;
  }
  let ultima = null, reloj, ancho = innerWidth;
  addEventListener("resize", () => {
    if (innerWidth === ancho) return; // en celular la barra del navegador cambia el alto a cada rato
    clearTimeout(reloj);
    reloj = setTimeout(() => { ancho = innerWidth; if (ultima) poner(ultima); }, 300);
  });
  return (c) => { ultima = c; if (c.id !== actual) poner(c); };
})();
