// Genera il PDF dell'interno per la stampa su Amazon KDP.
// Formato 17 × 24 cm (6,69 × 9,61 pollici), senza abbondanza, interno in bianco e nero su carta bianca.
// Usa Chrome già installato e nessun pacchetto npm: Markdown → HTML → PDF.
// Due passate: la prima misura le pagine dei titoli (dal segnalibro del PDF),
// la seconda scrive i numeri di pagina nell'indice.
//
// Uso, dalla radice del repository:  node stampa/genera-pdf.mjs
// Risultato: stampa/design-system-ai-interno.pdf

import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync } from 'node:fs';
import { resolve, dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';

const qui = dirname(fileURLToPath(import.meta.url));
const radice = resolve(qui, '..');
const libro = join(radice, 'book');
const uscita = join(qui, 'design-system-ai-interno.pdf');

const CAPITOLI = [
  '01-perche-un-design-system.md',
  '02-token-di-design.md',
  '03-componenti-base.md',
  '04-componenti-avanzati.md',
  '05-responsive.md',
  '06-dai-token-al-codice.md',
  '07-tailwind-css.md',
  '08-componenti-react.md',
  '09-storybook.md',
  '10-traduzioni.md',
  '11-formati-preferenze-utente.md',
  '12-date-formato-iso.md',
  '13-fusi-orari.md',
  '14-temi-multi-brand.md',
  '15-schermate-enterprise.md',
  '16-regole-per-ai.md',
  '17-verifica.md',
  '18-evoluzione.md',
  'appendice-a-dtcg.md',
  'appendice-b-design-system-da-zero.md',
  'appendice-c-applicazione.md',
  'appendice-d-fonti.md',
  'appendice-e-glossario.md',
  'appendice-f-libreria-di-comportamento.md',
];

const TITOLO = 'Design system per sviluppare con l\u2019AI';
const SOTTOTITOLO = 'Token, componenti e regole perché l\u2019assistente scriva interfacce coerenti, accessibili e manutenibili';
const AUTORE = 'Federico Vecce';
const ANNO = '2026';
const REPOSITORY = 'github.com/federicovecce/design-system-ai';
const ISBN = '9798155329060';
// QR code del repository, generato una volta con il pacchetto npm qrcode (correzione M).
const QR_REPOSITORY = readFileSync(join(qui, 'qr-repository.svg'), 'utf8');

// ---------------------------------------------------------------- Markdown

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');

function inline(testo) {
  const segnaposti = [];
  const metti = (html) => `\u0000${segnaposti.push(html) - 1}\u0000`;
  let s = testo;
  // Codice: sequenze di apici inversi con la stessa lunghezza.
  s = s.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, _b, c) => {
    let codice = c;
    if (/^ .* $/.test(codice)) codice = codice.slice(1, -1);
    return metti(`<code>${esc(codice)}</code>`);
  });
  s = s.replace(/\\([\\`*_{}\[\]()#+\-.!|>~])/g, (_, c) => metti(esc(c)));
  // Commenti HTML dentro un paragrafo: non si stampano.
  s = s.replace(/<!--[\s\S]*?-->/g, '');
  s = esc(s);
  // Virgolette tipografiche, fuori dal codice.
  s = s.replace(/"([^"\n]*(?:\n[^"\n]*)*)"/g, '\u201c$1\u201d').replace(/'/g, '\u2019');
  // Immagini e collegamenti: in stampa resta il testo.
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => metti(`<img src="${attr(src)}" alt="${attr(alt)}">`));
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t) => `<span class="collegamento">${t}</span>`);
  s = s.replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/__(?=\S)([\s\S]*?\S)__/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*(?=\S)([\s\S]*?\S)\*(?!\*)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^_\w])_(?=\S)([\s\S]*?\S)_(?![_\w])/g, '$1<em>$2</em>');
  s = s.replace(/ {2,}\n/g, '<br>');
  s = s.replace(/\n/g, ' ');
  for (let i = 0; i < 3; i++) s = s.replace(/\u0000(\d+)\u0000/g, (_, n) => segnaposti[+n]);
  return s;
}

const RE_FENCE = /^(\s*)(`{3,}|~{3,})\s*([\w+-]*)\s*$/;
const RE_TITOLO = /^(#{1,6})\s+(.*?)\s*#*\s*$/;
const RE_HR = /^\s{0,3}([-*_])(\s*\1){2,}\s*$/;
const RE_VOCE = /^(\s*)([-*+]|\d+[.)])(\s+)(.*)$/;
const RE_IMMAGINE = /^\s*!\[([^\]]*)\]\(([^)\s]+)\)\s*$/;
const rientro = (l) => l.match(/^\s*/)[0].replace(/\t/g, '    ').length;
const vuota = (l) => /^\s*$/.test(l);

