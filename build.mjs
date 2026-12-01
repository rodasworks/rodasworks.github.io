// Genera index.html y las páginas de cada proyecto a partir de contenido/proyectos.mjs.
// Uso: node build.mjs
import { writeFileSync, mkdirSync, rmSync, existsSync } from "node:fs";
import { categorias, proyectos } from "./contenido/proyectos.mjs";

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Un texto que empieza con "pendiente" se marca visualmente para completarlo después.
const txt = (s) => {
  const v = String(s ?? "");
  if (/^pendiente/i.test(v)) {
    const resto = v.replace(/^pendiente:?\s*/i, "");
    return `<span class="pendiente">${resto ? "Por completar: " + esc(resto) : "Por completar"}</span>`;
  }
  return esc(v);
};
const plano = (s) => (/^pendiente/i.test(String(s)) ? "" : String(s));

// Texto con fuentes opcionales: "texto" o { t: "texto", f: [[nombre, url], ...] }
const rico = (x) =>
  typeof x === "string"
    ? txt(x)
    : `${esc(x.t)}${x.f?.length ? ` <span class="fuentes">(${x.f.map(([n, u]) => `<a href="${u}" target="_blank" rel="noopener">${esc(n)}</a>`).join("; ")})</span>` : ""}`;

const ytImg = (id, t = "maxresdefault") => `https://i.ytimg.com/vi/${id}/${t}.jpg`;

const nombreCategoria = (slug) => categorias.find((c) => c.slug === slug)?.nombre ?? slug;

const SITIO = "https://rodasworks.github.io/";

const head = ({ titulo, descripcion, raiz, ruta = "" }) => `<!doctype html>
<html lang="es-CL">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(titulo)}</title>
<meta name="description" content="${esc(descripcion)}">
<meta name="color-scheme" content="light">
<meta property="og:type" content="website">
<meta property="og:locale" content="es_CL">
<meta property="og:site_name" content="Rodas Works">
<meta property="og:title" content="${esc(titulo)}">
<meta property="og:description" content="${esc(descripcion)}">
<meta property="og:url" content="${SITIO}${ruta}">
<meta property="og:image" content="${SITIO}og.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="Logo de Rodas Works junto al titular del portafolio.">
<meta name="twitter:card" content="summary_large_image">
<link rel="preload" href="${raiz}assets/fonts/figtree.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="${raiz}favicon.png" type="image/png">
<link rel="stylesheet" href="${raiz}assets/css/site.css">
<script src="${raiz}assets/js/site.js" defer></script>
</head>`;

const cabeceraSitio = (raiz) => `<a class="saltar" href="#contenido">Ir al contenido</a>
<header class="sitio">
  <a class="marca" href="${raiz}" aria-label="Rodas Works, inicio">
    <span class="marca-oscura"><img class="marca-rw" src="${raiz}assets/img/rodasworks-rw.png" alt="" width="240" height="107"><img class="marca-nombre" src="${raiz}assets/img/rodasworks-wordmark.png" alt="" width="640" height="92"></span>
    <span class="marca-blanca"><img class="marca-rw" src="${raiz}assets/img/rodasworks-rw-blanco.png" alt="" width="240" height="107"><img class="marca-nombre" src="${raiz}assets/img/rodasworks-wordmark-blanco.png" alt="" width="640" height="92"></span>
  </a>
  <nav aria-label="Principal">
    <a href="${raiz}#proyectos">Proyectos</a>
    <a href="${raiz}#sobre-mi">Sobre mí</a>
    <a href="${raiz}#contacto">Contacto</a>
  </nav>
</header>`;

const pie = `<footer class="pie">
  <p>Rodas Works, Santiago de Chile. ${new Date().getFullYear()}.</p>
</footer>`;

const universo = (p) => `--fondo:${p.fondo};--tinta:${p.tinta}`;

