// Prove del riduttore della richiesta (passo C6). Si eseguono con: npm run test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { riduci, type Stato } from '../src/dati/richiesta.ts';

test('un nuovo caricamento non mostra i dati precedenti', () => {
  let stato: Stato<string[]> = riduci({ stato: 'in_corso' }, { tipo: 'riuscita', dati: ['O-1001'] });
  assert.deepEqual(stato, { stato: 'riuscita', dati: ['O-1001'] });
  stato = riduci(stato, { tipo: 'avvia' });
  assert.equal(stato.stato, 'in_corso');
  assert.equal('dati' in stato, false);
});

test('dopo un errore, il nuovo tentativo torna in corso', () => {
  let stato: Stato<string[]> = riduci({ stato: 'in_corso' }, { tipo: 'fallita' });
  assert.equal(stato.stato, 'fallita');
  stato = riduci(stato, { tipo: 'avvia' });
  assert.equal(stato.stato, 'in_corso');
});

test('una risposta riuscita porta i dati', () => {
  const stato = riduci<string[]>({ stato: 'in_corso' }, { tipo: 'riuscita', dati: [] });
  assert.deepEqual(stato, { stato: 'riuscita', dati: [] });
});
