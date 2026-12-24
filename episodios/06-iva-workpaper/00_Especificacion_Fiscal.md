# 00 · Especificación fiscal — IVA Workpaper · versión 1.1 (14 de diciembre de 2026)

**Manos a la IA · Episodio 05 · Fiscalistas.AI**
Documento público. Define el alcance, las reglas de negocio y la matriz normativa con las que se construye y se audita el papel de trabajo mensual de IVA. No contiene cifras de control ni resultados esperados.

**Versión vigente para la práctica en vivo.** Único cambio respecto de la especificación histórica (versión 1.0, del 13 de diciembre de 2026): la proporción de acreditamiento se calcula a **cuatro decimales** y se documenta su política de redondeo (secciones 6 y 10 y regla R13). La versión histórica, con seis decimales, se conserva sin cambios como antecedente en `Historico/00_Especificacion_Fiscal_V1_HISTORICA_6_decimales.md`.

> Herramienta de apoyo al cumplimiento. No es una certificación fiscal ni sustituye el criterio profesional. Las reglas marcadas como **PENDIENTE DE REVISIÓN PROFESIONAL** son criterios de trabajo, no posiciones validadas.

## 1. Alcance

| Dentro del alcance | Fuera del alcance |
|---|---|
| Persona moral del régimen general | Importaciones (arts. 24 a 28 LIVA) |
| Determinación mensual (art. 5-D LIVA) | Estímulos de región fronteriza |
| Operaciones nacionales en MXN | Moneda extranjera y tipo de cambio |
| CFDI 4.0 de ingreso, egreso y pago | Ajuste del acreditamiento de inversiones (art. 5-A) |
| Complemento para recepción de pagos 2.0 | Regímenes especiales, plataformas digitales, sector financiero |
| Tasa 16%, tasa 0%, exentos y no objeto | Presentación de declaraciones ante el SAT |

Las modificaciones a la LIVA contenidas en la Ley de Ingresos de la Federación para 2026 (retenciones a plataformas digitales y acreditamiento de aseguradoras) no inciden en este alcance.

## 2. Insumos

1. **XML** de CFDI emitidos y recibidos del periodo, más los del mes anterior que se liquidan en el periodo.
2. **Estados de cuenta bancarios en PDF** de todas las cuentas.
3. **Auxiliares en Excel** (lo que el XML no dice):

| Archivo | Naturaleza | Contenido |
|---|---|---|
| `Clasificacion_Fiscal.xlsx` | Criterio del fiscalista | Por UUID recibido: Indispensable (SI / NO / PARCIAL), Porcentaje_Deducible, Destino (GRAVADAS / SIN_DERECHO / MIXTO) |
| `Estado_CFDI.xlsx` | Evidencia | Estatus de cada UUID (Vigente / Cancelado), fecha de cancelación, UUID sustituto |
| `Retenciones_Enteradas.xlsx` | Dato de origen | IVA retenido en periodos anteriores, fecha y declaración de entero, periodo en que ya se acreditó, factor de acreditamiento del gasto de origen |
| `Aplicacion_Notas_Credito.xlsx` | Evidencia | Por nota: tipo de aplicación y fecha efectiva |
| `Saldos_Iniciales.xlsx` | Dato de origen | Saldo a favor de IVA de periodos anteriores |
| `Evidencia_Liquidacion.xlsx` | Evidencia | Liquidaciones sin transferencia identificada: compensación, efectivo, tarjeta, dación |
| `Clasificacion_Movimientos_Bancarios.xlsx` | Criterio del fiscalista | Movimientos sin CFDI: traspasos, nómina, impuestos, préstamos, comisiones, intereses |

Los auxiliares se reconocen por sus encabezados, no por el nombre del archivo.

## 3. Arquitectura en tres capas

**Capa documental.** Lectura de XML con namespaces; UUID; tipo y lado (emitido o recibido según el RFC del contribuyente); validación de impuestos y totales; duplicados; cancelaciones y sustituciones; integridad de parcialidades y documentos relacionados.

