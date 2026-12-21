/* ===== Selvadentro · Landing VSL · CONFIGURACIÓN =====
   Lo único que hay que tocar para salir en pauta. */
window.SV_CONFIG = {
  // WhatsApp de ventas, solo dígitos con lada país. Ej: "529841234567"
  whatsapp: "5219994890828",

  // URL del Inbound Webhook de GHL (Automation → Workflow → trigger "Inbound Webhook").
  // Si queda vacío, el lead se manda directo a WhatsApp con su recorrido prellenado.
  webhookUrl: "https://services.leadconnectorhq.com/hooks/crN2IhAuOBAl7D8324yI/webhook-trigger/0cf6ff5c-5391-49c6-ad3c-bffce738c433",

  // ===== Pauta de BROKERS (brokers-es / brokers-en) =====
  // Va a un sistema aparte: NO usa el webhook ni el WhatsApp de arriba.
  // Webhook del workflow exclusivo de brokers (leads solo para Fernando Cordova).
  brokersWebhookUrl: "https://services.leadconnectorhq.com/hooks/crN2IhAuOBAl7D8324yI/webhook-trigger/12f0e553-980c-4a62-b19e-9a687702311d",
  // WhatsApp de Fernando Cordova, solo dígitos con lada. Vacío = se oculta el botón en la página de gracias.
  brokersWhatsapp: "5214777290998",

  // Meta Pixel ID (solo números). Vacío = no se carga.
  metaPixelId: "680727997874671",

   // Microsoft Clarity (mapas de calor y grabaciones). ID del proyecto. Vacío = no se carga.
   clarityId: "zszyeamlyv",

  // Google Ads / GA4: "AW-XXXXXXX" o "G-XXXXXXX". Vacío = no se carga.
  googleTagId: "",
  // Etiqueta de conversión de Google Ads ("AW-XXXX/abcDEF"), se dispara en la página de gracias.
  googleAdsConversion: "",

  // Videos (ruta relativa a la landing). Súbelos a landing/assets/.
  video: { es: "assets/vsl-es.mp4", en: "assets/vsl-en.mp4" },
  poster: { es: "assets/poster-es.jpg", en: "assets/poster-en.jpg" },

  // Aviso de privacidad
  privacyUrl: "https://selvadentro.mx/aviso-de-privacidad"
};
