<!--
Livello: intermedio
Dipendenze: capitoli 2, 6 e 9
Stato: bozza del 23/12/2026 alle ore 09:21, da rivedere
-->
# Capitolo 14: temi e multi-brand

> **BOZZA** del 25/12/2026 alle ore 17:48, da rivedere.

**Livello: intermedio.** Alla fine del capitolo saprai aggiungere un tema scuro e più marchi cambiando i valori dei ruoli semantici, senza toccare i componenti.

Il capitolo 2 ha separato i token primitivi dai semantici con una promessa: cambiare l'aspetto senza toccare i componenti. Fino a qui la promessa non è stata messa alla prova. Tutti i componenti leggevano un solo insieme di valori, quello chiaro. Questo capitolo la mette alla prova in due modi: lo stesso design system mostra un tema scuro, e veste più marchi della stessa azienda.

Se la promessa regge, il lavoro si vede in pochi punti. I componenti dei capitoli 8 e 12 non cambiano una riga. Cambiano i valori dei ruoli semantici, e il resto segue. Se qualcosa invece si rompe, il problema è quasi sempre un componente che conteneva un colore fisso: la sezione "Errori comuni" dice come riconoscerlo.

Versione del design system: `design-system/capitolo-14/`.

## Che cos'è un tema

Un tema è un insieme di valori diversi per gli stessi token semantici. Il tema chiaro assegna a `semantic.color.surface.default` il bianco; il tema scuro gli assegna un blu quasi nero. Il nome del ruolo non cambia, e nemmeno il componente che lo usa: il pulsante secondario continua a dire `background-color: var(--color-surface-default)`, e il browser sceglie il valore in base al tema attivo.

Tre assi indipendenti decidono l'aspetto di una schermata:

- il **tema**, chiaro o scuro, che cambia colori e superfici;
- il **marchio**, che cambia il colore dell'azione principale e del focus e, se il marchio lo chiede, anche font e raggi;
- la **densità**, comoda o compatta, che cambia le spaziature.

Ognuno si può combinare con gli altri: un marchio nel tema scuro e in densità compatta è una combinazione valida. Il componente non deve sapere quale combinazione sta usando.

![Tre riquadri, uno per asse (tema, marchio, densità), con frecce che scendono verso un solo componente: il pulsante, la casella di testo e la tabella restano gli stessi](images/14-01-tre-assi-tema-marchio-densita.svg)

*Figura 14.1: tre assi indipendenti, tema, marchio e densità. Il componente è lo stesso in ogni combinazione: cambiano i token che legge.*

La densità è il terzo asse solo a parole in questo capitolo. Il repository non la implementa: la sezione dedicata spiega perché servirebbe un token nuovo, e perché non lo abbiamo aggiunto senza chiederlo.

## Il tema scuro

Non basta invertire i colori. Un tema invertito a macchina, con il bianco diventato nero e il nero diventato bianco, di solito sembra sbagliato: le ombre, dove ci sono, scompaiono, i bordi diventano troppo forti o troppo deboli, lo stato di errore perde contrasto e il colore di marca cambia tono senza motivo. Il tema scuro va disegnato, valore per valore.

Il metodo è lo stesso del capitolo 2: ogni valore nasce da un ruolo. Per il tema scuro conta la lista dei ruoli che cambiano, non dei colori che cambiano.

### Quali ruoli cambiano

Nel repository il tema scuro cambia otto dei quindici ruoli di `semantic`. Gli altri restano uguali. Due ruoli di bordo (`border.input` e `border.danger`) hanno lo stesso valore nei due temi, ma sono dichiarati anche nel tema scuro: così il loro contrasto sul fondo scuro è scritto e controllato, e non dato per scontato.

| Ruolo | Tema chiaro | Tema scuro |
| --- | --- | --- |
| `surface.default` | bianco | neutral 900 |
| `surface.subtle` | neutral 100 | neutral 800 |
| `text.default` | neutral 900 | neutral 50 |
| `text.secondary` | neutral 700 | neutral 100 |
| `text.muted` | neutral 500 | neutral 300 |
| `text.danger` | danger 700 | danger 400 |
| `border.default` | neutral 300 | neutral 700 |
| `border.input` | neutral 500 | neutral 500 |
| `border.danger` | danger 600 | danger 600 |
| `focus` | brand 700 | neutral 50 |

*Tabella 14.1: i ruoli semantici che cambiano nel tema scuro.*

Restano uguali l'azione principale (`action.primary`, `action.danger` e i loro passaggi del mouse), `text.onAction` e le spaziature, i raggi e i font. Il pulsante primario sul tema scuro è lo stesso verde petrolio, con lo stesso testo bianco, che sul verde dà 5,8 a 1.

C'è un limite, e va detto. La forma del pulsante primario sul fondo scuro dà 3,06 a 1, appena sopra la soglia dei 3 a 1; al passaggio del mouse scende a 2,3 a 1. Il pulsante resta riconoscibile perché ha un testo leggibile, e il controllo automatico non lo segnala. Un tema scuro più curato avrebbe un verde più chiaro per `action.primary`: sarebbe un primitivo nuovo, da proporre.

Un secondo limite è stato invece corretto, e vale la pena raccontare come. La prima versione del tema scuro assegnava a `surface.subtle` il neutral 700, lo stesso valore di `border.default`. Il pannello Accessibility non segnalava niente, ma un calcolo coppia per coppia mostrava due difetti:

- dove un bordo stava sopra una superficie attenuata, il bordo spariva: nei chip della combo box, nel campo disabilitato, nel pulsante secondario al passaggio del mouse;
- il campo in sola lettura, che ha il fondo `surface.subtle` e il bordo `border.input`, dava 2,2 a 1, sotto i 3 a 1 chiesti al bordo di un campo. È un campo attivo, che riceve il focus; nel tema chiaro la stessa coppia dà 4,3 a 1.

