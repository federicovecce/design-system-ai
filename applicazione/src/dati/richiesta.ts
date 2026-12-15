// Stato di una richiesta: in corso, riuscita, fallita. Il riduttore non ha React:
// si prova da solo in scripts/richiesta.test.ts.
// Un nuovo caricamento cancella i dati precedenti: non si mostrano come nuovi.

export type Stato<T> =
  | { stato: 'in_corso' }
  | { stato: 'riuscita'; dati: T }
  | { stato: 'fallita' };

export type Azione<T> =
  | { tipo: 'avvia' }
  | { tipo: 'riuscita'; dati: T }
  | { tipo: 'fallita' };

export function riduci<T>(_precedente: Stato<T>, azione: Azione<T>): Stato<T> {
  switch (azione.tipo) {
    case 'avvia':
      return { stato: 'in_corso' };
    case 'riuscita':
      return { stato: 'riuscita', dati: azione.dati };
    case 'fallita':
      return { stato: 'fallita' };
  }
}
