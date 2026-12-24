/* Señal en vivo. Lee el MP3 por partes para que suene casi al instante;
   si el navegador no admite ese método, usa el reproductor normal. */
let radioCorte = null;
function encenderRadio(audio) {
  apagarRadio(audio);
  const url = DATOS.radio.stream;
  const normal = () => { audio.src = url; return audio.play(); };
  if (!window.MediaSource || !MediaSource.isTypeSupported("audio/mpeg")) return normal();
  const corte = radioCorte = new AbortController();
  const fuente = new MediaSource();
  audio.src = URL.createObjectURL(fuente);
  fuente.addEventListener("sourceopen", async () => {
    URL.revokeObjectURL(audio.src);
    try {
      const pista = fuente.addSourceBuffer("audio/mpeg");
      const espera = () => new Promise((si) => pista.addEventListener("updateend", si, { once: true }));
      const r = await fetch(url, { signal: corte.signal });
      if (!r.ok) throw new Error(r.status);
      const lector = r.body.getReader();
      for (;;) {
        const { value, done } = await lector.read();
        if (done) throw new Error("fin");
        pista.appendBuffer(value);
        await espera();
        if (audio.currentTime > 60) { pista.remove(0, audio.currentTime - 20); await espera(); } // libera memoria
      }
    } catch {
      if (radioCorte === corte) { radioCorte = null; normal().catch(() => audio.dispatchEvent(new Event("sinsenal"))); }
    }
  }, { once: true });
  return audio.play();
}
function apagarRadio(audio) {
  const corte = radioCorte;
  radioCorte = null;
  corte?.abort();
  audio.removeAttribute("src");
  audio.load();
}

/* Autoplay. Los navegadores no dejan sonar nada hasta que el visitante toca la
   página: si lo bloquean, la radio arranca con su primer clic o tecla.
   Si el visitante la pausa, no vuelve a sonar sola en esa visita. */
function recordarRadio(si) { try { sessionStorage.setItem("rayko-radio", si ? "si" : "no"); } catch {} }
function autoRadio(encender, suena) {
  try { if (sessionStorage.getItem("rayko-radio") === "no") return; } catch {}
  const quitar = () => { removeEventListener("pointerup", toque, true); removeEventListener("keydown", toque, true); };
  const toque = (e) => {
    quitar();
    if (e.target.closest?.("#sonar, #radioPlay") || suena()) return;
    encender().catch(() => {});
  };
  encender().catch(() => { addEventListener("pointerup", toque, true); addEventListener("keydown", toque, true); });
}
