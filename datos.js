/* =====================================================
   AQUÍ EDITAS TU XATSPACE. No necesitas tocar otro archivo.

   Lo más fácil es agregar diseños desde el candadito de tu página:
   salen solos y no tienes que subir nada a GitHub.

   Para agregar un diseño, copia una línea y cambia los datos.
   "archivo" puede ser un enlace de xatimg, una imagen de la
   carpeta img/ o un video de la carpeta video/ (su portada va en poster/ con el mismo
   nombre y terminada en .webp).
   ===================================================== */
const DATOS = {

  // Los precios se ven dentro de la galería. Pon true para verlos también en la portada
  preciosEnPortada: false,

  // A dónde te escriben los clientes
  contacto: {
    nombre: "Rayy",
    xatId: "106080",
    enlace: "https://xat.me/Rayy",
    // Aviso de "en línea". Déjalo vacío ("") para no mostrarlo.
    estado: "https://recstreamlive.com/s/estado/rayko.js",
    // En línea, Disponible o Desconectado en todo xat. Vacío ("") para no usarlo.
    estadoXat: "https://illuxat.com/api/online/",
    // Tu sala: a donde lleva el botón del pedido
    sala: "https://xat.com/lasvegas",
    // Chats donde se puede saber si estás (los que tienen tu bot)
    lugares: ["lasvegas", "RecStreamLive"],
  },

  // Contador de visitas. Déjalo vacío ("") para no mostrarlo.
  visitas: "vad3840ad5b228c106da8/visitas",

  // Buzón de mensajes. Déjalo vacío ("") y solo saldrá la nota para agregarte.
  mensajes: "https://play.recstreamlive.com/api/rayko-mensajes.php",

  // Lo que agregas desde el candadito. Déjalo vacío ("") para no traerlo.
  contenido: "https://play.recstreamlive.com/rayko-media/contenido.js",

  radio: {
    nombre: "Radio Xat Las Vegas",
    web: "https://www.recstreamlive.com",
    logo: "img/recstreamlive.png",
    stream: "https://recstreamlive.com/8008/stream",
  },

  xatspace: [
    { nombre: "Love", precio: 3000, archivo: "video/love.webm" },
    { nombre: "Rayko", precio: 3500, archivo: "video/rayko2.webm" },
    { nombre: "Shula", precio: 3500, archivo: "video/shula.webm" },
    { nombre: "Querubin", precio: 3500, archivo: "video/querubin.webm" },
    { nombre: "Chimi", precio: 3500, archivo: "video/chimi.webm" },
    { nombre: "Faby", precio: 2500, archivo: "video/faby.webm" },
    { nombre: "Zaira", precio: 2500, archivo: "video/zayra.webm" },
    { nombre: "Misha", precio: 2000, archivo: "video/misha.webm" },
  ],

  pcbackGif: [
    { nombre: "Shelly", precio: 1000, archivo: "video/shelly.webm" },
    { nombre: "Thay", precio: 1000, archivo: "video/thaypcback.webm" },
    { nombre: "Yinn", precio: 1000, archivo: "video/yinnpc.webm" },
    { nombre: "Rayko", precio: 1000, archivo: "video/rayko1pc.webm" },
    { nombre: "Yasmina", precio: 1000, archivo: "video/yasminapc.webm" },
    { nombre: "Rayko", precio: 1000, archivo: "video/rayko2pc.webm" },
    { nombre: "Aracely", precio: 1000, archivo: "video/aracelypc.webm" },
    { nombre: "Rayko", precio: 1000, archivo: "video/rayko3pc.webm" },
    { nombre: "Chimi", precio: 1000, archivo: "video/chimipc.webm" },
    { nombre: "Geox", precio: 1000, archivo: "video/geoxpc.webm" },
    { nombre: "Pookie", precio: 1000, archivo: "video/pookiepc.webm" },
    { nombre: "DjTim", precio: 1000, archivo: "video/timpc.webm" },
    { nombre: "Cazadora", precio: 1000, archivo: "video/cazadorapc.webm" },
    { nombre: "DjLuisito", precio: 1000, archivo: "video/luisitopc.webm" },
  ],

  pcbackStatic: [
    { nombre: "Aloe", precio: 600, archivo: "img/5YLc1pQkqtI7.webp" },
    { nombre: "Rayko", precio: 600, archivo: "img/Ov0pEOAuXJGo.webp" },
    { nombre: "Misha", precio: 600, archivo: "img/EQPnyLjvWfZ2.webp" },
    { nombre: "Rayko", precio: 600, archivo: "img/zbiMzlFMvq3e.webp" },
    { nombre: "Josselyn", precio: 600, archivo: "img/U6NM1yH4fIch.webp" },
    { nombre: "Nathy", precio: 600, archivo: "img/pdGT87vxiHPb.webp" },
    { nombre: "Jenz", precio: 600, archivo: "img/QOatsnf6B0Kf.webp" },
    { nombre: "Mero", precio: 600, archivo: "img/PNUF0HB5BCcu.webp" },
    { nombre: "Natty", precio: 600, archivo: "img/myeyTawqwTVf.webp" },
  ],

  bannerGif: [
    { nombre: "Yasmina", precio: 600, archivo: "img/KbhX0wPCdKuL.webp" },
    { nombre: "Chimi", precio: 600, archivo: "img/ZSWjXmUY0vXt.webp" },
    { nombre: "Geox", precio: 600, archivo: "img/YmaPwDYqhEGw.gif" },
    { nombre: "Dj Tim", precio: 600, archivo: "img/aaMZbjGdLVXl.webp" },
    { nombre: "Cazadora", precio: 600, archivo: "img/DBUPEiH18zd6.gif" },
    { nombre: "Dj Luisito", precio: 600, archivo: "img/2jZ8w1TWDWZF.gif" },
  ],

  bannerStatic: [
    { nombre: "Rayko", precio: 400, archivo: "img/nEtoJCtq4R25.jpg" },
  ],

  fondos: [
    { nombre: "Activaera", precio: 1200, fondo: "img/iwR02x9Gj8rN.webp", box: "img/cWqRnWfeX7Sl.webp" },
    { nombre: "El Rincon de Shelly", precio: 1200, fondo: "img/dQ43GqAnVT1W.webp", box: "img/Hc1WEoR5BnSn.webp" },
    { nombre: "Tertulia Romantica", precio: 1200, fondo: "img/aZgCo4iniYSq.webp", box: "img/ZKMv7mh26OcW.jpg" },
    { nombre: "Las Vegas", precio: 1200, fondo: "img/kkvBmLirPq0y.webp", box: "img/MfqK2eAdIQOA.webp" },
    { nombre: "Flow", precio: 1200, fondo: "img/zaKCLw9uWgtZ.webp", box: "img/rORhRtnL72gI.webp" },
  ],

  reproductores: [
    { nombre: "XatFlow", precio: 2500, imagen: "poster/xatflow.webp", enlace: "https://xatradio.com/player/yxvrgvvfesb.html" },
  ],

  // Páginas web hechas por ti. "visitar" es el enlace del botón Visitar
  paginasWeb: [
    { nombre: "RecStreamLive", precio: 0, archivo: "video/recstreamlive.webm", visitar: "https://www.recstreamlive.com" },
  ],

  planes: [
    { nombre: "Básico FM", foto: "img/plan-basico.webp", kbps: 96, autodj: "2 GB", precio: 1000 },
    { nombre: "Radio FM", foto: "img/plan-fm.webp", kbps: 128, autodj: "3 GB", precio: 1500 },
    { nombre: "Radio CD", foto: "img/plan-cd.webp", kbps: 192, autodj: "4 GB", precio: 2000, destacado: true },
    { nombre: "Radio HD", foto: "img/plan-hd.webp", kbps: 320, autodj: "6 GB", precio: 2500 },
    { nombre: "TV Streaming", foto: "img/plan-tv.webp", precio: 3500, mensual: true, incluye: [
      "Transmisión: Panel Web, VirtualDJ u OBS Studio",
      "Auto DJ y YouTube",
      "Player personalizado",
    ] },
  ],
};
