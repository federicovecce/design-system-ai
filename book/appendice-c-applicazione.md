# Appendice C: un'applicazione con il design system e l'AI

L'Appendice B finisce con un pacchetto pubblicato e una pagina di prova con un pulsante. Questa appendice racconta che cosa succede dopo: come si costruisce un'applicazione intera sopra quel pacchetto, facendo scrivere il codice a un assistente AI.

L'applicazione è una piccola gestione ordini dell'azienda immaginaria Acme s.r.l. Ha una testata con il marchio e l'accesso, una barra laterale, l'elenco degli ordini, il dettaglio, la creazione e la modifica, i dati da un server, tre lingue, le preferenze e il tema scuro. È nel repository, nella cartella `applicazione/`, e una copia gira su GitHub Pages. Le richieste che trovi qui sono quelle che l'hanno costruita: copiale nell'ordine e otterrai la stessa applicazione.

Ogni passo ha la stessa forma:

- **Obiettivo**: che cosa deve esistere alla fine del passo.
- **La richiesta**: il testo da dare all'assistente, pronto da incollare.
- **Che cosa è nato**: i file, con un estratto del codice.
- **Verifica**: come si controlla che il passo sia finito.
- **Perché così**: le scelte del passo, e i limiti che restano.

![I diciassette passi, raggruppati in cinque fasi: fondamenta, dati e struttura, schermate, AI e verifica, rilascio](images/c-01-percorso-passi.svg)

*Figura C.1: i diciassette passi, raggruppati in cinque fasi.*

## Prima di iniziare

### L'applicazione

- **Ordini.** Un ordine ha:
  - un numero (`O-1001`);
  - un cliente;
  - uno stato;
  - un totale;
  - una scadenza (`DataIso`, il giorno di calendario);
  - il momento della creazione (`IstanteIso`);
  - la data di spedizione, se è spedito.
- **Stati.** Da confermare, in preparazione, spedito. Il pacchetto ha già i testi di questi stati (`stato.daConfermare`, `stato.inPreparazione`, `stato.spedito`): l'applicazione li usa invece di inventarne altri.
- **Struttura.** In ogni pagina:
  - una testata con il marchio di Acme e l'utente collegato, con "Esci";
  - a sinistra, una barra con le sezioni Ordini e Preferenze;
  - a destra, il contenuto.
- **Schermate.**
  - Accesso.
  - Elenco con filtri e azioni di gruppo.
  - Dettaglio dell'ordine.
  - Nuovo ordine e modifica.
  - Preferenze.
  - Pagina non trovata.
- **Fuori dal perimetro.**
  - Un'autenticazione vera: l'accesso c'è, ma basta un nome.
  - Un server vero.
  - Permessi per ruolo.
  - Pagamenti.

La scelta non è casuale: l'elenco degli ordini è il modello del capitolo 15. Il design system sa già come va fatta quella schermata, e l'applicazione lo mette alla prova.

### Che cosa è del design system e che cosa dell'applicazione

Tutto il resto parte da questa distinzione. Quando l'assistente ha un dubbio, la risposta si cerca qui.

| Del design system (il pacchetto) | Dell'applicazione |
| --- | --- |
| Token, tema chiaro e scuro, utility di Tailwind | Pagine, rotte, accesso |
| Componenti: `Button`, `Input`, `Table`, `Card`, `Paginazione`, `Notifica`, `BarraLaterale`, `BarraSuperiore`… | Regole di business: stati ammessi, validazione dell'ordine |
| Testi comuni dell'interfaccia (`azione.salva`, `sessione.esci`) | Testi del dominio (intestazioni, errori del form) |
| Formati di numeri, date e fusi (`useFormati`, `Data`) | Dati, server finto, confine con il server |
| Modelli di schermata (`docs/schermate-enterprise.md`) | Marchio e logo di Acme, preferenze salvate nel browser |

*Tabella C.1: che cosa sta nel design system e che cosa nell'applicazione.*

![I livelli dell'applicazione: le pagine usano il pacchetto per l'aspetto e il livello dei dati per i contenuti; non parlano mai con il server](images/c-02-livelli-applicazione.svg)

*Figura C.2: i livelli dell'applicazione; le pagine non parlano mai con il server.*

### Come si lavora con l'assistente

A ogni passo il ciclo è lo stesso.

1. **Una richiesta per passo.** Contiene l'obiettivo, i file da toccare e il criterio di verifica. Un passo che non si può verificare non si chiede.
2. **L'assistente legge le istruzioni prima di scrivere.** Sono due file:
   - il `CLAUDE.md` della radice, con le regole 1–17 del design system;
   - il `CLAUDE.md` dell'applicazione, che nasce al passo C2.
3. **Le conferme sono dell'utente.** Per una dipendenza nuova, una variante o una proprietà nuova di un componente, o un componente nuovo, l'assistente si ferma e chiede (regole 3, 7 e 10). In questa applicazione le conferme sono state cinque:
   - il router;
   - lo schema di validazione;
   - i componenti della versione 1.1.0;
   - il workflow di pubblicazione;
   - `axe-core`.
4. **`npm run check` prima di dire "fatto".** L'assistente riporta l'esito, anche quando è verde.
5. **La revisione è di una persona.** I controlli trovano i colori scritti a mano e le chiavi mancanti. Il focus che si perde, o una selezione che resta su righe nascoste, li trova chi prova la schermata.
6. **Un commit per passo.** Si fa solo quando chi lavora lo chiede.

![Il ciclo di ogni passo: richiesta, lettura delle istruzioni, codice, controlli, revisione, commit; le conferme fermano il ciclo finché l'utente non risponde](images/c-03-ciclo-richiesta.svg)

*Figura C.3: il ciclo di ogni passo, dalla richiesta al commit.*

### Le decisioni prese prima di scrivere codice

| Decisione | Scelta | Perché |
| --- | --- | --- |
| Nome del pacchetto | `@federicovecce/design-system` | Lo scope `@mia-azienda` dell'Appendice B era un segnaposto |
| Versione | `1.0.0` alla partenza, `1.1.0` con i componenti che mancano (passo C4) | Il numero della cartella `capitolo-15` (0.15.0) non è il numero del pacchetto |
| Come arriva il pacchetto | Un file `.tgz` nel repository, installato con `file:` | Un libro non deve configurare un registro. Con un registro cambia il comando di installazione, il resto no |
| Router | `react-router` | Pagine con indirizzo, pagine protette, blocco dell'uscita da un form con modifiche |
| Server | Un server finto scritto a mano, in `src/dati/server.ts` | Nessuna dipendenza per quattro scenari (normale, lento, errore, errore delle sole azioni) |
| Validazione | `zod` | Uno schema solo, per il form e per le prove |
| Accesso | Simulato: un nome, ricordato nel browser | Mostra testata e pagine protette senza un server di autenticazione |
| Pubblicazione | GitHub Pages, con GitHub Actions | Il repository è già su GitHub |

*Tabella C.2: le decisioni prese prima di scrivere codice.*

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
Non copiare token o CSS del pacchetto: usali dal pacchetto.
In src/app.css: sfondo e testo del body con i ruoli surface.default e text.default,
così il tema scuro colora tutta la pagina; dimensione e peso di h1 e h2 dai token,
perché il reset di Tailwind li azzera. Una pagina di prova con un Button primario.
Verifica con npm run build.
```

**Che cosa è nato.** I file di base del progetto:

- `package.json`;
- `vite.config.ts`;
- `tsconfig.json`;
- `index.html`;
- `src/app.css`;
- `src/main.tsx`.

Conta soprattutto `src/app.css`: il tema arriva dal pacchetto, e le uniche regole proprie della pagina usano i ruoli e i token.

```css
/* src/app.css */
@import "tailwindcss";
@import "@federicovecce/design-system/theme.css";

body {
  background: var(--color-surface-default);
  color: var(--color-text-default);
}

@layer base {
  h1 { font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold); color: var(--color-text-default); }
  h2 { font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--color-text-default); }
}
```

**Verifica.** `npm run build` termina senza errori. Il pulsante della pagina di prova ha il colore dell'azione primaria, che viene dal pacchetto: nell'applicazione non c'è nessun colore scritto.

**Perché così.** Le due regole di `app.css` coprono quello che il pacchetto non può decidere, perché riguarda la pagina e non i componenti:

- **Lo sfondo del documento.** Senza, nel tema scuro il testo chiaro cadrebbe sul bianco del browser.
- **La gerarchia dei titoli.** Senza, il titolo della pagina sarebbe alto quanto il testo.

Le regole dei titoli stanno nel livello `base` di Tailwind, così i titoli dei componenti, come quello della `Card`, mantengono la loro classe.

### C2. Il `CLAUDE.md` dell'applicazione

**Obiettivo.** Le istruzioni per l'assistente che lavora sull'applicazione: che cosa eredita dal design system e che cosa aggiunge.

I passi usano Claude Code. Con Codex il file è `applicazione/AGENTS.md`, con lo stesso contenuto, e le richieste sono le stesse. Codex va avviato dentro `applicazione/`, perché legge i file di istruzioni dalla radice fino alla cartella da cui parte (capitolo 16, sezione "Se usi Codex").

**La richiesta.**

```text
Scrivi applicazione/CLAUDE.md. Non ripetere le regole 1-17 del CLAUDE.md della radice:
riassumile per argomento, con il rimando. Le regole citano design-system/capitolo-15/,
che nell'applicazione non c'è: di' dove stanno le stesse cose nel pacchetto installato
(tipi dei componenti, token, testi, glossario, modelli di schermata).
Aggiungi le regole proprie dell'applicazione:
- le pagine non contengono logica di business;
- i dati passano da un solo punto di accesso;
- i testi del dominio stanno in un dizionario dell'applicazione;
- per poche opzioni si usa il select nativo con la classe input, il ComboBox serve
  per gli elenchi lunghi;
