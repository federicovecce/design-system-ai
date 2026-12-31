// Check of the application formats (step C5): numbers, amounts and dates are formatted and
// read only with the package functions (useFormatters, parseNumber, parseDate), and the ISO texts
// of the server are recognized at the boundary (step C7, src/data/boundary.ts) with parseIsoDate and
// parseIsoInstant, not with new Date(text).
// It is the application version of the package's src/i18n/check-formats.mjs, with the rules
// of app/CLAUDE.md. It searches line by line: an alias or a concatenation gets around it.
// Usage: node scripts/check-formats.mjs

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

// The default region of the preferences is the only language code written by hand.
const defaults = new Set(['src/preferences/PreferencesProvider.tsx']);

const rules = [
  { name: 'Intl: use the package useFormatters()', pattern: /\bIntl\./ },
  { name: 'toLocaleString and the like: use the package useFormatters()', pattern: /\.toLocale(Date|Time)?String\(/ },
  { name: 'fixed language code (for example "it-IT"): the region comes from the preferences', pattern: /['"`](en|it|de|es|fr)-[A-Z]{2}['"`]/, except: defaults },
  { name: 'parseFloat on a text: use parseNumber', pattern: /\bparseFloat\(/ },
  { name: 'Date.parse: use parseIsoDate or parseIsoInstant at the boundary, parseDate for a typed text', pattern: /\bDate\.parse\(/ },
  { name: 'new Date with an argument: use parseIsoDate or parseIsoInstant at the boundary, parseDate for a typed text', pattern: /\bnew Date\(\s*[^)\s]/ },
];

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const filePath = join(dir, e.name);
    if (e.isDirectory()) return files(filePath);
    return /\.(ts|tsx)$/.test(e.name) ? [filePath] : [];
  });
}

const errors = [];
for (const filePath of files(join(root, 'src'))) {
  const name = relative(root, filePath).split('\\').join('/');
  readFileSync(filePath, 'utf8').split('\n').forEach((line, i) => {
    if (/^\s*\/\//.test(line)) return;
    for (const r of rules) {
      if (r.except?.has(name)) continue;
      if (r.pattern.test(line)) errors.push(`${name}:${i + 1}: ${r.name}`);
    }
  });
}

if (errors.length) {
  console.error(errors.join('\n'));
  console.error('\nNumbers and dates go through the package functions (app/CLAUDE.md, "Formats and dates").');
  process.exit(1);
}
console.log('Formats: no Intl, toLocaleString, parseFloat or new Date(text) outside the allowed places.');
