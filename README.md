# 📍 QR Location Tracker

Sistema de tarjeta de contacto digital con captura de ubicación vía código QR.

---

## 🗂️ Estructura de archivos

```
qr-location-tracker/
├── server.js          ← Servidor Express (punto de entrada)
├── database.js        ← Conexión y helpers SQLite
├── mailer.js          ← Envío de emails con Nodemailer
├── package.json       ← Dependencias npm
├── .env.example       ← Plantilla de variables de entorno
├── .gitignore
└── public/
    ├── index.html     ← Tarjeta de contacto (frontend)
    └── panel.html     ← Panel de administración
```

---

## 🚀 Instalación paso a paso

### 1. Requisitos previos
- Node.js v18 o superior → https://nodejs.org
- Cuenta de Gmail con verificación en 2 pasos activada

### 2. Clonar / descargar el proyecto

```bash
git clone <url-del-repo>
cd qr-location-tracker
```

### 3. Instalar dependencias

```bash
npm install
```

### 4. Configurar variables de entorno

```bash
# Copiar el archivo de ejemplo
cp .env.example .env

# Editar con tus datos
nano .env   # o usar cualquier editor de texto
```

Completar en `.env`:

| Variable         | Descripción |
|-----------------|-------------|
| `NOMBRE`        | Tu nombre completo |
| `CARGO`         | Tu cargo / profesión |
| `EMAIL_CONTACTO`| Tu email público |
| `TELEFONO`      | Tu teléfono |
| `GMAIL_USER`    | Tu cuenta Gmail (ej: yo@gmail.com) |
| `GMAIL_PASS`    | Contraseña de aplicación (ver más abajo) |
| `EMAIL_DESTINO` | Dónde recibir las notificaciones |
| `BASE_URL`      | URL pública del servidor (ej: https://xxx.ngrok.io) |

### 5. Obtener contraseña de aplicación de Gmail

1. Ir a https://myaccount.google.com/security
2. Activar **Verificación en 2 pasos** si no está activa
3. Buscar **"Contraseñas de aplicaciones"**
4. Crear una nueva para "Correo" / "Otro (nombre personalizado)"
5. Copiar las 16 letras generadas → pegar en `GMAIL_PASS`

### 6. Iniciar el servidor

```bash
# Modo producción
npm start

# Modo desarrollo (con auto-restart)
npm run dev
```

Deberías ver:
```
==================================================
  🚀 Servidor corriendo en puerto 3000
  🌐 Frontend  → http://localhost:3000
  🔒 Panel     → http://localhost:3000/panel
  📸 QR Code   → http://localhost:3000/qr
  📦 API datos → http://localhost:3000/datos
==================================================
```

### 7. Personalizar la tarjeta de contacto

Editar `public/index.html` y reemplazar:
- `Tu Nombre` → tu nombre real
- `tu@email.com` → tu email
- `+54 261 000-0000` → tu teléfono
- Los links de LinkedIn, GitHub, etc.
- El emoji del avatar (línea con `👤`)

---

## 🌍 Exponer al público con ngrok (para el QR)

Para que el QR funcione desde cualquier dispositivo, el servidor debe ser accesible desde Internet.

```bash
# Instalar ngrok (https://ngrok.com)
npm install -g ngrok

# En otra terminal, mientras el servidor corre:
ngrok http 3000
```

ngrok te dará una URL tipo `https://xxxx.ngrok-free.app`.

Actualizar `.env`:
```
BASE_URL=https://xxxx.ngrok-free.app
```

Reiniciar el servidor y acceder a `http://localhost:3000/qr` para descargar el QR actualizado.

---

## 📡 Endpoints API

| Método | URL       | Descripción |
|--------|-----------|-------------|
| GET    | `/`       | Tarjeta de contacto (frontend) |
| GET    | `/panel`  | Panel de administración |
| GET    | `/qr`     | Imagen PNG del código QR |
| GET    | `/datos`  | JSON con todos los registros |
| POST   | `/guardar`| Guardar ubicación (usado por el frontend) |

### POST /guardar — Body esperado:
```json
{
  "latitud": -32.8908,
  "longitud": -68.8272,
  "precision_m": 15.5
}
```

### GET /datos — Respuesta:
```json
{
  "ok": true,
  "total": 3,
  "registros": [
    {
      "id": 1,
      "latitud": -32.8908,
      "longitud": -68.8272,
      "precision_m": 15.5,
      "ip": "200.x.x.x",
      "user_agent": "Mozilla/5.0...",
      "fecha_hora": "15/04/2025, 14:32:10",
      "creado_en": "2025-04-15 14:32:10"
    }
  ]
}
```

---

## 🔒 Notas de privacidad

- La página explica claramente al usuario que se capturará su ubicación
- El navegador siempre pide permiso explícito antes de compartir GPS
- Los datos se guardan localmente en `registros.db` (SQLite)
- No se comparte información con terceros

---

## 📦 Dependencias usadas

| Paquete         | Uso |
|----------------|-----|
| express         | Servidor HTTP |
| better-sqlite3  | Base de datos SQLite |
| nodemailer      | Envío de emails |
| dotenv          | Variables de entorno |
| cors            | Cabeceras CORS |
| qrcode          | Generación del código QR |
| nodemon (dev)   | Auto-restart en desarrollo |