function iniziaBlocco(righe, i) {
  const l = righe[i];
  return (
    RE_FENCE.test(l) || RE_TITOLO.test(l) || RE_HR.test(l) || /^\s*>/.test(l) ||
    RE_VOCE.test(l) || /^\s*<!--/.test(l) || (/^\s*\|/.test(l) && i + 1 < righe.length && /^\s*\|?\s*:?-{2,}/.test(righe[i + 1]))
  );
}

function celle(riga) {
  let r = riga.trim();
  if (r.startsWith('|')) r = r.slice(1);
  if (r.endsWith('|') && !r.endsWith('\\|')) r = r.slice(0, -1);
  const out = [];
  let cur = '';
  let nelCodice = false;
  for (let k = 0; k < r.length; k++) {
    const c = r[k];
    if (c === '\\' && r[k + 1] === '|') { cur += '\\|'; k++; continue; }
    if (c === '`') nelCodice = !nelCodice;
    if (c === '|' && !nelCodice) { out.push(cur.trim()); cur = ''; continue; }
    cur += c;
  }
  out.push(cur.trim());
  return out;
}

function blocchi(righe, ctx) {
  let html = '';
  let i = 0;
  while (i < righe.length) {
    const l = righe[i];
    if (vuota(l)) { i++; continue; }

    // Commenti HTML a blocco (scheda del capitolo, note di lavoro): non si stampano.
    if (/^\s*<!--/.test(l)) {
      while (i < righe.length && !righe[i].includes('-->')) i++;
      i++;
      continue;
    }

    let m;
    if ((m = l.match(RE_FENCE))) {
      const ind = m[1].length;
      const apertura = m[2];
      const corpo = [];
      i++;
      while (i < righe.length) {
        const f = righe[i].match(/^\s*(`{3,}|~{3,})\s*$/);
        if (f && f[1][0] === apertura[0] && f[1].length >= apertura.length) { i++; break; }
        corpo.push(righe[i].slice(Math.min(ind, rientro(righe[i]))));
        i++;
      }
      // Uno schema di cartelle si legge intero: non va diviso tra due pagine.
      const albero = corpo.length <= 40 && corpo.some((r) => /[├└]── /.test(r));
      // A fondo pagina (le righe vuote non contano): sotto le 8 righe il blocco non si divide,
      // da 8 in su le prime 4 restano insieme.
      const piene = corpo.flatMap((r, n) => (r.trim() ? [n] : []));
      const intero = albero || piene.length < 8;
      const testa = intero ? '' : ` style="orphans: ${piene[3] + 1}"`;
      html += `<pre class="codice${intero ? ' intero' : ''}"${testa}><code>${esc(corpo.join('\n'))}</code></pre>\n`;
      continue;
    }

    if ((m = l.match(RE_TITOLO))) {
      const livello = m[1].length;
      const testo = m[2];
      if (livello === 1) {
        const c = testo.match(/^((?:Capitolo \d+)|(?:Appendice [A-Z])):\s*(.*)$/);
        const etichetta = c ? c[1] : '';
        const titolo = c ? c[2].charAt(0).toUpperCase() + c[2].slice(1) : testo;
        ctx.titoli.push({ livello, testo: titolo, etichetta });
        html += `<h1>${etichetta ? `<span class="etichetta">${esc(etichetta)}</span> ` : ''}<span class="titolo">${inline(titolo)}</span></h1>\n`;
      } else {
        if (livello === 2) ctx.titoli.push({ livello, testo });
        html += `<h${livello}>${inline(testo)}</h${livello}>\n`;
      }
      i++;
      continue;
    }

    if (RE_HR.test(l)) { html += '<hr>\n'; i++; continue; }

    if (/^\s*>/.test(l)) {
      const dentro = [];
      while (i < righe.length && !vuota(righe[i]) && (/^\s*>/.test(righe[i]) || dentro.length)) {
        dentro.push(righe[i].replace(/^\s*> ?/, ''));
        i++;
        if (i < righe.length && vuota(righe[i]) && i + 1 < righe.length && /^\s*>/.test(righe[i + 1])) {
          dentro.push('');
          i++;
        }
      }
      html += `<blockquote>${blocchi(dentro, ctx)}</blockquote>\n`;
      continue;
    }

    if (/^\s*\|/.test(l) && i + 1 < righe.length && /^\s*\|?\s*:?-{2,}/.test(righe[i + 1])) {
      const testa = celle(l);
      const allinea = celle(righe[i + 1]).map((c) => (/^:-+:$/.test(c) ? 'center' : /-+:$/.test(c) ? 'right' : ''));
      i += 2;
      const corpo = [];
      while (i < righe.length && /^\s*\|/.test(righe[i])) { corpo.push(celle(righe[i])); i++; }
      const cella = (tag, t, k) => `<${tag}${allinea[k] ? ` style="text-align:${allinea[k]}"` : ''}>${inline(t)}</${tag}>`;
      html += `<table><thead><tr>${testa.map((t, k) => cella('th', t, k)).join('')}</tr></thead><tbody>`;
      html += corpo.map((r) => `<tr>${r.map((t, k) => cella('td', t, k)).join('')}</tr>`).join('');
      html += '</tbody></table>\n';
      continue;
    }

    if ((m = l.match(RE_VOCE))) {
      const base = rientro(l);
      const ordinata = /\d/.test(m[2]);
      const inizio = ordinata ? parseInt(m[2], 10) : 1;
      const voci = [];
      while (i < righe.length) {
        const v = righe[i].match(RE_VOCE);
        if (!v || rientro(righe[i]) !== base || /\d/.test(v[2]) !== ordinata) break;
        const contenuto = base + v[2].length + Math.min(v[3].length, 4);
        const corpo = [v[4]];
        i++;
        let precedenteVuota = false;
        while (i < righe.length) {
          const r = righe[i];
          if (vuota(r)) { corpo.push(''); precedenteVuota = true; i++; continue; }
          const ind = rientro(r);
          if (ind > base) { corpo.push(r.slice(Math.min(ind, contenuto))); precedenteVuota = false; i++; continue; }
          if (!precedenteVuota && !iniziaBlocco(righe, i)) { corpo.push(r.trim()); i++; continue; }
          break;
        }
        while (corpo.length && vuota(corpo[corpo.length - 1])) corpo.pop();
        let classe = '';
        const casella = corpo[0].match(/^\[( |x|X)\]\s+(.*)$/);
        if (casella) {
          classe = casella[1] === ' ' ? 'casella' : 'casella fatta';
          corpo[0] = casella[2];
        }
        voci.push(`<li${classe ? ` class="${classe}"` : ''}>${blocchi(corpo, ctx)}</li>`);
        // Una riga vuota seguita da una voce dello stesso livello continua l'elenco.
      }
      const tag = ordinata ? 'ol' : 'ul';
      const haCaselle = voci.some((v) => v.startsWith('<li class="casella'));
      html += `<${tag}${ordinata && inizio !== 1 ? ` start="${inizio}"` : ''}${haCaselle ? ' class="caselle"' : ''}>${voci.join('')}</${tag}>\n`;
      continue;
    }

    if ((m = l.match(RE_IMMAGINE))) {
      i++;
      let j = i;
      while (j < righe.length && vuota(righe[j])) j++;
      let didascalia = '';
      if (j < righe.length && /^\s*\*(Figura|Figure)\b.*\*\s*$/.test(righe[j])) {
        didascalia = righe[j].trim().replace(/^\*/, '').replace(/\*$/, '');
        i = j + 1;
      }
      const src = pathToFileURL(resolve(ctx.cartella, m[2])).href;
      html += `<figure><img src="${attr(src)}" alt="${attr(m[1])}">${didascalia ? `<figcaption>${inline(didascalia)}</figcaption>` : ''}</figure>\n`;
      continue;
    }

    const par = [l];
    i++;
    while (i < righe.length && !vuota(righe[i]) && !iniziaBlocco(righe, i)) { par.push(righe[i]); i++; }
    // Sotto un titolo serve almeno una frase chiusa dal punto, o più di 4 righe (circa 360 caratteri):
    // un'introduzione più corta segue il blocco che introduce, e si porta dietro il titolo.
    const testo = par.join(' ').trim();
    const sospeso = /<\/h[2-6]>\n$/.test(html) && testo.length <= 360 && !/[.!?][*_`"”»)]*$/.test(testo);
    const classe = /^\*Tabella [\dA-Z]+\.\d+:/.test(par[0]) ? ' class="didascalia"' : sospeso ? ' class="introduce"' : '';
    html += `<p${classe}>${inline(par.join('\n'))}</p>\n`;
  }
  return html;
}

// ---------------------------------------------------------------- HTML

const CSS = `
@page {
  size: 6.69in 9.61in;
  margin: 17mm 15mm 20mm 20mm;
  @bottom-right { content: counter(page); font: 8.5pt 'Segoe UI', sans-serif; color: #555; }
}
@page :left {
  margin: 17mm 20mm 20mm 15mm;
  @bottom-left { content: counter(page); font: 8.5pt 'Segoe UI', sans-serif; color: #555; }
  @bottom-right { content: none; }
  @top-left { content: '${TITOLO.replace(/'/g, "\\'")}'; font: italic 8pt Georgia, serif; color: #777; }
}
@page iniziale { @bottom-left { content: none; } @bottom-right { content: none; } @top-left { content: none; } }

html { font-family: Georgia, 'Times New Roman', serif; font-size: 9.6pt; line-height: 1.48; color: #111; }
body { margin: 0; }
* { -webkit-print-color-adjust: exact; print-color-adjust: exact; }

.iniziale { page: iniziale; }
.frontespizio { break-after: page; height: 200mm; display: flex; flex-direction: column; justify-content: space-between; }
.frontespizio .titolo-libro { font: 600 24pt/1.2 'Segoe UI', sans-serif; margin-top: 30mm; }
.frontespizio .sottotitolo { font: 11pt/1.45 Georgia, serif; color: #333; margin-top: 8mm; }
.frontespizio .autore { font: 13pt 'Segoe UI', sans-serif; }
.colophon { break-after: page; height: 200mm; display: flex; flex-direction: column; justify-content: flex-end; font-size: 8pt; line-height: 1.5; color: #333; }
.colophon p { margin: 0 0 3mm; text-indent: 0; }
.colophon .qr { display: flex; align-items: center; gap: 5mm; margin: 0 0 9mm; }
.colophon .qr svg { width: 26mm; height: 26mm; flex: 0 0 auto; }
.colophon .qr p { margin: 0; font-size: 8.5pt; text-align: left; hyphens: manual; }

.indice { break-before: right; }
.indice .titolo-indice { font: 600 18pt 'Segoe UI', sans-serif; margin: 0 0 8mm; }
.indice ol { list-style: none; padding: 0; margin: 0; }
.indice li { display: flex; align-items: baseline; gap: 2mm; break-inside: avoid; }
.indice li .voce { flex: 0 1 auto; }
.indice li .riempi { flex: 1 1 auto; border-bottom: 0.6pt dotted #999; transform: translateY(-1mm); min-width: 6mm; }
.indice li .pagina { flex: 0 0 auto; font-variant-numeric: tabular-nums; }
.indice .liv1 { font: 600 9.6pt 'Segoe UI', sans-serif; margin-top: 3.2mm; break-after: avoid; }
.indice .liv2 { font-size: 8.6pt; padding-left: 6mm; line-height: 1.38; }

.capitolo { break-before: page; }
.bianca { page: iniziale; break-before: page; height: 1mm; }
h1 { font: 600 21pt/1.18 'Segoe UI', sans-serif; margin: 22mm 0 12mm; color: #0b3b40; }
h1 .etichetta { display: block; font: 600 10pt 'Segoe UI', sans-serif; letter-spacing: 0.08em; text-transform: uppercase; color: #1f6f78; margin-bottom: 3mm; }
h1 .titolo { display: block; }
h2 { font: 600 13pt/1.25 'Segoe UI', sans-serif; margin: 7mm 0 2.5mm; color: #0b3b40; break-after: avoid; }
h3 { font: 600 10.5pt/1.3 'Segoe UI', sans-serif; margin: 5mm 0 1.5mm; break-after: avoid; }
h4, h5, h6 { font: 600 9.6pt/1.3 'Segoe UI', sans-serif; margin: 4mm 0 1mm; break-after: avoid; }
p { margin: 0 0 2.4mm; orphans: 2; widows: 2; hyphens: auto; text-align: justify; }
strong { font-weight: 700; }
code { font-family: Consolas, 'Courier New', monospace; font-size: 0.9em; background: #f1f3f4; padding: 0 0.15em; border-radius: 2px; overflow-wrap: break-word; hyphens: none; }
pre.codice { font: 7.7pt/1.38 Consolas, 'Courier New', monospace; background: #f4f6f7; border-left: 2pt solid #1f6f78; padding: 2mm 2.5mm; margin: 0 0 3mm; white-space: pre-wrap; overflow-wrap: anywhere; orphans: 3; widows: 3; text-align: left; }
pre.intero { break-inside: avoid; }
pre.codice code { background: none; padding: 0; font-size: inherit; border-radius: 0; }
ul, ol { margin: 0 0 2.6mm; padding-left: 5.5mm; }
li { margin: 0 0 1mm; }
p.introduce { break-after: avoid; }
p.introduce + ul > li:first-child, p.introduce + ol > li:first-child { break-inside: avoid; }
li > p { margin: 0 0 1mm; text-align: left; }
li > ul, li > ol { margin: 1mm 0 1mm; }
ul.caselle { list-style: none; padding-left: 1mm; }
li.casella { position: relative; padding-left: 5mm; }
li.casella::before { content: ''; position: absolute; left: 0; top: 0.35em; width: 2.6mm; height: 2.6mm; border: 0.7pt solid #333; border-radius: 0.4mm; }
li.casella.fatta::before { background: #1f6f78; border-color: #1f6f78; }
blockquote { margin: 0 0 3mm; padding: 1.5mm 3mm; border-left: 2pt solid #b9c4c6; background: #f7f9f9; color: #222; }
blockquote p { margin: 0 0 1.5mm; text-align: left; }
blockquote p:last-child { margin-bottom: 0; }
table { width: 100%; border-collapse: collapse; margin: 1mm 0 3.5mm; font-size: 8pt; line-height: 1.35; break-inside: avoid; }
thead { display: table-header-group; }
th, td { border-bottom: 0.5pt solid #c9d0d2; padding: 1.2mm 1.5mm; vertical-align: top; text-align: left; overflow-wrap: break-word; hyphens: auto; }
td code, th code { overflow-wrap: anywhere; }
th { font-family: 'Segoe UI', sans-serif; font-weight: 600; border-bottom: 0.9pt solid #555; }
tr { break-inside: avoid; }
figure { margin: 3mm 0 4mm; break-inside: avoid; text-align: center; }
figure img { max-width: 100%; max-height: 150mm; }
figcaption { font: italic 8pt/1.4 Georgia, serif; color: #444; margin-top: 1.5mm; text-align: center; }
p.didascalia { font: italic 8pt/1.4 Georgia, serif; color: #444; text-align: center; margin: -2mm 0 4mm; break-before: avoid; }
hr { border: 0; border-top: 0.5pt solid #bbb; margin: 4mm 0; }
.collegamento { color: inherit; }
`;

// bianche: indici dei capitoli preceduti da una pagina bianca, perché ognuno apra su una pagina destra.
// Chrome tratta break-before: right come un semplice salto pagina.
function costruisciHtml(pagine, bianche = new Set()) {
  const ctx = { titoli: [] };
  let corpo = '';
  CAPITOLI.forEach((file, k) => {
    const testo = readFileSync(join(libro, file), 'utf8').replace(/\r\n/g, '\n');
    ctx.cartella = libro;
    if (bianche.has(k)) corpo += '<div class="bianca"></div>\n';
    corpo += `<section class="capitolo">${blocchi(testo.split('\n'), ctx)}</section>\n`;
  });
  const voci = ctx.titoli.map((t, k) => {
    const n = pagine ? String(pagine[k] ?? '?') : '000';
    const testo = t.livello === 1 && t.etichetta ? `${t.etichetta}. ${t.testo}` : t.testo;
    return `<li class="liv${t.livello}"><span class="voce">${inline(testo)}</span><span class="riempi"></span><span class="pagina">${n}</span></li>`;
  });
  const html = `<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><title>${esc(TITOLO)}</title><style>${CSS}</style></head>
<body>
<div class="iniziale">
  <div class="frontespizio">
    <div><div class="titolo-libro">${esc(TITOLO)}</div><div class="sottotitolo">${esc(SOTTOTITOLO)}</div></div>
    <div class="autore">${esc(AUTORE)}</div>
  </div>
  <div class="colophon">
    <div class="qr">${QR_REPOSITORY}<p><strong>Il codice degli esempi</strong><br>Inquadra il QR code per aprire il repository del libro: il design system capitolo per capitolo, gli esempi e l\u2019applicazione dell\u2019appendice C.<br>${esc(REPOSITORY)}</p></div>
    <p><strong>${esc(TITOLO)}</strong><br>${esc(AUTORE)}</p>
    <p>© ${ANNO} ${esc(AUTORE)}. Tutti i diritti riservati, salvo quanto indicato qui sotto.</p>
    <p>Il testo e le figure sono distribuiti anche con licenza Creative Commons Attribuzione - Non commerciale 4.0 Internazionale (CC BY-NC 4.0). Il codice di esempio è distribuito con licenza GNU General Public License v3.0.</p>
    <p>ISBN ${ISBN}</p>
    <p>Prima edizione: ${ANNO}.</p>
  </div>
</div>
<div class="indice iniziale">
  <div class="titolo-indice">Indice</div>
  <ol>${voci.join('\n')}</ol>
</div>
${corpo}
</body></html>`;
  return { html, titoli: ctx.titoli };
}

// ---------------------------------------------------------------- Chrome

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => existsSync(p));

async function avviaChrome() {
  const profilo = join(tmpdir(), `pdf-libro-${process.pid}`);
  const porta = 9400 + (process.pid % 400);
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${porta}`, `--user-data-dir=${profilo}`, '--no-first-run', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  let info;
  for (let k = 0; k < 100; k++) {
    try { info = await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json(); if (info.length) break; } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  const pagina = info.find((t) => t.type === 'page');
  const ws = new WebSocket(pagina.webSocketDebuggerUrl);
  await new Promise((r, e) => { ws.onopen = r; ws.onerror = e; });
  let id = 0;
  const attese = new Map();
  const eventi = [];
  ws.onmessage = (ev) => {
    const msg = JSON.parse(ev.data);
    if (msg.id && attese.has(msg.id)) {
      const { r, e } = attese.get(msg.id);
      attese.delete(msg.id);
      msg.error ? e(new Error(msg.error.message)) : r(msg.result);
    } else if (msg.method) eventi.forEach((f) => f(msg));
  };
  const invia = (method, params = {}) => new Promise((r, e) => { const n = ++id; attese.set(n, { r, e }); ws.send(JSON.stringify({ id: n, method, params })); });
  const chiudi = () => { try { ws.close(); } catch {} proc.kill(); setTimeout(() => { try { rmSync(profilo, { recursive: true, force: true }); } catch {} }, 1500); };
  return { invia, eventi, chiudi };
}

async function stampa(chrome, fileHtml) {
  const { invia, eventi } = chrome;
  await invia('Page.enable');
  const caricata = new Promise((r) => eventi.push((m) => m.method === 'Page.loadEventFired' && r()));
  await invia('Page.navigate', { url: pathToFileURL(fileHtml).href });
  await caricata;
  await invia('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode().catch(() => null))))', awaitPromise: true });
  const { stream } = await invia('Page.printToPDF', {
    preferCSSPageSize: true,
    printBackground: true,
    displayHeaderFooter: false,
    generateDocumentOutline: true,
    generateTaggedPDF: true,
    transferMode: 'ReturnAsStream',
  });
  const parti = [];
  for (;;) {
    const r = await invia('IO.read', { handle: stream, size: 4 * 1024 * 1024 });
    parti.push(Buffer.from(r.data, r.base64Encoded ? 'base64' : 'utf8'));
    if (r.eof) break;
  }
  await invia('IO.close', { handle: stream });
  return Buffer.concat(parti);
}

// ---------------------------------------------------------------- PDF: pagine dei segnalibri

function pagineDeiSegnalibri(pdf) {
  const s = pdf.toString('latin1');
  const oggetti = new Map();
  const re = /(\d+) 0 obj\b/g;
  let m;
  while ((m = re.exec(s))) {
    const fine = s.indexOf('endobj', m.index);
    oggetti.set(+m[1], s.slice(m.index + m[0].length, fine));
  }
  const rif = (corpo, chiave) => { const r = corpo.match(new RegExp(`/${chiave}\\s+(\\d+) 0 R`)); return r ? +r[1] : null; };
  const catalogo = [...oggetti.values()].find((o) => /\/Type\s*\/Catalog/.test(o));
  if (!catalogo) throw new Error('Catalogo del PDF non trovato (oggetti compressi?)');
  const pagine = [];
  const visita = (n) => {
    const o = oggetti.get(n);
    if (/\/Type\s*\/Pages\b/.test(o)) {
      const kids = o.match(/\/Kids\s*\[([^\]]*)\]/)[1].match(/(\d+) 0 R/g).map((x) => parseInt(x, 10));
      kids.forEach(visita);
    } else pagine.push(n);
  };
  visita(rif(catalogo, 'Pages'));
  const numero = new Map(pagine.map((p, k) => [p, k + 1]));
  const destinazione = (o) => {
    const d = o.match(/\/D(?:est)?\s*\[\s*(\d+) 0 R/);
    if (d) return numero.get(+d[1]);
    const a = rif(o, 'A');
    if (a) return destinazione(oggetti.get(a));
    return undefined;
  };
  const voci = [];
  const scorri = (n, livello) => {
    while (n) {
      const o = oggetti.get(n);
      voci.push({ livello, pagina: destinazione(o) });
      const primo = rif(o, 'First');
      if (primo) scorri(primo, livello + 1);
      n = rif(o, 'Next');
    }
  };
  const radiceOutline = rif(catalogo, 'Outlines');
  if (!radiceOutline) throw new Error('Il PDF non ha segnalibri');
  scorri(rif(oggetti.get(radiceOutline), 'First'), 1);
  return { voci, totale: pagine.length };
}

// ---------------------------------------------------------------- main

const lavoro = join(tmpdir(), `pdf-libro-html-${process.pid}`);
mkdirSync(lavoro, { recursive: true });
const fileHtml = join(lavoro, 'libro.html');
const chrome = await avviaChrome();
const misura = async (pagine, bianche) => {
  const { html, titoli } = costruisciHtml(pagine, bianche);
  writeFileSync(fileHtml, html);
  const pdf = await stampa(chrome, fileHtml);
  const { voci, totale } = pagineDeiSegnalibri(pdf);
  const utili = voci.filter((v) => v.livello <= 2);
  if (utili.length !== titoli.length) {
    throw new Error(`Segnalibri (${utili.length}) e titoli (${titoli.length}) non coincidono`);
  }
  return { html, pdf, titoli, numeri: utili.map((v) => v.pagina), totale };
};
const aperture = (m) => m.titoli.map((t, k) => (t.livello === 1 ? m.numeri[k] : null)).filter((n) => n !== null);

try {
  // 1. Senza pagine bianche: dove cade l'inizio di ogni capitolo.
  let m = await misura(null, new Set());
  const bianche = new Set();
  let spostamento = 0;
  aperture(m).forEach((p, k) => { if ((p + spostamento) % 2 === 0) { bianche.add(k); spostamento++; } });
  // 2. Con le pagine bianche: i numeri definitivi. 3. Con i numeri nell'indice.
  m = await misura(null, bianche);
  const numeri = m.numeri;
  m = await misura(numeri, bianche);
  const coerente = m.numeri.every((n, k) => n === numeri[k]);
  const dispari = aperture(m).every((p) => p % 2 === 1);
  // Chrome arrotonda la larghezza a 481,92 punti; KDP vuole 6,69 pollici = 481,68.
  // Stessa lunghezza in byte, così la tabella degli oggetti del PDF resta valida.
  // Il quarto di punto tolto è margine bianco.
  const testoPdf = m.pdf.toString('latin1').replaceAll('/MediaBox [0 0 481.91998 691.91998]', '/MediaBox [0 0 481.68000 691.91998]');
  writeFileSync(uscita, Buffer.from(testoPdf, 'latin1'));
  writeFileSync(join(qui, 'libro.html'), m.html);
  console.log(`PDF: ${uscita}`);
  console.log(`Pagine: ${m.totale}. Indice ${coerente ? 'coerente' : 'NON coerente'} con le pagine. Capitoli su pagina destra: ${dispari ? 'sì' : 'NO'}.`);
  console.log(`Aperture: ${aperture(m).join(', ')}`);
} finally {
  chrome.chiudi();
  rmSync(lavoro, { recursive: true, force: true });
}
