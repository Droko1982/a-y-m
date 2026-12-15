/* =========================================================
   A&M Universe · medición (Google Analytics 4 + Meta Pixel)
   ---------------------------------------------------------
   · Nada de Google ni de Meta se carga hasta que la persona
     acepta el aviso de cookies (Ley 1581 de 2012: autorización
     previa, expresa e informada). Si rechaza, no se carga nunca.
   · Al aceptar, los dos se cargan en diferido (cuando la página
     ya terminó de cargar), para no frenar la tienda.
   · Los IDs están en js/config.js. Con los valores de ejemplo no
     se carga nada y tampoco sale el aviso.

   Eventos (los envían js/shop.js, js/cart.js y js/whatsapp.js):
     view_item       abrir una camiseta        → Meta ViewContent
     add_to_cart     agregar al carrito        → Meta AddToCart
     begin_checkout  enviar el carrito a WhatsApp
     click_whatsapp  cualquier clic a WhatsApp → Meta Contact
                     (el del carrito           → Meta InitiateCheckout)

   Para probar sin IDs reales: agrega ?debug_medicion=1 a la
   dirección y mira la consola del navegador.
   ========================================================= */
(function () {
  "use strict";

  var CFG = window.AYM_CONFIG || {};
  var GA = String(CFG.GA4_ID || "").trim();
  var PX = String(CFG.META_PIXEL_ID || "").trim();
  if (!/^G-[A-Z0-9]{4,}$/.test(GA) || /^G-X+$/.test(GA)) GA = "";
  if (!/^\d{8,20}$/.test(PX) || /^0+$/.test(PX)) PX = "";

  var CLAVE = "aym-cookies";
  var VERSION = 1;                       // subir si cambia lo que se pide aceptar
  var URL_INICIAL = location.href;       // con los UTM, antes de que otro script limpie la dirección
  var REF_INICIAL = document.referrer || "";
  var DEBUG = /[?&]debug_medicion=1\b/.test(location.search);
  try { if (DEBUG) localStorage.setItem("aym-debug", "1"); else DEBUG = localStorage.getItem("aym-debug") === "1"; } catch (e) {}

  var cola = [];
  var cargado = false;

  function log() {
    if (!DEBUG || !window.console) return;
    var a = Array.prototype.slice.call(arguments); a.unshift("[medición]");
    console.info.apply(console, a);
  }
  function hayAlgo() { return !!(GA || PX); }

  /* ---------- Decisión guardada ---------- */
  function decision() {
    try {
      var d = JSON.parse(localStorage.getItem(CLAVE) || "null");
      return d && d.v === VERSION ? d.decision : null;
    } catch (e) { return null; }
  }
  function guardarDecision(si) {
    try { localStorage.setItem(CLAVE, JSON.stringify({ v: VERSION, decision: si ? "si" : "no", fecha: new Date().toISOString() })); } catch (e) {}
  }

  /* ---------- Cargar Google y Meta ---------- */
  function cargarScript(src) {
    var s = document.createElement("script");
    s.async = true; s.src = src;
    document.head.appendChild(s);
  }
  function cargar() {
    if (cargado || !hayAlgo()) return;
    cargado = true;
    if (GA) {
      window.dataLayer = window.dataLayer || [];
      window.gtag = function () { window.dataLayer.push(arguments); };
      window["ga-disable-" + GA] = false;
      window.gtag("js", new Date());
      window.gtag("config", GA, { page_location: URL_INICIAL, page_referrer: REF_INICIAL });
      cargarScript("https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(GA));
    }
    if (PX) {
      /* Código estándar de Meta, sin el <noscript> (sin JS no hay consentimiento) */
      (function (f, b, e, v, n, t, s) {
        if (f.fbq) return; n = f.fbq = function () { n.callMethod ? n.callMethod.apply(n, arguments) : n.queue.push(arguments); };
        if (!f._fbq) f._fbq = n; n.push = n; n.loaded = !0; n.version = "2.0"; n.queue = [];
        t = b.createElement(e); t.async = !0; t.src = v; s = b.getElementsByTagName(e)[0]; s.parentNode.insertBefore(t, s);
      })(window, document, "script", "https://connect.facebook.net/en_US/fbevents.js");
      window.fbq("consent", "grant");
      window.fbq("init", PX);
      window.fbq("track", "PageView");
    }
    log("Google Analytics y Meta cargados", { GA: GA || "—", Pixel: PX || "—" });
    var pend = cola; cola = [];
    pend.forEach(function (ev) { enviar(ev[0], ev[1]); });
  }
  /* Diferido: después de que la página terminó de cargar y está quieta */
  function cargarDiferido() {
    var ir = function () { (window.requestIdleCallback || function (f) { setTimeout(f, 1) })(cargar, { timeout: 3000 }); };
    if (document.readyState === "complete") ir(); else window.addEventListener("load", ir);
  }

  /* Al retirar el permiso: se apaga el envío y se borran sus cookies */
  function apagar() {
    if (GA) window["ga-disable-" + GA] = true;
    if (window.fbq) try { window.fbq("consent", "revoke"); } catch (e) {}
    var dominio = location.hostname.replace(/^www\./, "");
    document.cookie.split(";").forEach(function (c) {
      var n = c.split("=")[0].trim();
      if (/^(_ga|_gid|_gat|_fbp|_fbc)/.test(n)) {
        ["", "; domain=" + dominio, "; domain=." + dominio].forEach(function (d) {
          document.cookie = n + "=; expires=Thu, 01 Jan 1970 00:00:00 GMT; path=/" + d;
        });
      }
    });
    cola = [];
  }

  /* ---------- Envío de eventos ---------- */
  function ids(items) { return (items || []).map(function (i) { return i.item_id; }); }
  function enviar(nombre, d) {
    d = d || {};
    var valor = Math.round(Number(d.valor) || 0);
    if (GA && window.gtag) {
      var pGA;
      if (nombre === "click_whatsapp") {
        pGA = { origen: d.origen || "", producto: d.producto || "", valor: valor, value: valor, currency: "COP",
                canal: d.canal || "", utm_source: d.utm_source || "", utm_medium: d.utm_medium || "", utm_campaign: d.utm_campaign || "" };
      } else if (nombre === "page_view") {
        pGA = d;
      } else {
        pGA = { currency: "COP", value: valor, items: d.items || [] };
        if (d.pedido) pGA.transaction_id = d.pedido;
      }
      window.gtag("event", nombre, pGA);
    }
    if (PX && window.fbq) {
      var base = { value: valor, currency: "COP", content_ids: ids(d.items), content_type: "product" };
      if (nombre === "view_item") window.fbq("track", "ViewContent", Object.assign({ content_name: (d.items && d.items[0] && d.items[0].item_name) || "" }, base));
      else if (nombre === "add_to_cart") window.fbq("track", "AddToCart", base);
      else if (nombre === "click_whatsapp" && d.origen === "CARRITO") {
        window.fbq("track", "InitiateCheckout", Object.assign({ num_items: (d.items || []).reduce(function (s, i) { return s + (i.quantity || 0); }, 0) }, base));
      } else if (nombre === "click_whatsapp") {
        window.fbq("track", "Contact", { content_name: d.producto || d.origen || "", value: valor, currency: "COP" });
      }
    }
  }

  function evento(nombre, datos) {
    log(nombre, datos || {});
    if (!hayAlgo() || decision() === "no") return;
    if (!cargado) { if (cola.length < 30) cola.push([nombre, datos]); return; }
    enviar(nombre, datos);
  }

  /* Cada "página" de la tienda (#oceano, #faq…) cuenta como una vista */
  var primeraVista = true;
  document.addEventListener("aym:viewchange", function (e) {
    if (primeraVista) { primeraVista = false; return; } // la primera ya la cuenta GA al cargar
    var vista = e && e.detail ? String(e.detail) : "";
    evento("page_view", { page_location: location.origin + location.pathname + "#" + vista, page_title: document.title + " · " + vista });
  });

  /* ---------- Aviso de cookies ---------- */
  var banner = null;
  function mostrarAviso() {
    if (!banner) {
      banner = document.createElement("div");
      banner.className = "cookie-banner";
      banner.setAttribute("role", "region");
      banner.setAttribute("aria-label", "Aviso de cookies");
      banner.innerHTML =
        '<p class="cookie-txt"><strong>¿Nos dejas medir tu visita?</strong> Solo si aceptas, usamos cookies de ' +
        'Google Analytics y Meta para saber qué camisetas gustan más. Puedes cambiarlo en «Cookies», al final de la página. ' +
        '<a href="/politicas.html#cookies">Más información (Ley 1581 de 2012)</a></p>' +
        '<div class="cookie-btns">' +
          '<button type="button" class="btn btn-ghost cookie-no">Rechazar</button>' +
          '<button type="button" class="btn btn-primary cookie-si">Aceptar</button>' +
        '</div>';
      document.body.appendChild(banner);
      banner.querySelector(".cookie-si").addEventListener("click", function () {
        guardarDecision(true); ocultarAviso(); cargar();
      });
      banner.querySelector(".cookie-no").addEventListener("click", function () {
        guardarDecision(false); ocultarAviso(); apagar();
      });
    }
    banner.hidden = false;
    document.body.classList.add("cookies-abierto");
  }
  function ocultarAviso() {
    if (banner) banner.hidden = true;
    document.body.classList.remove("cookies-abierto");
  }

  /* Enlaces "Cookies" (pie de página) para cambiar la decisión */
  document.addEventListener("click", function (e) {
    var a = e.target.closest && e.target.closest("[data-cookies]");
    if (!a) return;
    e.preventDefault();
    if (hayAlgo()) mostrarAviso();
  });

  function iniciar() {
    var d = decision();
    if (d === "si") cargarDiferido();
    else if (d === null && hayAlgo()) {
      /* El aviso aparece cuando la página ya se ve, para no frenar la carga */
      var ver = function () { setTimeout(mostrarAviso, 600); };
      if (document.readyState === "complete") ver(); else window.addEventListener("load", ver);
    }
    /* Sin IDs configurados no hay nada que autorizar: se oculta el enlace "Cookies" */
    if (!hayAlgo()) document.querySelectorAll("[data-cookies]").forEach(function (a) {
      var li = a.closest("[data-cookies-caja]") || a; li.hidden = true;
    });
  }
  if (document.readyState !== "loading") iniciar();
  else document.addEventListener("DOMContentLoaded", iniciar);

  window.AYM_MEDIR = {
    evento: evento,
    preferencias: function () { if (hayAlgo()) mostrarAviso(); },
    estado: function () { return { ga: GA, pixel: PX, decision: decision(), cargado: cargado }; }
  };
})();
