# Registro delle modifiche

Una voce per versione, scritta per chi usa il pacchetto. La sezione "Da fare nelle applicazioni" dice che cosa deve fare chi aggiorna, anche quando la risposta è "niente".

## 1.4.0

### Aggiunto
- Componente `BarraSuperiore`, la testata dell'applicazione: il marchio (logo e nome, forniti dall'applicazione) come link alla pagina iniziale, e l'area della sessione con avatar, nome dell'utente ed Esci, oppure Accedi. Chiavi di testo nuove: `sessione.area`, `sessione.accedi`, `sessione.esci`.

### Modificato
- Nessuna modifica ai componenti esistenti.

### Da fare nelle applicazioni
- Niente. Il componente non gestisce l'accesso: l'applicazione gli passa l'utente collegato e decide che cosa fanno Accedi ed Esci.

## 1.3.0

### Aggiunto
- Componente `BarraLaterale`, la navigazione principale dell'applicazione: un `nav` con link veri, la voce della pagina attuale con `aria-current="page"`, e `onNaviga` per cambiare pagina con il router dell'applicazione. Chiave di testo nuova: `navigazione.principale`.

### Modificato
- Nessuna modifica ai componenti esistenti.

### Da fare nelle applicazioni
- Niente. Chi ha una navigazione propria può sostituirla con `BarraLaterale` (`components/barra-laterale/README.md` nel repository del design system).

## 1.2.0

### Aggiunto
- Tono `pericolo` per `Card`: la scheda di conferma di un'azione distruttiva. Il bordo usa il ruolo `border.danger`; il pulsante che esegue l'azione è `danger`.

### Modificato
- Nessuna modifica ai componenti esistenti. Chi non passa `tono` vede la stessa scheda di prima.

### Da fare nelle applicazioni
- Niente, a meno che la conferma di un'azione distruttiva sia costruita con un altro componente. In quel caso, valuta il tono `pericolo` di `Card`: è il modello di conferma del pacchetto (`docs/schermate-enterprise.md`).

## 1.1.0

### Aggiunto
- Componente `Paginazione`, per gli elenchi a pagine.
- Componente `Caricamento`, il segnaposto per le schermate che aspettano dati.
- Componente `Notifica`, con i toni `informativo` ed `errore`, per l'esito di un'azione.
- Componente `Dialogo`, la finestra di conferma per le azioni distruttive (tono `pericolo`).

### Modificato
- Nessuna modifica ai componenti esistenti.

### Da fare nelle applicazioni
- Niente. I componenti sono nuovi: le applicazioni che non li usano non cambiano.

## 1.0.0

Prima versione pubblicata. Contiene `Button`, `Input`, `Checkbox`, `Card`, `Grid`, `Table`, `ComboBox`, `Data`, i tipi e le funzioni di date (`src/date/iso.ts`) e di fusi orari (`src/date/fusi.ts`), i provider di lingua e di formato, e i fogli di stile dei token e dei componenti.
