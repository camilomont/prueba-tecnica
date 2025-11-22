const path = require('path');
const fs = require('fs');
const XLSX = require('xlsx');
const db = require('./db');


function runAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve(this);
    });
  });
}

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, function (err, rows) {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}


// RESET TABLAS
async function resetTables() {
  await runAsync(`DROP TABLE IF EXISTS Asignacion`);
  await runAsync(`DROP TABLE IF EXISTS Demograficos`);
  await runAsync(`DROP TABLE IF EXISTS Empresas`);
  await runAsync(`DROP TABLE IF EXISTS Zona`);
  await runAsync(`DROP TABLE IF EXISTS Pagos`);
  await runAsync(`DROP TABLE IF EXISTS Representante`);
  await runAsync(`DROP TABLE IF EXISTS PagosAgg`);
}


// CREAR TABLAS
async function createTable(tableName, columns) {
  if (!columns.length) {
    console.error(`ERROR: Tabla ${tableName} sin columnas detectadas. Se omite.`);
    return;
  }

  const colDefs = columns
    .map(col => `"${col.replace(/"/g, '""')}" TEXT`)
    .join(', ');

  const sql = `CREATE TABLE IF NOT EXISTS "${tableName}" (${colDefs})`;
  await runAsync(sql);
}


// INSERT ROWS
async function insertRows(tableName, columns, rows) {
  if (!columns.length) return;

  const placeholders = columns.map(() => '?').join(', ');
  const sql = `INSERT INTO "${tableName}" (${columns
    .map(c => `"${c.replace(/"/g, '""')}"`)
    .join(', ')}) VALUES (${placeholders})`;

  for (let row of rows) {
    const values = columns.map(c => row[c] ?? null);
    await runAsync(sql, values);
  }
}


// LOAD XLSX
function loadXLSX(filepath) {
  const workbook = XLSX.readFile(filepath);
  const sheet = workbook.Sheets[workbook.SheetNames[0]];
  const json = XLSX.utils.sheet_to_json(sheet, { defval: null });

  if (json.length === 0) {
    return { columns: [], rows: [] };
  }

  const columns = Object.keys(json[0]);
  return { columns, rows: json };
}


// LOAD CSV ROBUSTO
function loadCSV(fullPath) {
  const content = fs.readFileSync(fullPath, 'utf8');

  const lines = content.split(/\r?\n/).filter(l => l.trim() !== "");
  if (lines.length === 0) return { columns: [], rows: [] };

  const firstLine = lines[0];

  const detectSeparator = (line) => {
    if (line.includes(";")) return ";";
    if (line.includes(",")) return ",";
    if (line.includes("\t")) return "\t";
    return ",";
  };

  const sep = detectSeparator(firstLine);

  const headers = firstLine
    .split(sep)
    .map(h => h.trim().replace(/"/g, "").replace(/\s+/g, "_"));

  const rows = [];

  for (const line of lines.slice(1)) {
    const values = line.split(sep).map(v => v.trim());

    const row = {};
    headers.forEach((h, i) => {
      row[h] = values[i] ?? null;
    });

    rows.push(row);
  }

  return { columns: headers, rows };
}


// LOAD ALL TABLES
async function loadAllTables() {
  console.log("Cargando archivos XLSX/CSV al SQLite In-Memory...\n");

  await resetTables();

  const files = {
    Asignacion: "Asignacion.xlsx",
    Demograficos: "Demograficos.xlsx",
    Empresas: "Empresas.csv",
    Zona: "ZONA_GEOGRAFICA_Y_ACTIVIDAD_ECONOMICA.csv",
    Pagos: "PAGOS_AFPNET.xlsx",
    Representante: "DATOS_ADICIONALES_REP_LEGAL_INTELIBPO.xlsx"
  };

  for (const [tableName, fileName] of Object.entries(files)) {
    const fullPath = path.join(__dirname, "..", "data", fileName);

    if (!fs.existsSync(fullPath)) {
      console.log(`Archivo no encontrado: ${fileName}`);
      continue;
    }

    console.log(`Leyendo: ${fileName}`);

    let columns, rows;

    if (fileName.endsWith(".xlsx")) {
      ({ columns, rows } = loadXLSX(fullPath));
    } else {
      ({ columns, rows } = loadCSV(fullPath));
    }

    console.log(`   - Columnas detectadas: ${columns.length}`);
    console.log(`   - Filas detectadas: ${rows.length}`);
    console.log(` Columnas reales para ${tableName}:`, columns);

    await createTable(tableName, columns);
    await insertRows(tableName, columns, rows);

    console.log(`    Tabla cargada: ${tableName}\n`);
  }

  console.log("Todas las tablas fueron cargadas con éxito.\n");
}

module.exports = loadAllTables;
