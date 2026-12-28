// Genera l'ebook EPUB 3 per Amazon KDP (Kindle), dagli stessi Markdown del PDF.
// Nessun pacchetto npm: Markdown → XHTML, figure SVG → PNG con Chrome già installato, archivio ZIP scritto qui.
// Kindle non supporta gli SVG (Kindle Publishing Guidelines, 11.4.1): le figure diventano PNG, senza trasparenza.
//
// Uso, dalla radice del repository:  node stampa/genera-epub.mjs
// Risultato: stampa/design-system-ai.epub e stampa/copertina-ebook.jpg (il fronte, da caricare su KDP)
//
// Il parser del Markdown segue quello di genera-pdf.mjs, con tre differenze: l'uscita è XHTML ben formato,
// i collegamenti sono veri (tra i file dell'EPUB, verso il repository o verso l'esterno), le figure sono PNG.
// L'elenco dei capitoli e i dati del libro sono ripetuti da genera-pdf.mjs: se cambiano là, cambiano anche qui.

import { readFileSync, writeFileSync, mkdirSync, rmSync, existsSync, statSync } from 'node:fs';
import { resolve, dirname, join, relative, basename, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { spawn } from 'node:child_process';
import { tmpdir } from 'node:os';
import { deflateRawSync, deflateSync, inflateSync, crc32 } from 'node:zlib';

const qui = dirname(fileURLToPath(import.meta.url));
const radice = resolve(qui, '..');
const libro = join(radice, 'book');
const uscitaEpub = join(qui, 'design-system-ai.epub');
const uscitaCopertina = join(qui, 'copertina-ebook.jpg');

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
const ANNO = '2027';
const REPOSITORY = 'github.com/federicovecce/design-system-ai';
const URL_REPOSITORY = `https://${REPOSITORY}`;
const IDENTIFICATORE = 'urn:uuid:5d0c8a52-3f64-4b0e-9f0a-6d6e2a1b7c41';

// Nome del file XHTML di un capitolo: cap-01 … cap-18, app-a … app-f.
const idFile = (md) => {
  const c = md.match(/^(\d\d)-/);
  if (c) return `cap-${c[1]}`;
  return `app-${md.match(/^appendice-([a-f])-/)[1]}`;
};

// ---------------------------------------------------------------- Markdown → XHTML

const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const attr = (s) => esc(s).replace(/"/g, '&quot;');
const disescapa = (s) => s.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
const testoSemplice = (html) => html.replace(/<[^>]+>/g, '');

const immagini = new Map(); // percorso assoluto dell'SVG → nome del PNG
const avvisi = [];

function collegamento(url, ctx) {
  if (/^https?:\/\//.test(url)) return url;
  if (url.startsWith('#') || /^[a-z]+:/i.test(url)) return null;
  const percorso = url.split('#')[0];
  const nome = basename(percorso);
  if (CAPITOLI.includes(nome)) return `${idFile(nome)}.xhtml`;
  const assoluto = resolve(ctx.cartella, percorso);
  const rel = relative(radice, assoluto).split(sep).join('/');
  if (!rel.startsWith('..') && existsSync(assoluto)) {
    return `${URL_REPOSITORY}/${statSync(assoluto).isDirectory() ? 'tree' : 'blob'}/main/${rel}`;
  }
  avvisi.push(`${ctx.file}: collegamento non risolto: ${url}`);
  return null;
}

function immagine(src, ctx) {
  const assoluto = resolve(ctx.cartella, src);
  const nome = `${basename(assoluto).replace(/\.svg$/, '')}.png`;
  if (!existsSync(assoluto)) avvisi.push(`${ctx.file}: immagine mancante: ${src}`);
  immagini.set(assoluto, nome);
  return `immagini/${nome}`;
}

function inline(testo, ctx) {
  const segnaposti = [];
  const metti = (html) => `\u0000${segnaposti.push(html) - 1}\u0000`;
  let s = testo;
  // Codice: sequenze di apici inversi con la stessa lunghezza. Un indirizzo web in codice diventa un collegamento.
  s = s.replace(/(`+)([\s\S]*?[^`])\1(?!`)/g, (_, _b, c) => {
    let codice = c;
    if (/^ .* $/.test(codice)) codice = codice.slice(1, -1);
    const html = `<code>${esc(codice)}</code>`;
    return metti(/^https?:\/\/[^\s<>"]+$/.test(codice) ? `<a href="${attr(codice)}">${html}</a>` : html);
  });
  s = s.replace(/\\([\\`*_{}\[\]()#+\-.!|>~])/g, (_, c) => metti(esc(c)));
  s = s.replace(/<!--[\s\S]*?-->/g, '');
  s = esc(s);
  s = s.replace(/"([^"\n]*(?:\n[^"\n]*)*)"/g, '\u201c$1\u201d').replace(/'/g, '\u2019');
  s = s.replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => metti(`<img src="${attr(immagine(disescapa(src), ctx))}" alt="${attr(disescapa(alt))}"/>`));
  s = s.replace(/\[([^\]]+)\]\(([^)]+)\)/g, (_, t, url) => {
    const h = collegamento(disescapa(url), ctx);
    return h ? `<a href="${attr(h)}">${t}</a>` : t;
  });
  s = s.replace(/\*\*\*(?=\S)([\s\S]*?\S)\*\*\*/g, '<strong><em>$1</em></strong>');
  s = s.replace(/\*\*(?=\S)([\s\S]*?\S)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/__(?=\S)([\s\S]*?\S)__/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*(?=\S)([\s\S]*?\S)\*(?!\*)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^_\w])_(?=\S)([\s\S]*?\S)_(?![_\w])/g, '$1<em>$2</em>');
  s = s.replace(/ {2,}\n/g, '<br/>');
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
      html += `<pre class="codice"><code>${esc(corpo.join('\n'))}</code></pre>\n`;
      continue;
    }

    if ((m = l.match(RE_TITOLO))) {
      const livello = m[1].length;
      const testo = m[2];
      if (livello === 1) {
        const c = testo.match(/^((?:Capitolo \d+)|(?:Appendice [A-Z])):\s*(.*)$/);
        const etichetta = c ? c[1] : '';
        const titolo = c ? c[2].charAt(0).toUpperCase() + c[2].slice(1) : testo;
        ctx.titoli.push({ livello, testo: testoSemplice(inline(titolo, ctx)), etichetta, id: null });
        html += `<h1>${etichetta ? `<span class="etichetta">${esc(etichetta)}</span> ` : ''}<span class="titolo">${inline(titolo, ctx)}</span></h1>\n`;
      } else if (livello === 2) {
        const id = `${ctx.id}-s${ctx.n++}`;
        ctx.titoli.push({ livello, testo: testoSemplice(inline(testo, ctx)), id });
        html += `<h2 id="${id}">${inline(testo, ctx)}</h2>\n`;
      } else {
        html += `<h${livello}>${inline(testo, ctx)}</h${livello}>\n`;
      }
      i++;
      continue;
    }

    if (RE_HR.test(l)) { html += '<hr/>\n'; i++; continue; }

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
      const cella = (tag, t, k) => `<${tag}${allinea[k] ? ` style="text-align:${allinea[k]}"` : ''}>${inline(t, ctx)}</${tag}>`;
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
      html += `<figure><img src="${attr(immagine(m[2], ctx))}" alt="${attr(m[1])}"/>${didascalia ? `<figcaption>${inline(didascalia, ctx)}</figcaption>` : ''}</figure>\n`;
      continue;
    }

    const par = [l];
    i++;
    while (i < righe.length && !vuota(righe[i]) && !iniziaBlocco(righe, i)) { par.push(righe[i]); i++; }
    const classe = /^\*Tabella [\dA-Z]+\.\d+:/.test(par[0]) ? ' class="didascalia"' : '';
    html += `<p${classe}>${inline(par.join('\n'), ctx)}</p>\n`;
  }
  return html;
}

