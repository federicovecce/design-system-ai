# Registro delle modifiche

Una voce per versione, scritta per chi usa il pacchetto. La sezione "Da fare nelle applicazioni" dice che cosa deve fare chi aggiorna, anche quando la risposta è "niente".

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
