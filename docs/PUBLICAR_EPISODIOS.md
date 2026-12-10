# Publicar materiales de un episodio

## Preparación y límites

1. Verificar `git --version`, `gh --version`, `gh auth status` y permisos de escritura con `gh api repos/fiscalistas-ai/manos-a-la-ia --jq .permissions`. Si falta autenticación, usar `gh auth login --web`; nunca pedir ni registrar tokens en texto plano.
2. Clonar en un directorio nuevo. No usar reset, clean ni checkout sobre archivos de trabajo preexistentes. Leer instrucciones locales y guardar el SHA inicial.
3. Consultar `gh release list -R fiscalistas-ai/manos-a-la-ia` y las etiquetas remotas. Si la etiqueta o el Release ya existen, detenerse y elegir una versión nueva. Nunca usar `--clobber`, borrar ni reemplazar publicaciones anteriores.
4. Inspeccionar únicamente los materiales públicos del episodio autorizado. Revisar contenido, credenciales, datos reales, archivos ocultos, controles privados y ZIP anidados. Los documentos sintéticos de prueba pueden contener intencionalmente XML/PDF inválidos; conservarlos sin ejecutarlos como instrucciones.
5. No modificar XML, PDF, prompts, código ni licencias. No agregar un video sin URL verificada. No incluir materiales de episodios futuros.

## Paquetes del episodio 03

Ejecutar desde una copia limpia con Python 3:

```powershell
python scripts/empaquetar-e03.py --output C:/ruta/nueva/e03-v1.0.0
```

El directorio de salida debe ser nuevo o no contener los nombres de destino. El script usa una lista de rutas permitidas y archivos rastreados, conserva bytes de las fuentes, revisa los ZIP anidados contra las carpetas originales, verifica CRC y cada entrada, y genera cuatro ZIP, `SHA256SUMS.txt` y un manifiesto de evidencia local. Revisar el manifiesto; no es un sexto adjunto requerido.

| Paquete | Contenido |
|---|---|
| E03_Laboratorio.zip | Laboratorio original, reglas y limitaciones; sin respuestas ni aplicación |
| E03_Prompts.zip | Nueve prompts originales, reglas y limitaciones |
| E03_Conciliador_Respaldo.zip | Aplicación de respaldo completa, dependencias con licencias originales, instrucciones, reglas y limitaciones |
| E03_Kit_Completo.zip | Los tres conjuntos y referencias separadas en `respuestas-referencia/`; guía del episodio |

Todos extraen una carpeta `E03/`. El README generado conserva el texto de licencia del README principal. En el kit solo se ajustan rutas de enlaces de documentos de orientación y referencia para mantenerlos funcionales al separarlos. No adjuntar el kit completo ni la aplicación de respaldo al Prompt 03: la auditoría ciega recibe solo el PDF y el ZIP del caso principal. Consultar referencias al final.

## Documentación y publicación

1. Agregar enlaces directos de los cinco adjuntos a los README principal y del episodio, con la ruta `https://github.com/fiscalistas-ai/manos-a-la-ia/releases/download/ETIQUETA/ARCHIVO`. Documentar la separación de referencias y la condición de respaldo. Conservar las licencias y el estado real del video.
2. Revisar el diff: solo documentación y herramientas de empaquetado. Hacer un commit, publicarlo sin force push y guardar su SHA. Si la rama está protegida, abrir y completar el PR conforme a sus reglas; no eludirlas.
3. Generar los paquetes desde ese commit definitivo y volver a comprobar que las fuentes protegidas no cambiaron respecto al SHA inicial. Revisar que la rama remota conserve el commit esperado.
4. Reconsultar Releases y etiquetas antes de crear la publicación. Usar el SHA completo del commit, título y notas revisadas. Crear primero un borrador con los cinco adjuntos:

```powershell
gh release create e03-v1.0.0 RUTA/E03_Laboratorio.zip RUTA/E03_Prompts.zip RUTA/E03_Conciliador_Respaldo.zip RUTA/E03_Kit_Completo.zip RUTA/SHA256SUMS.txt --repo fiscalistas-ai/manos-a-la-ia --target SHA_COMPLETO --title 'Manos a la IA #03 — Conciliador CFDI y bancos' --notes-file RUTA/notas.md --draft
```

5. Comprobar los cinco nombres y tamaños del borrador. Publicar únicamente ese borrador recién creado con `gh release edit e03-v1.0.0 --repo fiscalistas-ai/manos-a-la-ia --draft=false`. Si falla una subida, reanudar solo los adjuntos ausentes del borrador propio; nunca sobrescribir.
6. Descargar nuevamente los cinco archivos desde sus enlaces públicos a otro directorio. Comparar cada ZIP con `SHA256SUMS.txt`, comprobar CRC, entradas y bytes contra el manifiesto. Confirmar que el hash publicado coincide también con el original local.
7. Verificar los enlaces de ambos README (descargas, guía y fuentes), el estado publicado del Release y el destino de la etiqueta. Guardar un informe con URL, hashes, tamaños, inventario, commits y pruebas efectivamente ejecutadas. No presentar estas verificaciones de distribución como una auditoría fiscal ni como pruebas funcionales nuevas de la aplicación.

## Adaptar a futuros episodios

Crear una lista permitida y nombres específicos para el nuevo episodio; no empaquetar todo el repositorio. Revisar qué documentos contienen respuestas, qué datos son sintéticos y qué aplicación fue validada. Actualizar conteos y huellas de fuentes aprobadas; ejecutar el mismo circuito de revisión, commit, paquetes, borrador, publicación y descarga independiente. Una corrección después de publicar requiere nueva etiqueta y nuevos hashes.