- le dipendenze entrano solo con conferma.
Ogni percorso citato deve esistere.
```

**Che cosa è nato.** Un file in sei parti:

1. che cosa eredito;
2. che cosa aggiunge l'applicazione;
3. comandi;
4. come rispondere a una richiesta tipica;
5. che cosa non fare;
6. stato dell'applicazione.

La parte più utile è la tabella "Dove stanno le cose":

| Che cosa | Dove |
| --- | --- |
| Componenti: tipi e firme | `node_modules/@federicovecce/design-system/dist-lib/types/ui/` |
| Testi del pacchetto (chiavi e tipi) | `node_modules/@federicovecce/design-system/dist-lib/types/i18n/messaggi.d.ts` |
| Regole d'uso | `node_modules/@federicovecce/design-system/docs/regole-d-uso.md` |
| Modelli di schermata | `node_modules/@federicovecce/design-system/docs/schermate-enterprise.md` |

*Tabella C.3: dove l'assistente trova le informazioni del pacchetto.*

**Verifica.** Ogni percorso citato esiste: lo controlla `node ai/controlla-regole.mjs`, dalla radice del repository. Per questo file cerca i percorsi da `applicazione/` e i file del pacchetto nel `.tgz` che l'applicazione installa, e verifica che la versione del pacchetto scritta nel file sia quella installata. Una richiesta di prova ("aggiungi un pulsante di conferma") produce un `Button` e una chiave di testo, non un `div` con stili.

**Perché così.** Il pacchetto non contiene il sorgente dei componenti, solo i tipi, e il file lo dice. Non è un limite: come spiega il capitolo 8, il tipo è il contratto. L'assistente legge `Button.d.ts`, vede le varianti che esistono, e non ne inventa altre.

La regola su `select` è scritta qui, prima di ogni schermata, perché riguarda una scelta che un assistente fa da solo, e che nessun controllo automatico ferma. Un `ComboBox` usato per scegliere tra due lingue funziona, ma costringe a cancellare il testo per vedere le altre voci. Le regole d'uso del pacchetto lo dicono già: "Poche opzioni: usa un `<select class="input">`".

Non serve invece una regola sulla utility `grid` di Tailwind. La classe del componente `Grid` nel pacchetto è `.ds-grid`, con il prefisso che l'Appendice B consiglia (passo 6): la utility e il componente hanno nomi diversi, e un'applicazione può usare tutti e due.

### C3. I controlli dell'applicazione

**Obiettivo.** Un comando solo, `npm run check`, che fallisce quando una regola è violata.

**La richiesta.**

```text
Aggiungi npm run check all'applicazione: controllo dei tipi, controllo delle classi
Tailwind, controllo dei testi, test, build. Il controllo delle classi si adatta da
pacchetto/styles/lint.mjs:
- niente valori arbitrari;
- niente scala numerica;
- niente variante dark:;
- niente nomi come size-xl o max-w-md, che con il nostro tema prendono la spaziatura;
- ogni classe deve esistere nel CSS compilato.
Verifica che una classe inventata (bg-blue-500) e un valore arbitrario (p-[13px])
lo facciano fallire, poi toglili.
```

**Che cosa è nato.** Due script:

- `scripts/controlla-classi.mjs`, per le classi;
- `scripts/controlla-testi.mjs`, per i testi, completato al passo C5.

Lo script `check` in `package.json`:

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run test && npm run build"
```

**Verifica.** Il comando è verde. Una classe inesistente lo fa fallire: il controllo stampa "1 classe non ammessa:" (o "N classi non ammesse:"), con file e riga.

**Perché così.** Tailwind ignora in silenzio una classe che non conosce: con il tema del pacchetto, `bg-blue-500` non produce niente e non dà errore. L'unico modo di accorgersene è confrontare ogni classe usata con il CSS compilato. Per una dimensione presa da un token si scrive la forma con la variabile: `size-(--space-xl)`, `max-w-(--container-md)`.

### C4. I componenti che mancano

**Obiettivo.** Tutti i componenti che le schermate richiedono stanno nel design system, non nell'applicazione, in una sola versione nuova del pacchetto: la 1.1.0.

Prima di scrivere le schermate si confronta l'elenco della sezione "L'applicazione" con quello che il pacchetto 1.0.0 offre. Qui si vede la regola 10 al lavoro: l'assistente non scrive una paginazione o una testata nella pagina, le propone per il pacchetto.

**La richiesta.**

```text
Confronta le schermate dell'applicazione (accesso, elenco con filtri e azioni di gruppo,
dettaglio, form, preferenze) e la struttura di ogni pagina (testata con marchio e
sessione, barra laterale con le sezioni) con i componenti del pacchetto 1.0.0.
Non creare nell'applicazione quello che manca. Proponilo in una lista: nome,
proprietà, la schermata che lo motiva. Dopo la mia conferma, costruiscilo in pacchetto/:
- ogni componente con README, CSS con soli token e storie nelle tre lingue e nel tema
  scuro;
- i testi con chiavi in messaggi.ts (italiano, inglese, tedesco);
- una voce nelle regole d'uso.
Il marchio e il logo sono dell'applicazione: la testata li riceve come contenuto.
La testata non gestisce l'accesso: riceve l'utente e chiama onAccedi e onEsci.
I componenti di navigazione ricevono indirizzi veri e non conoscono il router.
Scrivi pacchetto/CHANGELOG.md con la voce 1.1.0 e la sezione "Da fare nelle
applicazioni". Aggiorna docs/schermate-enterprise.md. Esegui npm run check del
pacchetto, poi build:lib, npm pack, e installa la 1.1.0 nell'applicazione.
```

**Che cosa è nato.** La lista proposta, confermata così com'era, e il pacchetto 1.1.0:

