# Capitolo 11: temi e multi-brand

Il capitolo 2 ha separato i token primitivi dai semantici con una promessa: cambiare l'aspetto senza toccare i componenti. Fino a qui la promessa non è stata messa alla prova. Tutti i componenti leggevano un solo insieme di valori, quello chiaro. Questo capitolo la mette alla prova in due modi: lo stesso design system mostra un tema scuro, e veste più marchi della stessa azienda.

Se la promessa regge, il lavoro si vede in pochi punti. I componenti del capitolo 8 non cambiano una riga. Cambiano i valori dei ruoli semantici, e il resto segue. Se qualcosa invece si rompe, il problema è quasi sempre un componente che conteneva un colore fisso: il capitolo mostra come trovarlo.

Versione del design system: `design-system/capitolo-11/`.

## Che cos'è un tema

Un tema è un insieme di valori diversi per gli stessi token semantici. Il tema chiaro assegna a `semantic.color.surface.default` il bianco; il tema scuro gli assegna un blu quasi nero. Il nome del ruolo non cambia, e nemmeno il componente che lo usa: `Button` continua a dire `background-color: var(--color-surface-default)`, e il browser sceglie il valore in base al tema attivo.

Tre assi indipendenti decidono l'aspetto di una schermata:

- il **tema**, chiaro o scuro, che cambia colori e superfici;
- il **marchio**, che cambia il colore dell'azione principale e, in un caso più ampio, font e raggi;
- la **densità**, comoda o compatta, che cambia le spaziature.

Ognuno si può combinare con gli altri: un marchio nel tema scuro e in densità compatta è una combinazione valida. Il componente non deve sapere quale combinazione sta usando.

![Tre riquadri, uno per asse (tema, marchio, densità), con frecce che scendono verso un solo componente: il pulsante, la casella di testo e la tabella restano gli stessi](images/44-tre-assi-tema-marchio-densita.svg)

La densità è il terzo asse solo a parole in questo capitolo. Il repository non la implementa: la sezione dedicata spiega perché servirebbe un token nuovo, e perché non lo abbiamo aggiunto senza chiederlo.

## Il tema scuro

Non basta invertire i colori. Un tema invertito a macchina, con il bianco diventato nero e il nero diventato bianco, di solito sembra sbagliato: le ombre scompaiono, i bordi diventano troppo forti o troppo deboli, lo stato di errore perde contrasto e il colore di marca cambia tono senza motivo. Il tema scuro va disegnato, valore per valore.

Il metodo è lo stesso del capitolo 2: ogni valore nasce da un ruolo. Per il tema scuro conta la lista dei ruoli che cambiano, non dei colori che cambiano.

### Quali ruoli cambiano

Nel repository il tema scuro cambia otto dei quindici ruoli di `semantic`. Gli altri restano uguali. Due ruoli di bordo (`border.input` e `border.danger`) hanno lo stesso valore nei due temi, ma sono dichiarati anche nel tema scuro: così il loro contrasto sul fondo scuro è scritto e controllato, e non dato per scontato.

| Ruolo | Tema chiaro | Tema scuro |
| --- | --- | --- |
| `surface.default` | bianco | neutral 900 |
| `surface.subtle` | neutral 100 | neutral 700 |
| `text.default` | neutral 900 | neutral 50 |
| `text.secondary` | neutral 700 | neutral 100 |
| `text.muted` | neutral 500 | neutral 300 |
| `text.danger` | danger 700 | danger 400 |
| `border.default` | neutral 300 | neutral 700 |
| `border.input` | neutral 500 | neutral 500 |
| `border.danger` | danger 600 | danger 600 |
| `focus` | brand 700 | neutral 50 |

Restano uguali l'azione principale (`action.primary`, `action.danger` e i loro passaggi del mouse), `text.onAction` e le spaziature, i raggi e i font. Il pulsante primario sul tema scuro è lo stesso verde petrolio, con lo stesso testo bianco: il suo contrasto sul fondo scuro è ancora sufficiente, e cambiarlo non aggiungerebbe nulla.

Il componente `Input` mostra la differenza in modo chiaro: il codice è lo stesso, cambiano i valori che legge.

