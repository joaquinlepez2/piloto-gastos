# 02 · Ver gastos por categoría

**Estado:** aprobada el 2026-12-29

## Para qué

> El objetivo es poder ver el gasto separado por categoría para llevar el conteo de cuanto dinero se está destinando a cada cosa. Si se tiene todo agrupado es complicado ver tendencias o puntos donde se pueda ahorrar.

## Qué hace

`gastos ver` muestra cada categoría con sus anotaciones y, debajo, el total:

```
comida
  $ 5.000   almuerzo con Ana
  $ 3.000   verdulería
  Total: $ 8.000

transporte
  $ 2.000   (sin motivo)
  Total: $ 2.000
```

## Qué no hace

- No filtra por mes ni por fecha: muestra todo lo anotado.
- No muestra las fechas ni un total general.
- No modifica ni borra gastos.

## Casos

1. Anoto 5.000 y 3.000 en comida, y 2.000 en transporte → veo comida con total 8.000 y transporte con total 2.000.
2. Hay varias categorías → aparece primero la de mayor total.
3. Una categoría tiene varios gastos → aparecen en el orden en que los anoté.
4. Anoto en "Comida" y en "comida" → es la misma categoría y aparece como "comida".
5. Un gasto no tiene motivo → dice "(sin motivo)".
6. No hay ningún gasto → dice "Todavía no hay gastos anotados", sin error.

## Cómo lo pruebo yo

Anoto los tres gastos del ejemplo, ejecuto `gastos ver` y comparo con la pantalla de arriba.

## Depende de

01 · Anotar un gasto