// ---------- Inicio ----------
const conProyectos = categorias
  .map((c) => ({ ...c, lista: proyectos.filter((p) => p.categoria === c.slug) }))
  .filter((c) => c.lista.length);

// Íconos de las categorías (Lucide, licencia ISC)
const iconos = {
  audiovisual:
    '<path d="M20.2 6 3 11l-.9-2.4c-.3-1.1.3-2.2 1.3-2.5l13.5-4c1.1-.3 2.2.3 2.5 1.3Z"/><path d="m6.2 5.3 3.1 3.9"/><path d="m12.4 3.4 3.1 4"/><path d="M3 11h18v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/>',
  branding:
    '<path d="M21.174 6.812a1 1 0 0 0-3.986-3.987L3.842 16.174a2 2 0 0 0-.5.83l-1.321 4.352a.5.5 0 0 0 .623.622l4.353-1.32a2 2 0 0 0 .83-.497z"/><path d="m15 5 4 4"/>',
  editorial:
    '<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  "apoyo-escolar":
    '<path d="M21.42 10.922a1 1 0 0 0-.019-1.838L12.83 5.18a2 2 0 0 0-1.66 0L2.6 9.08a1 1 0 0 0 0 1.832l8.57 3.908a2 2 0 0 0 1.66 0z"/><path d="M22 10v6"/><path d="M6 12.5V16a6 3 0 0 0 12 0v-3.5"/>',
};
const icono = (slug) =>
  iconos[slug]
    ? `<svg class="saltos-icono" aria-hidden="true" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${iconos[slug]}</svg>`
    : "";

// Íconos de herramientas en Sobre mí (Lucide, licencia ISC): pen-tool, megaphone, sparkles
const svgHerr = (d) =>
  `<svg class="herr-icono" aria-hidden="true" viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const iconoHerr = {
  diseno: svgHerr('<path d="m18 13-.654-4.736a4 4 0 00-2.756-3.266l-9.163-2.9a2 2 0 00-2.017.493l-.82.819a2 2 0 00-.492 2.017l2.9 9.163a4 4 0 003.266 2.756L13 18"/><path d="M18.648 12.352a1.205 1.205 0 011.704 0l1.296 1.296a1.205 1.205 0 010 1.704l-6.296 6.296a1.205 1.205 0 01-1.704 0l-1.296-1.296a1.205 1.205 0 010-1.704z"/><path d="m3 3 6.586 6.586"/><circle cx="11" cy="11" r="2"/>'),
  marketing: svgHerr('<path d="M11 6a13 13 0 0 0 8.4-2.8A1 1 0 0 1 21 4v12a1 1 0 0 1-1.6.8A13 13 0 0 0 11 14H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z"/><path d="M6 14a12 12 0 0 0 2.4 7.2 2 2 0 0 0 3.2-2.4A8 8 0 0 1 10 14"/><path d="M8 6v8"/>'),
  ia: svgHerr('<path d="M11.017 2.814a1 1 0 0 1 1.966 0l1.051 5.558a2 2 0 0 0 1.594 1.594l5.558 1.051a1 1 0 0 1 0 1.966l-5.558 1.051a2 2 0 0 0-1.594 1.594l-1.051 5.558a1 1 0 0 1-1.966 0l-1.051-5.558a2 2 0 0 0-1.594-1.594l-5.558-1.051a1 1 0 0 1 0-1.966l5.558-1.051a2 2 0 0 0 1.594-1.594z"/><path d="M20 2v4"/><path d="M22 4h-4"/><circle cx="4" cy="20" r="2"/>'),
};

const saltos = `<nav class="saltos" aria-label="Categorías">
  ${conProyectos.map((c) => `<a href="#${c.slug}">${icono(c.slug)}${esc(c.nombre)} <span class="n">${c.lista.length}</span></a>`).join("\n  ")}
