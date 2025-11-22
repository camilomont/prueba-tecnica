function formatFinalOutput(rows) {
  const orderedColumns = [
    "NUMERO_IDENTIFICACION",
    "OBLIGACION",
    "DIAS_MORA_ACTUAL",
    "MONTO_PAGO_ACUMULADO",
    "ESTADO_OBLIGACION",
    "FECHA_CORTE",
    "FECHA_VENCIMIENTO",

    // Campos del CSV original en el mismo orden exacto
    "ID_EMPRESA", "ID_CLIENTE", "ID_SEGMENTO", "ID_ASIGNACION",
    "NUM_IDENT", "NOMBRE_CLIENTE", "SALDO_TOTAL",
    "RANGO_MONTO", "CUOTAS", "TIPO_DEUDA", "COD_SEGMENTO",
    "DESC_SEGMENTO", "TENENCIA", "ENCARGADO",
    "TEL_CLIE_1", "TEL_CLIE_2", "TEL_CLIE_3", "TEL_CLIE_4",
    "TEL_CLIE_5", "TEL_CLIE_6", "TEL_CLIE_7",
    "EMAIL_1", "EMAIL_2", "EMAIL_3", "EMAIL_4", "EMAIL_5",
    "EMAIL_6", "EMAIL_7", "EMAIL_8", "EMAIL_9", "EMAIL_10",
    "EMAIL_11", "EMAIL_12", "EMAIL_13",
    "DES_CIUDAD", "DES_DEPARTAMENTO", "DES_REGION",
    "DIRECCION",
    "SALDO_TOTAL_ACTUAL", "INTERESES_MORA_ACTUAL",
    "ESTADO", "FLAG_GESTION",
    "VALOR_PAGO", "VALOR_PAGO_ACTUAL",
    "FECHA_PAGO", "FECHA_REGISTRO_PAGO",
    "VALOR_OFERTA1", "CUOTA1", "VALOR_OFERTA2", "CUOTA2",
    "VALOR_OFERTA3", "CUOTA3", "VALOR_OFERTA4", "CUOTA4",
    "VALOR_OFERTA5", "CUOTA5",
    "DATOS_OFERTAS",
    "V1", "DES_V1", "V2", "DES_V2", "V3", "DES_V3",
    "V4", "DES_V4", "V5", "DES_V5",
    "TIPO_DIA", "FLAG_NUEVA_ASIGNACION"
  ];

  const formatted = rows.map(row => {
    const obj = {};
    orderedColumns.forEach(col => {
      obj[col] = row[col] ?? null;
    });
    return obj;
  });

  return {
    columns: orderedColumns,
    data: formatted
  };
}

module.exports = { formatFinalOutput };
