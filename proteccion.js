/* Frena la copia: clic derecho, arrastrar imágenes, F12, ver código y guardar.
   Es un freno para visitantes, no un candado: lo que se ve en un navegador
   siempre se puede copiar de alguna forma. */
/* Copia un texto. Dentro de xat.me el navegador no deja usar el portapapeles
   nuevo, así que se usa el método de siempre. */
async function copiarTexto(texto) {
  try { await navigator.clipboard.writeText(texto); return true; } catch {}
  const t = Object.assign(document.createElement("textarea"), { value: texto, readOnly: true });
  t.style.cssText = "position:fixed;left:0;top:0;opacity:0";
  ([...document.querySelectorAll("dialog[open]")].pop() || document.body).append(t);
  t.select();
  let bien = false;
  try { bien = document.execCommand("copy"); } catch {}
  t.remove();
  return bien;
}
(() => {
  const campo = (e) => e.target.closest?.("textarea, input");
  const no = (e) => { e.preventDefault(); e.stopPropagation(); };
  addEventListener("contextmenu", (e) => { if (!campo(e)) no(e); }, true);
  addEventListener("dragstart", no, true);
  // Ninguna imagen ni enlace se puede jalar, tampoco los que se crean después
  const fijar = () => { for (const x of document.querySelectorAll("img:not([draggable=false]), a:not([draggable=false]), video:not([draggable=false])")) x.draggable = false; };
  fijar();
  new MutationObserver(fijar).observe(document.body, { childList: true, subtree: true });
  addEventListener("selectstart", (e) => { if (!campo(e) && !e.target.parentElement?.closest("textarea, input")) no(e); }, true);
  addEventListener("keydown", (e) => {
    const k = e.key.toLowerCase();
    const ctrl = e.ctrlKey || e.metaKey;
    if (k === "f12" || (ctrl && (e.shiftKey || e.altKey) && "ijck".includes(k)) || (ctrl && "usp".includes(k))) no(e);
  }, true);
})();
