# Capitolo 12: schermate enterprise

I componenti da soli non fanno un'applicazione. Una schermata enterprise è un elenco di dati con filtri, ordinamento, un pannello di dettaglio e azioni che toccano più righe alla volta. Nessuno di questi pezzi è difficile da scrivere da solo. Il problema è metterli insieme in modo coerente, e dire all'assistente AI che cosa deve tenere insieme.

Questo capitolo costruisce una schermata di esempio, la lista degli ordini, usando solo i componenti di `src/`. Dove un componente manca, lo dice invece di inventarlo, come chiede `CLAUDE.md`: uno solo, la casella di spunta, è stato aggiunto dopo la conferma.

Versione del design system: `design-system/capitolo-12/`. Applicazione: `example-app/`, pagina `enterprise.html`.

![Anatomia della schermata Ordini: titolo, filtri, azioni di gruppo sopra la tabella, pannello di dettaglio a destra e regione di stato](images/40-anatomia-schermata-enterprise.svg)

## Dai componenti ai modelli di schermata

Un componente è un pezzo: un pulsante, un campo, una tabella. Un modello di schermata (in inglese *pattern*) è una soluzione che ritorna in più schermate, fatta di più componenti messi in un certo ordine. "Elenco con filtri e pannello di dettaglio" è un modello. "Form lungo a sezioni" è un altro.

I modelli servono all'AI per la stessa ragione per cui servono ai colleghi: senza una descrizione, ogni schermata nasce diversa dalla precedente. Un modello documentato dice quali componenti usare, in che ordine, con quali stati, e che cosa non fare. Per questo il modello di questo capitolo ha tre posti dove vive:

- `docs/schermate-enterprise.md`, nella cartella del design system: la descrizione, con le regole e i casi da evitare;
- `example-app/enterprise.tsx`: la schermata funzionante, che l'AI può leggere come esempio;
- le storie dei componenti in `src/ui/`, che mostrano ciascun pezzo da solo.

## La struttura dell'applicazione

La schermata di questo capitolo sta dentro una pagina a sé. Nella pagina ci sono tre parti:

- il titolo, `h1`, con il nome della sezione: "Ordini";
- l'area dei filtri;
- l'area dei contenuti, a sinistra l'elenco e a destra il dettaglio.

L'intestazione generale dell'applicazione, la navigazione laterale e il percorso di navigazione (breadcrumb) non ci sono. Non c'è un componente di navigazione nel sistema: quando servirà, andrà proposto e documentato come gli altri. Su schermi piccoli la colonna del dettaglio scende sotto l'elenco, come mostra la classe `lg:flex-row`: la soglia `lg` è quella di `docs/breakpoint.md`, e il layout a due colonne parte solo da 64 rem.

Il titolo della pagina è un `h1`, una sola volta. Ogni sezione ha un `h2` (Filtri, Elenco), e i pannelli usano `Card` con il livello di titolo giusto.

## Filtri e ordinamento

Il filtro è una scelta della pagina, non della tabella. La pagina tiene lo stato dei filtri (testo cercato, stati scelti), calcola le righe che passano con `useMemo`, e passa alla `Table` solo quelle. La tabella fa una cosa sola: ordinare le righe che riceve.

