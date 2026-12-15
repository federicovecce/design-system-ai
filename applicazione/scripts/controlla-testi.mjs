// Controlla che ogni chiave di testo usata in src/ esista nel dizionario del pacchetto.
// Adattato da pacchetto/src/i18n/controlla.mjs. Il pacchetto pubblica il dizionario come tipi
// (dist-lib/types/i18n/messaggi.d.ts), non come valori: le chiavi si leggono da lì.
// Le traduzioni inglese e tedesca non sono nel tarball, quindi qui non si controllano
// le lingue né le variabili: solo che ogni chiave usata esista.
// Uso: node scripts/controlla-testi.mjs

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const DIZIONARIO = join(
  ROOT, 'node_modules', '@federicovecce', 'design-system',
  'dist-lib', 'types', 'i18n', 'messaggi.d.ts',
);

// Tutti i file di un tipo, in qualsiasi sottocartella.
function files(dir, re) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full, re);
    return re.test(entry.name) ? [full] : [];
  });
}

// Le chiavi del blocco `export declare const it: { ... }`, una per riga: 'azione.salva': string;
const dichiarazione = readFileSync(DIZIONARIO, 'utf8');
const blocco = /export declare const it: \{([\s\S]*?)\n\};/.exec(dichiarazione);
if (!blocco) {
  console.error(`Non trovo il dizionario it in ${relative(ROOT, DIZIONARIO)}.`);
  process.exit(1);
}
const chiavi = new Set([...blocco[1].matchAll(/^\s*'([^']+)'\s*:/gm)].map((m) => m[1]));

const errori = [];
let usate = 0;
for (const file of files(join(ROOT, 'src'), /\.(ts|tsx|js|jsx)$/)) {
  const text = readFileSync(file, 'utf8');
  const luogo = (index) => `${relative(ROOT, file)}:${text.slice(0, index).split('\n').length}`;
  // t('chiave') e plurale('base', n): le due funzioni che prendono una chiave del dizionario.
  for (const m of text.matchAll(/\bt\(\s*'([^']+)'/g)) {
    usate += 1;
    if (!chiavi.has(m[1])) errori.push(`${luogo(m.index)}: chiave "${m[1]}" non esiste nel dizionario del pacchetto`);
  }
  for (const m of text.matchAll(/\bplurale\(\s*'([^']+)'/g)) {
    usate += 1;
    for (const forma of ['one', 'other']) {
      if (!chiavi.has(`${m[1]}.${forma}`)) {
        errori.push(`${luogo(m.index)}: plurale "${m[1]}" richiede "${m[1]}.${forma}" nel dizionario del pacchetto`);
      }
    }
  }
}

if (errori.length > 0) {
  console.error(errori.join('\n'));
  process.exit(1);
}
console.log(`Testi: ${usate} chiavi usate in src/, tutte presenti nel dizionario del pacchetto (${chiavi.size} chiavi).`);
