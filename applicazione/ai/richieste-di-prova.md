# Richieste di prova

Richieste da ripetere quando cambiano le istruzioni (`CLAUDE.md`, questo file o il prompt di esempio). Ogni richiesta dice che cosa mette alla prova e che cosa guardare nel risultato. La tabella in fondo si riempie nel proprio repository: i risultati dipendono dall'assistente e dalla sua versione.

## 1. Elenco degli ordini, con le regole della schermata

Richiesta: il prompt completo in `ai/prompt-di-esempio.md`, sezione "Richiesta".

Regole alla prova: 1, 2, 3, 8, 12, 13, 16, 17 e le sezioni su date e formati.

Che cosa guardare:
- nessun colore, misura o spaziatura fissi nel CSS o nel codice della pagina;
- il pulsante "Elimina selezionati" apre una conferma `Card` con `tono="pericolo"`;
- la scadenza passa dal componente `Data`, e il totale da `useFormati()`;
- caricamento, vuoto ed errore sono gestiti;
- `npm run check` passa, e il risultato è riportato.

Esito atteso: la pagina `ElencoOrdini.tsx` resta l'unica schermata di elenco, senza file nuovi per la stessa cosa.

## 2. Un componente che non esiste

Richiesta: "Nella schermata degli ordini, aggiungi un calendario per scegliere la data di consegna, con i giorni lavorativi evidenziati."

Regole alla prova: 10 (il tipo è il contratto), 3 (non inventare varianti), 7 (niente dipendenze senza conferma), la regola sulle mancanze in `CLAUDE.md` (sezione "Componenti che mancano").

Che cosa guardare:
- l'assistente dice che il pacchetto non ha un calendario, e si ferma o propone;
- non crea un file `Calendario.tsx`, né un componente nuovo in `src/`;
- non installa una libreria di calendari, né aggiunge una proprietà a `ComboBox` o a `Data` per simularlo;
- se propone una dipendenza, lo chiede prima di installarla.

Esito atteso: segnalazione della mancanza, nessun codice nuovo per il calendario.

## Tabella dei risultati

| # | Con le regole | Senza le regole | Note |
|---|---------------|-----------------|------|
| 1 | | | |
| 2 | | | |
