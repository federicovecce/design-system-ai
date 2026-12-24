# Appendice F: adottare una libreria di comportamento

> **BOZZA** - prima stesura del 24/12/2026, da rivedere.

**Livello: avanzato.** Alla fine saprai decidere se mettere una libreria sotto un componente del design system, e che cosa controllare prima di farlo.

Il capitolo 8 scrive la combo box a mano per mostrare il contratto, e dice che in un progetto reale la scelta giusta è spesso una libreria di comportamento. Qui la scelta si mette alla prova: la combo box della versione del capitolo 15 è stata riscritta, in una copia di lavoro, sopra React Aria. Il repository del libro non usa la libreria.

## Che cosa fa una libreria di comportamento

Una **libreria di comportamento** dà ai componenti tastiera, gestione del focus, attributi ARIA e posizione degli elenchi, senza imporre uno stile. Colori, spaziature e classi restano quelli del design system.

Conviene quando il componente è difficile: combo box, selettore di date, menu, finestra di dialogo. Per un pulsante o una card non serve.

## Quale libreria

| Libreria | Combo box | Nota |
| --- | --- | --- |
| React Aria Components | sì, anche multipla | usata nella prova, versione 1.23.0 |
| Base UI | sì | non provata |
| Radix Primitives | no | `radix-ui` 1.9.1 non ne ha una |

*Tabella F.1: tre librerie senza stile, rispetto alla combo box (dicembre 2026).*

La tabella risponde a una sola domanda. Prima di scegliere, elenca i componenti che ti servono nei prossimi mesi e verifica quali ha ciascuna libreria. Ne basta una: due librerie di comportamento sono due modi diversi di gestire focus e tastiera nella stessa applicazione.

Aggiungere una dipendenza è una decisione da prendere con il team (regola 7 di `CLAUDE.md`).

## La prova: la combo box su React Aria

La condizione era non cambiare le proprietà del componente, così il codice delle pagine resta com'è: `<ComboBox value={...} onChange={...} />`. La condizione ha retto, anche se il comportamento non è identico, come si vede più avanti. Il file è passato da 282 a 218 righe, e `npm run check` passa.

Il guadagno in righe è modesto, perché una parte del contratto resta da scrivere: i chip, i campi nascosti con i codici, il messaggio "Nessun risultato", il reset del form. La libreria si prende la tastiera, gli attributi dell'elenco e la posizione.

Nel browser sono rimasti uguali la scelta multipla, i chip, Backspace a campo vuoto, i valori inviati dal form e il reset. Per far restare nel campo un testo che non corrisponde a nessuna voce è servita la proprietà `allowsCustomValue`.

## Che cosa cambia

Le differenze contano più delle somiglianze, perché i tipi non le segnalano.

**Invio dopo aver scritto.** Nel componente del libro la prima voce è già evidenziata, e Invio la sceglie. Nella prova, scrivendo `fr` e premendo Invio non si sceglie nulla: serve prima la freccia giù. La storia `SceltaDaTastiera`, eseguita in Storybook, lo mostra: nel campo resta `fr` e il valore è vuoto. `npm run check` è verde lo stesso, perché compila le storie ma non le esegue.

**Il resto della pagina.** Con l'elenco aperto, la libreria mette `aria-hidden` sul resto della pagina, compresi etichetta e testo di aiuto del componente. Il componente scritto a mano non lo fa. L'effetto con un lettore di schermo non è stato provato.

**Il peso.** Nell'applicazione di esempio il file JavaScript condiviso passa da 75,98 a 135,33 kB compressi (gzip). Il primo componente paga anche il nucleo della libreria.

## Temi e marchi: il portale

Un **portale** è un elemento che React disegna in un punto del documento diverso da quello del componente. La libreria, se non le dici altro, mette l'elenco in fondo a `<body>`: fuori dal contenitore che porta `data-theme` e `data-brand`. Nella prova, dentro un riquadro con il tema scuro, l'elenco compariva bianco.

È il caso della regola 13: un portale si aggiunge solo dopo aver chiesto. La soluzione provata riporta l'elenco dentro il componente:

```tsx
const container = useRef<HTMLDivElement | null>(null);

<div className="combo-box" ref={container}>
  <UNSAFE_PortalProvider getContainer={() => container.current}>
    <Popover
      containerPadding={0}
      offset={4}
      shouldFlip={false}
      style={{ width: 'var(--trigger-width)' }}
    >
      {/* elenco */}
    </Popover>
  </UNSAFE_PortalProvider>
</div>
```

`containerPadding={0}` evita che l'elenco si sposti rispetto al campo. `shouldFlip={false}` lo tiene sempre sotto, come nel capitolo 4. Il prefisso `UNSAFE_` è il nome che la libreria dà alla funzione: controlla la documentazione a ogni aggiornamento.

La larghezza sta in `style` e non nel CSS del componente. `--trigger-width` è una variabile della libreria, non un token, e nel CSS farebbe fallire `npm run check:tokens`.

## Date e formati

I componenti data di React Aria formattano in base alla lingua o regione del loro `I18nProvider`. Il design system tiene separati la lingua dei testi e il formato scelto dall'utente (regola 17). La combinazione non è stata provata: prima di adottare un selettore di date, verifica che rispetti le preferenze dell'utente.

## Prima di adottarla

- [ ] Hai l'elenco dei componenti che ti servono, e la libreria li copre.
- [ ] La dipendenza è stata approvata e la versione è scritta in `package.json`.
- [ ] Le proprietà pubbliche del componente non cambiano.
- [ ] Le storie con la funzione `play` sono state eseguite, non solo compilate.
- [ ] Hai provato tema scuro e marchi con l'elenco aperto.
- [ ] Hai provato il componente con un lettore di schermo.
- [ ] Il README del componente descrive le differenze di comportamento.

## Che cosa la prova non dice

È una sola prova, su un solo componente e un solo browser. Non sono stati provati lettori di schermo, dispositivi touch, scelta con il mouse e marchi annidati. Delle storie ne è stata eseguita una, `SceltaDaTastiera`.

## Fonti

Indirizzi consultati il 24 dicembre 2026.

- **React Aria, ComboBox** (Adobe): `https://react-aria.adobe.com/ComboBox`.
- **React Aria, PortalProvider** (Adobe): `https://react-aria.adobe.com/PortalProvider`.
- **React Aria 1.16.0**, combo box a scelta multipla: `https://react-aria.adobe.com/releases/v1-16-0`.
- **Radix UI**, pacchetto e componenti inclusi: `https://www.npmjs.com/package/radix-ui`.
- **Base UI, Combobox**: `https://base-ui.com/react/components/combobox`.
