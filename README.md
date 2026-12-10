# Landing VSL · Recorrido Tulum

Estática (HTML/CSS/JS), sin build. Se publica la carpeta `landing/` tal cual.

| Página | Archivo |
|---|---|
| Landing ES | `index.html` |
| Gracias ES (conversión) | `gracias.html` |
| Landing EN | `en/index.html` |
| Thanks EN (conversión) | `en/thanks.html` |

Todo lo configurable vive en `config.js`: WhatsApp, webhook de GHL, Meta Pixel,
Google Ads y rutas de video.

- **Video:** `assets/vsl-es.mp4`, `assets/vsl-en.mp4`, `assets/poster.jpg`.
  Arranca en silencio (autoplay); el botón activa el sonido.
- **Leads:** el formulario hace POST JSON al Inbound Webhook de GHL con
  nombre, teléfono, email, fecha/hora del recorrido, personas, punto de
  encuentro, residencia, presupuesto y UTMs / fbclid / gclid.
- **Conversión:** `Lead` y `Schedule` (Meta) + `generate_lead` y la conversión
  de Google Ads se disparan en la página de gracias, una vez por lead.
