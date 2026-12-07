Recibes la aplicación «Conciliador Fiscal y Bancario — Manos a la IA E03» y los hallazgos documentados de la auditoría independiente. Tu tarea es **corregir exclusivamente esos hallazgos**.

## Reglas
1. **Conserva la versión original** sin cambios (por ejemplo, en una carpeta `v1_original`) y entrega la corregida como `v2_corregida`.
2. Para cada hallazgo, **antes de corregirlo**, confirma que puedes reproducirlo y describe cómo. Si no puedes reproducirlo, dilo y no cambies nada por ese hallazgo.
3. **No agregues funcionalidades** ni refactorices código no relacionado con los hallazgos. No cambies las reglas de negocio del fiscalista (importes en centavos, sin tolerancias, evidencia nivel A/B/solo-importe-nunca, unicidad mutua, un uso por retiro y por nodo Pago).
4. Después de corregir, **ejecuta nuevamente** las pruebas del Prompt 02 (todas, no solo las afectadas) y entrega la matriz actualizada distinguiendo ejecutado de inspeccionado.
5. Entrega un **registro de cambios**: hallazgo → causa → corrección (archivos y líneas) → prueba que lo verifica.

## Entregables
- Carpeta `v1_original` y carpeta `v2_corregida`.
- `REGISTRO_DE_CAMBIOS.md` y la matriz de pruebas actualizada.

**Una versión corregida no se considera aprobada hasta que pase una nueva auditoría independiente.** Indícalo expresamente al final de tu entrega.
