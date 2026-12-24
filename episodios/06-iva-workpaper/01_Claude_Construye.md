# 01 · Claude construye — IVA Workpaper (construcción en vivo)

**Dónde se ejecuta:** Claude Code, iniciado dentro de la carpeta aislada `E05_vivo` (ver `02_Conduccion/Instrucciones_Carpeta_Aislada.md`).
**Qué hay en la carpeta:** `Laboratorio/` (XML, Bancos, Auxiliares), `00_Especificacion_Fiscal.md` (versión 1.1) y `vendor/` (PDF.js 4.10.38 y ExcelJS 4.4.0 con sus licencias y `LEEME_PDFJS.md`).
**Qué NO hay:** la aplicación de respaldo, los controles privados ni resultados esperados.
**Qué se obtiene:** una versión nueva, construida en vivo con la especificación pública y sin auditar. No es la versión 2.0 ni la 2.1 (la aplicación de respaldo): los dictámenes de las auditorías independientes no la cubren.
**Precisión de la proporción:** cuatro decimales, hasta el diezmilésimo (CFF 17-A, último párrafo), conforme a la especificación 1.1. La versión histórica de seis decimales se conserva en `Historico/` solo como antecedente y no va en la carpeta aislada.
**PDF.js:** versión 4.10.38 en `vendor/`. Su uso está en `vendor/LEEME_PDFJS.md`.

**Cambio del 22 de diciembre, tras el ensayo:** se agregó la sección «CÓMO USAR TUS HERRAMIENTAS». No cambia ninguna regla fiscal ni el entregable: le pide a Claude Code crear los archivos con sus herramientas de archivos y usar en la terminal solo dos órdenes fijas, para que las solicitudes de permiso al aire sean pocas y fáciles de leer. No se ha probado en Windows. También se agregó al punto 6 que las tablas muestren el folio del complemento y el del documento relacionado: en el ensayo, la factura A-959 no dejaba ver su complemento CP-986 sin abrir la ficha.

Copia y pega el prompt completo.

---

