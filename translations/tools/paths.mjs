// Italian > English renaming of paths and identifiers, shared by the translation tools.
// The names come from name-map.json, the approved name map.

import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
export const map = JSON.parse(readFileSync(join(here, 'name-map.json'), 'utf8'));

export function renameSegment(segment) {
  if (segment in map.paths) return map.paths[segment];
  if (segment.startsWith('capitolo-')) return 'chapter-' + segment.slice('capitolo-'.length);
  // A key without a dot also matches the stem of a file: richiesta.test.ts > request.test.ts.
  const dot = segment.indexOf('.');
  if (dot > 0) {
    const stem = segment.slice(0, dot);
    const key = map.paths[stem];
    if (key !== undefined && !stem.includes('.')) return key + segment.slice(dot);
  }
  // An import without extension: './date/fusi' matches the key 'fusi.ts'.
  if (dot < 0) {
    for (const ext of ['.ts', '.tsx', '.mjs', '.js']) {
      const key = map.paths[segment + ext];
      if (key !== undefined) return key.slice(0, -ext.length);
    }
  }
  return segment;
}

export function renamePath(path) {
  return path.split('/').map(renameSegment).join('/');
}

const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const wordPattern = (keys) =>
  new RegExp(`(?<![\\w$-])(${keys.sort((a, b) => b.length - a.length).map(escape).join('|')})(?![\\w$])`, 'g');

// A name made of a single Italian word (Data, Ordine, Filtri) is also an ordinary word in texts and
// comments: it is renamed only in code, outside strings and comments. Compound names
// (parseDataIso, useFormati) are renamed everywhere, documents included.
const singleWord = (key) => /^[A-Za-z][a-z]+$/.test(key);
const everywhere = wordPattern(Object.keys(map.identifiers).filter((k) => !singleWord(k)));
const codeOnly = wordPattern(Object.keys(map.identifiers).filter(singleWord));
const CODE = /\.(ts|tsx|mjs|js)$/;
const stringsAndComments = /\/\/[^\n]*|\/\*[\s\S]*?\*\/|'(?:\\.|[^'\\\n])*'|"(?:\\.|[^"\\\n])*"|`(?:\\.|[^`\\])*`/g;

export function renameIdentifiers(text, file = '') {
  const out = text.replace(everywhere, (name) => map.identifiers[name]);
  if (!CODE.test(file)) return out;
  let result = '';
  let last = 0;
  for (const m of out.matchAll(stringsAndComments)) {
    result += out.slice(last, m.index).replace(codeOnly, (name) => map.identifiers[name]) + m[0];
    last = m.index + m[0].length;
  }
  return result + out.slice(last).replace(codeOnly, (name) => map.identifiers[name]);
}

// Paths written inside files: import specifiers ('./ui/Data'), script paths
// ('docs/controlla-debiti.mjs') and file names in comments and documents ('messaggi.ts').
const pathLike =
  /(?<![\w@.-])(?:\.{1,2}\/)*[\w@-][\w.@-]*(?:\/[\w.@-]+)+\/?|(?<![\w@./-])[\w-]+(?:\.[\w-]+)*\.(?:ts|tsx|mjs|js|md|css|html|json)(?![\w])|(?<=['"])\.{1,2}\/[\w.@-]+(?=['"])/g;

export function renamePaths(text) {
  return text.replace(pathLike, (path) => renamePath(path));
}
