Actúa como un equipo experto en desarrollo de software, CFDI 4.0 y Complemento de Recepción de Pagos 2.0 (México), conciliación bancaria y seguridad de aplicaciones web.

## Objetivo
Construye **desde cero** una aplicación **local y reutilizable** llamada **«Conciliador Fiscal y Bancario — Manos a la IA E03»** que concilie:

1. XML de CFDI **recibidos de ingreso** con método **PUE**;
2. XML de CFDI **recibidos de ingreso** con método **PPD**;
3. XML de CFDI **de pago** con Complemento de Recepción de Pagos 2.0 (REP);
4. el **estado de cuenta bancario original en PDF** (`Estado_de_cuenta_Mayo_2026.pdf`, banco ficticio PalNorte).

En la carpeta de trabajo tienes `Estado_de_cuenta_Mayo_2026.pdf` y la carpeta `Caso_Principal` con los 71 XML. **Léelos primero** para entender sus estructuras reales (PUE, PPD, REP simple, REP con dos nodos Pago, REP que paga dos facturas, pago parcial, PPD sin REP). La aplicación debe procesar cualquier cantidad de XML y **no debe depender de estos nombres ni de estos datos concretos**: no incrustes cifras, UUID ni resultados esperados en el código. Escribe la aplicación en una subcarpeta nueva `Aplicacion/`; no modifiques los archivos de entrada.

La aplicación debe **interpretar directamente los documentos originales**. Queda prohibido pedirle al usuario convertir los XML o el PDF a Excel. Excel solo puede ser un **formato de exportación** de papeles de trabajo.

## Requisitos funcionales
- Cargar **múltiples XML** y **un PDF**; botón de procesar; botón de **reiniciar** la práctica.
- Clasificar cada XML: ingreso PUE, ingreso PPD, pago (REP). Extraer UUID, fecha, RFC emisor/receptor, serie, folio, método y forma de pago, moneda, subtotal, impuestos, total y, en los REP, cada nodo `Pago` (FechaPago, FormaDePagoP, MonedaP, Monto, NumOperacion) y cada `DoctoRelacionado` (IdDocumento, NumParcialidad, ImpSaldoAnt, ImpPagado, ImpSaldoInsoluto, ObjetoImpDR, ImpuestosDR) y `ImpuestosP`/`Totales`.
- **El atributo `Total` del CFDI tipo P no es un importe bancario**: el importe relevante es `Monto` de cada nodo `Pago`.
- Leer el PDF directamente (fecha, descripción SPEI, proveedor, referencia `REF`, retiro, saldo, página) y ejecutar un **control de integridad bancaria**: número de movimientos contra el resumen, saldos acumulados movimiento por movimiento, suma de retiros contra el resumen, saldo final, referencias duplicadas. Si el control falla, **rechazar la carga**.
- Capa **documental**: relacionar cada `DoctoRelacionado` con su factura por UUID y validar existencia, RFC, método PPD, moneda, secuencia de parcialidades, saldo anterior, importe pagado, saldo insoluto y ausencia de doble aplicación. Informar por separado el **saldo documental** y el **saldo bancariamente conciliado**.
- Capa **bancaria**: conciliar PUE contra retiros y **cada nodo Pago** contra retiros, conservando la trazabilidad hacia las facturas originales. Un pago que liquida varias facturas es **un solo retiro** y no debe duplicar el importe bancario.
- Vistas: resumen ejecutivo con indicadores calculados a partir de lo cargado, facturas PUE, facturas PPD, REP, movimientos bancarios, conciliaciones, excepciones, **trazabilidad por operación** (archivo XML, UUID de factura, UUID del REP, índice del nodo Pago, documentos relacionados, parcialidades, importes, fecha de pago, referencia bancaria, **página del PDF**, regla aplicada y motivo), filtros y **exportación a Excel**.
- **Trazabilidad bidireccional dentro de la aplicación, sin abrir los XML:** desde una **factura PPD** debe verse cada parcialidad aplicada (archivo y UUID del REP, índice del nodo Pago, número de parcialidad, importe pagado, saldo anterior e insoluto, REF bancaria y página del PDF); desde un **REP** debe verse a qué facturas paga; desde un **retiro** debe verse qué documentos lo respaldan. Los filtros deben permitir buscar por UUID de factura y por UUID del REP. En la tabla de facturas PPD incluye una columna «REP aplicados» (por ejemplo «P-101 (parc. 1 · 49,829.41 · REF 101)»).
- Cada movimiento bancario, cada nodo Pago y cada CFDI PUE se aplican **una sola vez**.

