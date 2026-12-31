// Controlla che i componenti usino solo variabili CSS che esistono.
// Un refuso come var(--color-action-primay) non dà errori nel browser: la regola viene
// ignorata e il pulsante resta senza colore. Questo script lo trova prima.
// Uso: node tokens/usage.mjs

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';
import { cssName, collectTokens } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const COMPONENTS = join(here, '..', 'components');

const defined = new Set(
  collectTokens(JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'))).map((t) => cssName(t.path)),
);

// Tutti i file CSS, HTML e JS sotto components/, in qualsiasi sottocartella.
function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full);
    return /\.(css|html|js)$/.test(entry.name) ? [full] : [];
  });
}

const errors = [];
for (const file of files(COMPONENTS)) {
  const text = readFileSync(file, 'utf8');
  // Una variabile dichiarata nel file stesso (--nome: valore) è locale al componente: è ammessa.
  const local = new Set([...text.matchAll(/(--[a-z0-9-]+)\s*:/gi)].map((m) => m[1]));
  for (const m of text.matchAll(/var\(\s*(--[a-z0-9-]+)/gi)) {
    const name = m[1];
    if (defined.has(name) || local.has(name)) continue;
    const line = text.slice(0, m.index).split('\n').length;
    errors.push(`${relative(join(here, '..'), file)}:${line}: ${name} non è un token`);
  }
}

if (errors.length) {
  console.error(errors.length === 1 ? '1 variabile CSS che non esiste:' : `${errors.length} variabili CSS che non esistono:`);
  for (const e of errors) console.error('  ' + e);
  process.exit(1);
}
console.log('Componenti: tutte le variabili CSS usate sono token.');
