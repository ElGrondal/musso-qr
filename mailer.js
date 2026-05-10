// ============================================================
// mailer.js — Envío de emails con Resend API
// ============================================================
require("dotenv").config();
const { Resend } = require("resend");

const resend = new Resend(process.env.RESEND_API_KEY);

async function enviarEmail(datos) {
  const { latitud, longitud, precision_m, ip, fecha_hora, user_agent } = datos;
  const googleMapsUrl = `https://www.google.com/maps?q=${latitud},${longitud}`;

  const html = `
    <!DOCTYPE html>
    <html lang="es">
    <head>
      <meta charset="UTF-8">
      <style>
        body { font-family: 'Segoe UI', Arial, sans-serif; background: #fdf6ec; margin: 0; padding: 20px; }
        .card { background: white; border-radius: 12px; max-width: 560px; margin: auto;
                box-shadow: 0 4px 20px rgba(0,0,0,0.1); overflow: hidden; }
        .header { background: #e07b39; padding: 28px; text-align: center; }
        .header h1 { color: white; margin: 0 0 6px; font-size: 22px; }
        .header p  { color: rgba(255,255,255,0.85); margin: 0; font-size: 13px; }
        .body { padding: 28px; }
        .row  { display: flex; justify-content: space-between; padding: 12px 0;
                border-bottom: 1px solid #f0e8dc; font-size: 14px; }
        .row:last-child { border-bottom: none; }
        .label { color: #8a6a52; font-weight: 700; font-size: 11px;
                 letter-spacing: 1px; text-transform: uppercase; }
        .value { color: #2c1a0e; font-weight: 500; text-align: right; max-width: 60%; word-break: break-all; }
        .map-btn { display: block; text-align: center; margin: 24px 0 8px;
                   background: #e07b39; color: white; padding: 14px 24px;
                   border-radius: 8px; text-decoration: none; font-weight: 700; font-size: 15px; }
        .footer { background: #fdf6ec; padding: 16px 28px; text-align: center;
                  font-size: 11px; color: #8a6a52; border-top: 1px solid #e8d5bc; }
      </style>
    </head>
    <body>
      <div class="card">
        <div class="header">
          <h1>🐾 Alguien encontró a Musso</h1>
          <p>Se escaneó el collar QR y se compartió la ubicación</p>
        </div>
        <div class="body">
          <div class="row">
            <span class="label">📅 Fecha y Hora</span>
            <span class="value">${fecha_hora}</span>
          </div>
          <div class="row">
            <span class="label">🌐 IP</span>
            <span class="value">${ip || "No disponible"}</span>
          </div>
          <div class="row">
            <span class="label">📐 Latitud</span>
            <span class="value">${latitud}</span>
          </div>
          <div class="row">
            <span class="label">📐 Longitud</span>
            <span class="value">${longitud}</span>
          </div>
          <div class="row">
            <span class="label">🎯 Precisión</span>
            <span class="value">${precision_m ? `±${Math.round(precision_m)} metros` : "N/D"}</span>
          </div>
          <a href="${googleMapsUrl}" class="map-btn">🗺️ Ver en Google Maps</a>
        </div>
        <div class="footer">Collar inteligente de Musso ❤️</div>
      </div>
    </body>
    </html>
  `;

  const { data, error } = await resend.emails.send({
    from: "Musso QR <onboarding@resend.dev>",
    to: process.env.EMAIL_DESTINO,
    subject: `🐾 ¡Alguien encontró a Musso! — ${fecha_hora}`,
    html,
  });

  if (error) throw new Error(error.message);
  console.log(`[email] Enviado OK → ${data.id}`);
  return data;
}

module.exports = { enviarEmail };
