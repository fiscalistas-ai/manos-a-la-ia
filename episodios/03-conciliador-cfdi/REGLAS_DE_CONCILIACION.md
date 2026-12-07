# Reglas de conciliación — Manos a la IA E03 (v2.1)

Documento de **especificación pública** de las reglas que el fiscalista define. No contiene resultados esperados.
Todo importe se maneja en **centavos enteros** (sin punto flotante). Ninguna regla usa tolerancias monetarias: una diferencia de $0.01 es una diferencia.

## Parámetros
| Parámetro | Valor |
|---|---|
| Ventana de fechas | ±3 días naturales entre la fecha del retiro y `FechaPago` (REP) o `Fecha` del CFDI (PUE) |
| Tolerancia monetaria banco↔documento | 0 centavos |
| Tolerancia de redondeo de impuestos (consistencia interna del CFDI) | ±1 centavo, reportada siempre como observación |
| Límites de carga | 2 MB por XML, 500 archivos, 20 MB por PDF |

## 1. Validación de archivos (capa de entrada)
| ID | Regla | Resultado |
|---|---|---|
| V1 | Extensión `.xml`; tamaño ≤ límite | Rechazado |
| V2 | Contiene `<!DOCTYPE` o `<!ENTITY` | Rechazado (seguridad) |
| V3 | XML bien formado | Rechazado |
| V4 | Raíz `cfdi:Comprobante` (ns CFDI 4.0), `Version="4.0"`, `TipoDeComprobante` ∈ {I, P} | Excluido si otro tipo |
| V5 | Existe `tfd:TimbreFiscalDigital/@UUID` con formato UUID | Rechazado |
| V6 | RFC receptor = RFC del titular del estado de cuenta | Excluido |
| V7 | Moneda MXN (ingreso); MonedaP y MonedaDR = MXN (pago) | Excluido (fuera de alcance) |
| V8 | Importes numéricos válidos, sin separadores, no negativos | Rechazado |
| V9 | Ingreso: `SubTotal − Descuento + Traslados − Retenciones = Total`; `MetodoPago` ∈ {PUE, PPD} | Error de integridad / Excluido |
| V10 | Contenido idéntico (SHA-256) a otro ya cargado | Duplicado ignorado (se cuenta una vez) |
| V10b | Mismo UUID con contenido distinto | Ambos documentos: Error de integridad y excluidos |

## 2. Capa documental (sin banco)
| ID | Regla |
|---|---|
| D1 | `MontoTotalPagos` = Σ `Monto` de los nodos Pago |
| D2 | `Monto` de cada Pago = Σ `ImpPagado` de sus documentos relacionados (equivalencia 1, misma moneda) |
| D3 | `ImpSaldoAnt − ImpPagado = ImpSaldoInsoluto ≥ 0`; `ImpPagado > 0` |
| D4 | Con `ObjetoImpDR=02`: `BaseDR + ImporteDR` ≈ `ImpPagado` (±1 centavo); `ImpuestosP` = Σ `ImpuestosDR` (±1 centavo); `Totales` = Σ `ImpuestosP` |
| D5 | El UUID relacionado debe existir en la carga, ser PPD, con mismo RFC emisor y moneda |
| D6 | Por factura, los nodos ordenados por `NumParcialidad`: parcialidades únicas y consecutivas desde 1; el primer `ImpSaldoAnt` = Total de la factura; cada `ImpSaldoAnt` = insoluto previo; Σ pagado ≤ Total |
| D7 | Un nodo con cualquier falla D1–D6, y los nodos posteriores de su cadena, quedan en **Error de integridad** y no se concilian con banco |
| D8 | **Saldo documental** de una factura = Total − Σ `ImpPagado` de nodos sin error. Se informa por separado del saldo bancario |

## 3. Capa bancaria
Cada retiro, cada nodo Pago y cada CFDI PUE se aplica **una sola vez**. El importe bancario se aplica al **nodo Pago**, no al CFDI tipo P; el atributo `Total` del REP (0.00) jamás se usa.

**Proveedor (obligatorio):** nombres normalizados (mayúsculas, sin acentos ni puntuación); coincide si uno es prefijo del otro con ≥ 10 caracteres. El estado de cuenta trunca el nombre.

**Unidades a conciliar:** (a) cada CFDI de ingreso PUE; (b) cada nodo Pago íntegro de un REP.

**Evidencia:**
| Nivel | Condiciones | Resultado |
|---|---|---|
| **A (fuerte)** | Importe exacto + proveedor + referencia (REP: `NumOperacion` = REF del banco; PUE: folio numérico = REF) | Coincidencia, si hay unicidad mutua |
| **B (débil)** | Importe exacto + proveedor + fecha en ventana, sin referencia | **Sugerida**: no se aplica, requiere decisión del contador |
| **C** | Importe únicamente | **Nunca** se concilia |

**Unicidad mutua:** una unidad se acepta solo si tiene un único retiro candidato **y** ese retiro tiene un único reclamante. Si no, todas las unidades y retiros del conflicto quedan en **Ambigüedad**.

**Diferencia monetaria:** nodo Pago con referencia y proveedor coincidentes, pero importe distinto al retiro: no se aplica; se informa la diferencia exacta.

**PPD sin REP:** factura PPD con saldo documental > 0 y un retiro no aplicado con proveedor + referencia = folio + importe = saldo o Total → **REP no identificado** (posible pago sin REP). No se aplica.

**Remanentes:**
- Nodo Pago sin retiro → *REP sin retiro identificado*.
- PUE sin retiro → *Factura sin pago identificado*.
- Retiro sin unidad ni candidato → *Retiro sin documentación identificada*.

## 4. Estados (se informan en dos ejes independientes)
**Bancario:** Coincidencia bancaria identificada · Diferencia monetaria · Ambigüedad · REP no identificado · REP sin retiro identificado · Sugerida · Retiro sin documentación identificada.
**Documental:** Cadena documental identificada · Pago parcial · Factura liquidada documentalmente · Pago agrupado · Factura sin pago identificado · Documento excluido · Error de integridad.

*Coincidencia operativa no es cumplimiento fiscal.* La ausencia de un REP en la carga no implica incumplimiento: depende del periodo, de los plazos aplicables y de documentos no cargados.

## 5. Alcance y limitaciones
Los XML son sintéticos, **sin validez fiscal**: sellos y certificados ficticios, sin timbrado, sin validación de XSD ni de certificados. La validación de este software es estructural e interna (aritmética, relaciones, catálogos básicos), no sustituye la validación del SAT.