![Due pannelli affiancati con lo stesso pulsante primario e lo stesso campo di testo: a sinistra il tema chiaro, a destra il tema scuro. Sotto, tre ruoli con i loro valori nei due temi: superficie, testo principale e focus](images/45-stesso-componente-due-temi.svg)

### Il contrasto si controlla per tema

Il contrasto del capitolo 2 è una proprietà di una coppia di colori, non di un colore. Lo stesso rosso che passa su un fondo bianco può non passare su un fondo scuro. Per questo il controllo si ripete per ogni tema, e per ogni coppia che il componente usa.

Il caso più istruttivo è il testo di errore. Il rosso `danger 600`, usato per il bordo, sul fondo scuro dà 3,7 a 1: sufficiente per un bordo, che deve raggiungere 3 a 1, ma non per un testo, che deve arrivare a 4,5 a 1. Il rosso `danger 400`, più chiaro, dà 6,5 a 1. Per questo il tema scuro usa un ruolo a parte per il testo di errore, `text.danger`, e non riusa il bordo.

![Tabella di sette coppie nel tema scuro, ciascuna con il rapporto di contrasto e la soglia WCAG: il testo principale passa a 17,1 a 1, il rosso del bordo non passa come testo a 3,7 a 1, il rosso più chiaro passa a 6,5 a 1](images/47-contrasto-tema-scuro.svg)

La regola pratica è una frase: un ruolo che non passa si corregge nel tema, non nel componente. Se `text.danger` non passa sul fondo scuro, si cambia il valore di `text.danger` nel tema scuro, e il componente `Input` resta com'è.

### Immagini, figure e icone

Le immagini e le figure del libro restano chiare, perché sono pagine stampate. Le icone e le immagini nell'applicazione, invece, cambiano con il tema solo se sono disegnate con `currentColor` o con un ruolo: un'icona con il colore fisso `#0f172a` diventa invisibile sul fondo scuro. Il repository non ha icone; la regola vale per quando ne aggiungerai.

## I temi nei token

Un tema è una sostituzione: dice quale valore prende un ruolo, quando un certo tema è attivo. Il repository la scrive in `tokens/tokens.json`, nel gruppo `themes`, con la stessa forma dei ruoli di `semantic`:

```json
"themes": {
  "dark": {
    "semantic": {
      "color": {
        "surface": {
          "default": { "$type": "color", "$value": "{color.neutral.900}" }
        }
      }
    }
  }
}
```

Il valore è un riferimento a un primitivo, come nel capitolo 2: un tema non scrive mai `#0f172a` direttamente. Così la regola del capitolo 2 resta vera anche nel tema scuro: cambiare un primitivo cambia tutti i ruoli che lo usano, in tutti i temi.

Il progetto non usa ancora il modulo Resolver dello standard DTCG, anticipato nell'appendice A. Il Resolver serve quando i temi sono molti e i file si moltiplicano. Qui i temi sono due e stanno nello stesso file, e la forma più semplice basta.

### Dal file alla variabile CSS

La build del capitolo 6 è stata estesa, senza cambiare il suo funzionamento per i token di base. Per ogni tema e per ogni marchio scrive un blocco CSS con un selettore di attributo:

```css
[data-theme="dark"] {
  color-scheme: dark;
  --color-surface-default: var(--color-neutral-900);
  --color-text-default: var(--color-neutral-50);
  /* ... */
}
```

Il selettore è un attributo, non `:root`. Un tema si applica quindi a tutta la pagina con `<html data-theme="dark">`, ma anche a un singolo contenitore, per esempio una colonna di anteprima. Le storie usano questa seconda possibilità: mostrano i due temi affiancati.

Il blocco per Tailwind, in `tokens/theme.css`, usa gli stessi nomi ma con i valori finali. Tailwind non carica `tokens.css`, quindi le utility come `bg-surface-default` leggono le variabili da questo file.

La build controlla i temi come controlla i token di base. `tokens/validate.mjs` verifica che ogni sostituzione:

- riguardi un ruolo che esiste in `semantic`;
- abbia lo stesso tipo del ruolo;
- punti a un primitivo esistente, e non a un valore fisso.

