import { formatAmount, saveExpense, UserError } from './almacen.ts';

export function add(args: string[]): void {
  const [amountText = '', categoryText = '', ...reasonWords] = args;
  const category = cleanText(categoryText).toLowerCase();
  const reason = cleanText(reasonWords.join(' '));
  if (amountText.trim() === '' || category === '') {
    throw new UserError(
      'Falta el monto o la categoría.\n' +
        'Se usa así: gastos agregar <monto> <categoría> [motivo]\n' +
        'Por ejemplo: gastos agregar 5000 comida almuerzo con Ana',
    );
  }

  const amount = parseAmount(amountText);
  saveExpense({ date: today(), amount, category, reason });
  console.log(`Anotado: ${formatAmount(amount)} en ${category}${reason && ` (${reason})`}`);
}

function parseAmount(text: string): number {
  const amount = Number(text.replaceAll('.', ''));
  if (!/^[1-9](\d*|\d{0,2}(\.\d{3})+)$/.test(text) || !Number.isSafeInteger(amount)) {
    throw new UserError(
      `El monto "${text}" no es válido.\n` +
        'Escribilo como un número entero mayor que cero, sin signos ni centavos. Por ejemplo: 5000 o 5.000',
    );
  }
  return amount;
}

/** Leaves the text on a single line, without spaces around it. */
function cleanText(text: string): string {
  return text.replace(/[\r\n\u2028\u2029]+/g, ' ').trim();
}

function today(): string {
  const now = new Date();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${now.getFullYear()}-${month}-${day}`;
}
