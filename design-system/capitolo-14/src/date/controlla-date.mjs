// Controllo delle date nel codice: nessuna data fissa passata a `new Date(stringa)`, nessun
// `toISOString()` per ricavare il giorno, nessuno scostamento né durata del giorno scritti a mano. Si esegue con `npm run check:date`.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const radici = ['src', 'example-app'];
const consentiti = new Set(['src/date/iso.ts', 'src/date/controlla-date.mjs', 'src/date/iso.test.mjs']);
const regole = [
  { nome: 'new Date con una data ISO scritta a mano: usa dateDaDataIso', cerca: /new Date\(\s*['"`]\d{4}-\d{2}-\d{2}['"`]\s*\)/ },
  { nome: 'toISOString() per ricavare un giorno: usa dataIsoDaDate', cerca: /toISOString\(\)\.(slice|substring)\(0,\s*10\)|toISOString\(\)\.split\(['"]T['"]\)/ },
  // Capitolo 13: lo scostamento dal fuso si ricava dall'istante (fusi.ts), non da getTimezoneOffset.
  { nome: 'getTimezoneOffset: lo scostamento viene da scostamentoDi (fusi.ts)', cerca: /getTimezoneOffset\(/, eccetto: new Set(['src/date/fusi.ts']) },
  // Uno scostamento scritto a mano (+01:00) non cambia con l'ora legale.
  { nome: 'scostamento scritto a mano: usa scostamentoDi o un fuso IANA', cerca: /['"`][+-](0\d|1[0-4]):[0-5]\d['"`]/, eccetto: new Set(['src/date/fusi.test.mjs']) },
  // Un giorno sommato in millisecondi: nei giorni del cambio d'ora il giorno dura 23 o 25 ore.
  // Un'ora in millisecondi resta ammessa: "tra due ore" è una durata, e un'ora dura sempre un'ora.
  // fusi.ts usa il giorno di UTC solo per cercare gli scostamenti; i test misurano le durate.
  {
    nome: 'un giorno in millisecondi: usa stessaOraDomani, aggiungiGiorni o intervalloGiornoNelFuso',
    cerca: /\b86_?400_?000\b|24\s*\*\s*60\s*\*\s*60\s*\*\s*1000|24\s*\*\s*3_?600_?000/,
    eccetto: new Set(['src/date/fusi.ts', 'src/date/fusi.test.mjs']),
  },
  { nome: 'Date.parse con una data ISO scritta a mano: usa parseDataIso o parseIstanteIso', cerca: /Date\.parse\(\s*['"`]\d{4}-\d{2}-\d{2}/ },
  { nome: 'valueAsDate è la mezzanotte UTC: leggi value con parseDataIso', cerca: /\.valueAsDate\b/ },
];
// Il controllo cerca solo forme riconoscibili nel testo. Non vede `new Date(variabile)` né un Date
// passato a JSON.stringify: quelli li fermano i tipi (DataIso non è un Date) e la revisione.

function file(dir) {
  return readdirSync(dir).flatMap((nome) => {
    const percorso = join(dir, nome);
    if (nome === 'node_modules') return [];
    return statSync(percorso).isDirectory() ? file(percorso) : /\.(ts|tsx|mjs)$/.test(nome) ? [percorso] : [];
  });
}

const errori = [];
for (const radice of radici) {
  for (const percorso of file(radice)) {
    const rel = relative('.', percorso).split('\\').join('/');
    if (consentiti.has(rel)) continue;
    readFileSync(percorso, 'utf8').split('\n').forEach((riga, i) => {
      for (const regola of regole) {
        if (regola.eccetto?.has(rel)) continue;
        if (regola.cerca.test(riga)) errori.push(`${rel}:${i + 1}: ${regola.nome}`);
      }
    });
  }
}

if (errori.length) {
  console.error(errori.join('\n'));
  process.exit(1);
}
console.log('Date: nessun uso diretto che sposta il giorno e nessuno scostamento scritto a mano.');
