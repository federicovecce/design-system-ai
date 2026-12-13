// Testi dell'interfaccia, una lista per lingua. La lingua di partenza è l'italiano:
// tutte le altre lingue devono avere le stesse chiavi e le stesse variabili, altrimenti non compilano
// (per le chiavi) o non passano `npm run check:i18n` (per le variabili).
//
// Convenzione dei nomi: `ruolo.nome`, come per i token. Il nome dice a cosa serve il testo,
// non che cosa dice: `azione.salva`, non `pulsante.salva-ora`.
//
// Una variabile è scritta tra graffe: `{n}`. Il plurale usa due chiavi: `.one` e `.other`.

export const it = {
  'azione.salva': 'Salva',
  'azione.annulla': 'Annulla',
  'azione.elimina': 'Elimina',
  'azione.chiudi': 'Chiudi',
  'azione.testoLungo': 'Invia la richiesta di rimborso al servizio clienti',
  'formato.ordini': 'Ordini',
  'formato.data': 'Data',
  'formato.importo': 'Importo',

  'campo.email': 'Email',
  'campo.emailAiuto': "Ti scriviamo solo per l'ordine.",
  'campo.emailErrore': "Manca la @ nell'indirizzo.",

  'ordini.one': '{n} ordine aperto',
  'ordini.other': '{n} ordini aperti',
};

export type Dizionario = typeof it;

export const en: Dizionario = {
  'azione.salva': 'Save',
  'azione.annulla': 'Cancel',
  'azione.elimina': 'Delete',
  'azione.chiudi': 'Close',
  'azione.testoLungo': 'Send the refund request to customer service',
  'formato.ordini': 'Orders',
  'formato.data': 'Date',
  'formato.importo': 'Amount',

  'campo.email': 'Email',
  'campo.emailAiuto': 'We only write to you about your order.',
  'campo.emailErrore': 'The @ is missing from the address.',

  'ordini.one': '{n} open order',
  'ordini.other': '{n} open orders',
};

export const de: Dizionario = {
  'azione.salva': 'Speichern',
  'azione.annulla': 'Abbrechen',
  'azione.elimina': 'Löschen',
  'azione.chiudi': 'Schließen',
  'azione.testoLungo': 'Rückerstattungsantrag an den Kundenservice senden',
  'formato.ordini': 'Bestellungen',
  'formato.data': 'Datum',
  'formato.importo': 'Betrag',

  'campo.email': 'E-Mail',
  'campo.emailAiuto': 'Wir schreiben Ihnen nur wegen der Bestellung.',
  'campo.emailErrore': 'Im Adressfeld fehlt das @-Zeichen.',

  'ordini.one': '{n} offene Bestellung',
  'ordini.other': '{n} offene Bestellungen',
};
