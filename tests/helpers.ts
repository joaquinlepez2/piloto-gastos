// Shared helpers for the acceptance tests. The tool is always run as a separate
// process, the way a person would use it; nothing is imported from src/.
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import type { TestContext } from 'node:test';
import { fileURLToPath } from 'node:url';

const TOOL = fileURLToPath(new URL('../src/gastos.ts', import.meta.url));

export const NO_EXPENSES = 'Todavía no hay gastos anotados';
export const CSV_HEADER = ['Fecha', 'Categoría', 'Monto', 'Motivo'];

export type Result = { code: number | null; stdout: string; stderr: string };
// An `undefined` value in `env` removes the variable.
export type RunOptions = { cwd?: string; env?: Record<string, string | undefined> };
export type Category = {
  name: string;
  expenses: { amount: string; reason: string }[];
  total: string;
};

/** A private HOME, XDG_DATA_HOME and working folder, deleted when the test ends. */
export class Sandbox {
  readonly home: string;
  readonly dataHome: string;
  readonly cwd: string;
  readonly otherCwd: string;

  constructor(t: TestContext) {
    const root = mkdtempSync(join(tmpdir(), 'gastos-test-'));
    t.after(() => rmSync(root, { recursive: true, force: true }));
    this.home = join(root, 'home');
    this.dataHome = join(root, 'data');
    this.cwd = join(root, 'work');
    this.otherCwd = join(root, 'other');
    for (const dir of [this.home, this.dataHome, this.cwd, this.otherCwd]) mkdirSync(dir);
  }

  /** Runs `gastos <args>` and returns whatever happened. */
  run(args: string[], options: RunOptions = {}): Result {
    // Without this, "it must fail" checks could pass just because Node found no tool.
    if (!existsSync(TOOL)) throw new Error('The tool does not exist yet: src/gastos.ts');

    const env: Record<string, string | undefined> = {
      ...process.env,
      HOME: this.home,
      XDG_DATA_HOME: this.dataHome,
      // Same results whatever the language of the machine running the tests.
      LC_ALL: 'en_US.UTF-8',
      // Node's own warnings must not be mistaken for the tool's error messages.
      NODE_NO_WARNINGS: '1',
      NODE_OPTIONS: undefined,
      NODE_TEST_CONTEXT: undefined,
      FORCE_COLOR: undefined,
      ...options.env,
    };
    for (const key of Object.keys(env)) if (env[key] === undefined) delete env[key];

    const child = spawnSync(process.execPath, [TOOL, ...args], {
      cwd: options.cwd ?? this.cwd,
      env,
      encoding: 'utf8',
      timeout: 20_000,
    });
    if (child.error) throw child.error;
    return { code: child.status, stdout: child.stdout, stderr: child.stderr };
  }

  /** Runs a command that must succeed and returns its stdout, tidied up. */
  ok(args: string[], options: RunOptions = {}): string {
    const result = this.run(args, options);
    assert.equal(result.code, 0, `"gastos ${args.join(' ')}" failed: ${result.stderr}`);
    return tidy(result.stdout);
  }

  add(...args: string[]): string {
    return this.ok(['agregar', ...args]);
  }

  view(options: RunOptions = {}): string {
    return this.ok(['ver'], options);
  }

  categories(options: RunOptions = {}): Category[] {
    return parseView(this.view(options));
  }

  /** Exports into an empty folder and reads the only file that must appear there. */
  export(options: RunOptions = {}): { stdout: string; file: string; bytes: Buffer; rows: string[][] } {
    const cwd = options.cwd ?? this.cwd;
    assert.deepEqual(readdirSync(cwd), [], 'the test must export into an empty folder');
    const stdout = this.ok(['exportar'], options);
    const files = readdirSync(cwd);
    assert.equal(files.length, 1, `expected exactly one exported file, found: ${files.join(', ')}`);
    const bytes = readFileSync(join(cwd, files[0]));
    return { stdout, file: files[0], bytes, rows: parseCsv(bytes) };
  }
}

/** Ignores trailing spaces on each line and trailing line breaks. */
export function tidy(text: string): string {
  return text.replace(/[^\S\n]+$/gm, '').replace(/\n+$/, '');
}

/** Checks that the user got an error message, not a success nor a crash. */
export function assertUserError(result: Result): void {
  assert.equal(typeof result.code, 'number', 'the tool must exit by itself');
  assert.notEqual(result.code, 0, 'the exit code must not be 0');
  assert.notEqual(result.stderr.trim(), '', 'stderr must explain the problem');
  assert.doesNotMatch(result.stderr, /^\s+at .+:\d+:\d+\)?$/m, 'stderr must not be a stack trace');
}

