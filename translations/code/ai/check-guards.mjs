// Checks who touches the checks. A check script, a test or its exception list
// is changed only after asking (CLAUDE.md, "How to work"): a weakened check lets
// `npm run check` pass without anyone noticing. This script does not prevent the
// change: it asks the commit to declare it, with a line
//
//   Check-modified: <reason>
//
// in the message. An assistant can write the line too: it makes the change
// visible in review, where whoever owns the system looks at it (chapter 18).
//
// Usage, from the root of the repository:
//   node ai/check-guards.mjs --message <file>   before the commit (commit-msg hook):
//                                                looks at the staged files and the message
//   node ai/check-guards.mjs --from <ref>       in the pipeline: looks at every commit between
//                                                the reference and HEAD, merges excluded
// Exits with code 1 if a commit touches a check without the line.
//
// The patterns are relative to the folder that contains ai/ (the root of this code base).
// When that folder is not the root of the git repository, only the files inside it count,
// with the folder prefix removed.

import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { dirname, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

// The check scripts of the list in CLAUDE.md, in every folder that has them, plus those
// that came later: this script, the check of the debts, of the package and of the application,
// the hooks and the checks workflow.
const CHECKS = [
  /(^|\/)tokens\/[^/]+\.mjs$/,
  /(^|\/)styles\/lint\.mjs$/,
  /(^|\/)src\/i18n\/check(-formats)?\.mjs$/,
  /(^|\/)src\/date\/check-dates\.mjs$/,
  /\.test\.(mjs|ts)$/,
  /^ai\/check-[\w-]+\.mjs$/,
  /(^|\/)docs\/check-debts\.mjs$/,
  /(^|\/)scripts\/check-[\w-]+\.mjs$/,
  /^\.githooks\//,
  /^\.github\/workflows\/check\.yml$/,
];
const LINE = /^Check-modified:[ \t]*\S/m;

const git = (...args) => execFileSync('git', args, { encoding: 'utf8' });

// git prints paths relative to the root of the repository: keep those of this code base, without its prefix.
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const fromGitRoot = relative(git('rev-parse', '--show-toplevel').trim(), root).split(sep).join('/');
const prefix = fromGitRoot ? `${fromGitRoot}/` : '';
const inCodeBase = (f) => (f.startsWith(prefix) ? f.slice(prefix.length) : null);

const touchedChecks = (files) =>
  files
    .split('\n')
    .filter(Boolean)
    .map(inCodeBase)
    .filter((f) => f && CHECKS.some((r) => r.test(f)))
    .map((f) => prefix + f);

const [mode, value] = process.argv.slice(2);
const errors = [];
const checkFiles = (n) => `${n} check ${n === 1 ? 'file' : 'files'}`;

if (mode === '--message' && value) {
  // Lines that start with # are git comments, not the message.
  const message = readFileSync(value, 'utf8').split('\n').filter((r) => !r.startsWith('#')).join('\n');
  const touched = touchedChecks(git('diff', '--cached', '--name-only'));
  if (touched.length && !LINE.test(message)) {
    errors.push(`the commit modifies ${checkFiles(touched.length)}:\n${touched.map((f) => `    ${f}`).join('\n')}`);
  }
} else if (mode === '--from' && value) {
  const commits = git('rev-list', '--no-merges', `${value}..HEAD`).split('\n').filter(Boolean);
  for (const c of commits) {
    const touched = touchedChecks(git('diff-tree', '--no-commit-id', '--name-only', '-r', c));
    if (touched.length && !LINE.test(git('log', '-1', '--format=%B', c))) {
      errors.push(`${c.slice(0, 7)} modifies ${checkFiles(touched.length)}:\n${touched.map((f) => `    ${f}`).join('\n')}`);
    }
  }
} else {
  console.error('Usage: node ai/check-guards.mjs --message <file> | --from <ref>');
  process.exit(2);
}

if (errors.length) {
  for (const e of errors) console.error(`  ${e}`);
  console.error('\nA check is changed only after asking. If it was asked, write it in the commit message');
  console.error('with a line "Check-modified: <reason>".');
  process.exit(1);
}
console.log('Checks: no change to a check script without the "Check-modified:" line.');
