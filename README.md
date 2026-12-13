# Design system per sviluppare con l'AI

Un libro pratico e un repository di esempio per costruire un **design system** che guidi l'intelligenza artificiale nella scrittura di interfacce coerenti, accessibili e manutenibili.

Il punto di partenza è semplice: se dai a un assistente AI una richiesta generica ("fammi una pagina di login"), ottieni un risultato generico. Se gli fornisci regole, componenti e token di design chiari, ottieni codice che somiglia al tuo prodotto. Questo progetto mostra come costruire quelle regole.

## Cosa trovi qui

- **Il libro**: una guida passo passo, dai token di design ai componenti, fino al lavoro quotidiano con un assistente AI.
- **Il repository di esempio**: un'applicazione minima con un design system completo, usata come riferimento in ogni capitolo.
- **File di istruzioni per l'AI** (es. `CLAUDE.md` o `AGENTS.md`): le regole che l'assistente legge prima di scrivere codice.

## A chi è rivolto

- Sviluppatori front-end che usano assistenti AI nel lavoro quotidiano.
- Designer e product builder che vogliono rendere coerenti i prototipi generati con l'AI.
- Chiunque voglia capire come "insegnare" un proprio stile a un modello.

Non serve un'esperienza avanzata con i design system. Serve conoscere HTML, CSS e un po' di JavaScript o TypeScript.

## Struttura del repository

```
design-system-ai/
├── CLAUDE.md        # Istruzioni per l'assistente AI, lette prima di ogni modifica
├── book/            # Capitoli del libro in Markdown (figure in book/images/)
├── example-app/     # Applicazione di esempio (dal capitolo 8)
├── design-system/
│   ├── README.md    # Versioni del design system, una per capitolo
│   ├── capitolo-01/ # Versione completa alla fine del capitolo 1
│   ├── capitolo-02/ # Versione completa alla fine del capitolo 2
│   ├── capitolo-03/ # Versione completa alla fine del capitolo 3
│   ├── capitolo-04/ # Versione completa alla fine del capitolo 4
│   ├── capitolo-05/ # Versione completa alla fine del capitolo 5
│   ├── capitolo-06/ # Versione completa alla fine del capitolo 6
│   ├── capitolo-07/ # Versione completa alla fine del capitolo 7
│   ├── capitolo-08/ # Versione completa alla fine del capitolo 8
│   ├── capitolo-09/ # Versione completa alla fine del capitolo 9
│   ├── capitolo-10/ # Versione completa alla fine del capitolo 10
│   ├── capitolo-11/ # Versione completa alla fine del capitolo 11
│   └── capitolo-12/ # Versione completa alla fine del capitolo 12 (attiva)
└── ai/              # Prompt di esempio per l'assistente AI
```

## Percorso di lettura

1. **Perché un design system aiuta l'AI**: cosa succede senza regole e cosa cambia con esse.
2. **Token di design**: definire colori, spaziature e font come dati, non come valori sparsi nel codice.
3. **Componenti base**: bottoni, campi, card, con stati e varianti documentati.
4. **Componenti avanzati**: griglie e combo box, con la tastiera, i dati e le regole di accessibilità.
5. **Design system responsive**: come il design system si adatta a schermi e contenitori diversi, con token in rem e soglie documentate.
6. **Dai token al codice**: TypeScript e generazione automatica di CSS e tipi da `tokens.json`, senza più copie a mano.
7. **Tailwind CSS**: il tema generato dai token, quando usare le utility e quando le classi dei componenti.
8. **Componenti in React**: pulsanti, campi, card e combo box come componenti tipizzati, nell'applicazione di esempio.
9. **Storybook**: il catalogo dei componenti, con documentazione generata dai tipi e test su tastiera, accessibilità e aspetto.
10. **Traduzioni e localizzazione**: testi in più lingue, plurali, date e valute, lingue da destra a sinistra, traduzione automatica con l'AI.
11. **Temi e multi-brand**: tema scuro e più marchi dallo stesso sistema di token.
12. **Schermate enterprise**: form lunghi con validazione, tabelle con molti dati, stati di caricamento, vuoto ed errore.
13. **Regole per l'AI**: scrivere il file di istruzioni, con esempi di cosa fare e cosa non fare.
14. **Verifica**: come controllare che il codice generato rispetti il sistema (checklist, test visivi, lint).
15. **Evoluzione**: come aggiornare il design system senza rompere ciò che esiste.
16. **Appendice A: lo standard DTCG**: il formato dei token spiegato per intero, tipo per tipo, con esempi e con gli errori più comuni.
17. **Appendice B: un design system da zero**: da una cartella vuota a un design system funzionante, pubblicato come pacchetto e pronto per le applicazioni future.