/** Reads the output of `gastos ver` without depending on how columns are aligned. */
export function parseView(text: string): Category[] {
  const categories: Category[] = [];
  for (const line of text.split('\n')) {
    if (line.trim() === '') continue;
    if (/^\S/.test(line)) {
      categories.push({ name: line, expenses: [], total: '' });
      continue;
    }
    const current = categories.at(-1);
    assert.ok(current, `line outside of any category: "${line}"`);
    assert.equal(current.total, '', `line after the total of "${current.name}": "${line}"`);
    const total = /^\s+Total:\s+\$\s*([\d.]+)$/.exec(line);
    if (total) {
      current.total = total[1];
      continue;
    }
    const expense = /^\s+\$\s*([\d.]+)\s+(\S.*)$/.exec(line);
    assert.ok(expense, `unexpected line: "${line}"`);
    current.expenses.push({ amount: expense[1], reason: expense[2] });
  }
  for (const { name, total } of categories) assert.notEqual(total, '', `"${name}" has no total`);
  return categories;
}

/** Strict RFC 4180 reader: comma separated, double quotes, \n or \r\n line breaks. */
export function parseCsv(bytes: Buffer): string[][] {
  // Decoding fails on invalid UTF-8 and drops one leading BOM (checked in 03.4).
  const text = new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  const rows: string[][] = [];
  let row: string[] = [];
  let at = 0;
  while (at < text.length) {
    let field = '';
    if (text[at] === '"') {
      at++;
      for (;;) {
        assert.ok(at < text.length, 'CSV: quoted field is never closed');
        if (text[at] !== '"') field += text[at++];
        else if (text[at + 1] === '"') {
          field += '"';
          at += 2;
        } else break;
      }
      at++;
    } else {
      while (at < text.length && !/[,\r\n]/.test(text[at])) {
        assert.notEqual(text[at], '"', 'CSV: double quote inside an unquoted field');
        field += text[at++];
      }
    }
    row.push(field);

    if (text[at] === ',') {
      at++;
      // A comma at the very end of the file still opens one last empty field.
      if (at < text.length) continue;
      row.push('');
    } else if (at < text.length) {
      const lineBreak = /^\r?\n/.exec(text.slice(at, at + 2));
      assert.ok(lineBreak, `CSV: unexpected character after a field: ${JSON.stringify(text[at])}`);
      at += lineBreak[0].length;
    }
    rows.push(row);
    row = [];
  }
  return rows;
}

/** The local calendar date (YYYY-MM-DD) at a given moment. */
export function localDate(time: number = Date.now(), timeZone?: string): string {
  const parts = new Intl.DateTimeFormat('en-US', {
    timeZone,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).formatToParts(time);
  const get = (type: string) => parts.find((part) => part.type === type)?.value;
  return `${get('year')}-${get('month')}-${get('day')}`;
}

/**
 * Runs an action and returns its result with the dates "today" could have been
 * meanwhile: normally one, two if midnight passed while it was running.
 */
export function duringToday<T>(action: () => T, timeZone?: string): { result: T; dates: string[] } {
  const before = localDate(Date.now(), timeZone);
  const result = action();
  const after = localDate(Date.now(), timeZone);
  return { result, dates: [...new Set([before, after])] };
}

export function assertOneOf(actual: string, allowed: string[]): void {
  assert.ok(allowed.includes(actual), `expected ${allowed.join(' or ')}, got ${actual}`);
}

/** Environment that makes the tool believe the clock is `ms` milliseconds behind. */
export function clockBehind(ms: number): Record<string, string> {
  const code = `
    const RealDate = Date;
    const now = () => RealDate.now() - ${ms};
    globalThis.Date = new Proxy(RealDate, {
      construct: (target, args, newTarget) =>
        Reflect.construct(target, args.length ? args : [now()], newTarget),
      apply: () => new RealDate(now()).toString(),
      get: (target, key) => (key === 'now' ? now : Reflect.get(target, key)),
    });
    RealDate.prototype.constructor = globalThis.Date;
    const proto = Intl.DateTimeFormat.prototype;
    const { formatToParts } = proto;
    const { get } = Object.getOwnPropertyDescriptor(proto, 'format');
    proto.formatToParts = function (date = now()) { return formatToParts.call(this, date); };
    Object.defineProperty(proto, 'format', {
      configurable: true,
      get() { const format = get.call(this); return (date = now()) => format(date); },
    });
  `;
  return { NODE_OPTIONS: `--import=data:text/javascript,${encodeURIComponent(code)}` };
}
