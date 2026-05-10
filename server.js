// ============================================================
// server.js — Servidor Express principal
// ============================================================
require("dotenv").config();

const express = require("express");
const cors    = require("cors");
const path    = require("path");
const qrcode  = require("qrcode");

const { initDB }      = require("./database");
const { enviarEmail } = require("./mailer");

const app  = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

function obtenerIP(req) {
  return (
    req.headers["x-forwarded-for"]?.split(",")[0].trim() ||
    req.socket?.remoteAddress ||
    "desconocida"
  );
}

// ── Arrancar DB y luego el servidor ─────────────────────────
initDB().then(({ insertar, obtenerTodos }) => {

  // POST /guardar
  app.post("/guardar", async (req, res) => {
    const { latitud, longitud, precision_m } = req.body;

    if (latitud === undefined || longitud === undefined) {
      return res.status(400).json({ ok: false, error: "Faltan latitud y longitud" });
    }

    const lat = parseFloat(latitud);
    const lon = parseFloat(longitud);
    if (isNaN(lat) || isNaN(lon)) {
      return res.status(400).json({ ok: false, error: "Coordenadas inválidas" });
    }

    const ip         = obtenerIP(req);
    const user_agent = req.headers["user-agent"] || null;
    const fecha_hora = new Date().toLocaleString("es-AR", {
      timeZone: "America/Argentina/Mendoza",
      day: "2-digit", month: "2-digit", year: "numeric",
      hour: "2-digit", minute: "2-digit", second: "2-digit",
    });

    const registro = { latitud: lat, longitud: lon, precision_m: precision_m ? parseFloat(precision_m) : null, ip, user_agent, fecha_hora };

    try {
      const resultado = insertar(registro);
      console.log(`[DB] Guardado ID ${resultado.lastInsertRowid} | IP: ${ip}`);

      enviarEmail(registro).catch((err) =>
        console.error("[email] Error:", err.message)
      );

      return res.json({ ok: true, mensaje: "¡Ubicación guardada!", id: resultado.lastInsertRowid });
    } catch (err) {
      console.error("[DB] Error:", err.message);
      return res.status(500).json({ ok: false, error: "Error interno" });
    }
  });

  // GET /datos
  app.get("/datos", (req, res) => {
    try {
      const registros = obtenerTodos();
      return res.json({ ok: true, total: registros.length, registros });
    } catch (err) {
      return res.status(500).json({ ok: false, error: "Error al leer DB" });
    }
  });

  // GET /qr
  app.get("/qr", async (req, res) => {
    const url = process.env.BASE_URL || `http://localhost:${PORT}`;
    try {
      const png = await qrcode.toBuffer(url, {
        errorCorrectionLevel: "H", margin: 2,
        color: { dark: "#1a1a2e", light: "#ffffff" },
      });
      res.setHeader("Content-Type", "image/png");
      res.send(png);
    } catch (err) {
      res.status(500).send("Error generando QR");
    }
  });

  // GET /panel
  app.get("/panel", (req, res) => {
    res.sendFile(path.join(__dirname, "public", "panel.html"));
  });

  app.listen(PORT, () => {
    const base = process.env.BASE_URL || `http://localhost:${PORT}`;
    console.log("=".repeat(50));
    console.log(`  🚀 Servidor corriendo en puerto ${PORT}`);
    console.log(`  🌐 Frontend  → ${base}`);
    console.log(`  🔒 Panel     → ${base}/panel`);
    console.log(`  📸 QR Code   → ${base}/qr`);
    console.log(`  📦 API datos → ${base}/datos`);
    console.log("=".repeat(50));
  });

}).catch((err) => {
  console.error("Error al iniciar la base de datos:", err);
  process.exit(1);
});
