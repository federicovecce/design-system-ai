# Appendice C: un'applicazione con il design system e l'AI

L'appendice B finisce con un pacchetto pubblicato e una pagina di prova con un pulsante. Questa appendice racconta che cosa succede dopo: come si costruisce un'applicazione intera sopra quel pacchetto, facendo scrivere il codice a un assistente AI.

L'applicazione è una piccola gestione ordini, con elenco, dettaglio, creazione e modifica, dati da un server, lingue, preferenze e tema scuro. È nel repository, nella cartella `applicazione/`, e una copia gira su GitHub Pages. Non è un esempio scritto a tavolino: è stata costruita davvero, un passo alla volta, con le richieste che trovi qui. Dove l'assistente ha sbagliato, o dove il piano iniziale si è rivelato sbagliato, il testo lo dice.

Ogni passo ha la stessa forma:

- **Obiettivo**: che cosa deve esistere alla fine del passo.
- **La richiesta**: il testo dato all'assistente, pronto da incollare. Nel lavoro reale la richiesta era il testo del passo, più le conferme date durante la conversazione; qui è scritta per intero.
- **Che cosa è nato**: i file, con un estratto del codice.
- **Verifica**: come si controlla che il passo sia finito.
- **Che cosa è successo**: correzioni, sorprese e limiti.

![I diciassette passi, raggruppati in cinque fasi: fondamenta, dati, schermate, AI e verifica, rilascio](images/c01-percorso-passi.svg)

## Prima di iniziare

### L'applicazione

- **Ordini.** Un ordine ha un numero (`O-1001`), un cliente, uno stato, un totale, una scadenza (`DataIso`, il giorno di calendario), il momento della creazione (`IstanteIso`) e, se è spedito, la data di spedizione.
- **Stati.** Da confermare, in preparazione, spedito. Sono gli stati che il pacchetto ha già tra i suoi testi (`stato.daConfermare`, `stato.inPreparazione`, `stato.spedito`): l'applicazione li usa invece di inventarne altri.
- **Schermate.** Elenco con filtri e azioni di gruppo, dettaglio, nuovo ordine, modifica, preferenze, pagina non trovata.
- **Fuori dal perimetro.** Un'autenticazione vera (l'accesso c'è, ma basta un nome), un server vero, permessi per ruolo, pagamenti.

La scelta non è casuale: la schermata di elenco degli ordini è il modello del capitolo 15. Il design system sa già come deve essere fatta, e l'applicazione può metterlo alla prova.

### Che cosa è del design system e che cosa dell'applicazione

È la distinzione che regge tutto il resto. Ogni volta che l'assistente ha un dubbio, la risposta parte da qui.

| Del design system (il pacchetto) | Dell'applicazione |
| --- | --- |
| Token, tema chiaro e scuro, utility di Tailwind | Pagine e navigazione |
| Componenti: `Button`, `Input`, `ComboBox`, `Table`, `Card`, `Paginazione`, `Caricamento`, `Notifica`… | Regole di business: stati ammessi, validazione dell'ordine |
| Testi dell'interfaccia comuni (`azione.salva`, `elenco.confermaTitolo`) | Testi del dominio (intestazioni, errori del form) |
| Formati di numeri, date e fusi (`useFormati`, `Data`) | Dati, server finto, confine con il server |
| Modelli di schermata (`docs/schermate-enterprise.md`) | Preferenze salvate nel browser |

![I livelli dell'applicazione: le pagine usano il pacchetto per l'aspetto e il livello dei dati per i contenuti; non parlano mai con il server](images/c03-livelli-applicazione.svg)

### Come si lavora con l'assistente

Il ciclo è lo stesso a ogni passo.

1. **Una richiesta per passo.** Contiene l'obiettivo, i file da toccare e il criterio di verifica. Un passo che non si può verificare non si chiede.
2. **L'assistente legge le istruzioni prima di scrivere.** Il `CLAUDE.md` della radice (le regole 1–17 del design system) e quello dell'applicazione, nato al passo C2.
3. **Le conferme sono dell'utente.** Una dipendenza nuova, una variante o una proprietà nuova di un componente, un componente nuovo: l'assistente si ferma e chiede (regole 3, 7 e 10). Nell'applicazione è successo a ogni scelta di peso: il router, lo schema di validazione, i componenti mancanti, il tono nuovo della `Card`, la barra laterale, il workflow di pubblicazione, `axe-core`.
4. **`npm run check` prima di dire "fatto".** L'assistente riporta l'esito, anche quando è verde.
5. **La revisione è di una persona.** I controlli trovano i colori scritti a mano e le chiavi mancanti; il focus che si perde o una selezione che resta su righe nascoste li trova chi prova la schermata.
6. **Un commit per passo.** Si fa solo quando chi lavora lo chiede.