**Capa financiera.** Lectura del PDF bancario y prueba de integridad (saldo inicial + depósitos − retiros = saldo final, renglón por renglón). Conciliación en este orden: traspasos entre cuentas propias → nodos Pago del REP por `NumOperacion` → CFDI PUE y notas de crédito por folio en el concepto → clasificación del fiscalista → sin soporte. Cada movimiento se usa una sola vez.

**Capa fiscal.** Flujo de efectivo del periodo, proporción, acreditamiento por renglón, retenciones, notas de crédito y determinación.

## 4. Reglas que no admiten atajos

1. **No dividir entre 1.16.** Las bases y el IVA se leen de los nodos de impuestos; una factura puede tener conceptos a tasas distintas.
2. **La coincidencia solo por importe no concilia.** Se reporta como propuesta y la operación queda pendiente.
3. **La falta de movimiento bancario no prueba la falta de pago.** Se admite evidencia complementaria de otras formas de extinción.
4. **No todos los depósitos causan IVA ni todos los retiros dan IVA acreditable.**
5. **La proporción no se aplica a todos los gastos.** Solo a los de destino MIXTO.
6. **El IVA retenido a proveedores no es el IVA retenido al contribuyente.** El primero se entera y se acredita después (art. 5, fr. IV); el segundo se resta en el pago mensual (art. 5-D).
7. **El REP se ubica por `FechaPago`,** no por su fecha de emisión.
8. **Toda excepción no resuelta permanece visible** y cambia el estado de revisión del papel de trabajo.

## 5. Determinación

```
A  IVA trasladado efectivamente cobrado                    (hoja 02)
B  (−) Ajuste por notas de crédito emitidas aplicadas      (hoja 11)
C  IVA causado neto = A − B
D  IVA trasladado en erogaciones pagadas                    (hoja 03)
E  (−) IVA retenido a proveedores
F  (−) IVA no acreditable
G  IVA acreditable por erogaciones = D − E − F
H  (+) Retenciones de periodos anteriores enteradas         (hoja 04-B)
I  (−) Ajuste por notas de crédito recibidas aplicadas      (hoja 11)
J  IVA acreditable del periodo = G + H − I
K  (−) IVA retenido al contribuyente                        (hoja 04-C)
L  Resultado = C − J − K        (positivo: a cargo · negativo: a favor)
M  (−) Saldo a favor de periodos anteriores
N  Cantidad a cargo = máx(L − M, 0) · Saldo a favor siguiente = máx(M − L, 0)
Informativo: IVA retenido a terceros en el periodo, por enterar a más tardar el día 17.
```

## 6. Política numérica

- Los importes se leen con los decimales del XML y se operan en centavos enteros (sin punto flotante).
- Redondeo **half-up a 2 decimales por renglón**. Los totales son suma de renglones ya redondeados.
- Proporción de acreditamiento: **cuatro decimales (hasta el diezmilésimo)**. Fundamento de la precisión: artículo 17-A, último párrafo, del CFF, que ordena calcular hasta el diezmilésimo las operaciones aritméticas con las que se determinan factores o proporciones.
- Política de redondeo de la proporción:
  1. **Una sola división.** Numerador ÷ denominador con aritmética exacta (enteros o tipo Decimal; nunca punto flotante). No hay resultados intermedios redondeados.
  2. **Un solo redondeo, a cuatro decimales, a la mitad hacia arriba (half-up):** si el quinto decimal es 5 o mayor, el cuarto sube; si es menor, se conserva. Ejemplos: 0.92915 → 0.9292; 0.92914999 → 0.9291.
  3. **Prohibido el doble redondeo.** No se redondea primero a seis decimales y después a cuatro: 0.50004960 es 0.5000 en una sola operación; pasando por 0.500050 daría 0.5001, que es incorrecto.
  4. La proporción se muestra y se exporta con sus cuatro decimales (por ejemplo, 0.9292) y ese mismo valor es el factor que se aplica; no se conserva en memoria una versión con más decimales.
  5. La ley fija la precisión, no el método: el redondeo a la mitad hacia arriba es una **política de trabajo, PENDIENTE DE REVISIÓN PROFESIONAL** (la alternativa sería truncar en el cuarto decimal).
