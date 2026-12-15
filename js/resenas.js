/* =========================================================
   A&M Universe · reseñas de clientes
   Lee data/resenas.json y pinta la sección #resenas de la portada.
   TODO(reseñas): agregar SOLO reseñas REALES, con permiso de la
   clienta. Formato de cada una:
     { "nombre": "Laura M.", "ciudad": "Armenia", "estrellas": 5,
       "texto": "…", "camiseta": "Calma Salvaje", "fecha": "2026-12" }
   Con la lista vacía la sección queda oculta (nunca se inventan).
   ========================================================= */
(function () {
  "use strict";
  function esc(v) {
    return String(v == null ? "" : v).replace(/&/g, "&amp;").replace(/</g, "&lt;")
      .replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
  }
  function pintar(lista) {
    var sec = document.getElementById("resenas"), grid = document.getElementById("resenas-grid");
    if (!sec || !grid) return;
    var validas = (Array.isArray(lista) ? lista : []).filter(function (r) {
      return r && typeof r.texto === "string" && r.texto.trim() && typeof r.nombre === "string" && r.nombre.trim();
    });
    if (!validas.length) { sec.hidden = true; return; }
    grid.innerHTML = validas.map(function (r) {
      var n = Math.max(0, Math.min(5, Math.round(Number(r.estrellas) || 0)));
      return '<figure class="resena">' +
        (n ? '<p class="resena-estrellas" aria-label="' + n + ' de 5 estrellas">' + "★★★★★".slice(0, n) + '<span aria-hidden="true">' + "★★★★★".slice(n) + '</span></p>' : '') +
        '<blockquote>' + esc(r.texto.trim()) + '</blockquote>' +
        '<figcaption><strong>' + esc(r.nombre.trim()) + '</strong>' + (r.ciudad ? ' · ' + esc(r.ciudad) : '') +
          (r.camiseta ? '<span class="resena-prenda">' + esc(r.camiseta) + '</span>' : '') + '</figcaption>' +
      '</figure>';
    }).join("");
    sec.hidden = false;
  }
  function load() {
    if (!document.getElementById("resenas")) return;
    fetch("data/resenas.json", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) { pintar(d && d.resenas); })
      .catch(function () {});
  }
  if (document.readyState !== "loading") load();
  else document.addEventListener("DOMContentLoaded", load);
})();
