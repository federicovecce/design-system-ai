# Registro delle modifiche

Una voce per versione, scritta per chi usa il pacchetto. La sezione "Da fare nelle applicazioni" dice che cosa deve fare chi aggiorna, anche quando la risposta è "niente".

## 1.1.0

I componenti che mancavano alle schermate di un'applicazione intera: elenchi a pagine, attese, esiti, conferme distruttive, navigazione e testata.

### Aggiunto
- Componente `Paginazione`, per gli elenchi a pagine.
- Componente `Caricamento`, il segnaposto per le schermate che aspettano dati.
- Componente `Notifica`, con i toni `informativo` ed `errore`, per l'esito di un'azione e per l'errore di caricamento. Il testo è facoltativo: la pagina tiene la notifica sempre presente, vuota, e le dà il testo quando arriva l'esito, così il lettore di schermo lo legge.
- Tono `pericolo` per `Card`: la conferma di un'azione distruttiva, nella pagina. Il bordo usa il ruolo `border.danger`; il pulsante che esegue l'azione è `danger`.
- Componente `BarraLaterale`, la navigazione principale: un `nav` con link veri, la voce della pagina attuale con `aria-current="page"`, e `onNaviga` per cambiare pagina con il router dell'applicazione.
- Componente `BarraSuperiore`, la testata: il marchio (logo e nome, forniti dall'applicazione) come link alla pagina iniziale, e l'area della sessione con avatar, nome dell'utente ed Esci, oppure Accedi.
- Chiavi di testo nuove: `paginazione.*`, `caricamento.testo`, `navigazione.principale`, `sessione.area`, `sessione.accedi`, `sessione.esci`, e `elenco.eliminazioneFallita` per l'esempio di errore della notifica.

### Modificato
- Nessuna proprietà dei componenti esistenti cambia. Chi non passa `tono` a `Card` vede la stessa scheda di prima.

### Corretto
- `Table`: `aria-sort` solo sulla colonna ordinata, come chiede ARIA. Prima le altre colonne avevano `aria-sort="none"`.
- `Data` con `tipo="locale"`: un'ora che nel fuso del browser cade nel salto dell'ora legale si mostra com'è scritta, con il nuovo formattatore `dataOraLocale`. Prima le 02:30 diventavano le 03:30.
- `ComboBox`: il passaggio del mouse evidenzia l'opzione, come le frecce.
- Tema chiaro: `color-scheme: light`, così i controlli nativi restano chiari anche con il sistema operativo scuro.

### Da fare nelle applicazioni
- Niente. I componenti e il tono sono nuovi: le applicazioni che non li usano non cambiano.

## 1.0.0

Prima versione pubblicata. Contiene `Button`, `Input`, `Checkbox`, `Card`, `Grid`, `Table`, `ComboBox`, `Data`, i tipi e le funzioni di date (`src/date/iso.ts`) e di fusi orari (`src/date/fusi.ts`), i provider di lingua e di formato, e i fogli di stile dei token e dei componenti. Le classi di `Grid` e `Table` hanno il prefisso `ds-` (`.ds-grid`, `.ds-table`), perché `.grid` e `.table` sono anche utility di Tailwind. Il pacchetto è solo ESM, per applicazioni client con un bundler; Tailwind è una dipendenza peer facoltativa, per chi usa `theme.css`.