- IVA acreditable de gastos comunes: `REDONDEAR(IVA pagado × % deducible × factor; 2)` por renglón.
- Tolerancia de conciliación bancaria: **0.00**. Una diferencia nunca se absorbe: se reporta.
- Validación del total del CFDI: tolerancia de 0.01.

## 7. Estado de revisión

El papel de trabajo muestra **«CON EXCEPCIONES PENDIENTES»** mientras exista al menos un hallazgo de severidad crítica o alta sin resolver. En el Excel, el fiscalista cambia el estatus del hallazgo y documenta su resolución; el estado se recalcula por fórmula.

| Severidad | Ejemplos |
|---|---|
| Crítica | Cancelado con movimiento bancario; UUID duplicado con contenido distinto; evidencia contradictoria; estado de cuenta que no cuadra |
| Alta | PUE sin evidencia; coincidencia solo por importe; REP que difiere del banco; movimiento sin soporte; gasto sin clasificación; retención sin entero |
| Media | Archivo duplicado; comprobante sin estatus verificado |
| Informativa | Cancelado excluido; liquidación por evidencia complementaria; nota de crédito sobre saldo pendiente |

## 8. Matriz normativa

Fuentes oficiales consultadas el **13 de diciembre de 2026**. Para sustentar actos legales debe usarse la publicación del Diario Oficial de la Federación.

### R01 · Tasa general del 16% y traslado expreso

- **Fundamento legal:** Art. 1 LIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
- **Datos necesarios:** Nodos Traslado (Impuesto 002, TipoFactor Tasa, TasaOCuota 0.160000) de cada Concepto o DoctoRelacionado
- **Algoritmo de cálculo:** Se toman Base e Importe tal como constan en el XML. Nunca se divide el total entre 1.16.
- **Excepciones:** Tasas distintas de 0.16 y 0 → aviso «fuera de alcance».
- **Evidencia requerida:** XML del CFDI
- **Caso de prueba:** Factura con un concepto al 16%
- **Resultado esperado:** Base e IVA iguales a los del nodo Traslado
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026)

### R02 · Momento de causación: efectivamente cobrado

- **Fundamento legal:** Art. 1-B LIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
- **Datos necesarios:** MetodoPago, FechaPago del REP, movimientos bancarios, evidencia complementaria
- **Algoritmo de cálculo:** PUE: se reconoce en el mes del cobro identificado. PPD: se reconoce por cada nodo Pago cuyo atributo FechaPago cae en el periodo (no por la fecha de emisión del REP).
- **Excepciones:** Cheques y títulos de crédito: se consideran cobrados al cobro o transmisión (no modelado: se requiere evidencia). Otras formas de extinción (compensación, dación) se admiten con evidencia.
- **Evidencia requerida:** Estado de cuenta o Evidencia_Liquidacion.xlsx
- **Caso de prueba:** Factura PPD de octubre cobrada en noviembre; REP emitido en diciembre con FechaPago de noviembre
- **Resultado esperado:** Ambas se reconocen en noviembre
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026)

### R03 · Tasa 0%

- **Fundamento legal:** Art. 2-A LIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
- **Datos necesarios:** Traslado con TasaOCuota 0.000000
- **Algoritmo de cálculo:** La base se acumula como actividad a tasa 0%: no causa IVA y sí cuenta como actividad con derecho a acreditamiento.
- **Excepciones:** La calificación del bien o servicio como tasa 0% es criterio del emisor; la aplicación no la juzga.
- **Evidencia requerida:** XML
- **Caso de prueba:** Venta de medicinas de patente
- **Resultado esperado:** Base en «tasa 0%», IVA 0.00
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026)

### R04 · Actividades exentas

