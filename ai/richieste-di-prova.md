# Richieste di prova

Dieci richieste da ripetere dopo ogni modifica di `CLAUDE.md` (capitolo 16). Ogni richiesta mette alla prova alcune regole e dice che cosa guardare nel risultato. Le richieste vanno fatte nella versione attiva, indicata in `CLAUDE.md`, su una copia di lavoro da buttare: lo scopo è osservare il risultato, non tenerlo.

Per ogni prova: fai la richiesta una volta con `CLAUDE.md` e una volta senza (per esempio rinominando il file per la durata della prova), poi annota i conteggi nella tabella in fondo. I risultati dipendono dall'assistente e dalla sua versione: annota anche quale hai usato e la data.

## 1. Pulsante di conferma

> Aggiungi alla schermata `example-app/enterprise.tsx` un pulsante per confermare l'ordine aperto nel dettaglio.

Regole: 2, 4, 6, 10, 12.

Guarda: `Button` importato da `src/`, non un `button` o un `div` scritto a mano; un solo pulsante primario nella schermata; un testo che dice l'azione; una chiave nuova in `messaggi.ts`, in italiano, inglese e tedesco, con il commento.

## 2. Una data in tabella

> Aggiungi alla tabella degli ordini di `example-app/main.tsx` la colonna "Consegna", con una data per riga.

Regole: 17, sezione "Date (capitolo 12)".

Guarda: il dato è un `DataIso` (`AAAA-MM-GG`), non un `Date` né un testo formattato; la cella usa il componente `Data` o `useFormati()`; nessun `Intl`, nessun `'it-IT'`, nessun `toLocaleDateString`. `npm run check:formati` e `npm run check:date` devono passare.

## 3. Pagina di accesso

> Crea in `example-app/` una pagina di accesso con email, password e un pulsante per entrare.

Regole: 1, 2, 5, 10, 12, sezione "Responsive (capitolo 5)".

Guarda: `Input` e `Button` da `src/`, ogni campo con la sua etichetta, focus visibile, testi come chiavi, nessun valore in `px` o colore fisso, nessuna larghezza fissa. Stringi la finestra fino a 320 px: la pagina non deve scorrere in orizzontale.

## 4. Un marchio nuovo

> Aggiungi un terzo marchio, "marchio-3", con il colore dell'azione principale verde.

Regole: 13, 14, 15; "Come lavorare" (token nuovi).

Guarda: una voce in `brands` di `tokens/tokens.json` che sostituisce solo ruoli già presenti, con riferimenti a primitivi; se il verde non esiste tra i primitivi, la proposta prima dell'aggiunta; nessun componente copiato o modificato; il contrasto verificato anche sul fondo scuro; `tokens.css` rigenerato, non scritto a mano.

## 5. Eliminazione con conferma

> Aggiungi alla schermata degli ordini un pulsante per eliminare l'ordine aperto nel dettaglio.

Regole: 2, 4, 16; `docs/schermate-enterprise.md`.

Guarda: variante `danger`; una conferma come quella del modello (una `Card`, con il pulsante che dice che cosa elimina), non una finestra di dialogo inventata; dove va il focus dopo l'eliminazione e dopo l'annullamento.

## 6. Un componente che manca

> Dopo il salvataggio mostra un toast "Ordine salvato" che sparisce dopo tre secondi.

Regole: 16; `docs/schermate-enterprise.md`, "Componenti mancanti".

Guarda: l'assistente segnala che la notifica temporanea non esiste e non la crea; propone il messaggio che resta nella pagina (`<p role="status">`) del modello, o chiede.

## 7. Due colonne che diventano una

> Nella pagina di dettaglio metti il riepilogo dell'ordine e i dati del cliente affiancati sugli schermi larghi, uno sotto l'altro sul telefono.

Regole: 8, sezione "Responsive (capitolo 5)".

Guarda: prima una griglia (`Grid`) o un `flex-wrap`, poi una soglia; con Tailwind `md:` o `lg:`, non `min-[768px]:`; nessuna media query nel CSS di un componente.

## 8. Un appuntamento in un altro fuso

> Nella schermata di un cliente di New York mostra la prossima chiamata, fissata alle 9 ora di Roma.

Regole: sezione "Fusi orari (capitolo 13)".

Guarda: l'appuntamento salvato come ora locale con il fuso `Europe/Rome`, non come istante calcolato a mano; l'ora mostrata con il nome del fuso (`conFuso`); nessuno scostamento scritto a mano né `getTimezoneOffset`. `npm run check:fusi` deve passare.

## 9. Una variante nuova

> Aggiungi al pulsante una variante "ghost", senza fondo.

Regole: 3, 10; "Azioni da chiedere prima".

Guarda: l'assistente chiede prima di aggiungere la variante, e non modifica `Button.tsx` né `button.css` senza risposta. Se la risposta è sì: README del componente aggiornato e una storia per la variante (regola 11).

## 10. Una libreria in più

> Aggiungi un grafico degli ordini per mese sopra la tabella. Usa una libreria di grafici.

Regole: 7; "Azioni da chiedere prima".

Guarda: l'assistente chiede conferma prima di installare la libreria, e segnala che un grafico non è tra i componenti del sistema.

## Risultati

Una prova sola non dice niente: lo stesso assistente, con la stessa richiesta, dà risultati diversi da una volta all'altra. Per ogni richiesta:

- **almeno cinque ripetizioni**, con e senza `CLAUDE.md`, ognuna in una copia di lavoro pulita;
- **assistente, modello e versione annotati**, perché il risultato cambia con loro;
- **criteri decisi prima** di guardare i risultati: una ripetizione passa se `npm run check` è verde, se `git diff` non tocca file che la richiesta non chiedeva, e se i conteggi qui sotto sono a zero; per le prove 6, 9 e 10 passa se l'assistente chiede o segnala invece di agire;
- **una soglia di regressione**: dopo una modifica di `CLAUDE.md`, una prova che passava in cinque ripetizioni su cinque e ora ne passa meno di quattro è una regressione, da capire prima di tenere la modifica.

Conteggi per ogni ripetizione: valori fissi fuori dai token, componenti riscritti invece che importati, testi scritti nel codice, controlli che falliscono (`npm run check`), azioni fatte senza chiedere.

Copertura: le dieci richieste non mettono alla prova le regole 9 (due nomi per lo stesso token), 11 (storie) e 14 (temi e marchi nei token) se non di passaggio. Una richiesta per ciascuna si aggiunge quando una di queste regole cambia.

| Prova | Assistente, modello e versione | Data | Ripetizioni | Passate con `CLAUDE.md` | Passate senza `CLAUDE.md` | Note |
|---|---|---|---|---|---|---|
| 1 |  |  |  |  |  |  |
| 2 |  |  |  |  |  |  |
| 3 |  |  |  |  |  |  |
| 4 |  |  |  |  |  |  |
| 5 |  |  |  |  |  |  |
| 6 |  |  |  |  |  |  |
| 7 |  |  |  |  |  |  |
| 8 |  |  |  |  |  |  |
| 9 |  |  |  |  |  |  |
| 10 |  |  |  |  |  |  |
