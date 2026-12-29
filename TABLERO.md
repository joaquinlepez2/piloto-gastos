# Tablero

**Ahora:** plan de la tanda 1 aprobado el 2026-12-29. En curso: paso 2, escribir los tests.

## Tanda 1: anotar, ver y exportar gastos

**Resultado:** una herramienta de terminal usable de punta a punta.

**Por qué en este orden:** la 01 guarda los gastos y las otras dos los leen. Con la base lista, la 02 y la 03 avanzan en paralelo.

| # | Paso | Quién | Listo cuando | Estado |
|---|---|---|---|---|
| 0 | Comprobar el aislamiento en Orca | Orquestador | Un agente no llega a la sesión del usuario, a la clave ni a los tests | Hecho, con un caso sin probar (ver nota) |
| 1 | Subir las specs a `dev` | Orquestador | Están en GitHub | Hecho |
| 2 | Escribir los tests de las 3 specs | Verificador | Cada caso tiene su test | Pendiente |
| 3 | Explicar los tests sin ver las specs | Lector de tests | Lo que describe coincide con los casos | Pendiente |
| 4 | Programar la 01 | Programador | Pasa los tests y está en `dev` | Pendiente |
| 5 | Programar la 02 y la 03 a la vez | 2 programadores | Pasan los tests y están en `dev` | Pendiente |
| 6 | Introducir errores a propósito | Verificador | Los tests los detectan | Pendiente |
| 7 | Auditar todo | Auditor | Specs, tests, código y README coinciden | Pendiente |
| 8 | Probar la herramienta | Usuario | Hizo las tres pruebas de las specs | Pendiente |
| 9 | Escribir el resumen en `DIARIO.md` y aprobar | Usuario | La tanda está en `main` | Pendiente |

**Nota del paso 0:** no se probó en Orca si un agente puede pedir que un comando corra fuera del sandbox. La configuración lo desactiva y la documentación dice que el pedido se ignora. El usuario aceptó ese riesgo el 2026-12-29.

**Queda afuera:** corregir o borrar gastos, filtrar por fecha y publicar la herramienta.

| Spec | Casos | Estado |
|---|---|---|
| [01 · Anotar un gasto](specs/01-anotar-gasto.md) | 7 | Aprobada |
| [02 · Ver gastos por categoría](specs/02-ver-por-categoria.md) | 6 | Aprobada |
| [03 · Exportar los gastos](specs/03-exportar.md) | 8 | Aprobada |

## Costo por agente

| Paso | Agente | Tiempo | Tokens |
|---|---|---|---|
| 0 | Prueba de aislamiento | unos 2 min | 8.576 de salida, 39.296 de entrada nueva, 169.987 de caché |