## Reglas de negocio que define el fiscalista (impleméntalas tal cual)
- Importes en **centavos enteros** (nunca punto flotante). **Sin tolerancias monetarias**: un centavo de diferencia es una diferencia y se informa con su importe exacto.
- **Proveedor** (obligatorio): nombres normalizados (mayúsculas, sin acentos ni puntuación); coincide si uno es prefijo del otro con al menos 10 caracteres (el banco trunca nombres).
- **Evidencia nivel A (fuerte):** importe exacto + proveedor + referencia (REP: `NumOperacion` = `REF` del banco; PUE: folio numérico = `REF`). Se concilia solo con **unicidad mutua**: la unidad tiene un único retiro candidato **y** ese retiro un único reclamante.
- **Nivel B (débil):** importe exacto + proveedor + fecha dentro de ±3 días, sin referencia → solo **«Sugerida»**: no se aplica, el contador decide.
- **Nivel C:** solo importe → **nunca** se concilia.
- No supongas que la referencia bancaria coincide siempre con el folio fiscal.
- **Ambigüedad** (varios candidatos o varios reclamantes con evidencia idéntica) → **pendiente de revisión**, nunca se concilia automáticamente.
- **Diferencia monetaria:** nodo Pago con referencia y proveedor coincidentes pero importe distinto al retiro → no se aplica y se informa la diferencia.
- **PPD sin REP:** factura PPD con saldo documental > 0 y un retiro no aplicado con proveedor, referencia = folio e importe = saldo o total → estado **«REP no identificado»** (posible pago sin REP); no se aplica.
- Cadena documental por factura (nodos ordenados por `NumParcialidad`): parcialidades únicas y consecutivas desde 1; el primer `ImpSaldoAnt` = total de la factura; cada `ImpSaldoAnt` = insoluto previo; `ImpSaldoAnt − ImpPagado = ImpSaldoInsoluto ≥ 0`; la suma pagada no excede el total. Una falla marca el nodo (y los siguientes de su cadena) como **«Error de integridad»** y no se concilia con banco. Con `ObjetoImpDR=02` revisa que `BaseDR + ImporteDR ≈ ImpPagado` (±1 centavo) y que `ImpuestosP` y `Totales` sean consistentes.
- **Estados separados.** Bancario: Coincidencia bancaria identificada · Diferencia monetaria · Ambigüedad · REP no identificado · REP sin retiro identificado · Sugerida · Retiro sin documentación identificada. Documental: Cadena documental identificada · Pago parcial · Factura liquidada documentalmente · Pago agrupado · Factura sin pago identificado · Documento excluido · Error de integridad.
- **Coincidencia operativa no es cumplimiento fiscal.** La ausencia de un REP en la carga no implica incumplimiento: depende del periodo, de los plazos y de documentos no cargados. No afirmes que los XML son fiscalmente válidos porque se procesen: son sintéticos, sin sellos ni timbrado reales.
- Validaciones de entrada: solo `.xml` y un `.pdf`; límites de tamaño (2 MB por XML, 500 archivos, 20 MB por PDF); RFC receptor = RFC del titular del PDF; moneda MXN; importes numéricos válidos; **XML idéntico duplicado** se cuenta una vez; **mismo UUID con contenido distinto**: ambos se excluyen como error de integridad.

## Requisitos técnicos y de seguridad
- **Funciona localmente y sin Internet**; ninguna solicitud externa; sin CDN. Si usas bibliotecas (por ejemplo PDF.js, una biblioteca de Excel), indica versiones exactas y déjalas **locales** en la carpeta de la aplicación.
- Preferiblemente una **aplicación web local** que se pueda iniciar fácilmente en **Windows** con doble clic (entrega un `INICIAR_WINDOWS.bat`). Si necesitas servidor, justifícalo y entrega instalación reproducible.
- Seguridad: procesamiento local; **prevención de XXE** (rechazar `DOCTYPE`/`ENTITY`); **prevención de XSS** (renderiza datos de los documentos solo como texto, nunca como HTML); **sin `eval`** ni código dinámico; límites contra cargas excesivas; **reemplazo atómico**: una carga inválida (PDF alterado, sin XML válidos, etc.) **no debe destruir** los resultados válidos anteriores.
- Interfaz profesional, de alta legibilidad para una transmisión en vivo: verde institucional profundo, dorado y fondos claros.

## Cómo trabajar (Claude Code)
- Instala las dependencias que necesites con npm o pip **solo para preparar** la aplicación y **cópialas a la carpeta `Aplicacion/vendor`** con versiones fijas (la aplicación final no puede usar `node_modules` ni CDN ni Internet).
- **Verifica ejecutando**: abre la aplicación con un navegador automatizado (por ejemplo Playwright) usando `file://`, carga los 71 XML y el PDF, y comprueba que el control de integridad bancaria pasa, que no hay errores de consola y que no hay solicitudes externas. Corrige hasta que funcione.
- Prueba al menos: carga principal, carga repetida, un XML mal formado, el rechazo de `DOCTYPE`, una carga inválida que no destruya resultados previos, la exportación a Excel y la trazabilidad de una factura PPD con varias parcialidades, de un pago agrupado y de un REP con varios nodos Pago.
- Al terminar, resume lo que probaste y qué **no** pudiste probar (por ejemplo, el arranque en Windows con `INICIAR_WINDOWS.bat`).

## Entregables
1. Todos los archivos de la aplicación, completos y listos para ejecutar, con la estructura de carpetas.
2. `INICIAR_WINDOWS.bat`.
3. `README.md`: instalación, uso, dependencias con versiones, limitaciones.
4. `REGLAS_IMPLEMENTADAS.md`: tabla regla → dónde se implementa.

No me des resultados «esperados» ni cifras inventadas: la aplicación debe **calcular** todo a partir de los documentos cargados. Si algo de este prompt es ambiguo, elige la opción más conservadora desde el punto de vista fiscal y documéntala.
