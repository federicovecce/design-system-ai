// Checks that CLAUDE.md, the files of ai/, app/CLAUDE.md and the files of app/ai/
// do not point to nothing,
// and that the active version is written in one place only.
// A rule that cites a moved file or a renamed command gives no error: the assistant
// reads it, looks for the file, does not find it and chooses on its own. This script finds it first.
//
// It verifies five things:
// 1. every path written between backticks exists: those that start with design-system/,
//    ai/, book/ or app/ from the root of the repository, the others (src/..., tokens/..., docs/...) from the
//    active version declared in CLAUDE.md;
// 2. every `npm run <name>` command exists in the scripts of the active version;
// 3. the active version is written in full only where needed: the files of ai/ name
//    no design-system/chapter-NN folder (their paths are relative to the active
//    version), and the lines of the main README that indicate the active version name the one
//    of CLAUDE.md. In CLAUDE.md every design-system/chapter-NN folder written in full is
//    the active one, and the folder that the .githooks/pre-commit hook and the workflows of
//    .github/workflows/ enter is the active one: otherwise, when the version changes, the lines left
//    behind would point to a historical folder that exists, and no reference would turn out broken.
//    This way the move to a new version changes the active version line, and this
//    check reports all the others.
// 4. app/CLAUDE.md and the files of app/ai/, with their own bases: paths start from app/ (book/ and
//    design-system/, app/ and package/ from the root), the `npm run` are those of app/package.json, and the
//    paths inside node_modules/ of the package are looked up in the .tgz file that package.json
//    installs, so the check does not require npm install. The files must cite the installed version of the
//    package and, if they name a design-system/chapter-NN folder, the active one.
//
// 5. CLAUDE.md and app/CLAUDE.md stay under two caps: 200 lines each (the target
//    of the Claude Code documentation) and 32 KiB (the default limit of Codex). The Codex
//    limit applies to the sum of the files it merges: started in app/, it reads the file at the
//    root and the one in the folder, so the byte cap also applies to the two files together.
//    The real signal of a file that is too long is an ignored rule (chapter 16); the cap stops
//    the growth earlier.
//
// Usage, from the root of the repository: node ai/check-rules.mjs [file]
// Without arguments it checks CLAUDE.md, the .md files of ai/, the main README,
// app/CLAUDE.md and the .md files of app/ai/.
// With a file it checks only the references of that file, with the active version written in the file itself
// (for the application files, the one of the root CLAUDE.md).
// Exits with code 1 if it finds a problem.

import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { gunzipSync } from 'node:zlib';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');

function activeVersion(file) {
  const text = readFileSync(file, 'utf8');
  return text.match(/Active version: `(design-system\/chapter-\d+)\/?`/)?.[1];
}

// A path: letters, digits, dots, hyphens and slashes, with a known extension or a trailing slash.
// It excludes patterns (*.stories.tsx, <name>, chapter-NN) and code fragments.
const pathPattern = /^(?:\.\.?\/)?[\w.-]+(?:\/[\w.-]+)*(?:\.(?:md|ts|tsx|json|css|mjs|html)|\/)$/;

function checkReferences(file, active) {
  const name = relative(root, file);
  const activeFolder = join(root, active);
  const scripts = JSON.parse(readFileSync(join(activeFolder, 'package.json'), 'utf8')).scripts ?? {};
  const errors = [];
  let checked = 0;
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    for (const [, cited] of line.matchAll(/`([^`]+)`/g)) {
      const command = cited.match(/^npm run ([\w:-]+)$/);
      if (command) {
        checked++;
        if (!(command[1] in scripts)) errors.push(`${name}:${i + 1}: \`${cited}\` does not exist in ${active}/package.json`);
        continue;
      }
      if (!pathPattern.test(cited) || !cited.includes('/') || cited.includes('NN')) continue;
      checked++;
      const base = /^(design-system|ai|book|app)\//.test(cited) ? root : activeFolder;
      if (!existsSync(join(base, cited))) errors.push(`${name}:${i + 1}: \`${cited}\` does not exist`);
    }
  });
  return { errors, checked };
}