// ---------------------------------------------------------------- pagine XHTML

const pagina = (titolo, corpo) => `<?xml version="1.0" encoding="utf-8"?>
<!DOCTYPE html>
<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops" lang="it" xml:lang="it">
<head>
<meta charset="utf-8"/>
<title>${esc(titolo)}</title>
<link rel="stylesheet" type="text/css" href="stile.css"/>
</head>
<body>
${corpo}
</body>
</html>
`;

const CSS = `
body { font-family: serif; line-height: 1.45; margin: 0; }
h1, h2, h3, h4, h5, h6 { font-family: sans-serif; line-height: 1.2; page-break-after: avoid; break-after: avoid; }
h1 { font-size: 1.6em; margin: 0 0 1em; page-break-before: always; break-before: page; }
h1 .etichetta { display: block; font-size: 0.6em; font-weight: normal; text-transform: uppercase; letter-spacing: 0.08em; color: #555555; }
h2 { font-size: 1.25em; margin: 1.6em 0 0.5em; }
h3 { font-size: 1.05em; margin: 1.3em 0 0.4em; }
h4, h5, h6 { font-size: 1em; margin: 1.1em 0 0.3em; }
p { margin: 0 0 0.8em; }
a { color: inherit; text-decoration: underline; }
code { font-family: monospace; font-size: 0.88em; overflow-wrap: anywhere; word-wrap: break-word; }
pre.codice { font-family: monospace; font-size: 0.78em; line-height: 1.35; white-space: pre-wrap; word-wrap: break-word; overflow-wrap: anywhere; background-color: #f2f4f5; border-left: 0.2em solid #1f6f78; padding: 0.5em 0.7em; margin: 0.8em 0; page-break-inside: auto; }
pre.codice code { font-size: 1em; }
blockquote { margin: 0.8em 0 0.8em 0.5em; padding-left: 0.8em; border-left: 0.15em solid #999999; }
table { width: 100%; border-collapse: collapse; margin: 0.8em 0 0.3em; font-size: 0.85em; }
th, td { border-bottom: 1px solid #cccccc; padding: 0.3em 0.4em; text-align: left; vertical-align: top; overflow-wrap: anywhere; word-wrap: break-word; }
th { font-family: sans-serif; border-bottom: 2px solid #555555; }
p.didascalia { font-size: 0.85em; font-style: italic; text-align: center; color: #444444; margin: 0 0 1.2em; }
figure { margin: 1em 0; text-align: center; page-break-inside: avoid; }
figure img { width: 100%; height: auto; }
figcaption { font-size: 0.85em; font-style: italic; color: #444444; margin-top: 0.4em; }
ul.caselle { list-style-type: none; padding-left: 0.2em; }
li.casella:before { content: "\\2610\\00a0"; }
li.casella.fatta:before { content: "\\2611\\00a0"; }
hr { border: 0; border-top: 1px solid #bbbbbb; margin: 1.2em 0; }
.frontespizio { text-align: center; margin-top: 25%; }
.frontespizio .titolo-libro { font-family: sans-serif; font-size: 2em; font-weight: bold; line-height: 1.15; margin-bottom: 0.6em; }
.frontespizio .sottotitolo { font-size: 1.05em; color: #333333; margin: 0 8% 3em; }
.frontespizio .autore { font-family: sans-serif; font-size: 1.2em; font-weight: bold; }
.colophon { font-size: 0.85em; color: #333333; }
.colophon p { margin: 0 0 0.9em; }
nav ol { list-style-type: none; padding-left: 0; }
nav ol ol { padding-left: 1.2em; }
nav li { margin: 0.2em 0; }
nav h1 { page-break-before: auto; break-before: auto; }
`;