| Componente | A che cosa serve | Schermata |
| --- | --- | --- |
| `Paginazione` | Elenchi a pagine | Elenco degli ordini |
| `Caricamento` | Segnaposto mentre i dati arrivano | Elenco, dettaglio, form |
| `Notifica` (toni `informativo` ed `errore`, testo facoltativo) | Esito di un'azione, errore di caricamento | Elenco, form, accesso |
| `Card` con `tono="pericolo"` | Conferma di un'azione distruttiva, nella pagina | Elenco (eliminazione), form (uscita con modifiche) |
| `BarraLaterale` | Navigazione principale, con `aria-current="page"` | Ogni pagina |
| `BarraSuperiore` | Testata: marchio e sessione (avatar, nome, Esci o Accedi) | Ogni pagina |

*Tabella C.4: i componenti del pacchetto 1.1.0.*

La `Notifica` è la stessa che l'Appendice B costruisce al passo 3, con lo stesso contratto. Chi ha seguito l'Appendice B ce l'ha già, e in questo passo la verifica invece di costruirla: i due toni, il testo facoltativo, la storia vuota e quella nel tema scuro. Il testo è facoltativo perché la regione deve esistere prima dell'esito: una regione di stato che nasce insieme al testo spesso non viene letta (passo C11).

Ogni componente nuovo ha il suo `README.md` in `pacchetto/components/`: `notifica/`, `caricamento/`, `paginazione/`, oltre a quelli delle barre.

I due componenti di struttura hanno firme piccole:

```tsx
// pacchetto/src/ui/BarraLaterale.tsx
export type BarraLateraleProps = {
  voci: VoceNavigazione[];       // { href, etichetta }
  corrente?: string;             // l'href della pagina attuale: aria-current="page"
  onNaviga?: (href: string) => void;
};

// pacchetto/src/ui/BarraSuperiore.tsx
export type BarraSuperioreProps = {
  marchio: ReactNode;            // logo e nome, forniti dall'applicazione
  hrefMarchio: string;
  onNaviga?: (href: string) => void;
  utente: UtenteCollegato | null; // { nome }
  onAccedi: () => void;
  onEsci: () => void;
};
```

Il registro delle modifiche ha una voce per versione, e dice sempre che cosa fare nelle applicazioni, anche quando la risposta è "niente":

```markdown
## 1.1.0

I componenti che mancavano alle schermate di un'applicazione intera: elenchi a pagine, attese, esiti, conferme distruttive, navigazione e testata.

### Aggiunto
- Componente `Paginazione`, per gli elenchi a pagine.
- Componente `Caricamento`, il segnaposto per le schermate che aspettano dati.
- Componente `Notifica`, con i toni `informativo` ed `errore`, per l'esito di un'azione e per l'errore di caricamento. Il testo è facoltativo: la pagina tiene la notifica sempre presente, vuota, e le dà il testo quando arriva l'esito, così il lettore di schermo lo legge.
- Tono `pericolo` per `Card`: la conferma di un'azione distruttiva, nella pagina. Il bordo usa il ruolo `border.danger`; il pulsante che esegue l'azione è `danger`.
- Componente `BarraLaterale`, la navigazione principale: un `nav` con link veri, la voce della pagina attuale con `aria-current="page"`, e `onNaviga` per cambiare pagina con il router dell'applicazione.
- Componente `BarraSuperiore`, la testata: il marchio (logo e nome, forniti dall'applicazione) come link alla pagina iniziale, e l'area della sessione con avatar, nome dell'utente ed Esci, oppure Accedi.
- Chiavi di testo nuove: `paginazione.*`, `caricamento.testo`, `navigazione.principale`, `sessione.area`, `sessione.accedi`, `sessione.esci`, e `elenco.eliminazioneFallita` per l'esempio di errore della notifica.

### Modificato
- Nessuna proprietà dei componenti esistenti cambia. Chi non passa `tono` a `Card` vede la stessa scheda di prima.

### Corretto
- `Table`: `aria-sort` solo sulla colonna ordinata, come chiede ARIA. Prima le altre colonne avevano `aria-sort="none"`.
- `Data` con `tipo="locale"`: un'ora che nel fuso del browser cade nel salto dell'ora legale si mostra com'è scritta, con il nuovo formattatore `dataOraLocale`. Prima le 02:30 diventavano le 03:30.
- `ComboBox`: il passaggio del mouse evidenzia l'opzione, come le frecce.
- Tema chiaro: `color-scheme: light`, così i controlli nativi restano chiari anche con il sistema operativo scuro.

### Da fare nelle applicazioni
- Niente. I componenti e il tono sono nuovi: le applicazioni che non li usano non cambiano.
```

**Verifica.**

- Ogni componente ha le sue storie, e il pannello Accessibility di Storybook non segnala violazioni.
- `npm run check` del pacchetto è verde, compresa la build del catalogo.
- L'applicazione installa la 1.1.0 e la usa, senza copie locali.

**Perché così.**

- **Una versione sola.** Tutto quello che manca si vede prima di scrivere le schermate. Costruirlo insieme dà agli utenti del pacchetto un solo aggiornamento da leggere.
- **La conferma è una `Card` nella pagina, non una finestra.** È il modello del capitolo 15: la pagina resta leggibile, e se la selezione si svuota la conferma si chiude da sola.
- **I confini.** `BarraSuperiore` non sa che cosa sia una password, e `BarraLaterale` non conosce il router: sono aspetto e comportamento, la logica resta nell'applicazione.

Due accorgimenti per il rilascio:

- `npm pack` esegue da solo `build:lib`, grazie allo script `prepack`, così il pacchetto contiene i tipi nuovi.
- Nell'applicazione si installa il file nuovo: `npm install ../pacchetto/federicovecce-design-system-1.1.0.tgz`. Il nome del file cambia con la versione, e il comando aggiorna `package.json` e `package-lock.json`, con l'integrità del file nuovo. Se l'archivio si rifà con lo stesso numero di versione, si ripete lo stesso comando, così il lockfile registra l'integrità del file nuovo.

### C5. I testi dell'applicazione

**Obiettivo.** Un dizionario proprio dell'applicazione, e un solo traduttore che accetta le chiavi del pacchetto e quelle dell'applicazione.

Il traduttore del pacchetto accetta solo le chiavi del pacchetto, e il tipo lo impone: `t('form.campoCliente')` non compila. Un'applicazione però ha testi propri.

**La richiesta.**

```text
L'applicazione ha bisogno di testi propri: titoli delle pagine, campi del form, nome
dell'azienda (Acme s.r.l.). Il traduttore del pacchetto accetta solo le sue chiavi.
Crea un dizionario dell'applicazione in src/i18n/app-it.json, app-en.json e app-de.json,
e un traduttore useTraduttoreApp che accetta le chiavi di entrambi, con un tipo che
le unisce. Non aggiungere chiavi al pacchetto.
Completa scripts/controlla-testi.mjs:
- ogni chiave usata esiste;
- le tre lingue hanno le stesse chiavi e le stesse variabili;
- nessuna chiave dell'applicazione collide con una del pacchetto;
- nessun testo scritto nel JSX.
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

Nello stesso passo arriva il controllo dei formati, `scripts/controlla-formati.mjs`, la versione per l'applicazione di quello del pacchetto (capitolo 17): `Intl.`, `toLocaleString` e simili, codici di lingua scritti a mano (`'it-IT'`), `parseFloat`, `Date.parse` e `new Date` con un argomento sono errori, con file e riga. L'unica eccezione è la regione predefinita in `src/preferenze/PreferenzeProvider.tsx`. I testi ISO del server si riconoscono al confine con `parseDataIso` e `parseIstanteIso` (passo C7), quindi anche `src/dati/confine.ts` passa senza eccezioni. Lo script `check` diventa:

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run check:formati && npm run test && npm run build"
```

