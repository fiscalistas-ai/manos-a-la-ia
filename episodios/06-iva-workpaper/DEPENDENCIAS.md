# Dependencias de la construcción en vivo y del kit del participante

> En este paquete las librerías están en `03_CONSTRUCCION_EN_VIVO\vendor`; el script las copia a `C:\ManosIA\E05_vivo\vendor`. Las rutas que se mencionan abajo son las de los kits operativo y del participante, que traen los mismos archivos.

Homologadas el 14 de diciembre de 2026. La carpeta aislada (`02_Conduccion/Carpeta_Aislada_Claude/vendor`) y el kit del participante (`Librerias`) contienen exactamente los mismos archivos.

| Biblioteca | Versión | Licencia | Nota |
|---|---|---|---|
| PDF.js (pdfjs-dist) | 4.10.38 | Apache-2.0 | Sustituye a la 3.11.174 que traía la carpeta aislada. Empaquetada con esbuild 0.28.2 como script clásico: biblioteca y manejador del worker en un solo archivo, en el hilo principal. Es el mismo archivo que integra IVA Workpaper 2.1. |
| ExcelJS | 4.4.0 | MIT | Sin cambios. |

SHA-256:

    7e49da68588e250dbb8bba190d2caa8ab3787cc0284bda1d8b2f805c4df742c9  exceljs.min.js
    3c7742abc129b81b1aae247033c7ae46c8f20cf869edd500cc2ab56c36339221  pdf.min.js
    7a7b7462a1fc838747db6fef0fa070db0b7030bf971f01355acf5b9bcc771ae2  pdf.worker.min.js
    64e01b21d263e468d182f62be2db4f102f0793353fdf0731974d5009364ab0b2  LEEME_PDFJS.md
    0d542e0c8804e39aa7f37eb00da5a762149dc682d7829451287e11b938e94594  LICENSE-pdfjs.txt
    2ed526b7e7c7681dc2347995b5036ddf73dc27d0539cdea59b6d4a72b63a57a0  LICENSE-exceljs.txt

Archivos de PDF.js 3.11.174 retirados de la carpeta aislada:

    5b5799e6f8c680663207ac5b42ee14eed2a406fa7af48f50c154f0c0b1566946  pdf.min.js
    feabdf309770ed24bba31a5467836cdc8cf639c705af27d52b585b041bb8527b  pdf.worker.min.js

## Compatibilidad con las instrucciones de construcción

- `pdf.min.js` define `window.pdfjsLib` y `window.pdfjsWorker`. No requiere `Worker`, `import` ni `workerSrc`. `pdf.worker.min.js` solo contiene un comentario.
- El prompt 01 y `LEEME_PDFJS.md` se actualizaron para describir este uso. El texto anterior («el worker de PDF.js se carga como script en el hilo principal») correspondía a la 3.11.174.
- El archivo no contiene la cadena `</script>`, así que puede incrustarse en un HTML.

## Prueba de lectura de los PDF originales (ejecutada el 14 de diciembre de 2026)

Chromium sin conexión, páginas `file://`, con los cuatro estados de cuenta de los dos laboratorios. Se compararon, contra la lectura con 3.11.174: renglones de texto, movimientos (fecha, referencia, concepto, importe y saldo), saldos inicial y final, totales y número de depósitos y retiros, y las pruebas de cuadre.

| Estado de cuenta | Páginas | Renglones | Movimientos | Depósitos | Retiros | Igual que 3.11.174 |
|---|---|---|---|---|---|---|
| Principal · Operativa 0001 · 2026-11 | 3 | 157 | 136 | 65 | 71 | Sí |
| Principal · Pagos 0002 · 2026-11 | 1 | 52 | 41 | 12 | 29 | Sí |
| Secundario · Operativa 0001 · 2026-10 | 2 | 105 | 89 | 38 | 51 | Sí |
| Secundario · Pagos 0002 · 2026-10 | 1 | 29 | 18 | 8 | 10 | Sí |

Variantes de carga probadas con 4.10.38, todas con el mismo resultado, sin errores ni avisos en consola y sin solicitudes de red: los dos scripts; solo `pdf.min.js`; con `workerSrc` configurado por costumbre; e incrustado en un HTML con política de contenido sin conexiones ni workers.

**Límites de la prueba.** Se usó el lector de renglones y de estados de cuenta de IVA Workpaper 2.1 (solo lectura) dentro de un arnés de prueba; la aplicación que Claude Code construya en vivo tendrá su propio lector. Se probó en Chromium automatizado, no en Chrome o Edge de escritorio en Windows. No se revisaron otros avisos de seguridad de la 4.10.38 ni se probaron archivos maliciosos: solo los PDF sintéticos del laboratorio. El paquete se generó a partir de `pdfjs-dist@4.10.38`; no es el binario publicado.

**GHSA-wgrm-67xf-hhpq (CVE-2024-4367):** afecta hasta la 4.1.392 y está corregida desde la 4.2.67; la 4.10.38 es posterior. Se recomienda conservar `isEvalSupported: false`.
