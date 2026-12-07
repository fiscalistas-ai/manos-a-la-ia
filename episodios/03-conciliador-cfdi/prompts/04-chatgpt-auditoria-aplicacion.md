Ya calculaste tus resultados independientes (integridad bancaria, inventario, relaciones, parcialidades, saldos, coincidencias, excepciones, importes aplicados y no aplicados). **Congélalos:** no los modifiques a partir de ahora. Ahora recibes la aplicación «Conciliador Fiscal y Bancario» construida por Claude. **No modifiques la aplicación**: solo audítala.

## Tareas
1. **Inspección de código:** arquitectura, dependencias y sus versiones, lectura de XML y PDF, manejo de importes (¿centavos enteros o punto flotante?), motor de conciliación, reglas realmente implementadas frente a las reglas que se definieron, estados, trazabilidad y exportación.
2. **Ejecución cuando sea posible:** ejecuta la aplicación (navegador/entorno disponible) con los mismos XML y PDF y obtén sus resultados. Si no puedes ejecutarla, dilo y **limita el dictamen a inspección**.
3. **Comparación:** compara, referencia por referencia y UUID por UUID, **tus resultados independientes contra los de la aplicación** (estado, UUID, importe aplicado, importe no aplicado, excepciones). Explica cada diferencia: ¿error de la aplicación, error tuyo, o diferencia de interpretación de una regla? No fuerces coincidencias.
4. **Pruebas negativas** (si puedes ejecutar): XML mal formado, duplicados, UUID duplicado con contenido distinto, RFC receptor diferente, UUID relacionado inexistente, saldo insoluto incorrecto, PDF alterado o incompatible; y que una carga inválida **no destruya** resultados previos.
5. **Seguridad:** XXE y `DOCTYPE`, XSS (renderizado de datos del documento como texto), `eval`/código dinámico, solicitudes externas o CDN, límites de tamaño, manejo de archivos, inyección de fórmulas en Excel, versiones de dependencias con vulnerabilidades conocidas.
6. **Reglas fiscales:** ¿usa el `Total` del CFDI tipo P como importe? ¿concilia solo por importe? ¿aplica tolerancias silenciosas? ¿duplica importes en pagos agrupados o parcialidades? ¿confunde coincidencia operativa con cumplimiento fiscal?

## Formato de entrega
- **Dictamen:** `APTO`, `APTO CON OBSERVACIONES` o `NO APTO`, con justificación.
- **Hallazgos** clasificados por severidad (`Crítico` / `Alto` / `Medio` / `Bajo` / `Informativo`): descripción, **evidencia**, impacto y recomendación.
- **Matriz de verificación:** cada comprobación marcada como **EJECUTADA** o **SOLO INSPECCIÓN**. No declares «PASS» lo que solo leíste.
- **Tabla de diferencias** entre tus resultados y los de la aplicación.
- **Límites de la auditoría** (qué no pudiste hacer).

Sé honesto/a: un dictamen favorable no debe ocultar pruebas no ejecutadas. Recuerda que los XML son sintéticos y que no se valida contra XSD, certificados ni timbrado.
