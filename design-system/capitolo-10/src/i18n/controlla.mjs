// Controllo dei dizionari: ogni lingua ha le stesse chiavi dell'italiano e le stesse variabili.
// Si esegue con `npm run check:i18n`. Node legge direttamente il file TypeScript dei testi.
import * as dizionari from './messaggi.ts';

// Ogni dizionario esportato da messaggi.ts è una lingua: una lingua nuova entra nel controllo da sola.
const { it, ...lingue } = dizionari;
const errori = [];

// Le variabili di un testo, per esempio {n}, in ordine alfabetico.
const variabili = (testo) =>
  [...testo.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort().join(',');

// Le forme del plurale che l'italiano non scrive ma un'altra lingua può avere: `ordini.few` è ammessa
// se esiste `ordini.other`, e si confronta con quella.
const chiaveDiConfronto = (chiave) => {
  if (chiave in it) return chiave;
  const forma = /^(.+)\.(zero|two|few|many)$/.exec(chiave);
  return forma && `${forma[1]}.other` in it ? `${forma[1]}.other` : null;
};

for (const [nome, dizionario] of Object.entries(lingue)) {
  for (const chiave of Object.keys(it)) {
    if (!(chiave in dizionario)) errori.push(`${nome}: manca la chiave "${chiave}"`);
  }
  for (const chiave of Object.keys(dizionario)) {
    const confronto = chiaveDiConfronto(chiave);
    if (confronto === null) {
      errori.push(`${nome}: chiave in più "${chiave}", non presente in italiano`);
    } else if (variabili(it[confronto]) !== variabili(dizionario[chiave])) {
      errori.push(`${nome}: variabili diverse in "${chiave}" (it: {${variabili(it[confronto])}}, ${nome}: {${variabili(dizionario[chiave])}})`);
    }
  }
}

if (errori.length > 0) {
  console.error(errori.join('\n'));
  process.exit(1);
}
console.log(`Traduzioni: ${Object.keys(it).length} chiavi, ${Object.keys(lingue).length + 1} lingue, nessun problema.`);
