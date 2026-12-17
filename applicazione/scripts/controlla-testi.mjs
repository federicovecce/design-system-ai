// Controllo dei testi dell'applicazione (passo C5).
// 1. Ogni chiave usata con t('…') o plurale('…') in src/ esiste nel dizionario del pacchetto
//    oppure in src/i18n/app-it.json, app-en.json, app-de.json.
// 2. Le tre lingue dell'applicazione hanno le stesse chiavi e le stesse variabili {nome}.
// 3. Una chiave dell'applicazione non collide con una del pacchetto.
// 4. Nel codice (JSX) non ci sono testi scritti a mano: né tra un tag e l'altro, né negli attributi
//    che si leggono o si sentono (aria-label, title, alt, placeholder).
// Limiti: un testo su più righe tra due tag e un testo dentro un template (`...`) non si vedono.
// Il pacchetto pubblica il dizionario come tipi (dist-lib/types/i18n/messaggi.d.ts); le chiavi si leggono da lì.
// Uso: node scripts/controlla-testi.mjs

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const DIZIONARIO_PACCHETTO = join(
  ROOT, 'node_modules', '@federicovecce', 'design-system',
  'dist-lib', 'types', 'i18n', 'messaggi.d.ts',
);
const LINGUE = ['it', 'en', 'de'];

function files(dir, re) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full, re);
    return re.test(entry.name) ? [full] : [];
  });
}

const errori = [];

// Chiavi del pacchetto: il blocco `export declare const it: { ... }`.
const dichiarazione = readFileSync(DIZIONARIO_PACCHETTO, 'utf8');
const blocco = /export declare const it: \{([\s\S]*?)\n\};/.exec(dichiarazione);
if (!blocco) {
  console.error(`Non trovo il dizionario it in ${relative(ROOT, DIZIONARIO_PACCHETTO)}.`);
  process.exit(1);
}
const chiaviPacchetto = new Set([...blocco[1].matchAll(/^\s*'([^']+)'\s*:/gm)].map((m) => m[1]));

// Dizionario dell'applicazione, una lingua per file.
const app = {};
for (const lingua of LINGUE) {
  const file = join(ROOT, 'src', 'i18n', `app-${lingua}.json`);
  if (!existsSync(file)) {
    errori.push(`manca src/i18n/app-${lingua}.json`);
    continue;
  }
  app[lingua] = JSON.parse(readFileSync(file, 'utf8'));
}
const chiaviApp = new Set(Object.values(app).flatMap((d) => Object.keys(d)));

// 2. Stesse chiavi e stesse variabili in ogni lingua.
const variabili = (testo) => [...testo.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');
for (const chiave of chiaviApp) {
  for (const lingua of LINGUE) {
    if (!app[lingua] || !(chiave in app[lingua])) {
      errori.push(`src/i18n/app-${lingua}.json: manca la chiave "${chiave}"`);
    }
  }
  const presenti = LINGUE.filter((l) => app[l] && chiave in app[l]);
  const firma = presenti.map((l) => variabili(app[l][chiave]));
  if (new Set(firma).size > 1) {
    errori.push(`chiave "${chiave}": le lingue non hanno le stesse variabili (${presenti.map((l, i) => `${l}: ${firma[i] || 'nessuna'}`).join('; ')})`);
  }
}

// 3. Collisioni.
for (const chiave of chiaviApp) {
  if (chiaviPacchetto.has(chiave)) errori.push(`chiave "${chiave}" esiste già nel pacchetto: scegline un'altra`);
}

// 1 e 4. Uso nel codice.
const chiaviValide = new Set([...chiaviPacchetto, ...chiaviApp]);
let usate = 0;
for (const file of files(join(ROOT, 'src'), /\.(ts|tsx|js|jsx)$/)) {
  const text = readFileSync(file, 'utf8');
  const luogo = (index) => `${relative(ROOT, file)}:${text.slice(0, index).split('\n').length}`;
  for (const m of text.matchAll(/\bt\(\s*['"]([^'"]+)['"]/g)) {
    usate += 1;
    if (!chiaviValide.has(m[1])) errori.push(`${luogo(m.index)}: chiave "${m[1]}" non esiste né nel pacchetto né nell'applicazione`);
  }
  for (const m of text.matchAll(/\bplurale\(\s*['"]([^'"]+)['"]/g)) {
    usate += 1;
    for (const forma of ['one', 'other']) {
      if (!chiaviValide.has(`${m[1]}.${forma}`)) {
        errori.push(`${luogo(m.index)}: plurale "${m[1]}" richiede "${m[1]}.${forma}"`);
      }
    }
  }
  if (file.endsWith('.tsx')) {
    // Testo tra un tag e l'altro: >testo< con almeno una lettera, senza { } che indicano codice.
    for (const m of text.matchAll(/>([^<>{}\n]*[A-Za-zÀ-ÿ][^<>{}\n]*)</g)) {
      errori.push(`${luogo(m.index)}: testo scritto nel codice "${m[1].trim()}": usa una chiave del dizionario`);
    }
    // Attributi con un testo fisso: aria-label="Chiudi" non passa, aria-label={t('azione.chiudi')} sì.
    for (const m of text.matchAll(/\b(aria-label|title|alt|placeholder)=(["'])([^"']*[A-Za-zÀ-ÿ][^"']*)\2/g)) {
      errori.push(`${luogo(m.index)}: testo scritto nel codice nell'attributo ${m[1]}="${m[3]}": usa una chiave del dizionario`);
    }
  }
}

if (errori.length > 0) {
  console.error(errori.join('\n'));
  process.exit(1);
}
console.log(`Testi: ${usate} chiavi usate in src/, tutte presenti; ${chiaviApp.size} chiavi dell'applicazione in ${LINGUE.join(', ')}, con le stesse variabili.`);
