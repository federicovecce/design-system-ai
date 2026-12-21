# Design system: le versioni del libro

Il design system evolve insieme al libro. Ogni capitolo ha la sua versione completa in una cartella dedicata, così chi legge può confrontare due capitoli e vedere cosa è cambiato.

| Versione | Capitolo | Cosa introduce |
|---|---|---|
| [`capitolo-01/`](capitolo-01/) | 1: perché un design system aiuta l'AI | Token primitivi, primo componente `button`, regole d'uso di partenza |
| [`capitolo-02/`](capitolo-02/) | 2: token di design | Token semantici (ruoli) e `button` che li usa; tokens.json nel formato DTCG già dal capitolo 1 |
| [`capitolo-03/`](capitolo-03/) | 3: componenti base | `input` e `card`, token semantici per bordi e errori |
| [`capitolo-04/`](capitolo-04/) | 4: componenti avanzati | `grid`, `combo-box` e `table`, token di layout per colonne ed elenchi |
| [`capitolo-05/`](capitolo-05/) | 5: design system responsive | Token `rem` per i font, altezza minima dei controlli, soglie di pagina in `docs/breakpoint.md` |
| [`capitolo-06/`](capitolo-06/) | 6: dai token al codice | `tokens.json` come fonte, `tokens.css` e `tokens.ts` generati, validazione e build |
| [`capitolo-07/`](capitolo-07/) | 7: Tailwind CSS | `theme.css` generato per `@theme`, utility dai token, controllo dei valori arbitrari |
| [`capitolo-08/`](capitolo-08/) | 8: componenti in React | `src/ui/` con componenti tipizzati, applicazione di esempio con Vite |
| [`capitolo-09/`](capitolo-09/) | 9: Storybook | Storie per ogni componente e stato in `src/ui/`, catalogo statico con controlli e test di accessibilità |
| [`capitolo-10/`](capitolo-10/) | 10: traduzioni e localizzazione | Testi per chiave in `src/i18n/` (italiano, inglese, tedesco), plurali e formati con `Intl`, selettore di lingua in Storybook, controllo `check:i18n` |
| [`capitolo-11/`](capitolo-11/) | 11: formati e preferenze dell'utente | Modulo `src/i18n/formati.ts` per numeri, importi, date e ore, regione e ore separate dalla lingua (`FormatoProvider`), lettura di numeri e date digitati (`leggiNumero`, `leggiData`), controllo `check:formati`, selettore Formato in Storybook |
| [`capitolo-12/`](capitolo-12/) | 12: date, formato ISO e formato di visualizzazione | Modulo `src/date/iso.ts` con tre tipi di data (`DataIso`, `IstanteIso`, `DataOraLocale`), conversioni in entrambe le direzioni, calcoli sul calendario (giorni lavorativi, settimana ISO, età), formattatori `dataOra` e `dataPerCampo`, componente `Data` con l'elemento `time`, controllo `check:date` con test in più fusi |
| [`capitolo-13/`](capitolo-13/) | 13: fusi orari | Istanti in UTC mostrati nel fuso dell'utente o dell'evento (`src/date/fusi.ts`), nomi dei fusi controllati e aggiornati (`fusoCanonico`), ora legale (ore inesistenti e ripetute), ricorrenze nel fuso del luogo, fuso tra le preferenze di formato e `nomeFuso` in quattro forme, componente `Data` con `fuso` e `conFuso`, selettore Fuso in Storybook, test in `src/date/fusi.test.mjs` anche per i fusi fuori dall'Europa e in più fusi della macchina |
| [`capitolo-14/`](capitolo-14/) | 14: temi e multi-brand | Tema scuro (`[data-theme="dark"]`) e marchio 2 (`[data-brand="marchio-2"]`) come sostituzioni dei ruoli semantici, selettore di tema e marchio in Storybook, storie nei due temi per tutti i componenti, `Data` compreso. Parte dalla versione 13, con formati, date e fusi |
| [`capitolo-15/`](capitolo-15/) | 15: schermate enterprise | Modelli di schermata in `docs/schermate-enterprise.md`, componente `Checkbox`, colonna di selezione in `Table`, schermata di elenco con filtri, ordinamento e azioni di gruppo in `example-app/enterprise.tsx`, con i testi nelle tre lingue e importi e date nel formato dell'utente (`useFormati`, `Data`) |
| — (nessuna cartella) | 16: regole per l'AI | Nessun codice nuovo nel design system: il capitolo riordina `CLAUDE.md` (indice per argomento, regole responsive, che cosa entra nel design system, esempio in React) e aggiunge in `ai/` il controllo dei rimandi (`controlla-regole.mjs`) e le richieste di prova. La versione attiva resta `capitolo-15/`, con una riga di `docs/regole-d-uso.md` corretta |
| — (nessuna cartella) | 18: evoluzione | Nessun componente nuovo: il capitolo spiega come aggiungere, rinominare e ritirare senza rompere, come avvisare chi usa il sistema e chi decide. Aggiunge a `capitolo-15/` la lettura di `$deprecated` in `tokens/validate.mjs` e `tokens/usage.mjs`, e i debiti dichiarati in `docs/debiti.md` con il controllo `check:debiti`. Le regole di modifica restano in `capitolo-15/docs/regole-d-uso.md`; la versione attiva resta `capitolo-15/` |

