// Check of the declared debts (chapter 18): docs/debts.md is the single list, and this script
// prevents a debt from growing without anyone noticing.
// - Every row of the table has an id, what it is, where it is and who closes it.
// - A debt with a numeric cap is measured: today the pixel values in the components' CSS
//   (id "px"). If the measure exceeds the cap, the check fails. Whoever closes part of the
//   debt lowers the cap in the same commit; raising it requires asking first (CLAUDE.md).
// - A debt with an expired date in "Due" (YYYY-MM-DD) makes the check fail: it is closed,
//   or the system owner moves the date and writes it down. Without a date, the script reminds you.
// Usage: node docs/check-debts.mjs (inside npm run check)

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const text = readFileSync(join(root, 'docs', 'debts.md'), 'utf8');

// The table rows: | Id | Debt | Where | Who closes it | Due | Cap |
const rows = text
  .split('\n')
  .filter((r) => /^\|\s*`[\w-]+`\s*\|/.test(r))
  .map((r) => r.split('|').slice(1, -1).map((c) => c.trim()));

// The measures the script can take, by id.
function pixelsInComponents() {
  const cssFiles = (dir) =>
    readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
      e.isDirectory() ? cssFiles(join(dir, e.name)) : e.name.endsWith('.css') ? [join(dir, e.name)] : [],
    );
  const found = [];
  for (const f of cssFiles(join(root, 'components'))) {
    // Comments do not count: a "1px" in an explanation is not a value.
    const css = readFileSync(f, 'utf8').replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));
    css.split('\n').forEach((line, i) => {
      for (const m of line.matchAll(/(?<![\w.-])\d+(\.\d+)?px\b/g)) found.push(`${relative(root, f)}:${i + 1}: ${m[0]}`);
    });
  }
  return found;
}
const measures = { px: pixelsInComponents };

const today = new Date().toISOString().slice(0, 10);
const errors = [];
const warnings = [];
const summary = [];

if (!rows.length) errors.push('docs/debts.md: no rows in the debts table');
for (const [idCell, debt, where, owner, due, cap] of rows) {
  const id = idCell.replace(/`/g, '');
  if (!debt || !where || !owner) errors.push(`${id}: the debt, where it is and who closes it are required`);
  if (/^\d{4}-\d{2}-\d{2}$/.test(due ?? '')) {
    if (due < today) errors.push(`${id}: expired on ${due}. Close it, or the system owner moves the date and writes it down`);
  } else {
    warnings.push(`${id}: no date in "Due": the system owner decides it`);
  }
  if (/^\d+$/.test(cap ?? '')) {
    const measure = measures[id];
    if (!measure) {
      errors.push(`${id}: it has a cap, but the script cannot measure it`);
      continue;
    }
    const found = measure();
    summary.push(`${id}: ${found.length} out of a cap of ${cap}`);
    if (found.length > Number(cap)) {
      errors.push(`${id}: ${found.length}, over the cap of ${cap}. The debt does not grow: use a token, or ask before raising the cap.\n${found.map((t) => `      ${t}`).join('\n')}`);
    } else if (found.length < Number(cap)) {
      errors.push(`${id}: ${found.length}, under the cap of ${cap}. Good: lower the cap to ${found.length} in docs/debts.md, so it does not creep back up.`);
    }
  }
}

for (const w of warnings) console.log(`  warning: ${w}`);
if (errors.length) {
  console.error(errors.length === 1 ? '1 problem in the declared debts:' : `${errors.length} problems in the declared debts:`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log(`Debts: ${rows.length} declared in docs/debts.md${summary.length ? `; ${summary.join('; ')}` : ''}.`);