- **Fundamento legal:** Arts. 9, 15 y 20 LIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
- **Datos necesarios:** Traslado con TipoFactor Exento
- **Algoritmo de cálculo:** La base se acumula como exenta: no causa IVA y reduce la proporción.
- **Excepciones:** La procedencia de la exención es criterio profesional.
- **Evidencia requerida:** XML
- **Caso de prueba:** Enajenación de libros
- **Resultado esperado:** Base en «exento»
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026)

### R05 · Actividades no objeto

- **Fundamento legal:** Art. 4-A LIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
- **Datos necesarios:** Concepto con ObjetoImp 01; DoctoRelacionado con ObjetoImpDR 01
- **Algoritmo de cálculo:** El importe se acumula como «no objeto» y se incluye en el denominador de la proporción.
- **Excepciones:** Debe tratarse de actividades por las que se obtienen ingresos y se trasladó IVA en gastos (art. 4-A); la calificación es criterio profesional.
- **Evidencia requerida:** XML
- **Caso de prueba:** Venta de bienes ubicados y entregados en el extranjero
- **Resultado esperado:** Importe en «no objeto»
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026)

### R06 · CFDI PUE: reconocimiento con evidencia de liquidación

- **Fundamento legal:** Art. 1-B LIVA; regla 2.7.1.39 RMF 2026
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf | RMF 2026 (DOF 28-12-2025) — https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/rmf/RMF_2026-DOF-28122025.pdf
- **Datos necesarios:** Serie y folio, total, movimientos bancarios, evidencia
- **Algoritmo de cálculo:** Conciliado si existe un movimiento con el folio en su concepto, signo correcto e importe exacto; o evidencia complementaria por importe exacto. Si no: excepción y no se reconoce.
- **Excepciones:** Coincidencia solo por importe → «propuesta», nunca confirmada. Folio o evidencia con importe distinto → «contradictoria».
- **Evidencia requerida:** PDF bancario, Evidencia_Liquidacion.xlsx
- **Caso de prueba:** PUE con depósito identificado; PUE sin movimiento; PUE con depósito en efectivo del mismo importe sin folio
- **Resultado esperado:** Reconocido / pendiente con hallazgo / propuesta no confirmada
- **Estado de verificación:** PENDIENTE DE REVISIÓN PROFESIONAL: el tratamiento del PUE no pagado en el mes (cancelar y reexpedir como PPD, regla 2.7.1.39) y su efecto en IVA es decisión del fiscalista

### R07 · CFDI PPD y complemento de pagos 2.0

- **Fundamento legal:** Art. 1-B LIVA; regla 2.7.1.32 RMF 2026; arts. 29 y 29-A CFF
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf | RMF 2026 (DOF 28-12-2025) — https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/rmf/RMF_2026-DOF-28122025.pdf | CFF, texto vigente (última reforma DOF 09-04-2026) — https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf
- **Datos necesarios:** Pago/@FechaPago, @Monto, @NumOperacion; DoctoRelacionado/@IdDocumento, @NumParcialidad, @ImpSaldoAnt, @ImpPagado, @ImpSaldoInsoluto; ImpuestosDR
- **Algoritmo de cálculo:** Por cada DoctoRelacionado de un nodo Pago del periodo se toman BaseDR e ImporteDR por tasa y las RetencionesDR. Un REP puede tener varios nodos Pago y varios documentos por nodo.
- **Excepciones:** REP cancelado → excluido. Documento relacionado cancelado → excluido con hallazgo crítico. Documento relacionado no cargado → se reconoce con aviso.
- **Evidencia requerida:** XML del REP
- **Caso de prueba:** REP con dos nodos Pago; REP con dos documentos a tasas distintas; tres parcialidades
- **Resultado esperado:** Cada nodo y cada documento se reconocen una sola vez
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026) (reglas 2.7.1.32 y 2.7.1.39); texto de los arts. 29 y 29-A CFF no consultado directamente: PENDIENTE DE REVISIÓN PROFESIONAL

### R08 · Integridad de parcialidades

