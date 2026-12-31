// Controllo dei formati dell'applicazione (passo C5): numeri, importi e date si formattano e si
// leggono solo con le funzioni del pacchetto (useFormati, leggiNumero, leggiData), e i testi ISO
// del server si riconoscono al confine (passo C7, src/dati/confine.ts) con parseDataIso e
// parseIstanteIso, non con new Date(testo).
// È la versione per l'applicazione di src/i18n/controlla-formati.mjs del pacchetto, con le regole
// di applicazione/CLAUDE.md. Cerca riga per riga: un alias o una concatenazione lo aggirano.
// Uso: node scripts/controlla-formati.mjs

import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = join(dirname(fileURLToPath(import.meta.url)), '..');

// La regione predefinita delle preferenze è l'unico codice di lingua scritto a mano.
const predefiniti = new Set(['src/preferenze/PreferenzeProvider.tsx']);

const regole = [
  { nome: 'Intl: usa useFormati() del pacchetto', cerca: /\bIntl\./ },
  { nome: 'toLocaleString e simili: usa useFormati() del pacchetto', cerca: /\.toLocale(Date|Time)?String\(/ },
  { nome: 'codice di lingua fisso (per esempio "it-IT"): la regione viene dalle preferenze', cerca: /['"`](it|en|de)-[A-Z]{2}['"`]/, eccetto: predefiniti },
  { nome: 'parseFloat su un testo: usa leggiNumero', cerca: /\bparseFloat\(/ },
  { nome: 'Date.parse: usa parseDataIso o parseIstanteIso al confine, leggiData per un testo digitato', cerca: /\bDate\.parse\(/ },
  { nome: 'new Date con un argomento: usa parseDataIso o parseIstanteIso al confine, leggiData per un testo digitato', cerca: /\bnew Date\(\s*[^)\s]/ },
];

function file(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
    const percorso = join(dir, e.name);
    if (e.isDirectory()) return file(percorso);
    return /\.(ts|tsx)$/.test(e.name) ? [percorso] : [];
  });
}

const errori = [];
for (const percorso of file(join(radice, 'src'))) {
  const nome = relative(radice, percorso).split('\\').join('/');
  readFileSync(percorso, 'utf8').split('\n').forEach((riga, i) => {
    if (/^\s*\/\//.test(riga)) return;
    for (const r of regole) {
      if (r.eccetto?.has(nome)) continue;
      if (r.cerca.test(riga)) errori.push(`${nome}:${i + 1}: ${r.nome}`);
    }
  });
}

if (errori.length) {
  console.error(errori.join('\n'));
  console.error('\nNumeri e date passano dalle funzioni del pacchetto (applicazione/CLAUDE.md, "Formati e date").');
  process.exit(1);
}
console.log('Formati: nessun Intl, toLocaleString, parseFloat o new Date(testo) fuori dai punti ammessi.');
