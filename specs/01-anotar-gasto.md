# 01 · Anotar un gasto

**Estado:** aprobada el 2026-12-29

## Para qué

> El usuario debe poder anotar un gasto en la consola mediante texto, indicando la acción que realizará, el monto, la categoría y de forma opcional el motivo. Es la forma que tiene el usuario de registrar sus gastos en la aplicación.

## Qué hace

`gastos agregar <monto> <categoría> [motivo]` guarda el gasto con la fecha del día y confirma lo que anotó:

```
$ gastos agregar 5000 comida almuerzo con Ana
Anotado: $ 5.000 en comida (almuerzo con Ana)
```

Todo lo que sigue a la categoría es el motivo. Una categoría de varias palabras va entre comillas: `"comida afuera"`. La categoría se muestra siempre en minúsculas: si escribo "Comida", confirma "comida".

## Qué no hace

- No corrige ni borra gastos ya anotados.
- No permite elegir otra fecha: siempre es la de hoy.
- No maneja centavos ni otras monedas.

## Casos

1. Anoto un gasto con motivo → confirma monto, categoría y motivo.
2. Anoto un gasto sin motivo → lo guarda y confirma `Anotado: $ 2.000 en transporte`.
3. Cierro la terminal y la vuelvo a abrir → los gastos siguen ahí.
4. Escribo el motivo con varias palabras, con o sin comillas → se guarda completo.
5. Escribo `5000` o `5.000` → en los dos casos son cinco mil.
6. El monto no es válido: `abc`, `0`, `-500`, `50,75` o `5.5` → no guarda nada y explica cómo escribirlo.
7. Falta el monto o la categoría → no guarda nada y muestra un ejemplo de uso.

## Cómo lo pruebo yo

Anoto un gasto con motivo y otro sin motivo, cierro la terminal, la abro y compruebo con `gastos ver` que estén los dos. Después pruebo con un monto inválido.

## Depende de

Nada