- **Fundamento legal:** Estándar Pagos 2.0 (Anexo 20)
- **Fuente oficial y enlace:** Anexo 20 y estándar CFDI 4.0 / Pagos 2.0 — http://omawww.sat.gob.mx/tramitesyservicios/Paginas/anexo_20.htm ; XSD http://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd y http://www.sat.gob.mx/sitio_internet/cfd/Pagos/Pagos20.xsd
- **Datos necesarios:** NumParcialidad, saldos
- **Algoritmo de cálculo:** ImpSaldoAnt − ImpPagado = ImpSaldoInsoluto; suma de ImpPagado = Monto; numeración consecutiva; saldo anterior = insoluto previo; pagos acumulados ≤ total.
- **Excepciones:** Las inconsistencias no detienen el cálculo: generan hallazgos.
- **Evidencia requerida:** XML del REP
- **Caso de prueba:** REP con saldo insoluto alterado
- **Resultado esperado:** Hallazgo de validación
- **Estado de verificación:** PENDIENTE DE REVISIÓN PROFESIONAL: reglas de validación tomadas del estándar técnico; no se consultó la guía de llenado vigente

### R09 · Conciliación REP ↔ banco

- **Fundamento legal:** Art. 1-B LIVA (criterio de control)
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
- **Datos necesarios:** NumOperacion, Monto, referencia e importe bancarios
- **Algoritmo de cálculo:** Se busca el movimiento con referencia = NumOperacion y signo correcto. Importe igual → conciliado; distinto → diferencia; sin movimiento → hallazgo. El IVA se toma del REP.
- **Excepciones:** La ausencia de movimiento no implica ausencia de pago (otras formas de extinción).
- **Evidencia requerida:** PDF bancario
- **Caso de prueba:** REP con depósito menor por comisión; REP sin depósito
- **Resultado esperado:** IVA reconocido + hallazgo de severidad alta
- **Estado de verificación:** PENDIENTE DE REVISIÓN PROFESIONAL: decidir si la diferencia modifica la base

### R10 · Duplicados

- **Fundamento legal:** Control documental
- **Fuente oficial y enlace:** No aplica (control interno)
- **Datos necesarios:** UUID y contenido del archivo
- **Algoritmo de cálculo:** Mismo UUID y mismo contenido → se cuenta una vez. Mismo UUID y contenido distinto → hallazgo crítico; se conserva el primero.
- **Excepciones:** —
- **Evidencia requerida:** XML
- **Caso de prueba:** Dos archivos con el mismo UUID
- **Resultado esperado:** Un solo comprobante válido; se distinguen archivos físicos, UUID únicos y comprobantes válidos
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026) (regla de control, sin fundamento legal propio)

### R11 · Cancelados y sustitución

- **Fundamento legal:** Reglas 2.7.1.34 y 2.7.1.35 RMF 2026
- **Fuente oficial y enlace:** RMF 2026 (DOF 28-12-2025) — https://www.sat.gob.mx/minisitio/NormatividadRMFyRGCE/documentos2026/rmf/rmf/RMF_2026-DOF-28122025.pdf
- **Datos necesarios:** Estado_CFDI.xlsx; CfdiRelacionados TipoRelacion 04
- **Algoritmo de cálculo:** Cancelado → excluido del cálculo. Con movimiento bancario asociado → hallazgo crítico.
- **Excepciones:** Sin archivo de estado no puede detectarse la cancelación: hallazgo.
- **Evidencia requerida:** Consulta de estatus
- **Caso de prueba:** CFDI cancelado con depósito
- **Resultado esperado:** Excluido + hallazgo crítico
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026) (existencia y contenido general de las reglas); efecto fiscal del cobro sin CFDI vigente: PENDIENTE DE REVISIÓN PROFESIONAL

### R12 · Requisitos del acreditamiento

- **Fundamento legal:** Art. 5, fracciones I, II y III LIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
- **Datos necesarios:** IVA trasladado y pagado; Clasificacion_Fiscal.xlsx
- **Algoritmo de cálculo:** Acreditable = IVA efectivamente pagado al proveedor × % deducible × factor de destino, redondeado por renglón.
- **Excepciones:** Sin clasificación → no acreditable y hallazgo. El % deducible lo proporciona el fiscalista.
- **Evidencia requerida:** XML, banco, clasificación
- **Caso de prueba:** Gasto indispensable; gasto no indispensable; gasto parcialmente deducible
- **Resultado esperado:** 100% / 0% / % indicado
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026); el porcentaje deducible de cada gasto (p. ej. consumos en restaurantes) es dato del fiscalista: PENDIENTE DE REVISIÓN PROFESIONAL