const frontespizio = () => pagina(TITOLO, `<section epub:type="titlepage" class="frontespizio">
<div class="titolo-libro">${esc(TITOLO)}</div>
<div class="sottotitolo">${esc(SOTTOTITOLO)}</div>
<div class="autore">${esc(AUTORE)}</div>
</section>`);

const colophon = () => pagina('Colophon', `<section epub:type="copyright-page" class="colophon">
<p><strong>${esc(TITOLO)}</strong><br/>${esc(AUTORE)}</p>
<p>\u00a9 ${ANNO} ${esc(AUTORE)}. Tutti i diritti riservati, salvo quanto indicato qui sotto.</p>
<p>Il testo e le figure sono distribuiti anche con licenza Creative Commons Attribuzione - Non commerciale 4.0 Internazionale (CC BY-NC 4.0). Il codice di esempio \u00e8 distribuito con licenza GNU General Public License v3.0.</p>
<p>Prima edizione: ${ANNO}. Edizione ebook.</p>
<p><strong>Il codice degli esempi</strong><br/>Il repository del libro contiene il design system capitolo per capitolo, gli esempi e l\u2019applicazione dell\u2019appendice C: <a href="${URL_REPOSITORY}">${esc(REPOSITORY)}</a></p>
</section>`);

// ---------------------------------------------------------------- Chrome (figure e copertina)

