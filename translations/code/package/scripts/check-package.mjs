// Checks the package as an application receives it: every file that package.json promises
// (the targets of `exports`, `types`, `main`) must be inside the archive that npm creates.
// A file left out of `files`, or renamed by the build, gives no errors to whoever develops the package:
// the import breaks in the application. This script finds it first, with no dependencies.
// Run it after `npm run build:lib` (`npm run check:package` does it).
// Usage: node scripts/check-package.mjs

import { readFileSync } from 'node:fs';
import { execFileSync, execSync } from 'node:child_process';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pkg = JSON.parse(readFileSync(join(root, 'package.json'), 'utf8'));

// The list of files that `npm pack` would put in the archive, without creating it and without running
// prepack (the build has already been done). On Windows npm is a `.cmd` file and without a shell
// `execFileSync('npm', ...)` fails with ENOENT: there the command, fixed and with no external data,
// goes through `execSync`.
const options = { cwd: root, encoding: 'utf8' };
const output = process.platform === 'win32'
  ? execSync('npm pack --dry-run --json --ignore-scripts', options)
  : execFileSync('npm', ['pack', '--dry-run', '--json', '--ignore-scripts'], options);
const packed = new Set(JSON.parse(output)[0].files.map((f) => f.path));

// All the targets: the strings inside `exports`, at every level, plus `types` and `main`.
const targets = [];
(function collect(value, where) {
  if (typeof value === 'string') targets.push({ where, file: value.replace(/^\.\//, '') });
  else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) collect(v, `${where}  ${k}`);
})(pkg.exports, 'exports');
for (const field of ['types', 'main']) if (pkg[field]) targets.push({ where: field, file: pkg[field].replace(/^\.\//, '') });

const errors = targets.filter((d) => !packed.has(d.file)).map((d) => `${d.where}: ${d.file} is not in the archive`);

if (errors.length) {
  console.error(`${errors.length} files promised by package.json are missing from the archive:`);
  for (const e of errors) console.error(`  ${e}`);
  console.error('\nCheck `files` in package.json and the names the build produces (npm run build:lib).');
  process.exit(1);
}
console.log(`Package: ${targets.length} targets in package.json, all in the archive of ${packed.size} files.`);
