// Checks the Tailwind classes used in src/. Adapted from package/styles/lint.mjs.
// Five rules:
// 1. no arbitrary values (bg-[#1f6f78], p-[13px]): the value does not follow the token;
// 2. no numeric scale (p-4, gap-2, w-8): the theme only has the token names (p-md, gap-sm);
// 3. no sizes with the spacing names (max-w-md is 16px, not 48rem);
// 4. every class must exist: either it is a utility in the compiled CSS, or it is a class of a
//    package component. This catches bg-blue-500, shadow-sm and typos, which Tailwind
//    silently ignores;
// 5. no dark: variant (dark:bg-surface-subtle): the theme changes the roles by itself.
// Rule 4 reads the compiled CSS in dist/css-check: the npm run lint:css script
// produces it before this check.
// Usage: node scripts/check-classes.mjs

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const SCAN = ['src'];
const COMPILED = join(ROOT, 'dist', 'css-check');
const PACKAGE = join(ROOT, 'node_modules', '@federicovecce', 'design-system');

// All the files of a type, in any subfolder.
function files(dir, re) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full, re);
    return re.test(entry.name) ? [full] : [];
  });
}

// The names of the classes declared in a CSS file: .hover\:bg-action-primary-hover becomes
// hover:bg-action-primary-hover, removing the backslashes that escape special characters.
function classesIn(css) {
  const out = new Set();
  for (const m of css.matchAll(/\.((?:\\.|[\w-])+)/g)) out.add(m[1].replace(/\\(.)/g, '$1'));
  return out;
}

const compiled = files(COMPILED, /\.css$/);
if (compiled.length === 0) {
  console.error('The compiled CSS in dist/css-check is missing: run npm run lint:css, not this script alone.');
  process.exit(1);
}
const known = new Set();
for (const file of compiled) {
  for (const name of classesIn(readFileSync(file, 'utf8'))) known.add(name);
}
// The classes of the package components, already in CSS.
for (const name of classesIn(readFileSync(join(PACKAGE, 'dist-lib', 'components.css'), 'utf8'))) {
  known.add(name);
}
// Classes without styles that the package uses as a hook, like querySelector('.combo-box__input').
for (const m of readFileSync(join(PACKAGE, 'dist-lib', 'index.js'), 'utf8').matchAll(/['"`]\.([\w-]+)/g)) {
  known.add(m[1]);
}

const SPACING = 'p|px|py|pt|pr|pb|pl|ps|pe|m|mx|my|mt|mr|mb|ml|ms|me|gap|gap-x|gap-y|space-x|space-y'
  + '|w|h|size|min-w|min-h|max-w|max-h|inset|inset-x|inset-y|top|right|bottom|left|start|end|translate-x|translate-y';
const RULES = [
  { test: (c) => /\[[^\]]*\]/.test(c), msg: 'arbitrary value: use a theme token' },
  {
    // The part after the last ":" is the utility; the prefix is the variant (md:, hover:).
    test: (c) => new RegExp(`^-?(${SPACING})-\\d`).test(c.split(':').pop()),
    msg: 'numeric scale: use the token name (p-md, gap-sm)',
  },
  {
    // max-w-md, w-sm...: Tailwind looks up the name in the spacing scale first, so
    // max-w-md is 16px, not a container width. It compiles, but it is almost never intended.
    test: (c) => /^(w|h|size|min-w|min-h|max-w|max-h)-(xs|sm|md|lg|xl)$/.test(c.split(':').pop()),
    msg: 'size taken from the spacing scale: for a width use max-w-(--container-md)',
  },
  {
    // dark:bg-..., md:dark:text-...: a variant among the prefixes.
    test: (c) => c.split(':').slice(0, -1).includes('dark'),
    msg: 'dark variant: the dark theme changes the semantic roles, no per-theme classes are needed',
  },
  { test: (c) => !known.has(c), msg: 'class that exists neither in the theme nor in the components' },
];

// class="...", class='...', className="...", className={'...'} and el.className = '...'.
const CLASS_ATTR = /\bclass(?:Name)?\s*=\s*(?:\{\s*)?(["'`])([^"'`]*)\1/g;

const errors = [];
let checked = 0;
for (const dir of SCAN) {
  for (const file of files(join(ROOT, dir), /\.(html|js|jsx|ts|tsx)$/)) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(CLASS_ATTR)) {
      if (m[2].includes('${')) continue; // class built at runtime: it cannot be checked here
      const line = text.slice(0, m.index).split('\n').length;
      for (const cls of m[2].split(/\s+/).filter(Boolean)) {
        checked += 1;
        // A class that breaks a rule gives a single message: the first one is the most precise.
        const rule = RULES.find((r) => r.test(cls));
        if (rule) errors.push(`${relative(ROOT, file)}:${line}: "${cls}" — ${rule.msg}`);
      }
    }
  }
}

if (errors.length) {
  console.error(errors.length === 1 ? '1 class not allowed:' : `${errors.length} classes not allowed:`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log(`Classes: ${checked} used in src/, all allowed.`);