const CHROME = [
  'C:/Program Files/Google/Chrome/Application/chrome.exe',
  'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
].find((p) => existsSync(p));

async function avviaChrome() {
  if (!CHROME) throw new Error('Chrome o Edge non trovati');
  const profilo = join(tmpdir(), `epub-libro-${process.pid}`);
  const porta = 9400 + (process.pid % 400);
  const proc = spawn(CHROME, ['--headless=new', `--remote-debugging-port=${porta}`, `--user-data-dir=${profilo}`, '--no-first-run', '--allow-file-access-from-files', 'about:blank'], { stdio: 'ignore' });
  let info;
  for (let k = 0; k < 100; k++) {
    try { info = await (await fetch(`http://127.0.0.1:${porta}/json/list`)).json(); if (info.length) break; } catch {}
    await new Promise((r) => setTimeout(r, 150));
  }
  const pag = info.find((t) => t.type === 'page');
  const ws = new WebSocket(pag.webSocketDebuggerUrl);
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
  await invia('Page.enable');
  return { invia, eventi, chiudi };
}

// Disegna una pagina HTML in un riquadro di larghezza × altezza pixel e la restituisce come immagine.
async function fotografa(chrome, fileHtml, larghezza, altezza, scala, formato) {
  const { invia, eventi } = chrome;
  await invia('Emulation.setDeviceMetricsOverride', { width: larghezza, height: altezza, deviceScaleFactor: scala, mobile: false });
  const caricata = new Promise((r) => eventi.push((m) => m.method === 'Page.loadEventFired' && r()));
  await invia('Page.navigate', { url: pathToFileURL(fileHtml).href });
  await caricata;
  await invia('Runtime.evaluate', { expression: 'document.fonts.ready.then(() => Promise.all([...document.images].map(i => i.decode().catch(() => null))))', awaitPromise: true });
  const r = await invia('Page.captureScreenshot', formato === 'jpeg'
    ? { format: 'jpeg', quality: 92, captureBeyondViewport: false }
    : { format: 'png', captureBeyondViewport: false });
  return Buffer.from(r.data, 'base64');
}

// ---------------------------------------------------------------- PNG senza canale alfa