Un tema che scrive `#0f172a` al posto di `{color.neutral.900}` non passa la validazione: il valore fisso sfuggirebbe alla regola dei primitivi, e nessun controllo di contrasto lo vedrebbe.

![Quattro passi da sinistra a destra: i primitivi con i valori fissi, i ruoli semantici, il blocco del tema che sostituisce solo i ruoli che cambiano, e il componente che legge il ruolo senza conoscere il tema attivo](images/46-cascata-primitivi-ruoli-tema.svg)

## I temi nel CSS

Un tema deve essere scelto in qualche modo. Le strade sono tre, e il repository ne usa una sola.

**`prefers-color-scheme`** segue la preferenza del sistema operativo. È la strada più gentile per l'utente, ma non lascia scegliere: chi usa il sistema chiaro e vuole il tema scuro dell'applicazione non ha modo di dirlo.

**`light-dark()`** è una funzione CSS che sceglie tra due valori in base allo schema di colore della pagina. È comoda per un singolo colore. Per un tema intero, con dieci ruoli, scrivere `light-dark()` ovunque è più difficile da leggere di un blocco per tema.

**L'attributo `data-theme`** è la strada del repository. Il tema è un valore che l'applicazione imposta, e il CSS lo legge con un selettore. Questo permette la scelta dell'utente, e permette alle storie di fissare un tema per ciascuna.

### `color-scheme` e i controlli nativi

La proprietà `color-scheme: dark` nel blocco del tema non cambia i colori del design system: dice al browser che i controlli nativi, come le barre di scorrimento e i campi che non abbiamo disegnato, devono usare la versione scura. Senza questa riga, una barra di scorrimento bianca compare su una pagina nera.

### La scelta dell'utente

Il repository non salva la scelta. Un'applicazione reale la salva, per esempio in `localStorage`, e la rimette come attributo al caricamento. Il rischio è un lampo: la pagina appare chiara per una frazione di secondo e poi diventa scura. Si evita mettendo l'attributo prima che il corpo della pagina venga disegnato, con un piccolo script nell'`<head>` che legge la scelta salvata. Il capitolo 14 sulla verifica tornerà su questo punto con un test.

### Tailwind e la variante `dark:`

La domanda è aspettata: se i token cambiano da soli, serve ancora `dark:`? La risposta è no, ed è il motivo per cui il tema è scritto nei token e non nelle classi. Una utility come `bg-surface-default` legge `--color-surface-default` al momento del disegno, quindi cambia con il tema senza una seconda classe. La variante `dark:bg-neutral-900` sarebbe un colore fisso con un nome diverso, e la regola 8 di `CLAUDE.md` non la ammette.

## Più marchi

Un marchio è un'identità diversa per un prodotto della stessa azienda, o per un cliente che usa il design system in white label. Cosa cambia tra due marchi dipende dal contratto che l'azienda ha con i prodotti. Di solito cambiano:

- i colori di marca, in particolare l'azione principale;
- il font, se il marchio ha un carattere suo;
- i raggi, se il marchio è più morbido o più squadrato.

Cosa non cambia:

- le spaziature, che sono una questione di leggibilità e di controlli toccabili (capitolo 5);
- il comportamento dei componenti: la tastiera, il focus, i messaggi d'errore;
- i controlli di contrasto, che restano quelli del tema.

Il repository mostra la forma più semplice: un marchio, `marchio-2`, che sostituisce solo l'azione principale e il suo passaggio del mouse. I colori di marca stanno in due nuovi primitivi, `color.brand2.600` e `color.brand2.700`, e il gruppo `brands` li collega ai ruoli.

```json
"brands": {
  "marchio-2": {
    "semantic": {
      "color": {
        "action": {
          "primary": { "$type": "color", "$value": "{color.brand2.600}" },
          "primaryHover": { "$type": "color", "$value": "{color.brand2.700}" }
        }
      }
    }
  }
}
```

La build scrive il marchio come blocco `[data-brand="marchio-2"]`. Il selettore è un attributo, come per il tema: un contenitore può avere un marchio diverso dal resto della pagina.

