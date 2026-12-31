// Checks the classes used in pages and components.
// Five rules:
// 1. no arbitrary values (bg-[#1f6f78], p-[13px]): the value does not follow the token;
// 2. no numeric scale (p-4, gap-2, w-8): the theme only has the token names (p-md, gap-sm);
// 3. no sizes with the spacing names (max-w-md is 16px, not 48rem);
// 4. every class must exist: either it is a utility generated in dist/app.css, or it is a
//    component class. This catches bg-blue-500, shadow-sm and typos, which Tailwind
//    silently ignores.
// 5. no dark: variant (dark:bg-surface-subtle): the theme changes the roles by itself, and dark:
//    would bring the theme choice back into every page, class by class.
// Rule 4 reads dist/app.css: the npm run lint:css script runs build:css first.
// Usage: node styles/lint.mjs

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const SCAN = ['examples', 'components', 'src', 'example-app'];
const DIST = join(ROOT, 'dist', 'app.css');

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

if (!existsSync(DIST)) {
  console.error('dist/app.css is missing: run npm run build:css, then the check.');
  process.exit(1);
}
const known = classesIn(readFileSync(DIST, 'utf8'));
for (const file of files(join(ROOT, 'components'), /\.css$/)) {
  for (const name of classesIn(readFileSync(file, 'utf8'))) known.add(name);
}
// Classes without styles that a script uses as a hook, like querySelector('.combo-box__input').
for (const file of files(join(ROOT, 'components'), /\.js$/)) {
  for (const m of readFileSync(file, 'utf8').matchAll(/['"`]\.([\w-]+)/g)) known.add(m[1]);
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
for (const dir of SCAN) {
  for (const file of files(join(ROOT, dir), /\.(html|js|jsx|ts|tsx)$/)) {
    const text = readFileSync(file, 'utf8');
    for (const m of text.matchAll(CLASS_ATTR)) {
      if (m[2].includes('${')) continue; // class built at runtime: it cannot be checked here
      const line = text.slice(0, m.index).split('\n').length;
      for (const cls of m[2].split(/\s+/).filter(Boolean)) {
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
console.log('Utilities: all classes exist, no arbitrary values or numeric scale.');
