const db = require("./db");

function allAsync(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, function (err, rows) {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

async function hasColumn(table, column) {
  const rows = await allAsync(`PRAGMA table_info(${table})`);
  return rows.some(r => r.name.toUpperCase() === column.toUpperCase());
}


// CREAR TABLA PAGOS AGREGADA

async function buildPagosAgg() {
  await db.run(`DROP TABLE IF EXISTS PagosAgg`);

  await db.run(`
    CREATE TABLE PagosAgg (
      NIT_PAGO TEXT,
      SUMA_PAGO REAL
    )
  `);

  const rows = await allAsync(`
    SELECT 
      RUC AS NIT_PAGO,
      SUM("Total") AS SUMA_PAGO
    FROM Pagos
    GROUP BY RUC
  `);

  for (const r of rows) {
    await db.run(
      `INSERT INTO PagosAgg (NIT_PAGO, SUMA_PAGO) VALUES (?, ?)`,
      [r.NIT_PAGO, r.SUMA_PAGO]
    );
  }
}

async function getJoinedTable() {
  await buildPagosAgg();


  // Detectar columnas reales o usar fallback

  const map = {
    NUMERO_IDENTIFICACION: (await hasColumn("Asignacion", "NUMERO_IDENTIFICACION"))
      ? "A.NUMERO_IDENTIFICACION"
      : "A.RUC",

    OBLIGACION: (await hasColumn("Asignacion", "OBLIGACION"))
      ? "A.OBLIGACION"
      : "A.RAZON_SOCIAL",

    FECHA_CORTE: (await hasColumn("Asignacion", "FECHA_CORTE"))
      ? "A.FECHA_CORTE"
      : "NULL",

    FECHA_VENCIMIENTO: (await hasColumn("Asignacion", "FECHA_VENCIMIENTO"))
      ? "A.FECHA_VENCIMIENTO"
      : "NULL",
  };

  // DIAS_MORA solo si existen fechas reales
  const DIAS_MORA =
    map.FECHA_CORTE !== "NULL" && map.FECHA_VENCIMIENTO !== "NULL"
      ? `julianday(${map.FECHA_CORTE}) - julianday(${map.FECHA_VENCIMIENTO})`
      : `NULL`;

  // ESTADO_O solo si existen fechas
  const ESTADO_O =
    DIAS_MORA !== "NULL"
      ? `CASE
      WHEN COALESCE(PA.SUMA_PAGO, 0) > 0 AND ${DIAS_MORA} <= 30 THEN 'AL DIA'
      WHEN COALESCE(PA.SUMA_PAGO, 0) = 0 OR ${DIAS_MORA} > 30 THEN 'EN MORA'
      ELSE 'REVISION'
      END
      `
      : `NULL`;


  // JOIN universal

  const sql = `
    SELECT
      ${map.NUMERO_IDENTIFICACION} AS NUMERO_IDENTIFICACION,
      ${map.OBLIGACION} AS OBLIGACION,
      ${DIAS_MORA} AS DIAS_MORA_ACTUAL,
      COALESCE(PA.SUMA_PAGO, 0) AS MONTO_PAGO_ACUMULADO,
      ${ESTADO_O} AS ESTADO_OBLIGACION,
      ${map.FECHA_CORTE} AS FECHA_CORTE,
      ${map.FECHA_VENCIMIENTO} AS FECHA_VENCIMIENTO,

      -- Tablas completas
      A.*,
      D.*,
      E.*,
      R.*,
      Z.*

    FROM Asignacion A
    LEFT JOIN Demograficos D ON A.RUC = D.Ruc
    LEFT JOIN Empresas E ON A.RUC = E.RUC
    LEFT JOIN Representante R ON A.RUC = R.RUC
    LEFT JOIN Zona Z ON A.RUC = Z.RUC
    LEFT JOIN PagosAgg PA ON A.RUC = PA.NIT_PAGO
  `;

  return allAsync(sql);
}

module.exports = { getJoinedTable };