</nav>`;

const banda = (c, i) => {
  const tarjetas = c.lista
    .map(
      (p) => `<li>
          <a class="tarjeta ${p.portada || !["ancha", "cuadrada", "vertical"].includes(p.imagenes[0]?.formato) ? "ancha" : p.imagenes[0].formato}${p.categoria === "editorial" ? " libro" : ""}" href="proyectos/${p.slug}/" style="${universo(p)}">
            <span class="tarjeta-anio">${plano(p.anio) ? esc(p.anio) : "&nbsp;"}</span>
            <span class="tarjeta-img" aria-hidden="true">${
              p.categoria === "editorial"
                ? `<span class="libro-cuerpo"><span class="libro-pagina"><span>Ver más</span></span><span class="libro-tapa"><span class="libro-tapa-frente"><span>Imagen pendiente</span></span><span class="libro-tapa-dorso"></span></span></span>`
                : `${p.portada ? `<span class="tarjeta-img-fondo con-foto"><img src="assets/proyectos/${p.slug}/${p.portada.src}" alt="" width="${p.portada.ancho}" height="${p.portada.alto}" loading="lazy" decoding="async"></span>` : p.youtube ? `<span class="tarjeta-img-fondo con-yt"><span>Imagen pendiente</span><img class="yt-mini" src="${ytImg(p.youtube)}" data-respaldo="${ytImg(p.youtube, "hqdefault")}" alt="" width="1280" height="720" loading="lazy" decoding="async"></span>` : `<span class="tarjeta-img-fondo"><span>Imagen pendiente</span></span>`}${p.categoria === "audiovisual" ? '<span class="play"><svg viewBox="0 0 24 24" width="24" height="24"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span>' : ""}`
            }</span>
            <span class="tarjeta-nombre" style="view-transition-name:t-${p.slug}">${esc(p.nombre)}</span>
            <span class="tarjeta-resumen">${plano(p.resumen) ? esc(p.resumen) : `Cliente: ${esc(plano(p.cliente) || "por completar")}`}</span>
          </a>
        </li>`
    )
    .join("\n        ");
  return `<section class="banda${i === 0 ? " destacada" : ""}" id="${c.slug}" aria-labelledby="b-${c.slug}">
    <div class="banda-texto">
      <h2 id="b-${c.slug}">${esc(c.nombre)}</h2>
      <p class="resumen">${esc(c.descripcion)}</p>
      <p class="conteo" aria-label="${c.lista.length} proyectos">(${c.lista.length})</p>
    </div>
    <div class="serie" role="region" aria-label="Proyectos de ${esc(c.nombre)}" tabindex="0">
      <ul>
        ${tarjetas}
      </ul>
    </div>
    <div class="banda-pie">
      <div class="puntos" role="group" aria-label="Proyectos de ${esc(c.nombre)}: elegir cuál ver" hidden></div>
    </div>
  </section>`;
};

const indice = `${head({
  titulo: "Rodas Works — Patricio Rodas, diseño y marca",
  descripcion:
    "Portafolio de Patricio Rodas (Rodas Works): audiovisual, branding, diseño editorial y proyectos interactivos.",
  raiz: "./",
})}
<body class="inicio">
${cabeceraSitio("./")}
<main id="contenido">
  <div class="portada">
  <section class="intro" aria-labelledby="intro-titulo">
    <h1 id="intro-titulo">Diseño identidades y las llevo a la <span class="junto"><span class="t-palabra t-pantalla especial">pantalla</span>,</span> al <span class="t-palabra t-papel especial">papel</span> y al <span class="junto"><span class="t-palabra t-movimiento especial">movimiento</span>.</span></h1>
    <p class="quien">¡Hola! Soy Patricio Rodas, un diseñador gráfico de Santiago de Chile.</p>
  </section>
  ${saltos}
  </div>

  <section id="proyectos" class="proyectos" aria-label="Proyectos">
  ${conProyectos.map(banda).join("\n  ")}
  </section>

  <section id="sobre-mi" class="sobre" aria-labelledby="sobre-titulo">
    <div class="sobre-lateral">
      <h2 id="sobre-titulo">Sobre mí</h2>
      <figure class="foto-pendiente"><span>Foto pendiente</span></figure>
    </div>
    <div class="sobre-texto">
      <p>Diseñador gráfico de la Universidad Andrés Bello (2018). Desde 2022 llevo los medios digitales de TOP Underwear: campañas, redes sociales, mailing, pauta en Meta y Google, y producción de imagen y video con IA.</p>
      <p>Me interesa que cada punto de contacto de una marca se sienta parte de lo mismo: el logo, el post, el correo y el anuncio. Por eso trabajo entre el diseño, la comunicación y la estrategia.</p>
      <p>Uso la IA como una herramienta más del proceso, igual que Photoshop o After Effects. Me sirve para producir y probar más rápido, pero no es apretar un botón y listo: la idea, el criterio y la revisión de cada pieza siguen siendo trabajo mío. Contarme qué necesita tu marca sigue siendo trabajo tuyo.</p>
      <p>Antes, en Terrafirma, también fui Encargado de Medios Digitales: mantenía las gráficas del sitio web y comunicaba los estrenos en redes sociales.</p>
      <p><a class="boton boton-descarga" href="./assets/cv/CV-Patricio-Rodas.pdf" download><span class="boton-texto">Descargar CV (PDF)</span><svg class="boton-icono" aria-hidden="true" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" x2="12" y1="15" y2="3"/></svg></a></p>
    </div>
    <dl class="herramientas">
      <div><dt>${iconoHerr.diseno}Diseño</dt><dd>Illustrator, Photoshop, InDesign, After Effects, Blender</dd></div>
      <div><dt>${iconoHerr.marketing}Marketing</dt><dd>Meta Ads, Google Ads, Klaviyo, Shopify</dd></div>
      <div><dt>${iconoHerr.ia}IA</dt><dd>Higgsfield y Magnific, con modelos como Seedream, Nano Banana y Seedance</dd></div>
    </dl>
  </section>

  <section id="dato-curioso" class="marca-historia" aria-labelledby="logo-titulo">
    <div class="post-it">
    <h2 id="logo-titulo">Dato curioso</h2>
    <div class="marca-historia-cuerpo">
      <img src="./assets/img/rodasworks-logo.png" alt="Logo de Rodas Works: las letras RW en bloques, sobre el nombre Rodas Works." width="720" height="478" loading="lazy">
      <div class="sobre-texto">
        <p class="dato-pregunta">¿Te diste cuenta?</p>
        <p>Mi nombre completo es Patricio Hogmin Rodas Weng. El logo dice RW por Rodas Weng, mis apellidos, y de paso funciona para Rodas Works, que son mis trabajos.</p>
        <p>Pero hay más: los cortes del dibujo esconden tres de mis iniciales. Una P, una R y una W.</p>
        <p>¿Las habías visto antes de leer esto? Entonces tienes ojo para los detalles, el mismo que hace ver una oportunidad donde otros no ven nada. Y si no, no te preocupes: para eso estoy yo.</p>
      </div>
    </div>
    </div>
  </section>

  <section id="contacto" class="contacto" aria-labelledby="contacto-titulo">
    <h2 id="contacto-titulo">Contacto</h2>
    <p class="contacto-frase">¿Tienes un proyecto en mente? Escríbeme.</p>
    <ul class="contacto-links">
      <li><a href="mailto:rodas.works@gmail.com">rodas.works@gmail.com</a></li>
      <li><a href="https://www.linkedin.com/in/patecorodas/" rel="me">LinkedIn</a></li>
      <li><a href="https://www.instagram.com/rodas_works/" rel="me">Instagram (archivo)</a></li>
    </ul>
  </section>