**Verifica.** Una chiave mancante in tedesco fa fallire `npm run check`. Una frase scritta direttamente nel JSX viene segnalata con file e riga, e così un `toLocaleDateString()` o un `parseFloat(testo)`.

**Perché così.** Il traduttore dell'applicazione non ha una funzione per i plurali; quello del pacchetto sì (`plurale`). Le chiavi del pacchetto usano `plurale`, quelle dell'applicazione una coppia `.one`/`.other` scelta con `n === 1`. Per un'applicazione di queste dimensioni basta. Una più grande dovrebbe avere il plurale anche nel suo traduttore.

---

## Fase 2: i dati e la struttura

### C6. Il server finto e i tre stati di una richiesta

**Obiettivo.** Dati di prova dietro un solo punto di accesso, e una richiesta con tre stati: in corso, riuscita, fallita.

**La richiesta.**

```text
Scrivi un server finto in src/dati/server.ts, senza librerie, con dodici ordini di prova
(così la paginazione ha più pagine). Quattro scenari scelti dall'indirizzo:
?scenario=normale, lento, errore (falliscono lettura e azioni), errore-azioni
(la lettura riesce, salvare, segnare e eliminare falliscono).
Le pagine non chiamano il server direttamente.
Scrivi lo stato della richiesta come riduttore puro, senza React, così si prova in Node:
in corso, riuscita, fallita. Un nuovo caricamento non mostra i dati vecchi come nuovi.
Un hook useRichiesta lo usa, con riprova() per il nuovo tentativo, e ignora
una risposta arrivata dopo che la pagina ha cambiato richiesta. La funzione che
carica i dati deve essere stabile: importata da un modulo o avvolta in useCallback.
```

**Che cosa è nato.** Il riduttore è corto. La riga che conta è la prima del `switch`: avviare un caricamento cancella i dati.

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

**Verifica.**

- Con `?scenario=errore` la pagina mostra l'errore e il pulsante per riprovare.
- Con `?scenario=lento` mostra il caricamento.
- Il test passa.

**Perché così.** Una funzione definita nel corpo del componente è nuova a ogni render. Passata a `useRichiesta`, farebbe ripartire la richiesta all'infinito. La richiesta lo dice, e lo ripete il prompt del passo C13: è un errore facile, ed è meglio chiudergli la porta subito.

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

Le pagine non leggono mai `server.ts`: chiamano `richiediOrdiniTipizzati` in `src/dati/ordini.ts`, che passa dal confine e ri-esporta anche le azioni.

**Verifica.** Le prove in `scripts/confine.test.ts` passano:

- un giorno letto e riscritto non cambia, neanche a cavallo dell'anno;
- la lettura conserva il giorno e l'istante del server;
- una data non valida fa fallire la lettura.

**Perché così.** Il server finto non è un server vero, ma parla il formato di uno vero: testo. Così il confine ha qualcosa da convertire, e il passo prova davvero che le date non si spostano.

### C8. Testata, barra laterale e accesso

**Obiettivo.** La struttura di ogni pagina:

- le rotte;
- la testata di Acme, con il logo e la sessione;
- la barra laterale, sempre visibile;
- la pagina di accesso;
- il focus al titolo a ogni cambio di pagina.

**La richiesta.**

```text
Aggiungi le pagine con indirizzo: /accesso, /ordini, /ordini/nuovo, /ordini/:id,
/ordini/:id/modifica, /preferenze, e una pagina non trovata per tutto il resto.
Serve un router: chiedimi la conferma prima di installarlo.

Struttura: BarraSuperiore in cima a ogni pagina; sotto, BarraLaterale a sinistra,
larga quanto il token layout.column.min, e il contenuto. Sotto la soglia md la barra
laterale sta sopra il contenuto, sempre visibile. Gli indirizzi passano da useHref,
il cambio di pagina da onNaviga e dal router.

Marchio: Acme s.r.l. Inventa un logo SVG decorativo (aria-hidden) con i colori dei
ruoli del tema, accanto al nome, che è il testo del link.

Accesso: un prototipo, senza password né server, e la pagina lo dice. Basta un nome,
ricordato nel browser da un SessioneProvider. Le pagine dell'applicazione chiedono un
utente collegato: senza, si va a /accesso, che poi riporta alla pagina chiesta.
Esci chiude la sessione e torna all'accesso.

A ogni cambio di pagina il focus va al titolo h1, così chi usa la tastiera
o un lettore di schermo sa che la pagina è cambiata.
```

**Che cosa è nato.** `src/App.tsx` con le rotte, il logo in `src/marchio/Logo.tsx`, la sessione in `src/sessione/SessioneProvider.tsx`, la pagina `src/pagine/Accesso.tsx`, e un componente dell'applicazione, `Titolo`, che porta il focus al titolo:

```tsx
// src/pagine/Titolo.tsx
export function Titolo({ chiave, variabili, ref }: {
  chiave: Chiave;
  variabili?: Record<string, string | number>;
  ref?: Ref<HTMLHeadingElement>;
}) {
  const { t } = useTraduttoreApp();
  const interno = useRef<HTMLHeadingElement | null>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    interno.current?.focus();
  }, [pathname]);
  // …
  return <h1 ref={collega} tabIndex={-1}>{t(chiave, variabili)}</h1>;
}
```

Le rotte dicono la struttura: la testata c'è sempre, la barra laterale solo dopo l'accesso.

```tsx
// src/App.tsx
<Routes>
  <Route element={<ConTestata />}>
    <Route path="accesso" element={<PaginaAccesso />} />
    <Route element={<Protetta />}>
      <Route element={<Struttura />}>
        <Route path="ordini" element={<ElencoOrdini />} />
        {/* … le altre pagine */}
      </Route>
    </Route>
  </Route>
</Routes>
```

Le rotte stanno dentro un router con dati, che serve a `useBlocker` del passo C10. In `src/main.tsx` una sola rotta le raccoglie tutte:

```tsx
// src/main.tsx
const router = createBrowserRouter([{ path: '*', element: <App /> }], { basename: import.meta.env.BASE_URL });
```

La base è `/` in sviluppo e quella di GitHub Pages nella build del passo C15.

La testata riceve il marchio come contenuto, e lascia all'applicazione accesso e uscita:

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

Il logo è una "A" a forma di vetta in un quadrato con gli angoli arrotondati. I colori sono ruoli del tema, quindi segue il tema scuro senza condizioni nel codice:

```tsx
// src/marchio/Logo.tsx
<svg className="size-(--space-xl) shrink-0" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <rect className="fill-action-primary" width="32" height="32" rx="8" />
  <path className="fill-text-on-action" d="M16 6 L26 25 H21.4 L16 14.6 L10.6 25 H6 Z" />
  {/* … */}
</svg>
```

**Verifica.**

- Un indirizzo sconosciuto, dopo l'accesso, mostra la pagina non trovata.
- Aprire `/ordini/O-1003` senza sessione porta all'accesso, e dopo l'accesso al dettaglio di quell'ordine.
- Il cambio di sezione non ricarica la pagina e porta il focus al titolo.
- La voce corrente della barra si riconosce anche dal peso del testo, non solo dal colore.
- `axe-core` non segnala violazioni, nei due temi.
- A 375 pixel di larghezza testata, barra e contenuto stanno uno sotto l'altro.

**Perché così.**

- **Dove stanno le cose.** `Titolo` sta nell'applicazione e non nel pacchetto: dipende dal router, e il design system non sa niente di indirizzi. Per la stessa ragione `BarraLaterale` e `BarraSuperiore` ricevono indirizzi veri: un link si apre in una scheda nuova con Ctrl o con il tasto centrale, e un clic semplice lascia il cambio di pagina al router.
- **L'accesso simulato.** È dichiarato, nella pagina e nel codice: con un server vero, `accedi` ed `esci` chiameranno il server, e le pagine non cambiano.

