// Lettura delle preferenze salvate nel browser (passo C12). Il modulo non usa React né il
// pacchetto, così le prove girano in Node. Un valore mancante o non ammesso torna a quello
// predefinito: una chiave sbagliata non blocca le altre.

export type Scelta = {
  lingua: string;
  regione: string;
  ora: string;
  fuso: string;
  tema: string;
};

export type Ammesse = { [K in keyof Scelta]: readonly string[] };

export function leggiScelta(testo: string | null, predefinita: Scelta, ammesse: Ammesse): Scelta {
  const scelta: Scelta = { ...predefinita };
  if (testo === null) return scelta;

  let grezza: unknown;
  try {
    grezza = JSON.parse(testo);
  } catch {
    return scelta;
  }
  if (typeof grezza !== 'object' || grezza === null) return scelta;

  const dati = grezza as Record<string, unknown>;
  for (const chiave of Object.keys(predefinita) as (keyof Scelta)[]) {
    const valore = dati[chiave];
    if (typeof valore === 'string' && ammesse[chiave].includes(valore)) {
      scelta[chiave] = valore;
    }
  }
  return scelta;
}