```text
Eres un equipo formado por un arquitecto de software y un especialista en IVA mexicano. Vas a construir, en esta carpeta y sin salir de ella, IVA Workpaper: una aplicación local que genera el papel de trabajo mensual de IVA de una persona moral del régimen general.

INSUMOS (ya están en esta carpeta; no busques nada fuera de ella ni en internet):
- 00_Especificacion_Fiscal.md  → alcance, reglas de negocio, política numérica y matriz normativa. Es la única fuente de reglas. Léela completa antes de programar.
- Laboratorio/XML/              → CFDI 4.0 emitidos y recibidos (ingreso, egreso y pagos 2.0) de un contribuyente ficticio.
- Laboratorio/Bancos/           → dos estados de cuenta en PDF.
- Laboratorio/Auxiliares/       → Excel con clasificación fiscal, estado de CFDI, retenciones enteradas, aplicación de notas de crédito, saldos iniciales, evidencia de liquidación y clasificación de movimientos bancarios.
- vendor/                       → pdf.min.js y pdf.worker.min.js (PDF.js 4.10.38, Apache-2.0), exceljs.min.js (ExcelJS 4.4.0, MIT) y LEEME_PDFJS.md, que explica cómo usar PDF.js. Léelo antes de programar la lectura de PDF.

ENTREGABLE
Un solo archivo IVA_Workpaper.html que se abre con doble clic en Windows (file://), sin servidor, sin instalación y sin ninguna solicitud de red. Integra las librerías de vendor/ dentro del HTML. PDF.js: pdf.min.js ya incluye el manejador del worker y lo ejecuta en el hilo principal; no crees un Worker ni configures workerSrc (sigue vendor/LEEME_PDFJS.md). Además: README.md con las decisiones tomadas y PRUEBAS.md con las pruebas que ejecutaste y su resultado real.

FUNCIONALIDAD OBLIGATORIA
1. Carga múltiple de XML, de PDF bancarios y de auxiliares Excel (reconócelos por sus encabezados). Selector de empresa (RFC detectado), ejercicio y periodo. Botón para reiniciar y sustituir todos los datos.
2. Capa documental: lee los XML respetando namespaces (cfdi 4.0, pago20, tfd); obtén UUID, tipo, lado, método de pago, impuestos por concepto y por documento relacionado; valida totales; detecta duplicados; aplica el estado (vigente/cancelado); valida parcialidades. Rechaza con motivo lo que esté fuera de alcance. No uses DTD ni entidades externas.
3. Capa financiera: lee los PDF, comprueba que cada estado de cuenta cuadre renglón por renglón y concilia en el orden que marca la especificación. La coincidencia solo por importe NO concilia. Cada movimiento se usa una vez.
4. Capa fiscal: aplica las reglas R01 a R20 de la especificación y la determinación de la sección 5. En particular:
   - No dividas entre 1.16: lee bases e impuestos de los nodos.
   - El REP se ubica por FechaPago de cada nodo Pago, no por su fecha de emisión.
   - La proporción de acreditamiento solo se aplica a gastos con destino MIXTO.
   - Distingue el IVA retenido a proveedores del IVA retenido al contribuyente.
   - Aplica el art. 5, fracción IV, a las retenciones de periodos anteriores.
   - Las notas de crédito ajustan en el mes de su aplicación efectiva.
5. Política numérica de la sección 6: centavos enteros, half-up por renglón. Proporción a 4 decimales (hasta el diezmilésimo, art. 17-A, último párrafo, CFF): una sola división exacta y un solo redondeo a la mitad hacia arriba; prohibido redondear primero a más decimales.
6. Pantallas: inventario documental (archivos físicos, UUID únicos, válidos), dashboard, determinación, IVA trasladado, IVA acreditable, retenciones, proporción, conciliación bancaria, hallazgos, pendientes y explorador de operaciones con trazabilidad hasta UUID, archivo, nodo XML y movimiento bancario. Filtros en las tablas. Toda tabla que muestre una factura pagada con complemento debe mostrar también el folio de ese complemento, y todo hallazgo o pendiente debe mostrar el folio del documento relacionado (factura, complemento o nota de crédito con su factura de origen), en columnas que se puedan filtrar; en el Excel, esas columnas van al final de cada hoja para no mover las que usan las fórmulas.
7. Exportación a Excel con, al menos, las hojas 01_Determinacion, 02_IVA_Trasladado, 03_IVA_Acreditable, 04_Retenciones, 05_No_Acreditable, 06_Pendientes, 07_Conciliacion, 08_Hallazgos, 09_Trazabilidad y 10_Parametros. La hoja 01 debe calcularse con FÓRMULAS sobre las hojas de detalle (SUM, SUMIFS, ROUND, referencias entre hojas), no con valores pegados. Incluye una columna de control con el valor del motor y la diferencia, que debe ser cero.
8. Toda excepción no resuelta permanece visible y define el estado de revisión del papel de trabajo.
9. Identidad visual Fiscalistas.AI: verde oscuro #0B3B2C, dorado #C8A24A, fondo crema #F7F4EC, texto blanco sobre verde. Aspecto de producto profesional.
10. Escapa todo texto que provenga de los archivos antes de mostrarlo.

CÓMO USAR TUS HERRAMIENTAS (cada orden de terminal me pide aprobación en vivo; ayúdame a que sean pocas y fáciles de leer)
- Crea y modifica archivos solo con tus herramientas de archivos (Write y Edit). No escribas archivos desde la terminal: nada de heredocs, cat >, sed -i ni node -e.
- Lee y busca con tus herramientas de lectura (Read, Glob, Grep), no con cat, ls, find ni grep en la terminal.
- En la terminal ejecuta solo órdenes simples, una por llamada y siempre con el mismo texto: `node build.js` para armar el HTML y `node pruebas/probar.js` para todas las pruebas. Sin cd, sin &&, sin ;, sin tuberías y sin redirecciones. Si necesitas explorar un Excel o un PDF, hazlo dentro de pruebas/probar.js.
- No intentes abrir ni simular un navegador: la prueba en pantalla la hago yo y te digo qué veo.
- Trabaja solo dentro de esta carpeta, con rutas relativas.

FORMA DE TRABAJO (la sesión es en vivo: prioriza en este orden)
Etapa A — Motor: lectura de XML, bancos y auxiliares; determinación en pantalla.
Etapa B — Excel con fórmulas.
Etapa C — Pantallas de detalle, hallazgos y trazabilidad.
Al terminar cada etapa, ejecuta una prueba real con el laboratorio y dime en una línea qué funciona y qué falta. No declares terminado nada que no hayas ejecutado.

PRUEBAS MÍNIMAS QUE DEBES EJECUTAR Y REPORTAR
- Número de archivos físicos, UUID únicos, duplicados y cancelados.
- Cada estado de cuenta cuadra (saldo inicial + depósitos − retiros = saldo final).
- La suma de los renglones de las hojas 02 y 03 es igual a los importes de la hoja 01.
- La proporción queda entre 0 y 1, tiene 4 decimales, se calcula en una sola división y solo afecta a los gastos MIXTO.
- Lista de excepciones por tipo.
No conoces las cifras correctas: no las inventes ni las ajustes para que «se vean bien». Un auditor independiente las calculará por separado.

RESTRICCIONES
- No inventes reglas fiscales ni fundamentos. Si la especificación no cubre un caso, déjalo como excepción visible y anótalo en README.md.
- No uses datos reales, no publiques nada y no hagas solicitudes de red.
- No modifiques los archivos del laboratorio.

Empieza ahora por la Etapa A.
```