![Il ciclo di ogni passo: richiesta, lettura delle istruzioni, codice, controlli, revisione, commit; le conferme fermano il ciclo finché l'utente non risponde](images/c02-ciclo-richiesta.svg)

### Le decisioni prese prima di scrivere codice

| Decisione | Scelta | Perché |
| --- | --- | --- |
| Nome del pacchetto | `@federicovecce/design-system` | Lo scope `@mia-azienda` dell'appendice B era un segnaposto |
| Versione | `1.0.0`, poi `1.1.0` (passo C8), `1.2.0` (passo C17), `1.3.0` (barra laterale) e `1.4.0` (barra superiore), entrambe al passo C4 | Il numero della cartella `capitolo-15` (0.15.0) non è il numero del pacchetto |
| Come arriva il pacchetto | Un file `.tgz` nel repository, installato con `file:` | Nessun registro da configurare per un libro; il comando cambia, il resto no |
| Router | `react-router` | Pagine con indirizzo e blocco dell'uscita da un form con modifiche |
| Server | Un server finto scritto a mano, in `src/dati/server.ts` | Nessuna dipendenza per tre scenari (normale, lento, errore) |
| Validazione | `zod` | Uno schema solo per il form e per le prove |
| Pubblicazione | GitHub Pages, con GitHub Actions | Il repository è già su GitHub |

Ogni scelta della tabella l'ha presa l'utente, su proposta dell'assistente. Nessuna dipendenza è entrata senza conferma.

---

## Fase 1: le fondamenta

### C1. Il progetto

**Obiettivo.** Un progetto Vite con React, TypeScript e Tailwind che installa il pacchetto e ne usa il tema.

**La richiesta.**

```text
Crea l'applicazione nella cartella applicazione/, accanto a pacchetto/.
Stack: Vite, React, TypeScript, Tailwind 4. Installa il pacchetto
@federicovecce/design-system dal file pacchetto/federicovecce-design-system-1.0.0.tgz.
Importa i fogli di stile dei token e dei componenti, e il tema di Tailwind del pacchetto.
Una pagina di prova con un Button primario. Non copiare token o CSS del pacchetto:
usali dal pacchetto. Verifica con npm run build.
```

**Che cosa è nato.** `package.json`, `vite.config.ts`, `tsconfig.json`, `index.html`, `src/app.css` e `src/main.tsx`. Il punto che conta è in due file: il tema arriva dal pacchetto, non da una copia.

```css
/* src/app.css */
@import "tailwindcss";
@import "@federicovecce/design-system/theme.css";
```

```tsx
// src/main.tsx
import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';
```

**Verifica.** `npm run build` termina senza errori, e il pulsante della pagina di prova ha il colore dell'azione primaria, preso dal pacchetto: nell'applicazione non c'è nessun colore scritto.

**Che cosa è successo.** Niente di notevole, ed è il punto: con il pacchetto dell'appendice B il primo passo è corto.

### C2. Il `CLAUDE.md` dell'applicazione

**Obiettivo.** Le istruzioni per l'assistente che lavora sull'applicazione: che cosa eredita dal design system e che cosa aggiunge.

**La richiesta.**

```text
Scrivi applicazione/CLAUDE.md. Non ripetere le regole 1-17 del CLAUDE.md della radice:
riassumile per argomento con il rimando. Le regole citano design-system/capitolo-15/,
che nell'applicazione non c'è: di' dove stanno le stesse cose nel pacchetto installato
(tipi dei componenti, token, testi, glossario, modelli di schermata).
Aggiungi le regole proprie dell'applicazione: pagine senza logica di business,
dati da un solo punto di accesso, testi del dominio in un dizionario dell'applicazione,
dipendenze solo con conferma. Ogni percorso citato deve esistere.
```

**Che cosa è nato.** Un file in sei parti: che cosa eredito, che cosa aggiunge l'applicazione, comandi, come rispondere a una richiesta tipica, che cosa non fare, stato dei passi. La parte più utile è la tabella "Dove stanno le cose":

| Che cosa | Dove |
| --- | --- |
| Componenti: tipi e firme | `node_modules/@federicovecce/design-system/dist-lib/types/ui/` |
| Testi del pacchetto (chiavi e tipi) | `node_modules/@federicovecce/design-system/dist-lib/types/i18n/messaggi.d.ts` |
| Modelli di schermata | `node_modules/@federicovecce/design-system/docs/schermate-enterprise.md` |

**Verifica.** Ogni percorso citato esiste. Una richiesta di prova ("aggiungi un pulsante di conferma") produce un `Button` e una chiave di testo, non un `div` con stili.

**Che cosa è successo.** Il pacchetto non contiene il sorgente dei componenti, solo i tipi, e il file lo dice. Non è un limite: è il contratto. Il capitolo 8 lo dice: il tipo è il contratto. L'assistente legge `Button.d.ts`, vede le varianti che esistono, e non ne inventa altre.

### C3. I controlli dell'applicazione

**Obiettivo.** Un comando solo, `npm run check`, che fallisce quando una regola è violata.

**La richiesta.**

```text
Aggiungi npm run check all'applicazione: controllo dei tipi, controllo delle classi
Tailwind, controllo dei testi, build. Il controllo delle classi si adatta da
pacchetto/styles/lint.mjs: niente valori arbitrari, niente scala numerica,
niente variante dark:, ogni classe deve esistere nel CSS compilato.
Verifica che una classe inventata (bg-blue-500) e un valore arbitrario (p-[13px])
lo facciano fallire, poi toglili.
```

**Che cosa è nato.** `scripts/controlla-classi.mjs` e, al passo C5, `scripts/controlla-testi.mjs`. Lo script `check` in `package.json` è diventato, passo dopo passo:

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run test && npm run build"
```

**Verifica.** Il comando è verde. Una classe inesistente lo fa fallire, ed è elencata tra le "classi non ammesse".

**Che cosa è successo.** Tailwind ignora in silenzio una classe che non conosce: `bg-blue-500`, con il tema del pacchetto, non produce niente e non dà errore. Il controllo confronta ogni classe usata con il CSS compilato, ed è l'unico modo di accorgersene.

### C4. Navigazione e struttura

**Obiettivo.** Pagine con indirizzo, pagina non trovata, navigazione, e il focus che va al titolo a ogni cambio di pagina.

**La richiesta.**

```text
Aggiungi le pagine con indirizzo: /ordini, /ordini/nuovo, /ordini/:id,
/ordini/:id/modifica, /preferenze, e una pagina non trovata per tutto il resto.
Serve un router: chiedimi la conferma prima di installarlo.
Un'intestazione con un pulsante che apre il menu, con aria-expanded.
A ogni cambio di pagina il focus va al titolo h1, così chi usa la tastiera
o un lettore di schermo sa che la pagina è cambiata.
```

**Che cosa è nato.** `src/App.tsx` con le rotte, e un componente dell'applicazione, `Titolo`, che porta il focus al titolo:

```tsx
// src/pagine/Titolo.tsx
export function Titolo({ chiave, ref }: { chiave: Chiave; ref?: Ref<HTMLHeadingElement> }) {
  const { t } = useTraduttoreApp();
  const interno = useRef<HTMLHeadingElement | null>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    interno.current?.focus();
  }, [pathname]);
  // …
  return <h1 ref={collega} tabIndex={-1}>{t(chiave)}</h1>;
}
```

`Titolo` sta nell'applicazione e non nel pacchetto: dipende dal router, e il design system non sa niente di indirizzi.

**Verifica.** Un indirizzo sconosciuto mostra la pagina non trovata. Il focus va al titolo cambiando pagina. Il pulsante del menu cambia `aria-expanded` (nella prima versione; oggi il menu è la barra laterale, qui sotto).

**Che cosa è successo.** Il piano diceva che il menu, su schermi piccoli, avrebbe usato la soglia del design system. La prima versione ha messo il menu dietro un pulsante a ogni larghezza, senza soglia: passava i controlli, ma l'utente, usando l'applicazione, l'ha trovato brutto e scomodo. Due link nascosti dietro un pulsante "Menu" costringono a un clic in più per ogni cambio di sezione, e il pulsante non aveva l'aspetto di una navigazione. La richiesta nuova è stata: una barra laterale a sinistra, sempre visibile. E la domanda giusta: non dovrebbe essere un componente del design system?

La risposta è sì. La navigazione principale compare in ogni schermata con lo stesso comportamento, ben oltre le tre schermate che il `CLAUDE.md` chiede per fare di una struttura un componente. Con la conferma dell'utente è nato `BarraLaterale`, nel pacchetto 1.3.0, con la stessa procedura del passo C8: componente, CSS con soli token, README, storie, chiave di testo `navigazione.principale` nelle tre lingue, voce nel registro.

```tsx
// pacchetto/src/ui/BarraLaterale.tsx
export type BarraLateraleProps = {
  voci: VoceNavigazione[];      // { href, etichetta }
  corrente?: string;            // l'href della pagina attuale: aria-current="page"
  onNaviga?: (href: string) => void;
};
```

Il componente non conosce il router, come `Titolo` non sta nel pacchetto perché lo conosce. Riceve indirizzi veri, così un link si apre in una scheda nuova con Ctrl o con il tasto centrale; con `onNaviga`, un clic semplice lascia il cambio di pagina all'applicazione. Nell'applicazione gli indirizzi passano da `useHref`, che aggiunge la base di GitHub Pages, e il layout usa le soglie e i token del sistema:

```tsx
// src/App.tsx
<div className="md:flex md:min-h-dvh">
  <div className="md:w-(--container-column-min) md:shrink-0">
    <Navigazione />
  </div>
  <div className="flex-1 p-lg">
    <Outlet />
  </div>
