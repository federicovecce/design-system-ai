// Controlli meccanici di una traduzione (voce 4.3 di traduzioni.md): confronta ogni capitolo di
// translations/<lingua>/book/ con l'originale italiano di book/ con lo stesso prefisso (01-…, appendice-a-…).
//
// Uso, dalla radice del repository:
//   node translations/controlla-traduzione.mjs <lingua> [file.md ...]
// Senza file controlla tutti i capitoli tradotti. Esce con 1 se c'è almeno un errore; gli avvisi non bloccano.
//
// Errori: struttura diversa (titoli, tabelle, figure, blocchi di codice, didascalie e loro numeri),
// URL diversi (esclusi gli indirizzi localhost, che la base inglese cambia: parametri e nomi delle storie),
// nomi italiani nei blocchi di codice, percorsi citati che non esistono nella base inglese,
// immagini o capitoli collegati che mancano, paragrafi con italiano rimasto, scheda HTML assente,
// lunghezza complessiva fuori soglia.
// Avvisi: numeri dell'originale che mancano, termini da non usare del glossario, sezioni con
// lunghezza fuori soglia, testo italiano dentro le figure SVG.

import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname, basename } from 'node:path';
import { fileURLToPath } from 'node:url';

const radice = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const codice = join(radice, 'translations', 'code');
const [lingua, ...scelti] = process.argv.slice(2);
if (!lingua) { console.error('Uso: node translations/controlla-traduzione.mjs <lingua> [file.md ...]'); process.exit(2); }
const cartella = join(radice, 'translations', lingua, 'book');
const originali = join(radice, 'book');

const ETICHETTE = {
  en: { cap: 'Chapter', app: 'Appendix', fig: 'Figure', tab: 'Table' },
  de: { cap: 'Kapitel', app: 'Anhang', fig: 'Abbildung', tab: 'Tabelle' },
  es: { cap: 'Capítulo', app: 'Apéndice', fig: 'Figura', tab: 'Tabla' },
  fr: { cap: 'Chapitre', app: 'Annexe', fig: 'Figure', tab: 'Tableau' },
}[lingua];
if (!ETICHETTE) { console.error(`Lingua sconosciuta: ${lingua}`); process.exit(2); }

// Parole italiane che nella lingua d'arrivo non esistono (quelle in comune con spagnolo o francese sono escluse per quelle lingue).
const SPIA = ['il', 'lo', 'gli', 'della', 'delle', 'degli', 'dello', 'che', 'perché', 'questo', 'questa', 'anche', 'quando', 'ogni', 'nella', 'nel', 'nei', 'sono', 'cioè', 'già', 'più', 'però', 'oppure', 'quindi', 'dove', 'come', 'non', 'una', 'del', 'alla', 'dalla', 'sulla']
  .filter((p) => !({ es: ['una', 'del', 'como', 'dove', 'non'], fr: ['non', 'une'], de: [], en: [] }[lingua].includes(p)));

// ---------------------------------------------------------------- lettura di un capitolo

