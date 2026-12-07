# Alcance y limitaciones

## Alcance
- CFDI 4.0 **recibidos** de ingreso (PUE y PPD) y de pago (Complemento de Recepción de Pagos 2.0), en MXN.
- Un estado de cuenta PDF con el formato del banco ficticio PalNorte (retiros SPEI).
- Conciliación documental (UUID, parcialidades, saldos) y bancaria (retiro ↔ PUE / nodo Pago).

## Fuera de alcance
- Validez fiscal, validación contra XSD oficiales, certificados, sellos y timbrado.
- Cobranza (depósitos), otras monedas, otros bancos o formatos de PDF, CFDI de egreso, nómina y traslado.
- Determinación de cumplimiento fiscal: la **coincidencia operativa no es cumplimiento fiscal**, y la ausencia de un REP en la carga no implica incumplimiento (depende de periodo, plazos y documentos no cargados).

## Limitaciones de la aplicación de respaldo
Versión **preparada antes de la sesión**. Pruebas ejecutadas en Chromium/Linux; inicio en Windows real pendiente de ensayo; Edge/Firefox no probados. PDF.js 3.11.174 con mitigación de CVE-2024-4367 (`isEvalSupported:false`). Una auditoría externa independiente está pendiente.