// The files inside an npm .tgz package (a compressed tar archive, with the files under package/):
// file name → content.
function packageFiles(tgz) {
  const tar = gunzipSync(readFileSync(tgz));
  const files = new Map();
  const text = (start, length) => tar.subarray(start, start + length).toString('utf8').replace(/\0.*$/s, '');
  for (let pos = 0; pos + 512 <= tar.length && tar[pos] !== 0; ) {
    const prefix = text(pos + 345, 155);
    const name = (prefix ? `${prefix}/` : '') + text(pos, 100);
    const size = parseInt(text(pos + 124, 12).trim() || '0', 8);
    files.set(name.replace(/^package\//, ''), tar.subarray(pos + 512, pos + 512 + size));
    pos += 512 + Math.ceil(size / 512) * 512;
  }
  return files;
}

// A file of the application (its CLAUDE.md or a file of app/ai/): paths, commands,
// installed package and active version.
function checkApplication(file, active) {
  const folder = join(root, 'app');
  const name = relative(root, file);
  const pkg = JSON.parse(readFileSync(join(folder, 'package.json'), 'utf8'));
  const scripts = pkg.scripts ?? {};
  // The design system package: the dependency installed from a .tgz file.
  const [packageName, source] = Object.entries(pkg.dependencies ?? {}).find(([, v]) => /^file:.*\.tgz$/.test(v)) ?? [];
  const tgz = source && resolve(folder, source.slice('file:'.length));
  const content = tgz && existsSync(tgz) ? packageFiles(tgz) : null;
  const packageVersion = content?.has('package.json') ? JSON.parse(content.get('package.json').toString('utf8')).version : undefined;
  const packagePrefix = packageName && `node_modules/${packageName}/`;
  const errors = [];
  let checked = 0;
  if (packageName && !content) errors.push(`${name}: the package ${source} of app/package.json does not exist`);
  readFileSync(file, 'utf8').split('\n').forEach((line, i) => {
    const where = `${name}:${i + 1}`;
    for (const [, cited] of line.matchAll(/`([^`]+)`/g)) {
      const command = cited.match(/^npm run ([\w:-]+)$/);
      if (command) {
        checked++;
        if (!(command[1] in scripts)) errors.push(`${where}: \`${cited}\` does not exist in app/package.json`);
        continue;
      }
      if (/^design-system\/chapter-\d+\/?$/.test(cited)) {
        checked++;
        if (cited.replace(/\/$/, '') !== active) errors.push(`${where}: names \`${cited}\`, but the active version in CLAUDE.md is \`${active}\``);
        continue;
      }
      // The package paths have the scope (@name/), which the path pattern does not allow.
      if (packagePrefix && cited.startsWith(packagePrefix) && pathPattern.test(cited.slice(packagePrefix.length) || 'x/')) {
        checked++;
        const inner = cited.slice(packagePrefix.length);
        const exists = inner === '' || content?.has(inner) || [...(content?.keys() ?? [])].some((n) => n.startsWith(inner.endsWith('/') ? inner : `${inner}/`));
        if (content && !exists) errors.push(`${where}: \`${cited}\` is not in the package ${relative(root, tgz)}`);
        continue;
      }
      if (!pathPattern.test(cited) || !cited.includes('/') || cited.includes('NN')) continue;
      if (cited.startsWith('node_modules/')) continue;
      checked++;
      const base = /^(design-system|book|app|package)\//.test(cited) ? root : folder;
      if (!existsSync(join(base, cited))) errors.push(`${where}: \`${cited}\` does not exist`);
    }
    // The package version written in the file is the one that package.json installs.
    for (const [, written] of line.matchAll(/version (\d+\.\d+\.\d+)/g)) {
      if (packageVersion && line.includes(packagePrefix) && written !== packageVersion) {
        errors.push(`${where}: says version ${written}, but app/package.json installs ${packageVersion}`);
      }
    }
  });
  return { name, active, errors, checked };
}

// The lines that name a version where there should be only the active one.
function checkVersions(active) {
  const errors = [];
  const aiFolder = join(root, 'ai');
  for (const f of readdirSync(aiFolder).filter((f) => f.endsWith('.md'))) {
    readFileSync(join(aiFolder, f), 'utf8').split('\n').forEach((line, i) => {
      const found = line.match(/design-system\/chapter-\d+/);
      if (found) errors.push(`ai/${f}:${i + 1}: names \`${found[0]}\`: write the path relative to the active version, indicated in CLAUDE.md`);
    });
  }
  // In the main README: the tree line marked "(active)" and the start command.
  readFileSync(join(root, 'README.md'), 'utf8').split('\n').forEach((line, i) => {
    const indicatesActive = /\(active\)/.test(line) || /^cd .*design-system\/chapter-\d+/.test(line);
    const version = line.match(/chapter-\d+/)?.[0];
    if (indicatesActive && version && !active.endsWith(version)) {
      errors.push(`README.md:${i + 1}: indicates \`${version}\` as the active version, but CLAUDE.md says \`${active}\``);
    }
  });
  // In CLAUDE.md, in the pre-commit hook and in the workflows: only the active version.
  const toInspect = [
    'CLAUDE.md',
    '.githooks/pre-commit',
    ...(existsSync(join(root, '.github', 'workflows'))
      ? readdirSync(join(root, '.github', 'workflows')).filter((f) => /\.ya?ml$/.test(f)).map((f) => `.github/workflows/${f}`)
      : []),
  ].filter((f) => existsSync(join(root, f)));
  for (const f of toInspect) {
    readFileSync(join(root, f), 'utf8').split('\n').forEach((line, i) => {
      for (const [found] of line.matchAll(/design-system\/chapter-\d+/g)) {
        if (found !== active) errors.push(`${f}:${i + 1}: names \`${found}\`, but the active version in CLAUDE.md is \`${active}\``);
      }
    });
  }
  return errors;
}

