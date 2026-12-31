// Copertina KDP del cartaceo: retro + dorso + fronte in un solo PDF, con abbondanza.
// Uso, dalla radice del repository:  node stampa/genera-copertina.mjs [pagine] [--lingua it|en|de|es|fr]   (nero su carta bianca)
// Senza [pagine] il numero si legge dal PDF dell'interno della stessa lingua: va generato prima con genera-pdf.mjs.
// Risultato: stampa/design-system-ai-copertina.pdf (italiano) o stampa/<lingua>/design-system-ai-<lingua>-cover.pdf,
// misure del calcolatore copertina di KDP per 6,69 × 9,61 pollici. Testi di ogni lingua: stampa/lingue.mjs.
import { writeFileSync, mkdtempSync, rmSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { spawnSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { lingua } from './lingue.mjs';

const L = lingua();
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
function pagineDelPdf(file) {
  if (!existsSync(file)) throw new Error(`Manca ${file}: generalo con genera-pdf.mjs o passa il numero di pagine.`);
  return (readFileSync(file, 'latin1').match(/\/Type\s*\/Page(?![s\w])/g) || []).length;
}
const pagine = L.argomenti.length ? Number(L.argomenti[0]) : pagineDelPdf(L.file.interno);
if (!Number.isInteger(pagine) || pagine < 24) throw new Error(`Numero di pagine non valido: ${pagine}`);
const POLLICE = 25.4;
const abb = 0.125 * POLLICE;               // abbondanza 3,175 mm
const rifW = 6.69 * POLLICE;               // 169,93 mm
const rifH = 9.61 * POLLICE;               // 244,09 mm
const dorso = pagine * 0.002252 * POLLICE; // carta bianca
const W = abb * 2 + rifW * 2 + dorso;
const H = abb * 2 + rifH;
const mm = (v) => `${v.toFixed(3)}mm`;

const retroX = abb, dorsoX = abb + rifW, fronteX = abb + rifW + dorso;
const sicuro = 9; // margine di sicurezza dal taglio, in mm (KDP chiede almeno 3,2)

// Campioni dei token (brand e slate del design system del libro).
const campioni = ['#e6f2f3', '#b9dcdf', '#7fbfc5', '#3f949c', '#1f6f78', '#185a62', '#cbd5e1', '#64748b', '#334155'];

const html = `<!doctype html><html lang="${L.codice}"><head><meta charset="utf-8"><style>
@page { size: ${mm(W)} ${mm(H)}; margin: 0; }
* { box-sizing: border-box; margin: 0; padding: 0; }
html, body { width: ${mm(W)}; height: ${mm(H)}; }
body { position: relative; background: #0f172a; color: #f8fafc; font-family: 'Segoe UI', sans-serif;
  -webkit-print-color-adjust: exact; print-color-adjust: exact; overflow: hidden; }
.box { position: absolute; }
.fronte { left: ${mm(fronteX)}; top: ${mm(abb)}; width: ${mm(rifW)}; height: ${mm(rifH)}; }
.retro  { left: ${mm(retroX)};  top: ${mm(abb)}; width: ${mm(rifW)}; height: ${mm(rifH)}; }
.dorso  { left: ${mm(dorsoX)};  top: 0; width: ${mm(dorso)}; height: ${mm(H)}; background: #185a62; }
.fascia { position: absolute; left: ${mm(fronteX)}; top: 0; width: ${mm(rifW + abb)}; height: ${mm(abb + 92)}; background: #1f6f78; }
.griglia { position: absolute; left: ${mm(sicuro)}; top: ${mm(sicuro + 4)}; display: grid;
  grid-template-columns: repeat(9, 12.5mm); gap: 2.6mm; }
.griglia div { height: 12.5mm; border-radius: 2.2mm; box-shadow: inset 0 0 0 0.5mm rgba(248,250,252,.35); }
.griglia .t { font: 600 6.4pt/1 'Cascadia Mono', Consolas, monospace; color: #e2e8f0; background: none; height: auto; }
.titolo { position: absolute; left: ${mm(sicuro)}; right: ${mm(sicuro)}; top: 104mm;
  font: 700 33pt/1.08 'Segoe UI', sans-serif; letter-spacing: -0.3pt; }
.titolo em { font-style: normal; color: #7fbfc5; }
.sotto { position: absolute; left: ${mm(sicuro)}; right: ${mm(sicuro + 14)}; top: 166mm;
  font: 12pt/1.45 Georgia, serif; color: #cbd5e1; }
.autore { position: absolute; left: ${mm(sicuro)}; bottom: ${mm(sicuro + 2)}; font: 600 15pt 'Segoe UI', sans-serif; }
.codice { position: absolute; right: ${mm(sicuro)}; bottom: ${mm(sicuro + 3)}; font: 7.5pt 'Cascadia Mono', Consolas, monospace; color: #64748b; text-align: right; line-height: 1.5; }
.retro .testo { position: absolute; left: ${mm(sicuro + 3)}; right: ${mm(sicuro + 3)}; top: ${mm(sicuro + 12)};
  font: 10pt/1.5 Georgia, serif; color: #e2e8f0; }
.retro .testo p { margin-bottom: 3.6mm; }
.retro .testo .apre { font: 600 14pt/1.3 'Segoe UI', sans-serif; color: #f8fafc; margin-bottom: 6mm; }
.retro .repo { position: absolute; left: ${mm(sicuro + 3)}; bottom: ${mm(sicuro + 4)}; font: 8.5pt 'Segoe UI', sans-serif; color: #94a3b8; line-height: 1.5; }
.retro .repo b { color: #7fbfc5; font-weight: 600; }
.dorso .scritta { position: absolute; left: 50%; top: 50%; width: ${mm(rifH - 30)};
  transform: translate(-50%, -50%) rotate(90deg); display: flex; justify-content: space-between; align-items: center;
  font: 600 12pt 'Segoe UI', sans-serif; white-space: nowrap; }
.dorso .scritta span + span { font-weight: 400; font-size: 10.5pt; color: #cbd5e1; }
</style></head><body>
<div class="fascia"></div>
<div class="box fronte">
  <div class="griglia">
    ${campioni.map((c) => `<div style="background:${c}"></div>`).join('')}
  </div>
  <div class="titolo">${L.copertina.titolo}</div>
  <div class="sotto">${esc(L.sottotitolo)}</div>
  <div class="autore">${esc(L.autore)}</div>
</div>
<div class="box dorso"><div class="scritta"><span>${esc(L.titolo)}</span><span>${esc(L.autore)}</span></div></div>
<div class="box retro">
  <div class="testo">
    <p class="apre">${esc(L.copertina.apre)}</p>
${L.copertina.retro.map((p) => `    <p>${esc(p)}</p>`).join('\n')}
  </div>
  <div class="repo">${esc(L.copertina.repository)}<br><b>${esc(L.indirizzoCodice)}</b></div>
</div>
<script>
// Un titolo tradotto più lungo dell'originale si rimpicciolisce finché ogni riga sta nella larghezza.
const t = document.querySelector('.titolo');
t.style.whiteSpace = 'nowrap';
let pt = 33;
while (t.scrollWidth > t.clientWidth && pt > 20) t.style.fontSize = (pt -= 0.5) + 'pt';
t.style.whiteSpace = '';
</script>
</body></html>`;

const lavoro = mkdtempSync(join(tmpdir(), 'copertina-'));
const fileHtml = join(lavoro, 'copertina.html');
writeFileSync(fileHtml, html);
const uscita = L.file.copertina;
mkdirSync(L.uscite, { recursive: true });
const r = spawnSync('C:/Program Files/Google/Chrome/Application/chrome.exe', [
  '--headless=new', '--no-first-run', `--user-data-dir=${join(lavoro, 'profilo')}`,
  '--no-pdf-header-footer', `--print-to-pdf=${uscita}`, pathToFileURL(fileHtml).href,
], { stdio: 'inherit' });
rmSync(lavoro, { recursive: true, force: true });
console.log(`Pagine interno: ${pagine}. Dorso ${dorso.toFixed(2)} mm. Copertina ${W.toFixed(2)} × ${H.toFixed(2)} mm. Uscita: ${uscita} (Chrome ${r.status})`);
