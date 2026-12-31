// Controlla che i componenti usino solo variabili CSS che esistono.
// Un refuso come var(--color-action-primay) non dà errori nel browser: la regola viene
// ignorata e il pulsante resta senza colore. Questo script lo trova prima.
// Un token segnato con $deprecated esiste ancora, ma chi lo usa riceve un avviso con la
// sostituzione: il controllo non fallisce, perché il vecchio nome resta valido fino al ritiro.
// Uso: node tokens/usage.mjs

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { cssName, collectTokens } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const COMPONENTS = join(here, '..', 'components');

const root = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));
const defined = new Set(collectTokens(root).map((t) => cssName(t.path)));

// I token deprecati: nome della variabile CSS → che cosa usare al suo posto.
const deprecated = new Map();
(function walk(node, path) {
  if (node === null || typeof node !== 'object') return;
  if ('$value' in node) {
    if ('$deprecated' in node && node.$deprecated !== false) {
      const indicazione = typeof node.$deprecated === 'string' ? node.$deprecated : 'vedi il registro delle modifiche';
      deprecated.set(cssName(path), indicazione);
    }
    return;
  }
  for (const [key, child] of Object.entries(node)) {
    if (key.startsWith('$') || (path === '' && ['themes', 'brands'].includes(key))) continue;
    walk(child, path ? `${path}.${key}` : key);
  }
})(root, '');

// Tutti i file CSS, HTML e JS sotto components/, in qualsiasi sottocartella.
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full);
    return /\.(css|html|js)$/.test(entry.name) ? [full] : [];
  });
}

const errors = [];
const warnings = [];
for (const file of files(COMPONENTS)) {
  const text = readFileSync(file, 'utf8');
  // Una variabile dichiarata nel file stesso (--nome: valore) è locale al componente: è ammessa.
  const local = new Set([...text.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
  for (const m of text.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) {
    const name = m[1];
    const line = text.slice(0, m.index).split('\n').length;
    const where = `${relative(join(here, '..'), file)}:${line}`;
    if (deprecated.has(name)) warnings.push(`${where}: ${name} è deprecato. ${deprecated.get(name)}`);
    if (defined.has(name) || local.has(name)) continue;
    errors.push(`${where}: ${name} non è un token`);
  }
}

if (warnings.length) {
  console.warn(warnings.length === 1 ? '1 uso di un token deprecato (avviso, non errore):' : `${warnings.length} usi di token deprecati (avviso, non errore):`);
  for (const w of warnings) console.warn('  ' + w);
}
if (errors.length) {
  console.error(errors.length === 1 ? '1 variabile CSS che non esiste:' : `${errors.length} variabili CSS che non esistono:`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log('Componenti: tutte le variabili CSS usate sono token.');
