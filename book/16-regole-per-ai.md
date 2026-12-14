# Capitolo 16: regole per l'AI

Le regole per l'assistente sono cresciute un capitolo alla volta: ogni volta che il sistema ha guadagnato un pezzo, `CLAUDE.md` ha guadagnato una regola. Oggi ce ne sono diciassette, numerate nell'ordine in cui sono nate, più due sezioni senza numero sulle date e sui fusi orari; alcune sono già rimaste indietro rispetto al codice. Le regole dei capitoli 11, 12 e 13 ci serviranno come esempi, perché mostrano due modi diversi di aggiungere una regola: con un numero, o con una sezione.

Questo capitolo non aggiunge regole. Le riordina, spiega come si scrive una regola che l'assistente segue davvero, e come capire se funziona. Non crea una cartella di versione: il capitolo non aggiunge codice, quindi la versione attiva resta `design-system/capitolo-15/`. Lo dichiarano anche il `design-system/README.md` e il testo qui sotto.

Il file di riferimento è `CLAUDE.md` nella radice del repository. Gli esempi di codice vengono dalla versione attiva, `design-system/capitolo-15/`.

## Promesse da mantenere

Il libro ha già rimandato a questo capitolo in alcuni punti:

- Capitolo 1: le regole d'uso in forma leggibile dall'AI, e le decisioni di partenza da riprendere.
- Capitolo 5: le regole responsive. Sono in fondo al capitolo, nella sezione "Le regole che ne derivano", e non sono ancora in `CLAUDE.md`.
- Capitolo 15: il riordino delle regole raccolte fin qui.
- Appendice B: il `CLAUDE.md` completo e le istruzioni distribuite con il pacchetto.

## Come l'assistente legge le istruzioni

Un assistente che lavora nel repository legge `CLAUDE.md` come contesto prima di scrivere codice. Non lo esegue e non lo verifica: decide da solo quanto peso dare a ogni frase. Questo cambia il modo di scrivere le regole in tre modi.

**Le istruzioni, la documentazione e gli esempi non pesano uguale.** Nel repository ci sono tre tipi di testo, e l'assistente li usa in modo diverso:

- le **istruzioni** (`CLAUDE.md`) dicono che cosa fare e che cosa evitare;
- la **documentazione** (il `README.md` di un componente, `docs/regole-d-uso.md`) spiega come funziona una cosa e quali casi sono da evitare;
- gli **esempi** (le storie, `example-app/enterprise.tsx`) mostrano un modello concreto da copiare.

Quando una regola e un esempio dicono cose diverse, l'assistente tende a seguire l'esempio. Per questo una regola deve essere coerente con il codice che la mostra, e il codice deve essere coerente con la regola.

**Una regola vaga viene ignorata, una precisa viene seguita.** "Usa testi chiari" non dice a chi scrive il codice che cosa controllare. "I pulsanti descrivono l'azione ('Salva', 'Elimina'), non 'OK' o 'Clicca qui'" dice quale parola cercare e quale usare al suo posto. La differenza non è di stile: la seconda regola si può seguire e si può controllare.

**Che cosa l'assistente non può sapere se non glielo si scrive.** Non sa quale versione del design system è attiva, né che le cartelle `capitolo-NN` sono copie storiche. Non sa che i componenti non si possono aggiungere senza chiedere, né che `npm run check` esiste. Non sa quali termini hanno una traduzione fissa. Tutto questo va scritto nel file, con il percorso esatto. Quello che non è scritto, per l'assistente non esiste.

## Dove sta ogni cosa

Una regola sta in un posto solo. Il file di istruzioni dice quale regola vale, e rimanda al file che contiene il dettaglio:

| Che cosa | Dove sta | Che cosa contiene |
|---|---|---|
| Regole e modo di lavorare | `CLAUDE.md` | le diciassette regole, le sezioni sulle date e sui fusi, le fonti di verità, un esempio |
| Dettaglio e casi da evitare | `design-system/capitolo-15/docs/regole-d-uso.md` | le ragioni e gli errori comuni |
| Modelli di schermata | `design-system/capitolo-15/docs/schermate-enterprise.md` | struttura, componenti e regole per le schermate |
| Uso di un componente | `README.md` nella cartella del componente | proprietà, stati, varianti |
| Esempi di uso | le storie `*.stories.tsx` | una storia per variante e stato |
| Contratto dei componenti | i tipi TypeScript in `src/ui/` | proprietà accettate, varianti |
| Valori di design | `tokens/tokens.json` | colori, spaziature, font, temi, marchi |
| Testi e termini | `src/i18n/messaggi.ts` e `src/i18n/glossario.md` | testi nelle tre lingue e termini fissi |

