# Episodio 04 · NominAudit: CFDI de nómina y aguinaldo

9 de diciembre de 2026 · Manos a la IA · Fiscalistas.AI

**Video:** [Transmisión](https://www.youtube.com/watch?v=6TQE_y8Slnk).

Construye un verificador local de CFDI de nómina y compara sus resultados con un cálculo independiente. Los materiales corresponden a los kits finales v4 suministrados: **250 XML sintéticos, 100 trabajadores y cuatro negativos**. El lote principal incluye alteraciones técnicas deliberadas; no es un lote de documentos aprobados.

## Descargas

[Release e04-v1.0.0](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e04-v1.0.0) · **Manos a la IA #04 — NominAudit: CFDI de nómina y aguinaldo**

| Paquete | Descarga directa |
|---|---|
| XML de práctica, sin aplicación ni referencias | [E04_Laboratorio.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_Laboratorio.zip) |
| Cinco archivos de prompts originales | [E04_Prompts.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_Prompts.zip) |
| Aplicación HTML · versión de respaldo | [E04_NominAudit_Respaldo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_NominAudit_Respaldo.zip) |
| Kit público completo, sin controles privados ni QA reservado | [E04_Kit_Completo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_Kit_Completo.zip) |
| Huellas SHA-256 de los cuatro ZIP | [SHA256SUMS.txt](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/SHA256SUMS.txt) |

Todos extraen `E04/`. El kit público completo es una selección revisada de materiales para participantes; no es el ZIP operativo del presentador. No se publican controles privados ni sus resultados, evidencias QA reservadas, guion de conducción o textos de promoción. Los archivos originales del laboratorio, los prompts, el HTML y la presentación conservan sus bytes.

## Materiales y procedencia

- [Laboratorio](laboratorio/): `XML/` contiene los 250 comprobantes simulados; `Negativos/` contiene duplicado, malformado, moneda y neto. Lee el [LEEME original](laboratorio/LEEME.md).
- [Prompts](prompts/): especificación histórica `00` y cuatro instrucciones `01`–`04`. Las correcciones del Prompt 01 prevalecen sobre la especificación histórica. Los ejemplos de esa especificación no son las respuestas del lote v4.
- [Aplicación de respaldo](nominaudit-respaldo/README.md): `NominAudit.html` suministrado en la carpeta de respaldo de los kits v4. No se acredita que sea el HTML generado durante la sesión en vivo.
- [Presentación original](presentacion/E04_NominAudit.pptx): 15 diapositivas para acompañar el ejercicio.
- [Contexto original de versiones](referencias/ACTUALIZACION_ORIGINAL.md) y [validación de distribución y límites](referencias/VALIDACION_Y_LIMITACIONES.md): consultar después del cálculo independiente. No contienen controles privados del presentador.
- [Alcance y limitaciones](ALCANCE_Y_LIMITACIONES.md).

## Reproduce la práctica

1. Extrae los paquetes en una carpeta nueva. Conserva separados `laboratorio/`, `prompts/`, `nominaudit-respaldo/`, `presentacion/` y `referencias/`.
2. **Claude construye:** en otra carpeta copia solo los 250 XML de `laboratorio/XML/`. Utiliza los prompts `00_Especificacion_historica.txt` y `01_Claude_construye.txt` en una conversación nueva. No adjuntes el respaldo ni referencias.
3. **ChatGPT calcula a ciegas:** abre una conversación independiente y usa `02_ChatGPT_calculo_ciego.txt` con únicamente los 250 XML principales. No adjuntes el kit completo, el HTML, la presentación, resultados de Claude ni referencias. No agregues los negativos a esta carga inicial.
4. **ChatGPT verifica la aplicación:** después de obtener el cálculo independiente, adjunta el HTML construido y utiliza `03_ChatGPT_verifica.txt`. Prueba los negativos por separado y distingue pruebas ejecutadas, inspección y pendientes.
5. **Claude corrige, si procede:** usa `04_Claude_corrige.txt` con los defectos reproducibles. Conserva el original y somete cada versión corregida a nueva auditoría.
6. **Exploración del respaldo:** extrae todo el paquete, abre `nominaudit-respaldo/NominAudit.html` en el navegador y selecciona archivos XML, no un ZIP. Esta ruta permite explorar el material suministrado; no sustituye la construcción ni la auditoría independientes.

## Alcance educativo

Los parámetros de aguinaldo incluidos en los prompts y la presentación son los del laboratorio suministrado; esta publicación no verifica su vigencia normativa ni sustituye el análisis fiscal. Los XML no son CFDI auténticos ni certificados XSD. Las retenciones y los datos de identidad son simulados. La publicación comprueba distribución e integridad; no certifica que el respaldo implemente o haya superado todas las reglas de la especificación.

## Licencia

Pendiente de definición. No se concede todavía una licencia abierta para redistribuir o comercializar los materiales. Las dependencias de terceros conservan sus propias licencias.
