// Prove dei filtri dell'elenco (passo C9). Si eseguono con: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { leggiFiltri, scriviFiltri, applicaFiltri, paginaDi } from '../src/dati/filtri.ts';
import { leggiOrdine } from '../src/dati/confine.ts';

const ordini = [
  { id: 'O-1001', cliente: 'Rossi', stato: 'da_confermare', totale: 1, scadenza: '2026-12-31', creato: '2026-12-14T09:30:00Z' },
  { id: 'O-1002', cliente: 'Bianchi', stato: 'spedito', totale: 2, scadenza: '2027-01-01', creato: '2026-12-14T09:30:00Z' },
  { id: 'O-1003', cliente: 'Müller', stato: 'in_preparazione', totale: 3, scadenza: '2027-01-02', creato: '2026-12-14T09:30:00Z' },
].map(leggiOrdine);

test('l\'indirizzo si legge e si scrive in forma stabile', () => {
  const f = leggiFiltri(new URLSearchParams('q=ros&stato=spedito,spedito,inventato&pagina=2'));
  assert.deepEqual(f, { q: 'ros', stati: ['spedito'], pagina: 2 });
  assert.equal(scriviFiltri(f).toString(), 'q=ros&stato=spedito&pagina=2');
  assert.equal(scriviFiltri(leggiFiltri(new URLSearchParams())).toString(), '');
});

test('una pagina non valida torna alla prima', () => {
  assert.equal(leggiFiltri(new URLSearchParams('pagina=0')).pagina, 1);
  assert.equal(leggiFiltri(new URLSearchParams('pagina=abc')).pagina, 1);
});

test('la ricerca ignora maiuscole e accenti', () => {
  const trovati = applicaFiltri(ordini, leggiFiltri(new URLSearchParams('q=MULLER')));
  assert.deepEqual(trovati.map((o) => o.id), ['O-1003']);
});

test('la ricerca trova anche il numero d\'ordine', () => {
  assert.deepEqual(applicaFiltri(ordini, leggiFiltri(new URLSearchParams('q=1002'))).map((o) => o.id), ['O-1002']);
});

test('il filtro sullo stato tiene solo gli stati scelti', () => {
  const f = leggiFiltri(new URLSearchParams('stato=da_confermare,spedito'));
  assert.deepEqual(applicaFiltri(ordini, f).map((o) => o.id), ['O-1001', 'O-1002']);
});

test('una pagina oltre l\'ultima mostra l\'ultima pagina', () => {
  const p = paginaDi(ordini, 9, 2);
  assert.equal(p.pagina, 2);
  assert.equal(p.pagineTotali, 2);
  assert.deepEqual(p.voci.map((o) => o.id), ['O-1003']);
});
