# Laboratorio fiscal XML + PDF — Manos a la IA E03 (v2.1)

Documentos **100 % sintéticos y sin validez fiscal** para practicar la conciliación de CFDI 4.0 (ingreso PUE/PPD y Complemento de Recepción de Pagos 2.0) contra un estado de cuenta bancario en PDF. No son CFDI timbrados: sellos, certificados y timbres son ficticios; no se acredita validación contra XSD ni validez fiscal.

## Contenido
| Carpeta / archivo | Uso |
|---|---|
| `Estado_de_cuenta_Mayo_2026.pdf` | Estado de cuenta **original** (banco ficticio PalNorte, mayo 2026, 3 páginas, 45 SPEI enviados). Sin modificar. SHA-256 `4cc565afd41a1d31c0bcf96e6e709917742770221bf74ca8416a2fcb322483a8`. Solo hay retiros: la práctica es de **pagos a proveedores**. |
| `Caso_Principal/` | 71 XML: 47 CFDI de ingreso (PUE y PPD) y 24 REP. Cárguelos todos junto con el PDF. |
| `Caso_Alternativo/` | 15 XML de un escenario distinto. **Reemplaza** al principal (quite la selección y cargue este). |
| `Casos_Invalidos/` | 15 archivos que se **agregan** al principal para probar rechazos y controles (XML mal formado, no XML, duplicado exacto, UUID duplicado con contenido distinto, RFC receptor diferente, REP con UUID inexistente, saldo insoluto incorrecto, parcialidad duplicada, moneda fuera de alcance, importe inválido, `DOCTYPE` con entidad externa, pago que excede el saldo). `PDF_invalidos/` contiene un PDF alterado, uno incompatible y un archivo que no es PDF. |

**Nota sobre `02b_Archivo_no_XML.txt`:** si la aplicación aplica la regla «solo .xml» de forma estricta (como la que construyó Claude en el ensayo), este archivo **rechaza la carga completa** y se conservan los resultados anteriores. Es comportamiento esperado. Para probar el resto de los casos inválidos en un solo lote, cargue la carpeta **sin** ese `.txt` y pruébelo aparte.

## Correcciones respecto al laboratorio v2 recibido
1. Los REP declaraban `ObjetoImpDR="01"` sobre facturas con IVA → se reemitieron con `ObjetoImpDR="02"`, `ImpuestosDR`, `ImpuestosP` y `Totales` (base e IVA 16 %).
2. La factura `I-143` tenía IVA a un centavo del redondeo correcto → se reexpidió (SubTotal 19,000.00, IVA 3,040.00, Total 22,040.00) y se ajustó su REP.
3. `02_Alternativo` era idéntico a 7 archivos del principal → se rediseñó como escenario distinto.
4. Los atributos de `pago20:Totales` se escribieron con el nombre oficial `TotalTrasladosBaseIVA16` / `TotalTrasladosImpuestoIVA16` (una versión previa del v2.1 los tenía mal; detectado en ensayo).
5. Se agregó `xsi:schemaLocation` y el aviso «DOCUMENTO SINTETICO SIN VALIDEZ FISCAL».

## Distinciones de validez (qué se verificó y qué no)
| Nivel | Estado |
|---|---|
| XML sintácticamente válido (bien formado) | Verificado |
| Estructuralmente compatible con CFDI 4.0 / Pagos 2.0 | Revisión propia de nodos, atributos y relaciones; **sin XSD** |
| Validado contra XSD oficial del SAT | **No ejecutado** (esquemas no disponibles en el entorno de producción) |
| Consistencia fiscal interna (aritmética, saldos, parcialidades) | Verificada |
| Certificados, sellos y timbrado | Fuera de alcance (ficticios) |

Desviaciones conocidas: RFC sintéticos con formato no real; `RfcProvCertif` y sellos ficticios; el RFC del titular (`DEMO010101AAA`, 13 caracteres) proviene del PDF ficticio.

## Reglas
Ver [REGLAS_DE_CONCILIACION.md](../REGLAS_DE_CONCILIACION.md).