Il rimando evita le copie. Se la regola sui testi elenca le storie non ancora convertite, e la stessa lista compare anche nel capitolo 10, due mesi dopo la lista non è più quella vera in nessuno dei due posti. Meglio che il capitolo rimandi alla regola, e la regola rimandi al file che cambia con il codice.

Alcune regole non servono più nel file, perché uno strumento le controlla già. Il controllo sulle classi Tailwind (`npm run lint:css`) rifiuta `dark:` e le dimensioni prese dalla scala di spaziatura: la regola può dire "usa le utility del tema" e rimandare al controllo, senza ripetere l'elenco di ciò che è vietato. La regola non deve dire che cosa controlla lo strumento: deve dire che cosa lo strumento non vede.

## Com'è fatta una buona regola

Una regola che l'assistente segue ha sei parti. Non tutte sono obbligatorie, ma l'assenza di una va giustificata.

![Anatomia di una regola: cosa fare, perché in una riga, un esempio da fare, un esempio da non fare, il controllo che la verifica e il caso non previsto, in cui l'assistente si ferma e chiede](images/57-anatomia-regola.svg)

1. **Che cosa fare.** La frase principale dice l'azione, non il divieto. "Usa solo token" è un divieto. "Per i colori usa `var(--color-action-primary)`" è un'azione.
2. **Il motivo, in una riga.** Perché la regola esiste. L'assistente applica meglio una regola che capisce.
3. **Un esempio da fare.** Un frammento corto, copiabile, che rispetta la regola.
4. **Un esempio da non fare.** Il caso più probabile di sbaglio, scritto come l'assistente lo scriverebbe davvero.
5. **Il controllo.** Il comando che la verifica, quando esiste. Se non esiste, la regola lo dichiara.
6. **Il caso non previsto.** Che cosa fare quando la regola non basta: fermarsi e chiedere, non inventare.

L'ultima parte è quella che manca più spesso. Senza di essa, l'assistente davanti a un caso nuovo sceglie da solo, e una scelta fatta da solo diventa un precedente.

### Tre regole riscritte, prima e dopo

**Regola 1, usa solo token.**

Prima:

> Usa i token, non valori fissi.

Dopo:

> Usa solo token. Per i colori usa le variabili semantiche, come `var(--color-action-primary)` o `var(--color-text-default)`; per spaziature e font `var(--space-md)` e `var(--font-size-md)`. I primitivi (`--color-brand-600`) servono a definire i ruoli, non si usano nei componenti. Il motivo: un valore fisso non cambia con il tema. Controllo: `npm run lint:css` rifiuta i valori arbitrari nelle classi Tailwind e `tokens/usage.mjs` rifiuta le variabili che non esistono. Nessun controllo cerca un colore esadecimale scritto a mano in un CSS: è un limite noto, e fino a quando non c'è il controllo la regola si verifica in revisione.

**Regola 6, testi chiari.**

Prima:

> I testi devono essere chiari.

Dopo:

> I pulsanti descrivono l'azione: "Salva", "Elimina". Non "OK", "Clicca qui" o "Invia" quando l'azione è un'altra. Controllo: nessuno automatico. Il caso non previsto: un testo che non si capisce senza il contesto va segnalato, non inventato.

La seconda versione è più lunga, e non ha un controllo. Lo dichiara, invece di fingere che ci sia.

**Regola 17, formati (capitolo 11).**

Prima:

> Formatta i numeri e le date in modo coerente.

Dopo:

> Numeri, importi, percentuali, date e ore si formattano e si leggono solo con le funzioni di `src/i18n/formati.ts` (`useFormati()`), mai con `Intl` né con codici di lingua scritti a mano. I valori si salvano in forma neutra. Controllo: `npm run check:formati`.

Il confronto mostra la differenza che conta: la prima versione lascia all'assistente la scelta di come formattare, la seconda la toglie, e dice dove trovare la funzione giusta.

### Due esempi da copiare

Un esempio da fare e uno da non fare, nella stessa forma usata in `CLAUDE.md`:

Richiesta: "Aggiungi un pulsante per confermare l'ordine."

Da fare:

```html
<button class="button button--primary" type="button">Conferma ordine</button>
```

Da non fare:

```html
<div style="background:#1f6f78;color:#fff;padding:12px;border-radius:6px" onclick="confirmOrder()">Conferma</div>
```

Il secondo esempio sbaglia in quattro modi, e ciascuno corrisponde a una regola: colori fissi (regola 1), un `div` al posto di un `button` (regola 2), nessun focus da tastiera (regola 5), un testo generico (regola 6). Un esempio sbagliato funziona meglio di una regola astratta, perché l'assistente lo riconosce quando lo scrive.

## Riordinare le regole

Oggi le regole sono in ordine di nascita. Per leggerle conviene un ordine per argomento:

- **Token e valori:** regole 1, 8, 9.
- **Componenti e React:** regole 2, 3, 4, 10, 11.
- **Accessibilità:** regola 5.
- **Testi:** regole 6 e 12.
- **Formati, date e fusi:** regola 17 e le sezioni sulle date e sui fusi.
- **Temi e marchi:** regole 13, 14, 15.
- **Schermate:** regola 16.
- **Lavoro quotidiano:** regole 4 e 7.

Il riordino però cambia i numeri, e i numeri sono già citati nel libro. I capitoli da 9 a 15 e l'appendice B rimandano alle regole 7, 10, 11, 12, 13, 15, 16 e 17. Cambiare numero a una regola senza aggiornare quei capitoli produce rimandi sbagliati, cioè esattamente il tipo di errore che una regola sbagliata produce nell'assistente.

**Proposta.** Per ora niente riordino dei numeri. Ogni regola ha un nome stabile, e l'indice (in cima a `CLAUDE.md`, o in una tabella) raggruppa le regole per argomento. Il numero resta come rimando interno. Le citazioni nel libro restano vere finché i numeri restano uguali.

### Regole con un numero e sezioni senza numero

Il capitolo 11 ha aggiunto la regola **17**, sui formati, in fondo all'elenco numerato. I capitoli 12 e 13 hanno scelto un'altra strada: le regole sulle date e sui fusi orari sono due sezioni a parte, "Date (capitolo 12)" e "Fusi orari (capitolo 13)", con un elenco puntato e senza numero. Sono regole come le altre, ma il libro non può citarle con un numero.

Oggi quindi non c'è un conflitto di numeri: 1–17 sono le regole numerate, e le due sezioni hanno solo un titolo. Il conflitto arriverebbe se le sezioni ricevessero un numero. Devono ricevere **18** e **19**, non un numero già usato, e la scelta va scritta in `CLAUDE.md` nello stesso commit che aggiorna i capitoli che le citano.

Un tempo la sezione sulle date aveva anche un limite scritto nel testo: valeva solo per una cartella, perché la versione attiva di allora non conteneva il codice delle date. Era una regola che dipendeva da una versione, e lo diceva. È il tipo di eccezione che l'assistente deve trovare scritta, non dedurre; e quando la versione attiva è stata ricostruita sopra il capitolo 13, la nota è stata tolta nello stesso commit, come chiede la sezione che segue.

## Le regole che invecchiano

Una regola diventa falsa quando il codice cambia e la regola no. Succede in tre modi.

**Gli elenchi dentro le regole.** La regola 12 elenca le storie di `Card`, `Grid`, `Table` e `ComboBox` come "non ancora convertite", e la regola 15 elenca i "limiti noti" del tema scuro. Ogni elenco va aggiornato quando cambia il codice, ed è facile che nessuno lo faccia. Un elenco di debiti va tenuto in un file a parte, con la regola che lo cita.

**Le regole rimaste indietro rispetto al codice.** La regola 16 nomina "il messaggio di notifica" tra i componenti che mancano. L'appendice B spiega che il messaggio di notifica esiste ormai come `Notice` e che la regola va corretta, e la correzione è scritta lì. Finché la correzione non entra in `CLAUDE.md`, un assistente che legge la regola rifiuterà di usare `Notice`. L'appendice lo dice con una frase che vale per tutto il capitolo: una regola rimasta indietro rispetto al codice è peggio di una regola che manca.

**La proposta per le regole invecchiate.** Un file `docs/debiti.md` nella versione attiva raccoglie gli elenchi di cose non convertite, i limiti noti e i componenti mancanti. La regola che lo cita dice solo "vedi `docs/debiti.md`". Chi cambia il codice aggiorna il file nella stessa modifica.

**Chi aggiorna le regole, e quando.** La regola si aggiorna insieme alla modifica che la rende falsa, nello stesso commit. Non in un commit di manutenzione a parte, che arriva sempre dopo. Ogni capitolo che aggiunge codice aggiorna nella stessa passata `README.md`, `design-system/README.md`, `CLAUDE.md` e `ai/prompt-di-esempio.md`, quando servono.

## Le istruzioni fuori da questo repository

Le istruzioni per l'assistente non stanno tutte nella radice del repository.

- **Il file distribuito con il pacchetto (appendice B).** Il pacchetto che il lettore costruisce ha il suo `CLAUDE.md`, con i percorsi del pacchetto e non del repository. Le regole vanno tenute allineate tra i due file, e l'appendice dice quali righe cambiano.
- **Il `CLAUDE.md` dell'applicazione (appendice C).** L'applicazione eredita le regole del pacchetto e ne aggiunge alcune, specifiche per il prodotto. Il file dell'applicazione dice esplicitamente che cosa eredita, per non ripetere le regole del pacchetto.
- **Istruzioni per cartella.** Quando design system e applicazione convivono nello stesso repository, un `CLAUDE.md` in una sottocartella può aggiungere regole locali. Vanno scritte come aggiunte, non come riscritture: il file della radice resta la fonte.
- **Altri assistenti.** Alcuni strumenti leggono `AGENTS.md` invece di `CLAUDE.md`. Il repository ha oggi un solo file. Le scelte sono due: una sola fonte, e l'altro file è un rimando; oppure due copie, che vanno tenute allineate. La seconda è più fragile, e per questo la proposta è la prima.

## Oltre il file di istruzioni

Il file di istruzioni è la parte più visibile, ma ci sono altri posti dove l'assistente trova indicazioni.

- **I prompt di esempio in `ai/`.** `ai/prompt-di-esempio.md` contiene richieste complete, pronte da incollare. Servono come modello per chi scrive una richiesta, e l'assistente le legge come esempi. Citano percorsi della versione attiva: quando la versione cambia, vanno aggiornati nella stessa passata.
- **Procedure per i lavori che si ripetono.** Un componente nuovo, una chiave di testo, un marchio: sono le operazioni che il libro fa più spesso, e ciascuna ha dei passi precisi. Oggi i passi sono nei capitoli e nei prompt. Si possono mettere in una procedura riutilizzabile, ma è una dipendenza in più da decidere, e per questo non è fatta in questo capitolo.
- **Accesso al catalogo e ai controlli.** L'assistente lavora meglio se può eseguire `npm run check` e leggere il catalogo delle storie, non solo il testo delle regole. Un controllo che fallisce dice il problema con più precisione di una regola letta.
- **Le versioni storiche `capitolo-NN`.** Il file dice di non toccarle. Il motivo è pratico: le cartelle storiche contengono copie degli stessi componenti, e un assistente che trova un pulsante con lo stesso nome in due posti può modificare quello sbagliato. La regola "Fonti di verità" dice quale cartella usare, e il motivo è una riga.

## Capire se le regole funzionano

Una regola va provata, non letta. Il metodo è semplice, e va ripetuto ogni volta che le regole cambiano.

**La stessa richiesta, con e senza regole.** È l'esercizio del capitolo 1, rifatto alla fine del libro: una richiesta, fatta prima senza il file di istruzioni e poi con il file. Il capitolo non riporta risultati: l'esercizio va fatto nel repository, con le richieste scritte e il risultato annotato.

**Un insieme di richieste di prova.** Un file con una decina di richieste, da ripetere dopo ogni modifica delle regole. Per esempio: un pulsante di conferma, una tabella con una data, una pagina di login, un marchio nuovo, un pulsante di eliminazione. La proposta è `ai/richieste-di-prova.md`, che non è creato in questo capitolo.

**Che cosa contare.** Per ogni risultato si contano pochi valori, che si possono verificare:

- valori di colore o dimensioni fissi fuori dai token;
- componenti riscritti nella pagina invece di importati da `src/`;
- testi scritti nel codice invece che come chiavi;
- classi Tailwind non ammesse (questo lo conta già `npm run lint:css`).

**Quando l'assistente ignora una regola.** Le cause più comuni sono tre. La regola è scritta male: è vaga, o non ha un esempio. Due regole sono in conflitto: una dice di usare un componente, un'altra un elemento semplice. Il file è troppo lungo, e la regola importante è sepolta tra le altre. Prima di riscrivere la regola si controlla quale delle tre è.

**Che cosa resta compito dei controlli.** Le regole dicono che cosa fare. Se il risultato è giusto lo dicono i controlli del capitolo 17: lint, tipi, storie, verifica dei token e dei testi. Una regola che non ha un controllo dichiara che è una revisione, e non finge.

## Il repository dopo questo capitolo

Questo capitolo non cambia `CLAUDE.md`, non aggiunge una cartella di versione e non aggiunge controlli. Propone:

1. un controllo sui valori esadecimali nei CSS dei componenti, che oggi non esiste (regola 1);
2. un controllo che verifichi che ogni componente in `src/ui/` abbia un file di storie con una storia per variante (regola 11): `build:storybook` compila le storie, ma non controlla che esistano tutte;
3. un controllo che verifichi che i percorsi citati in `CLAUDE.md` esistano, così un file spostato non lascia una regola che rimanda al nulla;
4. il file `docs/debiti.md` e il file `ai/richieste-di-prova.md`;
5. le cinque regole responsive del capitolo 5 nel `CLAUDE.md`, con nomi stabili.

Ogni proposta è una decisione per il lettore. Il capitolo non la applica.

## Prova

Scegli una regola del tuo `CLAUDE.md`. Riscrivila con le sei parti: che cosa fare, perché, un esempio da fare, un esempio da non fare, il controllo, il caso non previsto. Se una parte manca, scrivi perché. Se il controllo non esiste, scrivi che è una revisione.

## Errori tipici

- **La regola che dice che cosa non fare, senza dire che cosa fare.** "Non usare colori fissi" lascia l'assistente senza una strada. Dì quale variabile usare.
- **La regola copiata in due file.** Dopo un mese i due file dicono cose diverse. Un rimando basta.
- **L'elenco di cose da fare che nessuno aggiorna.** Va in un file di debiti, con la regola che lo cita.
- **Il numero cambiato senza aggiornare il libro.** Le citazioni "regola 12" si rompono. Usa il nome.
- **La regola senza il caso non previsto.** L'assistente sceglie da solo, e la sua scelta diventa il riferimento.

## Domande frequenti

**Quante regole deve avere `CLAUDE.md`?** Quelle che il sistema fa rispettare o che nessun controllo può verificare. Una regola che duplica un controllo si può togliere, e la regola che resta dice dove sta il controllo.

**Serve un file per ogni componente?** No. Il `README.md` del componente e le storie bastano. Il file di istruzioni rimanda a loro.

**Si può scrivere la regola in inglese?** Il repository è in italiano, e il file di istruzioni deve restare nella lingua del team. Un assistente legge bene l'italiano, e la terminologia fissa sta nel glossario.

**Quando si riscrive una regola?** Quando cambia il codice che la rende vera, nello stesso commit.

## Verifica

Controlla il capitolo con queste domande:

- Ogni regola citata come numero esiste ancora nel file, con lo stesso contenuto?
- I percorsi citati in `CLAUDE.md` esistono nella versione attiva?
- Ogni regola ha un esempio da fare e uno da non fare, o dichiara perché no?
- Ogni regola che dice "verifica con" indica un comando che esiste in `package.json`?

## Esercizio

Scegli tre regole del tuo file. Per ciascuna scrivi la versione prima e la versione dopo, con le sei parti. Poi scrivi due richieste di prova, una per regola, e prova a eseguirle con il file vecchio e con il file nuovo. Annota che cosa cambia.

## Riepilogo

- Il file di istruzioni è letto come contesto, non eseguito: una regola deve essere precisa, con un esempio e un controllo.
- Una regola sta in un posto solo, e gli elenchi che cambiano vanno in un file di debiti.
- I numeri delle regole sono citati nel libro: per ora i nomi restano stabili, e le sezioni su date e fusi, se avranno numeri, saranno 18 e 19.
- Le regole si provano con richieste di prova, non si leggono soltanto.
- Il capitolo non aggiunge regole, controlli o codice: propone quelli che mancano.
