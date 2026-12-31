// Checks that components use only CSS variables that exist.
// A typo like var(--color-action-primay) gives no errors in the browser: the rule is
// ignored and the button is left without a color. This script finds it first.
// A token marked with $deprecated still exists, but whoever uses it gets a warning with the
// replacement: the check does not fail, because the old name stays valid until it is removed.
// Usage: node tokens/usage.mjs

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { cssName, collectTokens } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const COMPONENTS = join(here, '..', 'components');

const root = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
const defined = new Set(collectTokens(root).map((t) => cssName(t.path)));

// Deprecated tokens: CSS variable name → what to use instead.
const deprecated = new Map();
(function walk(node, path) {
  if (node === null || typeof node !== 'object') return;
  if ('$value' in node) {
    if ('$deprecated' in node && node.$deprecated !== false) {
      const hint = typeof node.$deprecated === 'string' ? node.$deprecated : 'see the changelog';
      deprecated.set(cssName(path), hint);
    }
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$') || (path === '' && ['themes', 'brands'].includes(key))) continue;
    walk(child, path ? `${path}.${key}` : key);
  }
})(root, '');

// All CSS, HTML and JS files under components/, in any subfolder.
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full);
    return /\.(css|html|js)$/.test(entry.name) ? [full] : [];
  });
}

const errors = [];
const warnings = [];
for (const file of files(COMPONENTS)) {
  const text = readFileSync(file, 'utf8');
  // A variable declared in the file itself (--name: value) is local to the component: it is allowed.
  const local = new Set([...text.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
  for (const m of text.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) {
    const name = m[1];
    const line = text.slice(0, m.index).split('\n').length;
    const where = `${relative(join(here, '..'), file)}:${line}`;
    if (deprecated.has(name)) warnings.push(`${where}: ${name} is deprecated. ${deprecated.get(name)}`);
    if (defined.has(name) || local.has(name)) continue;
    errors.push(`${where}: ${name} is not a token`);
  }
}

if (warnings.length) {
  console.warn(warnings.length === 1 ? '1 use of a deprecated token (warning, not error):' : `${warnings.length} uses of deprecated tokens (warning, not error):`);
  for (const w of warnings) console.warn('  ' + w);
}
if (errors.length) {
  console.error(errors.length === 1 ? '1 CSS variable that does not exist:' : `${errors.length} CSS variables that do not exist:`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log('Components: all the CSS variables used are tokens.');
