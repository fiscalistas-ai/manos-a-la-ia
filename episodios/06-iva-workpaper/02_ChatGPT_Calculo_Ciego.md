# 02 · ChatGPT calcula a ciegas

**Dónde se ejecuta:** ChatGPT con análisis de datos, en una conversación nueva, sin memoria ni archivos de cálculos o auditorías anteriores.
**Qué se adjunta:** `E05_Insumos_Calculo_Ciego.zip`, que contiene `Laboratorio_Principal/` (XML, Bancos, Auxiliares) y `00_Especificacion_Fiscal.md` (versión 1.1).
**Qué NO se adjunta:** la aplicación, su Excel, capturas ni ningún resultado de Claude.
**Precisión de la proporción:** cuatro decimales, hasta el diezmilésimo (CFF 17-A, último párrafo), conforme a la especificación 1.1. Los cálculos ciegos anteriores se hicieron con la especificación histórica de seis decimales: no se reutilizan ni se modifican.

---

```text
Actúa como auditor fiscal independiente especializado en IVA mexicano y en análisis de datos. Vas a determinar el IVA mensual de un contribuyente ficticio usando exclusivamente los documentos originales que adjunto y la especificación fiscal pública. No has visto ni verás, en esta etapa, ningún cálculo hecho por otra herramienta.

ADJUNTO
E05_Insumos_Calculo_Ciego.zip, con:
1. Laboratorio_Principal/ — carpeta XML (CFDI 4.0 emitidos y recibidos: ingreso, egreso y complementos de pago 2.0), carpeta Bancos (dos estados de cuenta en PDF) y carpeta Auxiliares (Excel).
2. 00_Especificacion_Fiscal.md (versión 1.1) — alcance, reglas R01 a R20, determinación y política numérica.

DATOS DEL ENCARGO
- Contribuyente: el RFC que aparece como emisor o receptor en todos los comprobantes.
- Periodo: el de los estados de cuenta.

LO QUE DEBES HACER
1. Descomprime y haz inventario: archivos físicos, UUID únicos, duplicados, tipos de comprobante por lado (emitido/recibido) y cancelados según Estado_CFDI.xlsx.
2. Lee los PDF bancarios con código (no a ojo). Comprueba que cada cuenta cuadre renglón por renglón.
3. Programa en Python, con el tipo Decimal, la conciliación y el cálculo conforme a la especificación. Lee bases e impuestos de los nodos del XML; no dividas entre 1.16. Ubica cada pago por el atributo FechaPago de su nodo.
4. Aplica la política numérica de la sección 6: half-up por renglón; proporción a 4 decimales (hasta el diezmilésimo, art. 17-A, último párrafo, CFF), en una sola división exacta y con un solo redondeo a la mitad hacia arriba. No redondees primero a más decimales.
5. Si una regla de la especificación te parece incorrecta o incompleta frente a la LIVA, su Reglamento o la RMF 2026, calcula primero conforme a la especificación y después explica tu objeción con fundamento, cuantificando el efecto.

ENTREGA
A. Tabla de determinación con los renglones A a N de la sección 5 de la especificación, más el IVA retenido a terceros por enterar y la proporción con 4 decimales, indicando además el numerador y el denominador exactos.
B. Archivo calculo_ciego_cobros.csv: una fila por cobro reconocido (UUID del CFDI, UUID del REP si aplica, número de nodo Pago, parcialidad, fecha, base 16%, IVA 16%, base 0%, exento, no objeto, IVA retenido).
C. Archivo calculo_ciego_pagos.csv: una fila por pago reconocido, con IVA trasladado, IVA retenido, % deducible, destino, factor e IVA acreditable.
D. Lista de excepciones por tipo, con UUID o referencia bancaria e importe.
E. Lista de operaciones pendientes (no reconocidas) y su motivo.
F. Tus objeciones normativas, si las hay, cada una con fundamento y efecto en pesos.
G. Qué verificaste ejecutando código y qué afirmas solo por inspección.

REGLAS
- No estimes. Si no puedes leer un archivo, dilo y detente en ese punto.
- No ajustes cifras para que cuadren con nada: no existe una cifra de referencia a tu alcance.
- Este es un cálculo nuevo. No reutilices cifras, código ni conclusiones de cálculos o auditorías anteriores, tuyos o ajenos; verifica antes de empezar que el ZIP coincide con su MANIFIESTO_SHA256.txt.
- Guarda estos resultados: en la siguiente etapa los compararás contra otra herramienta.
```
