# 04 · Claude corrige

**Dónde se ejecuta:** Claude Code, en la misma carpeta aislada donde construyó la aplicación.
**Qué se pega:** la sección de hallazgos (C) del dictamen de ChatGPT.

---

```text
Un auditor independiente (ChatGPT) revisó IVA_Workpaper.html y su Excel contra un cálculo propio hecho solo con los documentos originales. Estos son sus hallazgos:

<<< PEGA AQUÍ LOS HALLAZGOS DEL AUDITOR >>>

Trabaja así:

1. Clasifica cada hallazgo antes de tocar código:
   - PROCEDE: la aplicación se aparta de 00_Especificacion_Fiscal.md o tiene un error de lectura o de cálculo. Lo corriges.
   - NO PROCEDE: la aplicación cumple la especificación y el auditor se equivoca. No cambias nada y explicas por qué, citando la regla y la operación (UUID, nodo XML o referencia bancaria).
   - CRITERIO: la diferencia nace de una regla marcada como «pendiente de revisión profesional» o de un caso que la especificación no cubre. No decides tú: lo dejas como excepción visible y lo anotas para el fiscalista.
2. No cambies una cifra solo para coincidir con el auditor. Cada corrección debe poder explicarse con una regla y reproducirse con una operación concreta del laboratorio.
3. Para cada hallazgo que PROCEDE: reproduce el error con la operación señalada, corrige la causa (no el síntoma), vuelve a procesar el laboratorio completo y verifica que no cambió ningún otro renglón que no debía cambiar.
4. Vuelve a exportar el Excel y comprueba que la hoja 01 sigue siendo de fórmulas y que el control fórmula contra motor da cero.

ENTREGA
A. Tabla: número de hallazgo, clasificación, causa raíz, archivo y función modificados, efecto en pesos en la determinación.
B. Determinación antes y después de las correcciones.
C. Lista de puntos que quedan a criterio del fiscalista.
D. CAMBIOS.md actualizado y PRUEBAS.md con las pruebas ejecutadas después de corregir, con su resultado real.

Si un hallazgo no puede reproducirse, dilo; no lo des por corregido.
```

## Actualización 2.0 — reglas de una corrección derivada de auditoría

```
Congela la versión auditada y trabaja en un directorio nuevo. Lee completo el dictamen antes de tocar el código.
Por cada hallazgo: reprodúcelo en la versión congelada, corrige la causa y demuestra con una prueba que ya no ocurre.
No ajustes el código para igualar las cifras del auditor ni conviertas sus criterios en reglas definitivas:
los criterios que requieren juicio profesional se parametrizan como políticas y quedan pendientes de aprobación.
Prohibido: excepciones por RFC, UUID, folio, importe o nombre de archivo; alterar un laboratorio o una prueba para que pase.
Si no estás de acuerdo con un hallazgo, preséntalo con evidencia reproducible; no lo descartes.
Entrega: matriz de atención (causa raíz, evidencia, impacto, corrección, archivos, prueba, resultado), comparativo
entre versiones, decisiones fiscales pendientes y un paquete independiente para la siguiente auditoría.
No declares terminado el trabajo mientras exista un defecto crítico de programación sin resolver.
```
