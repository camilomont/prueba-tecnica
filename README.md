# Solución Prueba Técnica Junior

## 1. Lenguaje y Librerías Utilizadas

### Lenguaje de programación
**Node.js v22.17.1**

### Dependencias principales (package.json)

- `sqlite3`: Manejo de base de datos SQLite en memoria.
- `xlsx`: Lectura de archivos Excel (XLSX).
- `csv-parser`: Lectura de archivos CSV.
- `fs`, `path` (módulos nativos de Node.js): Manipulación de archivos y rutas.

Estas herramientas permitieron estructurar, cargar y consultar los archivos fuente como tablas relacionales, simulando una base de datos completa en memoria.

---

## 2. Estrategia de Implementación

Para simular la base de datos se utilizó **SQLite In-Memory**, cargando cada archivo fuente como una tabla temporal dentro de la instancia.

Este enfoque permite:

- Ejecutar consultas SQL reales para todos los cruces.
- Usar operaciones como `LEFT JOIN`, `GROUP BY`, `SUM`, `COALESCE` y funciones de fecha.
- Mantener consistencia lógica y facilidad de mantenimiento.
- Reproducir un comportamiento fiel al de un motor relacional.

Cada archivo XLSX/CSV se convierte en una tabla SQLite con columnas detectadas dinámicamente.  
Toda la lógica de uniones y transformaciones se ejecuta mediante una única consulta SQL consolidada.

---

## 3. Pasos para Ejecutar

### 1. Clonar el repositorio  
### 2. Instalar dependencias:
```bash
npm install
```

### 3. Ejecutar el script principal:
```bash
npm start
```

La tabla consolidada se imprimirá directamente en la consola, incluyendo las columnas requeridas por `sabana_final.csv`.

---

## 4. Justificación de la Lógica de Código
### A. Agregación de Pagos (Cruce Especial)

Para calcular el campo `MONTO_PAGO_ACUMULADO`:

- Los registros del archivo `PAGOS_AFPNET.xlsx` se agruparon mediante:

```vbnet
GROUP BY RUC
```


- Se calculó la suma total de pagos:

```scss
SUM("Total")
```

- Se construyó la tabla temporal `PagosAgg` con:

* **NIT_PAGO**

* **SUMA_PAGO**

Esta tabla se unió con la tabla maestra `Asignacion` mediante `LEFT JOIN`.
En casos sin pagos, se aplicó:

```scss
COALESCE(PA.SUMA_PAGO, 0)
```

---

### B. Manejo Universal de Esquemas de Datos

Dado que algunos archivos no contenían las columnas esperadas (`NUMERO_IDENTIFICACION`, `OBLIGACION`, `FECHA_CORTE`, `FECHA_VENCIMIENTO`), se implementó un mecanismo de detección dinámica:

```scss
PRAGMA table_info(nombre_tabla)
```


Si la columna no existía:

- Se asignaba un valor alterno (por ejemplo, `A.RUC` o `A.RAZON_SOCIAL`).  
- O un valor `NULL` cuando no era posible inferir datos.

Esto permitió mantener compatibilidad con archivos completos e incompletos.

---

### C. Cálculo de Campos Derivados

Los tres campos solicitados se generaron mediante SQL:

#### DIAS_MORA_ACTUAL
- Solo se calcula cuando existen ambas fechas (`FECHA_CORTE` y `FECHA_VENCIMIENTO`).  
- En caso contrario, se establece `NULL`.

#### MONTO_PAGO_ACUMULADO
- Se obtiene con `COALESCE` sobre la suma de pagos agregados.

#### ESTADO_OBLIGACION
- Se determina únicamente cuando existen fechas válidas, aplicando reglas de negocio de la prueba.  
- En casos sin fechas, se asigna `NULL` para evitar clasificaciones incorrectas.

---

## 5. Análisis y Retrospectiva

### 1. Herramientas y Justificación

Elegí Node.js junto con SQLite In-Memory porque:

- Permiten cargar, procesar y descartar datos completamente en memoria.  
- SQL simplifica las operaciones con múltiples tablas y relaciones.  
- Es un entorno rápido y flexible para lectura de XLSX/CSV.  
- Las consultas SQL ofrecen claridad en operaciones complejas.

---

### 2. Lógica y Diseño de Cruces

El orden de los JOINs respetó la estructura indicada en la prueba:

- `Asignacion` como tabla maestra.  
- Join con Demográficos.  
- Join con Datos Empresariales.  
- Join con Representantes.  
- Join con Zona Geográfica.  
- Join final con la tabla agregada de Pagos.

Este orden preserva todos los registros de `Asignacion`, incluso si las tablas complementarias no contienen información asociada.

El manejo de nulos en pagos se resolvió mediante `COALESCE`, asignando correctamente cero cuando no había registros.

---

### 3. Retos y Soluciones

El reto principal fue la variabilidad del esquema en los archivos fuente, particularmente la ausencia de columnas clave que la prueba técnica asumía como estándar.

Para resolverlo:

- Se implementó detección dinámica de columnas mediante `PRAGMA table_info`.  
- Se construyó un mapeo universal que utiliza columnas reales cuando existen y valores alternativos o `NULL` cuando no.  
- Las reglas de negocio (como fechas y estados) se aplicaron solo cuando los datos lo permitían.

Este diseño vuelve la solución reutilizable frente a diferentes versiones de los datasets.

---

### 4. Aprendizaje y Mejoras Futuras

Si comenzara de nuevo:

- Separaría más la lógica en capas: carga, normalización, joins, salida final.  
- Añadiría validaciones de estructura antes de cargar archivos.  
- Implementaría exportación automática a CSV como salida opcional.  
- Agregaría pruebas unitarias para validar la integridad de los JOINs.