# Manos a la IA #06 — IVA Workpaper
23 de diciembre de 2026 · Construcción de la herramienta de determinación mensual de IVA.
Continuación del episodio 05 (criterio antes del código). Los archivos originales dicen E05, sesión 2; aquí se conserva su contenido y se publica como episodio 06.
1. Para construir, extrae Laboratorio y Prompts en la misma carpeta E06; comparte con Claude Code únicamente la especificación, el prompt 01, el laboratorio principal y vendor. No compartas el respaldo.
2. Para el cálculo independiente, usa una conversación nueva de ChatGPT y el prompt 02 junto con E05_Insumos_Calculo_Ciego.zip; no adjuntes presentación, respaldo, resultado de Claude ni kit completo.
3. Después contrasta con el prompt 03 y usa el 04 para corregir. El 05 permite documentar decisiones del fiscalista sobre incidencias de REP faltante; no es una autorización fiscal automática.
4. Consulta el respaldo solo al final, con el laboratorio secundario. No es la aplicación nueva construida en vivo; su dictamen técnico y de cierre fiscal real es NO APTO.
Todos los CFDI, cuentas y nombres del laboratorio son ficticios. PDF del formato de laboratorio, no estados de cuenta reales. Los criterios técnicos no sustituyen la validación legal vigente ni el juicio profesional. Licencia de los materiales pendiente de definición; las dependencias mantienen sus licencias.

## Descargas — v1.0.1

[Release e06-v1.0.1](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e06-v1.0.1)

| Paquete | Descarga |
|---|---|
| Laboratorio principal: 262 XML, 2 PDF, 7 auxiliares y paquete de cálculo ciego | [E06_Laboratorio.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e06-v1.0.1/E06_Laboratorio.zip) |
| Especificación, cinco prompts y bibliotecas | [E06_Prompts.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e06-v1.0.1/E06_Prompts.zip) |
| Respaldo congelado y laboratorio secundario (151 XML) | [E06_IVA_Workpaper_Respaldo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e06-v1.0.1/E06_IVA_Workpaper_Respaldo.zip) |
| Kit completo, incluyendo presentación PDF y PPTX | [E06_Kit_Completo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e06-v1.0.1/E06_Kit_Completo.zip) |
| Huellas SHA-256 | [SHA256SUMS.txt](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e06-v1.0.1/SHA256SUMS.txt) |

La versión 1.0.1 corrige notas de los prompts 01 y 05 y del LEEME del respaldo; ver «Fe de erratas y precisiones». La publicación original sigue disponible en el [Release e06-v1.0.0](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e06-v1.0.0).

## Video
- Episodio 05 (antecedente): [Criterio antes del código](https://www.youtube.com/live/6wv8K1WqKfM).
- Episodio 06: [Construcción en vivo](https://www.youtube.com/live/v79uMF6q-KE).
- [Laboratorio interactivo de criterio IVA](https://fiscalistas.ai/labs/iva-criterio/).

## Fe de erratas y precisiones

- **Ejemplo de redondeo en la especificación 1.1.** La sección de política numérica usa 0.9292 como ejemplo de redondeo a cuatro decimales. Ese valor coincide con la proporción de acreditamiento que resulta del laboratorio principal. La especificación se publica tal como se usó en la transmisión y no se modificó; quien quiera repetir el ejercicio estrictamente a ciegas debe saber que tanto Claude Code como ChatGPT leen ese número antes de calcular. Las 20 reglas y el resultado no dependen del ejemplo.
- **Insignia de la aplicación de respaldo.** IVA Workpaper 2.1 muestra en pantalla «pendiente de nueva auditoría independiente». La aplicación está congelada byte a byte y por eso conserva ese texto; la cuarta auditoría independiente ya concluyó y su resultado es el que se indica en esta página y en el LEEME del respaldo.
- **Notas de los prompts 01 y 05.** El 25 de diciembre de 2026 se limpiaron los encabezados y las notas de esos dos archivos, que traían referencias internas de la preparación. Los bloques que se pegan en Claude Code no cambiaron.

## Procedencia y auditoría
El ZIP entregado por el presentador contiene la presentación de la segunda sesión, la especificación fiscal 1.1, cinco prompts y los laboratorios sintéticos, junto con la aplicación de respaldo. No contiene el archivo nuevo construido durante la transmisión en su carpeta pública. Se excluyeron controles, resultados esperados, salidas de referencia, material de ensayo interno, configuraciones de aislamiento y documentos de conducción. Las pruebas de distribución verifican integridad y selección, no equivalen a una nueva auditoría técnica ni fiscal.