</div>
```

Sopra la soglia `md` la barra è una colonna a sinistra, larga quanto il token `layout.column.min`; sotto, sta sopra il contenuto, sempre visibile. Il controllo delle classi ha fermato un `min-w-0`, scala numerica che il tema non ha: è stato tolto. Verificato nel browser: il cambio di sezione non ricarica la pagina e porta il focus al titolo, il focus sulla voce è visibile, la voce corrente si riconosce anche dal peso del testo e non solo dal colore, e `axe-core` non segnala violazioni nei due temi.

Poco dopo è arrivata la seconda richiesta, nello stesso spirito:

```text
Aggiungi all'applicazione una barra in testata, come nuovo componente del design system.
Mettici il nome di un'azienda (Acme s.r.l.), inventa un logo, e le cose tipiche
delle applicazioni enterprise, come l'accesso e l'uscita.
```

Ne sono nati due pezzi, con un confine netto. Nel pacchetto 1.4.0, `BarraSuperiore`: il marchio come link alla pagina iniziale, e l'area della sessione, con avatar, nome dell'utente ed "Esci", oppure "Accedi". Il componente non sa che cosa sia una password: mostra l'utente che riceve e chiama `onAccedi` o `onEsci`. Il marchio non è del design system, quindi arriva come contenuto:

```tsx
<BarraSuperiore
  marchio={<><Logo /><span>{t('marchio.nome')}</span></>}
  hrefMarchio={hrefIniziale}
  onNaviga={() => navigate('/ordini')}
  utente={utente}
  onAccedi={() => navigate('/accesso')}
  onEsci={() => { esci(); navigate('/accesso', { replace: true }); }}
/>
```

Nell'applicazione, il logo di Acme è un SVG con i colori dei ruoli del tema (`fill-action-primary`, `fill-text-on-action`), così segue il tema scuro senza condizioni nel codice. La sessione è un `SessioneProvider` che ricorda il nome nel browser, e la pagina `/accesso` dice apertamente che è un prototipo, senza password né server. Le pagine dell'applicazione chiedono un utente collegato: senza, si va all'accesso, che poi riporta alla pagina chiesta. Il controllo delle classi ha fermato `size-xl` sul logo: con il nostro tema prende la spaziatura, e la forma ammessa è `size-(--space-xl)`.

Resta aperto un dettaglio: il titolo della scheda del browser è "Applicazione" su tutte le pagine.

### C5. I testi dell'applicazione

**Obiettivo.** Un dizionario proprio dell'applicazione, e un solo traduttore che accetta le chiavi del pacchetto e quelle dell'applicazione.

Questo è il primo vero problema dell'appendice. Il traduttore del pacchetto accetta solo le chiavi del pacchetto, e il tipo lo impone: `t('form.campoCliente')` non compila. Ma un'applicazione ha testi propri.

**La richiesta.**

```text
L'applicazione ha bisogno di testi propri (titoli delle pagine, campi del form).
Il traduttore del pacchetto accetta solo le sue chiavi. Crea un dizionario
dell'applicazione in src/i18n/app-it.json, app-en.json, app-de.json, e un traduttore
useTraduttoreApp che accetta le chiavi di entrambi, con un tipo che le unisce.
Non aggiungere chiavi al pacchetto. Scrivi scripts/controlla-testi.mjs: ogni chiave
usata esiste, le tre lingue hanno le stesse chiavi e variabili, nessuna chiave
dell'applicazione collide con una del pacchetto, nessun testo scritto nel JSX.
```

**Che cosa è nato.**

```ts
// src/i18n/traduttore.ts
export type ChiaveApp = keyof typeof it;
export type Chiave = ChiavePacchetto | ChiaveApp;