function analizza(testo) {
  const righe = testo.replace(/\r\n/g, '\n').split('\n');
  const r = { h: [], tabelle: 0, figure: [], codice: [], didascalieFig: [], didascalieTab: [], prosa: [], link: [], scheda: /^\s*<!--/.test(testo) };
  let i = 0;
  let sezione = { titolo: '(inizio)', parole: 0 };
  r.sezioni = [sezione];
  while (i < righe.length) {
    const l = righe[i];
    const f = l.match(/^(\s*)(`{3,}|~{3,})\s*([\w+-]*)\s*$/);
    if (f) {
      const corpo = [];
      i++;
      while (i < righe.length && !new RegExp(`^\\s*${f[2][0]}{${f[2].length},}\\s*$`).test(righe[i])) corpo.push(righe[i++]);
      i++;
      r.codice.push({ lingua: f[3], testo: corpo.join('\n') });
      continue;
    }
    if (/^\s*<!--/.test(l)) { while (i < righe.length && !righe[i].includes('-->')) i++; i++; continue; }
    const t = l.match(/^(#{1,6})\s+(.*)$/);
    if (t) {
      r.h.push(t[1].length);
      if (t[1].length === 2) { sezione = { titolo: t[2], parole: 0 }; r.sezioni.push(sezione); }
    }
    if (/^\s*\|/.test(l) && /^\s*\|?\s*:?-{2,}/.test(righe[i + 1] ?? '')) r.tabelle++;
    for (const m of l.matchAll(/!\[([^\]]*)\]\(([^)\s]+)\)/g)) r.figure.push({ alt: m[1], src: m[2] });
    for (const m of l.matchAll(/(?<!!)\[[^\]]*\]\(([^)\s#]+)(?:#[^)]*)?\)/g)) if (!/^https?:/.test(m[1])) r.link.push(m[1]);
    const prosa = l.replace(/`[^`]*`/g, ' ').replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\]\([^)]*\)/g, ']');
    r.prosa.push({ riga: i + 1, testo: l, pulito: prosa });
    sezione.parole += prosa.split(/\s+/).filter((p) => /\p{L}/u.test(p)).length;
    i++;
  }
  const tutto = r.prosa.map((p) => p.testo).join('\n');
  const num = (re) => [...tutto.matchAll(re)].map((m) => m[1]);
  r.didascalieFig = num(/^\s*\*(?:Figura|Figure|Abbildung)\s+([\dA-Z]+\.\d+)\s*:/gm);
  r.didascalieTab = num(/^\s*\*(?:Tabella|Table|Tabelle|Tabla|Tableau)\s+([\dA-Z]+\.\d+)\s*:/gm);
  r.url = [...testo.matchAll(/https?:\/\/[^\s)>\]`"'*]+/g)]
    .map((m) => m[0].replace(/[.,;:]+$/, ''))
    .filter((u) => !/^https?:\/\/localhost[:/]/.test(u))
    .sort();
  r.numeri = [...r.prosa.map((p) => p.pulito).join(' ').matchAll(/\d+/g)].map((m) => m[0]);
  r.inline = [...testo.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]);
  r.parole = r.sezioni.reduce((s, x) => s + x.parole, 0);
  return r;
}

// ---------------------------------------------------------------- dati di confronto

const nomiItaliani = (() => {
  const mappa = JSON.parse(readFileSync(join(radice, 'translations', 'tools', 'name-map.json'), 'utf8'));
  const chiavi = Object.keys(mappa.identifiers ?? mappa).filter((k) => k.length >= 6 && /^[A-Za-z_]\w*$/.test(k));
  return chiavi;
})();

// Testo di tutta la base inglese (senza dizionari italiani e tedeschi): un nome italiano che compare lì è voluto.
const testoBase = (() => {
  const parti = [];
  const visita = (d) => {
    for (const e of readdirSync(d, { withFileTypes: true })) {
      if (['node_modules', 'dist', 'dist-lib', 'dist-app', 'storybook-static', '.git'].includes(e.name)) continue;
      const p = join(d, e.name);
      if (e.isDirectory()) visita(p);
      else if (/\.(ts|tsx|mjs|js|css|json|md|html)$/.test(e.name) && !/^app-(it|de)\.json$/.test(e.name)) parti.push(readFileSync(p, 'utf8'));
    }
  };
  visita(codice);
  return parti.join('\n');
})();

const vietati = (() => {
  const g = join(radice, 'translations', 'glossary.md');
  if (!existsSync(g)) return [];
  const out = [];
  const sigla = lingua.toUpperCase();
  for (const riga of readFileSync(g, 'utf8').split('\n')) {
    for (const m of riga.matchAll(/\b([A-Z]{2}(?:\/[A-Z]{2})*): non ([^;|]*)/g)) {
      const lingue = m[1].split('/');
      const k = lingue.indexOf(sigla);
      if (k < 0) continue;
      for (const q of m[2].matchAll(/"([^"]+)"/g)) {
        const varianti = q[1].split('/');
        const v = varianti.length === lingue.length ? varianti[k] : q[1];
        if (v.trim()) out.push(v.trim());
      }
    }
  }
  return [...new Set(out)];
})();

// ---------------------------------------------------------------- confronto

const coppie = (() => {
  const tradotti = existsSync(cartella) ? readdirSync(cartella).filter((f) => f.endsWith('.md') && f !== 'CLAUDE.md' && f !== 'README.md') : [];
  const chiave = (f) => (f.match(/^(\d\d)-/)?.[1]) ?? (f.match(/^[^\d][^-]*-([a-f])-/i)?.[1].toLowerCase());
  const it = readdirSync(originali).filter((f) => f.endsWith('.md') && f !== 'CLAUDE.md');
  return tradotti
    .filter((f) => !scelti.length || scelti.some((s) => basename(s) === f))
    .map((f) => ({ tr: f, it: it.find((x) => chiave(x) === chiave(f)) }));
})();

let errori = 0;
let avvisi = 0;
const contaParole = (s) => s.split(/\s+/).filter((p) => /\p{L}/u.test(p)).length;

for (const { tr, it } of coppie) {
  const E = [];
  const A = [];
  if (!it) { console.log(`\n${tr}: nessun originale con lo stesso prefisso`); errori++; continue; }
  const testoTr = readFileSync(join(cartella, tr), 'utf8');
  const o = analizza(readFileSync(join(originali, it), 'utf8'));
  const t = analizza(testoTr);

  // Struttura.
  if (!t.scheda) E.push('manca la scheda in commento HTML in testa al capitolo');
  for (const liv of [1, 2, 3, 4]) {
    const a = o.h.filter((x) => x === liv).length, b = t.h.filter((x) => x === liv).length;
    if (a !== b) E.push(`titoli di livello ${liv}: ${b} invece di ${a}`);
  }
  if (o.tabelle !== t.tabelle) E.push(`tabelle: ${t.tabelle} invece di ${o.tabelle}`);
  if (o.figure.length !== t.figure.length) E.push(`figure: ${t.figure.length} invece di ${o.figure.length}`);
  if (o.codice.length !== t.codice.length) E.push(`blocchi di codice: ${t.codice.length} invece di ${o.codice.length}`);
  else o.codice.forEach((c, k) => { if (c.lingua !== t.codice[k].lingua) E.push(`blocco di codice ${k + 1}: linguaggio "${t.codice[k].lingua}" invece di "${c.lingua}"`); });
  if (o.didascalieFig.join() !== t.didascalieFig.join()) E.push(`didascalie delle figure: ${t.didascalieFig.join(', ') || 'nessuna'} invece di ${o.didascalieFig.join(', ') || 'nessuna'}`);
  if (o.didascalieTab.join() !== t.didascalieTab.join()) E.push(`didascalie delle tabelle: ${t.didascalieTab.join(', ') || 'nessuna'} invece di ${o.didascalieTab.join(', ') || 'nessuna'}`);
  const titolo1 = testoTr.match(/^# (.*)$/m)?.[1] ?? '';
  if (!new RegExp(`^(${ETICHETTE.cap} \\d+|${ETICHETTE.app} [A-F])\\s*:`).test(titolo1)) E.push(`titolo del capitolo non nella forma "${ETICHETTE.cap} N: …" o "${ETICHETTE.app} X: …": ${titolo1}`);

  // URL e numeri.
  const mancaUrl = o.url.filter((u) => !t.url.includes(u));
  const nuoviUrl = t.url.filter((u) => !o.url.includes(u));
  if (mancaUrl.length) E.push(`URL mancanti: ${[...new Set(mancaUrl)].join(' ')}`);
  if (nuoviUrl.length) A.push(`URL nuovi: ${[...new Set(nuoviUrl)].join(' ')}`);
  const conta = (xs) => xs.reduce((m, x) => m.set(x, (m.get(x) ?? 0) + 1), new Map());
  const nt = conta(t.numeri);
  const mancanti = [...conta(o.numeri)].filter(([n, k]) => (nt.get(n) ?? 0) < k).map(([n]) => n);
  if (mancanti.length) A.push(`numeri dell'originale che mancano o compaiono meno volte: ${mancanti.slice(0, 25).join(', ')}${mancanti.length > 25 ? ' …' : ''}`);

  // Codice: nomi italiani e percorsi.
  t.codice.forEach((c, k) => {
    const trovati = nomiItaliani.filter((n) => new RegExp(`\\b${n}\\b`).test(c.testo) && !new RegExp(`\\b${n}\\b`).test(testoBase));
    if (trovati.length) E.push(`blocco di codice ${k + 1}: nomi italiani ${trovati.slice(0, 8).join(', ')}`);
  });
  const inlineIt = [...new Set(t.inline.flatMap((s) => nomiItaliani.filter((n) => new RegExp(`\\b${n}\\b`).test(s) && !new RegExp(`\\b${n}\\b`).test(testoBase))))];
  if (inlineIt.length) E.push(`codice nel testo con nomi italiani: ${inlineIt.slice(0, 12).join(', ')}`);
  const percorsi = [...new Set(t.inline.filter((s) => /^(design-system|package|app|ai)\/[\w./-]+$/.test(s) && !s.includes('NN') && !s.includes('*')))];
  const inesistenti = percorsi.filter((p) => !existsSync(join(codice, p.replace(/\/$/, ''))));
  if (inesistenti.length) E.push(`percorsi citati che non esistono in translations/code: ${inesistenti.join(', ')}`);

  // Immagini e collegamenti.
  for (const f of t.figure) {
    const p = resolve(cartella, f.src);
    if (!existsSync(p)) E.push(`immagine mancante: ${f.src}`);
    else if (p.endsWith('.svg')) {
      const svg = readFileSync(p, 'utf8');
      const testi = [...svg.matchAll(/<(title|desc|text|tspan)\b[^>]*>([^<]+)</g)].map((m) => m[2]).join(' ');
      const spie = [...new Set(testi.toLowerCase().split(/[^\p{L}]+/u).filter((w) => SPIA.includes(w)))];
      if (spie.length >= 2) A.push(`${f.src}: possibile italiano nella figura (${spie.join(', ')})`);
    }
    if (!f.alt.trim()) E.push(`immagine senza testo alternativo: ${f.src}`);
  }
  for (const l of t.link) if (!existsSync(resolve(cartella, l))) E.push(`collegamento a un file che non esiste: ${l}`);

  // Italiano rimasto: paragrafo per paragrafo, fuori dal codice, dalle URL e dai titoli in corsivo.
  for (const p of t.prosa) {
    const s = p.pulito.replace(/\*[^*]+\*/g, ' ').replace(/https?:\/\/\S+/g, ' ').toLowerCase();
    const spie = [...new Set(s.split(/[^\p{L}']+/u).filter((w) => SPIA.includes(w)))];
    if (spie.length >= 2) E.push(`riga ${p.riga}: possibile italiano (${spie.join(', ')}): ${p.testo.trim().slice(0, 90)}`);
  }

  // Termini del glossario da non usare.
  for (const v of vietati) {
    const re = new RegExp(`(^|[^\\p{L}])${v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?=$|[^\\p{L}])`, 'iu');
    const riga = t.prosa.find((p) => re.test(p.pulito));
    if (riga) A.push(`termine da non usare "${v}" (riga ${riga.riga})`);
  }

  // Lunghezza.
  const rapporto = t.parole / Math.max(1, o.parole);
  const [min, max] = { en: [0.75, 1.25], de: [0.8, 1.35], es: [0.85, 1.4], fr: [0.85, 1.4] }[lingua];
  if (rapporto < min || rapporto > max) E.push(`lunghezza: ${t.parole} parole contro ${o.parole} (rapporto ${rapporto.toFixed(2)}, soglia ${min}-${max})`);
  o.sezioni.forEach((s, k) => {
    const x = t.sezioni[k];
    if (!x || s.parole < 60) return;
    const r = x.parole / s.parole;
    if (r < min - 0.1 || r > max + 0.1) A.push(`sezione "${x.titolo}": rapporto di lunghezza ${r.toFixed(2)} (${x.parole} contro ${s.parole})`);
  });

  console.log(`\n${tr} (da ${it}): ${E.length} errori, ${A.length} avvisi; ${t.parole} parole contro ${o.parole}`);
  E.forEach((e) => console.log(`  ERRORE  ${e}`));
  A.forEach((a) => console.log(`  avviso  ${a}`));
  errori += E.length;
  avvisi += A.length;
}

console.log(`\n${coppie.length} file controllati: ${errori} errori, ${avvisi} avvisi.`);
process.exit(errori ? 1 : 0);
