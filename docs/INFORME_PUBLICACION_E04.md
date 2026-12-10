# Informe de publicación · Episodio 04 · NominAudit

[Release e04-v1.0.0 — Manos a la IA #04: NominAudit, CFDI de nómina y aguinaldo](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e04-v1.0.0).

[Transmisión](https://www.youtube.com/watch?v=6TQE_y8Slnk) · Sesión del 9 de diciembre de 2026.

## Materiales, etiqueta y commit

Commit de materiales y destino exacto de la etiqueta: [`6da1f04626d124f53f963a0b6ee916f473f04c77`](https://github.com/fiscalistas-ai/manos-a-la-ia/commit/6da1f04626d124f53f963a0b6ee916f473f04c77). La versión interna de las fuentes es v4; la primera distribución GitHub se identifica como `e04-v1.0.0`. No son la misma numeración.

Antes de publicar se comprobó que no existían el Release ni la etiqueta E04. Se creó un borrador nuevo, se verificaron sus cinco adjuntos y se publicó como entrega más reciente, sin sobrescribir publicaciones previas.

## Archivos publicados

| Archivo | Bytes | SHA-256 |
|---|---:|---|
| [E04_Kit_Completo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_Kit_Completo.zip) | 445,695 | `d3f374577767e47921fcfa68733d682f0ef974e535f9c216d469a1dbbe5d2b35` |
| [E04_Laboratorio.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_Laboratorio.zip) | 375,389 | `5a1380447b042c1d67901af8dc81dfe8c7a400b919d57bc4842e78a4a3132fdc` |
| [E04_NominAudit_Respaldo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_NominAudit_Respaldo.zip) | 26,570 | `e1c64582de3685bb0b8137ef514535e8c2146158c8ffe3a48fecfcf50831d837` |
| [E04_Prompts.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_Prompts.zip) | 10,146 | `64df6f04cb22111a1a7f5e78149d5efc958f59584e4ea8c42490612f7ace5183` |
| [SHA256SUMS.txt](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/SHA256SUMS.txt) | 349 | `a544ff81b20ec015d9c6a37f3c1a803aa3d7e74929796261cab4f2c56020a23d` |

`SHA256SUMS.txt` contiene las huellas de los cuatro ZIP; su propia huella aparece arriba como evidencia adicional. Los manifiestos de revisión son evidencia local y no un sexto adjunto del Release.

## Selección pública y conservación

Los dos ZIP finales proporcionados comparten 266 archivos idénticos byte por byte. Se importaron 263 fuentes originales: 250 XML principales, cuatro negativos, LEEME de práctica, cinco prompts, HTML de respaldo, presentación y actualización original de versiones. Todos conservan sus bytes, tanto en Git como en los paquetes.

El kit operativo original no se publica completo. Sus 11 archivos exclusivos —controles privados y QA— se excluyeron del repositorio y los ZIP. También se omitieron tres documentos compartidos de conducción, guion y promoción. Se añadieron instrucciones públicas, alcance y validación de distribución, sin modificar los originales seleccionados.

El laboratorio contiene 250 XML principales, 100 grupos RFC patrón/trabajador y cuatro negativos separados. Los 250 principales llevan marca de simulación y UUID de laboratorio distintos. Incluyen alteraciones técnicas deliberadas; su lectura sintáctica no acredita que superen las reglas del ejercicio.

El kit público incluye la presentación original de 15 diapositivas. Las referencias públicas están separadas en `referencias/` y no contienen las respuestas o controles privados del presentador. El cálculo ciego del Prompt 02 recibe solo los 250 XML principales, sin kit completo, HTML, presentación ni referencias. La especificación `00` es histórica y las correcciones del Prompt `01` prevalecen.

## Aplicación y límites de las comprobaciones

`NominAudit.html` se distribuye como **versión de respaldo suministrada en los kits v4**. No se acredita que sea el HTML generado durante la sesión. Los archivos de QA y dictámenes privados no se publican ni se presentan como pruebas nuevas o como validación transferible a otra versión.

Durante la publicación no se ejecutó una nueva auditoría funcional del HTML ni se verificaron normativa, catálogos, XSD, timbrado, estatus SAT, generalidad o cobertura anual. Los parámetros de aguinaldo de los prompts y presentación son los del ejercicio suministrado; no se certifica su vigencia. Los datos, retenciones e identificadores son simulados.

## Pruebas ejecutadas

| Comprobación | Resultado |
|---|---|
| Herramientas y acceso | Git y GitHub CLI disponibles; autenticación segura y permisos suficientes; no se solicitaron tokens |
| ZIP recibidos | CRC correcto; comparación exacta de los 266 archivos compartidos |
| Fuentes originales | 263 archivos importados idénticos a los adjuntos, también verificados en el commit |
| Episodios anteriores | 166 archivos de E01–E03 idénticos al commit inicial `1af8afca014bce257e20322d5e25626ad8c0a88a` |
| Privacidad | Lista revisada de archivos, marcadores sintéticos, patrones de credenciales e inspección del contenido de la presentación; controles privados y QA excluidos |
| Paquetes | CRC, entradas únicas y huellas de cada entrada correctas antes de publicar y tras descargar |
| Descarga pública | Cinco adjuntos HTTP 200 sin autenticación, idénticos byte por byte a los locales y a los digests de GitHub |
| Hashes | Los cuatro ZIP coinciden con SHA256SUMS; comprobada también la huella del archivo de hashes |
| Enlaces externos | 36 URL HTTP 200, incluidos descargas, video y documentación revisada |
| Referencias locales | 19 destinos existentes en README principal y documentos del episodio |
| Enlaces dentro de ZIP | Todos los destinos relativos de los Markdown de los cuatro paquetes existen |
| Video | Título y canal Fiscalistas.AI comprobados con YouTube oEmbed, además de su disponibilidad pública |
| Publicación | Cinco adjuntos subidos, tamaño y digest comprobados en borrador; Release público y etiqueta en el commit previsto |
| Releases anteriores | Títulos, notas, commits objetivo y metadatos estables de E01–E03 sin cambios; sus 15 adjuntos y tres etiquetas permanecen intactos |
| Licencias | Texto de licencia principal conservado; no se concede una nueva licencia abierta |

La inspección de privacidad no es una garantía absoluta de ausencia de información sensible. HTTP 200 acredita disponibilidad, no reproduce ni evalúa el contenido del video. Las pruebas anteriores de los otros episodios no se extienden a esta aplicación.

## Fuentes recibidas y evidencia local

| ZIP recibido, no publicado completo | SHA-256 original |
|---|---|
| E04_NominAudit_Kit_Operativo_v4.zip | `67682066b40cd512a88cf3f199a8de38ad9cb5afda075f3599861abb010acf90` |
| E04_NominAudit_Participante_v4.zip | `e563c8ca0837a23b74cb2a93907c0ba9e1b1d070332fcf67aa7f09577a36b692` |

Se conservan localmente `FUENTES_IMPORTADAS.json`, `MANIFIESTO.json`, `VERIFICACION_PREVIA.json`, `VERIFICACION_PUBLICA.json` y `VERIFICACION_DESCARGAS.json`. No contienen las filas ni los resultados de los controles privados. Los contadores de descarga de GitHub pueden aumentar al comprobar disponibilidad.

[Guía del episodio](../episodios/04-nomina-nominaudit/README.md) · [Procedimiento reutilizable](PUBLICAR_EPISODIOS.md) · [Informe consolidado E01–E04](INFORME_CONSOLIDADO_E01_E02_E03.md).
