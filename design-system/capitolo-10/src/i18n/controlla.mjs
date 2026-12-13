// Controllo dei dizionari: ogni lingua ha le stesse chiavi dell'italiano e le stesse variabili.
// Si esegue con `npm run check:i18n`. Node legge direttamente il file TypeScript dei testi.
import { it, en, de } from './messaggi.ts';

const lingue = { en, de };
const errori = [];

// Le variabili di un testo, per esempio {n}, in ordine alfabetico.
const variabili = (testo) =>
  [...testo.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

for (const [nome, dizionario] of Object.entries(lingue)) {
  for (const chiave of Object.keys(it)) {
    if (!(chiave in dizionario)) {
      errori.push(`${nome}: manca la chiave "${chiave}"`);
    } else if (variabili(it[chiave]) !== variabili(dizionario[chiave])) {
      errori.push(`${nome}: variabili diverse in "${chiave}" (it: {${variabili(it[chiave])}}, ${nome}: {${variabili(dizionario[chiave])}})`);
    }
  }
  for (const chiave of Object.keys(dizionario)) {
    if (!(chiave in it)) errori.push(`${nome}: chiave in più "${chiave}", non presente in italiano`);
  }
}

if (errori.length > 0) {
  console.error(errori.join('\n'));
  process.exit(1);
}
console.log(`Traduzioni: ${Object.keys(it).length} chiavi, ${Object.keys(lingue).length + 1} lingue, nessun problema.`);