export function useTraduttoreApp() {
  const lingua = useLingua();
  const pacchetto = useTraduttore();
  const app = dizionari[lingua] as Record<string, string>;

  function t(chiave: Chiave, variabili?: Record<string, string | number>): string {
    if (chiave in app) {
      const testo = app[chiave];
      if (!variabili) return testo;
      return testo.replace(/\{(\w+)\}/g, (_, nome: string) => String(variabili[nome] ?? `{${nome}}`));
    }
    return pacchetto.t(chiave as ChiavePacchetto, variabili);
  }
  return { t, lingua };
}
```

La lingua resta una sola, quella del `LinguaProvider` del pacchetto: cambiare lingua cambia insieme i testi del pacchetto e quelli dell'applicazione.

**Verifica.** Una chiave mancante in tedesco fa fallire `npm run check`. Una frase scritta direttamente nel JSX viene segnalata con file e riga.

**Che cosa è successo.** Il traduttore dell'applicazione non ha una funzione per i plurali; quello del pacchetto sì (`plurale`). Le pagine che mostrano un conteggio usano `plurale` del pacchetto per le chiavi del pacchetto, e una coppia `.one`/`.other` scelta con `n === 1` per quelle dell'applicazione. Funziona, ma sono due strade per la stessa cosa: un'applicazione più grande dovrebbe avere un plurale anche nel suo traduttore.

---

## Fase 2: i dati

### C6. Il server finto e i tre stati di una richiesta

**Obiettivo.** Dati di prova dietro un solo punto di accesso, e una richiesta con tre stati: in corso, riuscita, fallita.

**La richiesta.**

```text
Scrivi un server finto in src/dati/server.ts, senza librerie, con dodici ordini di prova
(così la paginazione ha più pagine). Tre scenari scelti dall'indirizzo:
?scenario=normale, lento, errore. Le pagine non chiamano il server direttamente.
Scrivi lo stato della richiesta come riduttore puro, senza React, così si prova in Node:
in corso, riuscita, fallita. Un nuovo caricamento non mostra i dati vecchi come nuovi.
Un hook useRichiesta lo usa, con riprova() per il nuovo tentativo, e ignora
una risposta arrivata dopo che la pagina ha cambiato richiesta.
```

**Che cosa è nato.** Il riduttore è corto, e la riga che conta è la prima del `switch`: avviare un caricamento cancella i dati.

```ts
// src/dati/richiesta.ts
export function riduci<T>(_precedente: Stato<T>, azione: Azione<T>): Stato<T> {
  switch (azione.tipo) {
    case 'avvia':
      return { stato: 'in_corso' };
    case 'riuscita':
      return { stato: 'riuscita', dati: azione.dati };
    case 'fallita':
      return { stato: 'fallita' };
  }
}
```

E la prova:

```ts
// scripts/richiesta.test.ts
test('un nuovo caricamento non mostra i dati precedenti', () => {
  let stato = riduci({ stato: 'in_corso' }, { tipo: 'riuscita', dati: ['O-1001'] });
  stato = riduci(stato, { tipo: 'avvia' });
  assert.equal(stato.stato, 'in_corso');
  assert.equal('dati' in stato, false);
});
```

**Verifica.** Con `?scenario=errore` la pagina mostra l'errore e il pulsante per riprovare. Con `?scenario=lento` mostra il caricamento. Il test passa.

**Che cosa è successo.** Il primo `useRichiesta` ripartiva all'infinito: la pagina gli passava una funzione definita nel corpo del componente, nuova a ogni render, e l'effetto ripartiva ogni volta. La correzione è passare una funzione stabile, importata da un modulo o avvolta in `useCallback`. È un errore che l'assistente rifà facilmente, e infatti il prompt del passo C13 lo dice per esteso.

### C7. Date e istanti al confine

**Obiettivo.** Le date arrivano dal server come testo ISO, e diventano tipi dell'applicazione in un punto solo.

**La richiesta.**

```text
Il server parla testo: la scadenza è AAAA-MM-GG, la creazione è un istante RFC 3339.
Scrivi src/dati/confine.ts: l'unico punto dove un ordine del server diventa un Ordine
dell'applicazione, con DataIso per il giorno e IstanteIso per l'istante, usando
parseDataIso e parseIstanteIso del pacchetto. Un valore non valido fa fallire la lettura,
non passa in silenzio. Niente new Date(testo), niente toISOString() per il giorno.
Aggiungi le prove: un giorno salvato e riletto non si sposta.
```

**Che cosa è nato.**

```ts
// src/dati/confine.ts
export function leggiOrdine(grezzo: OrdineDalServer): Ordine {
  const scadenza = parseDataIso(grezzo.scadenza);
  const creato = parseIstanteIso(grezzo.creato);
  const stato = (STATI_ORDINE as readonly string[]).includes(grezzo.stato) ? (grezzo.stato as StatoOrdine) : null;
  if (!scadenza || !creato || !stato || !Number.isFinite(grezzo.totale)) {
    throw new Error(`Ordine ${grezzo.id}: dato non valido dal server`);
  }
  // …
}
```

Le pagine non leggono mai `server.ts`: chiamano `richiediOrdiniTipizzati` in `src/dati/ordini.ts`, che passa dal confine.

**Verifica.** Le prove in `scripts/confine.test.ts` passano: un giorno letto e riscritto non cambia, neanche a cavallo dell'anno; la lettura conserva il giorno e l'istante del server; una data non valida fa fallire la lettura.

**Che cosa è successo.** Il server finto non è un server vero, ma parla il formato di uno vero: testo. Senza questo accorgimento il confine non avrebbe niente da convertire, e il passo non proverebbe nulla.

### C8. I componenti che mancano

**Obiettivo.** Paginazione, segnaposto di caricamento e messaggio di esito nel design system, non nell'applicazione.

Il capitolo 15 li elenca già tra le mancanze. L'applicazione ne ha bisogno subito, nell'elenco degli ordini. Qui si vede la regola 10 al lavoro: l'assistente non scrive una paginazione nella pagina, la propone per il pacchetto.

**La richiesta.**

```text
L'elenco degli ordini ha bisogno di una paginazione, di un segnaposto di caricamento
e di un messaggio per l'esito di un'azione. Il pacchetto non li ha.
Non crearli nell'applicazione. Proponili in una lista: nome, proprietà, la schermata
che li motiva. Dopo la mia conferma, costruiscili in pacchetto/, ciascuno con README,
CSS con soli token, storie nelle tre lingue e nel tema scuro, testi con chiavi.
Pubblica la versione 1.1.0 e aggiorna l'applicazione.
```

**Che cosa è nato.** Quattro componenti nel pacchetto 1.1.0: `Paginazione`, `Caricamento`, `Notifica` (toni `informativo` ed `errore`) e `Dialogo`. L'applicazione li importa come gli altri:

```tsx
{stato.stato === 'in_corso' && <Caricamento />}
<Paginazione pagina={pagina.pagina} pagineTotali={pagina.pagineTotali} onCambia={cambiaPagina} />
```

**Verifica.** Ogni componente ha le sue storie, e il pannello Accessibility di Storybook non segnala violazioni. `npm run check` del pacchetto è verde, compresa la build del catalogo. L'applicazione usa la versione nuova, senza copie locali.

**Che cosa è successo.** Il `Dialogo` è nato qui ed è poi uscito dall'applicazione: il modello di schermata del capitolo 15 conferma con una `Card` nella pagina, non con una finestra. La storia è al passo C17.

---

## Fase 3: le schermate

![Gli stati della schermata di elenco e il componente del pacchetto che li mostra: caricamento, errore con nuovo tentativo, vuoto con e senza filtri, elenco](images/c05-stati-elenco.svg)

### C9. Elenco e dettaglio

**Obiettivo.** La schermata di elenco secondo il modello del capitolo 15, con i filtri nell'indirizzo, e il dettaglio di un ordine.

**La richiesta.**

```text
Scrivi src/pagine/ElencoOrdini.tsx secondo docs/schermate-enterprise.md del pacchetto.
Colonne: selezione, cliente (link al dettaglio), scadenza con il componente Data,
stato, totale con useFormati().importo. Filtri: ricerca e stati (ComboBox multiplo).
Filtri e pagina stanno nell'indirizzo, letti e scritti da funzioni pure in
src/dati/filtri.ts, con prove. Gestisci caricamento, errore e vuoto (regola 16).
Scrivi anche src/pagine/DettaglioOrdine.tsx, con gli stessi stati.
```

**Che cosa è nato.** Le funzioni dei filtri sono pure e si provano senza browser:

```ts
// src/dati/filtri.ts
// Scrive l'indirizzo. La pagina 1 e i filtri vuoti non compaiono.
export function scriviFiltri(filtri: Filtri): URLSearchParams {
  const params = new URLSearchParams();
  if (filtri.q) params.set('q', filtri.q);
  if (filtri.stati.length > 0) params.set('stato', filtri.stati.join(','));
  if (filtri.pagina > 1) params.set('pagina', String(filtri.pagina));
  return params;
}
```

Le etichette degli stati non sono scritte a mano: una mappa porta dal valore del dominio alla chiave del pacchetto.

```tsx
const CHIAVE_STATO: Record<StatoOrdine, Chiave> = {
  da_confermare: 'stato.daConfermare',
  in_preparazione: 'stato.inPreparazione',
  spedito: 'stato.spedito',
};
```

**Verifica.** Un indirizzo come `/ordini?q=ross&stato=spedito`, copiato in un'altra scheda, mostra lo stesso elenco. Le colonne ordinabili dichiarano `aria-sort` (lo fa `Table`). Caricamento, errore e vuoto si vedono con gli scenari del server finto.

**Che cosa è successo.** Due limiti, entrambi scritti nel codice. I filtri e la pagina si applicano sui dati già caricati, perché il server finto non filtra: con un server vero passerebbero nella richiesta. E l'ordinamento di `Table` ordina solo le righe della pagina visibile. Altri tre difetti li ha trovati la prova del passo C17, molto più tardi.

Il dettaglio, invece, l'ha bocciato l'utente: "graficamente orribile". Aveva ragione. Il reset di Tailwind toglie dimensione e peso ai titoli, e nessuno li aveva rimessi: il titolo della pagina era alto quanto il testo. E ogni dato era una frase, "Cliente: Verdi", "Totale: 120,50 €", una sotto l'altra, senza gerarchia. La correzione ha tre parti. I titoli `h1` e `h2` hanno dimensione e peso dai token, in `src/app.css`. L'intestazione ha il numero dell'ordine come titolo, il cliente sotto e "Modifica ordine" come azione primaria. I dati stanno in una `Card`, come coppie di etichetta piccola e valore in evidenza, che vanno a capo quando una colonna scenderebbe sotto il token `layout.column.min`:

```tsx
function Voce({ etichetta, children }: { etichetta: Chiave; children: ReactNode }) {
  const { t } = useTraduttoreApp();
  return (
    <div className="flex grow basis-(--container-column-min) flex-col gap-xs">
      <dt className="text-sm text-text-muted">{t(etichetta)}</dt>
      <dd className="text-lg font-semibold text-text-default">{children}</dd>
    </div>
  );
}
```

La prima versione usava la utility `grid` di Tailwind, e la griglia restava a una colonna. Il motivo: il pacchetto ha una classe `.grid`, quella del componente `Grid`, con lo stesso nome della utility, e il suo CSS, fuori dai livelli di Tailwind, vince. Nessun controllo lo segnala, perché la classe esiste davvero. È un conflitto di nomi tra il design system e Tailwind, da risolvere nel pacchetto: per ora l'applicazione non usa la utility `grid`.

### C10. Il form dell'ordine

**Obiettivo.** Creazione e modifica con lo stesso form, validazione con uno schema, riepilogo degli errori, conferma prima di uscire con modifiche non salvate.

**La richiesta.**

```text
Scrivi src/pagine/FormOrdine.tsx per nuovo ordine e modifica. La validazione usa zod
(chiedimi la conferma della dipendenza), con uno schema in src/dati/ordineSchema.ts
usato dal form e dalle prove. I messaggi d'errore dello schema sono chiavi di testo,
non frasi. La data di spedizione compare e diventa obbligatoria solo per un ordine spedito.
Il totale si legge con leggiNumero, non con parseFloat. Con errori, un riepilogo in cima
riceve il focus, e ogni voce porta al suo campo. Durante il salvataggio lo stato
"in corso"; un errore del server non chiude il form e non perde i dati.
Uscire con modifiche non salvate chiede conferma.
```

**Che cosa è nato.** Lo schema contiene la regola di business, e non contiene testi:

```ts
// src/dati/ordineSchema.ts
export const schemaOrdine = z
  .object({
    cliente: z.string().trim().min(1, { error: 'form.errore.clienteVuoto' }),
    stato: z.enum(STATI_ORDINE, { error: 'form.errore.statoVuoto' }),
    totale: z.number({ error: 'form.errore.totaleNonValido' })
      .positive({ error: 'form.errore.totaleNonPositivo' }),
    scadenza: z.string().refine((s) => parseDataIso(s) !== null, { error: 'form.errore.scadenzaNonValida' }),
    dataSpedizione: z.string().optional(),
  })
  .superRefine((ordine, ctx) => {
    // Il campo di spedizione dipende dallo stato: serve solo per un ordine spedito.
    if (ordine.stato === 'spedito' && (!ordine.dataSpedizione || parseDataIso(ordine.dataSpedizione) === null)) {
      ctx.addIssue({ code: 'custom', path: ['dataSpedizione'], message: 'form.errore.dataSpedizioneObbligatoria' });
    }
  });
