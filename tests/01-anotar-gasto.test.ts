// Acceptance tests for specs/01-anotar-gasto.md
import assert from 'node:assert/strict';
import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { assertUserError, Sandbox } from './helpers.ts';

test('01.1 adding an expense with a reason confirms amount, category and reason', (t) => {
  const box = new Sandbox(t);
  assert.equal(
    box.add('5000', 'comida', 'almuerzo', 'con', 'Ana'),
    'Anotado: $ 5.000 en comida (almuerzo con Ana)',
  );
});

test('01.1 the category is confirmed in lowercase and the reason is left as written', (t) => {
  const box = new Sandbox(t);
  assert.equal(box.add('5000', 'Comida', 'Cena con ANA'), 'Anotado: $ 5.000 en comida (Cena con ANA)');
  assert.equal(box.add('5000', 'ÑOQUIS'), 'Anotado: $ 5.000 en ñoquis');
});

test('01.1 a quoted category of several words is kept whole', (t) => {
  const box = new Sandbox(t);
  assert.equal(
    box.add('5000', 'Comida afuera', 'pizza', 'grande'),
    'Anotado: $ 5.000 en comida afuera (pizza grande)',
  );
  assert.deepEqual(box.categories(), [
    { name: 'comida afuera', expenses: [{ amount: '5.000', reason: 'pizza grande' }], total: '5.000' },
  ]);
});

test('01.2 adding an expense without a reason saves it and confirms amount and category', (t) => {
  const box = new Sandbox(t);
  assert.equal(box.add('2000', 'transporte'), 'Anotado: $ 2.000 en transporte');
  const [category, ...others] = box.categories();
  assert.deepEqual(others, []);
  assert.equal(category.name, 'transporte');
  assert.equal(category.expenses.length, 1);
  assert.equal(category.expenses[0].amount, '2.000');
});

test('01.3 expenses added in separate runs are still there later, from any folder', (t) => {
  const box = new Sandbox(t);
  box.add('5000', 'comida', 'almuerzo');
  box.ok(['agregar', '3000', 'comida', 'verdulería'], { cwd: box.otherCwd });
  const expected = [
    {
      name: 'comida',
      expenses: [
        { amount: '5.000', reason: 'almuerzo' },
        { amount: '3.000', reason: 'verdulería' },
      ],
      total: '8.000',
    },
  ];
  assert.deepEqual(box.categories(), expected);
  assert.deepEqual(box.categories({ cwd: box.otherCwd }), expected);
});

test('01.3 expenses are kept in $XDG_DATA_HOME/gastos when the variable is set', (t) => {
  const box = new Sandbox(t);
  box.add('5000', 'comida', 'almuerzo');
  assert.deepEqual(readdirSync(box.dataHome), ['gastos']);
  assert.equal(existsSync(join(box.home, '.local/share/gastos')), false);
});

test('01.3 expenses are kept in ~/.local/share/gastos when XDG_DATA_HOME is not set', (t) => {
  const box = new Sandbox(t);
  const env = { XDG_DATA_HOME: undefined };
  box.ok(['agregar', '5000', 'comida', 'almuerzo'], { env });
  assert.equal(existsSync(join(box.home, '.local/share/gastos')), true);
  assert.deepEqual(box.categories({ env }), [
    { name: 'comida', expenses: [{ amount: '5.000', reason: 'almuerzo' }], total: '5.000' },
  ]);
});

test('01.4 a reason of several words is saved whole, with or without quotes', (t) => {
  const box = new Sandbox(t);
  const confirmation = 'Anotado: $ 5.000 en comida (almuerzo con Ana y 2 amigos)';
  assert.equal(box.add('5000', 'comida', 'almuerzo con Ana y 2 amigos'), confirmation);
  assert.equal(box.add('5000', 'comida', 'almuerzo', 'con', 'Ana', 'y', '2', 'amigos'), confirmation);
  assert.deepEqual(
    box.categories()[0].expenses.map((expense) => expense.reason),
    ['almuerzo con Ana y 2 amigos', 'almuerzo con Ana y 2 amigos'],
  );
});

test('01.4 everything after the category is the reason, even words starting with a dash', (t) => {
  const box = new Sandbox(t);
  assert.equal(
    box.add('5000', 'comida', 'pan', '-20%', '--promo', 'del', 'día'),
    'Anotado: $ 5.000 en comida (pan -20% --promo del día)',
  );
  assert.equal(box.categories()[0].expenses[0].reason, 'pan -20% --promo del día');
});

test('01.5 5000 and 5.000 both mean five thousand', (t) => {
  const box = new Sandbox(t);
  assert.equal(box.add('5000', 'comida', 'uno'), 'Anotado: $ 5.000 en comida (uno)');
  assert.equal(box.add('5.000', 'comida', 'dos'), 'Anotado: $ 5.000 en comida (dos)');
  assert.deepEqual(box.categories(), [
    {
      name: 'comida',
      expenses: [
        { amount: '5.000', reason: 'uno' },
        { amount: '5.000', reason: 'dos' },
      ],
      total: '10.000',
    },
  ]);
});

test('01.5 the dot separates thousands in amounts of any size', (t) => {
  const box = new Sandbox(t);
  assert.equal(box.add('500', 'comida'), 'Anotado: $ 500 en comida');
  assert.equal(box.add('1234567', 'alquiler'), 'Anotado: $ 1.234.567 en alquiler');
  assert.equal(box.add('1.234.567', 'alquiler'), 'Anotado: $ 1.234.567 en alquiler');
});

for (const amount of ['abc', '0', '-500', '50,75', '5.5']) {
  test(`01.6 the invalid amount ${amount} is rejected with an explanation and saves nothing`, (t) => {
    const box = new Sandbox(t);
    box.add('5000', 'comida', 'almuerzo');
    const before = box.view();
    assertUserError(box.run(['agregar', amount, 'comida', 'cena']));
    assert.equal(box.view(), before);
  });
}

for (const { missing, args } of [
  { missing: 'the amount and the category', args: [] },
  { missing: 'the category', args: ['5000'] },
  { missing: 'the amount', args: ['comida'] },
]) {
  test(`01.7 leaving out ${missing} shows a usage example and saves nothing`, (t) => {
    const box = new Sandbox(t);
    box.add('5000', 'comida', 'almuerzo');
    const before = box.view();
    const result = box.run(['agregar', ...args]);
    assertUserError(result);
    assert.match(result.stderr, /gastos agregar +\S/);
    assert.equal(box.view(), before);
  });
}