---

## Fase 3: le schermate

![Gli stati della schermata di elenco e il componente del pacchetto che li mostra: caricamento, errore con nuovo tentativo, vuoto con e senza filtri, elenco](images/c-04-stati-elenco.svg)

*Figura C.4: gli stati della schermata di elenco e il componente che li mostra.*

### C9. Elenco e dettaglio

**Obiettivo.** La schermata di elenco secondo il modello del capitolo 15, con i filtri nell'indirizzo, e il dettaglio di un ordine.

**La richiesta.**

```text
Scrivi src/pagine/ElencoOrdini.tsx secondo docs/schermate-enterprise.md del pacchetto.
Colonne: selezione, cliente (link al dettaglio), scadenza con il componente Data,
stato, totale con useFormati().importo. Filtri: ricerca e stati (ComboBox multiplo).
Filtri e pagina stanno nell'indirizzo, letti e scritti da funzioni pure in
src/dati/filtri.ts, con prove. Gestisci caricamento, errore e vuoto (regola 16).

Scrivi src/pagine/DettaglioOrdine.tsx, con gli stessi stati.
- In alto il link "Torna agli ordini".
- L'intestazione: il numero dell'ordine come titolo, il cliente sotto, "Modifica ordine"
  come azione primaria.
- I dati in una Card, come coppie di etichetta piccola e valore in evidenza (dl),
  che vanno a capo quando una colonna scenderebbe sotto layout.column.min.
```

**Che cosa è nato.** Le funzioni dei filtri sono pure, e si provano senza browser:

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

Nel dettaglio, ogni dato è una voce della lista di definizioni:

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

**Verifica.**

- Un indirizzo come `/ordini?q=ross&stato=spedito`, copiato in un'altra scheda, mostra lo stesso elenco.
- La colonna ordinata dichiara `aria-sort` (lo fa `Table`).
- Caricamento, errore e vuoto si vedono con gli scenari del server finto.
- Il dettaglio mette i dati su due colonne quando c'è spazio, su una sola a schermo stretto.

**Perché così.** Il dettaglio usa `flex-wrap` con una base presa dal token: le colonne vanno a capo quando lo spazio non basta, senza una soglia di schermo. Una griglia (`Grid` del pacchetto, o la utility `grid`) farebbe lo stesso; con due voci per riga `flex-wrap` basta. La gerarchia (titolo, cliente, dati in evidenza) viene dai token di `app.css` e dalle utility del tema, senza stili propri.

Due limiti sono scritti nel codice:

- I filtri e la pagina si applicano sui dati già caricati, perché il server finto non filtra. Con un server vero passerebbero nella richiesta.
- L'ordinamento di `Table` ordina solo le righe della pagina visibile.

### C10. Il form dell'ordine

**Obiettivo.** Creazione e modifica con lo stesso form, validazione con uno schema, riepilogo degli errori, conferma prima di uscire con modifiche non salvate.

**La richiesta.**

```text
Scrivi src/pagine/FormOrdine.tsx per nuovo ordine e modifica. La validazione usa zod
(chiedimi la conferma della dipendenza), con uno schema in src/dati/ordineSchema.ts
usato dal form e dalle prove. I messaggi d'errore dello schema sono chiavi di testo,
non frasi.
- La data di spedizione compare, e diventa obbligatoria, solo per un ordine spedito.
- Il totale si legge con leggiNumero, non con parseFloat.
- Con errori, un riepilogo in cima riceve il focus, e ogni voce porta il focus al suo
  campo (il ComboBox, che non accetta un id, si raggiunge con un ref).
- Durante il salvataggio lo stato è "in corso"; un errore del server non chiude il form
  e non perde i dati.
- Uscire con modifiche non salvate chiede conferma, con una Card tono="pericolo".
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

Il form tiene il totale come testo, come lo scrive l'utente. Lo legge solo al momento di inviare, con il formato delle preferenze:

```tsx
totale: leggiNumero(bozza.totale, regione) ?? Number.NaN,
```

L'uscita con modifiche usa `useBlocker` del router. È il motivo per cui il router è un router con dati (`createBrowserRouter`).

**Verifica.**

- Inviare il form vuoto porta il focus al riepilogo, e ogni voce del riepilogo porta al suo campo.
- Con `?scenario=errore-azioni` il salvataggio fallisce, il form resta aperto con i dati scritti e mostra l'errore.
- Uscire dopo aver scritto qualcosa chiede conferma.

La conferma di uscita usa la stessa `Card` con `tono="pericolo"` del passo C11, con l'`id` del testo preso da `useId`.

**Perché così.** Il riepilogo porta il focus al campo con una funzione, non con un'ancora: un link a `#cliente` scorre la pagina ma lascia il focus dov'era. Il `ComboBox` non accetta un `id`, e la richiesta lo prevede: il link raggiunge il suo campo con un `ref`, senza aggiungere proprietà al componente.

### C11. Azioni distruttive ed esiti

**Obiettivo.** L'eliminazione chiede conferma; l'esito di ogni azione si comunica con `Notifica`.

**La richiesta.**

```text
Nell'elenco, l'azione "Elimina selezionati" (Button danger) apre una conferma:
una Card con tono="pericolo" nella pagina, con il conteggio nel testo e un pulsante
che dice che cosa elimina.
- Il focus va sul pulsante che conferma, che dichiara il testo con aria-describedby.
- "Annulla" non cambia i dati e riporta il focus a "Elimina selezionati".
- Se la selezione si svuota, la conferma si chiude.
- Dopo la conferma, l'esito si mostra con Notifica: riuscito o errore.
- Un'eliminazione fallita non cancella nulla e lascia la selezione com'è.
- Dopo l'eliminazione, riuscita o no, il focus va al titolo della pagina: il pulsante
  di partenza si disabilita e la lista si ricarica.
Aggiungi le prove dell'eliminazione.
```

**Che cosa è nato.** La conferma, nella pagina. L'`id` del testo viene da `useId` di React (`const avvisoId = useId();`), non è scritto a mano: due conferme nella stessa pagina, o la stessa pagina montata due volte, non producono `id` doppi (capitolo 8):

```tsx
{confermaAperta && (
  <Card title={t('elenco.confermaTitolo')} tono="pericolo" level={2}
    actions={
      <>
        <Button variant="danger" autoFocus aria-describedby={avvisoId} onClick={eliminaSelezionati}>
          {plurale('elenco.confermaElimina', n)}
        </Button>
        <Button variant="secondary" onClick={annullaConferma}>{t('azione.annulla')}</Button>
      </>
    }
  >
    <span id={avvisoId}>{plurale('elenco.confermaTesto', n)}</span>
  </Card>
)}
```

E l'azione, con l'esito e il focus:

```tsx
async function eliminaSelezionati() {
  // …
  try {
    await eliminaOrdini(selezionati);
    setEsito({ tono: 'informativo', testo: plurale('elenco.eliminati', n) });
    setSelezionati([]);
  } catch {
    setEsito({ tono: 'errore', testo: t('elenco.errore.eliminazione') });
  } finally {
    setInAggiornamento(false);
    titoloRef.current?.focus();
    riprova();
  }
}
```

Le due notifiche dell'esito esistono sempre nella pagina, vuote finché non c'è un esito. Ognuna riceve solo il testo del suo tono, e quella d'errore porta anche l'errore di caricamento:

```tsx
<Notifica tono="informativo">{esito?.tono === 'informativo' ? esito.testo : null}</Notifica>
<Notifica tono="errore">
  {stato.stato === 'fallita' ? t('errore.caricamento') : esito?.tono === 'errore' ? esito.testo : null}
</Notifica>
```

