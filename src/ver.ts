import { formatAmount, readExpenses } from './almacen.ts';
import type { Expense } from './almacen.ts';

export function view(): void {
  const categories = new Map<string, Expense[]>();
  for (const expense of readExpenses()) {
    const expenses = categories.get(expense.category);
    if (expenses) expenses.push(expense);
    else categories.set(expense.category, [expense]);
  }

  for (const [category, expenses] of categories) {
    let total = 0;
    console.log(category);
    for (const { amount, reason } of expenses) {
      total += amount;
      console.log(`  ${formatAmount(amount)}  ${reason || '(sin motivo)'}`);
    }
    console.log(`  Total: ${formatAmount(total)}`);
  }
}
