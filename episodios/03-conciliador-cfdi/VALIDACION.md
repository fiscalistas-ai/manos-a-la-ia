# Validación · Episodio 03

No adjuntes este archivo a Claude ni a ChatGPT mientras construyen o auditan: contiene las cifras de referencia.

## Referencia del caso principal

Conjunto: [`Estado_de_cuenta_Mayo_2026.pdf`](laboratorio/Estado_de_cuenta_Mayo_2026.pdf) y los 71 XML de [`Caso_Principal`](laboratorio/Caso_Principal/).

| Indicador | Resultado esperado |
|---|---:|
| XML cargados | 71 |
| CFDI de ingreso | 47 (20 PUE y 27 PPD) |
| CFDI de pago (REP) | 24 |
| Nodos Pago / documentos relacionados | 25 / 26 |
| Movimientos bancarios (SPEI enviados) | 45 |
| Saldo inicial | $1,850,000.00 MXN |
| Total de retiros | $1,556,182.76 MXN |
| Saldo final | $293,817.24 MXN |
| Importe conciliado | $1,483,398.03 MXN |
| Retiros conciliados | 41 (18 PUE y 23 nodos Pago) |
| Importe no conciliado | $72,784.73 MXN |
| Retiros por revisar | 4 |

El control de integridad bancaria debe pasar completo: saldos acumulados movimiento por movimiento, suma de retiros contra el resumen, saldo final, número de movimientos y referencias sin duplicados.

## Retiros que no se concilian

| REF | Importe | Estado esperado | Motivo |
|---|---:|---|---|
| 140 | $22,139.39 | REP no identificado | La factura PPD `I-140` coincide en proveedor, folio e importe, pero no hay REP que la respalde. |
| 141 | $27,484.90 | Ambigüedad | `I-141A` e `I-141B` reclaman el mismo retiro con evidencia idéntica. |
| 142 | $11,024.35 | Diferencia monetaria | El REP `P-142` declara $11,024.36: un centavo de diferencia, sin tolerancia. |
| 144 | $12,136.09 | Retiro sin documentación identificada | No hay CFDI ni REP. |

Otros casos a revisar que no son retiros:

- El REP `P-SIN-BANCO` ($12,000.00) queda como «REP sin retiro identificado»; su factura `I-SIN-BANCO` queda liquidada documentalmente, sin retiro.
- La factura `I-PENDIENTE` ($8,000.00) queda como «Factura sin pago identificado».

## Casos de trazabilidad

| Caso | Resultado esperado |
|---|---|
| `I-101` | Dos parcialidades: `P-101` por $49,829.41 (REF 101) y `P-116` por $48,144.28 (REF 116). Total $97,973.69, saldo documental $0.00. |
| `P-145` | Un solo retiro de $23,200.00 (REF 145) liquida `I-145A` ($10,000.00) e `I-145B` ($13,200.00). El importe bancario se cuenta una vez. |
| `P-102` | Un REP con dos nodos Pago: $47,075.00 (REF 102) y $48,606.08 (REF 117). |
| `I-143` | Pago parcial: $17,400.00 de $22,040.00. Saldo documental $4,640.00. |

## Referencia del caso alternativo

Con el mismo PDF y los 15 XML de [`Caso_Alternativo`](laboratorio/Caso_Alternativo/), cargados en lugar del caso principal: 7 retiros conciliados por $174,188.10 MXN.

## Evidencia y alcance

Las cifras se reprodujeron el 7 de diciembre de 2026 con el [conciliador de respaldo](conciliador-respaldo/) de esta carpeta, abierto como archivo local en Chrome sobre Windows, sin errores de consola ni solicitudes de red. Coinciden con un cálculo de control independiente preparado antes de la sesión, que no se publica.

Lo que no se hizo:

- La auditoría independiente con ChatGPT (Prompts 03 y 04) no se ha ejecutado sobre esta aplicación.
- La aplicación construida en vivo no está en esta carpeta; se publicará después de su revisión y se evaluará por separado.
- El inicio con doble clic en `INICIAR_WINDOWS.bat` no se probó; Edge y Firefox tampoco.
- Los XML no se validaron contra los XSD oficiales del SAT.

## Limitaciones

- Los datos son sintéticos: sin sellos, certificados ni timbrado reales, y no se consultó el SAT.
- La coincidencia de estas cifras no prueba la existencia, materialidad, deducibilidad o validez fiscal de las operaciones. La ausencia de un REP en la carga no implica incumplimiento.
- Un control que compara resultados derivados de la misma fuente no constituye por sí solo una validación independiente.
- Alcance completo en [ALCANCE_Y_LIMITACIONES.md](ALCANCE_Y_LIMITACIONES.md).
