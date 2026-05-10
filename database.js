// ============================================================
// database.js — SQLite con sql.js (100% JavaScript, sin compilar)
// ============================================================
const path = require("path");
const fs   = require("fs");
const initSqlJs = require("sql.js");

const DB_PATH = path.join(__dirname, "registros.db");

async function initDB() {
  const SQL = await initSqlJs();

  // Cargar DB existente o crear nueva
  let db;
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Crear tabla si no existe
  db.run(`
    CREATE TABLE IF NOT EXISTS ubicaciones (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      latitud     REAL    NOT NULL,
      longitud    REAL    NOT NULL,
      precision_m REAL,
      ip          TEXT,
      user_agent  TEXT,
      fecha_hora  TEXT    NOT NULL,
      creado_en   TEXT    DEFAULT (datetime('now', 'localtime'))
    )
  `);

  // Persistir en disco después de cada escritura
  function guardar() {
    const data = db.export();
    fs.writeFileSync(DB_PATH, Buffer.from(data));
  }

  // ── Insertar un registro ────────────────────────────────
  function insertar(registro) {
    db.run(
      `INSERT INTO ubicaciones (latitud, longitud, precision_m, ip, user_agent, fecha_hora)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        registro.latitud,
        registro.longitud,
        registro.precision_m ?? null,
        registro.ip ?? null,
        registro.user_agent ?? null,
        registro.fecha_hora,
      ]
    );
    guardar();
    const result = db.exec("SELECT last_insert_rowid() as id");
    const lastId = result[0]?.values[0][0] ?? null;
    return { lastInsertRowid: lastId };
  }

  // ── Obtener todos los registros ─────────────────────────
  function obtenerTodos() {
    const result = db.exec("SELECT * FROM ubicaciones ORDER BY id DESC");
    if (!result.length) return [];
    const { columns, values } = result[0];
    return values.map((row) =>
      Object.fromEntries(columns.map((col, i) => [col, row[i]]))
    );
  }

  return { insertar, obtenerTodos };
}

module.exports = { initDB };