</main>
${pie}
</body>
</html>
`;

// ---------- Páginas de proyecto ----------
const pagina = (p, i) => {
  const sig = proyectos[(i + 1) % proyectos.length];
  const raiz = "../../";
  const carpeta = `${raiz}assets/proyectos/${p.slug}/`;
  // Pares de imágenes "media": el marco toma la proporción de la más alta, para que queden parejas
  const proporcion = (img, k, lista) => {
    if (img.formato !== "media" || !img.src) return "";
    const par = k % 2 === 0 ? lista[k + 1] : lista[k - 1];
    const alta = Math.max(img.alto / img.ancho, par?.formato === "media" && par.src ? par.alto / par.ancho : 0);
    return ` style="aspect-ratio:${(1 / alta).toFixed(4)}"`;
  };
  const medias = p.imagenes.filter((i) => i.formato === "media");
  const galeria = p.imagenes
    .map((img) =>
      img.titulo
        ? `<h2 class="galeria-titulo">${esc(img.titulo)}</h2>`
        : img.video
        ? `<figure class="foto video">
        <span class="foto-marco"><video controls playsinline preload="none" poster="${carpeta}${img.poster}" width="${img.ancho}" height="${img.alto}" aria-label="${esc(img.alt ?? "")}"><source src="${carpeta}${img.video}" type="video/mp4"></video></span>
        ${img.pie ? `<figcaption>${esc(img.pie)}</figcaption>` : ""}
      </figure>`
        : img.src
        ? `<figure class="foto ${img.formato}">
        <span class="foto-marco"${proporcion(img, medias.indexOf(img), medias)}><img src="${carpeta}${img.src}" alt="${esc(img.alt ?? "")}" width="${img.ancho}" height="${img.alto}" loading="lazy" decoding="async"></span>
        ${img.pie ? `<figcaption>${esc(img.pie)}</figcaption>` : ""}
      </figure>`
        : `<figure class="placeholder ${img.formato}">
        <span>Imagen pendiente: ${esc(img.texto)}</span>
      </figure>`
    )
    .join("\n      ");
  const portada = p.portada
    ? `<figure class="caso-portada"><img src="${carpeta}${p.portada.src}" alt="${esc(p.portada.alt ?? "")}" width="${p.portada.ancho}" height="${p.portada.alto}" fetchpriority="high" decoding="async"></figure>`
    : "";
  const reproductor = p.youtube
    ? `<figure class="caso-portada caso-video">
    <a class="yt" href="https://youtu.be/${p.youtube}" target="_blank" rel="noopener" data-yt="${p.youtube}" aria-label="Reproducir el video: ${esc(p.nombre)}">
      <img class="yt-mini" src="${ytImg(p.youtube)}" data-respaldo="${ytImg(p.youtube, "hqdefault")}" alt="" width="1280" height="720" fetchpriority="high" decoding="async">
      <span class="yt-play" aria-hidden="true"><svg viewBox="0 0 24 24" width="36" height="36"><path d="M8 5.5v13l10.5-6.5z" fill="currentColor"/></svg></span>
    </a>
    <figcaption><a href="https://youtu.be/${p.youtube}" target="_blank" rel="noopener">Ver en YouTube</a></figcaption>
  </figure>`
    : "";
  const enlaces = p.enlaces?.length
    ? `<p class="caso-enlaces">${p.enlaces
        .map((e, k) => `<a class="boton${k ? " boton-secundario" : ""}" href="${raiz}${e.href}">${esc(e.texto)}</a>`)
        .join("")}</p>`
    : "";
  const cuerpo = p.secciones
    ? p.secciones
        .map(
          (sec, k) => `<section class="bloque" aria-labelledby="s${k}-titulo">
      <h2 id="s${k}-titulo">${esc(sec.titulo)}</h2>
      <div class="bloque-texto">
        ${(sec.parrafos ?? []).map((t) => `<p>${rico(t)}</p>`).join("\n        ")}
        ${sec.lista ? `<ul>\n          ${sec.lista.map((t) => `<li>${rico(t)}</li>`).join("\n          ")}\n        </ul>` : ""}
      </div>
    </section>`
        )
        .join("\n    ")
    : `<section class="bloque" aria-labelledby="e-titulo">
      <h2 id="e-titulo">El encargo</h2>
      <p>${txt(p.encargo)}</p>
    </section>
    <section class="bloque" aria-labelledby="h-titulo">
      <h2 id="h-titulo">Qué hice</h2>
      <ul>
        ${p.hice.map((h) => `<li>${txt(h)}</li>`).join("\n        ")}
      </ul>
    </section>`;
  const ficha = [
    ["Cliente", p.cliente],
    p.paraQuien && ["Para quién", p.paraQuien],
    ["Año", p.anio],
    p.publicado && ["Publicado", p.publicado],
    p.duracion && ["Duración", p.duracion],
    ["Mi rol", p.rol],
    p.comoSeHizo && ["Cómo se hizo", p.comoSeHizo],
  ]
    .filter(Boolean)
    .map(([k, v]) => `<div><dt>${k}</dt><dd>${txt(v)}</dd></div>`)
    .join("\n    ");
  const numeros = p.numeros.length
    ? `<section class="bloque numeros" aria-labelledby="n-titulo">
      <h2 id="n-titulo">En números</h2>
      <ul>
        ${p.numeros
          .map((n) => `<li><span class="cifra">${txt(n.cifra)}</span> <span class="cifra-texto">${esc(n.texto)}</span></li>`)
          .join("\n        ")}
      </ul>
    </section>`
    : "";
  return `${head({
    titulo: `${p.nombre} — Rodas Works`,
    descripcion: `${p.nombre}. ${plano(p.resumen)}`.trim(),
    raiz,
    ruta: `proyectos/${p.slug}/`,
  })}