### R13 · Destino del gasto y proporción

- **Fundamento legal:** Art. 5, fracción V, incisos a), b) y c); art. 5-C LIVA; art. 17-A, último párrafo, CFF (precisión de la proporción)
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf | CFF, texto vigente (última reforma DOF 09-04-2026) — https://www.diputados.gob.mx/LeyesBiblio/pdf/CFF.pdf
- **Datos necesarios:** Destino: GRAVADAS, SIN_DERECHO, MIXTO; valor de actividades del mes
- **Algoritmo de cálculo:** GRAVADAS = 1; SIN_DERECHO = 0; MIXTO = proporción. Proporción = (gravadas 16% + tasa 0%) ÷ (gravadas + tasa 0% + exentas + no objeto), valores cobrados en el mes, a 4 decimales (hasta el diezmilésimo), en una sola división y con un solo redondeo a la mitad hacia arriba (sección 6).
- **Excepciones:** Conceptos del art. 5-C excluidos del cálculo (no presentes en el laboratorio). Inversiones (inciso d) y ajuste del art. 5-A fuera de alcance.
- **Evidencia requerida:** Hoja 02 del papel de trabajo
- **Caso de prueba:** Gasto común pagado en el mes
- **Resultado esperado:** IVA × proporción
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026) (texto de la LIVA); usar valores cobrados antes de los ajustes del art. 7: PENDIENTE DE REVISIÓN PROFESIONAL. Precisión a cuatro decimales: art. 17-A, último párrafo, CFF, texto cotejado el 14-dic-2026 en una compilación en línea; cotejar contra el texto publicado en el DOF. Método de redondeo (a la mitad hacia arriba): PENDIENTE DE REVISIÓN PROFESIONAL

### R14 · Retención de IVA a terceros

- **Fundamento legal:** Art. 1-A LIVA; art. 3 RLIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf | RLIVA (última reforma DOF 25-09-2014) — https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LIVA_250914.pdf
- **Datos necesarios:** Nodos Retencion/RetencionDR con Impuesto 002
- **Algoritmo de cálculo:** Se toma el importe retenido del XML (dos terceras partes en honorarios, comisiones y arrendamiento de personas físicas; 4% en autotransporte terrestre de bienes). Se reporta «por enterar a más tardar el día 17 del mes siguiente». No se compensa contra saldos a favor.
- **Excepciones:** La retención de ISR (Impuesto 001) se ignora para IVA.
- **Evidencia requerida:** XML
- **Caso de prueba:** Honorarios de persona física pagados en el mes
- **Resultado esperado:** IVA retenido separado; solo el IVA no retenido es acreditable en el mes
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026)

### R15 · Acreditamiento del IVA retenido

- **Fundamento legal:** Art. 5, fracción IV LIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
- **Datos necesarios:** Retenciones_Enteradas.xlsx: fecha de entero, declaración, acreditado en, factor
- **Algoritmo de cálculo:** Acreditable en la declaración mensual siguiente a aquella en la que se enteró. Enterada con la declaración del mes anterior → acreditable en el periodo. Sin entero → no acreditable y hallazgo. Ya acreditada → no se duplica.
- **Excepciones:** Enterada en declaración más antigua y no acreditada → hallazgo de oportunidad.
- **Evidencia requerida:** Acuse de la declaración (dato proporcionado)
- **Caso de prueba:** Retención de octubre enterada el 17 de noviembre; retención sin entero; retención de septiembre ya acreditada
- **Resultado esperado:** Acreditable / no acreditable / no se duplica
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026) (texto); interpretar «siguiente» como la inmediata siguiente: PENDIENTE DE REVISIÓN PROFESIONAL