La causa era una sola: tra neutral 700 e neutral 900 mancava un gradino. Con i primitivi esistenti si poteva solo schiarire tutti i bordi, anche dove andavano già bene, quindi la correzione è stata un primitivo nuovo, `color.neutral.800`, proposto e approvato come chiede `CLAUDE.md`, e assegnato a `surface.subtle` nel tema scuro. Ora il bordo del campo in sola lettura dà 3,07 a 1 e `border.default` si distingue dal fondo attenuato. Il componente `Input` non è cambiato: è la regola del capitolo applicata a noi stessi, un ruolo che non passa si corregge nel tema.

La correzione ha un prezzo. Il neutral 800 è più vicino al fondo del 700: la superficie attenuata si stacca meno dalla pagina, 1,2 a 1 contro 1,7. Il passaggio del mouse sul pulsante secondario e l'opzione attiva della combo box sono quindi meno evidenti; l'opzione attiva resta riconoscibile per la barra laterale nel colore del focus. E 3,07 è un margine stretto, come quello del pulsante primario.

Resta infine il pulsante di pericolo al passaggio del mouse: 2,8 a 1 contro il fondo scuro. Come il primario, si regge sul testo.

Anche la gerarchia dei testi si appiattisce. Nel tema chiaro i tre testi danno 18, 10 e 4,8 a 1 sul fondo; nel tema scuro 17, 16 e 12. Passano tutti, ma il testo secondario e quello principale quasi non si distinguono più: un altro segno che la scala dei neutri è stata pensata per il chiaro.

Nessun ruolo nuovo è servito. I quindici ruoli già esistenti bastano anche per il tema scuro: sono serviti due primitivi in più, `color.danger.400` e `color.neutral.800`.

Il componente `Input` mostra la differenza in modo chiaro: il codice è lo stesso, cambiano i valori che legge.

![Due pannelli affiancati con lo stesso pulsante primario e lo stesso campo di testo: a sinistra il tema chiaro, a destra il tema scuro. Sotto, tre ruoli con i loro valori nei due temi: superficie, testo principale e focus](images/14-02-stesso-componente-due-temi.svg)

*Figura 14.2: lo stesso pulsante e lo stesso campo nei due temi. Il codice non cambia; cambiano i valori di superficie, testo e focus.*

### Il contrasto si controlla per tema

Il contrasto del capitolo 2 è una proprietà di una coppia di colori, non di un colore. Lo stesso rosso che passa su un fondo bianco può non passare su un fondo scuro. Per questo il controllo si ripete per ogni tema, e per ogni coppia che il componente usa.

Il caso più istruttivo è il testo di errore. Il rosso `danger 600`, usato per il bordo, sul fondo scuro dà 3,7 a 1: sufficiente per un bordo, che deve raggiungere 3 a 1, ma non per un testo, che deve arrivare a 4,5 a 1. Il rosso `danger 400`, più chiaro, dà 6,5 a 1. Per questo testo e bordo dell'errore sono due ruoli distinti, `text.danger` e `border.danger`: nel tema scuro il primo prende `danger 400`, il secondo resta `danger 600`.

![Tabella di sette coppie nel tema scuro, ciascuna con il rapporto di contrasto e la soglia WCAG: il testo principale passa a 17,1 a 1, il rosso del bordo non passa come testo a 3,7 a 1, il rosso più chiaro passa a 6,5 a 1](images/14-03-contrasto-tema-scuro.svg)

*Figura 14.3: sette coppie del tema scuro con il loro contrasto. Il rosso del bordo non basta per il testo: per questo testo e bordo dell'errore sono due ruoli.*

La regola pratica è una frase: un ruolo che non passa si corregge nel tema, non nel componente. Se `text.danger` non passa sul fondo scuro, si cambia il valore di `text.danger` nel tema scuro, e il componente `Input` resta com'è.

### Immagini, figure e icone

Un'icona cambia con il tema solo se è disegnata con `currentColor` o con un ruolo: con il colore fisso `#0f172a` diventa invisibile sul fondo scuro. Il repository non ha icone; la regola vale per quando ne aggiungerai.

Per fotografie e illustrazioni non c'è una regola automatica. Una figura con il fondo trasparente e il testo scuro si legge solo sul chiaro: o ha un fondo proprio, o esiste in due versioni. Le figure di questo libro hanno un fondo bianco disegnato dentro il file, quindi restano leggibili anche se la pagina che le mostra è scura.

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

I gruppi `themes` e `brands` sono una convenzione di questo progetto, non dello standard DTCG. Uno strumento generico li leggerebbe come token normali, con il percorso `themes.dark.semantic.color.surface.default`; solo la build del repository sa che sono sostituzioni. La strada dello standard è il modulo Resolver, anticipato nell'Appendice A: primitivi comuni in un file, un file di ruoli per tema, e un documento che dice come combinarli. Conviene quando i temi e i marchi sono molti e i file si moltiplicano. Qui ci sono un tema e un marchio, e un solo file si legge meglio. Il prezzo è dichiarato: chi porta questi token in un altro strumento deve tradurre i due gruppi.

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

Il selettore è un attributo, non `:root`. Un tema si applica quindi a tutta la pagina, ma anche a un singolo contenitore:

```html
<html data-theme="dark">
  <body class="bg-surface-default text-text-default">...</body>
</html>
```

Le storie usano la seconda possibilità: ognuna sta in un contenitore con il suo tema.

L'attributo ha due limiti. Il primo: cambia le variabili, non dipinge niente. Il contenitore che lo riceve deve usare `surface.default` come sfondo e `text.default` come colore del testo, come il `<body>` dell'esempio; senza, i componenti diventano scuri su una pagina rimasta bianca. Il secondo: il tema chiaro è il valore di partenza, e non ha un blocco che rimetta i suoi valori; `:root` dichiara soltanto `color-scheme: light`, come si vede più avanti. Dentro un contenitore scuro non si può tornare al chiaro. Non è una dimenticanza. Un'isola chiara dentro un contenitore scuro romperebbe il blocco di combinazione tra tema e marchio descritto più avanti, `[data-theme="dark"] [data-brand]`: quel blocco vale per ogni marchio dentro il contenitore scuro, anche dentro l'isola, e lì metterebbe il focus quasi bianco su un fondo bianco. Se un prodotto chiede un'isola chiara, la strada è un blocco chiaro esplicito e una regola per cui vince il tema dell'elemento più vicino, con `@scope`: una modifica alla build, da proporre.

