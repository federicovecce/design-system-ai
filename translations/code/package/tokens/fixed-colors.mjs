// Checks that no color is written by hand in components and pages (CLAUDE.md, rule 1).
// Looks for hexadecimal colors (#1f6f78), color functions (rgb(), hsl(), oklch()...)
// and color names used as values (white, black, red...). transparent and currentColor
// are allowed: they are not brand colors.
//
// It looks only at colors. Fixed dimensions (1px, 2px of the borders) are left out: which ones to allow
// is a project decision still open (chapter 17). No exception list: today
// none is needed. Adding one requires asking first, as for every check.
// Usage: node tokens/fixed-colors.mjs (inside npm run check:tokens)

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const FOLDERS = ['components', 'src', 'example-app'];

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full);
    return /\.(css|html|js|ts|tsx)$/.test(entry.name) ? [full] : [];
  });
}

const NAMES = 'white|black|red|green|blue|gray|grey|silver|navy|teal|purple|orange|yellow|pink|maroon|olive|lime|aqua|fuchsia';
const RULES = [
  { pattern: /(?<![\w&-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/, name: 'hexadecimal color' },
  { pattern: /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/, name: 'color function' },
  // A color name as a property value, only in CSS (color: white). In the inline styles
  // of .tsx files a name is not searched for: it is a known limit of the check.
  { pattern: new RegExp(`(?:^|[\\s{;])[a-z-]+\\s*:\\s*[^;]*?(?<![\\w-])(?:${NAMES})(?![\\w-])`, 'i'), name: 'color name', cssOnly: true },
];

// Removes comments, keeping line numbers.
const withoutComments = (text) => text.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));

const errors = [];
for (const folder of FOLDERS) {
  for (const file of files(join(ROOT, folder))) {
    const css = file.endsWith('.css');
    const lines = withoutComments(readFileSync(file, 'utf8')).split('\n');
    lines.forEach((line, i) => {
      for (const rule of RULES) {
        if (rule.cssOnly && !css) continue;
        const found = rule.pattern.exec(line);
        if (found) errors.push(`${relative(ROOT, file)}:${i + 1}: ${rule.name} "${found[0].trim()}" — use a semantic variable, e.g. var(--color-action-primary)`);
      }
    });
  }
}

if (errors.length) {
  console.error(errors.length === 1 ? '1 color written by hand:' : `${errors.length} colors written by hand:`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log('Colors: no color written by hand in components and pages.');
