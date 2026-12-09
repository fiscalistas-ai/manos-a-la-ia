# Episodio 03 · Deja de conciliar CFDI y bancos a mano

2 de diciembre de 2026 · Manos a la IA · Fiscalistas.AI

**Video:** [Automatización Contable: Cruza Bancos y CFDI en un solo clic · Manos a la IA 03](https://www.youtube.com/watch?v=k7be1WfqVa4). Grabación con audio corregido; sustituye a la transmisión original que presentó problemas de audio.

Construye tu propio conciliador local: lee los XML de CFDI 4.0 (ingreso PUE y PPD, y pagos con Complemento de Recepción de Pagos 2.0) y el estado de cuenta bancario original en PDF, sin pasar nada a Excel.

## Descargas

### Release v1.0.0

[Manos a la IA #03 — Conciliador CFDI y bancos](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e03-v1.0.0)

| Paquete | Descarga directa |
|---|---|
| Laboratorio original XML + PDF, sin respuestas ni aplicación | [E03_Laboratorio.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e03-v1.0.0/E03_Laboratorio.zip) |
| Nueve prompts originales | [E03_Prompts.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e03-v1.0.0/E03_Prompts.zip) |
| Aplicación completa · versión de respaldo preparada antes de la sesión | [E03_Conciliador_Respaldo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e03-v1.0.0/E03_Conciliador_Respaldo.zip) |
| Kit completo, con respuestas de referencia separadas | [E03_Kit_Completo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e03-v1.0.0/E03_Kit_Completo.zip) |
| Huellas SHA-256 de los cuatro ZIP | [SHA256SUMS.txt](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e03-v1.0.0/SHA256SUMS.txt) |

Todos extraen la carpeta `E03/`. En el kit, consulta `respuestas-referencia/VALIDACION.md` **solo al terminar** la auditoría. No adjuntes el kit completo ni la aplicación de respaldo al Prompt 03: usa únicamente el PDF y `Caso_Principal.zip` del laboratorio. [Ver la grabación con audio corregido](https://www.youtube.com/watch?v=k7be1WfqVa4).

### Archivos individuales para adjuntar

| Archivo | Descarga directa |
|---|---|
| Estado de cuenta PDF | [PDF](https://raw.githubusercontent.com/fiscalistas-ai/manos-a-la-ia/main/episodios/03-conciliador-cfdi/laboratorio/Estado_de_cuenta_Mayo_2026.pdf) |
| Caso principal (71 XML) | [ZIP](https://raw.githubusercontent.com/fiscalistas-ai/manos-a-la-ia/main/episodios/03-conciliador-cfdi/laboratorio/Paquetes_para_adjuntar/Caso_Principal.zip) |
| Caso alternativo (15 XML) | [ZIP](https://raw.githubusercontent.com/fiscalistas-ai/manos-a-la-ia/main/episodios/03-conciliador-cfdi/laboratorio/Paquetes_para_adjuntar/Caso_Alternativo.zip) |
| Casos inválidos | [ZIP](https://raw.githubusercontent.com/fiscalistas-ai/manos-a-la-ia/main/episodios/03-conciliador-cfdi/laboratorio/Paquetes_para_adjuntar/Casos_Invalidos.zip) |

Para obtener la aplicación de respaldo y sus dependencias, descarga `E03_Conciliador_Respaldo.zip` de la tabla anterior, extrae todo el ZIP y sigue `E03/conciliador-respaldo/README.md`. No adjuntes el repositorio completo a las IA. [Procedimiento reutilizable de publicación](../../docs/PUBLICAR_EPISODIOS.md).

## Elige tu ruta

**A — Construir y auditar:** sigue la ruta principal 01C → 01D → 02 → 03 → 04 descrita abajo. Consulta las respuestas únicamente al final.

**B — Explorar:** abre [el conciliador de respaldo](conciliador-respaldo/) siguiendo su README, carga el PDF y los XML extraídos del ZIP principal. No es la aplicación construida en vivo.

## Materiales
- [Laboratorio fiscal XML + PDF](laboratorio/): estado de cuenta ficticio, 71 XML del caso principal, un caso alternativo y casos inválidos. Lee su [README](laboratorio/README.md).
- [Nueve prompts de la práctica](prompts/)
- [Reglas de conciliación](REGLAS_DE_CONCILIACION.md) que define el fiscalista.
- [Conciliador de respaldo](conciliador-respaldo/): aplicación preparada antes de la sesión; no es la que se construyó en vivo. Se sustituirá por la de la sesión cuando termine su revisión.
- [Validación y cifras de referencia](VALIDACION.md)
- [Alcance y limitaciones](ALCANCE_Y_LIMITACIONES.md)

Datos 100 % sintéticos y sin validez fiscal. Coincidencia operativa no es cumplimiento fiscal.

## Antes de empezar

Trabaja en una carpeta nueva, **fuera** de este repositorio, y copia en ella solo lo que indica cada paso. Si Claude o ChatGPT pueden leer `VALIDACION.md` o el conciliador de respaldo, dejan de construir y auditar por su cuenta.

## Reproduce la práctica

### Construcción con Claude Code (la ruta de la sesión)

1. Crea una carpeta de trabajo nueva y copia en ella solo [`Estado_de_cuenta_Mayo_2026.pdf`](laboratorio/Estado_de_cuenta_Mayo_2026.pdf) y la carpeta [`Caso_Principal`](laboratorio/Caso_Principal/) con sus 71 XML.
2. Abre Claude Code en esa carpeta y ejecuta el [Prompt 01C](prompts/01c-claude-code-etapa-a.md) (etapa A: versión funcional).
3. Cuando la aplicación cargue los 71 XML y el PDF y muestre el control de integridad bancaria, ejecuta en la misma carpeta y conversación el [Prompt 01D](prompts/01d-claude-code-etapa-b.md) (etapa B: trazabilidad, exportación a Excel y robustez).

### Alternativas y perfeccionamiento (opcionales)

- [Prompt 01B](prompts/01b-claude-code-construccion.md): Claude Code construye la versión completa con un solo prompt, en la misma carpeta de trabajo del paso 1. Tarda más.
- [Prompt 01](prompts/01-claude-construccion.md): Claude en chat, en una conversación nueva. Adjunta los 11 archivos de [`Muestra_para_Claude`](laboratorio/Paquetes_para_adjuntar/Muestra_para_Claude/) (el PDF y 10 XML representativos); los 71 XML se cargan después en la aplicación ya construida.
- [Ajuste de trazabilidad por factura](prompts/ajuste-trazabilidad-por-factura.md): opcional, para pegar en la conversación donde Claude construyó la aplicación. Una versión modificada requiere una nueva auditoría.

### Pruebas y auditoría independiente

4. Ejecuta el [Prompt 02](prompts/02-claude-pruebas.md) en Claude, en la conversación de construcción o en una nueva. Adjunta la aplicación construida (de preferencia en un .zip), el PDF y los paquetes `Caso_Principal.zip`, `Caso_Alternativo.zip` y `Casos_Invalidos.zip` de [`Paquetes_para_adjuntar`](laboratorio/Paquetes_para_adjuntar/). Si Claude no puede ejecutar código para descomprimirlos, corre las pruebas localmente y pásale los resultados.
5. En ChatGPT, inicia una conversación nueva con análisis de datos activado y ejecuta el [Prompt 03](prompts/03-chatgpt-auditoria-fuentes.md). Adjunta únicamente el PDF y `Caso_Principal.zip`. Es una auditoría ciega: no adjuntes la aplicación, los resultados de Claude ni cifras de referencia.
6. Cuando ChatGPT haya entregado sus resultados, ejecuta en esa misma conversación el [Prompt 04](prompts/04-chatgpt-auditoria-aplicacion.md). Adjunta la carpeta completa de la aplicación y su exportación a Excel o su documentación. Si la aplicación trae una carpeta `pruebas/` con valores esperados, exclúyela de una copia destinada a la auditoría; conserva el original.
7. Evalúa los hallazgos. El [Prompt 05](prompts/05-claude-correccion.md) es opcional: adjunta la aplicación, el dictamen y los hallazgos de ChatGPT, la matriz de pruebas del Prompt 02, el PDF y las carpetas de casos. Una versión corregida requiere una nueva auditoría.
8. Compara tus resultados con [VALIDACION.md](VALIDACION.md) y con el [conciliador de respaldo](conciliador-respaldo/).
