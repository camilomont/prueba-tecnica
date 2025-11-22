const loadAllTables = require('./loadData');
const { getJoinedTable } = require('./joins');
const { formatFinalOutput } = require('./finalOutput');

(async () => {
  await loadAllTables();

  const table = await getJoinedTable();

  const final = formatFinalOutput(table);

  console.log("COLUMNAS FINALES:");
  console.log(final.columns);

  console.log("PRIMEROS 3 REGISTROS:");
  console.log(final.data.slice(0, 3));
})();
