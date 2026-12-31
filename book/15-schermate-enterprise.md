<!--
Livello: intermedio
Dipendenze: capitoli 4, 8, 11, 12, 13 e 14
Stato: bozza del 23/12/2026 alle ore 09:21, da rivedere
-->
# Capitolo 15: schermate enterprise

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai comporre una schermata con filtri, tabella, dettaglio e azioni di gruppo, gestirne gli stati e chiederla per intero all'AI.

I componenti da soli non fanno un'applicazione. Una schermata enterprise è un elenco di dati con filtri, ordinamento, un pannello di dettaglio e azioni che toccano più righe alla volta. Nessuno di questi pezzi è difficile da scrivere da solo. Il problema è metterli insieme in modo coerente, e dire all'assistente AI che cosa deve tenere insieme.

Questo capitolo costruisce una schermata di esempio, la lista degli ordini, usando solo i componenti di `src/`. Dove un componente manca, lo dice invece di inventarlo, come chiede `CLAUDE.md`: uno solo, la casella di spunta, è stato aggiunto dopo la conferma.

Versione del design system: `design-system/capitolo-15/`. Applicazione: `example-app/`, pagina `enterprise.html`.

La versione parte da quella del capitolo 14: ha già le traduzioni del capitolo 10, i formati dell'utente, le date e i fusi dei capitoli 11, 12 e 13, e i temi del capitolo 14. La schermata li usa: ogni testo è una chiave, ogni importo e ogni data passano dai formati dell'utente, e ogni colore è un ruolo che cambia con il tema.

![Anatomia della schermata Ordini: titolo, filtri, azioni di gruppo sopra la tabella con le colonne Ordine, Cliente, Stato, Data e Totale, pannello di dettaglio a destra e regione di stato](images/15-01-anatomia-schermata-enterprise.svg)

*Figura 15.1: le parti della schermata Ordini, dall'alto: titolo, filtri, regione di stato, azioni di gruppo e tabella, con il pannello di dettaglio a destra.*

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

