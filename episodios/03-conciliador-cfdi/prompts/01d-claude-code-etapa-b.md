Amplía la aplicación existente («Conciliador Fiscal y Bancario — Manos a la IA E03») **sin romper lo que ya funciona**. Conserva una copia de la versión actual en `v_etapa_A/`. Mantén todas las reglas de negocio ya definidas (centavos enteros, sin tolerancias, nivel A/B/solo-importe-nunca, unicidad mutua, un uso por retiro y por nodo Pago, estados separados).

## 1. Trazabilidad bidireccional dentro de la aplicación (sin abrir XML)
- Desde una **factura PPD**: botón «Ver» con una tabla de sus parcialidades: archivo y UUID del REP, nodo Pago, fecha de pago, saldo anterior, pagado, saldo insoluto, REF bancaria, página del PDF y estado.
- Desde un **REP** o nodo Pago: a qué facturas paga (UUID y archivo) y su retiro.
- Desde un **retiro**: qué documentos lo respaldan, la regla aplicada y el motivo; si no hay documentos, el motivo.
- Filtros por UUID de factura y por UUID del REP.

## 2. Exportación a Excel
Botón «Exportar a Excel» con hojas: Resumen, Integridad_Banco, Facturas_PUE, Facturas_PPD, REP_Nodos, Movimientos_Banco, Conciliaciones, Excepciones, Archivos. Importes como **números**, sin fórmulas; neutraliza celdas que empiecen con `=`, `+`, `-` o `@`. Usa una biblioteca local con versión fija en `vendor/` o escribe el XLSX directamente, lo que sea más rápido.

## 3. Robustez y seguridad
Límites: 2 MB por XML, 500 archivos, 20 MB por PDF. Una carga inválida (PDF alterado, sin XML válidos, PDF incompatible) **no debe destruir** resultados previos. Duplicados exactos se cuentan una vez; mismo UUID con contenido distinto: ambos documentos se excluyen como error de integridad. Un nodo Pago cuyo `Monto` no sea igual a la suma de `ImpPagado` es **error de integridad** (no se concilia).

## 4. Dos correcciones menores
- **Error de consola en `file://`:** al abrir con doble clic, Chrome registra «Unsafe attempt to load URL file:///… from frame with URL file:///… 'file:' URLs are treated as unique security origins». Localiza qué lo causa (probablemente `history.pushState`/`replaceState` o navegación por `#hash` al cambiar de pestaña) y elimínalo: guarda la pestaña activa en memoria, sin tocar la URL. La consola debe quedar **sin errores**.
- **Etiquetas de saldos:** en «Facturas PPD», la columna que hoy dice «Saldo bancariamente conciliado» muestra lo que **falta** por conciliar; renómbrala «Saldo bancario pendiente». Lo mismo con la tarjeta «Saldo PPD bancariamente conciliado» del resumen: «Saldo PPD bancario pendiente». Agrega la columna «Conciliado en banco» (lo ya conciliado) para que ambos importes sean visibles.

## Verificación (acotada)
Un solo navegador con `file://`. Ejecuta como máximo 15 comprobaciones: carga principal; repetida; un XML mal formado; `DOCTYPE`; PDF inválido que no destruye resultados; exportación de Excel que se abre y cuyos totales coinciden con la pantalla; y la trazabilidad completa de una factura PPD con dos parcialidades, de un pago agrupado y de un REP con dos nodos Pago. Después **recorre todas las operaciones** en la vista de trazabilidad y confirma que ningún campo obligatorio falta ni aparece «undefined».
No pruebes vista móvil ni otros navegadores. No ampliar la documentación más allá de actualizar el `README.md`.

Informa qué probaste, qué no, y el tiempo empleado. La aplicación ampliada **no se considera aprobada** hasta una auditoría independiente.