Il terzo limite riguarda i contenuti che si mostrano sopra la pagina. Un portale di React (`createPortal`) monta il contenuto in fondo a `<body>`, fuori dal contenitore che porta `data-theme`: una finestra aperta da una sezione scura comparirebbe chiara. Per questo l'applicazione mette il tema su `<html>`, che contiene tutto. Un `<dialog>` aperto con `showModal()`, o un elemento con l'attributo `popover`, si mostra sopra la pagina senza spostarsi nel DOM: il browser lo disegna nel *top layer* come se fosse fratello della radice del documento, ma l'elemento resta dov'è, e le variabili del tema le eredita ancora dal suo contenitore (verificato a dicembre 2026 sulla specifica CSS Positioned Layout 4 e su Chromium). Se un portale serve davvero, va montato dentro il contenitore del tema, o deve copiarne gli attributi.

La build scrive gli stessi blocchi anche in `tokens/theme.css`, con i valori finali al posto dei riferimenti. Una pagina che carica solo il CSS di Tailwind, senza `tokens.css`, ha così il tema scuro per le utility come `bg-surface-default`.

La build controlla i temi come controlla i token di base. `tokens/validate.mjs` verifica che ogni sostituzione:

- riguardi un ruolo che esiste in `semantic`;
- abbia lo stesso tipo del ruolo;
- punti a un primitivo esistente, e non a un valore fisso né a un altro ruolo;
- se è un tema, dichiari se è chiaro o scuro (lo spiega la sezione su `color-scheme`).

Un tema che scrive `#0f172a` al posto di `{color.neutral.900}` non passa la validazione: il valore fisso sfuggirebbe alla regola dei primitivi, e nessun controllo di contrasto lo vedrebbe.

Nemmeno un tema che punta a un altro ruolo passa, per esempio `surface.default` con il valore `{semantic.color.text.default}`. Il riferimento esiste e ha il tipo giusto, ma il ruolo a cui punta può cambiare a sua volta con il tema o con il marchio, e il valore finale dipenderebbe dall'ordine dei blocchi. Un tema sceglie primitivi, che non cambiano mai.

![Quattro passi da sinistra a destra: i primitivi con i valori fissi, i ruoli semantici, il blocco del tema che sostituisce solo i ruoli che cambiano, e il componente che legge il ruolo senza conoscere il tema attivo](images/14-04-cascata-primitivi-ruoli-tema.svg)

*Figura 14.4: dal primitivo al componente. Il blocco del tema sostituisce solo i ruoli che cambiano; il componente legge il ruolo e non sa quale tema è attivo.*

## I temi nel CSS

Un tema deve essere scelto in qualche modo. Le strade sono tre, e il repository ne usa una sola.

**`prefers-color-scheme`** segue la preferenza del sistema operativo. È il punto di partenza giusto, ma da sola non lascia scegliere: chi usa il sistema chiaro e vuole l'applicazione scura non ha modo di dirlo.

**`light-dark()`** è una funzione CSS che sceglie tra due valori in base alla proprietà `color-scheme` dell'elemento. La build potrebbe scrivere ogni ruolo come `light-dark(chiaro, scuro)`, in un solo blocco. Funziona per due temi e solo per i colori: un terzo tema, come l'alto contrasto, o un marchio non ci stanno.

**L'attributo `data-theme`** è la strada del repository. Il tema è un valore che l'applicazione imposta, e il CSS lo legge con un selettore. Questo permette la scelta dell'utente, e permette alle storie di fissare un tema per ciascuna.

### `color-scheme` e i controlli nativi

La proprietà `color-scheme: dark` nel blocco del tema non cambia i colori del design system: dice al browser che i controlli nativi, come le barre di scorrimento e i campi che il sistema non disegna, devono usare la versione scura. Senza questa riga, una barra di scorrimento bianca compare su una pagina nera.

Il valore non è il nome del tema. `color-scheme` accetta solo `light` e `dark`, e un tema può chiamarsi `alto-contrasto` o `notte`. Per questo ogni tema lo dichiara nel file dei token, con la proprietà `$extensions`, che lo standard DTCG riserva ai dati propri di uno strumento:

```json
"dark": {
  "$extensions": { "design-system-ai.color-scheme": "dark" },
  "semantic": { "...": "..." }
}
```

La build copia quel valore nel blocco CSS, e la validazione rifiuta un tema che non lo dichiara. Senza questa regola un tema `alto-contrasto` produrrebbe `color-scheme: alto-contrasto`, una riga che il browser ignora senza dire niente.

Anche il tema di partenza dichiara il suo: la build scrive `color-scheme: light` in `:root`, prima dei blocchi dei temi, che lo sostituiscono perché vengono dopo nel file. La riga serve quando la pagina dice al browser di supportare due temi, come nello script della sezione seguente. Senza, con il sistema operativo scuro e la scelta "chiaro" salvata, la pagina avrebbe i colori chiari del design system e le barre di scorrimento e i controlli nativi scuri.

Il nome della chiave segue una raccomandazione dello standard DTCG: le chiavi di `$extensions` dovrebbero usare la notazione a dominio rovesciato, come i nomi dei pacchetti Java, per non scontrarsi con quelle di altri strumenti. Un sistema aziendale userebbe il suo dominio, per esempio `com.azienda.color-scheme`; questo progetto, che non ne ha uno, usa il suo nome come prefisso.

### La scelta dell'utente

Il design system non salva la scelta, e l'applicazione di esempio non ha un selettore di tema: il tema si prova nel catalogo. Un'applicazione reale parte dalla preferenza del sistema, salva la scelta dell'utente, per esempio in `localStorage`, e la rimette come attributo al caricamento. Serve JavaScript: il CSS non può scrivere un attributo.

