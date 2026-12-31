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

  // Casella di spunta nell'intestazione di una colonna o di un gruppo: sceglie tutte le voci visibili.
  'selezione.tutti': 'Seleziona tutti',
  // Casella di esempio nelle storie: un'opzione indipendente di un filtro.
  'selezione.spediti': 'Includi gli ordini spediti',
  // Titolo di un gruppo di caselle, una per cliente.
  'selezione.clienti': 'Clienti da includere',

  // Stati di un ordine: compaiono nella tabella, nel filtro e nel dettaglio. Una o due parole.
  'stato.daConfermare': 'Da confermare',
  'stato.inPreparazione': 'In preparazione',
  'stato.spedito': 'Spedito',

  // Schermata di elenco degli ordini (example-app/enterprise.tsx). Titolo di pagina e titoli di sezione.
  'elenco.titolo': 'Ordini',
  'elenco.filtri': 'Filtri',
  'elenco.sezione': 'Elenco',
  // Campo di ricerca sopra la tabella: etichetta e suggerimento sotto il campo.
  'elenco.cerca': "Cerca per cliente o numero d'ordine",
  'elenco.cercaAiuto': 'Scrivi il nome del cliente o una parte del numero.',
  // Filtro a scelta multipla sullo stato: etichetta, suggerimento, elenco senza risultati.
  // "Stato" è anche l'intestazione della colonna.
  'elenco.stato': 'Stato',
  'elenco.statoAiuto': 'Nessuna scelta: mostra tutti gli stati.',
  'elenco.statoVuoto': 'Nessuno stato trovato.',
  // Didascalia della tabella: {n} è il numero di righe visibili.
  'elenco.didascalia': 'Ordini ({n})',
  // Intestazioni di colonna: un sostantivo.
  'elenco.colonnaCliente': 'Cliente',
  'elenco.colonnaTotale': 'Totale',
  // Nome accessibile del pulsante che apre il dettaglio: comincia con il testo visibile, il cliente.
  'elenco.apriDettaglio': "{cliente}: apri i dettagli dell'ordine {id}",
  // Azioni di gruppo sulle righe selezionate: {n} è quante righe tocca l'azione.
  'elenco.segnaSpediti': 'Segna come spediti ({n})',
  'elenco.eliminaSelezionati': 'Elimina i selezionati ({n})',
  // Card di conferma prima di eliminare: titolo, testo e pulsante che dice che cosa elimina.
  'elenco.confermaTitolo': "Confermi l'eliminazione?",
  'elenco.confermaTesto.one': "Verrà eliminato {n} ordine selezionato. L'azione non si può annullare.",
  'elenco.confermaTesto.other': "Verranno eliminati {n} ordini selezionati. L'azione non si può annullare.",
  'elenco.confermaElimina.one': 'Elimina {n} ordine',
  'elenco.confermaElimina.other': 'Elimina {n} ordini',
  // Messaggi di esito, letti dal lettore di schermo nella regione di stato. Una frase con il punto.
  'elenco.spediti.one': '{n} ordine segnato come spedito.',
  'elenco.spediti.other': '{n} ordini segnati come spediti.',
  'elenco.eliminati.one': '{n} ordine eliminato.',
  'elenco.eliminati.other': '{n} ordini eliminati.',
  // Messaggio di errore nella notifica dell'elenco: dice che cosa non è successo e che cosa fare.
  'elenco.eliminazioneFallita': "L'eliminazione non è riuscita. Controlla la connessione e riprova.",
  // Esito di un filtro, letto dal lettore di schermo nella regione di stato: quanti ordini restano.
  'elenco.risultati.one': '{n} ordine trovato.',
  'elenco.risultati.other': '{n} ordini trovati.',
  // Stato vuoto: i filtri non trovano ordini. Titolo della card, spiegazione, pulsante per uscirne.
  'elenco.vuotoTitolo': 'Nessun ordine corrisponde ai filtri',
  'elenco.vuotoTesto': 'Cambia la ricerca o rimuovi gli stati scelti.',
  'elenco.rimuoviFiltri': 'Rimuovi i filtri',

  // Pannello di dettaglio accanto all'elenco: titolo, righe con il valore, pulsante, testo senza scelta.
  'dettaglio.titolo': 'Dettaglio ordine',
  'dettaglio.ordine': 'Ordine {id}',
  'dettaglio.cliente': 'Cliente: {cliente}',
  'dettaglio.stato': 'Stato: {stato}',
  'dettaglio.totale': 'Totale: {totale}',
  'dettaglio.chiudi': 'Chiudi dettaglio',
  'dettaglio.vuoto': 'Scegli un cliente dalla tabella per vederne il dettaglio.',
  // Navigazione tra le pagine di un elenco. Il nome del blocco è letto dal lettore di schermo.
  'paginazione.navigazione': 'Paginazione',
  // Pulsante che porta alla pagina precedente. Una parola.
  'paginazione.precedente': 'Precedente',
  // Pulsante che porta alla pagina successiva. Una parola.
  'paginazione.successiva': 'Successiva',
  // Stato accanto ai pulsanti: {n} è la pagina attuale, {totale} il numero di pagine.
  'paginazione.stato': 'Pagina {n} di {totale}',
  // Segnaposto mentre una schermata carica i dati. Letto dal lettore di schermo. Una frase breve.
  'caricamento.testo': 'Caricamento in corso…',
  // Nome della navigazione principale dell'applicazione (barra laterale). Letto dal lettore di schermo.
  'navigazione.principale': 'Navigazione principale',
  // Nome dell'area della sessione nella barra superiore (avatar, nome, Accedi o Esci). Letto dal lettore di schermo.
  'sessione.area': 'Account',
  // Pulsante della barra superiore per entrare nell'applicazione. Un verbo.
  'sessione.accedi': 'Accedi',
  // Pulsante della barra superiore per uscire dall'applicazione. Un verbo.
  'sessione.esci': 'Esci',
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

  'selezione.tutti': 'Select all',
  'selezione.spediti': 'Include shipped orders',
  'selezione.clienti': 'Customers to include',

  'stato.daConfermare': 'To be confirmed',
  'stato.inPreparazione': 'In preparation',
  'stato.spedito': 'Shipped',

  'elenco.titolo': 'Orders',
  'elenco.filtri': 'Filters',
  'elenco.sezione': 'List',
  'elenco.cerca': 'Search by customer or order number',
  'elenco.cercaAiuto': 'Type the customer name or part of the number.',
  'elenco.stato': 'Status',
  'elenco.statoAiuto': 'No selection: shows all statuses.',
  'elenco.statoVuoto': 'No status found.',
  'elenco.didascalia': 'Orders ({n})',
  'elenco.colonnaCliente': 'Customer',
  'elenco.colonnaTotale': 'Total',
  'elenco.apriDettaglio': '{cliente}: open the details of order {id}',
  'elenco.segnaSpediti': 'Mark as shipped ({n})',
  'elenco.eliminaSelezionati': 'Delete selected ({n})',
  'elenco.confermaTitolo': 'Confirm deletion?',
  'elenco.confermaTesto.one': '{n} selected order will be deleted. This cannot be undone.',
  'elenco.confermaTesto.other': '{n} selected orders will be deleted. This cannot be undone.',
  'elenco.confermaElimina.one': 'Delete {n} order',
  'elenco.confermaElimina.other': 'Delete {n} orders',
  'elenco.spediti.one': '{n} order marked as shipped.',
  'elenco.spediti.other': '{n} orders marked as shipped.',
  'elenco.eliminati.one': '{n} order deleted.',
  'elenco.eliminati.other': '{n} orders deleted.',
  'elenco.eliminazioneFallita': 'The deletion failed. Check your connection and try again.',
  'elenco.risultati.one': '{n} order found.',
  'elenco.risultati.other': '{n} orders found.',
  'elenco.vuotoTitolo': 'No orders match the filters',
  'elenco.vuotoTesto': 'Change the search or remove the selected statuses.',
  'elenco.rimuoviFiltri': 'Remove filters',

  'dettaglio.titolo': 'Order details',
  'dettaglio.ordine': 'Order {id}',
  'dettaglio.cliente': 'Customer: {cliente}',
  'dettaglio.stato': 'Status: {stato}',
  'dettaglio.totale': 'Total: {totale}',
  'dettaglio.chiudi': 'Close details',
  'dettaglio.vuoto': 'Choose a customer from the table to see the details.',
  'paginazione.navigazione': 'Pagination',
  'paginazione.precedente': 'Previous',
  'paginazione.successiva': 'Next',
  'paginazione.stato': 'Page {n} of {totale}',
  'caricamento.testo': 'Loading…',
  'navigazione.principale': 'Main navigation',
  'sessione.area': 'Account',
  'sessione.accedi': 'Sign in',
  'sessione.esci': 'Sign out',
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

  'selezione.tutti': 'Alle auswählen',
  'selezione.spediti': 'Versandte Bestellungen einschließen',
  'selezione.clienti': 'Einzubeziehende Kunden',

  'stato.daConfermare': 'Zu bestätigen',
  'stato.inPreparazione': 'In Vorbereitung',
  'stato.spedito': 'Versandt',

  'elenco.titolo': 'Bestellungen',
  'elenco.filtri': 'Filter',
  'elenco.sezione': 'Liste',
  'elenco.cerca': 'Nach Kunde oder Bestellnummer suchen',
  'elenco.cercaAiuto': 'Geben Sie den Kundennamen oder einen Teil der Nummer ein.',
  'elenco.stato': 'Status',
  'elenco.statoAiuto': 'Keine Auswahl: zeigt alle Status.',
  'elenco.statoVuoto': 'Kein Status gefunden.',
  'elenco.didascalia': 'Bestellungen ({n})',
  'elenco.colonnaCliente': 'Kunde',
  'elenco.colonnaTotale': 'Gesamt',
  'elenco.apriDettaglio': '{cliente}: Details der Bestellung {id} öffnen',
  'elenco.segnaSpediti': 'Als versandt markieren ({n})',
  'elenco.eliminaSelezionati': 'Ausgewählte löschen ({n})',
  'elenco.confermaTitolo': 'Löschen bestätigen?',
  'elenco.confermaTesto.one': '{n} ausgewählte Bestellung wird gelöscht. Das lässt sich nicht rückgängig machen.',
  'elenco.confermaTesto.other': '{n} ausgewählte Bestellungen werden gelöscht. Das lässt sich nicht rückgängig machen.',
  'elenco.confermaElimina.one': '{n} Bestellung löschen',
  'elenco.confermaElimina.other': '{n} Bestellungen löschen',
  'elenco.spediti.one': '{n} Bestellung als versandt markiert.',
  'elenco.spediti.other': '{n} Bestellungen als versandt markiert.',
  'elenco.eliminati.one': '{n} Bestellung gelöscht.',
  'elenco.eliminati.other': '{n} Bestellungen gelöscht.',
  'elenco.eliminazioneFallita': 'Das Löschen ist fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
  'elenco.risultati.one': '{n} Bestellung gefunden.',
  'elenco.risultati.other': '{n} Bestellungen gefunden.',
  'elenco.vuotoTitolo': 'Keine Bestellung entspricht den Filtern',
  'elenco.vuotoTesto': 'Ändern Sie die Suche oder entfernen Sie die gewählten Status.',
  'elenco.rimuoviFiltri': 'Filter entfernen',

  'dettaglio.titolo': 'Bestelldetails',
  'dettaglio.ordine': 'Bestellung {id}',
  'dettaglio.cliente': 'Kunde: {cliente}',
  'dettaglio.stato': 'Status: {stato}',
  'dettaglio.totale': 'Gesamt: {totale}',
  'dettaglio.chiudi': 'Details schließen',
  'dettaglio.vuoto': 'Wählen Sie einen Kunden in der Tabelle, um die Details zu sehen.',
  'paginazione.navigazione': 'Seitennummerierung',
  'paginazione.precedente': 'Zurück',
  'paginazione.successiva': 'Weiter',
  'paginazione.stato': 'Seite {n} von {totale}',
  'caricamento.testo': 'Wird geladen …',
  'navigazione.principale': 'Hauptnavigation',
  'sessione.area': 'Konto',
  'sessione.accedi': 'Anmelden',
  'sessione.esci': 'Abmelden',
};
