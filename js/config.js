/* =========================================================
   A&M Universe · configuración general del sitio
   ---------------------------------------------------------
   Lo único que hay que llenar a mano para la medición:

   GA4_ID         → Google Analytics 4. Se encuentra en
                    analytics.google.com → Administrar → Flujos de
                    datos → Web. Empieza por "G-".
   META_PIXEL_ID  → Meta (Facebook/Instagram) Pixel. Se encuentra en
                    business.facebook.com → Administrador de eventos.
                    Es un número de 15 o 16 dígitos.

   Mientras tengan el valor de ejemplo, NO se carga nada de
   Google ni de Meta y tampoco aparece el aviso de cookies.
   ========================================================= */
window.AYM_CONFIG = {
  /* Número de WhatsApp de la tienda: código de país + número, sin + ni espacios.
     Todos los enlaces de WhatsApp del sitio salen de aquí (js/whatsapp.js), y el
     generador de páginas (herramientas/seo/generar.js) también lo lee de aquí. */
  WHATSAPP: "573215799683",

  GA4_ID: "G-XXXXXXXXXX",
  META_PIXEL_ID: "000000000000000",

  /* Pesos de cada camiseta que se apartan para los animales (contador de
     Impacto y señales de confianza junto al botón de compra). */
  APORTE_POR_CAMISETA: 1000,

  /* Días que se recuerda la campaña con la que llegó cada visitante
     (primer contacto) para la referencia de WhatsApp. */
  DIAS_ORIGEN: 30
};
