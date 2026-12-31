// Check of the application texts (step C5).
// 1. Every key used with t('…') or plural('…') in src/ exists in the package dictionary
//    or in src/i18n/app-en.json, the dictionary of the source language.
// 2. Every language of the application has the same keys as English and the same {name} variables.
// 3. An application key does not collide with one of the package.
// 4. In the code (JSX) there are no texts written by hand: neither between two tags nor in the attributes
//    that are read or heard (aria-label, title, alt, placeholder).
// Limits: a text on several lines between two tags and a text inside a template (`...`) are not seen.
// The package publishes the dictionary as types (dist-lib/types/i18n/messages.d.ts); the keys are read from there.
// Usage: node scripts/check-texts.mjs

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const PACKAGE_DICTIONARY = join(
  ROOT, 'node_modules', '@federicovecce', 'design-system',
  'dist-lib', 'types', 'i18n', 'messages.d.ts',
);
// English first: it is the source language, and the others are compared with it.
const LANGUAGES = ['en', 'it', 'de', 'es', 'fr'];

function files(dir, re) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full, re);
    return re.test(entry.name) ? [full] : [];
  });
}

const errors = [];

// Package keys: the `export declare const en: { ... }` block.
const declaration = readFileSync(PACKAGE_DICTIONARY, 'utf8');
const block = /export declare const en: \{([\s\S]*?)\n\};/.exec(declaration);
if (!block) {
  console.error(`Cannot find the en dictionary in ${relative(ROOT, PACKAGE_DICTIONARY)}.`);
  process.exit(1);
}
const packageKeys = new Set([...block[1].matchAll(/^\s*'([^']+)'\s*:/gm)].map((m) => m[1]));

// Application dictionary, one language per file.
const app = {};
for (const language of LANGUAGES) {
  const file = join(ROOT, 'src', 'i18n', `app-${language}.json`);
  if (!existsSync(file)) {
    errors.push(`src/i18n/app-${language}.json is missing`);
    continue;
  }
  app[language] = JSON.parse(readFileSync(file, 'utf8'));
}
const en = app.en ?? {};
const appKeys = new Set(Object.keys(en));

// 2. Same keys as English and same variables in every language.
const variables = (text) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
for (const language of LANGUAGES.slice(1)) {
  const dictionary = app[language];
  if (!dictionary) continue;
  for (const key of appKeys) {
    if (!(key in dictionary)) errors.push(`src/i18n/app-${language}.json: missing key "${key}"`);
  }
  for (const key of Object.keys(dictionary)) {
    if (!appKeys.has(key)) {
      errors.push(`src/i18n/app-${language}.json: extra key "${key}", not present in English`);
    } else if (variables(en[key]) !== variables(dictionary[key])) {
      errors.push(`key "${key}": different variables (en: ${variables(en[key]) || 'none'}; ${language}: ${variables(dictionary[key]) || 'none'})`);
    }
  }
}

// 3. Collisions.
for (const key of appKeys) {
  if (packageKeys.has(key)) errors.push(`key "${key}" already exists in the package: choose another one`);
}

// 1 and 4. Use in the code.
const validKeys = new Set([...packageKeys, ...appKeys]);
let used = 0;
for (const file of files(join(ROOT, 'src'), /\.(ts|tsx|js|jsx)$/)) {
  const text = readFileSync(file, 'utf8');
  const where = (index) => `${relative(ROOT, file)}:${text.slice(0, index).split('\n').length}`;
  for (const m of text.matchAll(/\bt\(\s*['"]([^'"]+)['"]/g)) {
    used += 1;
    if (!validKeys.has(m[1])) errors.push(`${where(m.index)}: key "${m[1]}" exists neither in the package nor in the application`);
  }
  for (const m of text.matchAll(/\bplural\(\s*['"]([^'"]+)['"]/g)) {
    used += 1;
    for (const form of ['one', 'other']) {
      if (!validKeys.has(`${m[1]}.${form}`)) {
        errors.push(`${where(m.index)}: plural "${m[1]}" requires "${m[1]}.${form}"`);
      }
    }
  }
  if (file.endsWith('.tsx')) {
    // Text between two tags: >text< with at least one letter, without the { } that mark code.
    for (const m of text.matchAll(/>([^<>{}\n]*[A-Za-zÀ-ÿ][^<>{}\n]*)</g)) {
      errors.push(`${where(m.index)}: text written in the code "${m[1].trim()}": use a dictionary key`);
    }
    // Attributes with a fixed text: aria-label="Close" does not pass, aria-label={t('action.close')} does.
    for (const m of text.matchAll(/\b(aria-label|title|alt|placeholder)=(["'])([^"']*[A-Za-zÀ-ÿ][^"']*)\2/g)) {
      errors.push(`${where(m.index)}: text written in the code in the attribute ${m[1]}="${m[3]}": use a dictionary key`);
    }
  }
}

if (errors.length > 0) {
  console.error(errors.join('\n'));
  process.exit(1);
}
console.log(`Texts: ${used} keys used in src/, all present; ${appKeys.size} application keys in ${LANGUAGES.join(', ')}, with the same variables.`);
