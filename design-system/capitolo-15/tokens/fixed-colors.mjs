// Controlla che nessun colore sia scritto a mano nei componenti e nelle pagine (CLAUDE.md, regola 1).
// Cerca i colori esadecimali (#1f6f78), le funzioni di colore (rgb(), hsl(), oklch()...)
// e i nomi di colore usati come valore (white, black, red...). transparent e currentColor
// sono ammessi: non sono colori del marchio.
//
// Guarda solo i colori. Le dimensioni fisse (1px, 2px dei bordi) restano fuori: quali ammettere
// è una decisione di progetto ancora aperta (capitolo 17). Nessun elenco di eccezioni: oggi
// non ne serve nessuna. Aggiungerne una si chiede prima, come per ogni controllo.
// Uso: node tokens/fixed-colors.mjs (dentro npm run check:tokens)

import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join, relative } from 'node:path';

const here = dirname(fileURLToPath(import.meta.url));
const ROOT = join(here, '..');
const CARTELLE = ['components', 'src', 'example-app'];

function files(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return files(full);
    return /\.(css|html|js|ts|tsx)$/.test(entry.name) ? [full] : [];
  });
}

const NOMI = 'white|black|red|green|blue|gray|grey|silver|navy|teal|purple|orange|yellow|pink|maroon|olive|lime|aqua|fuchsia';
const REGOLE = [
  { cerca: /(?<![\w&-])#(?:[0-9a-fA-F]{8}|[0-9a-fA-F]{6}|[0-9a-fA-F]{3,4})(?![\w-])/, nome: 'colore esadecimale' },
  { cerca: /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(/, nome: 'funzione di colore' },
  // Un nome di colore come valore di una proprietà, solo nel CSS (color: white). Negli stili in linea
  // dei .tsx un nome non si cerca: è un limite noto del controllo.
  { cerca: new RegExp(`(?:^|[\\s{;])[a-z-]+\\s*:\\s*[^;]*?(?<![\\w-])(?:${NOMI})(?![\\w-])`, 'i'), nome: 'nome di colore', soloCss: true },
];

// Toglie i commenti, mantenendo i numeri di riga.
const senzaCommenti = (testo) => testo.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, ' '));

const errori = [];
for (const cartella of CARTELLE) {
  for (const file of files(join(ROOT, cartella))) {
    const css = file.endsWith('.css');
    const righe = senzaCommenti(readFileSync(file, 'utf8')).split('\n');
    righe.forEach((riga, i) => {
      for (const regola of REGOLE) {
        if (regola.soloCss && !css) continue;
        const trovato = regola.cerca.exec(riga);
        if (trovato) errori.push(`${relative(ROOT, file)}:${i + 1}: ${regola.nome} "${trovato[0].trim()}" — usa una variabile semantica, es. var(--color-action-primary)`);
      }
    });
  }
}

if (errori.length) {
  console.error(errori.length === 1 ? '1 colore scritto a mano:' : `${errori.length} colori scritti a mano:`);
  for (const e of errori) console.error('  ' + e);
  process.exit(1);
}
console.log('Colori: nessun colore scritto a mano nei componenti e nelle pagine.');
