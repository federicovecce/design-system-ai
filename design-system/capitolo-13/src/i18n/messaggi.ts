// Testi dell'interfaccia, una lista per lingua. La lingua di partenza è l'italiano:
// tutte le altre lingue devono avere le stesse chiavi e le stesse variabili, altrimenti non compilano
// (per le chiavi) o non passano `npm run check:i18n` (per le variabili).
//
// Convenzione dei nomi: `ruolo.nome`, come per i token. Il nome dice a cosa serve il testo,
// non che cosa dice: `azione.salva`, non `pulsante.salva-ora`.
//
// Una variabile è scritta tra graffe: `{n}`. Il plurale usa due chiavi: `.one` e `.other`.
//
// Il commento sopra una chiave è il suo contesto: dove compare il testo, chi lo legge, quanto può
// essere lungo. Lo legge chi traduce, persona o AI. I termini fissi stanno in `glossario.md`.

export const it = {
  // Campo data del modulo: messaggio sotto il campo quando la data non si legge. Vale per una data
  // che non esiste (31/02), per un formato diverso e per l'anno a due cifre (13/12/26): per questo
  // non dice "che esiste" ma "valida". {esempio} è una data già nel formato dell'utente.
  'campo.dataErrore': "Scrivi una data valida, con l'anno a quattro cifre, per esempio {esempio}.",
  // Pulsanti di azione. Verbo all'infinito, una o due parole.
  'azione.salva': 'Salva',
  // Pulsante secondario accanto a "Salva": abbandona le modifiche, non annulla un ordine.
  'azione.annulla': 'Annulla',
  // Pulsante di pericolo: cancella in modo definitivo l'elemento selezionato.
  'azione.elimina': 'Elimina',
  // Pulsante con sola icona: chiude un pannello o una finestra, non un ordine.
  // Il testo diventa aria-label: lo legge il lettore di schermo. Massimo 12 caratteri.
  'azione.chiudi': 'Chiudi',
  // Testo di prova per il layout: il pulsante più lungo che il prodotto può avere.
  'azione.testoLungo': 'Invia la richiesta di rimborso al servizio clienti',

  // Etichette di un riepilogo: un sostantivo, senza due punti.
  'formato.ordini': 'Ordini',
  'formato.data': 'Data',
  'formato.importo': 'Importo',
  // Etichette della scheda di esempio dei formati: un sostantivo ciascuna, senza due punti.
  'formato.numero': 'Numero',
  'formato.ora': 'Ora',
  'formato.percentuale': 'Percentuale',
  'formato.relativo': 'Tempo relativo',
  'formato.letto': 'Numero letto dall\'input',

  // Campo email del modulo d'ordine: etichetta, suggerimento sotto il campo, errore di formato.
  'campo.email': 'Email',
  'campo.emailAiuto': "Ti scriviamo solo per l'ordine.",
  'campo.emailErrore': "Manca la @ nell'indirizzo.",

  // Riepilogo degli ordini non ancora chiusi. {n} è il numero, già formattato.
  'ordini.one': '{n} ordine aperto',
  'ordini.other': '{n} ordini aperti',
};

// Le chiavi le decide l'italiano.
export type Testi = typeof it;

// Il nome base di un plurale: ogni chiave `base.other` produce `base`.
type BasePlurale = { [K in keyof Testi]: K extends `${infer Base}.other` ? Base : never }[keyof Testi];

// Il tipo di ogni altra lingua: tutte le chiavi dell'italiano, obbligatorie, e nessun'altra.
// L'unica eccezione sono le forme del plurale che l'italiano non scrive e altre lingue sì
// (per esempio `ordini.few` e `ordini.many` in russo): sono ammesse, e facoltative.
export type Dizionario = Testi & { [K in `${BasePlurale}.${'zero' | 'two' | 'few' | 'many'}`]?: string };

export const en: Dizionario = {
  'campo.dataErrore': 'Enter a valid date with a four-digit year, for example {esempio}.',
  'azione.salva': 'Save',
  'azione.annulla': 'Cancel',
  'azione.elimina': 'Delete',
  'azione.chiudi': 'Close',
  'azione.testoLungo': 'Send the refund request to customer service',
  'formato.ordini': 'Orders',
  'formato.data': 'Date',
  'formato.importo': 'Amount',
  'formato.numero': 'Number',
  'formato.ora': 'Time',
  'formato.percentuale': 'Percentage',
  'formato.relativo': 'Relative time',
  'formato.letto': 'Number read from the input',

  'campo.email': 'Email',
  'campo.emailAiuto': 'We only write to you about your order.',
  'campo.emailErrore': 'The @ is missing from the address.',

  'ordini.one': '{n} open order',
  'ordini.other': '{n} open orders',
};

export const de: Dizionario = {
  'campo.dataErrore': 'Geben Sie ein gültiges Datum mit vierstelliger Jahreszahl ein, zum Beispiel {esempio}.',
  'azione.salva': 'Speichern',
  'azione.annulla': 'Abbrechen',
  'azione.elimina': 'Löschen',
  'azione.chiudi': 'Schließen',
  'azione.testoLungo': 'Rückerstattungsantrag an den Kundenservice senden',
  'formato.ordini': 'Bestellungen',
  'formato.data': 'Datum',
  'formato.importo': 'Betrag',
  'formato.numero': 'Zahl',
  'formato.ora': 'Uhrzeit',
  'formato.percentuale': 'Prozent',
  'formato.relativo': 'Relative Zeit',
  'formato.letto': 'Aus der Eingabe gelesene Zahl',

  'campo.email': 'E-Mail',
  'campo.emailAiuto': 'Wir schreiben Ihnen nur wegen der Bestellung.',
  'campo.emailErrore': 'In der Adresse fehlt das @-Zeichen.',

  'ordini.one': '{n} offene Bestellung',
  'ordini.other': '{n} offene Bestellungen',
};
