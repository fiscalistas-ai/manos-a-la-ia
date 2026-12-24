# 05 · Claude agrega el criterio del fiscalista (segunda instrucción, en vivo)

**Dónde se ejecuta:** en la misma sesión de Claude Code de la construcción, dentro de `C:\ManosIA\E05_vivo`, después de la demostración y del experimento del complemento faltante. No cierres Claude Code antes de pegarla.
**Qué pide:** un apartado «Criterio del fiscalista» para un solo caso: la factura PPD recibida, pagada por transferencia y sin complemento de pago. Es el caso de la sesión 1.
**Qué no es:** no es una regla fiscal autorizada. Es una política parametrizable: la herramienta reserva por omisión y registra la decisión del fiscalista, con su motivo. Registrar una decisión no la vuelve correcta: la deja documentada.
**Ninguna versión anterior lo tiene:** ni la 1.0 ni la 2.1 permiten liberar este caso; las dos lo dejan como pendiente.
**Este archivo no va en la carpeta aislada.** Ábrelo en el Bloc de notas desde aquí y pega solo el bloque.

---

```text
Vas a agregar a IVA_Workpaper.html un apartado llamado «Criterio del fiscalista». No cambies ninguna otra regla ni ningún resultado cuando no haya decisiones registradas.

EL CASO
Una factura PPD recibida y vigente, pagada por transferencia, cuyo complemento de pago (REP) no está en el lote. Hoy la herramienta no reconoce su IVA, deja el retiro bancario como movimiento sin soporte y deja la factura en pendientes. Eso es correcto y se conserva. Lo que falta es que el fiscalista pueda ver esas partidas juntas, cuantificadas, y registrar su decisión.

CUÁNDO UNA PARTIDA ENTRA AL APARTADO (deben cumplirse todas)
1. Hay un retiro bancario del periodo que quedó sin soporte.
2. Su importe es igual, al centavo, al saldo insoluto de una sola factura PPD recibida, vigente y sin REP por ese saldo. Si coincide con más de una factura, no entra: queda como hasta ahora.
3. El concepto del movimiento bancario nombra al proveedor de esa factura.
4. La fecha del retiro no es anterior a la fecha de la factura.
La coincidencia solo por importe sigue sin conciliar: aquí se exigen además el proveedor y la unicidad.

TRATAMIENTO
- Por omisión: RESERVAR. El IVA no entra a la determinación. La partida aparece en el apartado con folio, proveedor, fecha e importe del retiro, referencia bancaria, IVA de la factura e IVA que se acreditaría.
- Decisión del fiscalista, partida por partida: «Acreditar con evidencia bancaria». Exige un motivo escrito de al menos 20 caracteres; sin motivo no se aplica. Se puede revertir.
- Si se decide acreditar: el IVA se toma de los nodos de impuestos del CFDI, en proporción a lo pagado sobre el total, y se le aplican las mismas reglas que a cualquier erogación (porcentaje deducible, destino y proporción). El retiro queda conciliado como «evidencia bancaria sin REP».
- El hallazgo por el complemento faltante NO desaparece con la decisión: se mantiene con severidad alta y con la leyenda «acreditado por decisión del fiscalista; falta el REP».
- Al registrar o revertir una decisión se recalcula todo: determinación, pantallas, hallazgos y estado de revisión.

EN PANTALLA
- Nueva pestaña «Criterio del fiscalista» con: una explicación de dos líneas, el total de IVA reservado, el total acreditado por decisión, y la tabla de partidas con su tratamiento actual, el campo de motivo y el botón para decidir o revertir.
- En el dashboard, un indicador «IVA sujeto a criterio» con el importe reservado.
- Texto fijo en la pestaña: «La herramienta no decide. Registra tu decisión y tu motivo; no los valida ni los convierte en criterio autorizado.»

EN EL EXCEL
- Hoja nueva 12_Criterio_Fiscalista con las partidas, su tratamiento, el motivo y el IVA.
- Si hay partidas acreditadas por decisión, entran a la hoja 03 marcadas como «Decisión del fiscalista · sin REP», de modo que las fórmulas de la hoja 01 sigan cuadrando con el motor y la diferencia sea cero.

CÓMO TRABAJAR
- Usa tus herramientas de archivos (Write y Edit) y, en la terminal, solo `node build.js` y `node pruebas/probar.js`, una por llamada, sin cd, sin && y sin tuberías.
- No abras ni simules un navegador: lo pruebo yo.
- No modifiques el laboratorio. Trabaja solo dentro de esta carpeta.

PRUEBA QUE DEBES EJECUTAR Y REPORTAR
Agrega a pruebas/probar.js un caso que cargue los XML del laboratorio omitiendo en memoria el archivo 85BCF3F7-E322-5F58-BD34-4C2E7B112DE2.xml, y reporta:
a) cuántas partidas entran al apartado, con folio e IVA;
b) la cantidad a cargo con la partida reservada;
c) la cantidad a cargo con la decisión de acreditar registrada;
d) que con el laboratorio completo no entra ninguna partida y la determinación no cambia.
No conoces las cifras correctas: repórtalas como salgan.

Al terminar, dime en tres líneas qué funciona, qué no probaste y qué decidiste por tu cuenta.
```

---

## Qué revisar al aire (el desarrollador calculó estas referencias aparte; no las digas como «la respuesta correcta»)

Con la copia del laboratorio sin el complemento (`C:\ManosIA\E05_caso_sin_REP\XML`):

| Momento | Qué debe verse |
|---|---|
| Sin decisión | Una partida: factura P13-1493, retiro de $80,888.99 del 7 de noviembre, IVA $11,157.10 reservado |
| Con la decisión de acreditar | El IVA acreditable sube $11,157.10 y el hallazgo por el complemento faltante sigue visible |
| Con el laboratorio completo | Ninguna partida en el apartado |

Las cantidades a cargo de referencia están en `06_CONTROL_PRIVADO\Cifras_de_Control\Cifras_de_Control_V21_por_vista.md`.

Si la segunda instrucción no termina a tiempo, o el resultado no es el esperado, se dice tal cual: «esto es lo que alcanzó a construir» o «esto es un hallazgo». No se sustituye por otra versión: el respaldo 2.1 no tiene este apartado.
