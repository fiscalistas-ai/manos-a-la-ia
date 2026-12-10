# Episodio 02 · Tu dashboard no debería morir con el Excel

25 de noviembre de 2026 · Manos a la IA · Fiscalistas.AI

[Ver sesión completa en YouTube](https://youtube.com/live/XhJnVCZx3W8)

## Descargas del episodio 02 · v1.0.0

[Release e02-v1.0.0](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e02-v1.0.0) · **Manos a la IA #02 — Dashboard reutilizable con IA**

| Paquete | Descarga directa |
|---|---|
| Excel de práctica, sin HTML ni respuestas | [E02_Laboratorio.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e02-v1.0.0/E02_Laboratorio.zip) |
| Cinco prompts originales | [E02_Prompts.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e02-v1.0.0/E02_Prompts.zip) |
| Aplicación HTML original publicada | [E02_Aplicacion_HTML.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e02-v1.0.0/E02_Aplicacion_HTML.zip) |
| Kit completo, con referencias separadas | [E02_Kit_Completo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e02-v1.0.0/E02_Kit_Completo.zip) |
| Huellas SHA-256 de los cuatro ZIP | [SHA256SUMS.txt](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e02-v1.0.0/SHA256SUMS.txt) |

Todos extraen `E02/`. Para la auditoría independiente del Prompt 3, adjunta únicamente los dos Excel válidos del laboratorio; no adjuntes el kit completo, el HTML ni `respuestas-referencia/`. Consulta las referencias solo al terminar.

El HTML de E02 es la versión v4 de la sesión en vivo y se conserva intacto. El kit incluye también el HTML base y el Excel original de E01 necesarios para construir la evolución. La auditoría del ensayo previo no se transfiere automáticamente a la versión en vivo.

[Procedimiento reutilizable de publicación](../../docs/PUBLICAR_EPISODIOS.md).

## Materiales
- [Dashboard base E01](../01-dashboard/dashboard-ejemplo.html)
- [Excel original (240 movimientos)](../01-dashboard/movimientos.xlsx)
- [Dashboard reutilizable v4 de la sesión en vivo](dashboard-reutilizable.html): descarga y abre localmente en Chrome o Edge actualizado.
- [Excel nuevo (48 movimientos)](movimientos-nuevos.xlsx)
- [Excel inválido para pruebas de rechazo](movimientos-invalidos.xlsx)
- [Cinco prompts de la práctica](prompts/)
- [Validación y limitaciones](VALIDACION.md)

Datos ficticios. Los controles internos no sustituyen una auditoría independiente.

## Reproduce la práctica

1. Adjunta el dashboard base y los dos Excel válidos en Claude y ejecuta [Prompt 1](prompts/01-claude-construccion.md).
2. Adjunta el Excel inválido y ejecuta [Prompt 2](prompts/02-claude-pruebas.md).
3. En ChatGPT, inicia una conversación nueva con los dos Excel válidos y ejecuta [Prompt 3](prompts/03-chatgpt-auditoria-excel.md).
4. Adjunta la aplicación y el Excel inválido en esa conversación y ejecuta [Prompt 4](prompts/04-chatgpt-auditoria-aplicacion.md).
5. Evalúa los hallazgos. El [Prompt 5](prompts/05-correccion-opcional.md) es opcional y requiere una nueva auditoría.