### R16 · IVA retenido al contribuyente

- **Fundamento legal:** Art. 5-D LIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
- **Datos necesarios:** Retenciones de IVA en CFDI emitidos cobrados en el periodo
- **Algoritmo de cálculo:** Se disminuye en el pago mensual. Se reporta separado del IVA retenido a proveedores.
- **Excepciones:** —
- **Evidencia requerida:** XML emitido
- **Caso de prueba:** Flete emitido con retención del 4%
- **Resultado esperado:** Disminuye el pago del periodo
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026)

### R17 · Devoluciones, descuentos y bonificaciones

- **Fundamento legal:** Art. 7 LIVA; art. 24 RLIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf | RLIVA (última reforma DOF 25-09-2014) — https://www.diputados.gob.mx/LeyesBiblio/regley/Reg_LIVA_250914.pdf
- **Datos necesarios:** CFDI de egreso (TipoRelacion 01), Aplicacion_Notas_Credito.xlsx
- **Algoritmo de cálculo:** Emitidas: se disminuye el IVA trasladado en el mes de la restitución o aplicación efectiva. Recibidas: se disminuye el IVA acreditable con el mismo factor del gasto de origen. Aplicación posterior → pendiente.
- **Excepciones:** Nota aplicada contra el saldo de una factura no liquidada: sin ajuste en flujo. Si el ajuste excede el IVA del mes, el remanente pasa a meses siguientes (art. 24 RLIVA): hallazgo.
- **Evidencia requerida:** XML de egreso, banco, registro de aplicación
- **Caso de prueba:** Nota con devolución bancaria en el mes; nota aplicada el mes siguiente
- **Resultado esperado:** Ajuste en el mes / pendiente
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026) (texto); tratamiento de la nota sobre saldo no cobrado: PENDIENTE DE REVISIÓN PROFESIONAL

### R18 · Pago mensual y saldo a favor

- **Fundamento legal:** Arts. 5-D y 6 LIVA
- **Fuente oficial y enlace:** LIVA, texto vigente (última reforma DOF 12-11-2021) — https://www.diputados.gob.mx/LeyesBiblio/pdf/LIVA.pdf
- **Datos necesarios:** Resultados anteriores; Saldos_Iniciales.xlsx
- **Algoritmo de cálculo:** Resultado = IVA causado neto − IVA acreditable − IVA retenido al contribuyente. Si es positivo se disminuye el saldo a favor anterior; si es negativo es saldo a favor.
- **Excepciones:** No se presenta declaración ni se decide entre acreditamiento y devolución.
- **Evidencia requerida:** Papel de trabajo
- **Caso de prueba:** Periodo con saldo a favor anterior
- **Resultado esperado:** Cantidad a cargo o saldo a favor
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026)

### R19 · Movimientos bancarios sin CFDI

- **Fundamento legal:** Control financiero
- **Fuente oficial y enlace:** No aplica (control interno)
- **Datos necesarios:** Movimientos no relacionados; Clasificacion_Movimientos_Bancarios.xlsx
- **Algoritmo de cálculo:** Traspaso entre cuentas propias: misma referencia e importe en ambas cuentas. Clasificado por el fiscalista: nómina, impuestos, préstamo, comisiones, intereses. Sin clasificación → hallazgo. Nunca se asume IVA.
- **Excepciones:** —
- **Evidencia requerida:** PDF bancario
- **Caso de prueba:** Depósito no identificado; traspaso entre cuentas
- **Resultado esperado:** Hallazgo / clasificado
- **Estado de verificación:** VERIFICADA en fuente oficial (13-dic-2026) (regla de control)

### R20 · Alcance técnico de los comprobantes

