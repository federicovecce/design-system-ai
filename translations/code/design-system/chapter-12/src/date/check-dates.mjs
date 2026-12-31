// Check of dates in the code: no fixed date passed to `new Date(string)` and no
// `toISOString()` to get the day. Run it with `npm run check:dates`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const roots = ['src', 'example-app'];
const allowed = new Set(['src/date/iso.ts', 'src/date/check-dates.mjs', 'src/date/iso.test.mjs']);
const rules = [
  { name: 'new Date with a hand-written ISO date: use dateFromIsoDate', pattern: /new Date\(\s*['"`]\d{4}-\d{2}-\d{2}['"`]\s*\)/ },
  { name: 'toISOString() to get a day: use isoDateFromDate', pattern: /toISOString\(\)\.(slice|substring)\(0,\s*10\)|toISOString\(\)\.split\(['"]T['"]\)/ },
  { name: 'Date.parse with a hand-written ISO date: use parseIsoDate or parseIsoInstant', pattern: /Date\.parse\(\s*['"`]\d{4}-\d{2}-\d{2}/ },
  { name: 'valueAsDate is UTC midnight: read value with parseIsoDate', pattern: /\.valueAsDate\b/ },
];
// The check only looks for forms recognizable in the text. It does not see `new Date(variable)` or a Date
// passed to JSON.stringify: those are stopped by the types (IsoDate is not a Date) and by review.

function files(dir) {
  return readdirSync(dir).flatMap((name) => {
    const filePath = join(dir, name);
    if (name === 'node_modules') return [];
    return statSync(filePath).isDirectory() ? files(filePath) : /\.(ts|tsx|mjs)$/.test(name) ? [filePath] : [];
  });
}

const errors = [];
for (const root of roots) {
  for (const filePath of files(root)) {
    const rel = relative('.', filePath).split('\\').join('/');
    if (allowed.has(rel)) continue;
    readFileSync(filePath, 'utf8').split('\n').forEach((line, i) => {
      for (const rule of rules) if (rule.pattern.test(line)) errors.push(`${rel}:${i + 1}: ${rule.name}`);
    });
  }
}

if (errors.length) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log('Dates: no direct use that shifts the day.');
