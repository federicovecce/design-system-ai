// Controllo del contrasto: per ogni combinazione di tema e marchio calcola il rapporto
// WCAG 2 delle coppie di ruoli che i componenti usano davvero, e lo confronta con la soglia.
// Nessuna dipendenza esterna: la formula è quella di WCAG 2.2, luminanza relativa sRGB.
//
// Esce con 1 se una coppia sta sotto la soglia e non è un limite noto.
// Un limite noto si stampa sempre, con il suo motivo: non si nasconde.
// Aggiungere una coppia, cambiare una soglia o un limite noto si chiede prima (CLAUDE.md).
// È la versione del repository dello script dell'appendice B: in più elenca le forme dei pulsanti,
// come limiti noti, e la superficie attenuata.
// Uso: node tokens/contrast.mjs (dentro npm run check:tokens)

import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { collectTokens, collectOverrides, indexByPath, resolveValue } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const root = JSON.parse(readFileSync(join(here, 'tokens.json'), 'utf8'));

// Le coppie: primo piano, sfondo, soglia, e dove compaiono.
// Testo 4,5 a 1; bordi dei campi, focus e forme dei pulsanti 3 a 1 (WCAG 1.4.3 e 1.4.11).
const COPPIE = [
  ['text.default', 'surface.default', 4.5, 'testo principale'],
  ['text.default', 'surface.subtle', 4.5, 'testo sulla superficie attenuata'],
  ['text.secondary', 'surface.default', 4.5, 'etichette e testi secondari'],
  ['text.secondary', 'surface.subtle', 4.5, 'intestazioni della tabella'],
  ['text.muted', 'surface.default', 4.5, 'aiuti e segnaposto'],
  ['text.danger', 'surface.default', 4.5, 'messaggio di errore del campo'],
  ['text.onAction', 'action.primary', 4.5, 'testo del pulsante primario'],
  ['text.onAction', 'action.primaryHover', 4.5, 'pulsante primario, al passaggio del mouse'],
  ['text.onAction', 'action.danger', 4.5, 'testo del pulsante di pericolo'],
  ['text.onAction', 'action.dangerHover', 4.5, 'pulsante di pericolo, al passaggio del mouse'],
  ['border.input', 'surface.default', 3, 'bordo del campo'],
  ['border.input', 'surface.subtle', 3, 'bordo del campo in sola lettura'],
  ['border.danger', 'surface.default', 3, 'bordo del campo con errore'],
  ['focus', 'surface.default', 3, 'contorno del focus'],
  ['focus', 'surface.subtle', 3, 'contorno del focus sulla superficie attenuata'],
  ['action.primary', 'surface.default', 3, 'forma del pulsante primario'],
  ['action.primaryHover', 'surface.default', 3, 'forma del pulsante primario, al passaggio del mouse'],
  ['action.danger', 'surface.default', 3, 'forma del pulsante di pericolo'],
  ['action.dangerHover', 'surface.default', 3, 'forma del pulsante di pericolo, al passaggio del mouse'],
];

// Limiti noti (CLAUDE.md, regola 15): la forma dei pulsanti primario e di pericolo sul fondo
// scuro sta vicina o sotto i 3 a 1 e si regge sul testo. Valgono solo nel tema scuro.
const LIMITI_NOTI = [
  { tema: 'dark', primo: /^action\./, sfondo: 'surface.default', motivo: 'la forma del pulsante si regge sul testo (regola 15)' },
];

function luminanza(componenti) {
  const lin = componenti.map((c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * lin[0] + 0.7152 * lin[1] + 0.0722 * lin[2];
}

function rapporto(a, b) {
  const [chiaro, scuro] = [luminanza(a), luminanza(b)].sort((x, y) => y - x);
  return (chiaro + 0.05) / (scuro + 0.05);
}

const base = collectTokens(root);
const temi = [{ name: 'light', tokens: [] }, ...collectOverrides(root, 'themes')];
const marchi = [{ name: 'predefinito', tokens: [] }, ...collectOverrides(root, 'brands')];

// Il valore di un ruolo in una combinazione: prima il tema, poi il marchio, poi semantic.
// È lo stesso ordine della build: se tema e marchio sostituiscono lo stesso ruolo, vince il tema.
function colore(ruolo, tema, marchio) {
  const percorso = `semantic.color.${ruolo}`;
  const sostituto = tema.tokens.find((t) => t.path === percorso) ?? marchio.tokens.find((t) => t.path === percorso);
  const indice = indexByPath(sostituto ? [...base.filter((t) => t.path !== percorso), sostituto] : base);
  const valore = resolveValue(indice, percorso);
  return valore.components;
}

const formato = (n) => n.toFixed(2).replace('.', ',');
const errori = [];
const limiti = [];
let controllate = 0;

for (const tema of temi) {
  for (const marchio of marchi) {
    for (const [primo, sfondo, soglia, dove] of COPPIE) {
      const r = rapporto(colore(primo, tema, marchio), colore(sfondo, tema, marchio));
      controllate++;
      if (r >= soglia) continue;
      const riga = `${tema.name} + ${marchio.name}: ${primo} su ${sfondo} dà ${formato(r)} a 1, soglia ${formato(soglia)} (${dove})`;
      const limite = LIMITI_NOTI.find((l) => l.tema === tema.name && l.primo.test(primo) && l.sfondo === sfondo);
      if (limite) limiti.push(`${riga}: limite noto, ${limite.motivo}`);
      else errori.push(riga);
    }
  }
}

if (limiti.length) {
  console.log(`${limiti.length} limiti noti, sotto la soglia ma dichiarati:`);
  for (const l of limiti) console.log('  ' + l);
}
if (errori.length) {
  console.error(`${errori.length} coppie sotto la soglia:`);
  for (const e of errori) console.error('  ' + e);
  console.error('\nUn ruolo che non passa si corregge nel tema o nel marchio, non nel componente (regola 15).');
  process.exit(1);
}
console.log(`Contrasto: ${controllate} coppie in ${temi.length * marchi.length} combinazioni di tema e marchio, nessuna sotto la soglia fuori dai limiti noti.`);
