/* =========================================================
   A&M Universe · catálogo dinámico + ventana de fotos
   ---------------------------------------------------------
   Pinta dos cuadrículas desde el panel:
     · #shop-grid        ← data/productos.json  (colección Océano)
     · #essentials-grid  ← data/essentials.json (línea de básicos)
   Al hacer clic en una camiseta se abre una ventana con su
   galería de fotos y una descripción más amplia.
   Si un archivo falla, se conservan los productos que ya
   estén en el HTML (respaldo).
   ========================================================= */
(function () {
  "use strict";

  var SIZES = ["S", "M", "L", "XL"]; // tallas ofrecidas
  var DEFAULT_SIZE = "M";
  /* Tallas agotadas de una camiseta (campo "Tallas agotadas" del panel).
     Vacío o ausente = todas disponibles: así ninguna camiseta vieja, ni un
     guardado del panel que deje la lista vacía, se queda sin tallas. */
  function agotadasDe(p) {
    var a = p && p.tallas_agotadas;
    if (!Array.isArray(a)) return [];
    return a.map(function (t) { return String(t == null ? "" : t).trim().toUpperCase(); })
            .filter(function (t, k, l) { return SIZES.indexOf(t) >= 0 && l.indexOf(t) === k; });
  }
  /* La talla que sale marcada: M si hay; si no, la primera que quede. */
  function tallaInicial(agot) {
    if (agot.indexOf(DEFAULT_SIZE) < 0) return DEFAULT_SIZE;
    for (var i = 0; i < SIZES.length; i++) if (agot.indexOf(SIZES[i]) < 0) return SIZES[i];
    return "";
  }
  /* Botones de talla: las agotadas salen tachadas y no se pueden elegir. */
  function pillsTalla(agot, clase, en) {
    var ini = tallaInicial(agot);
    return SIZES.map(function (sz) {
      var fuera = agot.indexOf(sz) >= 0, on = !fuera && sz === ini;
      return '<button type="button" class="' + clase + (on ? " is-active" : "") + (fuera ? " is-agotada" : "") + '" data-size="' + esc(sz) + '"' +
        (fuera
          ? ' disabled title="' + (en ? "Sold out" : "Agotada") + '" aria-label="' + esc(sz) + (en ? ", sold out" : ", agotada") + '"'
          : ' aria-pressed="' + (on ? "true" : "false") + '"') +
        '>' + esc(sz) + '</button>';
    }).join("");
  }
  var IMG_DEFECTO = "assets/tee-ocean.svg";
  var SEO_ID = "ld-products";
  /* id → página propia de cada camiseta (/camisetas/<nombre>/). Lo escribe
     herramientas/seo/generar.js al publicar; si no existe, no se enlaza nada. */
  var URLS = {};
  var enlaceDirectoHecho = false;
  /* El catálogo se pinta UNA vez que llegaron (o fallaron) todos los archivos.
     Antes, js/textos.js volvía a aplicar el idioma apenas llegaban los textos
     y eso repintaba con el catálogo a medias: el carrito creía que las
     camisetas de un archivo aún no cargado ya no existían y las borraba, y
     la ventana de fotos se cerraba sola. */
  var cargaLista = false, idiomaPintado = null;

  /* Los tres espacios del panel (Productos → Regular fit / Oversized /
     Esenciales). La horma la define el espacio. Cada camiseta Regular u
     Oversized pertenece además a una COLECCIÓN (Océano o Felina) y se pinta
     dentro de la página de esa colección; los Esenciales tienen su página.
     (productos.json es el espacio Regular fit desde antes: se conserva el
     nombre para no romper nada de lo que ya tenían.) */
  var ARCHIVOS = [
    { archivo: "data/productos.json",  espacio: "regular",    fit: "regular" },
    { archivo: "data/oversized.json",  espacio: "oversized",  fit: "oversized" },
    { archivo: "data/essentials.json", espacio: "esenciales", fit: "regular" }
  ];
  var COLECCIONES = ["oceano", "felina"];
  /* Sin colección (las camisetas de antes) = Océano */
  function coleccionDe(p) {
    var c = String(p.coleccion || "").toLowerCase().trim();
    return COLECCIONES.indexOf(c) >= 0 ? c : "oceano";
  }
  /* Grillas donde sale cada camiseta. Los esenciales no son de una colección:
     salen en su página y en la pestaña Esenciales de cada colección. */
  function gridsDe(p) {
    if (p._espacio !== "esenciales") return [p._coleccion + "-" + p._espacio + "-grid"];
    return ["esenciales-grid"].concat(COLECCIONES.map(function (c) { return c + "-esenciales-grid"; }));
  }

  /* Un ID único por camiseta. Las dueñas no saben qué poner en el ID y escriben
     guiones ("----"); si dos camisetas traían el mismo, la segunda se perdía.
     Ahora la primera conserva su ID (así no cambia para los carritos que ya lo
     tienen) y la repetida, o la que no trae, recibe uno propio. */
  function slug(t) {
    return String(t == null ? "" : t).normalize("NFD").replace(/[\u0300-\u036f]/g, "")
      .toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  }
  function idUnico(p, espacio, usados) {
    var id = String(p.id == null ? "" : p.id).trim();
    if (id && !usados[id]) return id;
    var base = [id, espacio, slug(p.nombre_es) || "camiseta"].filter(Boolean).join("~"), c = base;
    for (var n = 2; usados[c]; n++) c = base + "~" + n;
    return c;
  }

  function lang() { return document.documentElement.getAttribute("lang") === "en" ? "en" : "es"; }
  /* Escapa también comillas: los nombres los escriben las dueñas y pueden
     traer "Don't" o comillas, que van dentro de atributos. */
  function esc(s) {
    return String(s == null ? "" : s).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pick(p, base) { var en = lang() === "en"; return (en ? (p[base + "_en"] || p[base + "_es"]) : (p[base + "_es"] || p[base + "_en"])) || ""; }

  /* El panel guarda las fotos como "/assets/foto.jpg" (Sveltia antepone siempre
     una barra). La tienda no vive en la raíz del dominio sino en /a-y-m/, así
     que esa ruta apuntaría fuera del sitio y la foto saldría rota. Se pasa a
     ruta relativa, que funciona igual con dominio propio el día que lo haya. */
  function ruta(v) { return String(v == null ? "" : v).trim().replace(/^\/+/, ""); }

  /* Base absoluta del sitio, deducida de la propia página (para los datos
     estructurados, que siguen siendo correctos si la tienda cambia de dirección). */
  var SITIO = location.origin + location.pathname.replace(/[^/]*$/, "");

  /* Un precio del panel (puede venir como número o como "59.000"); 0 si no es
     válido. Igual criterio que el carrito: mínimo 1.000. */
  function numPrecio(v) {
    var n = typeof v === "number" ? Math.round(v)
          : parseInt(String(v == null ? "" : v).replace(/[^\d]/g, ""), 10);
    return isFinite(n) && n >= 1000 ? n : 0;
  }

  /* Lista de fotos (rutas, sin repetidas) a partir de una imagen principal y
     una galería opcional. */
  function listaFotos(imagen, galeria) {
    var lista = [ruta(imagen)];
    if (Array.isArray(galeria)) galeria.forEach(function (g) { lista.push(ruta(g)); });
    var vistas = {}, out = [];
    lista.forEach(function (f) { if (f && !vistas[f]) { vistas[f] = 1; out.push(f); } });
    return out;
  }
  /* Fotos por defecto del producto (sin color elegido). */
  function fotos(p) {
    var out = listaFotos(p.imagen, p.galeria);
    return out.length ? out : [IMG_DEFECTO];
  }

  /* Colores de un producto, cada uno con su propia foto. [] si no tiene.
     Un color sin foto se descarta: la idea es "cada color con su foto". */
  function coloresDe(p) {
    if (!Array.isArray(p.colores)) return [];
    return p.colores
      .map(function (c) {
        if (!c) return null;
        return {
          nombre_es: (c.nombre_es || c.nombre_en || "").trim(),
          nombre_en: (c.nombre_en || c.nombre_es || "").trim(),
          hex: typeof c.color === "string" ? c.color.trim() : "",
          imgs: listaFotos(c.imagen, c.galeria)
        };
      })
      .filter(function (c) { return c && c.imgs.length && (c.nombre_es || c.nombre_en); });
  }
  function nombreColor(c, en) { return en ? (c.nombre_en || c.nombre_es) : (c.nombre_es || c.nombre_en); }

  /* TODAS las fotos del producto en una sola galería: primero la portada y la
     galería general, después las fotos de cada color. `colorDe[i]` dice a qué
     color pertenece la foto i ("" = portada/galería general, sin color).
     La portada siempre va primero: los colores SUMAN fotos, no la reemplazan. */
  function todasLasFotos(p) {
    var cols = coloresDe(p);
    var imgs = [], colorDe = [], indice = {};
    function poner(src, key) {
      if (!src) return;
      if (indice.hasOwnProperty(src)) {
        /* La misma foto ya está (p. ej. la portada ES la foto del color negro):
           no se repite en la galería, pero queda asociada a ese color para que
           tocarlo la muestre. */
        var i = indice[src];
        if (key && !colorDe[i]) colorDe[i] = key;
        return;
      }
      indice[src] = imgs.length; imgs.push(src); colorDe.push(key || "");
    }
    listaFotos(p.imagen, p.galeria).forEach(function (s) { poner(s, ""); });
    cols.forEach(function (c) { c.imgs.forEach(function (s) { poner(s, c.nombre_es); }); });
    if (!imgs.length) { imgs.push(IMG_DEFECTO); colorDe.push(""); }
    return { imgs: imgs, colorDe: colorDe, cols: cols };
  }
  /* El cuadrito del color: el hex si lo pusieron, si no una miniatura de su foto. */
  function swatchHTML(c) {
    return c.hex
      ? '<span class="color-dot" style="background:' + esc(c.hex) + '"></span>'
      : '<span class="color-dot"><img src="' + esc(chica(c.imgs[0])) + '" alt="" loading="lazy" decoding="async" width="20" height="20"></span>';
  }

  /* Texto alternativo que describe la foto (para Google Imágenes y lectores
     de pantalla): "Camiseta oversized Ballena 52 color negro colección
     Océano A&M Universe". */
  function altDe(p, color) {
    var nombre = pick(p, "nombre") || "";
    var tipo = p._espacio === "esenciales" ? "Camiseta básica" : (p._fit === "oversized" ? "Camiseta oversized" : "Camiseta");
    if (/^camiseta\b/i.test(nombre)) tipo = "";   // el nombre ya dice "Camiseta…"
    var donde = p._espacio === "esenciales" ? "Esenciales" : "colección " + (p._coleccion === "felina" ? "Felina" : "Océano");
    return [tipo, nombre, color ? "color " + String(color).toLowerCase() : "", donde, "A&M Universe"]
      .filter(Boolean).join(" ").replace(/\s+/g, " ").trim();
  }

  /* Tamaños más livianos de cada foto (los crea el generador al publicar en
     img/w160/…, img/w480/… y img/w900/…; data/imagenes.json dice cuáles
     existen: [ancho original, 160, 480, 900]). Sin ese
     archivo (en local o si falló) se usa la foto original, como siempre. */
  var IMGS = {};
  /* La foto ocupa el 85 % de la tarjeta: 1 columna hasta 480 px, 2 hasta 980, 4 después */
  var SIZES_TARJETA = "(max-width: 480px) 75vw, (max-width: 980px) 38vw, 230px";
  function srcsetDe(src) {
    var info = IMGS[src];
    if (!Array.isArray(info) || info.length < 2) return "";
    var orig = info[0];
    return info.slice(1).map(function (w) {
      return encodeURI("img/w" + w + "/" + src.replace(/\.[a-z0-9]+$/i, ".webp")) + " " + w + "w";
    }).concat([encodeURI(src) + " " + orig + "w"]).join(", ");
  }
  /* La copia más pequeña (puntitos de color, miniaturas): w160 */
  function chica(src) {
    var info = IMGS[src];
    return Array.isArray(info) && info.length > 1 ? encodeURI("img/w" + info[1] + "/" + src.replace(/\.[a-z0-9]+$/i, ".webp")) : src;
  }
  window.AYM_FOTO_CHICA = chica;
  function ponerFoto(img, src) {
    if (!img) return;
    var ss = srcsetDe(src);
    if (ss) { img.setAttribute("srcset", ss); } else img.removeAttribute("srcset");
    img.setAttribute("src", src);
  }

  /* Camisetas destacadas de la portada: las más nuevas de cada espacio, una y
     una (Regular, Oversized, Esenciales…), solo disponibles. Mismo criterio en
     herramientas/seo/generar.js para las tarjetas estáticas. */
  var MAX_DESTACADAS = 8;
  function elegirDestacadas(todos) {
    var filas = ARCHIVOS.map(function (a) {
      return todos.filter(function (p) { return p._espacio === a.espacio && p.disponible !== false; });
    });
    var out = [];
    for (var i = 0; out.length < MAX_DESTACADAS; i++) {
      var algo = false;
      for (var f = 0; f < filas.length && out.length < MAX_DESTACADAS; f++) {
        if (filas[f][i]) { out.push(filas[f][i]); algo = true; }
      }
      if (!algo) break;
    }
    return out;
  }

  function medir(nombre, datos) {
    try { if (window.AYM_MEDIR && typeof window.AYM_MEDIR.evento === "function") window.AYM_MEDIR.evento(nombre, datos); } catch (e) {}
  }
  function nombreColeccion(p) { return p._espacio === "esenciales" ? "Esenciales" : (p._coleccion === "felina" ? "Felina" : "Océano"); }
  function etiquetaHormaDe(p) { return p._espacio === "esenciales" ? "Esenciales" : (p._fit === "oversized" ? "Oversized" : "Regular fit"); }

  /* Señales de confianza junto al botón de compra */
  function confianzaHTML() {
    var cfg = window.AYM_CONFIG || {}, neg = window.AYM_NEGOCIO || {};
    var metodos = window.AYM_CART && window.AYM_CART.metodosPago ? window.AYM_CART.metodosPago() : ["Nequi", "Daviplata", "Bre-B", "transferencia", "contra entrega"];
    var listaPago = metodos.length > 1 ? metodos.slice(0, -1).join(", ") + " o " + metodos[metodos.length - 1] : metodos.join("");
    var dias = typeof neg.dias_envio === "string" && neg.dias_envio.trim() ? neg.dias_envio.trim() : "";
    var aporte = Number(cfg.APORTE_POR_CAMISETA) > 0 ? Number(cfg.APORTE_POR_CAMISETA) : 0;
    return '<ul class="confianza">' +
      '<li><span aria-hidden="true">🏡</span> Hecha en Calarcá, Quindío</li>' +
      '<li><span aria-hidden="true">🚚</span> Envío a toda Colombia' + (dias ? ' · ' + esc(dias) : ' · te confirmamos el tiempo según tu ciudad') + '</li>' +
      '<li><span aria-hidden="true">💳</span> Pagas con <span class="js-metodos-pago">' + esc(listaPago) + '</span></li>' +
      (aporte ? '<li><span aria-hidden="true">🐾</span> ' + esc(fmt(aporte)) + ' de cada camiseta va para los animales de la calle</li>' : '') +
    '</ul>';
  }

  /* Estado: lo que llegó de cada archivo, y el catálogo combinado */
  var datos = {};                 // archivo → lista de productos
  var CATALOGO = {};              // id → producto (para la ventana de fotos)

  function cardHTML(p) {
    var en = lang() === "en";
    var nombre = pick(p, "nombre"), desc = pick(p, "desc");
    var soldout = p.disponible === false;
    var todas = todasLasFotos(p);
    var cols = todas.cols;
    /* La tarjeta SIEMPRE muestra la portada. Los colores son opcionales: tocar
       uno muestra su foto; tocarlo otra vez vuelve a la portada. Nadie tiene
       que elegir un color para ver una foto. */
    var portada = todas.imgs[0];
    var hayGaleria = todas.imgs.length > 1;
    var swatches = cols.length
      ? '<div class="product-colors" role="group" aria-label="Color">' +
          cols.map(function (c) {
            var nm = nombreColor(c, en);
            return '<button type="button" class="color-swatch" data-color="' + esc(c.nombre_es) +
              '" data-img="' + esc(c.imgs[0]) + '" data-alt="' + esc(altDe(p, nm)) + '" title="' + esc(nm) + '" aria-label="' + esc(nm) +
              '" aria-pressed="false">' + swatchHTML(c) + '</button>';
          }).join("") +
        '</div>'
      : "";
    var tag = soldout
      ? '<span class="tag">' + (en ? "Sold out" : "Agotado") + '</span>'
      : '<span class="tag tag-live">' + (en ? "Available" : "Disponible") + '</span>';
    var sizes = pillsTalla(p._agotadas || [], "size-pill", en);
    var buy = soldout
      ? '<button class="btn btn-add" type="button" disabled>' + (en ? "Sold out" : "Agotado") + '</button>'
      : '<button class="btn btn-add" data-product="' + esc(p.id) + '" type="button"><span>' + (en ? "Add" : "Agregar") + '</span></button>';
    /* La foto es un botón: al pulsarla se abre la ventana con la galería. */
    var lupa = '<span class="pv-badge" aria-hidden="true">' +
      (hayGaleria
        ? '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7V5a1 1 0 0 1 1-1h2M17 4h2a1 1 0 0 1 1 1v2M20 17v2a1 1 0 0 1-1 1h-2M7 20H5a1 1 0 0 1-1-1v-2"/></svg>'
        : '<svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3"/></svg>') +
      '</span>';
    return '<article class="product' + (soldout ? " is-soldout" : "") + '">' +
      '<button type="button" class="product-media pv-trigger" data-open="' + esc(p.id) + '" aria-label="' +
        (en ? "View photos of " : "Ver fotos de ") + esc(nombre) + '">' +
        '<img src="' + esc(portada) + '"' + (srcsetDe(portada) ? ' srcset="' + esc(srcsetDe(portada)) + '" sizes="' + SIZES_TARJETA + '"' : '') +
          ' data-portada="' + esc(portada) + '" alt="' + esc(altDe(p)) + '" loading="lazy" decoding="async" width="260" height="288">' +
        lupa +
      '</button>' +
      tag +
      '<h3 class="product-name">' + (URLS[p.id] ? '<a href="' + esc(URLS[p.id]) + '">' + esc(nombre) + '</a>' : esc(nombre)) + '</h3>' +
      '<p class="product-desc">' + esc(desc) + '</p>' +
      swatches +
      '<div class="product-sizes" role="group" aria-label="Talla / Size">' +
        '<span class="size-label">' + (en ? "Size" : "Talla") + '</span>' + sizes +
      '</div>' +
      '<div class="product-buy">' +
        '<span class="product-price" data-price="' + esc(p.id) + '"></span>' +
        buy +
      '</div>' +
      '<p class="product-envio"><span aria-hidden="true">🚚</span> Envío a toda Colombia · ' +
        '<button type="button" class="link-guia" data-guia="' + (p._fit === "oversized" ? "oversized" : "regular") + '">Guía de tallas</button></p>' +
    '</article>';
  }

  /* Precio de una camiseta: el suyo propio si lo pusieron en el panel; si no,
     el precio general de su espacio (sección Precios). El carrito es quien
     cobra; esto solo alimenta los datos para Google y el respaldo de la ventana. */
  function precioDe(p) {
    var propio = numPrecio(p.precio);
    if (propio > 0) return propio;
    var cfg = window.AYM_PRECIOS || {};
    if (p._espacio === "esenciales" && numPrecio(cfg.precio_esenciales) > 0) return numPrecio(cfg.precio_esenciales);
    if (p._fit === "oversized") return numPrecio(cfg.precio_oversized) || 79000;
    return numPrecio(cfg.precio_regular) || 69000;
  }

  /* Pinta todas las cuadrículas: cada camiseta va a la de su colección y su
     horma (p. ej. "oceano-oversized-grid"); los esenciales, a la suya.
     `usados` evita que un id repetido haga que el carrito confunda productos. */
  function renderAll() {
    idiomaPintado = lang();
    var usados = {}, todos = [];
    ARCHIVOS.forEach(function (a) {
      var lista = datos[a.archivo];
      if (!Array.isArray(lista)) return;
      lista.forEach(function (p) {
        if (!p || typeof p !== "object") return;
        p.id = idUnico(p, a.espacio, usados);
        usados[p.id] = true;
        p._espacio = a.espacio; p._fit = a.fit;
        p._coleccion = a.espacio === "esenciales" ? "" : coleccionDe(p);
        p._agotadas = agotadasDe(p);
        /* Si se agotaron todas las tallas, la camiseta sale como Agotada */
        if (p._agotadas.length >= SIZES.length) p.disponible = false;
        todos.push(p);
      });
    });
    var algunoCargado = ARCHIVOS.some(function (a) { return Array.isArray(datos[a.archivo]); });
    if (algunoCargado) {
      var porGrid = {};
      todos.forEach(function (p) {
        gridsDe(p).forEach(function (g) { (porGrid[g] = porGrid[g] || []).push(p); });
      });
      porGrid["destacadas-grid"] = elegirDestacadas(todos);
      document.querySelectorAll(".shop-grid[id]").forEach(function (grid) {
        var lista = porGrid[grid.id] || [];
        grid.innerHTML = lista.map(cardHTML).join("");
        /* Un espacio sin camisetas todavía: aviso amable en vez de un hueco */
        var cont = grid.closest(".shop-panel") || grid.parentNode;
        var vacio = cont ? cont.querySelector(".shop-empty") : null;
        if (vacio) vacio.hidden = lista.length > 0;
      });
    }
    /* Si no llegó ningún catálogo, no se toca el carrito (podría vaciarlo) */
    if (!todos.length) return;

    /* Catálogo para la ventana de fotos (objetos completos) */
    CATALOGO = {};
    todos.forEach(function (p) { CATALOGO[p.id] = p; });

    /* Mapa para el carrito: nombre, foto, espacio y horma de cada camiseta,
       su precio propio (si tiene) y sus colores. */
    var map = {};
    todos.forEach(function (p) {
      var cols = coloresDe(p);
      map[p.id] = {
        img: fotos(p)[0],   // la portada, siempre
        nombre_es: p.nombre_es || "",
        nombre_en: p.nombre_en || "",
        disponible: p.disponible !== false,
        espacio: p._espacio,
        coleccion: p._coleccion,
        fit: p._fit,
        precio: p.precio,
        agotadas: (p._agotadas || []).slice(),
        colores: cols.map(function (c) { return { nombre_es: c.nombre_es, nombre_en: c.nombre_en, img: c.imgs[0], hex: c.hex }; })
      };
    });
    /* ¿Llegaron los tres archivos? Si alguno falló, el carrito no debe
       borrar las camisetas que no ve: solo faltan por la conexión. */
    window.AYM_CATALOGO_COMPLETO = ARCHIVOS.every(function (a) { return Array.isArray(datos[a.archivo]); });
    window.AYM_PRODUCTS = map;
    renderSeo(todos);
    document.dispatchEvent(new CustomEvent("aym:productsrendered"));
    pintarDesde();
    abrirEnlaceDirecto();
  }

  /* "Camisetas desde $X" en la portada: el precio más bajo de lo disponible,
     calculado por el carrito (que es quien cobra). */
  function pintarDesde() {
    var el = document.getElementById("hero-desde");
    if (!el || !window.AYM_CART) return;
    var min = 0;
    Object.keys(CATALOGO).forEach(function (id) {
      var p = CATALOGO[id];
      if (p.disponible === false) return;
      var v = window.AYM_CART.price(id, p._fit);
      if (v > 0 && (!min || v < min)) min = v;
    });
    if (!min) return;
    var n = el.querySelector(".hero-desde-n");
    if (n) n.textContent = fmt(min);
    el.hidden = false;
  }

  /* Datos estructurados de los productos (se regeneran con el catálogo y los
     precios reales). Cada camiseta tiene una horma y un precio. */
  function renderSeo(valid) {
    var tag = document.getElementById(SEO_ID);
    if (!tag || !valid.length) return;
    /* Al publicar ya se escribió la lista completa con la página de cada
       camiseta: no se reemplaza por esta, que tiene menos datos. */
    if (tag.getAttribute("data-generado")) return;
    try {
      tag.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "ItemList",
        "itemListElement": valid.map(function (p, i) {
          var nombre = (p.nombre_es || p.nombre_en || "").trim();
          var desc = (p.desc_larga_es || p.desc_es || p.desc_larga_en || p.desc_en || "").trim();
          return {
            "@type": "ListItem",
            "position": i + 1,
            "item": {
              "@type": "Product",
              "name": nombre,
              "image": SITIO + fotos(p)[0],
              "description": desc,
              "brand": { "@type": "Brand", "name": "A&M Universe" },
              "offers": {
                "@type": "Offer",
                "price": String(precioDe(p)),
                "priceCurrency": "COP",
                "availability": p.disponible === false
                  ? "https://schema.org/OutOfStock"
                  : "https://schema.org/InStock",
                "url": SITIO + "#" + (p._espacio === "esenciales" ? "esenciales" : (p._coleccion || "oceano"))
              }
            }
          };
        })
      }, null, 2);
    } catch (e) {}
  }

  /* =======================================================
     Pestañas Esenciales / Regular fit / Oversized, dentro de cada colección
     ======================================================= */
  var PESTANAS = ["esenciales", "regular", "oversized"];
  function mostrarTab(seccion, tab) {
    if (!seccion) return;
    if (PESTANAS.indexOf(tab) < 0) tab = "regular";
    seccion.querySelectorAll(".shop-tab[data-tab]").forEach(function (b) {
      var on = b.getAttribute("data-tab") === tab;
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-selected", on ? "true" : "false");
      b.tabIndex = on ? 0 : -1;
    });
    seccion.querySelectorAll(".shop-panel[data-panel]").forEach(function (pn) {
      pn.hidden = pn.getAttribute("data-panel") !== tab;
    });
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest(".shop-tab[data-tab]");
    if (b) mostrarTab(b.closest(".shop"), b.getAttribute("data-tab"));
  });
  /* Teclado: ← → entre pestañas (patrón de pestañas accesible) */
  document.addEventListener("keydown", function (e) {
    var b = e.target.closest && e.target.closest(".shop-tab[data-tab]");
    if (!b || (e.key !== "ArrowLeft" && e.key !== "ArrowRight")) return;
    e.preventDefault();
    var seccion = b.closest(".shop");
    /* En el orden en que se ven (Esenciales va de primera) */
    var orden = Array.prototype.map.call(seccion.querySelectorAll(".shop-tab[data-tab]"), function (x) { return x.getAttribute("data-tab"); });
    var i = orden.indexOf(b.getAttribute("data-tab"));
    var sig = orden[(i + (e.key === "ArrowRight" ? 1 : -1) + orden.length) % orden.length];
    mostrarTab(seccion, sig);
    var nb = seccion.querySelector('.shop-tab[data-tab="' + sig + '"]');
    if (nb) nb.focus();
  });
  /* Enlaces #regular / #oversized (el enrutador avisa: página + pestaña) */
  document.addEventListener("aym:tab", function (e) {
    var d = e.detail || {};
    mostrarTab(document.querySelector('section.shop[data-view="' + d.vista + '"]'), d.tab);
  });

  /* =======================================================
     Guía de tallas (editable en el panel: data/tallas.json)
     ======================================================= */
  var TALLAS = null;
  function pintarTallas() {
    if (!TALLAS) return;
    document.querySelectorAll(".size-guide[data-tablas]").forEach(function (box) {
      var tablas = box.getAttribute("data-tablas").split(",").map(function (k) {
        k = k.trim();
        var filas = Array.isArray(TALLAS[k]) ? TALLAS[k].filter(function (f) { return f && f.talla; }) : [];
        if (!filas.length) return "";
        return '<div class="size-table-wrap"><h4 class="size-table-title">' + (k === "oversized" ? "Oversized" : "Regular fit") + '</h4>' +
          '<table class="size-table"><thead><tr><th>Talla</th><th>Pecho (cm)</th><th>Largo (cm)</th><th>Hombro (cm)</th></tr></thead><tbody>' +
          filas.map(function (f) {
            return '<tr><td>' + esc(f.talla) + '</td><td>' + esc(f.pecho) + '</td><td>' + esc(f.largo) + '</td><td>' + esc(f.hombro) + '</td></tr>';
          }).join("") + '</tbody></table></div>';
      }).join("");
      box.hidden = !tablas;
      box.innerHTML = tablas
        ? '<h3 class="size-guide-title">Guía de tallas</h3>' +
          (TALLAS.nota ? '<p class="size-guide-note">' + esc(TALLAS.nota) + '</p>' : '') +
          '<div class="size-tables">' + tablas + '</div>'
        : '';
    });
  }

  /* =======================================================
     Guía de tallas en ventana (Regular fit vs Oversized)
     Se abre desde cada tarjeta y desde la ventana de fotos, con la horma
     de esa camiseta primero. Los datos son los del panel (data/tallas.json).
     ======================================================= */
  var GUIA = null, guiaFocoPrevio = null;
  var GUIA_TEXTO = {
    regular: "Corte clásico, a tu medida: sigue la forma del cuerpo sin quedar ajustado.",
    oversized: "Corte amplio y relajado: hombros caídos y más ancho. Elige tu talla habitual para el look oversized."
  };
  function tablaGuia(k) {
    var filas = TALLAS && Array.isArray(TALLAS[k]) ? TALLAS[k].filter(function (f) { return f && f.talla; }) : [];
    if (!filas.length) return "";
    return '<table class="size-table"><caption class="sr-only">Medidas ' + (k === "oversized" ? "Oversized" : "Regular fit") + ' en centímetros</caption>' +
      '<thead><tr><th scope="col">Talla</th><th scope="col">Pecho</th><th scope="col">Largo</th><th scope="col">Hombro</th></tr></thead><tbody>' +
      filas.map(function (f) {
        return '<tr><th scope="row">' + esc(f.talla) + '</th><td>' + esc(f.pecho) + '</td><td>' + esc(f.largo) + '</td><td>' + esc(f.hombro) + '</td></tr>';
      }).join("") + '</tbody></table>';
  }
  function abrirGuia(fit) {
    fit = fit === "oversized" ? "oversized" : "regular";
    if (!GUIA) {
      GUIA = document.createElement("div");
      GUIA.className = "guia-modal";
      GUIA.setAttribute("role", "dialog");
      GUIA.setAttribute("aria-modal", "true");
      GUIA.setAttribute("aria-labelledby", "guia-titulo");
      GUIA.hidden = true;
      document.body.appendChild(GUIA);
      GUIA.addEventListener("click", function (e) {
        if (e.target === GUIA || e.target.closest(".guia-cerrar")) cerrarGuia();
      });
      document.addEventListener("keydown", function (e) {
        if (!GUIA || !GUIA.classList.contains("open")) return;
        if (e.key === "Escape") { e.preventDefault(); e.stopPropagation(); cerrarGuia(); return; }
        if (e.key !== "Tab") return;
        var f = focusables(GUIA); if (!f.length) return;
        if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
        else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
      }, true);
    }
    var orden = fit === "oversized" ? ["oversized", "regular"] : ["regular", "oversized"];
    var bloques = orden.map(function (k, i) {
      return '<section class="guia-bloque' + (i === 0 ? " is-esta" : "") + '">' +
        '<h3>' + (k === "oversized" ? "Oversized" : "Regular fit") + (i === 0 ? ' <span class="guia-tag">esta camiseta</span>' : '') + '</h3>' +
        '<p>' + esc(GUIA_TEXTO[k]) + '</p>' + (tablaGuia(k) || '<p class="guia-nota">Pronto publicaremos estas medidas.</p>') +
      '</section>';
    }).join("");
    GUIA.innerHTML = '<div class="guia-caja">' +
      '<button type="button" class="guia-cerrar" aria-label="Cerrar guía de tallas">×</button>' +
      '<h2 class="guia-titulo" id="guia-titulo">Guía de tallas</h2>' +
      '<p class="guia-nota">' + esc((TALLAS && TALLAS.nota) || "Medidas de la prenda en centímetros.") + '</p>' +
      '<div class="guia-bloques">' + bloques + '</div>' +
      '<p class="guia-como"><strong>¿Cómo medir?</strong> Extiende una camiseta que te quede bien: <em>pecho</em> de axila a axila, <em>largo</em> del hombro al borde y <em>hombro</em> de costura a costura. Compárala con la tabla.</p>' +
      '<p class="guia-ayuda">¿Aún con dudas? <a class="link-wa" data-wa="GUIA" href="#contacto">Te asesoramos por WhatsApp →</a></p>' +
    '</div>';
    if (window.AYM_WA) window.AYM_WA.pintar(GUIA);
    guiaFocoPrevio = document.activeElement;
    GUIA.hidden = false;
    requestAnimationFrame(function () { GUIA.classList.add("open"); });
    document.body.classList.add("guia-open");
    var x = GUIA.querySelector(".guia-cerrar"); if (x) x.focus();
  }
  function cerrarGuia() {
    if (!GUIA || GUIA.hidden) return;
    GUIA.classList.remove("open");
    GUIA.hidden = true;
    document.body.classList.remove("guia-open");
    if (guiaFocoPrevio && typeof guiaFocoPrevio.focus === "function") guiaFocoPrevio.focus();
    guiaFocoPrevio = null;
  }
  document.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".link-guia[data-guia]");
    if (!b) return;
    e.preventDefault();
    abrirGuia(b.getAttribute("data-guia"));
  });

  /* Una foto que no carga (subida a medias, nombre mal escrito) no debe verse
     como un ícono roto: la miniatura se esconde y la foto grande o la de la
     tarjeta pasan a la de respaldo. */
  document.addEventListener("error", function (e) {
    var img = e.target;
    if (!img || img.tagName !== "IMG") return;
    var th = img.closest(".pv-thumb");
    if (th) { th.hidden = true; return; }
    if (img.closest(".color-dot")) { img.remove(); return; }
    if ((img.closest(".product-media") || img.closest(".pv-main")) && img.getAttribute("src") !== IMG_DEFECTO) {
      /* Si falló una versión liviana, se prueba la foto original antes que el respaldo */
      if (img.getAttribute("srcset")) { img.removeAttribute("srcset"); return; }
      img.setAttribute("src", IMG_DEFECTO);
    }
  }, true);

  /* =======================================================
     Ventana de fotos (galería + descripción + agregar)
     ======================================================= */
  var PV = null;          // el elemento de la ventana
  var pvScrim = null;
  var pvActual = null;    // { id, imgs, idx, fit }
  var pvFocoPrevio = null;

  function construirVentana() {
    if (PV) return;
    pvScrim = document.createElement("div");
    pvScrim.className = "pv-scrim";
    pvScrim.hidden = true;
    pvScrim.addEventListener("click", cerrarVentana);

    PV = document.createElement("div");
    PV.className = "pv-modal";
    PV.id = "pv-modal";
    PV.setAttribute("role", "dialog");
    PV.setAttribute("aria-modal", "true");
    PV.setAttribute("aria-labelledby", "pv-name");
    PV.setAttribute("aria-hidden", "true");
    PV.inert = true;
    document.body.appendChild(pvScrim);
    document.body.appendChild(PV);

    PV.addEventListener("click", function (e) {
      var t = e.target;
      if (t.closest(".pv-close")) return cerrarVentana();
      if (t.matches && t.matches(".pv-main img")) { alternarZoom(e.clientX, e.clientY); return; }
      var prev = t.closest(".pv-prev"), next = t.closest(".pv-next");
      if (prev) return mover(-1);
      if (next) return mover(1);
      var th = t.closest(".pv-thumb");
      if (th) { pvActual.idx = parseInt(th.getAttribute("data-i"), 10) || 0; pintarFoto(); return; }
      var col = t.closest(".pv-color");
      if (col) { elegirColor(parseInt(col.getAttribute("data-i"), 10) || 0); return; }
      var sz = t.closest(".pv-size");
      if (sz) {
        if (sz.disabled || sz.classList.contains("is-agotada")) return;
        PV.querySelectorAll(".pv-size").forEach(function (x) { x.classList.remove("is-active"); x.setAttribute("aria-pressed", "false"); });
        sz.classList.add("is-active"); sz.setAttribute("aria-pressed", "true");
        var wa = PV.querySelector(".pv-wa");
        if (wa) wa.setAttribute("data-wa-talla", sz.getAttribute("data-size") || "");
        return;
      }
      var add = t.closest(".pv-add");
      if (add && !add.disabled) return agregarDesdeVentana();
    });

    /* Deslizar con el dedo (celular): izquierda = siguiente, derecha = anterior.
       Solo sobre la foto, para no estorbar el scroll del texto. */
    var x0 = null, y0 = null;
    PV.addEventListener("touchstart", function (e) {
      if (!e.target.closest(".pv-main") || !e.touches || !e.touches[0]) { x0 = null; return; }
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY;
    }, { passive: true });
    PV.addEventListener("touchmove", function (e) {
      if (!enZoom() || !e.touches || !e.touches[0]) return;
      moverZoom(e.touches[0].clientX, e.touches[0].clientY);
    }, { passive: true });
    PV.addEventListener("touchend", function (e) {
      if (x0 === null || !e.changedTouches || !e.changedTouches[0]) return;
      var cx = e.changedTouches[0].clientX, cy = e.changedTouches[0].clientY;
      var dx = cx - x0, dy = cy - y0;
      x0 = null;
      /* Un toque (sin arrastrar) sobre la foto amplía o reduce. Se resuelve
         aquí y no con el "click": después de recorrer la foto ampliada con el
         dedo, el celular a veces no manda el click del toque siguiente y la
         foto se quedaba ampliada. preventDefault evita el click doble. */
      if (Math.abs(dx) < 10 && Math.abs(dy) < 10 && e.target.matches && e.target.matches(".pv-main img")) {
        if (e.cancelable) e.preventDefault();
        alternarZoom(cx, cy);
        return;
      }
      if (enZoom()) return;   // ampliada: el gesto era para recorrer la foto
      /* Gesto claramente horizontal y de al menos 40px */
      if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) mover(dx < 0 ? 1 : -1);
    }, { passive: false });   // no pasivo: el toque sobre la foto cancela su click
    /* Con el mouse: la foto ampliada sigue al cursor */
    PV.addEventListener("mousemove", function (e) {
      if (enZoom() && e.target.closest(".pv-main")) moverZoom(e.clientX, e.clientY);
    });
  }

  function focusables(cont) {
    return Array.prototype.slice.call(cont.querySelectorAll(
      'a[href],button:not([disabled]),input,select,textarea,[tabindex]:not([tabindex="-1"])'
    )).filter(function (el) { return el.offsetParent !== null || el === document.activeElement; });
  }
  function atrapaFoco(e) {
    if (GUIA && GUIA.classList.contains("open")) return; // la guía de tallas va encima
    if (e.key === "Escape") { e.preventDefault(); return cerrarVentana(); }
    if (e.key === "ArrowLeft") { mover(-1); return; }
    if (e.key === "ArrowRight") { mover(1); return; }
    if (e.key !== "Tab" || !PV || !PV.classList.contains("open")) return;
    var f = focusables(PV);
    if (!f.length) return;
    var primero = f[0], ultimo = f[f.length - 1];
    if (e.shiftKey && document.activeElement === primero) { e.preventDefault(); ultimo.focus(); }
    else if (!e.shiftKey && document.activeElement === ultimo) { e.preventDefault(); primero.focus(); }
  }

  /* Precio de la camiseta abierta en la ventana (lo calcula el carrito, que es
     quien cobra; si aún no cargó, el respaldo de precioDe). */
  function precioVentana() {
    var id = pvActual ? pvActual.id : null;
    if (window.AYM_CART && typeof window.AYM_CART.price === "function") return window.AYM_CART.price(id, pvActual.fit);
    var p = id ? CATALOGO[id] : null;
    return p ? precioDe(p) : 0;
  }
  function fmt(n) {
    if (window.AYM_CART && typeof window.AYM_CART.fmt === "function") return window.AYM_CART.fmt(n);
    return "$" + Number(n || 0).toLocaleString("es-CO");
  }

  /* HTML de la galería (foto grande + flechas + miniaturas) para una lista
     de fotos. Se usa al abrir y al cambiar de color. */
  function galeriaHTML(imgs, en) {
    var nav = imgs.length > 1
      ? '<button type="button" class="pv-nav pv-prev" aria-label="' + (en ? "Previous photo" : "Foto anterior") + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6"/></svg></button>' +
        '<button type="button" class="pv-nav pv-next" aria-label="' + (en ? "Next photo" : "Siguiente foto") + '"><svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg></button>' +
        '<span class="pv-count"></span>'
      : "";
    var thumbs = imgs.length > 1
      ? '<div class="pv-thumbs">' + imgs.map(function (src, k) {
          return '<button type="button" class="pv-thumb" data-i="' + k + '" aria-label="' +
            (en ? "Photo " : "Foto ") + (k + 1) + '"><img src="' + esc(chica(src)) + '" alt="" loading="lazy" decoding="async"></button>';
        }).join("") + '</div>'
      : "";
    var pista = '<span class="pv-zoom-hint" aria-hidden="true">' +
      '<svg viewBox="0 0 24 24" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4.3-4.3M11 8v6M8 11h6"/></svg>' +
      '<span>Toca la foto para ampliar</span></span>';
    return '<div class="pv-main">' + nav + '<img src="' + esc(imgs[0]) + '" sizes="(max-width: 720px) 100vw, 60vw" alt="">' + pista + '</div>' + thumbs;
  }
  /* Elegir un color en la ventana = saltar a la primera foto de ese color.
     Tocar el color que ya está marcado vuelve a la portada. */
  function elegirColor(k) {
    if (!pvActual || !pvActual.cols || !pvActual.cols[k]) return;
    var key = pvActual.cols[k].nombre_es;
    if (pvActual.color === key) { pvActual.idx = 0; pintarFoto(); return; }
    var i = pvActual.colorDe.indexOf(key);
    if (i < 0) return;
    pvActual.idx = i;
    pintarFoto();
  }

  /* Pinta la foto actual y deja marcado el color al que pertenece: lo que se ve
     es lo que se pide. En la portada o la galería general no hay color. */
  /* ---------- Zoom de la foto grande ----------
     La ventana no deja hacer zoom con los dedos (es fija), así que la foto se
     amplía al tocarla y se recorre moviendo el mouse o el dedo. */
  var ZOOM = 2.4;
  function enZoom() { var m = PV && PV.querySelector(".pv-main"); return !!(m && m.classList.contains("is-zoom")); }
  function moverZoom(x, y) {
    var m = PV.querySelector(".pv-main"), img = m && m.querySelector("img");
    if (!img) return;
    var r = m.getBoundingClientRect();
    var px = Math.max(0, Math.min(100, (x - r.left) / r.width * 100));
    var py = Math.max(0, Math.min(100, (y - r.top) / r.height * 100));
    img.style.transformOrigin = px + "% " + py + "%";
  }
  function alternarZoom(x, y) {
    var m = PV.querySelector(".pv-main");
    if (!m) return;
    var on = !m.classList.contains("is-zoom");
    m.classList.toggle("is-zoom", on);
    if (on && x != null) moverZoom(x, y);
  }
  function quitarZoom() {
    var m = PV && PV.querySelector(".pv-main"), img = m && m.querySelector("img");
    if (m) m.classList.remove("is-zoom");
    if (img) img.style.transformOrigin = "";
  }

  function pintarFoto() {
    quitarZoom();
    var imgs = pvActual.imgs, i = pvActual.idx;
    var main = PV.querySelector(".pv-main img");
    pvActual.color = (pvActual.colorDe && pvActual.colorDe[i]) || "";
    if (main) {
      ponerFoto(main, imgs[i]);
      var pc = CATALOGO[pvActual.id], colNom = "";
      (pvActual.cols || []).forEach(function (c) { if (c.nombre_es === pvActual.color) colNom = nombreColor(c, lang() === "en"); });
      if (pc) main.setAttribute("alt", altDe(pc, colNom));
      var wa = PV.querySelector(".pv-wa");
      if (wa) wa.setAttribute("data-wa-color", colNom);
    }
    PV.querySelectorAll(".pv-thumb").forEach(function (t, k) {
      var on = k === i;
      t.classList.toggle("is-active", on);
      t.setAttribute("aria-current", on ? "true" : "false");
    });
    var cuenta = PV.querySelector(".pv-count");
    if (cuenta) cuenta.textContent = (i + 1) + " / " + imgs.length;
    PV.querySelectorAll(".pv-color").forEach(function (b, k) {
      var on = !!(pvActual.cols[k] && pvActual.cols[k].nombre_es === pvActual.color);
      b.classList.toggle("is-active", on);
      b.setAttribute("aria-pressed", on ? "true" : "false");
    });
    /* Que la miniatura activa quede a la vista si hay muchas */
    var activa = PV.querySelector(".pv-thumb.is-active");
    if (activa && activa.scrollIntoView) {
      try { activa.scrollIntoView({ block: "nearest", inline: "nearest" }); } catch (e) {}
    }
  }
  function mover(d) {
    if (!pvActual || pvActual.imgs.length < 2) return;
    var n = pvActual.imgs.length;
    pvActual.idx = (pvActual.idx + d + n) % n;
    pintarFoto();
  }
  function pintarPrecio() {
    var pr = PV.querySelector(".pv-price");
    if (pr) pr.textContent = fmt(precioVentana());
  }

  function abrirVentana(id, colorKey) {
    var p = CATALOGO[id];
    if (!p) return;
    construirVentana();
    var en = lang() === "en";
    var soldout = p.disponible === false;
    var nombre = pick(p, "nombre");
    var desc = (en
      ? (p.desc_larga_en || p.desc_larga_es || p.desc_en || p.desc_es)
      : (p.desc_larga_es || p.desc_larga_en || p.desc_es || p.desc_en)) || "";
    /* Una sola galería con todas las fotos; arranca en la portada, o en la
       primera foto del color que la persona tocó en la tarjeta. */
    var todas = todasLasFotos(p);
    var cols = todas.cols, imgs = todas.imgs;
    var idxInicial = 0;
    if (colorKey) { var j = todas.colorDe.indexOf(colorKey); if (j >= 0) idxInicial = j; }
    /* La horma la define el espacio donde está la camiseta */
    var fit = p._fit === "oversized" ? "oversized" : "regular";
    var etiquetaHorma = p._espacio === "esenciales" ? "Esenciales" : (fit === "oversized" ? "Oversized" : "Regular fit");
    pvActual = { id: id, cols: cols, colorDe: todas.colorDe, color: todas.colorDe[idxInicial] || "", imgs: imgs, idx: idxInicial, fit: fit };

    var colorBtns = cols.length ? cols.map(function (c, k) {
      var nm = nombreColor(c, en);
      return '<button type="button" class="pv-color" data-i="' + k +
        '" title="' + esc(nm) + '" aria-label="' + esc(nm) + '" aria-pressed="false">' + swatchHTML(c) + '</button>';
    }).join("") : "";
    var colorOpt = cols.length
      ? '<div class="pv-opt"><span class="pv-opt-label">' + (en ? "Color" : "Color") + '</span>' +
          '<div class="pv-colors" role="group" aria-label="' + (en ? "Color" : "Color") + '">' + colorBtns + '</div></div>'
      : "";

    var tag = soldout
      ? '<span class="tag">' + (en ? "Sold out" : "Agotado") + '</span>'
      : '<span class="tag tag-live">' + (en ? "Available" : "Disponible") + '</span>';

    var sizeBtns = pillsTalla(p._agotadas || [], "pv-size size-pill", en);

    var botonAdd = soldout
      ? '<button type="button" class="btn btn-add pv-add" disabled>' + (en ? "Sold out" : "Agotado") + '</button>'
      : '<button type="button" class="btn btn-add pv-add"><span>' + (en ? "Add to cart" : "Agregar al carrito") + '</span></button>';

    PV.innerHTML =
      '<button type="button" class="pv-close" aria-label="' + (en ? "Close" : "Cerrar") + '">' +
        '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18"/></svg>' +
      '</button>' +
      '<div class="pv-gallery">' + galeriaHTML(imgs, en) + '</div>' +
      '<div class="pv-info">' +
        tag +
        '<h3 class="pv-title" id="pv-name">' + esc(nombre) + '</h3>' +
        '<p class="pv-desc">' + esc(desc) + '</p>' +
        '<div class="pv-opts">' +
          colorOpt +
          '<div class="pv-opt"><span class="pv-opt-label">Horma</span>' +
            '<span class="pv-fit-fija">' + esc(etiquetaHorma) + '</span></div>' +
          '<div class="pv-opt"><span class="pv-opt-label">' + (en ? "Size" : "Talla") + '</span>' +
            '<div class="pv-sizes" role="group" aria-label="' + (en ? "Size" : "Talla") + '">' + sizeBtns + '</div></div>' +
        '</div>' +
        '<div class="pv-buy"><span class="pv-price"></span>' + botonAdd + '</div>' +
        '<p class="pv-envio"><span aria-hidden="true">🚚</span> Envío a toda Colombia · ' +
          '<button type="button" class="link-guia" data-guia="' + fit + '">Guía de tallas (Regular vs Oversized)</button></p>' +
        '<a class="pv-wa link-wa" data-wa="PRODUCTO" href="#contacto" data-wa-producto="' + esc(nombre) + '" data-wa-fit="' + esc(etiquetaHorma) +
          '" data-wa-talla="' + esc(tallaInicial(p._agotadas || [])) + '" data-wa-valor="' + esc(precioVentana()) + '"' + (soldout ? ' data-wa-agotada="1"' : '') + '>' +
          (soldout ? "Avísenme por WhatsApp cuando vuelva →" : "o pídela directo por WhatsApp →") + '</a>' +
        confianzaHTML() +
        (URLS[id] ? '<a class="pv-ficha" href="' + esc(URLS[id]) + '">' + (en ? "Full details and size guide →" : "Ver ficha completa →") + '</a>' : '') +
      '</div>';

    pintarFoto();
    pintarPrecio();
    if (window.AYM_WA) window.AYM_WA.pintar(PV);
    medir("view_item", { valor: precioVentana(), items: [{
      item_id: String(id), item_name: nombre, item_brand: "A&M Universe", item_category: nombreColeccion(p),
      item_variant: etiquetaHorma, price: precioVentana(), quantity: 1 }] });

    pvFocoPrevio = document.activeElement;
    pvScrim.hidden = false;
    requestAnimationFrame(function () { pvScrim.classList.add("show"); });
    PV.classList.add("open");
    PV.setAttribute("aria-hidden", "false");
    PV.inert = false;
    document.body.classList.add("pv-open");
    var cerrar = PV.querySelector(".pv-close");
    if (cerrar) cerrar.focus();
    document.addEventListener("keydown", atrapaFoco, true);
  }

  function cerrarVentana() {
    if (!PV || !PV.classList.contains("open")) return;
    document.removeEventListener("keydown", atrapaFoco, true);
    if (pvFocoPrevio && typeof pvFocoPrevio.focus === "function") pvFocoPrevio.focus();
    else if (PV.contains(document.activeElement)) document.activeElement.blur();
    pvFocoPrevio = null;
    PV.classList.remove("open");
    PV.setAttribute("aria-hidden", "true");
    PV.inert = true;
    pvScrim.classList.remove("show");
    setTimeout(function () { if (pvScrim) pvScrim.hidden = true; }, 300);
    document.body.classList.remove("pv-open");
  }

  function agregarDesdeVentana() {
    if (!pvActual) return;
    var szEl = PV.querySelector(".pv-size.is-active");
    var id = pvActual.id;
    var size = szEl ? szEl.getAttribute("data-size") : tallaInicial((CATALOGO[id] && CATALOGO[id]._agotadas) || []);
    if (!size) return;
    var fit = pvActual.fit || "regular";
    var color = pvActual.color || "";
    cerrarVentana();
    if (id && window.AYM_CART && typeof window.AYM_CART.add === "function") {
      window.AYM_CART.add(id, fit, size, color);
    }
  }

  /* Un clic en la foto de cualquier producto abre su ventana. Si en la tarjeta
     hay un color elegido, la ventana abre en ese color. */
  document.addEventListener("click", function (e) {
    var t = e.target.closest(".pv-trigger[data-open]");
    if (!t) return;
    e.preventDefault();
    var art = t.closest(".product");
    var sw = art ? art.querySelector(".color-swatch.is-active") : null;
    abrirVentana(t.getAttribute("data-open"), sw ? sw.getAttribute("data-color") : null);
  });

  /* Elegir un color en la TARJETA: muestra su foto y lo deja marcado (el botón
     Agregar lo lee del color activo). Tocar el color ya marcado lo desmarca y
     vuelve a la portada: la portada es siempre el punto de partida. */
  document.addEventListener("click", function (e) {
    var sw = e.target.closest(".color-swatch[data-color]");
    if (!sw) return;
    var grp = sw.closest(".product-colors"); if (!grp) return;
    var art = sw.closest(".product");
    var img = art ? art.querySelector(".product-media img") : null;
    var yaEstaba = sw.classList.contains("is-active");
    grp.querySelectorAll(".color-swatch").forEach(function (x) { x.classList.remove("is-active"); x.setAttribute("aria-pressed", "false"); });
    if (yaEstaba) {
      if (img && img.getAttribute("data-portada")) {
        ponerFoto(img, img.getAttribute("data-portada"));
        var trig = art.querySelector("[data-open]");
        var p0 = trig ? CATALOGO[trig.getAttribute("data-open")] : null;
        if (p0) img.setAttribute("alt", altDe(p0));
      }
      return;
    }
    sw.classList.add("is-active"); sw.setAttribute("aria-pressed", "true");
    var nueva = sw.getAttribute("data-img");
    if (img && nueva) { ponerFoto(img, nueva); if (sw.getAttribute("data-alt")) img.setAttribute("alt", sw.getAttribute("data-alt")); }
  });

  /* =======================================================
     Carga de datos
     ======================================================= */
  function cargarUno(archivo) {
    return fetch(archivo, { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (data) {
        var list = data && Array.isArray(data.productos) ? data.productos : (Array.isArray(data) ? data : null);
        if (list) datos[archivo] = list;
      })
      .catch(function () {});
  }

  /* Enlace directo a una camiseta: /?camiseta=<id>#felina (lo usan los botones
     "Elegir talla y comprar" de las páginas propias). Abre su ventana una vez. */
  function abrirEnlaceDirecto() {
    if (enlaceDirectoHecho) return;
    enlaceDirectoHecho = true;
    try {
      var id = new URLSearchParams(location.search).get("camiseta");
      if (!id) return;
      if (history.replaceState) history.replaceState(null, "", location.pathname + location.hash);
      if (CATALOGO[id]) setTimeout(function () { abrirVentana(id); }, 80);
    } catch (e) {}
  }
  function cargarUrls() {
    return fetch("data/urls.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (u) { if (u && typeof u === "object") URLS = u; })
      .catch(function () {});
  }

  function cargarImagenes() {
    return fetch("data/imagenes.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (u) { if (u && typeof u === "object") IMGS = u; })
      .catch(function () {});
  }

  function load() {
    try {
      Promise.all(ARCHIVOS.map(function (a) { return cargarUno(a.archivo); }).concat([cargarUrls(), cargarImagenes()]))
        .then(function () { cargaLista = true; renderAll(); })
        .catch(function () {});
      fetch("data/tallas.json", { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (t) { if (t && typeof t === "object") { TALLAS = t; pintarTallas(); } })
        .catch(function () {});
    } catch (e) {}
  }

  /* cart.js puede terminar de cargar los precios después de pintar el catálogo:
     en ese caso hay que rehacer los datos estructurados, y si la ventana está
     abierta, refrescar su precio. */
  document.addEventListener("aym:preciosaplicados", function () {
    var todos = [];
    ARCHIVOS.forEach(function (a) { if (Array.isArray(datos[a.archivo])) todos = todos.concat(datos[a.archivo].filter(function (p) { return p && p.id && p._espacio; })); });
    if (todos.length) renderSeo(todos);
    if (PV && PV.classList.contains("open") && pvActual) pintarPrecio();
    pintarDesde();
  });

  if (document.readyState !== "loading") load();
  else document.addEventListener("DOMContentLoaded", load);
  /* Al cambiar de idioma se repintan las dos cuadrículas; si la ventana está
     abierta, se cierra (su contenido quedaría en el idioma anterior). */
  document.addEventListener("aym:langchange", function () {
    /* Solo si de verdad cambió el idioma y el catálogo ya está completo.
       (Los textos del panel también avisan con este evento, sin cambiar
       de idioma: eso no debe cerrar la ventana ni repintar.) */
    if (!cargaLista || lang() === idiomaPintado) return;
    if (PV && PV.classList.contains("open")) cerrarVentana();
    renderAll();
  });
})();