function pngSenzaAlfa(png) {
  const pezzi = [];
  let pos = 8;
  let ihdr = null;
  while (pos < png.length) {
    const len = png.readUInt32BE(pos);
    const tipo = png.toString('latin1', pos + 4, pos + 8);
    const dati = png.subarray(pos + 8, pos + 8 + len);
    if (tipo === 'IHDR') ihdr = dati;
    if (tipo === 'IDAT') pezzi.push(dati);
    pos += 12 + len;
  }
  const w = ihdr.readUInt32BE(0), h = ihdr.readUInt32BE(4), prof = ihdr[8], tipoColore = ihdr[9], interlaccia = ihdr[12];
  if (tipoColore === 2) return png; // già RGB
  if (prof !== 8 || tipoColore !== 6 || interlaccia !== 0) throw new Error(`PNG non gestito (profondità ${prof}, colore ${tipoColore}, interlacciato ${interlaccia})`);
  const crudo = inflateSync(Buffer.concat(pezzi));
  const bpp = 4, riga = w * bpp;
  const prec = Buffer.alloc(riga);
  const corr = Buffer.alloc(riga);
  const rgb = Buffer.alloc(h * (1 + w * 3));
  for (let y = 0; y < h; y++) {
    const f = crudo[y * (riga + 1)];
    const src = crudo.subarray(y * (riga + 1) + 1, (y + 1) * (riga + 1));
    for (let x = 0; x < riga; x++) {
      const a = x >= bpp ? corr[x - bpp] : 0, b = prec[x], c = x >= bpp ? prec[x - bpp] : 0;
      let v;
      if (f === 0) v = src[x];
      else if (f === 1) v = src[x] + a;
      else if (f === 2) v = src[x] + b;
      else if (f === 3) v = src[x] + ((a + b) >> 1);
      else {
        const p = a + b - c, pa = Math.abs(p - a), pb = Math.abs(p - b), pc = Math.abs(p - c);
        v = src[x] + (pa <= pb && pa <= pc ? a : pb <= pc ? b : c);
      }
      corr[x] = v & 255;
    }
    const o = y * (1 + w * 3);
    rgb[o] = 0;
    for (let x = 0; x < w; x++) {
      const al = corr[x * 4 + 3];
      for (let k = 0; k < 3; k++) rgb[o + 1 + x * 3 + k] = al === 255 ? corr[x * 4 + k] : Math.round((corr[x * 4 + k] * al + 255 * (255 - al)) / 255);
    }
    corr.copy(prec);
  }
  const chunk = (tipo, dati) => {
    const head = Buffer.alloc(8);
    head.writeUInt32BE(dati.length, 0);
    head.write(tipo, 4, 'latin1');
    const crc = Buffer.alloc(4);
    crc.writeUInt32BE(crc32(Buffer.concat([head.subarray(4), dati])) >>> 0, 0);
    return Buffer.concat([head, dati, crc]);
  };
  const nuovoIhdr = Buffer.from(ihdr);
  nuovoIhdr[9] = 2;
  return Buffer.concat([png.subarray(0, 8), chunk('IHDR', nuovoIhdr), chunk('IDAT', deflateSync(rgb, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---------------------------------------------------------------- copertina del fronte (1600 × 2560)

const campioni = ['#e6f2f3', '#b9dcdf', '#7fbfc5', '#3f949c', '#1f6f78', '#185a62', '#cbd5e1', '#64748b', '#334155'];
const htmlCopertina = `<!doctype html><html lang="it"><head><meta charset="utf-8"><style>
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: 1600px; height: 2560px; }
body { position: relative; background: #0f172a; color: #f8fafc; font-family: 'Segoe UI', sans-serif; overflow: hidden; }
.fascia { position: absolute; left: 0; top: 0; width: 1600px; height: 980px; background: #1f6f78; }
.griglia { position: absolute; left: 90px; top: 110px; display: grid; grid-template-columns: repeat(9, 136px); gap: 28px; }
.griglia div { height: 136px; border-radius: 26px; box-shadow: inset 0 0 0 5px rgba(248,250,252,.35); }
.titolo { position: absolute; left: 90px; right: 90px; top: 1130px; font: 700 190px/1.08 'Segoe UI', sans-serif; letter-spacing: -3px; }
.titolo em { font-style: normal; color: #7fbfc5; }
.sotto { position: absolute; left: 90px; right: 150px; top: 1980px; font: 64px/1.45 Georgia, serif; color: #cbd5e1; }
.autore { position: absolute; left: 90px; bottom: 110px; font: 600 88px 'Segoe UI', sans-serif; }
</style></head><body>
<div class="fascia"></div>
<div class="griglia">${campioni.map((c) => `<div style="background:${c}"></div>`).join('')}</div>
<div class="titolo">Design system<br>per sviluppare<br><em>con l\u2019AI</em></div>
<div class="sotto">${esc(SOTTOTITOLO)}</div>
<div class="autore">${esc(AUTORE)}</div>
</body></html>`;

// ---------------------------------------------------------------- ZIP

function zip(voci) {
  const parti = [];
  const centrale = [];
  let offset = 0;
  const data = ((2026 - 1980) << 9) | (12 << 5) | 28;
  for (const v of voci) {
    const nome = Buffer.from(v.nome, 'utf8');
    const comp = v.comprimi ? deflateRawSync(v.dati, { level: 9 }) : v.dati;
    const crc = crc32(v.dati) >>> 0;
    const metodo = v.comprimi ? 8 : 0;
    const loc = Buffer.alloc(30);
    loc.writeUInt32LE(0x04034b50, 0); loc.writeUInt16LE(20, 4); loc.writeUInt16LE(0x0800, 6); loc.writeUInt16LE(metodo, 8);
    loc.writeUInt16LE(0, 10); loc.writeUInt16LE(data, 12); loc.writeUInt32LE(crc, 14);
    loc.writeUInt32LE(comp.length, 18); loc.writeUInt32LE(v.dati.length, 22); loc.writeUInt16LE(nome.length, 26); loc.writeUInt16LE(0, 28);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0); cen.writeUInt16LE(20, 4); cen.writeUInt16LE(20, 6); cen.writeUInt16LE(0x0800, 8); cen.writeUInt16LE(metodo, 10);
    cen.writeUInt16LE(0, 12); cen.writeUInt16LE(data, 14); cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(comp.length, 20); cen.writeUInt32LE(v.dati.length, 24); cen.writeUInt16LE(nome.length, 28);
    cen.writeUInt32LE(offset, 42);
    parti.push(loc, nome, comp);
    centrale.push(cen, nome);
    offset += 30 + nome.length + comp.length;
  }
  const cd = Buffer.concat(centrale);
  const fine = Buffer.alloc(22);
  fine.writeUInt32LE(0x06054b50, 0); fine.writeUInt16LE(voci.length, 8); fine.writeUInt16LE(voci.length, 10);
  fine.writeUInt32LE(cd.length, 12); fine.writeUInt32LE(offset, 16);
  return Buffer.concat([...parti, cd, fine]);
}

// ---------------------------------------------------------------- main

const lavoro = join(tmpdir(), `epub-libro-html-${process.pid}`);
mkdirSync(lavoro, { recursive: true });

// 1. Capitoli.
const capitoli = CAPITOLI.map((md) => {
  const id = idFile(md);
  const ctx = { id, file: md, cartella: libro, titoli: [], n: 1 };
  const testo = readFileSync(join(libro, md), 'utf8').replace(/\r\n/g, '\n');
  const corpo = blocchi(testo.split('\n'), ctx);
  const tipo = id.startsWith('app') ? 'appendix' : 'chapter';
  const h1 = ctx.titoli.find((t) => t.livello === 1);
  const titolo = h1.etichetta ? `${h1.etichetta}. ${h1.testo}` : h1.testo;
  return { id, md, titolo, voci: ctx.titoli.filter((t) => t.livello === 2), xhtml: pagina(titolo, `<section epub:type="${tipo}" class="capitolo">\n${corpo}</section>`) };
});

// 2. Figure e copertina, con Chrome.
const chrome = await avviaChrome();
const immaginiPng = [];
let copertina;
try {
  let k = 0;
  for (const [svgPath, nome] of immagini) {
    const svg = readFileSync(svgPath, 'utf8');
    const vb = svg.match(/viewBox="([\d.\- ]+)"/)[1].trim().split(/\s+/).map(Number);
    const w = Math.round(vb[2]), h = Math.round(vb[3]);
    const wrapper = join(lavoro, `figura-${k++}.html`);
    writeFileSync(wrapper, `<!doctype html><meta charset="utf-8"><style>html,body{margin:0;background:#fff}img{display:block;width:${w}px;height:${h}px}</style><img src="${pathToFileURL(svgPath).href}">`);
    const png = pngSenzaAlfa(await fotografa(chrome, wrapper, w, h, 2, 'png'));
    immaginiPng.push({ nome, dati: png });
  }
  const fileCopertina = join(lavoro, 'copertina.html');
  writeFileSync(fileCopertina, htmlCopertina);
  copertina = await fotografa(chrome, fileCopertina, 1600, 2560, 1, 'jpeg');
} finally {
  chrome.chiudi();
}
writeFileSync(uscitaCopertina, copertina);

// 3. Indici di navigazione.
const href = (c, v) => `${c.id}.xhtml${v ? `#${v.id}` : ''}`;
const navVoci = capitoli.map((c) => `<li><a href="${href(c)}">${esc(c.titolo)}</a>${c.voci.length ? `<ol>${c.voci.map((v) => `<li><a href="${href(c, v)}">${esc(v.testo)}</a></li>`).join('')}</ol>` : ''}</li>`).join('\n');
const nav = pagina('Indice', `<nav epub:type="toc" id="toc">
<h1>Indice</h1>
<ol>
<li><a href="frontespizio.xhtml">Frontespizio</a></li>
<li><a href="colophon.xhtml">Colophon</a></li>
${navVoci}
</ol>
</nav>
<nav epub:type="landmarks" hidden="hidden">
<h2>Punti di riferimento</h2>
<ol>
<li><a epub:type="titlepage" href="frontespizio.xhtml">Frontespizio</a></li>
<li><a epub:type="toc" href="nav.xhtml">Indice</a></li>
<li><a epub:type="bodymatter" href="${capitoli[0].id}.xhtml">Inizio</a></li>
</ol>
</nav>`);

let ordine = 0;
const punto = (c, v, livello) => {
  const n = ++ordine;
  return `<navPoint id="np${n}" playOrder="${n}"><navLabel><text>${esc(v ? v.testo : c.titolo)}</text></navLabel><content src="${href(c, v)}"/>`;
};
const ncx = `<?xml version="1.0" encoding="utf-8"?>
<ncx xmlns="http://www.daisy.org/z3986/2005/ncx/" version="2005-1" xml:lang="it">
<head>
<meta name="dtb:uid" content="${IDENTIFICATORE}"/>
<meta name="dtb:depth" content="2"/>
<meta name="dtb:totalPageCount" content="0"/>
<meta name="dtb:maxPageNumber" content="0"/>
</head>
<docTitle><text>${esc(TITOLO)}</text></docTitle>
<navMap>
${capitoli.map((c) => `${punto(c)}${c.voci.map((v) => `${punto(c, v)}</navPoint>`).join('')}</navPoint>`).join('\n')}
</navMap>
</ncx>
`;

// 4. Pacchetto.
const modificato = new Date().toISOString().replace(/\.\d+Z$/, 'Z');
const manifesto = [
  '<item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/>',
  '<item id="ncx" href="toc.ncx" media-type="application/x-dtbncx+xml"/>',
  '<item id="stile" href="stile.css" media-type="text/css"/>',
  '<item id="copertina-img" href="immagini/copertina.jpg" media-type="image/jpeg" properties="cover-image"/>',
  '<item id="frontespizio" href="frontespizio.xhtml" media-type="application/xhtml+xml"/>',
  '<item id="colophon" href="colophon.xhtml" media-type="application/xhtml+xml"/>',
  ...capitoli.map((c) => `<item id="${c.id}" href="${c.id}.xhtml" media-type="application/xhtml+xml"/>`),
  ...immaginiPng.map((im, n) => `<item id="img${n + 1}" href="immagini/${im.nome}" media-type="image/png"/>`),
].join('\n');
const opf = `<?xml version="1.0" encoding="utf-8"?>
<package xmlns="http://www.idpf.org/2007/opf" version="3.0" unique-identifier="id-libro" xml:lang="it" prefix="schema: http://schema.org/">
<metadata xmlns:dc="http://purl.org/dc/elements/1.1/">
<dc:identifier id="id-libro">${IDENTIFICATORE}</dc:identifier>
<dc:title id="titolo">${esc(TITOLO)}</dc:title>
<meta refines="#titolo" property="title-type">main</meta>
<dc:title id="sottotitolo">${esc(SOTTOTITOLO)}</dc:title>
<meta refines="#sottotitolo" property="title-type">subtitle</meta>
<dc:creator id="autore">${esc(AUTORE)}</dc:creator>
<meta refines="#autore" property="role" scheme="marc:relators">aut</meta>
<dc:language>it</dc:language>
<dc:publisher>${esc(AUTORE)}</dc:publisher>
<dc:rights>\u00a9 ${ANNO} ${esc(AUTORE)}. Testo e figure: CC BY-NC 4.0. Codice: GPL v3.0.</dc:rights>
<meta property="dcterms:modified">${modificato}</meta>
<meta name="cover" content="copertina-img"/>
<meta property="schema:accessMode">textual</meta>
<meta property="schema:accessMode">visual</meta>
<meta property="schema:accessModeSufficient">textual</meta>
<meta property="schema:accessibilityFeature">tableOfContents</meta>
<meta property="schema:accessibilityFeature">alternativeText</meta>
<meta property="schema:accessibilityFeature">readingOrder</meta>
<meta property="schema:accessibilityHazard">none</meta>
<meta property="schema:accessibilitySummary">Testo con indice navigabile, figure con testo alternativo e didascalia, tabelle con intestazioni.</meta>
</metadata>
<manifest>
${manifesto}
</manifest>
<spine toc="ncx">
<itemref idref="frontespizio"/>
<itemref idref="colophon"/>
<itemref idref="nav"/>
${capitoli.map((c) => `<itemref idref="${c.id}"/>`).join('\n')}
</spine>
</package>
`;

const contenitore = `<?xml version="1.0" encoding="utf-8"?>
<container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container">
<rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles>
</container>
`;

const testoFile = (s) => Buffer.from(s, 'utf8');
const voci = [
  { nome: 'mimetype', dati: testoFile('application/epub+zip'), comprimi: false },
  { nome: 'META-INF/container.xml', dati: testoFile(contenitore), comprimi: true },
  { nome: 'OEBPS/content.opf', dati: testoFile(opf), comprimi: true },
  { nome: 'OEBPS/nav.xhtml', dati: testoFile(nav), comprimi: true },
  { nome: 'OEBPS/toc.ncx', dati: testoFile(ncx), comprimi: true },
  { nome: 'OEBPS/stile.css', dati: testoFile(CSS.trimStart()), comprimi: true },
  { nome: 'OEBPS/frontespizio.xhtml', dati: testoFile(frontespizio()), comprimi: true },
  { nome: 'OEBPS/colophon.xhtml', dati: testoFile(colophon()), comprimi: true },
  ...capitoli.map((c) => ({ nome: `OEBPS/${c.id}.xhtml`, dati: testoFile(c.xhtml), comprimi: true })),
  { nome: 'OEBPS/immagini/copertina.jpg', dati: copertina, comprimi: false },
  ...immaginiPng.map((im) => ({ nome: `OEBPS/immagini/${im.nome}`, dati: im.dati, comprimi: false })),
];
const epub = zip(voci);
writeFileSync(uscitaEpub, epub);
rmSync(lavoro, { recursive: true, force: true });

console.log(`EPUB: ${uscitaEpub}`);
console.log(`Capitoli e appendici: ${capitoli.length}. Figure PNG: ${immaginiPng.length}. Dimensione: ${(epub.length / 1048576).toFixed(1)} MB.`);
console.log(`Copertina: ${uscitaCopertina} (1600 × 2560, JPEG, ${(copertina.length / 1024).toFixed(0)} kB).`);
if (avvisi.length) console.log(`Avvisi (${avvisi.length}):\n  ${[...new Set(avvisi)].join('\n  ')}`);