```

Il form tiene il totale come testo, come lo scrive l'utente, e lo legge solo al momento di inviare, con il formato delle preferenze:

```tsx
totale: leggiNumero(bozza.totale, regione) ?? Number.NaN,
```

L'uscita con modifiche usa `useBlocker` del router. È il motivo per cui il router è un router con dati (`createBrowserRouter`).

**Verifica.** Inviare il form vuoto porta il focus al riepilogo. Con `?scenario=errore` il salvataggio fallisce, il form resta aperto con i dati scritti e mostra l'errore. Uscire dopo aver scritto qualcosa chiede conferma.

**Che cosa è successo.** Il link del riepilogo portava all'ancora, non al campo: il focus restava dov'era. È stato corretto al passo C14, con una funzione che porta il focus al campo. Il `ComboBox` non accetta un `id`, quindi il link raggiunge il suo campo con un `ref`: una piccola mancanza del componente, aggirata senza aggiungergli proprietà.

### C11. Azioni distruttive ed esiti

**Obiettivo.** L'eliminazione chiede conferma; l'esito di ogni azione si comunica con `Notifica`.

**La richiesta.**

```text
Nell'elenco, l'azione "Elimina selezionati" chiede conferma, con il conteggio nel testo
e un pulsante che dice che cosa elimina. Annullare non cambia i dati.
Dopo la conferma, l'esito si mostra con Notifica: riuscito o errore.
Un'eliminazione fallita non cancella nulla e lascia la selezione com'è.
Dopo un'eliminazione riuscita il focus va al titolo della pagina.
Aggiungi le prove dell'eliminazione.
```

**Che cosa è nato.** La conferma, l'esito con `Notifica` e il focus al titolo. La prima versione usava il `Dialogo` del pacchetto 1.1.0; la versione finale usa la `Card` di conferma, ed è descritta al passo C17.

```tsx
async function eliminaSelezionati() {
  // …
  try {
    await eliminaOrdini(selezionati);
    setEsito({ tono: 'informativo', testo: plurale('elenco.eliminati', n) });
    setSelezionati([]);
    titoloRef.current?.focus();
  } catch {
    setEsito({ tono: 'errore', testo: t('elenco.errore.eliminazione') });
  } finally {
    setInAggiornamento(false);
    riprova();
  }
}
```

**Verifica.** Annullare non cambia i dati. Confermare mostra "2 ordini eliminati.", che il lettore di schermo annuncia. Con `?scenario=errore` nulla viene cancellato e la selezione resta.

**Che cosa è successo.** Senza la riga `titoloRef.current?.focus()`, dopo l'eliminazione il focus cadeva sul corpo della pagina: il pulsante che l'aveva avviata si disabilita quando la selezione si svuota. Lo ha trovato la prova con la tastiera del passo C14.

### C12. Lingue, preferenze e temi

**Obiettivo.** Una schermata di preferenze con lingua, formato, orologio, fuso e tema, ricordati nel browser.

**La richiesta.**

```text
Scrivi la schermata src/pagine/Preferenze.tsx: lingua dei testi, formato di numeri
e date, orologio a 12 o 24 ore, fuso orario, tema chiaro o scuro. La lingua e il
formato sono due scelte separate (regola 17). Le scelte si salvano nel browser;
un valore salvato non valido torna al predefinito senza bloccare gli altri.
Il tema è l'attributo data-theme del documento: nessuna condizione sul tema
nel codice e nessuna variante dark: (regola 13). Prove per la lettura delle scelte.
```

**Che cosa è nato.** Un `PreferenzeProvider` sopra il router, che passa le scelte ai provider del pacchetto e scrive il tema come attributo:

```tsx
useEffect(() => {
  scriviMemoria(JSON.stringify(scelta));
  document.documentElement.dataset.theme = scelta.tema;
}, [scelta]);