Il rischio è un lampo: la pagina appare chiara per una frazione di secondo e poi diventa scura. Si evita mettendo l'attributo prima che il corpo della pagina venga disegnato, con un piccolo script nell'`<head>`:

```html
<meta name="color-scheme" content="light dark">
<script>
  (function () {
    var ammessi = ['light', 'dark'];
    var tema = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try {
      var salvato = localStorage.getItem('tema');
      if (ammessi.indexOf(salvato) !== -1) tema = salvato;
    } catch (e) {
      // Memoria bloccata (modalità privata, criteri aziendali): resta il sistema.
    }
    document.documentElement.setAttribute('data-theme', tema);
  })();
</script>
```

Ogni riga ha un motivo. Il `meta` dice al browser, prima ancora del CSS, che la pagina ha due temi: lo sfondo iniziale segue il sistema invece di restare bianco. Appena l'attributo e il CSS ci sono, decide la riga `color-scheme` del tema scelto, compresa quella del tema chiaro in `:root`: così barre di scorrimento e controlli nativi seguono la scelta dell'utente, non quella del sistema. La funzione che si esegue subito non lascia nomi globali. `localStorage` può lanciare un errore, e senza `try` lo script si fermerebbe lasciando la pagina chiara. L'elenco dei valori ammessi scarta un valore vecchio o scritto a mano. E la preferenza del sistema è il ripiego quando non c'è una scelta salvata. L'applicazione dell'Appendice C usa questo schema, con la chiave e il JSON delle sue preferenze (passo C12).

Tre casi restano fuori da questo schema. Con più schede aperte, una scelta fatta in una non arriva alle altre finché non si ricaricano: le raggiunge l'evento `storage`. Con il rendering sul server il tema si legge da un cookie, e il server scrive l'attributo direttamente nell'HTML. Con una Content Security Policy rigida, uno script in linea non parte senza un `nonce` o il suo hash nella politica.

### Le preferenze del sistema

Il tema scuro non è l'unica preferenza che il sistema operativo comunica alla pagina. Tre media query contano per un design system:

- **`forced-colors: active`**: il contrasto elevato di Windows sostituisce i colori della pagina con quelli dell'utente. Non è un tema da disegnare: è un controllo da superare, con i segnali fatti di bordi e non di sfondi (capitolo 3, riquadro "Limiti noti").
- **`prefers-contrast: more`**: l'utente chiede più contrasto. È la porta naturale verso un tema ad alto contrasto, che il sistema non ha (ne parlano le domande frequenti): il tema si attiverebbe con questa preferenza come il tema scuro con `prefers-color-scheme`.
- **`prefers-reduced-motion: reduce`**: l'utente chiede meno movimento. Oggi nessun componente si anima: nel CSS dei componenti non ci sono `transition`, `animation` né `@keyframes`. Per questo `CLAUDE.md` ha una regola per il futuro: un'animazione o una transizione nuova rispetta `prefers-reduced-motion`.

### Tailwind e la variante `dark:`

Se i token cambiano da soli, serve ancora `dark:`? No, ed è il motivo per cui il tema è scritto nei token e non nelle classi. Una utility come `bg-surface-default` legge `--color-surface-default` al momento del disegno, quindi cambia con il tema senza una seconda classe.

La variante `dark:` riporterebbe la scelta del tema dentro ogni pagina, classe per classe: ogni elemento dovrebbe ripetere due valori, e un terzo tema chiederebbe una terza variante. C'è anche un rischio tecnico. Per impostazione predefinita, in Tailwind `dark:` segue la preferenza del sistema operativo, non l'attributo `data-theme`: una pagina potrebbe avere metà dei colori scelti dall'utente e metà dal sistema. Si può collegare `dark:` all'attributo, con `@custom-variant`, ma il primo problema resta. Il controllo `npm run lint:css` ha quindi una regola in più: una classe con la variante `dark:` è un errore, anche se la utility esiste.

## Più marchi

Un marchio è un'identità diversa per un prodotto della stessa azienda, o per un cliente che usa il design system in white label. Cosa cambia tra due marchi dipende dal contratto che l'azienda ha con i prodotti. Di solito cambiano:

- i colori di marca, in particolare l'azione principale;
- il font, se il marchio ha un carattere suo;
- i raggi, se il marchio è più morbido o più squadrato.

Cosa non cambia:

- le spaziature, che sono una questione di leggibilità e di controlli toccabili (capitolo 5);
- il comportamento dei componenti: la tastiera, il focus, i messaggi d'errore;
- i controlli di contrasto, che restano quelli del tema.

Il repository mostra la forma più semplice: un marchio, `marchio-2`, che sostituisce tre ruoli: l'azione principale, il suo passaggio del mouse e il contorno del focus. I colori di marca stanno in due nuovi primitivi, `color.brand2.600` e `color.brand2.700`, e il gruppo `brands` li collega ai ruoli. In un progetto vero il gruppo ha il nome del marchio, non un numero.

```json
"brands": {
  "marchio-2": {
    "semantic": {
      "color": {
        "action": {
          "primary": { "$type": "color", "$value": "{color.brand2.600}" },
          "primaryHover": { "$type": "color", "$value": "{color.brand2.700}" }
        },
        "focus": { "$type": "color", "$value": "{color.brand2.700}" }
      }
    }
  }
}
```

La build scrive il marchio come blocco `[data-brand="marchio-2"]`. Il selettore è un attributo, come per il tema: un contenitore può avere un marchio diverso dal resto della pagina.