// Length caps for the instruction files: lines and bytes.
const MAX_LINES = 200;
const MAX_BYTES = 32 * 1024;
let lastSum = 0;
function checkLength() {
  const errors = [];
  let total = 0;
  const present = ['CLAUDE.md', 'app/CLAUDE.md'].filter((f) => existsSync(join(root, f)));
  for (const f of present) {
    const text = readFileSync(join(root, f), 'utf8');
    const lines = text.split('\n').length - (text.endsWith('\n') ? 1 : 0);
    const bytes = Buffer.byteLength(text);
    total += bytes;
    if (lines > MAX_LINES) errors.push(`${f}: ${lines} lines, over the cap of ${MAX_LINES}: move the detail to docs/ or to the component README`);
    if (bytes > MAX_BYTES) errors.push(`${f}: ${bytes} bytes, over the cap of ${MAX_BYTES} (the default limit of Codex)`);
  }
  // Codex merges the files from the root to the starting folder, and the limit applies to the sum.
  if (present.length > 1 && total > MAX_BYTES) {
    errors.push(`${present.join(' + ')}: ${total} bytes together, over the cap of ${MAX_BYTES}: Codex started in app/ merges them, and the limit applies to the sum`);
  }
  lastSum = total;
  return errors;
}

// The CLAUDE.md of the application and the .md files of app/ai/, if they exist.
function applicationFiles() {
  const folder = join(root, 'app');
  const aiFolder = join(folder, 'ai');
  return [
    ...(existsSync(join(folder, 'CLAUDE.md')) ? [join(folder, 'CLAUDE.md')] : []),
    ...(existsSync(aiFolder) ? readdirSync(aiFolder).filter((f) => f.endsWith('.md')).map((f) => join(aiFolder, f)) : []),
  ];
}

const argument = process.argv[2];
const results = [];
let versionErrors = [];

if (argument && applicationFiles().includes(resolve(root, argument))) {
  // The application files do not declare the active version: they take it from the root CLAUDE.md.
  results.push(checkApplication(resolve(root, argument), activeVersion(join(root, 'CLAUDE.md'))));
} else if (argument) {
  const file = resolve(root, argument);
  const active = activeVersion(file);
  if (!active) {
    console.error(`${relative(root, file)}: the line "Active version: \`design-system/chapter-NN/\`" is missing.`);
    process.exit(1);
  }
  results.push({ name: relative(root, file), active, ...checkReferences(file, active) });
} else {
  const claude = join(root, 'CLAUDE.md');
  const active = activeVersion(claude);
  if (!active) {
    console.error('CLAUDE.md: the line "Active version: `design-system/chapter-NN/`" is missing.');
    process.exit(1);
  }
  const toCheck = [claude, ...readdirSync(join(root, 'ai')).filter((f) => f.endsWith('.md')).map((f) => join(root, 'ai', f))];
  for (const f of toCheck) results.push({ name: relative(root, f), active, ...checkReferences(f, active) });
  versionErrors = [...checkVersions(active), ...checkLength()];
  for (const f of applicationFiles()) results.push(checkApplication(f, active));
}

let failed = versionErrors.length;
for (const r of results) {
  if (r.errors.length) {
    failed += r.errors.length;
    console.error(`${r.name}: ${r.errors.length} broken references out of ${r.checked}`);
    for (const e of r.errors) console.error(`  ${e}`);
  } else {
    console.log(`${r.name}: ${r.checked} references checked, all exist (active version ${r.active}).`);
  }
}
if (versionErrors.length) {
  console.error(`${versionErrors.length} problems of version or length of the instruction files:`);
  for (const e of versionErrors) console.error(`  ${e}`);
}
if (failed) process.exit(1);
if (!argument) {
  console.log('Active version: written in full only in CLAUDE.md and in the README lines that indicate it; hook and workflows enter the same folder.');
  console.log(`Length: CLAUDE.md and app/CLAUDE.md under ${MAX_LINES} lines and ${MAX_BYTES / 1024} KiB, even together (${lastSum} bytes).`);
}
