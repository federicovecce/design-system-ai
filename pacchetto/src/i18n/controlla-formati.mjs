// Controllo dei formati: nessun numero, data o ora si formatta né si legge fuori da formati.ts.
// Si esegue con `npm run check:formati`. Cerca nei file del design system e dell'applicazione.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const radici = ['src', 'example-app', '.storybook'];
// I soli file che possono chiamare Intl: il modulo dei formati, il plurale del traduttore e le
// conversioni di fuso (capitolo 13: src/date/fusi.ts, che legge l'orologio di un luogo).
const consentiti = new Set(['src/i18n/formati.ts', 'src/i18n/traduttore.ts', 'src/date/fusi.ts']);
// Un codice di lingua fisso è ammesso solo come valore predefinito del contesto e della barra di
// Storybook, o come scelta di una storia (la riga con `globals:`): non come formato di un dato.
// `fusi.ts` legge le parti dell'orologio con `en-US`: sono numeri letti dal codice, non mostrati.
const predefiniti = new Set(['src/i18n/formati.ts', 'src/i18n/index.tsx', '.storybook/preview.tsx', 'src/date/fusi.ts']);
const estensioni = /\.(ts|tsx)$/;

const regole = [
  { nome: 'Intl fuori dal modulo dei formati', cerca: /\bIntl\./, eccetto: consentiti },
  { nome: 'codice di lingua fisso (per esempio "it-IT")', cerca: /['"`](it|en|de)-[A-Z]{2}['"`]/, eccetto: predefiniti, riga: /globals:/ },
  { nome: 'localeCompare fuori dal modulo dei formati', cerca: /\.localeCompare\(/, eccetto: new Set(['src/i18n/formati.ts']) },
  // toLocaleString e simili, senza argomenti, usano la lingua del browser: è Intl sotto un altro nome.
  { nome: 'toLocaleString, toLocaleDateString o toLocaleTimeString fuori dal modulo dei formati', cerca: /\.toLocale(Date|Time)?String\(/, eccetto: consentiti },
];

function file(dir) {
  return readdirSync(dir).flatMap((nome) => {
    const percorso = join(dir, nome);
    if (nome === 'node_modules' || nome === 'storybook-static') return [];
    return statSync(percorso).isDirectory() ? file(percorso) : estensioni.test(nome) ? [percorso] : [];
  });
}

const errori = [];
for (const radice of radici) {
  for (const percorso of file(radice)) {
    const rel = relative('.', percorso).split('\\').join('/');
    const righe = readFileSync(percorso, 'utf8').split('\n');
    for (const regola of regole) {
      if (regola.eccetto.has(rel)) continue;
      righe.forEach((riga, i) => {
        if (regola.riga?.test(riga)) return;
        if (regola.cerca.test(riga)) errori.push(`${rel}:${i + 1}: ${regola.nome}`);
      });
    }
  }
}

if (errori.length > 0) {
  console.error(errori.join('\n'));
  console.error('\nI numeri, le date e le ore passano da src/i18n/formati.ts (creaFormatori, useFormati).');
  process.exit(1);
}
console.log('Formati: nessun uso di Intl o di codici di lingua fuori dal modulo dei formati.');
