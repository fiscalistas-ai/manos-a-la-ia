# Conciliador Fiscal y Bancario — Manos a la IA E03 (versión de respaldo)

> **Versión preparada antes de la sesión;** no es la aplicación construida en vivo.

Aplicación web **local** (sin servidor, sin Internet, sin instalación) que lee directamente XML de CFDI 4.0 (ingreso PUE/PPD y REP 2.0) y el estado de cuenta PDF, ejecuta el control de integridad bancaria, concilia en dos capas (documental y bancaria) y exporta papeles de trabajo a Excel.

## Iniciar en Windows
1. Extraiga **todo** el ZIP.
2. Doble clic en `INICIAR_WINDOWS.bat` (abre `Aplicacion\index.html` en el navegador predeterminado; se recomienda Edge o Chrome).
3. Arrastre los XML (cuadro 1) y el PDF (cuadro 2) → **Procesar y conciliar**.

Sin el `.bat`: abrir `Aplicacion\index.html` con doble clic. En Linux/macOS: abrir el mismo archivo en el navegador.

## Uso
- *Quitar selección* / **Reiniciar práctica** limpian archivos y resultados. Cargar un conjunto distinto (p. ej. `Caso_Alternativo`) después de quitar la selección **reemplaza** el conjunto; los `Casos_Invalidos` se **agregan** al principal.
- Una carga inválida (PDF alterado, incompatible o sin XML válidos) se rechaza y **conserva** los resultados anteriores.
- Vistas: Resumen · Facturas PUE · Facturas PPD · REP · Movimientos bancarios · Conciliaciones · Excepciones · Trazabilidad · Archivos. **Exportar a Excel** genera `Conciliacion_E03_papel_de_trabajo.xlsx` localmente.

## Reglas
Ver [REGLAS_DE_CONCILIACION.md](../REGLAS_DE_CONCILIACION.md) (misma especificación que los prompts). Importes en centavos enteros, sin tolerancias; evidencia nivel A/B/solo-importe-nunca; unicidad mutua; un uso por retiro y por nodo Pago.

## Seguridad
Procesamiento local; CSP `default-src 'none'; connect-src 'none'`; rechazo de `DOCTYPE`/`ENTITY` (XXE); render solo con `textContent` (sin XSS); sin `eval`; límites 2 MB/XML, 500 archivos, 20 MB/PDF; PDF.js con `isEvalSupported:false`; reemplazo atómico de resultados; Excel con neutralización de fórmulas.

## Dependencias locales (en `Aplicacion/vendor`)
| Biblioteca | Versión | Licencia |
|---|---|---|
| PDF.js (`pdfjs-dist`, build UMD) | 3.11.174 | Apache-2.0 |
| ExcelJS | 4.4.0 | MIT |
La versión 3.11.174 de PDF.js es la última con build UMD compatible con `file://`; su vulnerabilidad conocida (CVE-2024-4367, ejecución vía fuentes) se mitiga con `isEvalSupported:false` y CSP sin `unsafe-eval`.

## Limitaciones
Datos sintéticos, sin validez fiscal; no valida XSD, certificados, sellos ni timbrado; solo MXN; solo retiros SPEI del formato PalNorte; no sustituye el juicio del fiscalista.

Además de las pruebas previas en Chromium/Linux, el 7 de diciembre de 2026 se probó la apertura de la aplicación como archivo local en Chrome sobre Windows, sin errores de consola ni solicitudes de red, según [VALIDACION.md](../VALIDACION.md). Sigue pendiente probar el inicio con doble clic en `INICIAR_WINDOWS.bat`; Edge y Firefox tampoco se han probado. Esta aclaración documenta la prueba ya registrada; no implica una nueva ejecución ni una auditoría independiente.