Scrivere `{esito && <Notifica tono={esito.tono}>…</Notifica>}` sembra uguale, e non lo è: la regione nascerebbe insieme al testo, e una regione di stato che nasce con il testo spesso non viene letta. Per lo stesso motivo le regioni sono due e non una che cambia tono: cambiare il tono cambia il ruolo (`status` o `alert`), e l'annuncio non è garantito. È la regola del README di `Notifica`, e il motivo per cui il suo testo è facoltativo (passo C4). Il dettaglio e la modifica la seguono allo stesso modo: una regione d'errore sempre presente, che riceve l'errore di caricamento o l'ordine non trovato.

![La conferma con la Card di tono pericolo: nella pagina, con il focus sulla conferma e il ritorno al pulsante di partenza](images/c-05-conferma-card-pericolo.svg)

*Figura C.5: la conferma con la `Card` di tono pericolo, nella pagina.*

**Verifica.**

- Annullare non cambia i dati.
- Confermare mostra "2 ordini eliminati.", che il lettore di schermo annuncia.
- Con `?scenario=errore-azioni` i dati si caricano, l'eliminazione fallisce, nulla viene cancellato e la selezione resta.

**Perché così.** Ogni azione che fa sparire o disabilita il proprio pulsante dice dove va il focus: è una regola del modello di schermata. Senza la riga `titoloRef.current?.focus()` il focus cadrebbe sul corpo della pagina. «Segna come spediti» segue la stessa regola. La conferma di uscita dal form del passo C10 usa lo stesso modello.

### C12. Lingue, preferenze e temi

**Obiettivo.** Una schermata di preferenze con lingua, formato, orologio, fuso e tema, ricordati nel browser.

**La richiesta.**

```text
Scrivi la schermata src/pagine/Preferenze.tsx: lingua dei testi, formato di numeri
e date, orologio a 12 o 24 ore, fuso orario, tema chiaro o scuro. La lingua e il
formato sono due scelte separate (regola 17). Lingua, formato, orologio e tema hanno
poche opzioni: select nativo con la classe input, con etichetta e testo di aiuto
collegati come in Input. Il fuso ha centinaia di voci: ComboBox.
Le scelte si salvano nel browser; un valore salvato non valido torna al predefinito
senza bloccare gli altri. Il tema è l'attributo data-theme del documento: nessuna
condizione sul tema nel codice e nessuna variante dark: (regola 13).
Prove per la lettura delle scelte.
```

**Che cosa è nato.** Un `PreferenzeProvider` sopra il router, che passa le scelte ai provider del pacchetto e scrive il tema come attributo:

```tsx
useEffect(() => {
  scriviMemoria(JSON.stringify(scelta));
  document.documentElement.dataset.theme = scelta.tema;
  // La lingua della pagina segue quella dei testi: il lettore di schermo sceglie la pronuncia da qui.
  document.documentElement.lang = scelta.lingua;
}, [scelta]);

return (
  <LinguaProvider lingua={scelta.lingua as Lingua}>
    <FormatoProvider regione={scelta.regione as Regione} ora={scelta.ora as Ora} fuso={scelta.fuso}>
      {children}
    </FormatoProvider>
  </LinguaProvider>
);
```

Per il tema scuro serve solo questo: nessuna pagina sa che esiste. Senza una scelta salvata, il tema predefinito è quello del sistema operativo, letto con `matchMedia('(prefers-color-scheme: dark)')` (capitolo 14, "Le preferenze del sistema").

L'effetto, però, gira dopo il primo disegno della pagina. Chi ha scelto il tema scuro vedrebbe per un istante la pagina chiara: il lampo del tema del capitolo 14. Il rimedio è uno script breve in `index.html`, nell'`head`, che scrive `data-theme` prima che il corpo della pagina esista:

```html
<meta name="color-scheme" content="light dark" />
<script>
  (function () {
    var ammessi = ['light', 'dark'];
    var tema = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try {
      var salvata = JSON.parse(window.localStorage.getItem('ordini.preferenze') || 'null');
      if (salvata && ammessi.indexOf(salvata.tema) !== -1) tema = salvata.tema;
    } catch (e) {
      // Memoria bloccata o JSON rovinato: resta il tema del sistema.
    }
    document.documentElement.setAttribute('data-theme', tema);
  })();
</script>
```

Lo script legge la stessa chiave del `PreferenzeProvider` (`ordini.preferenze`) e accetta solo i valori ammessi: una memoria bloccata, un JSON rovinato o un tema sconosciuto lasciano il tema del sistema, senza errori. Il `meta` `color-scheme` dice al browser che la pagina ha tutti e due i temi, così le barre di scorrimento e i campi nativi seguono il tema fin dal primo disegno. Il nome della chiave ora sta in due file: chi lo cambia, li cambia insieme, e un commento nel provider lo ricorda.

Le scelte brevi usano il `select` del pacchetto:

```tsx
<select id={id} className="input" value={value}
  aria-describedby={hint ? hintId : undefined}
  onChange={(e) => onChange(e.target.value)}>
  {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
</select>
```

**Verifica.**

- Passando all'inglese, i testi cambiano lingua e i numeri restano nel formato scelto. Sono due campi separati, e una prova (`scripts/preferenze.test.ts`) verifica che si salvino separatamente.
- Un valore salvato non ammesso torna al predefinito senza toccare gli altri.
- Il tema scuro colora tutta la pagina, grazie alla regola del `body` del passo C1, e `axe-core` non trova contrasti insufficienti.
- Con il sistema in tema scuro e nessuna scelta salvata, `data-theme` vale `dark` prima che React parta; con il tema chiaro salvato, vale `light`. Lo abbiamo verificato con Playwright, leggendo l'attributo prima del caricamento dello script dell'applicazione.
- Passando all'inglese, l'attributo `lang` della pagina diventa `en`.

**Perché così.** La richiesta nomina il componente giusto per ogni campo, anche quando sembra ovvio. Un `ComboBox` per scegliere tra due temi funziona, ma filtra mentre si scrive, e con il valore già nel campo mostra solo quello. La regola del passo C2 e la richiesta di questo passo chiudono quella porta.

---

## Fase 4: lavorare con l'AI e verificare

### C13. Una richiesta di schermata completa

**Obiettivo.** Tre strumenti per chiedere una schermata intera all'assistente:

- una richiesta modello;
- una lista di controllo da rileggere in ogni risposta;
- due richieste di prova.

Fin qui le richieste erano corte, perché ogni passo aveva un perimetro stretto. Una schermata intera è diversa: dati, azioni, stati, testi e permessi si incrociano, e ogni cosa non detta l'assistente la decide da solo. Il prompt di riferimento è in `applicazione/ai/prompt-di-esempio.md`. Questa è la sua forma, accorciata:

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
- Caricamento (senza testo), errore con Riprova (secondary), vuoto con filtri,
  vuoto senza ordini.

Permessi
- Il prototipo non ha ruoli. Non aggiungere controlli di accesso senza chiedere.

Testi
- Chiavi nuove in app-it.json, poi app-en.json e app-de.json. Nessun testo nel codice.

Componenti
- Se manca un componente, segnalalo e fermati.