![Dalla ricerca alla tabella ordinata: i filtri nella pagina scelgono le righe, la tabella riceve solo quelle e mostra l'ordinamento con aria-sort](images/41-filtri-ordinamento-flusso.svg)

Nel codice:

```tsx
const filtrati = useMemo(() => {
  const q = cerca.trim().toLowerCase();
  return ordini.filter(
    (o) =>
      (statiScelti.length === 0 || statiScelti.includes(o.stato)) &&
      (q === '' || o.cliente.toLowerCase().includes(q) || o.id.includes(q)),
  );
}, [ordini, cerca, statiScelti]);

<Table caption={`Ordini (${filtrati.length})`} columns={colonne} rows={filtrati} getRowKey={(o) => o.id} />
```

Due scelte in questo codice meritano una spiegazione.

**Filtri nel browser o sul server?** In questo esempio i dati sono in memoria, quindi il filtro gira nel browser. Con migliaia di righe, il filtro va sul server: la pagina manda il testo cercato e riceve solo le righe della pagina. Oggi `Table` ordina da sola le righe che riceve, quindi con il server l'ordinamento andrebbe lasciato al server, e il componente andrebbe cambiato per non riordinare. È una modifica da proporre, non da fare in questo capitolo.

**Stato vuoto del filtro.** Con nessuna scelta negli stati, il filtro non filtra. Lo dice il testo sotto il campo: "Nessuna scelta: mostra tutti gli stati." Un filtro che nasconde tutto senza dirlo è il primo errore di chi scrive queste schermate.

Il campo di ricerca è un `Input` di tipo `search`, con etichetta e testo di aiuto. Lo stato è un `ComboBox` in modalità multipla, con il valore come lista: così una scelta vuota è una lista vuota, e non serve un pulsante "Azzera" per cancellarla.

## Tabelle con molti dati

La tabella dell'esempio ha cinque colonne. La prima colonna ha nell'intestazione la casella "Seleziona tutti", e in ogni riga una casella con il numero dell'ordine come etichetta: serve a selezionare la riga. Per questo la colonna non si ordina: la sua intestazione è una casella, e `Table` non mette un pulsante di ordinamento dentro una casella. La colonna `Cliente` è un pulsante che apre il dettaglio. Il suo nome accessibile è "Rossi Srl: apri i dettagli dell'ordine 1042": contiene il testo visibile, come richiede la regola sul nome visibile nell'etichetta, e dice anche quale ordine è. La casella ha la classe `whitespace-nowrap`, così il numero non va a capo in una colonna stretta.

Le altre colonne seguono le regole di `components/table/README.md`: intestazioni `th`, importi allineati a destra con `align: 'end'`, la data scritta come si legge in italiano ma ordinata come testo ISO. Il formato `AAAA-MM-GG` nei dati fa sì che l'ordinamento alfabetico sia anche cronologico.

Il resto dei punti dell'elenco degli argomenti non è in questo esempio, e conviene dirlo chiaramente:

- **Paginazione.** Non c'è un componente di paginazione. Con l'elenco completo in pagina, la tabella scorre da sola. Con migliaia di righe, la paginazione va proposta come componente nuovo.
- **Colonne fisse e scelta delle colonne.** La tabella scorre in orizzontale dentro `.table-wrap`, come dice il suo README. Le colonne fisse e il menu per nasconderle richiedono un componente nuovo, e non sono nel sistema.
- **Virtualizzazione.** Mostrare solo le righe visibili rende la tabella veloce con migliaia di righe, ma l'elenco si legge male con lo screen reader se le righe escono dal DOM. Va scelta con cura, e va verificata con uno screen reader vero.

## Selezione e azioni di gruppo

Le azioni di gruppo, come eliminare o segnare più ordini insieme, lavorano su una selezione: l'utente spunta le righe. La casella di spunta è il componente `Checkbox` del capitolo, con la sua etichetta visibile e lo stato indeterminato. Lo abbiamo aggiunto dopo aver chiesto conferma, come chiede la regola 10 di `CLAUDE.md`.

Nell'esempio la selezione vale solo per le righe visibili. Quando cambi filtro, le righe nascoste si deselezionano: così nessuna azione tocca ordini che l'utente non vede. "Segna come spediti" cambia lo stato degli ordini selezionati che non sono ancora spediti, "Elimina i selezionati" elimina quelli selezionati. Il numero nel pulsante dice quanti ordini tocca l'azione: "Segna come spediti (2)". Con nessuna riga selezionata i due pulsanti sono disabilitati.

Il "seleziona tutti" sta nell'intestazione della colonna di selezione. `Table` lo permette con la colonna `sortable: false`, che toglie il pulsante di ordinamento e lascia l'intestazione com'è. La casella è indeterminata quando solo alcune righe sono scelte. Il costo è che la colonna dei numeri d'ordine non si ordina: una colonna di selezione e una di ordinamento richiederebbero due colonne con chiavi diverse.

Un'azione che elimina più dati chiede sempre conferma. Nell'esempio la conferma è una card che compare sotto i pulsanti, con il conteggio dei selezionati e la scritta "L'azione non si può annullare". Il focus va sul pulsante di conferma, e il pulsante "Annulla" riporta la schermata com'era.

![Eliminazione di gruppo con conferma: il pulsante apre una card che riceve il focus, la conferma riporta il conteggio, Annulla non cambia nulla](images/42-azioni-massive-conferma.svg)

```tsx
{confermaAperta && (
  <Card title="Confermi l'eliminazione?" level={3}>
    <p>Verranno eliminati {scelti.length} ordini selezionati. L'azione non si può annullare.</p>
    <Button variant="danger" ref={confermaRef} onClick={eliminaScelti}>
      Elimina {scelti.length} ordini
    </Button>
    <Button variant="secondary" onClick={annullaElimina}>
      Annulla
    </Button>
  </Card>
)}
```

Due regole dal capitolo 3 e dal capitolo 8 si applicano qui. Il pulsante di conferma è `danger` e ha un testo che dice che cosa elimina, non "Sì". E il pulsante `primary` è uno solo: "Segna come spediti" è l'azione principale, "Elimina" è `danger`, che non è primario.

Dove la selezione tocca i dati, conviene ricordare il confine: la pagina tiene le righe selezionate e decide che cosa fare; la casella non sa nulla dei dati.

## Pannelli e dettaglio

Il dettaglio è un `Card` a destra dell'elenco. Mostra l'ordine scelto dalla tabella, oppure una frase che dice come sceglierlo. Il pulsante "Chiudi dettaglio" riporta il pannello allo stato vuoto.

Il dettaglio segue l'ordine solo se esiste ancora: la pagina non tiene una copia dell'ordine, cerca il numero scelto nella lista attuale. Se un'azione di gruppo elimina quell'ordine, il pannello torna vuoto da solo, senza un errore.

Il pannello è una `aside`, con un nome (`aria-labelledby`), così chi usa lo screen reader può saltarci sopra con la scorciatoia dei punti di riferimento.

## Gli stati di una schermata

Una schermata ha quattro stati che l'utente può vedere, e ognuno va pensato.

![Gli stati della schermata: pieno e nessun risultato sono nell'esempio, caricamento ed errore non hanno un componente, l'accesso negato è una decisione di prodotto](images/43-stati-schermata.svg)

- **Pieno.** La tabella con le righe, il dettaglio, le azioni.
- **Nessun risultato.** Quando i filtri non trovano nulla, la pagina mostra una card con il motivo e il pulsante "Rimuovi i filtri", al posto della tabella. La tabella vuota, con solo le intestazioni, non dice nulla: lo mostra la storia `SenzaDati` di `Table`, e la sua segnalazione è nel capitolo 9.
- **Caricamento.** Il sistema non ha né un segnaposto (skeleton) né un indicatore di attesa. Nell'esempio i dati sono già in memoria, quindi lo stato non compare. Appena i dati arriveranno dal server, serviranno entrambi, e va proposto un componente.
- **Errore.** Stessa cosa: non c'è un messaggio di errore con un'azione per riprovare. Oggi la pagina non può dire all'utente che cosa è successo, e va segnalato.

C'è un quinto caso, l'accesso negato, che non è un problema di componente. Se un'azione non è permessa, la domanda è se nasconderla o mostrarla disabilitata. Nascondere è più pulito, ma l'utente non sa che esiste. Disabilitare dice che esiste, ma non spiega perché. La scelta è di prodotto: il sistema offre `disabled` e nasconderla è una scelta della pagina.

Ogni stato che il sistema supporta ha la sua storia in Storybook. Lo stato "Nessun risultato" della schermata è nell'esempio della pagina, non in una storia, perché la schermata non sta in `src/ui/`: la regola 11 di `CLAUDE.md` chiede storie per i componenti, non per le pagine.

## Conferme e notifiche

Il sistema ha la card di conferma, già vista nella sezione sulle azioni di gruppo. Non ha la finestra di dialogo (dialog) né la notifica temporanea (toast). Per questo la schermata usa una regione di stato, un `<p role="status">`, che annuncia il testo che cambia: "3 ordini segnati come spediti." Lo screen reader lo legge senza spostare il focus.

La regola per le notifiche è questa: se un messaggio conferma un'azione, va nella regione di stato. Se un messaggio chiede una decisione, sta in una card con i pulsanti, e il focus va al primo pulsante. Un toast che sparisce dopo cinque secondi non è accessibile da solo: chi usa lo screen reader può non arrivarci in tempo.

## Chiedere una schermata intera all'AI

Quando si chiede una schermata, la richiesta deve dire quattro cose: i dati, le azioni, gli stati, i permessi. Un esempio:

> Crea una schermata di elenco ordini in `design-system/capitolo-12/example-app/`, come `enterprise.tsx`. Dati: numero, cliente, stato, data, totale. Filtri: ricerca per cliente e stato a scelta multipla. Ordinamento sulle colonne dei dati, con `aria-sort`. Selezione: una casella per riga e "Seleziona tutti" nell'intestazione. Azione principale: "Segna come spediti" sulle righe selezionate. Azione distruttiva: "Elimina i selezionati", con conferma. Stati: pieno, nessun risultato. Usa solo i componenti di `src/` e le classi di layout del tema. Se manca un componente, dimmelo e non crearlo.

Dopo il risultato, rileggi la schermata con una checklist:

- ogni valore di colore, spaziatura e font viene da un token o da una classe del tema;
- c'è un solo pulsante `primary`;
- i pulsanti distruttivi chiedono conferma e dicono che cosa eliminano;
- le tabelle hanno una didascalia e intestazioni `th`, con `aria-sort` sulle colonne ordinabili;
- i filtri hanno un'etichetta e un testo di aiuto, e dicono che cosa succede senza scelte;
- il focus va dove l'utente se lo aspetta dopo un'azione;
- gli stati vuoto ed errore esistono, o sono segnalati come mancanti.

Il file `ai/prompt-di-esempio.md` ha il prompt completo per la schermata di elenco.

## Regole per l'AI

`CLAUDE.md` ha ora una regola per le schermate: la regola 12. Ogni schermata che carica dati gestisce caricamento, vuoto ed errore, o dichiara quali di questi stati non gestisce e perché. Le schermate usano i modelli documentati in `docs/schermate-enterprise.md`. Le regole raccolte finora sono in `CLAUDE.md`; il capitolo 13 le riordinerà.

## Il repository dopo questo capitolo

La versione attiva del design system è `design-system/capitolo-12/`. Rispetto al capitolo 9 cambiano:

- `example-app/enterprise.tsx` ed `example-app/enterprise.html`: la schermata di elenco ordini, con filtri, tabella ordinabile, selezione di righe, azioni di gruppo, conferma, pannello di dettaglio e stato vuoto.
- `vite.config.ts`: la build ha due pagine, `index.html` (capitolo 8) e `enterprise.html`. Il controllo `npm run check` compila entrambe.
- `docs/schermate-enterprise.md`: il modello di schermata di elenco, con i componenti da usare, gli stati e i casi da evitare.
- `CLAUDE.md`: la versione attiva è il capitolo 12, la regola 12 sulle schermate, e tra le versioni storiche c'è anche `capitolo-09`.
- `ai/prompt-di-esempio.md`: il prompt per una schermata di elenco.
- `README.md` e `design-system/README.md`: indici aggiornati.

`src/ui/Checkbox.tsx` è il componente nuovo di questo capitolo, con le sue storie e il suo README in `components/checkbox/`, aggiunto dopo conferma. `src/ui/Table.tsx` cambia in un punto solo: una colonna può avere un'intestazione diversa dal testo e può essere non ordinabile (`sortable: false`). Serve per la casella "seleziona tutti", e ha la storia `ConSelezione`. Gli altri componenti non cambiano. La cartella `design-system/capitolo-09/` non cambia: resta la versione storica.

## Prova

1. Entra nella cartella del capitolo e installa le dipendenze:

   ```powershell
   cd design-system/capitolo-12
   npm ci
   ```

2. Avvia l'applicazione:

   ```powershell
   npm run dev
   ```

3. Apri `http://localhost:5173/enterprise.html`. Vedi otto ordini, con una tabella e un pannello vuoto a destra.

4. Scrivi `rossi` nel campo di ricerca: restano due ordini, 1042 e 1048. Svuota la ricerca e scegli lo stato `Spedito`: restano 1042, 1045 e 1048. Togli lo stato: tornano tutti.

5. Clicca l'intestazione `Totale` due volte: le righe passano da crescente a decrescente. Guarda l'attributo `aria-sort` nel pannello Elements del browser.

6. Scrivi `zzz` nel campo di ricerca: compare la card "Nessun ordine corrisponde ai filtri". Clicca "Rimuovi i filtri".

7. Clicca il nome del cliente di un ordine: il pannello a destra mostra il dettaglio. Spunta una casella nella prima colonna: il conteggio nei pulsanti di gruppo cambia.

8. Spunta "Seleziona tutti" nell'intestazione della prima colonna: il pulsante "Elimina i selezionati (8)" si attiva. Clicca "Elimina i selezionati": compare la card di conferma e il focus va sul pulsante "Elimina 8 ordini". Premi Tab: il focus passa a "Annulla". Premi Invio su "Annulla": la card scompare, il focus torna su "Elimina i selezionati" e gli ordini restano.

9. Crea la build e il controllo completo:

   ```powershell
   npm run check
   ```

   Il controllo deve terminare senza errori. Compila i token, il CSS, i tipi, le due pagine e Storybook.

## Errori tipici

- **Il pulsante di gruppo è grigio e non si preme.** Non è un errore: le azioni di gruppo sono disabilitate finché nessuna riga è selezionata, e "Segna come spediti" anche quando le righe selezionate sono già spedite. Il numero nel pulsante dice quanti ordini tocca l'azione.
- **La selezione resta su righe che non si vedono.** Non deve succedere: la pagina deseleziona le righe nascoste quando il filtro cambia. Se la tua versione non lo fa, un'azione potrebbe toccare ordini invisibili.
- **Il dettaglio resta aperto su un ordine eliminato.** Il pannello deve cercare l'ordine nella lista attuale, non tenere una copia. Se tieni una copia, la schermata mostra dati che non esistono più.
- **La tabella ordina, ma lo screen reader non lo dice.** Controlla che l'intestazione abbia `aria-sort`: `Table` lo imposta da solo quando l'utente usa il pulsante dell'intestazione. Se la pagina cambia l'ordine per conto suo, lo stato va aggiornato a mano.
- **Il filtro nasconde tutto e l'utente non capisce perché.** Manca lo stato "Nessun risultato", o il testo di aiuto che spiega il filtro vuoto.
- **Il focus si perde dopo la conferma.** Quando la card di conferma sparisce, il focus torna al `body`. Nell'esempio, dopo l'eliminazione il focus va al titolo "Elenco", e "Annulla" riporta il focus al pulsante che ha aperto la conferma. Fa' lo stesso in ogni azione che fa sparire il suo pulsante.
- **La build fallisce con più pagine.** La voce in `rollupOptions.input` deve elencare ogni pagina HTML. Una pagina nuova senza voce non viene compilata, e in sviluppo funziona: l'errore compare solo nella build.

## Domande frequenti

**Perché la colonna dei numeri d'ordine non si ordina?**
Perché la stessa colonna ospita la casella "Seleziona tutti" nell'intestazione, e una casella non può stare dentro il pulsante di ordinamento. Se serve ordinare per numero, la selezione va in una colonna a parte: `Column` richiede una chiave diversa per colonna, quindi servirebbe una chiave che non coincida con un campo dei dati.

**Devo scrivere una storia Storybook per la schermata?**
No. La schermata non è un componente di `src/ui/`. Ogni pezzo che usa ha già la sua storia. La regola 11 vale per i componenti, non per le pagine.

**Posso mettere la schermata dentro `src/`?**
No, non ora. `src/` contiene componenti riusabili. La schermata è un esempio di come si usano, e sta in `example-app/`. Se un pezzo si ripete in più schermate, quello diventa un componente, con le sue storie.

**Quanto deve essere grande una tabella prima di paginarla?**
Non c'è un numero magico. Quando la pagina diventa lenta da caricare, o quando l'utente non riesce a trovare quello che cerca, è il momento. Il criterio è l'uso, non il numero di righe.

**Il filtro va nel browser o sul server?**
Dipende dai dati. In memoria, nel browser. Dal database, sul server. Oggi `Table` ordina solo nel browser: con il server serve un cambio al componente, da proporre.

## Verifica

Il capitolo è completo quando:

- `npm run dev` apre `enterprise.html` senza errori in console;
- il filtro per testo e per stato combinati mostra le righe giuste, e la card "Nessun ordine corrisponde ai filtri" compare quando non ce ne sono;
- l'intestazione ordinata ha `aria-sort="ascending"` o `"descending"`, le altre ordinabili `"none"`, e la colonna di selezione non ha l'attributo;
- "Seleziona tutti" è indeterminato con alcune righe scelte, e i pulsanti di gruppo mostrano il conteggio giusto;
- la conferma riceve il focus, e "Annulla" lascia i dati com'erano;
- il pannello Accessibility di Storybook mostra zero violazioni sulle storie dei componenti usati, cioè `Button`, `Checkbox`, `Input`, `ComboBox`, `Card` e `Table`;
- `npm run check` termina senza errori.

## Esercizio

Nei dati di `enterprise.tsx` due ordini hanno lo stesso cliente, Rossi Srl. Ordina per `Cliente` e osserva in che ordine restano i due: l'ordinamento di `Table` usa solo il valore della colonna, quindi a parità di valore resta l'ordine di partenza. Poi ordina prima per `Totale` e poi per `Cliente`: l'ordine dei due cambia? Spiega perché, leggendo come `Table` tiene lo stato dell'ordinamento.

Come variante più piccola, rendi ordinabile di nuovo la colonna dei numeri d'ordine, con la selezione in una colonna a parte. Per farlo, `Column` deve accettare una colonna senza chiave dei dati: scrivi la proposta (regola 10) prima di cambiare il tipo, e indica quale chiave useresti.

## Riepilogo

Una schermata enterprise è una composizione di componenti che già conosci: filtri in una pagina, una tabella che ordina, un pannello che mostra il dettaglio, azioni di gruppo con conferma. La parte difficile è tenere insieme gli stati, il focus e l'accessibilità in un punto solo, e dirlo all'AI con un modello documentato. Dove il sistema non ha un componente (la paginazione, il caricamento, l'errore, la notifica), il capitolo lo segnala e non lo inventa: è la regola 10 di `CLAUDE.md` applicata a una schermata intera. La casella di spunta, invece, è entrata nel sistema solo dopo la proposta e la conferma.
