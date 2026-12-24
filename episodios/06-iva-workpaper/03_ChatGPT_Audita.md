# 03 · ChatGPT audita

**Dónde se ejecuta:** en la **misma conversación** del prompt 02, después de que ChatGPT entregó su cálculo ciego.
**Qué se adjunta ahora:** el Excel exportado por la aplicación construida por Claude (`Papel_de_Trabajo_IVA_<RFC>_<periodo>.xlsx`) y, si existen, capturas de la aplicación.

---

```text
Segunda etapa. Ya entregaste tu determinación independiente. Ahora adjunto el papel de trabajo en Excel que generó una aplicación construida por otra inteligencia artificial (Claude) con los mismos documentos y la misma especificación.

Audítalo contra tu propio cálculo. No cambies tus cifras para que coincidan; si descubres un error tuyo, dilo expresamente y corrígelo mostrando la causa.

REVISA
1. Estructura: que existan las hojas 01_Determinacion a 10_Parametros; que la hoja 01 esté formada por fórmulas que apunten a las hojas de detalle y no por valores pegados; que los totales de control den cero.
2. Recalcula: suma con código los renglones de las hojas 02, 03, 04 y 11 y compáralos con la hoja 01.
3. Compara renglón por renglón la determinación (A a N, proporción y retenciones) contra la tuya. Para cada diferencia: importe, operaciones que la explican (UUID, REP, parcialidad o referencia bancaria) y quién tiene razón según la especificación.
4. Compara a nivel operación: cobros y pagos reconocidos por una herramienta y no por la otra; importes distintos en la misma operación.
5. Compara las excepciones: las que detectaste tú y no la aplicación, y al revés.
6. Revisa el tratamiento de: PUE sin evidencia, coincidencias solo por importe, REP con varios nodos o varios documentos, parcialidades, cancelados con movimiento bancario, duplicados, retenciones (a terceros, al contribuyente y enteradas), proporción (solo gastos MIXTO) y notas de crédito por fecha de aplicación.
7. Trazabilidad: elige cinco importes de la hoja 01 y síguelos hasta el UUID, el nodo XML y el movimiento bancario usando la hoja 09.

ENTREGA
A. Dictamen: COINCIDE / COINCIDE CON OBSERVACIONES / NO COINCIDE.
B. Tabla comparativa de la determinación: renglón, tu cifra, cifra de la aplicación, diferencia.
C. Hallazgos numerados, cada uno con: severidad (crítica, alta, media, baja), descripción, evidencia (UUID, hoja y celda), regla de la especificación, efecto en pesos y corrección propuesta.
D. Errores propios que hayas encontrado en tu cálculo ciego.
E. Objeciones a la especificación misma (no a la aplicación), por separado.
F. Qué ejecutaste con código y qué revisaste solo por inspección.

No des por bueno nada que no hayas comprobado.
```

## Actualización 2.0 — lo que la primera auditoría enseñó a pedir

Además de comparar cifras, pide al auditor que **ataque los insumos**. Agrega al prompt:

```
No te limites a comparar el resultado. Altera los insumos de uno en uno y dime si la herramienta se defiende:
duplica un renglón de un auxiliar, cambia una fecha a un año imposible, borra un factor, pon un porcentaje de 200 %,
carga un estado de cuenta de otro RFC, repite un complemento de pago con otro UUID, cambia el nombre del archivo
duplicado, carga una segunda empresa sin reiniciar y edita el Excel exportado (estatus y premisas).
Para cada alteración indica: cambio en la cantidad a cargo, alerta nueva o ausencia de alerta, y si el papel sigue
pudiendo cerrarse. Distingue defectos de programación de criterios que requieren juicio profesional.
Entrega hallazgos con identificador, severidad, evidencia reproducible y criterio de aceptación.
```
