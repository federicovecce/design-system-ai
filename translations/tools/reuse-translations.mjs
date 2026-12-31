// After copy-version.mjs, replaces every copied file whose Italian original is byte-identical to the
// original of a file that is already translated, with that translation. Prints the files that are
// still to be translated by hand, each with its closest translated relative (same path in the
// nearest translated version), to use as a reference.
//
// Usage, from the repository root:
//   node translations/tools/reuse-translations.mjs design-system/capitolo-14 design-system/capitolo-15 [more translated sources...]
//   node translations/tools/reuse-translations.mjs design-system/capitolo-14 design-system/capitolo-15 --dry-run
//
// The first argument is the Italian source just copied; the others are Italian sources whose
// English copies are finished (in order of preference). Only files the copy script produced are
// touched; nothing outside translations/code is written.

import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { renamePath } from './paths.mjs';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const [source, ...translated] = args.filter((a) => a !== '--dry-run');
if (!source || translated.length === 0) {
  console.error('Usage: node translations/tools/reuse-translations.mjs <copied-source> <translated-source>... [--dry-run]');
  process.exit(1);
}

const root = execFileSync('git', ['rev-parse', '--show-toplevel']).toString().trim();
const SKIP = /(^|\/)(node_modules|dist|dist-app|dist-lib|storybook-static)\/|\.tgz$|package-lock\.json$/;
const tracked = (folder) =>
  execFileSync('git', ['ls-files', '--', folder], { cwd: root })
    .toString()
    .split('\n')
    .filter((f) => f && !SKIP.test(f));
const hash = (file) => createHash('sha1').update(readFileSync(join(root, file))).digest('hex');
const english = (file) => join('translations/code', renamePath(file)).replaceAll('\\', '/');

// Italian content hash > English translated file, preferring the sources in the order given.
const known = new Map();
for (const folder of translated) {
  for (const file of tracked(folder)) {
    const key = hash(file);
    if (!known.has(key) && existsSync(join(root, english(file)))) known.set(key, english(file));
  }
}

let reused = 0;
const todo = [];
for (const file of tracked(source)) {
  const target = english(file);
  const match = known.get(hash(file));
  if (match) {
    if (!dryRun) copyFileSync(join(root, match), join(root, target));
    reused++;
    continue;
  }
  const relative = file.slice(source.length + 1);
  const reference = translated.map((folder) => `${folder}/${relative}`).find((f) => existsSync(join(root, f)));
  todo.push({ file, target, reference: reference ? { italian: reference, english: english(reference) } : null });
}

console.log(`${reused} files ${dryRun ? 'would be' : ''} reused from existing translations; ${todo.length} to translate by hand:`);
for (const { file, target, reference } of todo) {
  console.log(`- ${target}`);
  console.log(`    Italian: ${file}`);
  if (reference) console.log(`    reference: ${reference.italian} > ${reference.english}`);
}