![Due file di pulsanti: nel marchio predefinito il pulsante principale è verde petrolio, nel marchio 2 è viola; il secondario e il pericolo restano uguali. A destra, le due sostituzioni del marchio e l'elenco di ciò che non cambia](images/48-marchio-due-solo-azione.svg)

Il marchio ha una regola che il componente non conosce: il bianco sul viola `color.brand2.600` raggiunge circa 7,4 a 1, quindi `text.onAction` non cambia. Un marchio che sostituisse anche `text.onAction` dovrebbe rifare il controllo di contrasto per il suo colore.

### Quando un marchio chiede un'eccezione

Prima o poi un marchio chiederà un componente che nel design system non esiste, o un colore che non è un ruolo. La risposta non è aggiungere un'eccezione per quel marchio. Le domande da fare sono tre:

1. Il bisogno esiste anche per gli altri marchi? Se sì, è un nuovo ruolo, e va aggiunto a tutti.
2. Il bisogno cambia il comportamento, o solo l'aspetto? Se cambia il comportamento, è un nuovo componente o una nuova variante, da discutere con chi mantiene il design system, non un'eccezione.
3. Il valore è un primitivo nuovo? Allora va proposto come token, come dice `CLAUDE.md`, prima di entrare nel file.

Un no motivato è una risposta valida. Un sì si dà quando il bisogno è dello stesso tipo degli altri, e la eccezione diventa un ruolo.

## La densità

La densità è il terzo asse, e in questo capitolo resta una proposta. Un'applicazione enterprise mostra molti dati, e una tabella comoda è troppo larga per chi deve leggerne centinaia di righe. Una modalità compatta riduce le spaziature, e con esse l'altezza di righe e campi.

Il problema è il limite di altezza dei controlli toccabili, il capitolo 5. Il token `target.min` (2,75 rem, cioè 44 px) non si riduce in modalità compatta: un pulsante più piccolo non sarebbe più toccabile su uno schermo tattile. Quindi la densità cambia le spaziature, ma non l'altezza minima dei controlli.

Per aggiungerla servirebbero nuovi token di spaziatura, per esempio `space.compact.*`, e un secondo blocco `density`. Non li abbiamo aggiunti: sono nuovi token, e `CLAUDE.md` chiede di proporli prima. La proposta è il risultato della sezione; l'esercizio chiede di scriverla.

## Verifica

Il capitolo è verificato su due livelli: la build dei token, e il catalogo Storybook.

Storybook ha due selettori nella barra degli strumenti: **Tema** (Chiaro o Scuro) e **Marchio** (Predefinito o Marchio 2). Scelti nella barra, valgono per tutte le storie. Una storia può fissare il proprio tema con `parameters`, e in quel caso vince sulla barra: così la storia `StatiTemaScuro` mostra il tema scuro anche quando la barra è su Chiaro. Il confronto tra temi resta leggibile senza cambiare il selettore.

Il progetto ha queste storie nuove:

- `Button/VariantiTemaChiaro` e `Button/VariantiTemaScuro`: le tre varianti e lo stato disabilitato, nei due temi;
- `Button/PrimarioMarchioDue`: il pulsante primario nel secondo marchio;
- `Input/StatiTemaChiaro` e `Input/StatiTemaScuro`: predefinito, con suggerimento, in errore, disabilitato e sola lettura, nei due temi.

Il pannello Accessibility deve mostrare zero violazioni su ciascuna. Nel repository le cinque storie di tema e marchio mostrano zero violazioni, verificate nel browser. Le altre storie del catalogo non sono state ricontrollate in questa versione: il controllo completo resta da fare con `npm run storybook`.

### Quante combinazioni

Tema e marchio, più densità, darebbero una combinazione per ogni storia. Con sei componenti, varianti e stati, il conto cresce in fretta. Non serve provare tutto. Il criterio è questo: si verifica ogni combinazione che cambia un ruolo usato dal componente. Per il tema scuro, quindi, le storie che leggono un ruolo cambiato, cioè quasi tutte. Per il marchio 2 basta una storia per ogni componente che usa `action.primary`: oggi è solo il pulsante primario. Il test visivo che confronta l'aspetto nel tempo resta al capitolo 14.

## Regole per l'AI

`CLAUDE.md` è stato esteso con tre regole, che valgono per i temi come per i componenti:

- nei componenti non compare un colore legato a un tema: si usano solo i ruoli semantici, come sempre;
- nel codice non compaiono condizioni sul tema o sul marchio, come `if (tema === 'scuro')`: il tema è un attributo che il CSS legge, non una scelta che il codice fa;
- un nuovo marchio è una voce in `brands`, con sostituzioni di ruoli esistenti, e non una copia dei componenti.

Un prompt di esempio per aggiungere un marchio è in `ai/prompt-di-esempio.md`. Chiede all'assistente di aggiungere i primitivi, la voce in `brands`, e di non toccare un componente. La regola di non inventare token resta quella di sempre: il prompt chiede di proporre i primitivi prima di scriverli.

## Il repository dopo questo capitolo

La versione attiva del design system è `design-system/capitolo-11/`. Rispetto al capitolo 9 cambiano:

- `tokens/tokens.json`: tre primitivi nuovi (`color.danger.400`, `color.brand2.600` e `color.brand2.700`), i gruppi `themes` e `brands`, e la `$description` che li spiega;
- `tokens/lib.mjs`, `tokens/build.mjs`, `tokens/validate.mjs`: la lettura, la generazione e la validazione dei temi e dei marchi;
- `tokens/tokens.css` e `tokens/theme.css`: i blocchi `[data-theme="dark"]` e `[data-brand="marchio-2"]`, generati e non modificati a mano;
- `.storybook/preview.tsx`: il selettore Tema e Marchio nella barra, e il contenitore che applica gli attributi;
- `styles/app.css`: legge anche `.storybook/`, perché le classi del contenitore siano generate;
- `src/ui/Button.stories.tsx` e `src/ui/Input.stories.tsx`: le storie nei due temi;
- `package.json`: il nome e la versione del capitolo.

I componenti in `components/` e `src/ui/Button.tsx`, `src/ui/Input.tsx` non cambiano. Questo è il controllo più importante del capitolo: se un componente deve cambiare per il tema, il problema è nel componente, non nel tema.

La cartella `design-system/capitolo-09/` non cambia: resta la versione storica.

## Prova

1. Entra nella cartella del design system e installa le dipendenze, se non l'hai già fatto:

   ```powershell
   cd design-system/capitolo-11
   npm ci
   ```

2. Rigenera i token e controlla che i file generati siano aggiornati:

   ```powershell
   npm run check:tokens
   ```

   Il comando deve dire che i token sono validi e che i file generati sono aggiornati. Se modifichi `tokens.json` senza rigenerare, `check:tokens` lo segnala.

3. Avvia il catalogo:

   ```powershell
   npm run storybook
   ```

4. Apri `Componenti/Input` e scegli la storia **Stati Tema Scuro**. Il campo in errore mostra il messaggio in rosso chiaro. Nel pannello Accessibility, la scheda Violations deve riportare zero violazioni.

5. Nella barra degli strumenti, scegli **Tema: Scuro** e apri una storia che non fissa il tema, per esempio `Componenti/Button` > **Primario**. Il pulsante resta verde petrolio e il fondo diventa scuro.

6. Esegui il controllo completo:

   ```powershell
   npm run check
   ```

   Il controllo deve terminare senza errori, compresa la build di Storybook.

## Errori tipici

- **Un componente cambia colore nel tema scuro, ma nessun ruolo è stato modificato.** Il componente contiene un colore fisso, come `#1f6f78`, o usa un primitivo come `--color-brand-600`. Sostituisci il valore con il ruolo semantico. I primitivi non si usano nei componenti.
- **Il tema scuro non si applica a un contenitore.** Il selettore è `[data-theme="dark"]`, non `:root`: l'attributo va messo sul contenitore o su un suo antenato, e vale per tutto ciò che sta dentro.
- **Il testo di errore è illeggibile nel tema scuro.** Il ruolo `text.danger` sta usando un rosso troppo scuro. Il valore giusto è `danger.400`; il controllo di contrasto della tabella spiega perché.
- **`check:tokens` segnala un tema che non esiste.** Una voce di `themes` o `brands` sostituisce un ruolo che non è in `semantic`, per esempio `surface.defualt`. Il messaggio dice il percorso esatto.
- **La barra mostra Scuro ma la storia resta chiara.** La storia fissa il tema con `parameters.tema`, e il parametro vince sulla barra. È la scelta voluta, per confrontare i temi nella stessa pagina. Per seguire la barra, togli il parametro dalla storia.
- **La build dice "il valore deve essere un riferimento".** Un tema ha scritto un colore fisso al posto di un primitivo. Scrivi `{color.neutral.900}`, non `#0f172a`.

## Domande frequenti

**Devo fare un tema scuro per ogni marchio?**
No. Il tema e il marchio sono assi indipendenti. Un marchio che ha il tema scuro usa il tema scuro del design system; se il marchio chiede colori scuri suoi, è un marchio con il suo tema, da scrivere come voce in `brands` con i suoi ruoli.

**Il tema scuro va scritto a mano, o lo genera il design system?**
Va scritto a mano: un tema decide quali ruoli cambiano e con quali primitivi, e la scelta è di chi disegna. La build genera il CSS a partire da quella scelta, e il controllo di contrasto dice se è buona.

**Perché il tema è un attributo e non una classe `.tema-scuro`?**
Per la stessa ragione per cui il componente non conosce il tema: un attributo su un contenitore vale per tutto ciò che c'è dentro, e lo stesso selettore funziona per la pagina intera e per una storia.

**Posso usare `prefers-color-scheme` insieme ai temi?**
Sì. Basta un blocco che lo legge e imposta `data-theme` in base al sistema, e la scelta dell'utente sovrascrive quella del sistema. Il repository non lo fa, perché il capitolo non implementa la scelta dell'utente.

**Serve un tema ad alto contrasto?**
È un tema come gli altri: un insieme di sostituzioni dei ruoli. Va verificato come il tema scuro, con il contrasto più alto richiesto dal caso d'uso. Non è incluso in questo capitolo.

## Verifica

Il capitolo è completo quando:

- `npm run check:tokens` termina senza errori, con i file generati aggiornati;
- `tokens/tokens.json` contiene `themes.dark` e `brands.marchio-2`, e ogni sostituzione punta a un primitivo;
- `tokens/tokens.css` contiene i blocchi `[data-theme="dark"]` e `[data-brand="marchio-2"]`;
- il selettore Tema e il selettore Marchio compaiono nella barra di Storybook;
- le storie `Button/VariantiTemaChiaro`, `Button/VariantiTemaScuro`, `Button/PrimarioMarchioDue`, `Input/StatiTemaChiaro` e `Input/StatiTemaScuro` mostrano zero violazioni nel pannello Accessibility;
- `npm run check` termina senza errori, compresa la build di Storybook.

## Esercizio

Scrivi la proposta di densità compatta come se la presentassi a chi mantiene il design system, senza aggiungere token. Elenca i token nuovi che servirebbero (per esempio `space.compact.sm` e `space.compact.md`), dove li useresti, e perché `target.min` non cambia. Poi chiedi l'approvazione, come dice la regola sui token di `CLAUDE.md`.

Come esercizio di codice, aggiungi la storia `Card/TemaScuro` seguendo il modello di `Button/VariantiTemaScuro`: fissa il tema con `parameters.tema`, mostra la card con un titolo e un testo, e verifica che il pannello Accessibility non segnali violazioni. Se la card non cambia colore, controlla che usi i ruoli semantici e non un colore fisso.

## Riepilogo

Un tema è un insieme di valori per gli stessi ruoli semantici. Il tema scuro cambia otto ruoli, e ognuno si sceglie per uno scopo, non per inversione. Il contrasto si controlla per tema e per coppia, e un ruolo che non passa si corregge nel tema. I temi e i marchi sono sostituzioni dei ruoli scritte nel file dei token, con riferimenti ai primitivi, e la build li trasforma in blocchi CSS con un selettore di attributo. Il componente non sa quale tema o marchio è attivo: legge un ruolo, come nei capitoli precedenti. Le storie nei due temi e il selettore nella barra di Storybook rendono visibile il risultato, e il controllo di accessibilità lo verifica. La densità resta una proposta, perché introduce nuovi token, e per questo si propone prima.