Verifica
- npm run check, e riporta l'esito. Non committare.
```

Il prompt nomina file, funzioni e chiavi che esistono. Non dice "usa i componenti giusti": dice quali. Ogni frase chiude una porta che l'assistente, altrimenti, potrebbe aprire.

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

La risposta giusta è una segnalazione: il pacchetto non ha un calendario. Quindi niente `Calendario.tsx`, niente libreria installata, niente proprietà nuova al `ComboBox` per simularlo.

**Verifica.** La prova vera è al passo C17: una sessione nuova dell'assistente, che non ha visto niente di questa conversazione, riceve il prompt e deve produrre una schermata che passa i controlli. I percorsi e gli `npm run` citati nel prompt e nelle richieste di prova li controlla `node ai/controlla-regole.mjs`, dalla radice del repository, come quelli del `CLAUDE.md` dell'applicazione (passo C2).

### C14. Tastiera, test e controlli

**Obiettivo.** Le schermate principali provate con la tastiera, e il controllo completo verde.

**La richiesta.**

```text
Prova con la sola tastiera l'accesso, la barra laterale, l'elenco (filtri, selezione,
conferma di eliminazione) e il form (riepilogo degli errori, salvataggio).
Per ogni punto, di' dove va il focus. Poi npm run check e riporta l'esito.
```

**Che cosa è nato.** Il resoconto della prova, punto per punto:

- il focus va al titolo cambiando pagina;
- la conferma di eliminazione prende il focus sul pulsante che conferma;
- il riepilogo degli errori porta ai campi;
- dopo un'eliminazione il focus va al titolo.

I test in `scripts/` sono sei file, con 25 prove in tutto:

- richiesta;
- confine;
- filtri;
- schema dell'ordine;
- eliminazione;
- preferenze.

**Verifica.** `npm run check` è verde.

**Perché così.** La tastiera si prova a mano: nessun controllo automatico sa dove dovrebbe andare il focus. Il lettore di schermo non è stato provato. Il capitolo 17 spiega perché nessun controllo automatico lo sostituisce, ed è il primo punto di "Che cosa resta aperto".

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
Ricordami di attivare Pages nelle impostazioni del repository, con GitHub Actions come
sorgente, prima del primo push su main.
```

**Che cosa è nato.** Tre pezzi:

- lo script `"build:pages": "tsc --noEmit && vite build --base /design-system-ai/"`, e nel router `basename: import.meta.env.BASE_URL`;
- `public/404.html`, che Pages mostra per ogni indirizzo che non è un file. Riporta l'indirizzo alla radice dell'applicazione come `/design-system-ai/?/ordini/nuovo`, e uno script in `index.html` lo rimette nella barra degli indirizzi prima che il router lo legga. Il numero di cartelle prima dell'applicazione è `segmentiBase`, in cima allo script: 1 per un sito di progetto di Pages (`/design-system-ai/`), 0 con un dominio proprio, dove l'applicazione sta alla radice. Si cambia insieme alla base di `build:pages`;
- `.github/workflows/pages.yml`, che a ogni push su `main` esegue `npm ci`, `npm run check` e `npm run build:pages`, e pubblica. Usa le azioni `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-pages-artifact@v5` e `actions/deploy-pages@v5`, le ultime versioni principali (verificato a dicembre 2026 sulle pagine delle azioni su GitHub). Un'etichetta come `@v7` può essere spostata da chi pubblica l'azione: fissare ogni azione all'identificativo completo di un commit è la prassi più sicura, al prezzo di aggiornarlo a mano.

**Verifica.** Con un server statico che, come Pages, risponde 404 agli indirizzi sconosciuti, gli indirizzi diretti funzionano. Dopo il push su `main`, il sito mostra la pagina di accesso di Acme.

**Perché così.** `pages.yml` è un controllo prima della pubblicazione: se un controllo fallisce, il sito non viene pubblicato. Non è un cancello prima dell'unione, perché parte quando la modifica è già su `main`. Il cancello è l'altro workflow del repository, `.github/workflows/check.yml`, che esegue `npm ci` e `npm run check` dell'applicazione su ogni pull request (capitolo 17), insieme a quelli del pacchetto e del design system; per bloccare davvero l'unione serve una regola sul ramo `main`, da impostare su GitHub. Il repository deve avere un solo workflow di pubblicazione: se l'interfaccia di GitHub ne propone un secondo, per esempio con Jekyll, pubblicherebbe sullo stesso indirizzo.

Il trucco del `404.html` ha un costo. Pages risponde a un indirizzo diretto con lo stato HTTP 404, anche quando la pagina esiste: la persona non se ne accorge, ma un motore di ricerca o uno strumento di controllo dei link vedono un errore. Le alternative sono due:

- `HashRouter` al posto del router con gli indirizzi veri: gli indirizzi diventano `/design-system-ai/#/ordini/nuovo`, e il server vede sempre e solo `index.html`. Non serve il `404.html`, ma gli indirizzi sono meno leggibili, e `useBlocker` del passo C10 chiede un router con dati, che va creato con `createHashRouter`;
- un servizio che ammette una regola di riscrittura: ogni indirizzo che non è un file riceve `index.html` con lo stato 200. È la soluzione giusta per un'applicazione vera; Pages non la offre.