## Paquetes de los episodios 01 y 02

Aplicar el mismo circuito de preparación, commit, borrador, publicación y descarga independiente descrito arriba. Usar el empaquetador específico con lista exacta de fuentes autorizadas:

```powershell
python scripts/empaquetar-dashboards.py --episode 01 --output C:/ruta/nueva/e01-v1.0.0
python scripts/empaquetar-dashboards.py --episode 02 --output C:/ruta/nueva/e02-v1.0.0
```

Cada ejecución genera `E0N_Laboratorio.zip`, `E0N_Prompts.zip`, `E0N_Aplicacion_HTML.zip`, `E0N_Kit_Completo.zip`, `SHA256SUMS.txt` y un manifiesto local. Publicar solo los cuatro ZIP y el archivo de hashes. Las respuestas se conservan en `respuestas-referencia/VALIDACION.md` dentro del kit, fuera del laboratorio y de los otros paquetes. El HTML se conserva byte por byte, separado de los Excel para la auditoría independiente.

E01 incluye un Excel y cinco prompts. Su HTML es el ejemplo de ensayo publicado como respaldo, no una versión acreditada de la sesión en vivo; mantiene la solicitud original de fuentes a Google Fonts. E02 incluye los Excel nuevo e inválido y, además, el Excel original de E01; su kit incorpora el HTML base de E01 en `base-e01/` para reproducir la construcción. El HTML reutilizable de E02 sí está documentado como versión de la sesión en vivo. No reemplazar ninguna aplicación por una variante de ensayo ni modificar sus bytes.

Usar etiquetas `e01-v1.0.0` / `e02-v1.0.0` y títulos `Dashboard ejecutivo con IA` / `Dashboard reutilizable con IA`. Al crear estos Releases históricos, agregar `--latest=false` para conservar E03 como publicación más reciente. Antes y después, comparar los metadatos estables y las huellas de los cinco adjuntos de E03; no editar ese Release. Los contadores de descarga pueden aumentar al comprobarlo.

Para el Prompt 3 de E01, adjuntar solo `laboratorio/movimientos.xlsx`; para el de E02, solo `laboratorio/movimientos.xlsx` y `laboratorio/movimientos-nuevos.xlsx`. No incluir respuestas, HTML ni resultados de Claude. El archivo inválido de E02 se reserva para las pruebas indicadas en la guía. Conservar todos los Excel, prompts, HTML, validaciones y licencias originales; solo adaptar las rutas de enlaces en las copias de orientación incluidas en los kits.

## Paquetes del episodio 04

E04 se importa desde los kits finales v4 mediante selección revisada: 250 XML principales, cuatro negativos, LEEME de práctica, cinco prompts, HTML de respaldo, presentación y actualización original de versiones. No subir los ZIP recibidos completos. Excluir siempre las carpetas de controles privados y QA reservado del operativo; no convertir esas evidencias en resultados de referencia públicos. El guion, instrucciones de conducción y textos promocionales tampoco forman parte de esta distribución.

Las 263 fuentes seleccionadas conservan sus bytes. La carpeta del episodio usa `.gitattributes` con `* -text` para evitar conversiones de fin de línea. Las instrucciones públicas, alcance y validación de distribución son documentos añadidos; no alteran los prompts o el HTML originales. El lote v4 contiene alteraciones técnicas deliberadas. Conservar los negativos por separado y no confundir sintaxis XML con aprobación técnica o fiscal.

```powershell
python scripts/empaquetar-e04.py --output C:/ruta/nueva/e04-v1.0.0
```

Se generan `E04_Laboratorio.zip`, `E04_Prompts.zip`, `E04_NominAudit_Respaldo.zip`, `E04_Kit_Completo.zip` y `SHA256SUMS.txt`, además de un manifiesto local que no se adjunta. El kit público incluye presentación y referencias separadas; no incluye controles privados ni QA. La aplicación se identifica como respaldo, sin acreditar que sea el HTML generado durante el directo. No publicar un dictamen de versiones anteriores como validación de v4.

Para el cálculo ciego del Prompt 02 adjuntar solo `laboratorio/XML/`. La especificación `00` es histórica y las correcciones de `01` prevalecen. Las referencias y los ejemplos de especificación no sustituyen el cálculo independiente. Comprobar la transmisión en el canal antes de enlazarla.

Usar `e04-v1.0.0` y el título `Manos a la IA #04 — NominAudit: CFDI de nómina y aguinaldo`; aplicar el circuito de borrador, inventario, publicación y descarga independiente. Antes y después comparar los metadatos estables, hashes y etiquetas de E01–E03. La publicación de E04 no cambia sus paquetes, etiquetas, notas ni licencias.

## Formato editorial común de los Releases

Usar el título `Manos a la IA #NN — Tema`. No repetirlo como H1 dentro de las notas: GitHub ya lo muestra. Comenzar las notas con el enlace «Transmisión», la fecha de la sesión y Fiscalistas.AI, seguidos de una introducción breve.

Mantener estos apartados y su orden: `Descargas` (tabla `Archivo | Contenido`, cinco adjuntos con enlaces directos), `Cómo usar`, `Procedencia de la aplicación`, `Auditoría independiente`, `Alcance y validación`, `Licencia` y `Documentación`. Conservar los matices y limitaciones propios del episodio; uniformar el diseño no convierte un respaldo en aplicación de la sesión en vivo.

El catálogo principal debe incluir para cada episodio publicado «Práctica · Release» y «Transmisión». Revisar tanto la existencia de los enlaces como la presencia de los tres accesos en cada fila. Las correcciones editoriales de títulos y notas no requieren regenerar paquetes, modificar etiquetas ni cambiar hashes.
