# 03 · Exportar los gastos

**Estado:** aprobada el 2026-12-29

## Para qué

> Esta función permite al usuario generar un archivo .csv con el listado de todos los gastos registrados en la aplicación.

## Qué hace

`gastos exportar` crea un archivo que se abre con LibreOffice o Excel, en la carpeta donde esté parado el usuario:

```
$ gastos exportar
Exportados 3 gastos a gastos-2026-12-29.csv
```

Al abrirlo, cada gasto es una fila:

| Fecha | Categoría | Monto | Motivo |
|---|---|---|---|
| 2026-12-29 | comida | 5000 | almuerzo con Ana |
| 2026-12-29 | comida | 3000 | verdulería |
| 2026-12-29 | transporte | 2000 | |

El nombre es automático, con la fecha del día. Las categorías se exportan en minúsculas.

## Qué no hace

- No filtra: exporta todo lo anotado.
- No agrega totales; se pueden calcular en la planilla.
- No importa gastos desde un archivo.

## Casos

1. Tengo 3 gastos → el archivo tiene los títulos y 3 filas, en el orden en que los anoté.
2. El monto se exporta como número, sin `$` ni puntos → la planilla lo puede sumar.
3. Un motivo tiene comas, punto y coma o comillas → queda completo en su celda.
4. Hay tildes o eñes, como "verdulería" → se ven bien al abrirlo.
5. Un gasto no tiene motivo → la celda queda vacía.
6. Ya existe un archivo con ese nombre → no lo pisa: avisa y no exporta nada.
7. No hay gastos → dice "Todavía no hay gastos anotados" y no crea ningún archivo.
8. Después de exportar → `gastos ver` muestra lo mismo que antes.

## Cómo lo pruebo yo

Anoto los tres gastos del ejemplo, ejecuto `gastos exportar`, abro el archivo en LibreOffice y compruebo que las columnas estén separadas y que los montos se puedan sumar.

## Depende de

01 · Anotar un gasto