Il capitolo 17 (verifica) non ha una cartella `capitolo-17/`. I controlli che descrive sono in `capitolo-15/` e si eseguono con `npm run check`; i due che aggiunge stanno nella versione attiva, dentro `check:tokens`: `tokens/fixed-colors.mjs` (colori scritti a mano) e `tokens/contrast.mjs` (contrasto per tema e marchio). Il controllo prima del commit è `.githooks/pre-commit`, nella radice, da attivare con `git config core.hooksPath .githooks`. Ne fanno parte anche i controlli dei capitoli 11, 12 e 13 (`check:formati`, `check:date`, `check:fusi`). Il controllo dei rimandi di `CLAUDE.md` (capitolo 16) è a parte: `node ai/controlla-regole.mjs`, dalla radice del repository.

Il capitolo 18 (evoluzione) non ha una cartella `capitolo-18/` e non aggiunge componenti: spiega come aggiungere, rinominare e ritirare senza rompere ciò che esiste. I controlli che introduce stanno nella versione attiva, `capitolo-15/`: la lettura di `$deprecated` e il controllo dei vecchi nomi nei temi e nei marchi (`tokens/validate.mjs`, `tokens/usage.mjs`), e il file dei debiti dichiarati (`docs/debiti.md`, `docs/controlla-debiti.mjs`). Le regole per l'AI che propone non sono ancora in `CLAUDE.md`.

## Come è organizzata ogni versione

```
capitolo-NN/
├── tokens/
│   ├── tokens.json     # fonte di verità dei token, formato DTCG
│   └── tokens.css      # gli stessi valori come variabili CSS: copiati a mano fino al capitolo 5, generati dal capitolo 6
├── components/
│   └── button/         # CSS, esempio HTML e documentazione del componente
└── docs/
    └── regole-d-uso.md # regole d'uso e casi da evitare
```

Ogni cartella è autosufficiente: aprire `capitolo-01/components/button/button.html` mostra il pulsante come era nel primo capitolo. Le versioni successive aggiungono altre cartelle: dal capitolo 6 `package.json` e gli script dei token, dal capitolo 7 `styles/`, dal capitolo 8 `src/` ed `example-app/`, dal capitolo 9 `.storybook/`.

## Quale versione usare

La versione attiva, quella che l'assistente AI deve seguire per le nuove interfacce, è indicata in `../CLAUDE.md`. Quando il libro introduce una nuova versione, la cartella precedente resta com'è.

## Come nasce una nuova versione

1. Copia la cartella dell'ultimo capitolo in una nuova (`capitolo-05/`, per esempio).
2. Modifica solo la nuova copia: le versioni precedenti non si toccano mai.
3. Aggiorna la riga "Versione attiva" di `../CLAUDE.md` e la tabella qui sopra, poi esegui `node ai/controlla-regole.mjs` dalla radice: elenca le altre righe da aggiornare, nel README principale e in `CLAUDE.md`.
4. Nel capitolo, spiega cosa è cambiato rispetto alla versione precedente.