<body class="caso" style="${universo(p)}">
${cabeceraSitio(raiz)}
<main id="contenido">
  <header class="caso-cabecera">
    <p class="caso-categoria"><a href="${raiz}#${p.categoria}">${esc(nombreCategoria(p.categoria))}</a></p>
    <h1 style="view-transition-name:t-${p.slug}">${esc(p.nombre)}</h1>
    <p class="caso-resumen">${txt(p.resumen)}</p>
    ${enlaces}
  </header>
  ${reproductor || portada}

  <dl class="ficha">
    ${ficha}
    <div><dt>Categoría</dt><dd>${esc(nombreCategoria(p.categoria))}</dd></div>
  </dl>

  <div class="caso-cuerpo">
    ${cuerpo}
    ${numeros}
  </div>

  <section class="galeria" aria-label="Imágenes del proyecto">
      ${galeria}
  </section>

  <nav class="siguiente" aria-label="Siguiente proyecto">
    <a href="../${sig.slug}/">
      <span class="siguiente-label">Siguiente proyecto</span>
      <span class="siguiente-nombre">${esc(sig.nombre)}</span>
    </a>
  </nav>
</main>
${pie}
</body>
</html>
`;
};

const pagina404 = `${head({
  titulo: "Página no encontrada — Rodas Works",
  descripcion: "Esta página no existe. Vuelve al portafolio de Rodas Works.",
  raiz: "/",
})}
<body class="no-encontrada">
${cabeceraSitio("/")}
<main id="contenido" class="error-404">
  <p class="error-codigo">404</p>
  <h1>Chuta, esta página no existe.</h1>
  <p>No es culpa de nadie (bueno, quizás un poco mía). Mejor volvamos al inicio.</p>
  <p><a class="boton" href="/">Volver al inicio</a></p>
</main>
${pie}
</body>
</html>
`;

writeFileSync("404.html", pagina404);
writeFileSync("index.html", indice);
if (existsSync("proyectos")) rmSync("proyectos", { recursive: true });
proyectos.forEach((p, i) => {
  mkdirSync(`proyectos/${p.slug}`, { recursive: true });
  writeFileSync(`proyectos/${p.slug}/index.html`, pagina(p, i));
});
console.log(`Listo: index.html y ${proyectos.length} páginas de proyecto.`);
