#!/usr/bin/env -S node --disable-warning=ExperimentalWarning
import { add } from './agregar.ts';
import { UserError } from './almacen.ts';
import { view } from './ver.ts';

const COMMANDS = `Comandos:
  gastos agregar <monto> <categoría> [motivo]   Anota un gasto con la fecha de hoy
  gastos ver                                    Muestra los gastos por categoría`;

function run([command, ...args]: string[]): void {
  switch (command) {
    case undefined:
      return console.log(COMMANDS);
    case 'agregar':
      return add(args);
    case 'ver':
      return view();
    default:
      throw new UserError(`No existe el comando "${command}".\n${COMMANDS}`);
  }
}

try {
  run(process.argv.slice(2));
} catch (error) {
  if (!(error instanceof UserError)) throw error;
  console.error(error.message);
  process.exitCode = 1;
}