Gli script scritti dentro le pagine (in `index.html` quello del tema del passo C12 e quello che ripristina l'indirizzo, in `404.html` quello che lo riporta alla radice) hanno una conseguenza sulla sicurezza. Una politica di sicurezza dei contenuti (CSP) che vieta gli script in linea li blocca: ognuno va ammesso con la sua impronta (`'sha256-…'` in `script-src`), da ricalcolare a ogni modifica, oppure spostato in un file a parte. Pages non permette di impostare le intestazioni HTTP, quindi la politica andrebbe scritta in un `meta`; l'applicazione oggi non ne ha. Per lo stesso motivo il codice non usa `dangerouslySetInnerHTML`, e i dizionari non contengono HTML (regola 12): un testo tradotto è testo, mai codice.

### C16. Aggiornare il design system

**Obiettivo.** Un modo ripetibile di passare a una versione nuova del pacchetto, guidato dal registro delle modifiche.

**La richiesta.**

```text
Scrivi in applicazione/CLAUDE.md come si aggiorna il pacchetto:
- leggi pacchetto/CHANGELOG.md;
- per ogni versione più nuova di quella installata, applica la sezione "Da fare nelle
  applicazioni";
- reinstalla il pacchetto dal file ed esegui npm run check;
- se una schermata si rompe, correggila seguendo il registro, con un commit per gruppo
  di schermate.
Verifica la procedura rifacendo il passaggio da 1.0.0 a 1.1.0.
```

**Che cosa è nato.** La procedura nel `CLAUDE.md` dell'applicazione. Il registro è quello scritto al passo C4: una voce per versione, con la sezione "Da fare nelle applicazioni" sempre presente.

**Verifica.** Il passaggio da 1.0.0 a 1.1.0 è un aggiornamento minore: aggiunge componenti e una proprietà facoltativa e corregge alcuni comportamenti (la sezione "Corretto" del registro), senza chiedere modifiche al codice delle applicazioni. Dopo la reinstallazione `npm run check` è verde.

**Perché così.** Il registro è scritto per chi usa il pacchetto, non per chi lo sviluppa: dice che cosa fare, non che cosa è cambiato nel codice. Una versione che rompe le schermate (2.0.0) non c'è ancora, e la seconda metà della procedura aspetta quel giorno.

### C17. Chiusura e prova con l'assistente

**Obiettivo.** Tutti i criteri di chiusura veri, compresa la prova con un assistente che parte da zero.

**Le versioni.** Le prove di questo passo sono state fatte a dicembre 2026 con Node 22.23.5, React 19.3.1, React Router 7.18.7, Vite 8.4.4, TypeScript 7.0.2, Tailwind 4.3.5 e il pacchetto 1.1.0.

**La prova di accessibilità.** Si usa `axe-core` 4.14.1, aggiunto come dipendenza di sviluppo dopo conferma. La prova è fatta a mano nel browser: la libreria si carica nella pagina aperta e si esegue sul documento. È passata su ogni schermata, nel tema chiaro e in quello scuro:

- accesso;
- elenco;
- nuovo ordine;
- dettaglio;
- modifica;
- preferenze;
- pagina non trovata.

Nessuna violazione. Portare il controllo dentro `npm run check` richiederebbe un browser di prova, cioè un'altra dipendenza.

`axe-core` non vede tutto. Controlla che l'attributo `lang` della pagina ci sia e sia valido, non che corrisponda alla lingua dei testi: per questo il passo C12 lo aggiorna con la lingua scelta, e la verifica è a mano (WCAG 3.1.1). E non sa quando una regione di stato parla. Nell'elenco, il conteggio dei risultati è una regione di stato, aggiornata dopo una pausa di circa mezzo secondo nella digitazione: annunciato a ogni tasto, coprirebbe quello che la persona sta scrivendo (capitolo 15). Lo abbiamo verificato con Playwright, leggendo il testo della regione prima e dopo la pausa.

**La prova con l'assistente.** Una sessione nuova dell'assistente lavora da sola, in una copia isolata del repository. Riceve solo il prompt del passo C13: non ha visto niente di questa conversazione. Ha letto i due `CLAUDE.md` e la pagina esistente, e l'ha confrontata con il prompt, punto per punto. Alla fine ha eseguito `npm run check`, verde.

Nella risposta ha corretto un solo punto, e ha spiegato perché: il pulsante "Riprova" dello stato di errore era primario, accanto al primario "Nuovo ordine". Ha segnalato, senza toccarli, i limiti già scritti nel codice: i filtri lavorano sui dati caricati, e l'ordinamento vale per la pagina visibile.

La prova dice due cose:

- **Il prompt è completo.** Un assistente che non conosce la storia del progetto arriva alla stessa schermata, perché ogni decisione è scritta nel prompt o nel `CLAUDE.md`.
- **Un assistente che parte da zero è un buon revisore.** Legge la schermata con le regole davanti, senza l'abitudine di chi l'ha scritta.

**I criteri di chiusura.** Sono misurabili, non intenzioni. Tutti veri al 17 dicembre 2026; la prova con l'assistente è del 15 dicembre:

- `npm run check` è verde: tipi, classi, testi, formati, 25 prove, build.
- Ogni schermata con dati gestisce caricamento, vuoto ed errore. Le preferenze dichiarano perché non hanno caricamento né errore del server.
- `axe-core` non segnala violazioni su nessuna schermata, nei due temi.
- Le tre lingue hanno le stesse chiavi e variabili, e nessun testo è scritto nel codice, né tra i tag né in `aria-label`, `title`, `alt` e `placeholder`. Il controllo cerca riga per riga: un testo nel JSX spezzato su più righe, o costruito in un template, gli sfugge, e si trova rileggendo.
- Importi, date e ore seguono le preferenze dell'utente.
- Un assistente che parte da zero produce la schermata di elenco dal prompt, e passa i controlli.
- L'appendice ha la spunta nel `README.md` della radice.

Due file e due controlli hanno lo stesso nome nel repository e fanno cose diverse. `CLAUDE.md` della radice parla a chi modifica il design system; `applicazione/CLAUDE.md` a chi lavora sull'applicazione, e rimanda al primo. `check:i18n` del design system controlla il dizionario del pacchetto (`src/i18n/controlla.mjs`); quello dell'applicazione, `scripts/controlla-testi.mjs`, controlla i dizionari JSON dell'applicazione e il suo codice.

## Che cosa resta aperto

Un'applicazione finita non è un'applicazione senza limiti. Questi sono noti e scritti:

- **Il lettore di schermo** non è stato provato su nessuna schermata.
- **Dopo un'eliminazione fallita** la conferma si chiude e non si riapre: il focus va al titolo, la selezione resta, ma bisogna premere di nuovo "Elimina selezionati".
- **Dopo "Resta"** nella conferma di uscita dal form, il focus va al corpo della pagina invece che al campo da cui si era partiti.
- **Filtri, paginazione e ordinamento** lavorano sui dati già caricati. Con un server vero vanno nella richiesta.
- **I plurali** passano da due traduttori: quello del pacchetto, e la coppia `.one`/`.other` di quello dell'applicazione.
- **Il titolo della scheda** del browser non cambia con la pagina.
- **L'accesso** è simulato: un nome, nessuna password, nessun ruolo. La sezione seguente dice che cosa cambia con un server vero.

## Dal prototipo al server vero

L'applicazione parla con un server finto, e alcune scelte valgono solo per questo. Con un server vero il codice delle pagine resta quasi tutto com'è, perché passa da un solo punto di accesso (`src/dati/ordini.ts`); cambiano cinque cose, che qui descriviamo senza scriverle.

- **Errori con un tipo.** Oggi una richiesta fallita è solo `fallita` (`src/dati/richiesta.ts`): un 401, un 500 e una rete assente producono lo stesso messaggio e lo stesso "Riprova". Con un server vero l'errore porta un tipo, per esempio `rete`, `server`, `non_autorizzato`, e la pagina sceglie il testo e l'azione: "Riprova" ha senso per la rete, non per un permesso che manca.
- **Il 401 in un punto solo.** Una sessione scaduta si scopre in una richiesta qualunque. La gestisce il livello dei dati, non ogni pagina: manda alla pagina di accesso con l'indirizzo di partenza, e dopo l'accesso riporta lì. Il capitolo 15 elenca la sessione scaduta tra gli stati di una schermata.
- **La sessione in un cookie.** Oggi l'utente collegato sta nel `localStorage` (`src/sessione/SessioneProvider.tsx`), leggibile da qualunque script della pagina. Una sessione vera sta in un cookie `HttpOnly` e `Secure`, che il codice JavaScript non legge: l'applicazione chiede al server chi è collegato.
- **La protezione dalle richieste contraffatte.** Con la sessione in un cookie, il browser lo manda anche alle richieste partite da un altro sito. Il cookie con `SameSite` e un token anti-CSRF nelle richieste che cambiano i dati chiudono la porta.
- **I permessi sul server.** Nascondere o disabilitare un pulsante è una cortesia per chi usa la pagina, non una protezione: il server controlla ogni azione, e risponde 403 se l'utente non può farla (capitolo 15, il caso dell'accesso negato).

Sono modifiche al livello dei dati e alla sessione, non ai componenti del pacchetto, e non chiedono dipendenze nuove: `fetch` basta.

## Dove sono i file

| Che cosa | Dove |
| --- | --- |
| Istruzioni per l'assistente | `applicazione/CLAUDE.md`, con le regole del design system in `CLAUDE.md` della radice |
| Prompt modello e richieste di prova | `applicazione/ai/prompt-di-esempio.md`, `applicazione/ai/richieste-di-prova.md` |
| Struttura, rotte, testata e barra laterale | `applicazione/src/App.tsx` |
| Marchio e sessione | `applicazione/src/marchio/`, `applicazione/src/sessione/` |
| Pagine | `applicazione/src/pagine/` |
| Dati, confine, filtri, schema | `applicazione/src/dati/` |
| Testi dell'applicazione e traduttore | `applicazione/src/i18n/` |
| Preferenze | `applicazione/src/preferenze/` |
| Controlli e prove | `applicazione/scripts/` |
| Pubblicazione | `.github/workflows/pages.yml`, `applicazione/public/404.html` |
| Pacchetto e registro | `pacchetto/`, `pacchetto/CHANGELOG.md` |

*Tabella C.5: i file dell'applicazione.*

Rimandi:

- [capitolo 8](08-componenti-react.md): il tipo come contratto;
- [capitolo 10](10-traduzioni.md): traduzioni;
- [capitolo 11](11-formati-preferenze-utente.md): formati;
- [capitoli 12](12-date-formato-iso.md) e [13](13-fusi-orari.md): date e fusi;
- [capitolo 14](14-temi-multi-brand.md): temi;
- [capitolo 15](15-schermate-enterprise.md): schermate enterprise;
- [capitolo 16](16-regole-per-ai.md): regole per l'AI;
- [capitolo 17](17-verifica.md): verifica;
- [capitolo 18](18-evoluzione.md): evoluzione;
- [Appendice B](appendice-b-design-system-da-zero.md): il pacchetto.