- **Fundamento legal:** Anexo 20; CFDI 4.0; Pagos 2.0
- **Fuente oficial y enlace:** Anexo 20 y estándar CFDI 4.0 / Pagos 2.0 — http://omawww.sat.gob.mx/tramitesyservicios/Paginas/anexo_20.htm ; XSD http://www.sat.gob.mx/sitio_internet/cfd/4/cfdv40.xsd y http://www.sat.gob.mx/sitio_internet/cfd/Pagos/Pagos20.xsd
- **Datos necesarios:** Namespaces http://www.sat.gob.mx/cfd/4 y http://www.sat.gob.mx/Pagos20; TimbreFiscalDigital
- **Algoritmo de cálculo:** Se aceptan CFDI 4.0 tipo I, E y P en MXN, con UUID. Lo demás se rechaza con motivo. XML con DOCTYPE o entidades: rechazado por seguridad.
- **Excepciones:** Nómina, traslado, moneda extranjera: fuera de alcance.
- **Evidencia requerida:** XML
- **Caso de prueba:** CFDI 3.3; CFDI en USD; XML mal formado
- **Resultado esperado:** Rechazados con motivo
- **Estado de verificación:** PENDIENTE DE REVISIÓN PROFESIONAL: no se validan sello, certificado ni catálogos del SAT


## 9. Revisión normativa pendiente

1. Texto de los artículos 29 y 29-A del CFF: se citan por remisión de la regla 2.7.1.32; no se consultó su texto directamente.
2. Guías de llenado vigentes del CFDI 4.0 y del complemento de pagos: las validaciones técnicas se tomaron de la estructura del estándar.
3. Base de la proporción (valores cobrados, antes de los ajustes del art. 7).
4. Efecto fiscal de un CFDI PUE no pagado en el mes y de un cobro ligado a un CFDI cancelado.
5. Diferencias entre el REP y el banco: si modifican la base o solo son un tema de control.
6. Nota de crédito aplicada contra una factura PPD no cobrada.
7. Sentido de «declaración siguiente» en el art. 5, fracción IV.
8. Porcentajes de deducción parcial proporcionados por el fiscalista.
9. Método de redondeo de la proporción en el cuarto decimal (a la mitad hacia arriba o truncado).

## 10. Cambio de precisión de la proporción: antecedente y componentes afectados

**Antecedente.** La especificación histórica (versión 1.0) calculaba la proporción a seis decimales. Con ella se construyó la versión 1.0 de la herramienta y se hicieron los cálculos ciegos y las auditorías anteriores; en las versiones posteriores, la vista de compatibilidad con la 1.0 conservó seis decimales y las demás vistas ya usaban cuatro. Esos resultados no se modifican: corresponden a la regla vigente cuando se obtuvieron. Un cálculo hecho con esta versión 1.1 no es comparable renglón por renglón con uno hecho a seis decimales.

**Componentes de la determinación que pueden cambiar** (renglones de la sección 5):

| Componente | Por qué cambia |
|---|---|
| Proporción de acreditamiento | Pasa de seis a cuatro decimales |
| IVA acreditable de cada gasto con destino MIXTO (hoja 03) | Es IVA pagado × % deducible × proporción |
| F · IVA no acreditable (hoja 05) | Incluye la parte no acreditada de los gastos MIXTO |
| G · IVA acreditable por erogaciones | Depende de F |
| I · Ajuste por notas de crédito recibidas | Solo cuando el gasto de origen es MIXTO: usa el mismo factor |
| J · IVA acreditable del periodo | Depende de G e I |
| L · Resultado, y N · cantidad a cargo o saldo a favor siguiente | Dependen de J |

**Componentes que no cambian:** A, B y C (IVA causado), D (IVA trasladado en erogaciones pagadas), E (IVA retenido a proveedores), H (retenciones de periodos anteriores enteradas), K (IVA retenido al contribuyente), M (saldo a favor anterior), el IVA retenido a terceros por enterar, el crédito de los gastos con destino GRAVADAS o SIN_DERECHO, la conciliación bancaria y el inventario documental.

**Magnitud.** La proporción cambia, cuando mucho, media diezmilésima (0.00005). Por cada $1,000.00 de IVA de gastos MIXTO el efecto máximo es de $0.05, más la diferencia de redondeo a centavos de cada renglón. Si la proporción exacta ya tiene cuatro decimales o menos, no cambia nada.
