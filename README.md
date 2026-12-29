# Piloto: gastos

Herramienta de terminal para anotar gastos. Es un proyecto de prueba para ensayar una metodología de desarrollo con agentes de IA, no un producto.

## Cómo se usa

Hace falta Node 22.18 o más. Para instalar el comando `gastos`, desde la carpeta del proyecto:

```
npm link
```

Para anotar un gasto se escribe el monto, la categoría y, si querés, el motivo:

```
$ gastos agregar 5000 comida almuerzo con Ana
Anotado: $ 5.000 en comida (almuerzo con Ana)
```

Si la categoría tiene varias palabras, va entre comillas: `gastos agregar 5000 "comida afuera"`.

## Cómo se trabaja

- `dev` recibe cada cambio por PR, con la CI en verde.
- `main` recibe solo entregas aprobadas por una persona.