![Dalla ricerca alla tabella ordinata: i filtri nella pagina scelgono le righe, la tabella riceve solo quelle e mostra l'ordinamento con aria-sort](images/15-02-filtri-ordinamento-flusso.svg)

*Figura 15.2: la pagina filtra, la tabella ordina. Solo la colonna ordinata dichiara `aria-sort`; il segno ▲ è decorativo.*

Nel codice:

```tsx
function filtra(ordini: Ordine[], cerca: string, statiScelti: string[]): Ordine[] {
  const q = cerca.trim().toLowerCase();
  return ordini.filter(
    (o) =>
      (statiScelti.length === 0 || statiScelti.includes(o.stato)) &&
      (q === '' || o.cliente.toLowerCase().includes(q) || o.id.includes(q)),
  );
}

const filtrati = useMemo(() => filtra(ordini, cerca, statiScelti), [ordini, cerca, statiScelti]);

<Table caption={t('elenco.didascalia', { n: filtrati.length })} columns={colonne} rows={filtrati} getRowKey={(o) => o.id} />
```

Tre scelte in questo codice meritano una spiegazione.

**Filtri nel browser o sul server?** In questo esempio i dati sono in memoria, quindi il filtro gira nel browser. Con migliaia di righe, il filtro va sul server: la pagina manda il testo cercato e riceve solo le righe della pagina. Oggi `Table` ordina da sola le righe che riceve, quindi con il server l'ordinamento andrebbe lasciato al server, e il componente andrebbe cambiato per non riordinare. È una modifica da proporre, non da fare in questo capitolo.

**Stato vuoto del filtro.** Con nessuna scelta negli stati, il filtro non filtra. Lo dice il testo sotto il campo: "Nessuna scelta: mostra tutti gli stati." Un filtro che nasconde tutto senza dirlo è il primo errore di chi scrive queste schermate.

**Il filtro dice che cosa ha fatto.** Chi vede la tabella si accorge che le righe sono cambiate. Chi usa il lettore di schermo sta scrivendo nel campo di ricerca, e non sa niente dell'elenco. Per questo il filtro è una funzione a sé, `filtra()`: la usa l'elenco, e la usa la pagina per contare le righe e scrivere l'esito nella regione di stato, "2 ordini trovati." oppure "Nessun ordine corrisponde ai filtri". La regione è descritta più avanti, nella sezione sulle notifiche. Mentre si scrive nella ricerca, però, un annuncio a ogni tasto interromperebbe il lettore di schermo a ogni lettera: l'esito arriva dopo una pausa nella digitazione, circa mezzo secondo, con un `setTimeout` che il tasto successivo annulla. La scelta di uno stato nel `ComboBox` è un gesto solo, e si annuncia subito.

Il campo di ricerca è un `Input` di tipo `search`, con etichetta e testo di aiuto. Lo stato è un `ComboBox` in modalità multipla, con il valore come lista: così una scelta vuota è una lista vuota, e non serve un pulsante "Azzera" per cancellarla.

## Tabelle con molti dati

La tabella dell'esempio ha cinque colonne. La prima colonna ha nell'intestazione la casella "Seleziona tutti", e in ogni riga una casella con il numero dell'ordine come etichetta: serve a selezionare la riga. Per questo la colonna non si ordina: la sua intestazione è una casella, e `Table` non mette un pulsante di ordinamento dentro una casella. La colonna `Cliente` è un pulsante che apre il dettaglio. Il suo nome accessibile è "Rossi Srl: apri i dettagli dell'ordine 1042": contiene il testo visibile, come richiede la regola sul nome visibile nell'etichetta, e dice anche quale ordine è. La casella ha la classe `whitespace-nowrap`, così il numero non va a capo in una colonna stretta.

Le altre colonne seguono le regole di `components/table/README.md`: intestazioni `th`, importi allineati a destra con `align: 'end'`. La data dell'ordine è un giorno di calendario, quindi nei dati è un `DataIso` (capitolo 12), e la cella la mostra con il componente `Data` nel formato dell'utente. La tabella ordina il valore dei dati, non il testo mostrato: nella forma `AAAA-MM-GG` l'ordine alfabetico è anche cronologico, in qualunque formato l'utente legga la data.

Tre aspetti delle tabelle con molti dati non sono in questo esempio, e conviene dirlo chiaramente:

- **Paginazione.** Non c'è un componente di paginazione. Con l'elenco completo in pagina, la tabella scorre da sola. Con migliaia di righe, la paginazione va proposta come componente nuovo.
- **Colonne fisse e scelta delle colonne.** La tabella scorre in orizzontale dentro `.table-wrap`, come dice il suo README. Le colonne fisse e il menu per nasconderle richiedono un componente nuovo, e non sono nel sistema.
- **Virtualizzazione.** Mostrare solo le righe visibili rende la tabella veloce con migliaia di righe, ma l'elenco si legge male con il lettore di schermo se le righe escono dal DOM. Va scelta con cura, e va verificata con un lettore di schermo vero.

### Quando i dati non stanno in memoria

L'esempio ha otto ordini in memoria. Con migliaia di righe, il lavoro passa al server, e cambia la forma della conversazione:

- **la richiesta porta pagina, dimensione, ordinamento e filtri**; la risposta porta le righe della pagina e il totale, che serve alla paginazione e al conteggio ("1.240 ordini trovati");
- **`aria-sort` segue l'ordinamento applicato dal server**, non quello che la tabella farebbe da sola: l'intestazione dichiara lo stato vero dei dati;
- **"Seleziona tutti" chiede una scelta esplicita**: tutte le righe della pagina, o tutti i risultati dei filtri. Nel secondo caso l'azione manda al server i filtri, non un elenco di identificativi che la pagina non ha;
- **filtri, ordinamento e pagina stanno nell'indirizzo**, così una lista si condivide e il tasto indietro funziona.

Le alternative alla paginazione sono la densità compatta, che mostrerebbe più righe per schermata ma nel capitolo 14 resta una proposta, e la virtualizzazione, con i limiti detti sopra. L'Appendice C applica questa forma all'applicazione di esempio, con i dati in memoria ma con filtri e pagina nell'indirizzo.

## Selezione e azioni di gruppo

Le azioni di gruppo, come eliminare o segnare più ordini insieme, lavorano su una selezione: l'utente spunta le righe. La casella di spunta è il componente `Checkbox` del capitolo, con la sua etichetta visibile e lo stato indeterminato. Lo abbiamo aggiunto dopo aver chiesto conferma, come chiede la regola 10 di `CLAUDE.md`.

Nell'esempio la selezione vale solo per le righe visibili. Quando cambi filtro, le righe nascoste si deselezionano: così nessuna azione tocca ordini che l'utente non vede. "Segna come spediti" cambia lo stato degli ordini selezionati che non sono ancora spediti, "Elimina i selezionati" elimina quelli selezionati. Il numero nel pulsante dice quanti ordini tocca l'azione: "Segna come spediti (2)". Con nessuna riga selezionata i due pulsanti sono disabilitati.

Il "seleziona tutti" sta nell'intestazione della colonna di selezione. `Table` lo permette con la colonna `sortable: false`, che toglie il pulsante di ordinamento e lascia l'intestazione com'è. La casella è indeterminata quando solo alcune righe sono scelte. Il costo è che la colonna dei numeri d'ordine non si ordina: una colonna di selezione e una di ordinamento richiederebbero due colonne con chiavi diverse.

Un'azione che elimina più dati chiede sempre conferma. Nell'esempio la conferma è una card che compare sotto i pulsanti, con il conteggio dei selezionati e la scritta "L'azione non si può annullare". Il focus va sul pulsante di conferma, e il pulsante "Annulla" riporta la schermata com'era. Il pulsante di conferma ha `aria-describedby` sul testo della card: con il focus sul pulsante il lettore di schermo legge "Elimina 3 ordini" e poi l'avviso, che altrimenti resterebbe un paragrafo mai letto.

![Eliminazione di gruppo con conferma: il pulsante apre una card che riceve il focus, la conferma riporta il conteggio, Annulla non cambia nulla](images/15-03-azioni-massive-conferma.svg)

*Figura 15.3: l'eliminazione di gruppo in tre passi. La conferma riceve il focus e scrive il conteggio; Annulla non cambia nulla e riporta il focus al pulsante di partenza.*

```tsx
{confermaAperta && (
  <Card title={t('elenco.confermaTitolo')} level={3}>
    <p id={confermaTestoId}>{plurale('elenco.confermaTesto', scelti.length)}</p>
    <Button variant="danger" ref={confermaRef} aria-describedby={confermaTestoId} onClick={eliminaScelti}>
      {plurale('elenco.confermaElimina', scelti.length)}
    </Button>
    <Button variant="secondary" onClick={annullaElimina}>
      {t('azione.annulla')}
    </Button>
  </Card>
)}
```

L'id del testo lo genera React, con `const confermaTestoId = useId();` all'inizio della pagina: come per i campi del capitolo 8, un id scritto a mano si ripeterebbe se la stessa pagina, o due conferme, comparissero insieme.

La card non è una finestra di dialogo: mentre è aperta, il resto della pagina resta attivo. L'utente può togliere una spunta, e il conteggio nella card si aggiorna. Può anche toglierle tutte: in quel caso la card si chiude da sola, perché "Elimina 0 ordini" non è una domanda. È il prezzo di non avere un componente dialog, e va gestito nella pagina.

Due regole del capitolo 3 si applicano qui. Il pulsante di conferma è `danger` e ha un testo che dice che cosa elimina, non "Sì". E il pulsante `primary` è uno solo: "Segna come spediti" è l'azione principale, "Elimina" è `danger`, che non è primario.

Dove la selezione tocca i dati, conviene ricordare il confine: la pagina tiene le righe selezionate e decide che cosa fare; la casella non sa nulla dei dati.

## Testi e temi nella schermata

La regola 12 di `CLAUDE.md`, arrivata con il capitolo 10, vieta i testi scritti nel codice. La schermata la rispetta: titoli, etichette, pulsanti e messaggi sono chiavi di `src/i18n/messaggi.ts`, in italiano, inglese e tedesco. Le chiavi della schermata cominciano con `elenco.` e `dettaglio.`, quelle della casella con `selezione.`, gli stati dell'ordine con `stato.`.

Tre casi della schermata mostrano perché le chiavi non bastano da sole.

- **I conteggi sono plurali.** "1 ordine eliminato." e "3 ordini eliminati." sono due chiavi, `elenco.eliminati.one` e `elenco.eliminati.other`, e le sceglie `plurale()` con le regole della lingua. Una frase costruita con `n + ' ordini'` sarebbe sbagliata con 1 in italiano, e in altre lingue anche con altri numeri.
- **Lo stato è un codice nei dati.** Nei dati l'ordine ha `stato: 'spedito'`, non il testo "Spedito". Il testo viene da `stato.spedito`. Così il filtro e l'azione "Segna come spediti" confrontano codici, e non smettono di funzionare quando cambia la lingua. Il limite è l'ordinamento: `Table` ordina per il valore dei dati, cioè per codice, e in italiano l'ordine coincide con quello dei testi solo per caso. Dal capitolo 11 la `Table` confronta i testi con la lingua e la regione correnti, ma qui riceve codici, non testi: il confronto è corretto, solo che riguarda la cosa sbagliata. Ordinare per il testo mostrato è una modifica del componente, da proporre.
- **I dati non si traducono, ma si formattano.** "Rossi Srl" e "1042" sono dati, non testi dell'interfaccia: non hanno chiavi. Importi e date restano valori neutri nei dati (un numero, un `DataIso`) e li scrivono `useFormati().importo` e il componente `Data`, nel formato scelto dall'utente. Il formato non dipende dalla lingua, come chiede la regola 17: la schermata si può leggere in inglese con le date e gli importi tedeschi. Una pagina che chiamasse `Intl` con il codice della lingua non passerebbe `npm run check:formati`.

Per i temi i componenti non chiedono niente: usano solo ruoli semantici, quindi cambiano con `data-theme`. La pagina però deve fare la sua parte, quella che il capitolo 14 chiama "l'attributo non dipinge niente". Il `<body>` di `enterprise.html` ha le classi `bg-surface-default text-text-default`. Senza, nel tema scuro la pagina prende lo sfondo scuro predefinito del browser, per effetto di `color-scheme`: sembra funzionare, ma il fondo non è `surface.default`, e le card risultano di un colore diverso dalla pagina che le contiene.

Lingua, formato e tema si provano dall'indirizzo: `enterprise.html?lingua=en&formato=de-DE&tema=scuro`. La pagina legge i tre parametri all'avvio, passa la lingua al `LinguaProvider` e la regione al `FormatoProvider`, e scrive `lang` e `data-theme` sull'elemento `html`. Un valore che non conosce vale il predefinito: l'italiano e il formato italiano. È un modo per provare, non un selettore: un'applicazione vera prende lingua, formato e tema dalle preferenze dell'utente, come dicono i capitoli 10, 11 e 14.

La casella nuova va però verificata sul fondo scuro, come chiede la regola 15. Il bordo del riquadro ha un contrasto di 3,75 a 1 sul fondo scuro. Il riquadro selezionato arriva a 3,06 a 1, appena sopra la soglia di 3 a 1, e la spunta bianca dentro il riquadro ha 5,83 a 1. Con il marchio 2 il riquadro selezionato scende a 2,42 a 1 sul fondo scuro: è lo stesso limite noto dei pulsanti, e lo stato si riconosce dalla spunta bianca, che ha 7,38 a 1. La casella disabilitata ha un contrasto basso per scelta, come ogni controllo disabilitato.

## Pannelli e dettaglio

Il dettaglio è un `Card` a destra dell'elenco. Mostra l'ordine scelto dalla tabella, oppure una frase che dice come sceglierlo. Il pulsante "Chiudi dettaglio" riporta il pannello allo stato vuoto.

Aprire il dettaglio sposta il focus sul pannello. Le ragioni sono due. Su uno schermo stretto il pannello sta sotto l'elenco, a più di una schermata di distanza: senza il focus, si tocca il nome del cliente e non succede niente di visibile. E chi usa il lettore di schermo, a qualsiasi larghezza, non saprebbe che il pannello è cambiato. Con il focus il browser porta il pannello in vista e il lettore di schermo ne legge il nome. Alla chiusura il focus torna al pulsante del cliente da cui si era partiti, così si riprende l'elenco dallo stesso punto.

Il dettaglio segue l'ordine solo se esiste ancora: la pagina non tiene una copia dell'ordine, cerca il numero scelto nella lista attuale. Se un'azione di gruppo elimina quell'ordine, il pannello torna vuoto da solo, senza un errore.

Il pannello è una `aside` con un nome, dato da `aria-label`, e con `tabIndex={-1}`, che lo rende raggiungibile dal codice senza metterlo nel giro del tasto Tab. Il nome serve due volte: il lettore di schermo lo legge quando il pannello riceve il focus, e lo elenca tra i punti di riferimento della pagina. `aria-labelledby` qui non si può usare: il titolo sta dentro `Card`, che non espone un `id`.

## Gli stati di una schermata

Una schermata ha quattro stati che l'utente può vedere, e ognuno va pensato.

![Gli stati della schermata: pieno e nessun risultato sono nell'esempio, caricamento ed errore non hanno un componente, l'accesso negato è una decisione di prodotto](images/15-04-stati-schermata.svg)

*Figura 15.4: quattro stati della schermata. Due sono nell'esempio, due chiedono un componente che il sistema non ha, l'accesso negato è una decisione di prodotto.*

- **Pieno.** La tabella con le righe, il dettaglio, le azioni.
- **Nessun risultato.** Quando i filtri non trovano nulla, la pagina mostra una card con il motivo e il pulsante "Rimuovi i filtri", al posto della tabella. La tabella vuota, con solo le intestazioni, non dice nulla: lo mostra la storia `SenzaDati` di `Table`, e la sua segnalazione è nel capitolo 9.
- **Caricamento.** Il sistema non ha né un segnaposto (skeleton) né un indicatore di attesa. Nell'esempio i dati sono già in memoria, quindi lo stato non compare. Appena i dati arriveranno dal server, serviranno entrambi, e va proposto un componente.
- **Errore.** Stessa cosa: non c'è un messaggio di errore con un'azione per riprovare. Oggi la pagina non può dire all'utente che cosa è successo, e va segnalato.

C'è un quinto caso, l'accesso negato, che non è un problema di componente. Se un'azione non è permessa, le strade sono tre. Nasconderla, e dire da qualche parte che esiste e chi può farla. Mostrarla disabilitata, con il motivo visibile accanto: il `disabled` nativo toglie il pulsante dal giro di Tab, e chi usa la tastiera non lo trova, quindi il motivo non può stare solo nel pulsante. Oppure `aria-disabled="true"` con `aria-describedby` sul motivo: il pulsante resta raggiungibile e spiega perché non funziona. `Button` accetta l'attributo e lo mostra spento, come dice il suo README, ma non blocca il clic: la pagina deve ignorarlo nel suo `onClick`. In tutti i casi il permesso si controlla anche sul server: un pulsante nascosto non protegge niente. E i permessi possono valere per riga e per azione: un ordine spedito non si elimina, anche se l'utente può eliminare gli altri.

Tutti gli stati, in una tabella:

| Stato | Quando | Che cosa mostra la pagina | Che cosa annuncia il lettore di schermo |
| --- | --- | --- | --- |
| Pieno | i dati ci sono | tabella, azioni, conteggio | il conteggio, in una regione di stato |
| Vuoto iniziale | non c'è ancora nessun dato | una frase e l'azione per creare il primo | niente: la frase si legge con la pagina |
| Vuoto da filtro | i filtri non trovano nulla | il motivo e "Rimuovi i filtri" | "Nessun ordine corrisponde ai filtri", nella regione di stato |
| Caricamento | i dati stanno arrivando | un segnaposto: manca, nell'Appendice C è `Caricamento` | "Caricamento in corso" |
| Errore | i dati non arrivano | il messaggio e "Riprova": manca, nell'Appendice C è `Notifica` | il messaggio, subito (`role="alert"`) |
| Errore parziale | un'azione di gruppo riesce solo in parte | quali righe sono riuscite e quali no | l'esito, con i due numeri |
| Dati vecchi in aggiornamento | si ricarica una lista già mostrata | la lista di prima, con un segno di aggiornamento | niente finché non cambia, poi il conteggio |
| Sessione scaduta | il server risponde 401 | l'accesso, poi il ritorno alla stessa pagina | il titolo della pagina di accesso |
| Conflitto di modifica | qualcun altro ha cambiato il dato | il valore nuovo e la scelta tra tenere e sovrascrivere | il messaggio, subito |
| Accesso negato | l'azione non è permessa | l'azione nascosta o disabilitata, con il motivo | il motivo, legato all'azione |

*Tabella 15.1: gli stati della schermata, con ciò che si vede e si annuncia.*

Ogni stato che il sistema supporta ha la sua storia in Storybook. Lo stato "Nessun risultato" della schermata è nell'esempio della pagina, non in una storia, perché la schermata non sta in `src/ui/`: la regola 11 di `CLAUDE.md` chiede storie per i componenti, non per le pagine.

## Conferme e notifiche

Il sistema ha la card di conferma, già vista nella sezione sulle azioni di gruppo. Non ha la finestra di dialogo (dialog) né la notifica temporanea (toast). Per questo la schermata usa una regione di stato, un `<p role="status">`, che annuncia il testo che cambia: "3 ordini segnati come spediti." Il lettore di schermo lo legge senza spostare il focus. La stessa regione annuncia l'esito dei filtri: "2 ordini trovati."

Ha un limite: annuncia un testo solo quando cambia. Due azioni uguali di seguito, per esempio due volte "1 ordine segnato come spedito.", producono lo stesso testo, e la seconda non viene letta. In questa schermata succede di rado; dove succede spesso serve un componente di notifica vero, che è tra quelli mancanti.

La regola per le notifiche è questa: se un messaggio conferma un'azione, va nella regione di stato. Se un messaggio chiede una decisione, sta in una card con i pulsanti, e il focus va al primo pulsante. Un toast che sparisce dopo cinque secondi non è accessibile da solo: chi usa il lettore di schermo può non arrivarci in tempo.

## Chiedere una schermata intera all'AI

Quando si chiede una schermata, la richiesta deve dire quattro cose: i dati, le azioni, gli stati, i permessi. Un esempio:

> Crea una schermata di elenco ordini in `design-system/capitolo-15/example-app/`, come `enterprise.tsx`. Dati: numero, cliente, stato, data, totale. Filtri: ricerca per cliente e stato a scelta multipla. Ordinamento sulle colonne dei dati, con `aria-sort`. Selezione: una casella per riga e "Seleziona tutti" nell'intestazione. Azione principale: "Segna come spediti" sulle righe selezionate. Azione distruttiva: "Elimina i selezionati", con conferma. Stati: pieno, nessun risultato. Ogni testo è una chiave in `src/i18n/messaggi.ts`, in italiano, inglese e tedesco, con i plurali per i conteggi. La data è un `DataIso` mostrato con il componente `Data`; gli importi passano da `useFormati`. Usa solo i componenti di `src/` e le classi di layout del tema. Se manca un componente, dimmelo e non crearlo.

Dopo il risultato, rileggi la schermata con una checklist:

- ogni valore di colore, spaziatura e font viene da un token o da una classe del tema;
- importi e date passano da `useFormati` e dal componente `Data`, mai da `Intl`, e le date nei dati sono `DataIso`;
- nessun testo è scritto nel codice: ogni testo è una chiave, e i conteggi usano il plurale;
- nessuna condizione sul tema o sul marchio, e nessuna variante `dark:`;
- c'è un solo pulsante `primary`;
- i pulsanti distruttivi chiedono conferma e dicono che cosa eliminano;
- le tabelle hanno una didascalia e intestazioni `th`, con `aria-sort` sulle colonne ordinabili;
- i filtri hanno un'etichetta e un testo di aiuto, e dicono che cosa succede senza scelte;
- il focus va dove l'utente se lo aspetta dopo un'azione;
- gli stati vuoto ed errore esistono, o sono segnalati come mancanti.

Il file `ai/prompt-di-esempio.md` ha il prompt completo per la schermata di elenco.

## Regole per l'AI

`CLAUDE.md` ha ora una regola per le schermate: la regola 16. Ogni schermata che carica dati gestisce caricamento, vuoto ed errore, o dichiara quali di questi stati non gestisce e perché. Le schermate usano i modelli documentati in `docs/schermate-enterprise.md`. Per la regola 12, sui testi, `docs/regole-d-uso.md` segna che `example-app/enterprise.tsx` è già convertita alle chiavi, mentre `main.tsx` resta in italiano. Le regole raccolte finora sono in `CLAUDE.md`; il capitolo 16 le raggrupperà per argomento, senza cambiare i numeri.

## Il repository dopo questo capitolo

La versione attiva del design system è `design-system/capitolo-15/`. Rispetto al capitolo 14 cambiano:

- `example-app/enterprise.tsx` ed `example-app/enterprise.html`: la schermata di elenco ordini, con filtri, tabella ordinabile, selezione di righe, azioni di gruppo, conferma, pannello di dettaglio e stato vuoto. Il `body` usa i ruoli di sfondo e di testo, e la pagina legge lingua, formato e tema dall'indirizzo. Importi e date passano da `useFormati` e dal componente `Data`.
- `vite.config.ts`: la build ha due pagine, `index.html` (capitolo 8) e `enterprise.html`. Il controllo `npm run check` compila entrambe.
- `docs/schermate-enterprise.md`: il modello di schermata di elenco, con i componenti da usare, gli stati e i casi da evitare.
- `src/i18n/messaggi.ts` e `src/i18n/glossario.md`: le chiavi della schermata, della casella e degli stati dell'ordine nelle tre lingue, e i termini "Spedito" e "Cliente" nel glossario.
- `CLAUDE.md`: la versione attiva è il capitolo 15, la regola 16 sulle schermate, e `capitolo-14` diventa una versione storica.
- `ai/prompt-di-esempio.md`: il prompt per una schermata di elenco.
- `README.md` e `design-system/README.md`: indici aggiornati.

`src/ui/Checkbox.tsx` è il componente nuovo di questo capitolo, con le sue storie e il suo README in `components/checkbox/`, aggiunto dopo conferma; `src/index.ts` lo esporta. `src/ui/Table.tsx` cambia in due punti. Una colonna può avere un'intestazione diversa dal testo e può essere non ordinabile (`sortable: false`): serve per la casella "seleziona tutti", e ha la storia `ConSelezione`. E `aria-sort` compare solo sulla colonna ordinata, come chiede ARIA e come già fa l'esempio HTML di `components/table/`; `components/table/README.md` è aggiornato. Gli altri componenti non cambiano in questo capitolo; le correzioni arrivate dopo nella versione attiva, come `role="list"` di `Grid` e i colori forzati della combo box, sono descritte nei capitoli 3 e 4. La cartella `design-system/capitolo-14/` non cambia: resta la versione storica.

## Prova

1. Entra nella cartella del capitolo e installa le dipendenze:

   ```bash
   cd design-system/capitolo-15
   npm ci
   ```

2. Avvia l'applicazione:

   ```bash
   npm run dev
   ```

3. Apri `http://localhost:5173/enterprise.html`. Vedi otto ordini, con una tabella e un pannello vuoto a destra.

4. Scrivi `rossi` nel campo di ricerca: restano due ordini, 1042 e 1048, e sopra l'elenco compare "2 ordini trovati.", mezzo secondo dopo l'ultima lettera. Svuota la ricerca e scegli lo stato `Spedito`: restano 1042, 1045 e 1048. Togli lo stato: tornano tutti.

5. Clicca l'intestazione `Totale` due volte: le righe passano da crescente a decrescente. Guarda l'attributo `aria-sort` nel pannello Elements del browser.

6. Scrivi `zzz` nel campo di ricerca: compare la card "Nessun ordine corrisponde ai filtri". Clicca "Rimuovi i filtri": tornano gli otto ordini e il focus va al titolo "Elenco".

7. Clicca il nome del cliente di un ordine: il pannello a destra mostra il dettaglio e riceve il focus. Clicca "Chiudi dettaglio": il focus torna sul nome del cliente. Spunta una casella nella prima colonna: il conteggio nei pulsanti di gruppo cambia.

8. Spunta "Seleziona tutti" nell'intestazione della prima colonna: il pulsante "Elimina i selezionati (8)" si attiva. Clicca "Elimina i selezionati": compare la card di conferma e il focus va sul pulsante "Elimina 8 ordini". Premi Tab: il focus passa a "Annulla". Premi Invio su "Annulla": la card scompare, il focus torna su "Elimina i selezionati" e gli ordini restano.

9. Apri `http://localhost:5173/enterprise.html?lingua=de&tema=scuro`: la schermata è in tedesco, ma date e importi restano nel formato italiano (`03/11/26`, `249,00 €`), perché il formato non segue la lingua. Aggiungi `&formato=en-US`: le date diventano `11/3/26` e gli importi `€249.00`, con i testi sempre in tedesco. Tutta la pagina è scura, non solo le card. Stringi la finestra sotto i 1024 px e clicca un cliente: il pannello di dettaglio, che ora sta sotto l'elenco, entra in vista.

10. Avvia il catalogo con `npm run storybook` e apri `Componenti / Checkbox / Gruppo Con Selezione Tutti`. Scegli Deutsch nel selettore Lingua: "Seleziona tutti" diventa "Alle auswählen". Poi apri `Stati Tema Scuro` e guarda il pannello Accessibility: zero violazioni.

11. Crea la build e il controllo completo:

   ```bash
   npm run check
   ```

   Il controllo deve terminare senza errori. Verifica i token, i debiti, le traduzioni, i formati, le date e i fusi, poi compila il CSS, i tipi, le due pagine e Storybook.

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

## Riepilogo

Una schermata enterprise è una composizione di componenti che già conosci: filtri in una pagina, una tabella che ordina, un pannello che mostra il dettaglio, azioni di gruppo con conferma. La parte difficile è tenere insieme gli stati, il focus, i testi tradotti e l'accessibilità in un punto solo, e dirlo all'AI con un modello documentato. Dove il sistema non ha un componente (la paginazione, il caricamento, l'errore, la notifica), il capitolo lo segnala e non lo inventa: è la regola 16 di `CLAUDE.md` applicata a una schermata intera. La casella di spunta, invece, è entrata nel sistema solo dopo la proposta e la conferma.

## Errori comuni

- **Il pulsante di gruppo è grigio e non si preme.** Non è un errore: le azioni di gruppo sono disabilitate finché nessuna riga è selezionata, e "Segna come spediti" anche quando le righe selezionate sono già spedite. Il numero nel pulsante dice quanti ordini tocca l'azione.
- **La selezione resta su righe che non si vedono.** Non deve succedere: la pagina deseleziona le righe nascoste quando il filtro cambia. Se la tua versione non lo fa, un'azione potrebbe toccare ordini invisibili.
- **Il dettaglio resta aperto su un ordine eliminato.** Il pannello deve cercare l'ordine nella lista attuale, non tenere una copia. Se tieni una copia, la schermata mostra dati che non esistono più.
- **La tabella ordina, ma il lettore di schermo non lo dice.** Controlla che l'intestazione abbia `aria-sort`: `Table` lo imposta da solo quando l'utente usa il pulsante dell'intestazione. Se la pagina cambia l'ordine per conto suo, lo stato va aggiornato a mano.
- **Il lettore di schermo ripete il conteggio a ogni lettera.** La regione di stato si aggiorna a ogni tasto. L'annuncio della ricerca parte dopo una pausa nella digitazione, con un timer che il tasto successivo annulla.
- **Il filtro nasconde tutto e l'utente non capisce perché.** Manca lo stato "Nessun risultato", o il testo di aiuto che spiega il filtro vuoto.
- **Il focus si perde dopo la conferma.** Quando la card di conferma sparisce, il focus torna al `body`. Nell'esempio, dopo l'eliminazione il focus va al titolo "Elenco", e "Annulla" riporta il focus al pulsante che ha aperto la conferma. Lo stesso vale per ogni azione che fa sparire o disabilita il suo pulsante: "Rimuovi i filtri" sparisce con la card vuota, "Chiudi dettaglio" con il contenuto del pannello, e "Segna come spediti" si disabilita appena ha finito. Un pulsante che si disabilita mentre ha il focus lo perde come uno che sparisce.
- **Su telefono clicco un cliente e non succede niente.** Il dettaglio si è aperto sotto l'elenco, fuori dallo schermo. Sposta il focus sul pannello quando si apre.
- **Nel tema scuro la pagina ha un colore diverso dalle card.** Il `body` non ha `bg-surface-default`: lo sfondo che vedi è quello predefinito del browser.
- **La card di conferma dice "Elimina 0 ordini".** La selezione è cambiata mentre la card era aperta. Chiudi la card quando la selezione si svuota.
- **`check:i18n` segnala una chiave mancante.** Una chiave nuova va scritta in tutte e tre le lingue, con le stesse variabili. Se manca in tedesco, il compilatore lo dice prima ancora del controllo.
- **"1 ordini eliminati."** La frase è costruita con una sola chiave. I conteggi hanno due chiavi, `.one` e `.other`, e si scrivono con `plurale()`.
- **Una pagina manca nella build.** La voce in `rollupOptions.input` deve elencare ogni pagina HTML. Una pagina nuova senza voce funziona in sviluppo, ma la build non la genera e non dà errori: te ne accorgi solo cercandola in `dist-app/`.

## Verifica

Il capitolo è completo quando:

- `npm run dev` apre `enterprise.html` senza errori in console;
- il filtro per testo e per stato combinati mostra le righe giuste, e la card "Nessun ordine corrisponde ai filtri" compare quando non ce ne sono;
- l'intestazione ordinata ha `aria-sort="ascending"` o `"descending"`, e le altre intestazioni, compresa la colonna di selezione, non hanno l'attributo;
- "Seleziona tutti" è indeterminato con alcune righe scelte, e i pulsanti di gruppo mostrano il conteggio giusto;
- la conferma riceve il focus, e "Annulla" lascia i dati com'erano;
- dopo ogni azione il focus è su un elemento della pagina, mai sul `body`: prova "Rimuovi i filtri", "Chiudi dettaglio" e "Segna come spediti";
- la regione di stato dice quanti ordini restano dopo un filtro;
- con `?tema=scuro` lo sfondo della pagina è `surface.default`, lo stesso delle card;
- con `?lingua=en&formato=de-DE` i testi sono in inglese e date e importi in formato tedesco;
- il pannello Accessibility di Storybook mostra zero violazioni sulle storie dei componenti usati, cioè `Button`, `Checkbox`, `Input`, `ComboBox`, `Card` e `Table`;
- la storia di `Checkbox` si legge in italiano, inglese e tedesco, e nel tema scuro; in `Table/ConSelezione` sono tradotte l'etichetta della casella e la didascalia, mentre intestazioni e dati restano in italiano;
- `npm run check` termina senza errori, compreso `check:i18n`.

## Esercizio

Nei dati di `enterprise.tsx` due ordini hanno lo stesso cliente, Rossi Srl. Ordina per `Cliente` e osserva in che ordine restano i due: l'ordinamento di `Table` usa solo il valore della colonna, quindi a parità di valore resta l'ordine di partenza. Poi ordina prima per `Totale` e poi per `Cliente`: l'ordine dei due cambia? Spiega perché, leggendo come `Table` tiene lo stato dell'ordinamento.

Come variante più piccola, rendi ordinabile di nuovo la colonna dei numeri d'ordine, con la selezione in una colonna a parte. Per farlo, `Column` deve accettare una colonna senza chiave dei dati: scrivi la proposta (regola 10) prima di cambiare il tipo, e indica quale chiave useresti.
