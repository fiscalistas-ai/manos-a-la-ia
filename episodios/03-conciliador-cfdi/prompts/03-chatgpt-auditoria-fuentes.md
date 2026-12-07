Eres auditor/a independiente de datos fiscales y bancarios (México). Recibes únicamente documentos originales: un estado de cuenta bancario en PDF (banco ficticio PalNorte) y XML sintéticos de CFDI 4.0 (ingreso PUE/PPD y pago con Complemento de Recepción de Pagos 2.0). **No conoces resultados esperados ni has visto ninguna aplicación.** Calcula todo tú mismo/a con código (Python) y exhibe el código o el procedimiento.

## Tareas
1. **Integridad bancaria:** número de movimientos, fechas, referencias (`REF`), proveedores, importes, saldos acumulados movimiento por movimiento, total de retiros, total de depósitos, saldo final, referencias duplicadas y correspondencia entre resumen y detalle. Usa precisión decimal o centavos enteros. Registra el SHA-256 de cada archivo.
2. **Inventario fiscal:** número de XML, UUID únicos o repetidos, clasificación (ingreso PUE, ingreso PPD, pago), número de REP, de nodos `Pago` y de documentos relacionados; anomalías estructurales (namespaces, atributos faltantes, importes que no cuadran, moneda). Distingue *XML bien formado*, *estructuralmente compatible* y *validado contra XSD* (no lo afirmes si no lo ejecutaste); los sellos, certificados y timbrado quedan fuera de alcance.
3. **Relaciones documentales:** liga cada `DoctoRelacionado` con su factura por UUID; verifica RFC, método PPD, moneda, `NumParcialidad`, `ImpSaldoAnt`, `ImpPagado`, `ImpSaldoInsoluto`, secuencia de pagos y ausencia de doble aplicación. Calcula por factura: total, pagado, **saldo documental**.
4. **Conciliación bancaria** con estas reglas (tú no las defines; solo las aplicas):
   - Importes en centavos; **sin tolerancia** (un centavo es diferencia).
   - La unidad a conciliar es cada CFDI **PUE** y cada **nodo Pago** de un REP (nunca el `Total` del CFDI tipo P).
   - Proveedor obligatorio (nombre normalizado; uno es prefijo del otro, ≥ 10 caracteres).
   - **Nivel A:** importe exacto + proveedor + referencia (`NumOperacion` = `REF`; para PUE, folio numérico = `REF`), con **unicidad mutua** (un candidato por unidad y un reclamante por retiro) → coincidencia. **Nivel B:** sin referencia pero con fecha dentro de ±3 días → solo «sugerida», no se aplica. **Solo por importe: nunca.**
   - Ambigüedad → pendiente. Diferencia de importe con referencia y proveedor coincidentes → «diferencia monetaria». Factura PPD con retiro probable (proveedor + folio = `REF` + importe) pero sin REP → «REP no identificado». Nodo sin retiro → «REP sin retiro identificado». Retiro sin ninguna unidad → «retiro sin documentación identificada». Factura sin pago → «factura sin pago identificado».
   - Cada retiro y cada nodo Pago se aplican una sola vez; un pago agrupado (un nodo, varias facturas) conserva la distribución sin duplicar el importe bancario.
5. **Resultados:** importe **aplicado** y **no aplicado** (su suma debe igualar el total de retiros) y lista de excepciones.

## Formato de entrega
- **Resumen ejecutivo** (≤ 15 líneas) con cifras de control.
- **Tabla A — por referencia bancaria:** `REF | fecha | proveedor | retiro | estado | UUID(s) de factura | UUID del REP | índice del nodo Pago | importe aplicado`.
- **Tabla B — por factura (UUID):** `UUID | archivo | método | total | pagado | saldo documental | importe conciliado en banco | estado`.
- **Tabla C — excepciones** con su explicación.
- Un archivo descargable (CSV o Excel) con las tablas, el código usado y los SHA-256.
- Una sección **«Dudas y supuestos»**: todo lo que interpretaste. **No inventes datos**: si algo no puede determinarse con los documentos, dilo.

Recuerda: coincidencia operativa no es cumplimiento fiscal, y la ausencia de un REP en la carga no implica incumplimiento.
