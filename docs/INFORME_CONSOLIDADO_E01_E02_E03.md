# Informe consolidado de publicación — Manos a la IA 01, 02, 03 y 04

## Publicaciones

| Episodio | Release | Estado | Commit de la etiqueta |
|---|---|---|---|
| 01 | [Manos a la IA #01 — Dashboard ejecutivo con IA](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e01-v1.0.0) | Publicado | `fe4894200699170ec363cafcf0118aefcc886e66` |
| 02 | [Manos a la IA #02 — Dashboard reutilizable con IA](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e02-v1.0.0) | Publicado | `fe4894200699170ec363cafcf0118aefcc886e66` |
| 03 | [Manos a la IA #03 — Conciliador CFDI y bancos](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e03-v1.0.0) | Notas y README actualizados; adjuntos intactos | `2fd00b3b79c944186718d925fc2c625a31aa6e4e` |
| 04 | [Manos a la IA #04 — NominAudit: CFDI de nómina y aguinaldo](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e04-v1.0.0) | Publicado; cinco adjuntos verificados | `6da1f04626d124f53f963a0b6ee916f473f04c77` |

Antes de crear E01/E02, se comprobaron Releases y etiquetas remotas: solo existía E03. Cada publicación nueva se creó como borrador, se verificaron sus cinco adjuntos y se publicó sin sobrescribir nada. En esa etapa E03 se mantuvo como Release más reciente; E01 y E02 se publicaron con `--latest=false`. Tras publicar E04, `e04-v1.0.0` pasó a ser la entrega más reciente, sin modificar las notas, paquetes, etiquetas ni hashes de E01–E03.

## Episodio 01 — distribución e integridad

Laboratorio: el Excel original de 240 movimientos, sin HTML ni respuestas. Prompts: cinco originales. Aplicación: HTML original publicado. Kit: todos esos materiales, guía y `respuestas-referencia/VALIDACION.md` separada. Todos extraen `E01/`.

**Procedencia conservada:** el repositorio identifica el HTML de E01 como ejemplo de ensayo y respaldo, no como archivo acreditado de la sesión en vivo. Se publicó esa fuente intacta, sin inventar una aplicación de transmisión ausente. Conserva su solicitud original de fuentes a Google Fonts.

| Archivo publicado | Bytes | SHA-256 |
|---|---:|---|
| [E01_Aplicacion_HTML.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e01-v1.0.0/E01_Aplicacion_HTML.zip) | 12,371 | `36f69e88fb0fc7974e4e1cae988da00b4504ea7f804924ff781ebd3c506f8864` |
| [E01_Kit_Completo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e01-v1.0.0/E01_Kit_Completo.zip) | 35,584 | `ce9bfbfb1bf865846407ea2566746834c54f0091998083a8c8fc0529763446ea` |
| [E01_Laboratorio.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e01-v1.0.0/E01_Laboratorio.zip) | 15,577 | `892a0c2683f7c5bd570878ce828450a8507922a8a5734e9366d2a5bbd52afa3e` |
| [E01_Prompts.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e01-v1.0.0/E01_Prompts.zip) | 5,982 | `ff5bed1095df9c0291010c97b2eb60210d26bb4d3d99cd4fb99c9b3205d53f09` |
| [SHA256SUMS.txt](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e01-v1.0.0/SHA256SUMS.txt) | 349 | `bd1c4b474eae5f53461dec4d6c1be9fabaa1dda5163a3d264d026700d5815025` |

## Episodio 02 — distribución e integridad

Laboratorio: Excel nuevo de 48 movimientos, Excel inválido de 12 filas de prueba y Excel original de E01. Los tres conservan exclusivamente la hoja `Movimientos`. Prompts: cinco originales. Aplicación: dashboard reutilizable v4 de la sesión en vivo, íntegro. Kit: incluye también `base-e01/dashboard-ejemplo.html`, necesario para construir la evolución, y respuestas separadas. Todos extraen `E02/`.

La validación del ensayo previo no se transfiere a la aplicación de la sesión en vivo. No se corrigió, sustituyó ni reformateó ningún HTML, Excel o prompt. El Excel inválido conserva deliberadamente sus errores.

| Archivo publicado | Bytes | SHA-256 |
|---|---:|---|
| [E02_Aplicacion_HTML.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e02-v1.0.0/E02_Aplicacion_HTML.zip) | 93,549 | `65e14809ce330a7cea8caec76cb1201deac40f699ce5e117d694d04258f34748` |
| [E02_Kit_Completo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e02-v1.0.0/E02_Kit_Completo.zip) | 136,540 | `5794c1161ece903d5923c6b74e83d847e4d6bbde3b1b16cef87a2c7217ed2378` |
| [E02_Laboratorio.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e02-v1.0.0/E02_Laboratorio.zip) | 25,139 | `7c90d33c69a931d7e4d676bb61247aa58dde20c49e0938bd6870e6697021a804` |
| [E02_Prompts.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e02-v1.0.0/E02_Prompts.zip) | 5,070 | `d066471a5191db49a5089d2a8c58a12b1c791f114148480d359f3171bace6f98` |
| [SHA256SUMS.txt](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e02-v1.0.0/SHA256SUMS.txt) | 349 | `539e5ee88ce8a2bd57fbafaee9a6e64f435d70dcd299d2e73e87a62e9c7eb25b` |

## Episodio 03 — conservación y revalidación

**Video:** [Transmisión](https://www.youtube.com/watch?v=k7be1WfqVa4).

El enlace corresponde al video del canal Fiscalistas.AI que reemplaza la transmisión original con problemas de audio. La etiqueta visible queda como **«Transmisión»**, según la indicación editorial más reciente.

Durante la publicación inicial de E01/E02 se compararon antes y después los campos estables del Release: URL, etiqueta, título, estado de borrador, fecha de publicación, commit objetivo y notas. En sus adjuntos se compararon identificadores, nombres, tamaños, digests, estado, fechas y URL. No se encontró ningún cambio. Los contadores de descarga pueden aumentar por estas verificaciones públicas.

Los cinco adjuntos se descargaron de nuevo y coinciden byte por byte con los publicados anteriormente y sus hashes. Se repitieron CRC, validación de cada entrada y enlaces internos de los paquetes. La aplicación sigue identificada como versión de respaldo. En esa etapa inicial no se editó E03. Posteriormente se actualizaron únicamente el README principal, el README de E03 y las notas del Release para enlazar el video; sus paquetes, hashes y etiquetas permanecen intactos.

| Archivo publicado | Bytes | SHA-256 |
|---|---:|---|
| [E03_Conciliador_Respaldo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e03-v1.0.0/E03_Conciliador_Respaldo.zip) | 676,827 | `706488fc3967489fb6768e7247ff380db4f81dc843fd151a749ca761bdbb59dd` |
| [E03_Kit_Completo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e03-v1.0.0/E03_Kit_Completo.zip) | 1,085,276 | `e41b418daf0a08f185e81403353de0db53f1f9a9c5174d2063c0b1527e036b27` |
| [E03_Laboratorio.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e03-v1.0.0/E03_Laboratorio.zip) | 385,568 | `8eb37c85678d2e83ee828a1e300cdc86fcf5288d15efb2099f7799d87a13ebb8` |
| [E03_Prompts.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e03-v1.0.0/E03_Prompts.zip) | 25,937 | `0ad3b21c9d4beed4a180c64acda298bce9b1a88a153d817b974c9cdb1ed3274f` |
| [SHA256SUMS.txt](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e03-v1.0.0/SHA256SUMS.txt) | 354 | `068859a1e551d4df0a0719936d057178132759ea1459fde5c0e020e4c40fdb70` |

## Episodio 04 — NominAudit: distribución e integridad

**Video:** [Transmisión](https://www.youtube.com/watch?v=6TQE_y8Slnk) · Sesión del 9 de diciembre de 2026.

Las fuentes finales corresponden a los kits internos v4; su primera distribución GitHub es `e04-v1.0.0`. Laboratorio: 250 XML sintéticos principales para 100 trabajadores y cuatro negativos separados. Prompts: cinco archivos originales, incluida la especificación histórica `00`, sobre la que prevalecen las correcciones de `01`. Aplicación: HTML original NominAudit suministrado como **versión de respaldo**, sin acreditar que sea el archivo generado durante el directo. Kit: laboratorio, prompts, respaldo, presentación original de 15 diapositivas y referencias públicas separadas. Todos extraen `E04/`.

El lote principal v4 incluye alteraciones técnicas deliberadas y no representa un conjunto aprobado. Para el cálculo ciego del Prompt 02 adjuntar únicamente `laboratorio/XML/`, sin kit completo, HTML, presentación, resultados de Claude ni referencias. Probar los negativos por separado.

| Archivo publicado | Bytes | SHA-256 |
|---|---:|---|
| [E04_Kit_Completo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_Kit_Completo.zip) | 445,695 | `d3f374577767e47921fcfa68733d682f0ef974e535f9c216d469a1dbbe5d2b35` |
| [E04_Laboratorio.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_Laboratorio.zip) | 375,389 | `5a1380447b042c1d67901af8dc81dfe8c7a400b919d57bc4842e78a4a3132fdc` |
| [E04_NominAudit_Respaldo.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_NominAudit_Respaldo.zip) | 26,570 | `e1c64582de3685bb0b8137ef514535e8c2146158c8ffe3a48fecfcf50831d837` |
| [E04_Prompts.zip](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/E04_Prompts.zip) | 10,146 | `64df6f04cb22111a1a7f5e78149d5efc958f59584e4ea8c42490612f7ace5183` |
| [SHA256SUMS.txt](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/e04-v1.0.0/SHA256SUMS.txt) | 349 | `a544ff81b20ec015d9c6a37f3c1a803aa3d7e74929796261cab4f2c56020a23d` |

### Selección pública y conservación de E04

Los dos ZIP suministrados comparten 266 archivos idénticos. Se publicaron 263 fuentes originales sin modificar sus bytes: 250 XML principales, cuatro negativos, LEEME del laboratorio, cinco prompts, HTML, presentación y actualización original de versiones. Se excluyeron los 11 archivos exclusivos del operativo —controles privados y QA— y tres documentos compartidos de conducción, guion y promoción. Se añadieron instrucciones y limitaciones públicas, sin publicar controles ni respuestas privadas del presentador.

Las referencias públicas permanecen en `referencias/`, fuera de los paquetes de laboratorio y prompts. No contienen controles privados; su consulta no sustituye el cálculo independiente. No se subieron completos los ZIP originales recibidos.

| Comprobación de publicación de E04 | Resultado |
|---|---|
| Fuentes | 263 archivos seleccionados idénticos a los originales, también verificados en el commit |
| Episodios previos | 166 archivos de E01–E03 idénticos al commit inicial `1af8afca014bce257e20322d5e25626ad8c0a88a` |
| Integridad | CRC, entradas únicas y hashes por entrada correctos antes de publicar y tras descargar |
| Descarga pública | Cinco adjuntos HTTP 200, idénticos a los locales, a SHA256SUMS y a los digests de GitHub |
| Enlaces | 36 URL HTTP 200 y 19 referencias locales existentes en la revisión de publicación de E04 |
| Transmisión | Título y canal Fiscalistas.AI comprobados mediante YouTube oEmbed |
| Conservación | E01–E03 conservaron sus notas, 15 adjuntos, etiquetas y hashes |
| Licencias | Texto de licencia principal y fuentes conservados; no se concede una licencia abierta nueva |

Estas comprobaciones corresponden a la publicación de E04, no a una nueva ejecución funcional del HTML ni a una auditoría fiscal. No se verificaron normativa, catálogos, XSD, timbrado, estatus SAT, generalidad o cobertura anual. Los parámetros fiscales son los del ejercicio suministrado; los dictámenes y evidencias QA privados no se publican ni se transfieren a otras versiones.

Commit de materiales y etiqueta E04: [`6da1f04626d124f53f963a0b6ee916f473f04c77`](https://github.com/fiscalistas-ai/manos-a-la-ia/commit/6da1f04626d124f53f963a0b6ee916f473f04c77). Publicación del informe específico y su enlace: [`81d1461b5e4e1124ff9a40421595db11c554bbea`](https://github.com/fiscalistas-ai/manos-a-la-ia/commit/81d1461b5e4e1124ff9a40421595db11c554bbea).

[Informe específico de E04](INFORME_PUBLICACION_E04.md) · [Guía del episodio](../episodios/04-nomina-nominaudit/README.md).

Cada `SHA256SUMS.txt` contiene las huellas de sus cuatro ZIP. Sus propias huellas también aparecen en este informe como evidencia adicional.

## Fuentes protegidas y licencias de la publicación inicial E01–E03

Base de la publicación inicial de E01/E02: `2fd00b3b79c944186718d925fc2c625a31aa6e4e`. Se compararon 164 archivos protegidos de `episodios/` contra esa base: ningún cambio. Solo se excluyeron de esa comparación los README de E01 y E02, cuya actualización estaba autorizada. Se conservaron Excel, HTML, prompts, validaciones, XML, PDF, dependencias y licencias. Los archivos Excel anidados pasaron CRC; no contienen macros ni vínculos externos de libro.

No se agregaron materiales del episodio 04 y se conservó sin cambios su anuncio preexistente en el catálogo. El texto de licencia del README principal permanece idéntico. Los paquetes se construyeron con una lista exacta de archivos rastreados y un escaneo de patrones de credenciales; no se incluyeron controles privados, archivos de trabajo, credenciales ni temporales.

## Commits, catálogo y procedimiento

- [`fe4894200699170ec363cafcf0118aefcc886e66`](https://github.com/fiscalistas-ai/manos-a-la-ia/commit/fe4894200699170ec363cafcf0118aefcc886e66): README principal y catálogo, README de E01/E02, ampliación del procedimiento y nuevo empaquetador `scripts/empaquetar-dashboards.py`.
- [`2fd00b3b79c944186718d925fc2c625a31aa6e4e`](https://github.com/fiscalistas-ai/manos-a-la-ia/commit/2fd00b3b79c944186718d925fc2c625a31aa6e4e): publicación previa de E03, sin cambios en su etiqueta.

Se trabajó en una clonación nueva, `work/release-e0102-repo`, sin actualizar ni alterar la copia utilizada para E03. El checkout nuevo terminó limpio. No se usó force push.

[Procedimiento reutilizable actualizado](https://github.com/fiscalistas-ai/manos-a-la-ia/blob/fe4894200699170ec363cafcf0118aefcc886e66/docs/PUBLICAR_EPISODIOS.md) · [Empaquetador E01/E02](https://github.com/fiscalistas-ai/manos-a-la-ia/blob/fe4894200699170ec363cafcf0118aefcc886e66/scripts/empaquetar-dashboards.py).

## Pruebas ejecutadas en la publicación inicial E01–E03

| Comprobación | Resultado |
|---|---|
| Git / GitHub CLI / autenticación | Disponibles; sesión en almacén seguro y permisos de escritura/administración confirmados; no se solicitaron tokens |
| Ausencia previa de E01/E02 | Confirmada tanto para Releases como para etiquetas antes de cada creación |
| Borradores nuevos | Cinco adjuntos por Release; nombres, tamaños y digest de GitHub idénticos a los locales antes de publicar |
| Descarga pública sin autenticación | 15/15 adjuntos HTTP 200, idénticos byte por byte a los originales locales |
| SHA-256 | 12/12 ZIP coinciden con sus SHA256SUMS y manifiestos; comprobadas también las tres huellas del archivo de hashes |
| Integridad ZIP | CRC, entradas únicas y hash de cada entrada correctos para los 12 ZIP descargados; CRC correcto en ZIP y Excel anidados |
| Enlaces externos | 36/36 HTTP 200, incluidos Releases, descargas, documentación y videos ya documentados |
| Referencias locales de README | 55/55 destinos existentes; comprobado también el ancla de descargas |
| README publicados | Los cuatro README remotos coinciden con sus copias locales, normalizando terminaciones de línea |
| Enlaces internos de paquetes | Todos los destinos relativos de los Markdown resuelven dentro de su ZIP |
| Separación de referencias | Laboratorios sin HTML ni validaciones; respuestas únicamente en carpeta separada de los kits |
| Fuentes protegidas | 164/164 archivos idénticos a la base de esta ejecución; aplicaciones originales y licencias intactas |
| E03 | En esa etapa, metadatos y adjuntos estables sin cambios; se mantuvo como Release más reciente |
| Diff y checkout | Solo los cinco archivos autorizados de documentación/herramientas en el commit; diff --check correcto y checkout limpio |

## Actualización editorial posterior de E03

- [`3ae0b73d9735719407f9a163826478cd594450c3`](https://github.com/fiscalistas-ai/manos-a-la-ia/commit/3ae0b73d9735719407f9a163826478cd594450c3): enlace del video incorporado al README principal y al README de E03, tras verificar el canal y la referencia explícita desde el video original.
- Notas del [Release E03](https://github.com/fiscalistas-ai/manos-a-la-ia/releases/tag/e03-v1.0.0): se sustituyó el aviso de video pendiente por el enlace verificado. Esta edición de notas no genera un commit Git ni cambia el commit de la etiqueta.
- [`ebb03587604c05ba7e8bc8dac01b3b36e888262a`](https://github.com/fiscalistas-ai/manos-a-la-ia/commit/ebb03587604c05ba7e8bc8dac01b3b36e888262a): etiqueta visible del video unificada a **«Transmisión»** en ambos README. Las notas del Release usan la misma etiqueta.
- Este informe se actualizó para reflejar esos cambios sin regenerar ZIP, manifiestos ni archivos SHA256SUMS. Las copias de README incluidas en los paquetes publicados conservan su versión original.

### Comprobaciones de esta actualización

| Comprobación | Resultado |
|---|---|
| Alcance del commit editorial | Solo README principal y README de E03 |
| Notas del Release E03 | Enlace correcto y texto visible «Transmisión»; resto de notas conservado |
| E01 y E02 | Notas de Release intactas |
| Adjuntos | Los 15 conservan identificadores, tamaños, hashes, fechas y URL |
| Archivos locales publicados | Los 15 hashes coinciden con los digests de GitHub |
| Etiquetas Git | Las tres etiquetas y sus commits permanecen idénticos |
| Fuentes y licencias | Ningún cambio fuera de los README autorizados |
| Tablas de hashes de este informe | Las 15 filas permanecen idénticas |

`VERIFICACION_PUBLICA.json` y los informes de integridad originales documentan la publicación inicial; `VERIFICACION_ACTUALIZACION_EDITORIAL.json` documenta esta actualización posterior.

## Aclaración de las pruebas en Windows · 9 de diciembre de 2026

Se actualizó únicamente el apartado «Limitaciones» del [README del conciliador de respaldo](../episodios/03-conciliador-cfdi/conciliador-respaldo/README.md) para distinguir dos formas de inicio:

- **Apertura local en Chrome sobre Windows:** probada el 7 de diciembre de 2026, sin errores de consola ni solicitudes de red, conforme a la evidencia ya registrada en [VALIDACION.md](../episodios/03-conciliador-cfdi/VALIDACION.md).
- **Inicio con doble clic en `INICIAR_WINDOWS.bat`:** pendiente de prueba. Edge y Firefox tampoco se han probado.

La aclaración conserva las pruebas previas en Chromium/Linux y no afirma una nueva ejecución ni una auditoría independiente. Solo se editaron el README del respaldo y este informe. No se regeneraron paquetes ni se modificaron notas de Release, etiquetas o archivos de hashes. Las copias del README incluidas en los ZIP conservan la redacción original de la publicación.

Las tablas de archivos, tamaños y SHA-256 de este informe permanecen intactas. Las comprobaciones de conservación de fuentes de las secciones anteriores corresponden a sus respectivas etapas históricas; esta edición documental del README del respaldo es una excepción posterior expresamente autorizada y no modifica el código de la aplicación ni los datos de práctica.

### Alineación del documento de alcance

Posteriormente se aplicó la misma aclaración al apartado «Limitaciones de la aplicación de respaldo» de [ALCANCE_Y_LIMITACIONES.md](../episodios/03-conciliador-cfdi/ALCANCE_Y_LIMITACIONES.md). Este documento, el README del respaldo y `VALIDACION.md` distinguen de forma consistente la apertura local en Chrome sobre Windows ya probada del inicio mediante `INICIAR_WINDOWS.bat` todavía pendiente; Edge y Firefox siguen sin probarse.

Esta última edición afecta únicamente al documento de alcance y a este informe. Se conserva la condición de versión de respaldo y la auditoría externa pendiente. No se modifican el código, los datos de práctica, las licencias, las notas de los tres Releases, los paquetes, las etiquetas ni sus hashes. Los documentos incluidos en los ZIP y en las etiquetas conservan la versión histórica de su publicación.

## Auditoría independiente y límites

E01, Prompt 3: adjuntar únicamente el Excel de práctica. E02, Prompt 3: adjuntar únicamente los dos Excel válidos. E03, Prompt 03: adjuntar únicamente el PDF y Caso_Principal.zip. E04, Prompt 02: adjuntar únicamente los 250 XML principales de laboratorio/XML/, sin negativos en esa carga. Usar conversaciones nuevas y consultar las respuestas solo al terminar. No adjuntar kits completos ni aplicaciones a la etapa de auditoría ciega.

Esta ejecución verifica publicación, distribución, integridad y conservación de fuentes. No ejecuta nuevas pruebas funcionales de los dashboards ni una auditoría fiscal. HTTP 200 acredita disponibilidad del enlace, no evalúa el contenido de los videos. Las limitaciones originales de las aplicaciones siguen vigentes.

## Evidencia local

- `VERIFICACION_PUBLICA.json`: quince descargas, hashes, enlaces, README publicados y comparación estable de E03.
- `INTEGRIDAD_E01.json`, `INTEGRIDAD_E02.json`, `INTEGRIDAD_E03.json`: pruebas de paquetes descargados y conservación de fuentes.
- `SHA256SUMS_CONSOLIDADO.txt`: huellas de los quince adjuntos, con rutas de los directorios locales de salida.
- Los manifiestos detallados se conservan junto a los paquetes de cada episodio. Ninguno de estos archivos complementarios se agregó al Release E03 ni a los cinco adjuntos de cada Release.

## Incorporación de E04 al consolidado

Se incorporaron el Release, video, inventario, cinco adjuntos, hashes, commits, exclusiones y comprobaciones de E04. Las quince filas originales de hashes de E01–E03 se conservaron íntegramente y se añadieron las cinco de E04. El informe ahora reúne cuatro Releases y veinte adjuntos. Los resultados históricos de cada publicación permanecen identificados por etapa; no se presentan como un nuevo ensayo funcional.

Esta actualización documental mantiene la URL del informe y su enlace desde el README principal. No regenera ni modifica paquetes, notas de Release, etiquetas o archivos SHA256SUMS. La evidencia local de E04 se conserva junto a sus paquetes: `FUENTES_IMPORTADAS.json`, `MANIFIESTO.json`, `VERIFICACION_PREVIA.json`, `VERIFICACION_PUBLICA.json` y `VERIFICACION_DESCARGAS.json`.

## Uniformidad editorial de las cuatro publicaciones

Se añadió al catálogo principal el enlace del Release E03, que ya existía pero no aparecía junto a «Práctica». Los cuatro episodios muestran ahora «Práctica · Release» y «Transmisión».

Los títulos de los Releases siguen `Manos a la IA #NN — Tema`. Sus notas usan el mismo orden: transmisión y fecha de sesión, presentación breve, Descargas (tabla de cinco archivos con enlaces directos), Cómo usar, Procedencia de la aplicación, Auditoría independiente, Alcance y validación, Licencia y Documentación. Se eliminó el título duplicado dentro del cuerpo, pues GitHub ya muestra el título del Release.

La uniformidad es de presentación; no equipara las aplicaciones: E01 conserva el ejemplo de ensayo, E02 la versión de la sesión en vivo, E03 el respaldo previo y E04 el respaldo suministrado en los kits v4. Se mantienen las advertencias y limitaciones específicas. Las notas de los cuatro Releases y los títulos de E01/E02 se actualizaron deliberadamente como cambios editoriales; las afirmaciones de conservación de notas de apartados anteriores corresponden a sus etapas históricas.

No se renombraron ni reemplazaron adjuntos. Los veinte archivos conservan identificadores, tamaños y SHA-256; las cuatro etiquetas siguen apuntando a los mismos commits de materiales. Las tablas de hashes y las licencias permanecen intactas. Esta corrección no supone nuevas pruebas funcionales de las aplicaciones.
