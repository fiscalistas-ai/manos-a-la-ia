Eres ingeniero/a de control de calidad. Ejecuta pruebas funcionales **reales** sobre la aplicación «Conciliador Fiscal y Bancario — Manos a la IA E03» que construiste. Prefiere ejecutar la aplicación (navegador automatizado, por ejemplo Playwright, o el entorno de ejecución que tengas) en lugar de solo leer el código.

## Pruebas
1. **Carga principal:** los 71 XML de `Caso_Principal.zip` (descomprímelos) + `Estado_de_cuenta_Mayo_2026.pdf`. Verifica conteos (ingreso PUE/PPD, REP, nodos Pago, documentos relacionados), los 45 movimientos y el control de integridad bancaria.
2. **Carga repetida:** vuelve a cargar los mismos archivos: no debe haber duplicados ni cambios en los totales.
3. **Carga alternativa:** limpia la selección, carga `Caso_Alternativo` (reemplaza al principal) y verifica que los datos se sustituyen por completo.
4. **XML inválidos:** agrega `Casos_Invalidos` al principal: XML mal formado, archivo no XML, duplicado exacto, UUID duplicado con contenido distinto, RFC receptor diferente, moneda fuera de alcance, importe inválido, `DOCTYPE` con entidad externa, REP con UUID inexistente, saldo insoluto incorrecto, parcialidad duplicada, pago que excede el saldo. Cada uno debe rechazarse, excluirse o marcarse con un motivo claro. (Si tu app rechaza toda la carga por un archivo con extensión distinta de `.xml`, como `02b_Archivo_no_XML.txt`, eso es válido: pruébalo por separado y carga el resto sin él.) Verifica que el **importe conciliado no cambia** por agregar casos inválidos.
5. **PDF incompatible:** prueba los tres PDF de `Casos_Invalidos\PDF_invalidos` (alterado, incompatible, no es PDF).
6. **Reemplazo atómico:** con resultados válidos en pantalla, intenta una carga inválida; los resultados anteriores deben conservarse y el error debe mostrarse.
7. **Conciliación:** que cada retiro y cada nodo Pago se apliquen una sola vez; que ningún retiro se concilie solo por importe; que haya casos pendientes de revisión explicados (ambigüedad, diferencia de un centavo, PPD sin REP, REP sin retiro, retiro sin documentación).
8. **Trazabilidad:** para al menos un PUE, un PPD con parcialidades y un pago agrupado, confirma que se ven archivo XML, UUID, nodo Pago, página del PDF, regla y motivo.
9. **Exportación:** genera el Excel y verifica hojas, totales y que las cifras coincidan con la pantalla.
10. **Funcionamiento sin Internet:** ejecuta con la red deshabilitada y registra que no haya solicitudes externas.
11. **Seguridad:** XXE (`DOCTYPE`), XSS (nombres de proveedor y de archivo con `<img onerror>`), ausencia de `eval`, límites de tamaño.

## Formato de entrega (obligatorio)
Una **matriz de pruebas** con columnas: ID · Prueba · Método (**EJECUTADA** / **INSPECCIÓN DE CÓDIGO** / **NO REALIZADA**) · Resultado (PASS / FAIL / BLOCKED / NOT EXECUTED) · **Evidencia** (salida de comandos, capturas, cifras observadas) · Observaciones.

Reglas: **no declares PASS una prueba que solo inspeccionaste**; distingue siempre lo ejecutado de lo inspeccionado; si no puedes ejecutar algo, dilo y marca BLOCKED o NOT EXECUTED con el motivo. Si hay FAIL, describe el defecto con pasos para reproducirlo y propón la corrección, pero **no la apliques** salvo que se te pida. No inventes resultados.
