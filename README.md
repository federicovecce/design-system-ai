# Design system per sviluppare con l'AI

Libro e repository di esempio, in italiano, per costruire un **design system** che guidi l'intelligenza artificiale nella scrittura di interfacce coerenti, accessibili e manutenibili: l'assistente segue le regole perché sono scritte, controllate e verificabili.

*English: a free Italian book and example repository on building a design system that guides AI coding assistants (tokens, React components, Storybook, themes, i18n, rules files and automatic checks).*

## Da dove cominciare

- **Vuoi il libro in PDF:** [scarica il PDF](https://github.com/federicovecce/design-system-ai/releases/latest/download/design-system-ai-interno.pdf) (458 pagine, 17 × 24 cm), oppure vedi la [release](https://github.com/federicovecce/design-system-ai/releases/latest).
- **Vuoi il libro cartaceo:** [compralo su Amazon](https://www.amazon.it/dp/B0HYDTHSCS).
- **Hai cinque minuti:** leggi il [capitolo 1](book/01-perche-un-design-system.md), poi il [capitolo 16](book/16-regole-per-ai.md) sulle regole per l'assistente.
- **Vuoi provare il codice:** vai a [Come iniziare](#come-iniziare).
- **Vuoi seguire il libro:** parti dal [percorso di lettura](#percorso-di-lettura).

## Il punto di partenza

Il punto di partenza è semplice: se dai a un assistente AI una richiesta generica ("fammi una pagina di login"), ottieni un risultato generico. Se gli fornisci regole, componenti e token di design chiari, ottieni codice che somiglia al tuo prodotto. Questo progetto mostra come costruire quelle regole.

## Cosa trovi qui

- **Il libro**: una guida passo passo, dai token di design ai componenti, fino al lavoro quotidiano con un assistente AI.
- **Il repository di esempio**: un'applicazione minima con un design system completo, usata come riferimento in ogni capitolo.
- **Il file di istruzioni per l'AI**, `CLAUDE.md`: le regole che l'assistente legge prima di scrivere codice. Altri strumenti usano file equivalenti con nomi diversi, come `AGENTS.md`; il capitolo 16 spiega come tenerli allineati.

## A chi è rivolto

- Sviluppatori front-end che usano assistenti AI nel lavoro quotidiano.
- Designer e product builder che vogliono rendere coerenti i prototipi generati con l'AI.
- Chiunque voglia capire come "insegnare" un proprio stile a un modello.

Non serve un'esperienza avanzata con i design system. Serve conoscere HTML, CSS e un po' di JavaScript o TypeScript. I capitoli da 1 a 5 si seguono con un editor e un browser. Dal capitolo 6 servono anche Node.js e il terminale, e dal capitolo 8 il codice è in React: il libro spiega quanto basta per seguirlo.

## Struttura del repository

```text
design-system-ai/
├── CLAUDE.md        # Istruzioni per l'assistente AI, lette prima di ogni modifica
├── LICENSE          # Licenza del codice (GPL v3)
├── LICENSE-TESTO    # Licenza del testo e delle figure (CC BY-NC 4.0)
├── .gitattributes   # Fine riga uniforme (LF) per tutti i file
├── .gitignore       # File generati in stampa/ (PDF interno, EPUB, copertina ebook)
├── .githooks/       # Controlli prima del commit e sul messaggio (capitolo 17), da attivare con git config core.hooksPath .githooks
├── book/            # Capitoli del libro in Markdown (figure in book/images/)
├── example-app/     # Rimando: dal capitolo 8 l'applicazione di esempio è in design-system/capitolo-NN/example-app/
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
│   ├── capitolo-12/ # Versione completa alla fine del capitolo 12
│   ├── capitolo-13/ # Versione completa alla fine del capitolo 13: date ISO e fusi orari
│   ├── capitolo-14/ # Versione completa alla fine del capitolo 14
│   └── capitolo-15/ # Versione completa alla fine del capitolo 15 (attiva)
├── pacchetto/       # Il design system come pacchetto npm (appendice B, passo 6; appendice C)
├── applicazione/    # L'applicazione di gestione ordini dell'appendice C, con il suo CLAUDE.md
├── stampa/          # Script per il PDF di stampa e per l'ebook EPUB (i file generati non sono nel repository)
├── .github/         # Controlli su pull request e main (check.yml, capitolo 17) e pubblicazione su GitHub Pages (pages.yml, appendice C)
└── ai/              # Prompt di esempio, richieste di prova, controllo dei rimandi di CLAUDE.md e dei commit che toccano i controlli
```

## Percorso di lettura

1. **Perché un design system aiuta l'AI**: cosa succede senza regole e cosa cambia con esse.
2. **Token di design**: definire colori, spaziature e font come dati, non come valori sparsi nel codice.
3. **Componenti base**: bottoni, campi, card, con stati e varianti documentati.
4. **Componenti avanzati**: griglie, combo box e tabelle, con la tastiera, i dati e le regole di accessibilità.
5. **Design system responsive**: come il design system si adatta a schermi e contenitori diversi, con token in rem e soglie documentate.
6. **Dai token al codice**: TypeScript e generazione automatica di CSS e tipi da `tokens.json`, senza più copie a mano.
7. **Tailwind CSS**: il tema generato dai token, quando usare le utility e quando le classi dei componenti.
8. **Componenti in React**: pulsanti, campi, card e combo box come componenti tipizzati, nell'applicazione di esempio.
9. **Storybook**: il catalogo dei componenti, con una storia per ogni stato, i controlli per cambiare le proprietà, le storie con test di interazione e il pannello di accessibilità.
10. **Traduzioni e localizzazione**: testi in più lingue, plurali, date e valute, lingue da destra a sinistra, traduzione automatica con l'AI.
11. **Formati e preferenze dell'utente**: numeri, valute, date e ore nel formato scelto dall'utente, distinto dalla lingua, e la lettura di ciò che l'utente digita.
12. **Date, formato ISO e formato di visualizzazione**: come si salva e si scambia una data, come si mostra, e le conversioni tra le due forme.
13. **Fusi orari**: salvare un istante, mostrarlo nel fuso dell'utente o dell'evento, ora legale e appuntamenti ricorrenti.
14. **Temi e multi-brand**: tema scuro e più marchi dallo stesso sistema di token.
15. **Schermate enterprise**: un elenco con filtri, tabella ordinabile, selezione e azioni di gruppo, pannello di dettaglio e stati della schermata.
16. **Regole per l'AI**: scrivere il file di istruzioni, con esempi di cosa fare e cosa non fare.
17. **Verifica**: come controllare che il codice generato rispetti il sistema: i controlli di `npm run check`, il contrasto per tema, la checklist di rilettura, e che cosa resta da decidere, come i test visivi.
18. **Evoluzione**: come aggiornare il design system senza rompere ciò che esiste.
Le appendici si leggono quando servono:

- **Appendice A: lo standard DTCG**: il formato dei token spiegato per intero, tipo per tipo, con esempi e con gli errori più comuni.
- **Appendice B: un design system da zero**: da una cartella vuota e dalla versione del capitolo 15 a un design system proprio, pubblicato come pacchetto e pronto per le applicazioni future.
- **Appendice C: un'applicazione con il design system e l'AI**: un'applicazione intera costruita sul pacchetto dell'Appendice B, con più pagine, dati dal server, form, lingue, preferenze e temi.
- **Appendice D: fonti e riferimenti**: gli indirizzi delle fonti esterne citate dal libro, dagli standard di accessibilità a RFC 3339, dall'archivio IANA alla documentazione degli assistenti AI.
- **Appendice E: glossario**: i termini usati nel libro, con il capitolo che li spiega.
- **Appendice F: adottare una libreria di comportamento**: quando mettere una libreria sotto un componente, con una prova sulla combo box e React Aria.

## Come iniziare

Il primo comando scarica il repository. Gli altri avviano l'applicazione di esempio della versione attiva del design system. I capitoli da 1 a 5 non ne hanno bisogno: i loro esempi sono file HTML da aprire nel browser.

```bash
git clone https://github.com/federicovecce/design-system-ai.git
cd design-system-ai/design-system/capitolo-15
npm install
npm run dev
```

Poi apri il [capitolo 1](book/01-perche-un-design-system.md) e segui i capitoli in ordine: ogni capitolo indica quale parte del repository è coinvolta.

## Stato del progetto

Tutti i capitoli, le appendici e il codice sono nel repository. Il PDF del libro non è nel repository, perché è un file generato: si scarica dalla [release](https://github.com/federicovecce/design-system-ai/releases/latest) e si rifà con `node stampa/genera-pdf.mjs`. Il libro è in revisione: ogni capitolo porta la riga BOZZA finché il testo non è approvato.

- [x] [Capitolo 1: perché un design system aiuta l'AI](book/01-perche-un-design-system.md) · design system: [`capitolo-01`](design-system/capitolo-01/)
- [x] [Capitolo 2: token di design](book/02-token-di-design.md) · design system: [`capitolo-02`](design-system/capitolo-02/)
- [x] [Capitolo 3: componenti base](book/03-componenti-base.md) · design system: [`capitolo-03`](design-system/capitolo-03/)
- [x] [Capitolo 4: componenti avanzati](book/04-componenti-avanzati.md) · design system: [`capitolo-04`](design-system/capitolo-04/)
- [x] [Capitolo 5: design system responsive](book/05-responsive.md) · design system: [`capitolo-05`](design-system/capitolo-05/)
- [x] [Capitolo 6: dai token al codice](book/06-dai-token-al-codice.md) · design system: [`capitolo-06`](design-system/capitolo-06/)
- [x] [Capitolo 7: Tailwind CSS](book/07-tailwind-css.md) · design system: [`capitolo-07`](design-system/capitolo-07/)
- [x] [Capitolo 8: componenti in React](book/08-componenti-react.md) · design system: [`capitolo-08`](design-system/capitolo-08/)
- [x] [Capitolo 9: Storybook](book/09-storybook.md) · design system: [`capitolo-09`](design-system/capitolo-09/)
- [x] [Capitolo 10: traduzioni e localizzazione](book/10-traduzioni.md) · design system: [`capitolo-10`](design-system/capitolo-10/)
- [x] [Capitolo 11: formati e preferenze dell'utente](book/11-formati-preferenze-utente.md) · design system: [`capitolo-11`](design-system/capitolo-11/)
- [x] [Capitolo 12: date, formato ISO e formato di visualizzazione](book/12-date-formato-iso.md) · design system: [`capitolo-12`](design-system/capitolo-12/)
- [x] [Capitolo 13: fusi orari](book/13-fusi-orari.md) · design system: [`capitolo-13`](design-system/capitolo-13/)
- [x] [Capitolo 14: temi e multi-brand](book/14-temi-multi-brand.md) · design system: [`capitolo-14`](design-system/capitolo-14/)
- [x] [Capitolo 15: schermate enterprise](book/15-schermate-enterprise.md) · design system: [`capitolo-15`](design-system/capitolo-15/)
- [x] [Capitolo 16: regole per l'AI](book/16-regole-per-ai.md)
- [x] [Capitolo 17: verifica](book/17-verifica.md)
- [x] [Capitolo 18: evoluzione](book/18-evoluzione.md)
- [x] [Appendice A: lo standard DTCG](book/appendice-a-dtcg.md)
- [x] [Appendice B: un design system da zero](book/appendice-b-design-system-da-zero.md)
- [x] [Appendice C: un'applicazione con il design system e l'AI](book/appendice-c-applicazione.md)
- [x] [Appendice D: fonti e riferimenti](book/appendice-d-fonti.md)
- [x] [Appendice E: glossario](book/appendice-e-glossario.md)
- [x] [Appendice F: adottare una libreria di comportamento](book/appendice-f-libreria-di-comportamento.md)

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