![Due file di pulsanti: nel marchio predefinito il pulsante principale è verde petrolio, nel marchio 2 è viola; il secondario e il pericolo restano uguali. A destra, i tre ruoli sostituiti dal marchio e l'elenco di ciò che non cambia](images/14-05-marchio-due-azione-e-focus.svg)

*Figura 14.5: il marchio 2 sostituisce tre ruoli, azione principale, il suo passaggio del mouse e focus. Spaziature, font, raggi e le altre varianti restano quelli del sistema.*

Il focus fa parte del marchio perché nel tema chiaro è un colore di marca: senza la sostituzione, il prodotto viola avrebbe il contorno verde del primo marchio.

Anche il marchio passa dal controllo di contrasto. Il bianco sul viola `color.brand2.600` dà 7,4 a 1, quindi `text.onAction` non cambia. Il viola `color.brand2.700` sul bianco dà 9,6 a 1, più dei 3 a 1 chiesti al focus.

### Marchio e tema insieme

Marchio e tema sostituiscono entrambi `focus`. Sullo stesso elemento i due selettori hanno la stessa forza, e vince il blocco scritto dopo nel file. La build scrive prima i marchi e poi i temi: vince il tema. Nel tema scuro il focus del marchio 2 resta quindi quasi bianco, perché il viola scuro sul fondo scuro non si vedrebbe. La regola generale: un marchio propone, il tema ha l'ultima parola sui ruoli di cui ha controllato il contrasto.

L'ordine nel file però non basta. In un'applicazione il caso più comune è un altro: il tema su `<html>`, il marchio su una sezione della pagina. Una variabile CSS vale dal punto in cui è definita in giù, e l'elemento più vicino vince: dentro quella sezione il focus tornerebbe viola, a 1,9 a 1 sul fondo scuro, cioè invisibile. Per questo la build scrive un terzo blocco, con i soli ruoli che tema e marchio sostituiscono entrambi:

```css
[data-theme="dark"] [data-brand] {
  --color-focus: var(--color-neutral-50);
}
```

Il selettore dice "un elemento con un marchio, dentro un tema scuro": ridefinisce `focus` proprio sull'elemento del marchio, e ha due attributi contro uno, quindi vince. Così "vince il tema" è vero nei tre casi: stesso elemento, marchio dentro il tema, tema dentro il marchio. Il blocco è generato: se domani un marchio sostituisce un altro ruolo che anche il tema tocca, compare da solo.

Il limite del meccanismo è che un marchio non può avere valori diversi per tema. Il viola è lo stesso nel chiaro e nello scuro, e sul fondo scuro la forma del pulsante dà 2,4 a 1, e 1,85 a 1 al passaggio del mouse: si regge sul testo, come il verde. Queste coppie sotto la soglia non sono nascoste: sono l'elenco dei limiti noti di `tokens/contrast.mjs` (capitolo 17), ognuna con il suo minimo, e un debito dichiarato del sistema (capitolo 18). Un marchio con colori scuri suoi chiede una voce per ogni coppia marchio e tema. Con molti marchi è il punto in cui conviene il Resolver.

### Quando un marchio chiede un'eccezione

Prima o poi un marchio chiederà un componente che nel design system non esiste, o un colore che non è un ruolo. La risposta non è aggiungere un'eccezione per quel marchio. Le domande da fare sono tre:

1. Il bisogno esiste anche per gli altri marchi? Se sì, è un nuovo ruolo, e va aggiunto a tutti.
2. Il bisogno cambia il comportamento, o solo l'aspetto? Se cambia il comportamento, è un nuovo componente o una nuova variante, da discutere con chi mantiene il design system, non un'eccezione.
3. Il valore è un primitivo nuovo? Allora va proposto come token, come dice `CLAUDE.md`, prima di entrare nel file.

Un no motivato è una risposta valida. Un sì si dà quando il bisogno è dello stesso tipo degli altri, e l'eccezione diventa un ruolo.

> **Quando serve un terzo livello.** Il sistema ha due livelli di token, primitivi e semantici (capitolo 2). Molti sistemi grandi ne hanno un terzo, i token di componente, come `button.primary.background`. Serve quando compaiono questi segnali:
>
> - un marchio vuole cambiare un componente senza cambiare il ruolo condiviso: il pulsante viola, ma i link del colore di prima;
> - due squadre sovrascrivono lo stesso componente in modi diversi;
> - un ruolo è usato da un solo componente, e quindi è già un token di componente con un altro nome.
>
> La decisione la prende chi possiede il sistema, come nel capitolo 18, non chi ha il problema. E la regola resta quella dei temi: un token di componente punta sempre a un semantico, mai a un primitivo né a un valore fisso, così il tema e il contrasto continuano a valere.

## La densità

La densità è il terzo asse, e in questo capitolo resta una proposta. Un'applicazione enterprise mostra molti dati, e una tabella comoda mostra troppo poche righe per chi deve leggerne centinaia. Una modalità compatta riduce le spaziature, e con esse l'altezza di righe e campi.

Il vincolo è l'altezza minima dei controlli toccabili, fissata nel capitolo 5. Il token `target.min` (2,75 rem, cioè 44 px) non si riduce in modalità compatta: un pulsante più piccolo non sarebbe più toccabile su uno schermo tattile. Quindi la densità cambia le spaziature, ma non l'altezza minima dei controlli.

Per aggiungerla servirebbe lo stesso meccanismo del tema, applicato alle spaziature: un gruppo `densities` nel file dei token e un blocco `[data-density="compact"]` che assegna valori più piccoli alle variabili che i componenti leggono già, come `--space-md`. Il componente continua a scrivere `var(--space-md)` e non sa in quale densità si trova. I valori compatti sarebbero primitivi nuovi, per esempio `space.compact.sm` e `space.compact.md`, che solo il blocco della densità usa, come `color.brand2.600` è usato solo dal marchio. Un componente che leggesse `--space-compact-md` direttamente dovrebbe sapere la densità: è l'errore da evitare.

Non li abbiamo aggiunti: sono nuovi token, e `CLAUDE.md` chiede di proporli prima. Servirebbe anche estendere la validazione, che oggi accetta sostituzioni solo dentro `semantic`, mentre le spaziature sono primitivi. La proposta è il risultato della sezione; l'esercizio chiede di scriverla.

## I temi nel catalogo

Il tema si controlla su due livelli: la build dei token, che valida le sostituzioni, e il catalogo Storybook, che le mostra.

Accanto ai selettori Lingua, Formato e Fuso dei capitoli 10, 11 e 13, Storybook ha due selettori nuovi nella barra degli strumenti: **Tema** (Chiaro o Scuro) e **Marchio** (Predefinito o Marchio 2). Sono due `globalTypes` in `.storybook/preview.tsx`, e un decoratore li trasforma in attributi sul contenitore di ogni storia:

```tsx
const decoratoreTema: Decorator = (Story, context) => {
  const tema = context.parameters.tema ?? context.globals.tema;
  const marchio = context.parameters.marchio ?? context.globals.marchio;
  return (
    <div
      data-theme={tema === 'scuro' ? 'dark' : undefined}
      data-brand={marchio === 'marchio-2' ? 'marchio-2' : undefined}
      className="bg-surface-default text-text-default p-md"
    >
      <Story />
    </div>
  );
};
```

Il contenitore fa le due cose dette sopra: porta gli attributi e dipinge lo sfondo con `surface.default`. Non c'è un `if` che sceglie un colore: il decoratore scrive un attributo, e il CSS fa il resto.

Il selettore della barra vale per tutte le storie. Una storia può fissare il proprio tema con `parameters`, che vince sulla barra:

```tsx
export const TemaScuro: Story = { parameters: { tema: 'scuro' } };
```

Così una storia scura resta scura anche quando la barra è su Chiaro, e il controllo di accessibilità la verifica sempre nel suo tema.

Il decoratore del tema lavora insieme a quello della lingua: uno avvolge l'altro, e nessuno dei due sa dell'altro. Le storie di tema di `Button` e `Input` prendono i testi dalle chiavi, come chiede la regola 12, quindi ogni tema si vede in ogni lingua. Le storie di `Card`, `Grid`, `Table` e `ComboBox` hanno ancora i testi in italiano, come le loro storie del capitolo 10.

Ogni componente ha almeno una storia nel tema scuro:

- `Button/VariantiTemaChiaro` e `Button/VariantiTemaScuro`: le tre varianti e lo stato disabilitato;
- `Button/PrimarioMarchioDue` e `Button/VariantiMarchioDueTemaScuro`: il secondo marchio, da solo e insieme al tema scuro;
- `Input/StatiTemaChiaro` e `Input/StatiTemaScuro`: predefinito, con suggerimento, in errore, disabilitato e sola lettura;
- `Card/TemaScuro`, `Grid/TemaScuro` e `Table/TemaScuro`;
- `ComboBox/ListaApertaTemaScuro`, `ComboBox/SingoloErroreTemaScuro` e `ComboBox/MultiploTemaScuro`: la lista aperta è lo stato più a rischio, perché l'elenco sta sopra il fondo e ha un'opzione attiva;
- `Data/IstanteTemaScuro`: `Data` non ha colori propri ed eredita il testo del contenitore. La storia verifica proprio questo: la data e il nome del fuso sono chiari sul fondo scuro senza una riga di CSS.

Nessuno dei sette componenti è stato modificato per queste storie. Tutte le storie del catalogo, vecchie e nuove, passano il controllo di accessibilità senza violazioni.

Il controllo automatico ha dei limiti, e nel tema scuro pesano di più. Non misura il contrasto degli stati che la storia non mostra, come il passaggio del mouse e il focus, e non giudica la forma di un pulsante contro il fondo. I numeri di questo capitolo su quei casi vengono da un calcolo a parte, non dal pannello.

### Quante combinazioni

Due temi, due marchi e due densità danno otto combinazioni per ogni storia. Con le tre lingue del capitolo 10 diventano ventiquattro, e con le quattro regioni di formato del capitolo 11 novantasei, senza contare i fusi. Le storie del catalogo sono una cinquantina: quasi cinquemila schermate, e ogni asse nuovo moltiplica il conto. Non serve provarle tutte. Il criterio: si verifica una combinazione quando cambia un ruolo che il componente usa.

- Il tema scuro cambia superfici, testi e bordi, che tutti i componenti usano: una storia scura per componente, sugli stati più a rischio.
- Il marchio 2 cambia `action.primary` e `focus`: basta il pulsante primario, più una storia con marchio e tema insieme per controllare chi vince.

Il test visivo, che confronta l'aspetto nel tempo, resta al capitolo 17.

## Regole per l'AI

`CLAUDE.md` ha tre regole nuove:

- **Regola 13, temi e marchi nei componenti.** Nei componenti non compare un colore legato a un tema o a un marchio, e nel codice non ci sono condizioni come `if (tema === 'scuro')`: il tema è un attributo che il CSS legge. Con Tailwind non si usa la variante `dark:`.
- **Regola 14, temi e marchi nei token.** Un tema o un marchio sostituisce solo ruoli già presenti in `semantic`, con riferimenti a primitivi, e un tema dichiara se è chiaro o scuro. Un marchio nuovo è una voce in `brands`, non una copia dei componenti. Se tema e marchio sostituiscono lo stesso ruolo, vince il tema, anche quando sono su elementi diversi.
- **Regola 15, contrasto per tema.** Un colore cambiato nel tema scuro si verifica sul fondo scuro: 4,5 a 1 per il testo, 3 a 1 per bordi dei campi e focus. Un ruolo che non passa si corregge nel tema. La regola chiede anche di calcolare le coppie che il pannello non vede, come un bordo sopra `surface.subtle`.

Le prime due hanno un controllo automatico: `lint:css` rifiuta `dark:`, e `validate.mjs` rifiuta un tema con un valore fisso, con un riferimento a un altro ruolo, con un ruolo che non esiste o senza `color-scheme` dichiarato. La terza, in questo capitolo, no: il contrasto dei temi si calcola a mano. Il capitolo 17 lo automatizza con `tokens/contrast.mjs`, e la regola 15 del `CLAUDE.md` di fine libro nomina quel controllo.

Un prompt di esempio per aggiungere un marchio è in `ai/prompt-di-esempio.md`. Chiede all'assistente di aggiungere i primitivi, la voce in `brands`, e di non toccare un componente. Chiede anche tre contrasti: il bianco sul colore del pulsante, il focus sul bianco, e il colore del pulsante sul fondo scuro, che per il marchio 2 è il punto debole. La regola di non inventare token resta quella di sempre: il prompt chiede di proporre i primitivi prima di scriverli.

## Il repository dopo questo capitolo

La versione attiva del design system è `design-system/capitolo-14/`. Parte dalla versione del capitolo 13: ha già i testi per chiave del capitolo 10, i formati dell'utente del capitolo 11, le date del capitolo 12 e i fusi orari del capitolo 13, con i loro controlli.

Rispetto al capitolo 13 cambiano:

- `tokens/tokens.json`: quattro primitivi nuovi (`color.danger.400`, `color.neutral.800`, `color.brand2.600` e `color.brand2.700`), i gruppi `themes` e `brands`, la `$description` che li spiega e il `color-scheme` dichiarato dal tema;
- `tokens/lib.mjs`, `tokens/build.mjs`, `tokens/validate.mjs`: la lettura, la generazione e la validazione dei temi e dei marchi;
- `tokens/tokens.css` e `tokens/theme.css`: `color-scheme: light` in `:root` per il tema di partenza, poi i blocchi `[data-brand="marchio-2"]`, `[data-theme="dark"]` e `[data-theme="dark"] [data-brand]`, in quest'ordine, generati e non modificati a mano; anche `tokens/tokens.ts` è rigenerato, con i primitivi nuovi;
- `.storybook/preview.tsx`: i selettori Tema e Marchio nella barra, accanto a Lingua, Formato e Fuso, e il decoratore che applica gli attributi;
- `styles/app.css`: legge anche `.storybook/`, perché le classi del contenitore siano generate;
- `styles/lint.mjs`: la regola che rifiuta la variante `dark:`;
- `src/ui/*.stories.tsx`: le storie nel tema scuro per tutti e sette i componenti, `Data` compreso, e quelle del marchio 2 per `Button`;
- `docs/regole-d-uso.md` e i `README.md` di `button` e `input`: la sezione su temi e marchi;
- `package.json`: il nome e la versione del capitolo.

Fuori dalla cartella cambiano `CLAUDE.md` (versione attiva e regole 13, 14 e 15), `ai/prompt-di-esempio.md` (il prompt per un marchio nuovo, e quello di traduzione che ora indica il glossario) e gli indici dei due `README.md`.

Il CSS in `components/` e i componenti React in `src/ui/` non cambiano. Questo è il controllo più importante del capitolo: se un componente deve cambiare per il tema, il problema è nel componente, non nel tema.

La cartella `design-system/capitolo-13/` non cambia: resta la versione storica.

## Prova

1. Entra nella cartella del design system e installa le dipendenze, se non l'hai già fatto:

   ```bash
   cd design-system/capitolo-14
   npm ci
   ```

2. Controlla i token e i file generati:

   ```bash
   npm run check:tokens
   ```

   Il comando deve dire che i token sono validi e che i file generati sono aggiornati. Se modifichi `tokens.json` senza rigenerare, `check:tokens` lo segnala.

3. Avvia il catalogo:

   ```bash
   npm run storybook
   ```

4. Apri `Componenti/Input` e scegli la storia **Stati Tema Scuro**. Il campo in errore mostra il messaggio in rosso chiaro. Nel pannello Accessibility, la scheda Violations deve riportare zero violazioni.

5. Nella barra degli strumenti, scegli **Tema: Scuro** e apri una storia che non fissa il tema, per esempio `Componenti/Button` > **Primario**. Il pulsante resta verde petrolio e il fondo diventa scuro. Poi scegli **Marchio: Marchio 2**: il pulsante diventa viola.

6. Apri `Componenti/ComboBox` > **Lista Aperta Tema Scuro**: l'elenco si apre da solo, e l'opzione attiva si distingue dalle altre.

7. Esegui il controllo completo:

   ```bash
   npm run check
   ```

   Il controllo deve terminare senza errori, compresa la build di Storybook.

## Domande frequenti

**Devo fare un tema scuro per ogni marchio?**
No, finché il marchio accetta gli stessi colori nei due temi: il marchio 2 usa il tema scuro del design system così com'è. Se un marchio chiede colori diversi nel tema scuro, il meccanismo di questo capitolo non basta, perché una voce di `brands` vale per tutti i temi. Serve una voce per ogni coppia marchio e tema, o il Resolver.

**Il tema scuro va scritto a mano, o lo genera il design system?**
Va scritto a mano: un tema decide quali ruoli cambiano e con quali primitivi, e la scelta è di chi disegna. La build genera il CSS a partire da quella scelta, e il controllo di contrasto dice se è buona.

**Perché il tema è un attributo e non una classe `.tema-scuro`?**
Per la stessa ragione per cui il componente non conosce il tema: un attributo su un contenitore vale per tutto ciò che c'è dentro, e lo stesso selettore funziona per la pagina intera e per una storia.

**Posso usare `prefers-color-scheme` insieme ai temi?**
Sì, ed è il comportamento consigliato: la preferenza del sistema è il valore di partenza, e la scelta dell'utente la sovrascrive. Serve uno script che legga l'una e l'altra e scriva `data-theme`, come quello della sezione "La scelta dell'utente". Il design system non lo include; l'applicazione dell'Appendice C sì.

**Serve un tema ad alto contrasto?**
È un tema come gli altri: un insieme di sostituzioni dei ruoli. Dichiara in `$extensions` se parte dal chiaro o dallo scuro, e va verificato come il tema scuro, con il contrasto più alto richiesto dal caso d'uso. Non è incluso in questo capitolo.

## Riepilogo

Un tema è un insieme di valori per gli stessi ruoli semantici. Il tema scuro cambia otto ruoli, e ognuno si sceglie per uno scopo, non per inversione. Il contrasto si controlla per tema e per coppia, e un ruolo che non passa si corregge nel tema. I temi e i marchi sono sostituzioni dei ruoli scritte nel file dei token, con riferimenti ai primitivi, e la build li trasforma in blocchi CSS con un selettore di attributo. È una convenzione del progetto, non dello standard. Quando tema e marchio toccano lo stesso ruolo, vince il tema, sullo stesso elemento o annidati. Il componente non sa quale tema o marchio è attivo: legge un ruolo, come nei capitoli precedenti, e nessuno dei sette componenti è stato modificato. Le storie scure e i selettori nella barra di Storybook rendono visibile il risultato, e il controllo di accessibilità lo verifica, entro i suoi limiti. La densità resta una proposta, perché introduce nuovi token, e per questo si propone prima.

## Errori comuni

- **Nel tema scuro un pezzo di un componente resta chiaro, o sparisce.** Quel pezzo ha un colore fisso, come `#0f172a`, o usa un primitivo come `--color-neutral-900`: non passa da un ruolo, quindi il tema non lo raggiunge. Cerca nel CSS del componente i valori che iniziano con `#` e le variabili che non sono ruoli, e sostituiscili con il ruolo semantico.
- **I componenti diventano scuri, ma la pagina resta bianca.** L'attributo cambia le variabili, non dipinge lo sfondo. Il contenitore con `data-theme` deve avere `surface.default` come sfondo e `text.default` come colore del testo.
- **Una finestra o un menu compaiono chiari in una pagina scura.** Il contenuto è montato con un portale in fondo a `<body>`, fuori dal contenitore con `data-theme`. Usa `<dialog>` o `popover`, che restano al loro posto nel DOM, o metti il tema su `<html>`.
- **Il tema scuro non si applica a un contenitore.** Il selettore è `[data-theme="dark"]`, non `:root`: l'attributo va messo sul contenitore o su un suo antenato, e vale per tutto ciò che sta dentro.
- **Nel tema scuro il focus del marchio 2 non è viola.** È voluto: tema e marchio sostituiscono entrambi `focus`, e vince il tema, anche se il marchio sta su un elemento dentro quello del tema.
- **`lint:css` rifiuta una classe che inizia con `dark:`.** La variante non si usa: scrivi la utility del ruolo, come `bg-surface-subtle`, che cambia già con il tema.
- **Il testo di errore è illeggibile nel tema scuro.** Il ruolo `text.danger` sta usando un rosso troppo scuro. Il valore giusto è `danger.400`; il controllo di contrasto della tabella spiega perché.
- **`check:tokens` segnala un ruolo che non esiste.** Una voce di `themes` o `brands` sostituisce un ruolo che non è in `semantic`, per esempio `surface.defualt`. Il messaggio dice il percorso esatto.
- **La barra mostra Scuro ma la storia resta chiara.** La storia fissa il tema con `parameters.tema`, e il parametro vince sulla barra. È voluto: quella storia documenta un tema preciso. Per provare il selettore, apri una storia senza il parametro.
- **La build dice "il valore deve essere un riferimento".** Un tema ha scritto un colore fisso al posto di un primitivo. Scrivi `{color.neutral.900}`, non `#0f172a`.
- **La validazione dice "riferimento a un altro ruolo".** Un tema ha puntato a un ruolo di `semantic` invece che a un primitivo. Scegli il primitivo che quel ruolo usa nel tema che stai scrivendo.
- **La validazione dice che manca `$extensions`.** Un tema nuovo non ha dichiarato se è chiaro o scuro. Aggiungi `"$extensions": { "design-system-ai.color-scheme": "dark" }`, o `"light"`.
- **Nel tema scuro un bordo sparisce sopra una superficie attenuata.** Due ruoli hanno preso lo stesso primitivo, come succederebbe a `border.default` e `surface.subtle` se tutti e due usassero `neutral.700`. Non correggerlo nel componente: cambia il valore di uno dei due ruoli nel tema, e se nessun primitivo va bene proponine uno nuovo.

## Verifica

Il capitolo è completo quando:

- `npm run check:tokens` termina senza errori, con i file generati aggiornati;
- `tokens/tokens.json` contiene `themes.dark` e `brands.marchio-2`, e ogni sostituzione punta a un primitivo;
- `tokens/tokens.css` dichiara `color-scheme: light` in `:root`, e contiene il blocco `[data-brand="marchio-2"]` e, dopo, i blocchi `[data-theme="dark"]` e `[data-theme="dark"] [data-brand]`;
- il selettore Tema e il selettore Marchio compaiono nella barra di Storybook;
- ognuno dei sette componenti ha almeno una storia nel tema scuro, e nessun file CSS in `components/` e nessun componente in `src/ui/*.tsx` (storie escluse) è cambiato rispetto al capitolo 13;
- tutte le storie mostrano zero violazioni nel pannello Accessibility;
- una classe con `dark:` fa fallire `npm run lint:css`;
- `npm run check` termina senza errori, compresa la build di Storybook.

## Esercizio

Scrivi la proposta di densità compatta come se la presentassi a chi mantiene il design system, senza aggiungere token. Elenca i primitivi nuovi che servirebbero (per esempio `space.compact.sm` e `space.compact.md`), quali variabili sostituirebbero nel blocco `[data-density="compact"]`, e perché `target.min` non cambia. Spiega anche perché nessun componente deve leggere quei primitivi direttamente. Poi chiedi l'approvazione, come dice la regola sui token di `CLAUDE.md`.

Come esercizio di codice, aggiungi la storia `Table/MolteRigheTemaScuro` seguendo il modello di `Table/TemaScuro`: fissa il tema con `parameters.tema`, usa le quaranta righe di `MolteRighe` e verifica che il pannello Accessibility non segnali violazioni. Poi prova a rompere il tema: in `components/table/table.css` sostituisci un ruolo con un colore fisso, guarda la storia scura, e rimetti il ruolo. Infine scrivi una seconda proposta, sul modello del neutral 800: un verde più chiaro per `action.primary` nel tema scuro, con i contrasti che cambierebbero per la forma del pulsante e per il testo bianco.

## Fonti del capitolo

Indirizzi controllati a dicembre 2026. L'elenco completo, con i capitoli che usano ogni fonte, è nell'Appendice D.

- *Design Tokens Community Group, specifica 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
