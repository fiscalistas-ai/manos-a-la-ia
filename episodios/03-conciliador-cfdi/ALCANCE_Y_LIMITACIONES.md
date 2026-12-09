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
Versión **preparada antes de la sesión**. Además de las pruebas previas en Chromium/Linux, el 7 de diciembre de 2026 se probó la apertura de la aplicación como archivo local en Chrome sobre Windows, sin errores de consola ni solicitudes de red, según [VALIDACION.md](VALIDACION.md). Sigue pendiente probar el inicio con doble clic en `INICIAR_WINDOWS.bat`; Edge y Firefox tampoco se han probado. Esta aclaración documenta la prueba ya registrada; no implica una nueva ejecución ni una auditoría independiente.

PDF.js 3.11.174 con mitigación de CVE-2024-4367 (`isEvalSupported:false`). Una auditoría externa independiente está pendiente.