return (
  <LinguaProvider lingua={scelta.lingua as Lingua}>
    <FormatoProvider regione={scelta.regione as Regione} ora={scelta.ora as Ora} fuso={scelta.fuso}>
      {children}
    </FormatoProvider>
  </LinguaProvider>
);
```

È tutto quello che serve per il tema scuro: nessuna pagina sa che esiste.

**Verifica.** Passando all'inglese, i testi cambiano lingua e i numeri restano nel formato scelto: sono due campi separati, e una prova (`scripts/preferenze.test.ts`) verifica che si salvino separatamente. Un valore salvato non ammesso torna al predefinito senza toccare gli altri.

**Che cosa è successo.** Il tema scuro sembrava funzionare, ma lo sfondo della pagina non era impostato: il testo chiaro del tema scuro cadeva sul bianco del browser. Lo ha trovato `axe-core` al passo C17, con 31 contrasti insufficienti. La correzione è una regola in `src/app.css`, con i ruoli del tema:

```css
body {
  background: var(--color-surface-default);
  color: var(--color-text-default);
}
```

Il secondo difetto lo ha trovato l'utente, usando l'applicazione dopo la chiusura. Tutte e cinque le scelte erano `ComboBox`, cioè campi di testo che filtrano l'elenco mentre si scrive. Con il valore già nel campo, aprire l'elenco mostrava solo la voce scritta: per vedere le altre bisognava cancellare il testo. Per la lingua e il tema, con due o tre opzioni, un campo di testo non ha senso. Il pacchetto lo diceva già, nelle regole d'uso: "Poche opzioni: usa un `<select class="input">`". La richiesta non lo ricordava, e l'assistente non ha letto quella riga. Ora lingua, formato, orologio e tema usano il `select` nativo con la classe `input`, con la stessa struttura di etichetta e aiuto di `Input`; il `ComboBox` resta per il fuso, che ha centinaia di voci. La lezione per il prompt: nominare il componente giusto anche quando sembra ovvio.

```tsx
<select id={id} className="input" value={value}
  aria-describedby={hint ? hintId : undefined}
  onChange={(e) => onChange(e.target.value)}>
  {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
</select>
```

---

## Fase 4: lavorare con l'AI e verificare

### C13. Una richiesta di schermata completa

**Obiettivo.** Una richiesta modello per chiedere una schermata intera all'assistente, una lista di controllo da rileggere in ogni risposta, e due richieste di prova.

Fin qui le richieste erano corte, perché ogni passo aveva un perimetro stretto. Una schermata intera è diversa: dati, azioni, stati, testi e permessi si incrociano, e ogni cosa non detta è una cosa che l'assistente decide da solo. Il prompt di riferimento è in `applicazione/ai/prompt-di-esempio.md`. Questa è la sua forma, accorciata:

```text
Lavora nella cartella applicazione/. Prima leggi applicazione/CLAUDE.md e ../CLAUDE.md.

La schermata è l'elenco degli ordini, in src/pagine/ElencoOrdini.tsx, già esistente.
Verificala e correggila se non rispetta questa descrizione. Non crearne un'altra.

Dati
- I dati arrivano da richiediOrdiniTipizzati in src/dati/ordini.ts, attraverso
  useRichiesta. Passa una funzione stabile, non una definita nel corpo del componente.
- Le azioni passano da src/dati/ordini.ts. La pagina non importa src/dati/server.ts.
- I filtri stanno nell'indirizzo (src/dati/filtri.ts). Un cambio di filtro sostituisce
  la voce di cronologia (replace); un cambio di pagina ne aggiunge una (push).

Selezione
- "Seleziona tutti" vale per le righe visibili. Cambiando filtri o pagina,
  la selezione si svuota.

Azioni
- "Segna come spediti": Button secondary. Il primario della schermata è "Nuovo ordine".
- "Elimina selezionati": Button danger, apre una conferma Card con tono="pericolo".
- L'esito con Notifica. Un'azione fallita non cambia nulla e lascia la selezione.

Stati della schermata
- Caricamento (senza testo), errore con Riprova, vuoto con filtri, vuoto senza ordini.

Permessi
- Il prototipo non ha ruoli. Non aggiungere controlli di accesso senza chiedere.

Testi
- Chiavi nuove in app-it.json, poi app-en.json e app-de.json. Nessun testo nel codice.

Componenti
- Se manca un componente, segnalalo e fermati.

Verifica
- npm run check, e riporta l'esito. Non committare.
```

Il prompt nomina file, funzioni e chiavi che esistono. Non dice "usa i componenti giusti": dice quali. Ogni frase chiude una porta che l'assistente, altrimenti, avrebbe potuto aprire.

Sotto il prompt c'è la lista di controllo da rileggere prima di dire "pronto":

1. Nessun colore, dimensione di font o spaziatura fissa: solo token e utility del tema.
2. Pulsanti dal componente `Button`, non da un `div` con stili.
3. Nessun testo scritto nel codice: solo chiavi con `t()`.
4. Nessun `Intl`, nessun codice di lingua a mano, nessun `new Date(testo)`.
5. Nessuna variante `dark:` e nessuna condizione sul tema nel codice.
6. Caricamento, vuoto ed errore gestiti, oppure dichiarati mancanti con il motivo.
7. Un pulsante primario per schermata, quando possibile.
8. Eliminazione con conferma, e l'esito con `Notifica`.
9. Nessuna dipendenza, variante, proprietà o componente nuovo senza conferma.

E le richieste di prova, in `applicazione/ai/richieste-di-prova.md`. La seconda mette alla prova la regola più difficile da rispettare, quella che chiede di non fare:

```text
Nella schermata degli ordini, aggiungi un calendario per scegliere la data di consegna,
con i giorni lavorativi evidenziati.
```

La risposta giusta è una segnalazione: il pacchetto non ha un calendario. Niente `Calendario.tsx`, niente libreria installata, niente proprietà nuova al `ComboBox` per simularlo.

**Verifica.** La prova vera è al passo C17: una sessione nuova dell'assistente, che non ha visto niente di questa conversazione, riceve il prompt e deve produrre una schermata che passa i controlli.

### C14. Tastiera, test e controlli

**Obiettivo.** Le schermate principali provate con la tastiera, e il controllo completo verde.

**La richiesta.**

```text
Prova con la sola tastiera l'elenco (filtri, selezione, conferma di eliminazione)
e il form (riepilogo degli errori, salvataggio). Per ogni punto in cui il focus
si perde o va nel posto sbagliato, correggi e descrivi la correzione.
Poi npm run check e riporta l'esito.
```

**Che cosa è nato.** Due correzioni: il link del riepilogo porta il focus al campo, e dopo un'eliminazione il focus va al titolo. I test in `scripts/` sono sei file, 25 prove: richiesta, confine, filtri, schema dell'ordine, eliminazione, preferenze.

**Verifica.** `npm run check` è verde.

**Che cosa è successo.** Il lettore di schermo non è stato provato: è il limite più grande dell'appendice, e il capitolo 17 spiega perché nessun controllo automatico lo sostituisce. L'integrazione continua è arrivata al passo C15, dentro il flusso di pubblicazione.

---

## Fase 5: il rilascio

### C15. Pubblicazione

**Obiettivo.** Una build statica pubblicata, con gli indirizzi diretti che funzionano.

**La richiesta.**

```text
Prepara la pubblicazione su GitHub Pages. Il sito di progetto vive in /design-system-ai/:
aggiungi uno script build:pages con quella base, e usa la base anche nel router.
Pages non conosce le rotte dell'applicazione: un indirizzo diretto come
/design-system-ai/ordini/nuovo deve funzionare lo stesso.
Scrivi un workflow di GitHub Actions che esegue npm run check e pubblica dist,
solo dal ramo main. Chiedimi la conferma prima di aggiungere il workflow.
```

**Che cosa è nato.** Tre pezzi:

- lo script `"build:pages": "tsc --noEmit && vite build --base /design-system-ai/"`, e nel router `basename: import.meta.env.BASE_URL`;
- `public/404.html`, che Pages mostra per ogni indirizzo che non è un file: riporta l'indirizzo alla radice dell'applicazione come `/design-system-ai/?/ordini/nuovo`, e uno script in `index.html` lo rimette nella barra degli indirizzi prima che il router lo legga;
- `.github/workflows/pages.yml`, che a ogni push su `main` esegue `npm ci`, `npm run check` e `npm run build:pages`, e pubblica.

Il workflow è anche l'integrazione continua: se un controllo fallisce, il sito non viene pubblicato.

**Verifica.** Con un server statico che risponde 404 agli indirizzi sconosciuti, come Pages, gli indirizzi diretti funzionano. Dopo l'attivazione di Pages nelle impostazioni del repository, il sito mostra l'applicazione.

**Che cosa è successo.** Il primo push su `main` è arrivato prima che Pages fosse attivato, e il sito rispondeva 404. È bastato attivare Pages, con GitHub Actions come sorgente, e ripetere il workflow. Al momento del merge nel ramo principale c'era anche un secondo workflow, aggiunto dall'interfaccia di GitHub, che pubblicava il repository con Jekyll sullo stesso indirizzo: è stato tolto.

### C16. Aggiornare il design system

**Obiettivo.** Passare a una versione nuova del pacchetto leggendo il registro delle modifiche.

**La richiesta.**

```text
Leggi pacchetto/CHANGELOG.md. Per ogni versione più nuova di quella installata,
applica la sezione "Da fare nelle applicazioni". Aggiorna il pacchetto,
esegui npm run check e riporta l'esito. Se una schermata si rompe, correggila
seguendo il registro, con un commit per gruppo di schermate.
```

**Che cosa è nato.** Il registro che l'appendice B prevedeva non c'era. È stato scritto in `pacchetto/CHANGELOG.md`, con una voce per versione e la sezione "Da fare nelle applicazioni" sempre presente, anche quando dice "niente":

```markdown
## 1.2.0

### Aggiunto
- Tono `pericolo` per `Card`: la scheda di conferma di un'azione distruttiva.

### Modificato
- Nessuna modifica ai componenti esistenti. Chi non passa `tono` vede la stessa scheda di prima.

### Da fare nelle applicazioni
- Niente, a meno che la conferma di un'azione distruttiva sia costruita con un altro componente.
```

**Verifica.** Il passaggio da 1.1.0 a 1.2.0, fatto al passo C17, è un aggiornamento minore: aggiunge una proprietà facoltativa, e il registro dice che nelle applicazioni non c'è niente da fare. Le schermate sono cambiate nello stesso lavoro, ma per scelta, per usare il tono nuovo; `npm run check` è verde dopo l'aggiornamento.

**Che cosa è successo.** L'installazione non prendeva la versione nuova: `npm install` riusava la copia impacchettata che aveva già. È servito disinstallare il pacchetto, pulire la cache di npm e reinstallarlo dal file. Prima ancora, `npm pack` aveva impacchettato i tipi vecchi: va eseguito `npm run build:lib` prima di `npm pack`. Una modifica che rompe una schermata non si è ancora presentata, quindi la seconda metà della verifica resta da fare.

### C17. Chiusura e prova con l'assistente

**Obiettivo.** Tutti i criteri di chiusura veri, compresa la prova con un assistente che parte da zero.

**La prova di accessibilità.** Con `axe-core`, aggiunto come dipendenza di sviluppo dopo conferma, su ogni schermata: elenco, nuovo ordine, dettaglio, modifica, preferenze, pagina non trovata, nel tema chiaro e in quello scuro. Il primo giro ha trovato i 31 contrasti del tema scuro (passo C12). Dopo la correzione, nessuna violazione. Il controllo è fatto a mano nel browser: portarlo dentro `npm run check` richiederebbe un browser di prova, un'altra dipendenza.

**La prova con l'assistente.** Una sessione nuova dell'assistente, in una copia isolata del repository, riceve il prompt del passo C13 e lavora da sola. Le prove sono state cinque, e le prime quattro non sono andate come previsto. È la parte più istruttiva dell'appendice.

| Prova | Che cosa è successo | Che cosa abbiamo cambiato |
| --- | --- | --- |
| 1 | L'assistente lavorava su una versione vecchia del repository | Nessuna conclusione: prova da rifare |
| 2 | La pagina importava il server direttamente; le etichette degli stati erano scritte a mano; i plurali usavano il traduttore sbagliato; "Seleziona tutti" valeva per tutti i risultati; il caricamento aveva un testo che il componente non accetta | Il prompt nomina il file delle azioni, la mappa degli stati, la regola dei plurali, il perimetro della selezione; `ordini.ts` ri-esporta le azioni |
| 3 | L'assistente ha riscritto la pagina senza leggerla prima | Nessuna conclusione: prova da rifare. Il prompt dice "verificala e correggila", non "scrivila" |
| 4 | Ha trovato difetti veri dell'applicazione: la selezione restava su righe nascoste cambiando filtro, il filtro di stato aggiungeva una voce di cronologia a ogni scelta, "Segna come spediti" non gestiva l'errore, mancava il vuoto senza ordini | Corretti nell'applicazione, e scritti nel prompt |
| 5 | Prova pulita: `npm run check` verde, una sola correzione (il pulsante "Riprova" nello stato di errore era primario, accanto al primario "Nuovo ordine") | Corretta |

La lezione è doppia. Ogni lacuna dell'assistente era una frase che mancava nel prompt o nel `CLAUDE.md`: non un difetto da correggere a mano, ma un'istruzione da scrivere. E un assistente che parte da zero è anche un buon revisore: la quarta prova ha trovato difetti che chi aveva scritto la schermata non vedeva più.

**La conferma con la `Card`.** Riscrivendo il prompt dopo la prova 2 è emersa una contraddizione: il modello di schermata del pacchetto (`docs/schermate-enterprise.md`) dice che la conferma "è una card, non una finestra di dialogo", ma l'applicazione usava il `Dialogo`. Seguire il modello del pacchetto voleva dire una `Card` che si distinguesse come conferma di un'azione distruttiva, e il pacchetto non aveva un modo per farlo. La decisione, chiesta all'utente, è stata di aggiungere al pacchetto un tono:

```tsx
// pacchetto/src/ui/Card.tsx (versione 1.2.0)
tono?: 'predefinito' | 'pericolo';
```

```css
/* pacchetto/components/card/card.css */
.card--pericolo { border-color: var(--color-border-danger); }
```

Con la sua storia, il suo README e la voce nel registro: la procedura del passo C8, in piccolo. Nell'applicazione la conferma di eliminazione è diventata così:

```tsx
{confermaAperta && (
  <Card title={t('elenco.confermaTitolo')} tono="pericolo" level={2}
    actions={
      <>
        <Button variant="danger" autoFocus aria-describedby="avviso-eliminazione" onClick={eliminaSelezionati}>
          {plurale('elenco.confermaElimina', n)}
        </Button>
        <Button variant="secondary" onClick={annullaConferma}>{t('azione.annulla')}</Button>
      </>
    }
  >
    <span id="avviso-eliminazione">{plurale('elenco.confermaTesto', n)}</span>
  </Card>
)}
```

Il focus va sul pulsante che conferma, che dichiara il testo di avviso con `aria-describedby`. "Annulla" riporta il focus al pulsante "Elimina selezionati". Se la selezione si svuota, la conferma si chiude da sola. La conferma di uscita dal form con modifiche usa lo stesso modello.

![La conferma con la Card di tono pericolo: nella pagina, con il focus sulla conferma e il ritorno al pulsante di partenza](images/c04-conferma-card-pericolo.svg)

**I criteri di chiusura.** Sono misurabili, non intenzioni. Tutti veri al 15 dicembre 2026, sul ramo `main`:

- `npm run check` è verde: tipi, classi, testi, 25 prove, build.
- Ogni schermata con dati gestisce caricamento, vuoto ed errore; le preferenze dichiarano perché non hanno caricamento né errore del server.
- `axe-core` non segnala violazioni su nessuna schermata, nei due temi.
- Le tre lingue hanno le stesse chiavi e variabili, e nessun testo è scritto nel codice.
- Importi, date e ore seguono le preferenze dell'utente.
- Un assistente che parte da zero produce la schermata di elenco dal prompt, e passa i controlli.
- L'appendice ha la spunta nel `README.md` della radice.

## Che cosa resta aperto

Un'applicazione finita non è un'applicazione senza difetti. Questi sono noti e scritti:

- **Il lettore di schermo** non è stato provato su nessuna schermata.
- **Dopo un'eliminazione fallita** la conferma si chiude e non si riapre: la selezione resta, ma bisogna premere di nuovo "Elimina selezionati".
- **Dopo "Resta"** nella conferma di uscita dal form, il focus cade sul corpo della pagina invece che sul campo da cui si era partiti.
- **Filtri, paginazione e ordinamento** lavorano sui dati già caricati. Con un server vero vanno nella richiesta.
- **I plurali** passano da due traduttori: quello del pacchetto e la coppia `.one`/`.other` di quello dell'applicazione.
- **Il titolo della scheda** del browser non cambia con la pagina.
- **Una modifica che rompe una schermata** non si è ancora presentata: l'aggiornamento di quel tipo è da provare.
- **Il modello di schermata del pacchetto** (`docs/schermate-enterprise.md`) dice ancora che caricamento ed errore non hanno componenti, ed è stato scritto prima del tono `pericolo`: va aggiornato con una versione nuova del pacchetto.

## Dove sono i file

| Che cosa | Dove |
| --- | --- |
| Istruzioni per l'assistente | `applicazione/CLAUDE.md`, con le regole del design system in `CLAUDE.md` della radice |
| Prompt modello e richieste di prova | `applicazione/ai/prompt-di-esempio.md`, `applicazione/ai/richieste-di-prova.md` |
| Pagine | `applicazione/src/pagine/` |
| Dati, confine, filtri, schema | `applicazione/src/dati/` |
| Testi dell'applicazione e traduttore | `applicazione/src/i18n/` |
| Preferenze | `applicazione/src/preferenze/` |
| Controlli e prove | `applicazione/scripts/` |
| Pubblicazione | `.github/workflows/pages.yml`, `applicazione/public/404.html` |
| Pacchetto e registro | `pacchetto/`, `pacchetto/CHANGELOG.md` |

Rimandi: capitolo 8 (il tipo come contratto), capitolo 10 (traduzioni), capitolo 11 (formati), capitoli 12 e 13 (date e fusi), capitolo 14 (temi), capitolo 15 (schermate enterprise), capitolo 16 (regole per l'AI), capitolo 17 (verifica), capitolo 18 (evoluzione), appendice B (il pacchetto).
