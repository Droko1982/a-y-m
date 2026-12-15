/* =========================================================
   A&M Universe · enlaces de WhatsApp con rastreo de origen
   ---------------------------------------------------------
   TODOS los enlaces a WhatsApp del sitio salen de aquí:
   buildWhatsAppLink({ origen, producto, talla, fit, color, carrito })

   Cada mensaje termina con una referencia corta para saber de
   dónde vino la persona:

       — Ref: WEB-CARRITO-IG-navidad #K7P2Q
              │   │       │  │        └ código de esta visita (5)
              │   │       │  └ utm_campaign (si hay, máx. 12)
              │   │       └ canal: utm_source / fbclid / gclid
              │   └ sección donde hizo clic
              └ vino de la página web

   En el HTML los enlaces se marcan así (sin número escrito):
       <a data-wa="HEADER" href="#contacto">…</a>
   y este archivo les pone la dirección correcta. Al hacer clic se
   recalcula (carrito, talla elegida…) y se registra el evento
   click_whatsapp en la medición (js/medicion.js).
   ========================================================= */
(function () {
  "use strict";

  var CFG = window.AYM_CONFIG || {};
  var NUMERO = String(CFG.WHATSAPP || "573215799683").replace(/\D/g, "");
  var DIAS = Number(CFG.DIAS_ORIGEN) > 0 ? Number(CFG.DIAS_ORIGEN) : 30;
  var CLAVE_ORIGEN = "aym-origen";   // localStorage: primer contacto con campaña
  var CLAVE_VISITA = "aym-visita";   // sessionStorage: código de esta visita

  /* Secciones desde donde se puede escribir */
  var ORIGENES = ["HEADER", "HERO", "FLOTANTE", "PRODUCTO", "CARRITO", "FAQ", "CONTACTO",
    "OCEANO", "FELINA", "ESENCIALES", "IMPACTO", "PIE", "GUIA", "LINKS", "404", "PEDIDO"];

  /* utm_source conocidos → canal corto. Cualquier otro valor se muestra tal
     cual, en mayúsculas y sin espacios (whatsapp → WHATSAPP, qr → QR). */
  var CANALES = { instagram: "IG", ig: "IG", facebook: "FB", fb: "FB", tiktok: "TIKTOK", google: "GOOGLE" };

  /* ---------- Utilidades ---------- */
  function sinTildes(s) { return String(s == null ? "" : s).normalize("NFD").replace(/[̀-ͯ]/g, ""); }
  function leer(store, k) { try { return window[store].getItem(k); } catch (e) { return null; } }
  function guardar(store, k, v) { try { window[store].setItem(k, v); } catch (e) {} }
  function pesos(n) { return "$" + String(Math.round(Number(n) || 0)).replace(/\B(?=(\d{3})+(?!\d))/g, "."); }
  /* encodeURIComponent falla con emojis partidos (un solo "surrogate"): se quitan */
  function codificar(t) {
    try { return encodeURIComponent(t); }
    catch (e) { return encodeURIComponent(String(t).replace(/[\uD800-\uDFFF]/g, "")); }
  }

  /* ---------- Origen de la visita (primer contacto, 30 días) ---------- */
  function paramsDeLaUrl() {
    var q;
    try { q = new URLSearchParams(location.search); } catch (e) { return null; }
    var o = {
      source: (q.get("utm_source") || "").trim(),
      medium: (q.get("utm_medium") || "").trim(),
      campaign: (q.get("utm_campaign") || "").trim(),
      content: (q.get("utm_content") || "").trim(),
      term: (q.get("utm_term") || "").trim(),
      fbclid: !!q.get("fbclid"),
      gclid: !!q.get("gclid")
    };
    return o.source || o.fbclid || o.gclid ? o : null;
  }

  /* Se lee UNA vez, al cargar, antes de que otro script limpie la dirección.
     Solo se guarda una visita que trae campaña; una visita directa no borra
     ni reemplaza la campaña con la que la persona llegó antes. */
  var ORIGEN = (function () {
    var ahora = Date.now(), previo = null;
    try { previo = JSON.parse(leer("localStorage", CLAVE_ORIGEN) || "null"); } catch (e) { previo = null; }
    var vigente = previo && previo.ts && ahora - previo.ts < DIAS * 864e5 ? previo : null;
    if (vigente) return vigente;
    var nuevo = paramsDeLaUrl();
    if (nuevo) { nuevo.ts = ahora; guardar("localStorage", CLAVE_ORIGEN, JSON.stringify(nuevo)); return nuevo; }
    return {};
  })();

  function canal() {
    var s = String(ORIGEN.source || "").trim().toLowerCase();
    if (s) return CANALES[s] || sinTildes(s).toUpperCase().replace(/[^A-Z0-9_]/g, "").slice(0, 16) || "OTRO";
    if (ORIGEN.fbclid) return "FB";
    if (ORIGEN.gclid) return "GOOGLE";
    return "DIRECTO";
  }
  function campanaCorta() {
    return sinTildes(ORIGEN.campaign || "").toLowerCase().replace(/\s+/g, "").replace(/[^a-z0-9_-]/g, "").slice(0, 12);
  }

  /* Código corto de la visita (sin 0/O ni 1/I para que no se confundan al leerlo) */
  var codigo = (function () {
    var hecho = leer("sessionStorage", CLAVE_VISITA);
    if (hecho && /^[A-Z0-9]{5}$/.test(hecho)) return hecho;
    var abc = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789", out = "", n = new Uint8Array(5);
    try { crypto.getRandomValues(n); } catch (e) { for (var j = 0; j < 5; j++) n[j] = Math.floor(Math.random() * 256); }
    for (var i = 0; i < 5; i++) out += abc[n[i] % abc.length];
    guardar("sessionStorage", CLAVE_VISITA, out);
    return out;
  })();

  function normalizarOrigen(o) {
    var v = sinTildes(o || "").toUpperCase().replace(/[^A-Z0-9]/g, "");
    return v || "WEB";
  }
  function referencia(origen) {
    var c = campanaCorta();
    return "Ref: WEB-" + normalizarOrigen(origen) + "-" + canal() + (c ? "-" + c : "") + " #" + codigo;
  }
  function fecha() {
    var d = new Date();
    return d.getFullYear() + String(d.getMonth() + 1).padStart(2, "0") + String(d.getDate()).padStart(2, "0");
  }
  function numeroPedido() { return "AYM-" + fecha() + "-" + codigo; }

  /* ---------- Mensajes ---------- */
  var GENERAL = "¡Hola! Vengo de su página web y quiero información sobre las camisetas.";
  var GENERAL_POR_ORIGEN = {
    OCEANO: "¡Hola! Vengo de su página web y quiero información sobre las camisetas de la colección Océano.",
    FELINA: "¡Hola! Vengo de su página web y quiero información sobre las camisetas de la colección Felina.",
    ESENCIALES: "¡Hola! Vengo de su página web y quiero información sobre las camisetas Esenciales.",
    GUIA: "¡Hola! Vengo de su página web y quiero ayuda para elegir mi talla.",
    FAQ: "¡Hola! Vengo de su página web y tengo una pregunta sobre las camisetas."
  };

  function nombreDe(producto) {
    if (!producto) return "";
    return String(typeof producto === "object" ? (producto.nombre || "") : producto).trim();
  }

  function mensajeProducto(o) {
    var nombre = nombreDe(o.producto);
    var det = [o.fit, o.talla ? "talla " + o.talla : "", o.color ? "color " + o.color : ""]
      .filter(function (x) { return x && String(x).trim(); }).join(", ");
    var base = "¡Hola A&M Universe! 🐱 Vi en su página web la camiseta " + nombre + (det ? " (" + det + ")" : "");
    return o.agotada ? base + " y está agotada. ¿Me avisan cuando vuelva?" : base + " y quiero comprarla.";
  }

  /* carrito = { items: [{ nombre, detalle, qty, subtotal }], total, cantidad } */
  function mensajeCarrito(c) {
    var lineas = c.items.map(function (i) {
      return "• " + i.qty + "× " + i.nombre + (i.detalle ? " (" + i.detalle + ")" : "") + " — " + pesos(i.subtotal);
    });
    var n = c.cantidad || c.items.reduce(function (s, i) { return s + (i.qty || 0); }, 0);
    return "¡Hola A&M Universe! 🐱 Vengo de su página web y quiero hacer este pedido:\n\n" +
      "🧾 Pedido " + numeroPedido() + "\n" +
      lineas.join("\n") + "\n\n" +
      n + (n === 1 ? " prenda" : " prendas") + " · Total productos: " + pesos(c.total) + "\n" +
      "Envío: a coordinar según tu ciudad\n\n" +
      "📦 Para el envío les comparto:\n" +
      "Nombre: \nCiudad: \nDirección: ";
  }

  function cuerpo(o) {
    if (o.mensaje) return String(o.mensaje);
    if (o.carrito && Array.isArray(o.carrito.items) && o.carrito.items.length) return mensajeCarrito(o.carrito);
    if (nombreDe(o.producto)) return mensajeProducto(o);
    return GENERAL_POR_ORIGEN[normalizarOrigen(o.origen)] || GENERAL;
  }

  /* La función principal: devuelve la dirección completa de WhatsApp */
  function buildWhatsAppLink(opciones) {
    var o = opciones || {};
    var texto = cuerpo(o) + "\n\n— " + referencia(o.origen);
    return "https://wa.me/" + NUMERO + "?text=" + codificar(texto);
  }

  /* ---------- Enlaces marcados con data-wa ---------- */
  function contexto(a) {
    var origen = a.getAttribute("data-wa") || "WEB";
    var o = { origen: origen };
    if (normalizarOrigen(origen) === "CARRITO" && window.AYM_CART && typeof window.AYM_CART.pedido === "function") {
      o.carrito = window.AYM_CART.pedido();
    }
    var prod = a.getAttribute("data-wa-producto");
    if (prod) {
      o.producto = prod;
      o.fit = a.getAttribute("data-wa-fit") || "";
      o.talla = a.getAttribute("data-wa-talla") || "";
      o.color = a.getAttribute("data-wa-color") || "";
      o.agotada = a.getAttribute("data-wa-agotada") === "1";
    }
    return o;
  }
  function pintarEnlace(a) {
    try { a.setAttribute("href", buildWhatsAppLink(contexto(a))); } catch (e) {}
    if (!a.getAttribute("target")) a.setAttribute("target", "_blank");
    if (!a.getAttribute("rel")) a.setAttribute("rel", "noopener");
  }
  function pintar(raiz) {
    var lista = (raiz || document).querySelectorAll("a[data-wa]");
    for (var i = 0; i < lista.length; i++) pintarEnlace(lista[i]);
  }

  /* Al tocar o pasar el mouse se actualiza (así "copiar enlace" también sirve) */
  function alApuntar(e) {
    var a = e.target && e.target.closest ? e.target.closest("a[data-wa]") : null;
    if (a) pintarEnlace(a);
  }
  document.addEventListener("pointerdown", alApuntar, true);
  document.addEventListener("focusin", alApuntar, true);

  /* Clic: dirección al día + evento de medición. Si otro script canceló el
     clic (p. ej. el carrito con un color sin elegir), no se cuenta. */
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest ? e.target.closest("a[data-wa]") : null;
    if (!a) return;
    if (e.defaultPrevented) return;
    var o = contexto(a);
    a.setAttribute("href", buildWhatsAppLink(o));
    var origen = normalizarOrigen(o.origen);
    var valor = 0, producto = nombreDe(o.producto);
    if (o.carrito && o.carrito.items && o.carrito.items.length) { valor = o.carrito.total || 0; producto = "carrito"; }
    else if (a.getAttribute("data-wa-valor")) valor = Number(a.getAttribute("data-wa-valor")) || 0;
    var M = window.AYM_MEDIR;
    if (!M || typeof M.evento !== "function") return;
    if (origen === "CARRITO" && o.carrito && o.carrito.items && o.carrito.items.length) {
      M.evento("begin_checkout", { valor: valor, items: o.carrito.analitica || [], pedido: numeroPedido() });
    }
    M.evento("click_whatsapp", {
      origen: origen,
      producto: producto || "",
      valor: valor,
      canal: canal(),
      utm_source: ORIGEN.source || "",
      utm_medium: ORIGEN.medium || "",
      utm_campaign: ORIGEN.campaign || "",
      items: (o.carrito && o.carrito.analitica) || []
    });
  });

  if (document.readyState !== "loading") pintar();
  else document.addEventListener("DOMContentLoaded", function () { pintar(); });

  /* ---------- API ---------- */
  window.buildWhatsAppLink = buildWhatsAppLink;
  window.AYM_WA = {
    link: buildWhatsAppLink,
    pintar: pintar,
    referencia: referencia,
    numeroPedido: numeroPedido,
    codigo: function () { return codigo; },
    canal: canal,
    origen: function () {
      return { source: ORIGEN.source || "", medium: ORIGEN.medium || "", campaign: ORIGEN.campaign || "",
               content: ORIGEN.content || "", term: ORIGEN.term || "", canal: canal() };
    },
    numero: NUMERO,
    origenes: ORIGENES.slice()
  };
})();
