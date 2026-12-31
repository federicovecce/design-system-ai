// Checks that components use only CSS variables that exist.
// A typo like var(--color-action-primay) gives no errors in the browser: the rule is
// ignored and the button is left without a color. This script finds it first.
// Usage: node tokens/usage.mjs

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { cssName, collectTokens } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const COMPONENTS = join(here, '..', 'components');

const defined = new Set(
  collectTokens(JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'))).map((t) => cssName(t.path)),
);

// All CSS, HTML and JS files under components/, in any subfolder.
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full);
    return /\.(css|html|js)$/.test(entry.name) ? [full] : [];
  });
}

const errors = [];
for (const file of files(COMPONENTS)) {
  const text = readFileSync(file, 'utf8');
  // A variable declared in the file itself (--name: value) is local to the component: it is allowed.
  const local = new Set([...text.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
  for (const m of text.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) {
    const name = m[1];
    if (defined.has(name) || local.has(name)) continue;
    const line = text.slice(0, m.index).split('\n').length;
    errors.push(`${relative(join(here, '..'), file)}:${line}: ${name} is not a token`);
  }
}

if (errors.length) {
  console.error(errors.length === 1 ? '1 CSS variable that does not exist:' : `${errors.length} CSS variables that do not exist:`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log('Components: all the CSS variables used are tokens.');
