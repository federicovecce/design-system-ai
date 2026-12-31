// Validazione di un ordine: uno schema solo, usato dal form e dalle prove.
// I messaggi d'errore sono chiavi di testo (passo C10): il form le traduce, qui non c'è nessun testo.
import { z } from 'zod';
import { parseDataIso } from '@federicovecce/design-system';
import { STATI_ORDINE } from './stati.ts';

export const schemaOrdine = z
  .object({
    cliente: z.string().trim().min(1, { error: 'form.errore.clienteVuoto' }),
    stato: z.enum(STATI_ORDINE, { error: 'form.errore.statoVuoto' }),
    totale: z
      .number({ error: 'form.errore.totaleNonValido' })
      .positive({ error: 'form.errore.totaleNonPositivo' }),
    scadenza: z.string().refine((s) => parseDataIso(s) !== null, { error: 'form.errore.scadenzaNonValida' }),
    dataSpedizione: z.string().optional(),
  })
  .superRefine((ordine, ctx) => {
    // Il campo di spedizione dipende dallo stato: serve solo per un ordine spedito.
    if (ordine.stato === 'spedito') {
      if (!ordine.dataSpedizione || parseDataIso(ordine.dataSpedizione) === null) {
        ctx.addIssue({
          code: 'custom',
          path: ['dataSpedizione'],
          message: 'form.errore.dataSpedizioneObbligatoria',
        });
      }
    }
  });

export type BozzaOrdine = z.infer<typeof schemaOrdine>;
