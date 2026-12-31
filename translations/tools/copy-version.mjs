// Copies an Italian version of the code (e.g. design-system/capitolo-15) into the English code
// base (translations/code/...), renaming paths and the unambiguous identifiers listed in
// name-map.json. Comments, documents and short identifiers are translated afterwards, by hand
// (reuse-translations.mjs first takes over the files that are already translated elsewhere).
//
// Usage, from the repository root:
//   node translations/tools/copy-version.mjs design-system/capitolo-15
//   node translations/tools/copy-version.mjs design-system/capitolo-15 --dry-run
//
// The destination is derived from the source with the same path map. An existing destination
// is not overwritten: the script stops, so a translated tree is never lost.

import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { renameIdentifiers, renamePath, renamePaths } from './paths.mjs';

const [source, ...flags] = process.argv.slice(2);
const dryRun = flags.includes('--dry-run');
if (!source) {
  console.error('Usage: node translations/tools/copy-version.mjs <source-folder> [--dry-run]');
  process.exit(1);
}

// Build outputs and generated archives are not copied: they are rebuilt in the destination.
const SKIP = /(^|\/)(node_modules|dist|dist-app|dist-lib|storybook-static)\/|\.tgz$/;
const TEXT = /\.(ts|tsx|mjs|js|json|css|html|md|yml|yaml)$|(^|\/)\.(gitignore|gitattributes)$/;

const root = execFileSync('git', ['rev-parse', '--show-toplevel']).toString().trim();
const files = execFileSync('git', ['ls-files', '--', source], { cwd: root })
  .toString()
  .split('\n')
  .filter((f) => f && !SKIP.test(f) && !f.endsWith('package-lock.json'));

if (files.length === 0) {
  console.error(`No tracked files under ${source}.`);
  process.exit(1);
}

const destination = join('translations/code', renamePath(source)).replaceAll('\\', '/');
if (!dryRun && existsSync(join(root, destination))) {
  console.error(`${destination} already exists: remove it first if you really want to copy again.`);
  process.exit(1);
}

let renamed = 0;
for (const file of files) {
  const target = join('translations/code', renamePath(file)).replaceAll('\\', '/');
  const content = readFileSync(join(root, file));
  const output = TEXT.test(file) ? renameIdentifiers(renamePaths(content.toString('utf8')), file) : content;
  if (TEXT.test(file) && output !== content.toString('utf8')) renamed++;
  if (dryRun) {
    console.log(`${file} > ${target}`);
    continue;
  }
  mkdirSync(dirname(join(root, target)), { recursive: true });
  writeFileSync(join(root, target), output);
}
console.log(`${files.length} files ${dryRun ? 'would be copied' : 'copied'} to ${destination} (${renamed} with renamed identifiers).`);