## Come iniziare

Il primo comando scarica il repository. L'applicazione di esempio arriva con il capitolo 8: fino ad allora `npm install` e `npm run dev` non funzionano.

```bash
git clone https://github.com/federicovecce/design-system-ai.git
cd design-system-ai/example-app
npm install
npm run dev
```

Poi apri il [capitolo 1](book/01-perche-un-design-system.md) e segui i capitoli in ordine: ogni capitolo indica quale parte del repository è coinvolta.

## Stato del progetto

🚧 In lavorazione. Capitoli e codice vengono pubblicati in ordine.

- [x] [Capitolo 1: perché un design system aiuta l'AI](book/01-perche-un-design-system.md) · design system: [`capitolo-01`](design-system/capitolo-01/)
- [x] [Capitolo 2: token di design](book/02-token-di-design.md) · design system: [`capitolo-02`](design-system/capitolo-02/)
- [x] [Capitolo 3: componenti base](book/03-componenti-base.md) · design system: [`capitolo-03`](design-system/capitolo-03/)
- [x] [Capitolo 4: componenti avanzati](book/04-componenti-avanzati.md) · design system: [`capitolo-04`](design-system/capitolo-04/)
- [x] [Capitolo 5: design system responsive](book/05-responsive.md) · design system: [`capitolo-05`](design-system/capitolo-05/)
- [x] [Capitolo 6: dai token al codice](book/06-dai-token-al-codice.md) · design system: [`capitolo-06`](design-system/capitolo-06/)
- [ ] [Capitolo 7: Tailwind CSS](book/07-tailwind-css.md) · design system: [`capitolo-07`](design-system/capitolo-07/)
- [ ] [Capitolo 8: componenti in React](book/08-componenti-react.md) · design system: [`capitolo-08`](design-system/capitolo-08/)
- [ ] [Capitolo 9: Storybook](book/09-storybook.md) · design system: [`capitolo-09`](design-system/capitolo-09/)
- [ ] [Capitolo 10: traduzioni e localizzazione](book/10-traduzioni.md) · design system: [`capitolo-10`](design-system/capitolo-10/)
- [ ] [Capitolo 11: temi e multi-brand](book/11-temi-multi-brand.md) · design system: [`capitolo-11`](design-system/capitolo-11/)
- [ ] [Capitolo 12: schermate enterprise](book/12-schermate-enterprise.md) · design system: [`capitolo-12`](design-system/capitolo-12/)
- [ ] Capitolo 13: regole per l'AI
- [ ] Capitolo 14: verifica
- [ ] Capitolo 15: evoluzione
- [ ] [Appendice A: lo standard DTCG](book/appendice-a-dtcg.md)
- [ ] [Appendice B: un design system da zero](book/appendice-b-design-system-da-zero.md)

## Come viene usata l'intelligenza artificiale

Il libro è scritto dall'autore. L'intelligenza artificiale viene usata per sei scopi:

1. **Revisione delle bozze.** Per correggere i testi scritti a mano e renderli più semplici da leggere e grammaticalmente corretti.
2. **Generazione del codice.** Per scrivere il codice degli esempi, come si farebbe nel lavoro quotidiano di uno sviluppatore software.
3. **Ricerca delle fonti.** Per cercare le citazioni e i riferimenti, che poi vanno verificati.
4. **Impaginazione.** Per la struttura e l'aspetto del libro e dei documenti che lo compongono.
5. **Gestione del repository git.** Per i rami, i commit e la pubblicazione dei capitoli.
6. **Creazione delle immagini.** Per le figure in SVG che accompagnano il testo.

> **Disclaimer.** Tutto ciò che è prodotto con l'aiuto dell'intelligenza artificiale è riletto e approvato manualmente dall'autore. Possono comunque sfuggire degli errori.

## Contribuire

Segnalazioni, correzioni e domande sono benvenute tramite *Issues*. Per modifiche al testo o al codice apri una *Pull Request* con una breve descrizione di cosa cambia e perché.

## Licenza

- **Codice** (design system, componenti, esempi e configurazioni): [GNU General Public License v3.0](LICENSE). Puoi usarlo, modificarlo e ridistribuirlo, ma le versioni che distribuisci devono restare sotto la stessa licenza.
- **Testo del libro** e figure (`book/`): [Creative Commons Attribuzione - Non commerciale 4.0 Internazionale](LICENSE-TESTO) (CC BY-NC 4.0). Puoi condividerlo e adattarlo citando l'autore, ma non per fini commerciali senza il consenso dell'autore.
