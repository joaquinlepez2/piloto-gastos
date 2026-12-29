// Reads and saves the expenses: one JSON object per line, in the order they were added.
import { appendFileSync, mkdirSync, readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

export type Expense = {
  date: string; // Local date, YYYY-MM-DD.
  amount: number;
  category: string; // Lowercase.
  reason: string; // Empty when there is none.
};

/** A problem to be explained to the user, in Spanish, without technical details. */
export class UserError extends Error {}

export function readExpenses(): Expense[] {
  const file = dataFile();
  let bytes: Buffer;
  try {
    bytes = readFileSync(file);
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') return [];
    throw new UserError(`No se pudo leer el archivo de gastos: ${file}\nRevisá que tengas permiso para leerlo.`);
  }
  try {
    return parseExpenses(bytes);
  } catch {
    throw new UserError(
      `El archivo de gastos está dañado: ${file}\nNo se modificó nada. Reparalo o movelo a otro lugar para poder seguir.`,
    );
  }
}

/** Only ever appends, so what was already saved is never rewritten. */
export function saveExpense(expense: Expense): void {
  readExpenses(); // Refuses to add to a damaged file.
  const file = dataFile();
  try {
    mkdirSync(dataFolder(), { recursive: true });
    appendFileSync(file, JSON.stringify(expense) + '\n');
  } catch {
    throw new UserError(
      `No se pudo guardar el gasto en: ${file}\nRevisá que tengas permiso para escribir ahí y espacio en el disco.`,
    );
  }
}

/** 1234567 -> "$ 1.234.567" */
export function formatAmount(amount: number): string {
  return '$ ' + String(amount).replace(/\B(?=(\d{3})+$)/g, '.');
}

function dataFolder(): string {
  return join(process.env.XDG_DATA_HOME || join(homedir(), '.local', 'share'), 'gastos');
}

function dataFile(): string {
  return join(dataFolder(), 'gastos.jsonl');
}

function parseExpenses(bytes: Buffer): Expense[] {
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  if (text === '') return [];
  // Without the final line break, the last expense was cut short.
  if (!text.endsWith('\n')) throw new Error('Incomplete last line');
  return text.slice(0, -1).split('\n').map((line) => {
    const expense = JSON.parse(line);
    if (!isExpense(expense)) throw new Error('Not an expense');
    return expense;
  });
}

function isExpense(value: any): value is Expense {
  return (
    typeof value?.date === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(value.date) &&
    Number.isSafeInteger(value.amount) &&
    value.amount > 0 &&
    typeof value.category === 'string' &&
    value.category !== '' &&
    typeof value.reason === 'string'
  );
}
