// Genera tokens.css e tokens.ts da tokens.json.
// Uso: node tokens/build.mjs           (scrive i file)
//      node tokens/build.mjs --check   (esce con errore se i file generati non sono aggiornati)

import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';
import { cssName, collectTokens, refTarget, resolveValue, indexByPath, hexFromComponents } from './lib.mjs';

const here = dirname(fileURLToPath(import.meta.url));
const SOURCE = join(here, 'tokens.json');
const OUT_CSS = join(here, 'tokens.css');
const OUT_TS = join(here, 'tokens.ts');

const tokensJson = JSON.parse(readFileSync(SOURCE, 'utf8'));
const tokens = collectTokens(tokensJson);
const byPath = indexByPath(tokens);

// Valore di un token senza riferimenti, nella forma che il CSS accetta.
function formatValue(type, value) {
  switch (type) {
    case 'color':
      return hexFromComponents(value.components);
    case 'dimension':
      return `${value.value}${value.unit}`;
    case 'fontFamily': {
      const names = Array.isArray(value) ? value : [value];
      return names.map((n) => (/\s/.test(n) ? `"${n}"` : n)).join(', ');
    }
    default:
      return String(value); // fontWeight, number
  }
}

// Valore CSS di un token. Un riferimento diventa var(--nome), così il CSS resta leggibile
// e cambiare un primitivo cambia tutti i semantici che lo usano.
function cssValue(token) {
  const target = refTarget(token.value);
  if (target !== null) return `var(${cssName(target)})`;
  return formatValue(token.type, token.value);
}

// Il gruppo di primo livello (color, space, typography...) diventa un commento nel CSS.
function topGroup(path) {
  return path.split('.')[0];
}

export function buildCss() {
  const lines = [
    '/*',
    ' * Generato da tokens/build.mjs a partire da tokens.json. Non modificare a mano.',
    ' * Per cambiare un valore, cambia tokens.json e rigenera: npm run build:tokens',
    ' */',
    ':root {',
  ];
  let current = null;
  for (const token of tokens) {
    const group = topGroup(token.path);
    if (group !== current) {
      if (current !== null) lines.push('');
      lines.push(`  /* ${group} */`);
      current = group;
    }
    lines.push(`  ${cssName(token.path)}: ${cssValue(token)};`);
  }
  lines.push('}', '');
  return lines.join('\n');
}

export function buildTs() {
  const resolved = {};
  const cssVars = {};
  for (const token of tokens) {
    // Il tipo è quello del token di partenza: un riferimento eredita il valore finale.
    const raw = resolveValue(byPath, token.path);
    resolved[token.path] = formatValue(token.type, raw);
    cssVars[token.path] = cssName(token.path);
  }
  const row = (k, v) => `  ${JSON.stringify(k)}: ${JSON.stringify(v)},`;
  const lines = [
    '// Generato da tokens/build.mjs a partire da tokens.json. Non modificare a mano.',
    '',
    '// Valori pronti per il CSS: i riferimenti sono già sostituiti con il valore finale.',
    'export const tokens = {',
    ...Object.entries(resolved).map(([k, v]) => row(k, v)),
    '} as const;',
    '',
    '// Ogni nome di token è un tipo: un nome sbagliato non compila.',
    'export type TokenName = keyof typeof tokens;',
    '',
    '// I token di colore, per gli strumenti che li devono trattare a parte.',
    'export type ColorToken = Extract<TokenName, `color.${string}`>;',
    '',
    '// Nome della variabile CSS di ogni token.',
    'export const cssVar: Record<TokenName, string> = {',
    ...Object.entries(cssVars).map(([k, v]) => row(k, v)),
    '};',
    '',
  ];
  return lines.join('\n');
}

const check = process.argv.includes('--check');
const outputs = [
  [OUT_CSS, buildCss()],
  [OUT_TS, buildTs()],
];

if (check) {
  let stale = [];
  for (const [file, content] of outputs) {
    let current = '';
    try {
      current = readFileSync(file, 'utf8');
    } catch {
      // file mancante: è stale
    }
    // Le fini riga non contano: su Windows Git può scrivere i file con \r\n.
    if (current.replace(/\r\n/g, '\n') !== content) stale.push(file);
  }
  if (stale.length) {
    console.error('File generati non aggiornati (esegui npm run build:tokens):');
    for (const f of stale) console.error('  ' + f);
    process.exit(1);
  }
  console.log('File generati aggiornati.');
} else {
  for (const [file, content] of outputs) {
    writeFileSync(file, content, 'utf8');
    console.log('scritto ' + file);
  }
}
