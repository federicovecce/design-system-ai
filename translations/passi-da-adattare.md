# Passi da adattare nelle traduzioni (voce 1.3 di traduzioni.md)

Ricognizione in sola lettura di `repo/book/` (capitoli 01-18, appendici A-F), fatta il 31/12/2026. Ogni voce ha file e riga verificati sul testo di oggi: se il testo cambia, i numeri di riga vanno ricontrollati. I nomi di codice (`leggiData`, `formati.ts`, `azione.salva`...) non sono oggetto di questo lavoro: diventano inglesi con la base del codice. Qui c'è solo ciò che va **adattato**, non solo tradotto.

Le righe raggruppate in una sola voce (per esempio `12:34, 67, 84`) hanno lo stesso problema e la stessa soluzione.

## Riepilogo

| Categoria | Voci | Dove si concentrano |
|---|---|---|
| 1. Esempi di locale e formato centrati sull'italiano | 33 | capitoli 10, 11, 12, 13; tracce in 4, 8, 15 |
| 2. Testi d'interfaccia citati in italiano e giochi di parole | 24 | capitoli 10, 11, 13; la regola "Salva/Elimina" in 1, 3, 5, 7, 9, 16 |
| 3. Riferimenti culturali e normativi italiani o europei | 16 | capitoli 12 e 13; capitolo 1 e Appendice D per le norme |
| 4. Fonti in lingua italiana | 8 | nessuna fonte in italiano; 8 titoli di fonti resi in italiano da riportare all'originale |
| 5. Rimandi ad altri libri della serie | 0 | nessun rimando nei capitoli e nelle appendici (solo le regole in `book/CLAUDE.md`) |
| 6. Passi sulla lingua del libro e del codice | 31 | capitolo 10 soprattutto; poi 11-17 e Appendici B, C, E |
| 7. Output di comandi e script con testo italiano | 13 | capitoli 6, 7, 10, 17; dati di prova in 4, 8, 9, 15 |

Il punto che decide quasi tutte le altre voci è la scelta della **lingua di partenza** del repository tradotto (categoria 6, prima voce): finché non è presa, le categorie 6 e 7 non si possono scrivere.

## 1. Esempi di locale e formato centrati sull'italiano

| File:riga | Passo (estratto breve) | Proposta di adattamento |
|---|---|---|
| 10:32 | "`13/12/2026` in Italia è `12/13/2026` negli Stati Uniti" | Resta: è il contrasto fra due regioni nominate, non "il nostro formato". Uguale in tutte le edizioni. |
| 10:323 | "in italiano 0 è `other` ('0 ordini')" | Resta come esempio italiano. Nell'edizione francese aggiungere che in francese 0 è `one` ("0 commande"): proprio la lingua del lettore smentisce la regola, va detto (verificare con `Intl.PluralRules('fr').select(0)`). |
| 10:342 | `{genere, select, femminile {Benvenuta} maschile {Benvenuto} ...}` | L'inglese e il tedesco ("Willkommen") non hanno il genere in questa parola. EN e DE: tenere l'esempio italiano con la glossa. ES e FR: esempio nella lingua del lettore (*Bienvenida/Bienvenido*, *Bienvenue/Bienvenu*). |
| 10:356 | "l'italiano curato scrive '1.000.000 di ordini aperti'" (categoria `many`) | Resta come regola dell'italiano, con la glossa. In ES e FR anche la lingua del lettore ha `many` per i milioni: citarla accanto. |
| 10:386-397 | Tabella 10.3 "Esempio in italiano": `13 dicembre 2026`, `12,5 km`, `ieri`, `Italia, Francia e Germania`, `tedesco` | Colonna e didascalia nella lingua dell'edizione, con i valori rigenerati da `Intl` per quella lingua (non tradotti a mano). |
| 10:405 | "chi scrive 'citta' si aspetta di trovare 'città'" | Coppia con l'accento nella lingua dell'edizione: EN *cafe/café*, DE *Muller/Müller*, ES *cancion/canción*, FR *ete/été*. |
| 10:442-443 | Pseudo-localizzazione di `Salva` e `3 ordini aperti` | Rigenerare dai testi della lingua di partenza del repository tradotto (per esempio `Save`, `3 open orders`), stessa trasformazione. |
| 10:680 | FAQ "`it` e `it-IT`... `it-CH`" | Esempio nella lingua dell'edizione: `en` / `en-US` / `en-GB`, `de` / `de-DE` / `de-CH`, `es` / `es-ES` / `es-MX`, `fr` / `fr-FR` / `fr-CA`. |
| 11:120 | "In italiano si scrive `1.234,56`, in inglese `1,234.56`, ... in francese `1 234,56`" | Valori invariati; mettere per prima la lingua dell'edizione. |
| 11:124, 126, 128 | "`numero(2.345, 2)` dà `2,35` in italiano", "`1,2 Mln` in italiano", "`12,5%`... cioè 12,5" | Gli output dichiarano `it-IT` e restano (sono di `Intl`). Il numero in prosa ("cioè 12,5") segue la tipografia dell'edizione (EN "12.5"). |
| 11:140, 146 | `importo(1500, 'KWD')` scrive `1500,000 KWD`; `0,30 €` | Output in `it-IT` senza che la regione sia detta: aggiungere "(con la regione `it-IT`)" o rigenerare nella regione dell'edizione. |
| 11:164-168 | Stili `13/12/26`, `13 dic 2026`, `13 dicembre 2026`; "`13 dic` contro `13/12`" | Rigenerare nella regione dell'edizione supportata dal repository (`en-GB`, `en-US`, `de-DE`); per ES e FR, regione non supportata: restare su `it-IT` dicendolo. |
| 11:174-176 | "'Ieri', 'domani', 'tra 3 giorni'... anche due giorni hanno un nome: 'dopodomani' e 'l'altro ieri'" | Nella lingua dell'edizione. Attenzione: in inglese `numeric: 'auto'` non ha un nome per +2 e -2 giorni ("in 2 days"); l'edizione inglese deve correggere l'affermazione, non tradurla. DE, ES, FR hanno il nome (verificare con `Intl.RelativeTimeFormat`). |
| 11:182 | "03–05 dic 2026", "28 dic 2026 – 03 gen 2027" | Output `it-IT`: dichiarare la regione, oppure rigenerare come in 11:164. La frase sull'inglese britannico e il tedesco resta. |
| 11:196-213 | Tabella 11.3 di `leggiNumero` con `it-IT`; "pensando a milleduecentotrentaquattro dollari" | La tabella resta su `it-IT` (è la regione con la virgola decimale supportata; vale uguale per `de-DE`). Il numero in lettere va nella lingua dell'edizione. |
| 11:219 | "Non tutte le regioni scrivono le cifre come in italiano" | "come le cifre latine" (neutro per tutte le edizioni). |
| 11:225; 12:242 | "`gg/mm/aaaa`", "`mm/gg/aaaa`" | Notazione unica in tutte le edizioni: `dd/mm/yyyy`, `mm/dd/yyyy` (vedi le decisioni generali). |
| 11:227, 387 | "In Italia la mezzanotte del 13 dicembre è il 12 dicembre alle 23 in UTC" | Il caso resta, ma va detto che vale a est di Greenwich: un lettore americano non lo vede sul suo computer (lì sbaglia `new Date('AAAA-MM-GG')`, capitolo 12). Una frase in più, uguale per tutte le edizioni. |
| 11:253, 255 | Ordinamento `perche`, `Perche`, `perché`, `pèrche`; "'perche' trova 'perché'" | Le parole sono fissate da un test: seguire il test della base inglese. Se resta l'italiano, glossa; altrimenti la parola del test nuovo. |
| 11:265 | Anteprima "la data cambia da `13 dic 2026` a `Dec 13, 2026`" | Partire dalla regione predefinita del repository tradotto. |
| 11:269 | "l'elenco `regioni` li ha in italiano ('Germania (de-DE)')"; "`DE` è 'Germania' in italiano" | Dipende dalla base: con la base inglese i nomi sono inglesi ("Germany (de-DE)"); riscrivere l'esempio di `Intl.DisplayNames` con la lingua dell'edizione e un'altra. |
| 11:277-279 | "'Rosso, verde e blu' in italiano"; `12,5 kg`, `1 chilometro`; "dollari statunitensi" | Esempi nella lingua dell'edizione. EN: il contrasto diventa americano ("red, green, and blue") contro britannico ("red, green and blue"). |
| 11:295 | "'perché' diventa 'perchÃ©'" | Parola con un accento della lingua dell'edizione (EN *café* → *cafÃ©*). |
| 11:299 | "`1,2 Mln`... `13 dic`... `1,2 milioni`" | Nella lingua dell'edizione, con gli output di `Intl` rigenerati. |
| 12:12 | "'13 dicembre 2026', '13/12/26', 'domenica prossima'" | Nella lingua e nel formato dell'edizione. |
| 12:34, 67, 84, 279, 438; 15:85; 16:137; E:37; C:484 | `AAAA-MM-GG` | `YYYY-MM-DD` in tutte le edizioni. |
| 12:79 | "`13/12/2026`: è il formato italiano" | "un formato regionale (italiano, britannico, spagnolo...)": nell'edizione inglese "il formato italiano" suona come "il formato straniero", e non è il punto. |
| 12:172 | Stili `corto` (13/12/26), `medio` (13 dic 2026), `esteso` (13 dicembre 2026) | Come 11:164. |
| 12:195 | `<time datetime="2026-12-13">13 dicembre 2026</time>` | Testo visibile nella lingua dell'edizione; attributo invariato. |
| 13:190-199, 233 | Tabella 13.1, colonna `it-IT` ("Ora Chicago", "Ora standard centrale USA"); "in italiano per Roma `Intl` scrive 'CET'" | Resta su `it-IT`: è il contrasto con `en-US` e sono output di `Intl`, da non tradurre. Nota per i traduttori: "Ora Chicago" va lasciato in italiano. |
| 04:279, 312; 08:270, 350 | `249,00 €`; "numeri in formato italiano come '1.120,00 €'"; `Intl.NumberFormat('it-IT', ...)` | Prima del capitolo 11 il libro formatta in `it-IT`: seguire la base inglese (se la tabella d'esempio passa a `en-US`, valori nuovi); se resta `it-IT`, dirlo. |
| 08:158, 327 | "il testo in italiano con l'opzione `numeric: true`"; "in italiano per il testo" | Seguire la lingua fissa del componente nella base inglese (oggi `'it'`, capitolo 10, riga 405). |
| 15:274 | "date e importi restano nel formato italiano (`03/11/26`, `249,00 €`)" | Dipende dal formato predefinito della base inglese; rigenerare dalla prova. |

## 2. Testi d'interfaccia citati in italiano e giochi di parole

| File:riga | Passo (estratto breve) | Proposta di adattamento |
|---|---|---|
| 01:37, 105, 113; 03:316; 05:146; 07:505; 09:435 | "Salva", "Invia richiesta", "Salva le modifiche al profilo", "Annulla", "Salvataggio in corso…" | Nella lingua dell'edizione; nel codice, la stringa del repository tradotto. |
| 16:38, 113 | "'Salva', 'Elimina'... non 'OK' o 'Clicca qui'" | Citano la regola 6 del `CLAUDE.md` della radice: usare il testo della regola nel `CLAUDE.md` tradotto, parola per parola. |
| 10:63 | "Ordine spedito", "Il pagamento è stato rifiutato" | Nella lingua dell'edizione. |
| 10:99 | "`azione.salva` resta valido anche se domani il pulsante dice 'Conferma'" | Parola d'esempio nella lingua dell'edizione; la chiave segue la base. |
| 10:289; 08:413-415 | "Manca la @ nell'indirizzo.", "Scegli un paese dall'elenco." | Il testo che il dizionario della base mostra nella lingua di partenza. |
| 10:295-305 | `'Hai ' + n + ' ordini aperti'`; "Funziona in italiano... in polacco... più complicato dell'italiano" | Riscrivere con la lingua di partenza del repository ("works in English..."); i confronti con tedesco, giapponese e polacco restano. Nell'edizione tedesca l'esempio del verbo in fondo è la lingua del lettore: va bene così. |
| 10:521-526 | "`Chiudi` può essere 'chiudi una finestra' (*Schließen*) o 'chiudi un ordine' (*abschließen*)" | Gioco di parole: funziona anche con l'inglese *Close* (finestra / ordine). Ricostruirlo sulla parola della lingua di partenza; il tedesco resta. |
| 10:531 | "'Hai {n} ordini' in tedesco può diventare..." | La frase di partenza nella lingua sorgente del repository. |
| 10:553-581 | `'Esporta in {formato}'` tradotto male in `'Als {format} exportieren'` | Il gioco si rompe con la base inglese: la variabile sarebbe già `{format}`. Serve un esempio nuovo, eseguito sulla base (per esempio `{count}` che il traduttore rende `{anzahl}`), con il messaggio vero di `check:i18n`. |
| 11:229 | "Scrivi la data così: 13/12/2026." | Messaggio nella lingua dell'edizione, esempio nel formato della regione dell'edizione. |
| 11:235 | "(Importo in euro)", "Scrivi l'importo così: 1234,50" | Come 11:229; i valori di `it-IT` vanno dichiarati o rigenerati. |
| 12:275 | "('Per esempio 13/12/2026')" | Come 11:229. |
| 12:296; 17:223; 03:320, 328; 04:132, 248 (e le altre "Invio") | `PagSu`, `PagGiù`, `Invio`, `Spazio`, `Maiusc+Tab` | Nomi dei tasti come stampati sulle tastiere del paese dell'edizione (EN `Page Up`, `Enter`, `Shift+Tab`; DE `Bild↑`, `Eingabe`...). In alternativa, in tutte le edizioni i valori di `KeyboardEvent.key` (`PageUp`, `Enter`): da decidere una volta. |
| 13:170 | "'Il fuso del profilo è Roma; questo dispositivo è a New York'" | Nella lingua dell'edizione, con l'esonimo di Roma. |
| 13:186, 276 | "Creato (ora di Roma)" | Intestazione nella lingua dell'edizione. |
| 13:203, 205 | "09:00 Milano (03:00 New York)", "16:30 Milano (00:30 Tokyo)" | Esonimo della città nella lingua dell'edizione (Milan, Mailand, Milán, Milan). |
| 13:213 | "'GMT-5' diventa 'G M T meno cinque'", "Ora standard orientale USA" | Come lo legge un lettore di schermo nella lingua dell'edizione ("G M T minus five", "Eastern Standard Time"). |
| 13:219, 221-223 | "Ora di Milano", "Quest'ora non esiste il 29 marzo a Milano...", "prima o dopo il cambio d'ora?", "Per te: 03:00 a New York" | Nella lingua dell'edizione, con gli esonimi. |
| 13:250, 252 | "Ordini per giorno, ora di Roma", "Scade il 31 dicembre alle 24:00, ora di Roma (alle 18:00 per te)" | Nella lingua dell'edizione. EN: "midnight" o "11:59 PM" invece di "24:00", che in inglese americano non si usa. |
| 13:232 | "Un utente cerca 'Milano', e nell'archivio IANA Milano non c'è" | Esonimo dell'edizione ("Milan"); l'argomento regge in ogni lingua. |
| 15:146, 320 | "'1 ordine eliminato.' e '3 ordini eliminati.'"; "**'1 ordini eliminati.'**" | L'errore va mostrato nella lingua sorgente ("1 orders deleted."): il difetto del plurale si vede anche in inglese. |
| 15:272 | "Elimina i selezionati (8)", "Elimina 8 ordini", "Annulla" | Le etichette del dizionario della base. |
| 10:256, 263, 713, 736; B:605 | "Nessun risultato.", "Rimuovi Francia", "Rimuovi …", "… scelte" | Testi fissi del `ComboBox`: quelli della base inglese, citati esatti. |
| 13:205, 225 | "il testo dell'indicatore nelle tre lingue", "in italiano, inglese e tedesco" | Vedi categoria 6. |

## 3. Riferimenti culturali e normativi italiani o europei

| File:riga | Passo (estratto breve) | Proposta di adattamento |
|---|---|---|
| 13:12, 20, 117 (e tutto il capitolo) | Milano, Londra, New York; `Europe/Rome` come fuso degli esempi | Restano: le date e gli scostamenti sono verificati dai test su `Europe/Rome`. Dichiarare una volta, in apertura del capitolo 13, che l'azienda d'esempio ha sede a Milano; esonimi nella prosa, identificatori IANA invariati. |
| 13:101-103 | Titolo "Il mondo non è l'Italia"; "Chi scrive codice dall'Italia pensa all'ora legale come..." | Riscrivere dal punto di vista del lettore: "Il mondo non è il tuo fuso" / "Chi scrive codice pensando solo al proprio fuso...". Uguale in tutte le edizioni. |
| 12:114 | "In Italia il giorno sembra giusto, e il bug compare solo quando un utente in America apre la pagina" | Neutro rispetto al lettore: "a est di Greenwich (per esempio in Italia) il giorno sembra giusto; a ovest (nelle Americhe) è il giorno prima". |
| 12:428, 518 | "Molti errori sulle date non si vedono dall'Italia"; "**Provare le date solo dall'Italia.**" | "dal proprio fuso" / "solo nel proprio fuso". |
| 13:25, 81, 83-87; 12:214 | "A fine marzo l'Italia passa all'ora legale"; "In Italia l'ultima domenica di marzo..."; 29 marzo e 25 ottobre 2026 | Restano (sono le date dei test). Dire "nell'Unione europea, Italia compresa"; nell'edizione inglese una frase sulle date americane (l'8 marzo 2026 è già citato in 13:444; la data di novembre va verificata prima di scriverla). |
| 13:267 | Cambio d'ora europeo alle 01:00 UTC | Resta: è una regola europea dichiarata come tale. Nessun adattamento oltre alla traduzione. |
| 13:404 | "Che cosa succede se l'Unione europea abolisce l'ora legale?" | Resta come esempio. Nell'edizione inglese, eventuale nota sul dibattito americano solo con una fonte verificata. |
| 12:372, 537 | "dal 23 dicembre... il 25 come festività"; "con Natale e Santo Stefano tra le festività" | Il 26 dicembre è festivo in Italia, Germania e Regno Unito, non negli Stati Uniti né in quasi tutta la Spagna e la Francia. Scrivere le date ("il 25 e il 26 dicembre") con il nome locale (EN *Christmas Day and Boxing Day*), e dire che la lista dipende dal paese, che è il punto del capitolo. |
| 12:422 | "San Silvestro (il 31 dicembre...)" | Nome della ricorrenza nella lingua dell'edizione (*New Year's Eve*, *Silvester*, *Nochevieja*, *la Saint-Sylvestre*). |
| 12:378, 380; 11:186 | "in Italia è il lunedì"; "In Italia e in gran parte d'Europa si usa la settimana ISO" | "in gran parte d'Europa (per esempio Italia e Germania)"; il contrasto con gli Stati Uniti resta. |
| 11:293 | "Excel... in Italia si aspetta il punto e virgola... e la virgola come decimale" | "in Italia e in molti paesi europei"; nell'edizione inglese aggiungere che con impostazioni americane o britanniche il CSV con la virgola si apre bene, ed è proprio per questo che il difetto arriva dai colleghi europei. |
| 15:148, 342; 04:278 | "Rossi Srl" | Dato d'esempio del repository: seguire la base. Se resta, è un cliente italiano fittizio e va bene; non tradurre la forma societaria. |
| 11:148 | "Totali, sconti e IVA" | Termine fiscale: *VAT* (EN), *MwSt.* (DE), *IVA* (ES), *TVA* (FR); per gli Stati Uniti *sales tax* non è la stessa cosa, ma l'esempio regge con "le imposte". |
| 01:116; D:7, D:10 | European Accessibility Act, EN 301 549, "Gazzetta ufficiale dell'UE" | Resta: il libro dichiara "In Europa". Nell'edizione inglese una frase che dice che altre giurisdizioni hanno norme proprie, senza citarle se non verificate. |
| 13:400 | CGPM e secondi intercalari | Internazionale: solo traduzione. |
| 12:391 | "Alcuni ordinamenti usano il 28 febbraio" | Già neutro: solo traduzione. |

## 4. Fonti in lingua italiana

Nessuna fonte del libro è in italiano: l'Appendice D e le "Fonti del capitolo" citano solo pagine in inglese o norme internazionali. Il lavoro è un altro: alcuni **titoli** sono stati resi in italiano, e nelle traduzioni vanno riportati al titolo originale della pagina, letto sulla pagina (qui non lo invento).

| File:riga | Passo (estratto breve) | Proposta di adattamento |
|---|---|---|
| 10:745; 11:410; 12:546; 13:457 | *ECMA-402, la specifica di `Intl`* | Titolo originale di ECMA-402 com'è sulla pagina di `tc39.es/ecma402`. |
| 13:455 | *Archivio dei fusi orari (tz database)* | Titolo originale della pagina IANA. |
| 02:307; 05:314; 06:332; 14:513; 18:429 | *Design Tokens Community Group, specifica 2025.10* | Titolo originale della specifica, dalla pagina. |
| 09:444 | *Storybook e TypeScript* | Titolo della pagina della documentazione Storybook. |
| 09:445; 17:507 | *Test di accessibilità in Storybook* | Come sopra. |
| 09:446; 17:508 | *Addon per Vitest* | Come sopra. |
| 16:481-482 | *Claude Code, gestione della memoria e di `CLAUDE.md`*, *Claude Code, hook* | Titoli delle pagine `code.claude.com/docs`. |
| 01:275 | *Direttiva (UE) 2019/882, European Accessibility Act* | EUR-Lex ha il titolo ufficiale in ogni lingua UE: per DE, ES, FR usare quello della lingua dell'edizione; per EN il titolo inglese. Stesso indirizzo. |

L'Appendice D (righe 5-58) ha solo descrizioni in italiano attorno ai titoli: si traducono, non si adattano.

## 5. Rimandi ad altri libri della serie

Nessuna voce. Le ricerche di "*Titolo*, capitolo N", "Percorso", "*Da 0 a Enterprise con l'AI*", "con l'AI*" e "libro *" non trovano rimandi ad altri libri nei capitoli e nelle appendici. Le regole sui rimandi stanno solo in `book/CLAUDE.md` (righe 13, 27-28), che non fa parte del libro. Se un rimando verrà aggiunto prima della traduzione, vale la decisione generale 6.

## 6. Passi sulla lingua del libro e del codice

| File:riga | Passo (estratto breve) | Proposta di adattamento |
|---|---|---|
| 10:77, 702; B:599 | "Il file con l'italiano è la lingua di partenza: è l'unico che una persona scrive a mano" | **Decisione da prendere prima di tutto.** Proposta: nel repository tradotto la lingua di partenza è l'inglese (`en`), e i dizionari restano tre: inglese, italiano, tedesco. Tutti i passi che seguono si riscrivono di conseguenza. |
| 10:44 | "Questo capitolo usa tre codici senza paese, `it`, `en` e `de`" | Ordine con la lingua di partenza prima: `en`, `it`, `de`. |
| 10:79-95, 100, 358-363, 710 | `export const it = {...}`; "`Testi` è il tipo del dizionario italiano"; "le chiavi le decide l'italiano" | Seguire il codice della base: "le chiavi le decide l'inglese". |
| 10:108 | `// "Salva" in italiano, "Save" in inglese` | Commento della base. |
| 10:139-145, 187-189, 202 | `lng: 'it'`, `fallbackLng: 'it'`, dizionario `it` negli esempi di i18next e FormatJS | Lingua di partenza della base. |
| 10:261, 263 | "il testo predefinito è scritto in italiano dentro il componente"; "un valore predefinito in italiano" | "nella lingua di partenza". |
| 10:287, 714; 14:358; 15:337 | "Le storie di `Card`... restano invece in italiano... Con il selettore su English mostrano ancora 'Ordini recenti'" | **Il ragionamento si capovolge**: con la base inglese le storie non convertite sono in inglese, e il difetto si vede solo scegliendo Italiano o Deutsch. Riscrivere la prova ("con il selettore su Deutsch mostrano ancora 'Recent orders'"). Vale anche per 10:706. |
| 10:706 | "**Il testo è in italiano anche con l'inglese selezionato.**" | "Il testo resta nella lingua di partenza con un'altra lingua selezionata." |
| 10:465-487, 617 | `initialGlobals: { lingua: 'it' }`; "vale l'italiano"; "`lingua:fr`... mostra la storia in italiano"; "ripiega sull'italiano" | La lingua di ripiego è quella di partenza della base. |
| 10:495-501 | Figura 10.5 "testo in italiano"; "Si scrive solo l'italiano"; "non c'è in inglese o in tedesco" | Testo e figura con la lingua di partenza; la figura va rifatta. |
| 10:507-517 | Glossario "`| Italiano | English | Deutsch |`"; "in italiano si dà del tu, in tedesco... 'Sie'" | Colonne con la lingua di partenza prima. Il tono resta descritto per italiano e tedesco; l'inglese non ha la distinzione, e va detto. |
| 10:538-546 | Prompt "Ho aggiunto in italiano la chiave..."; "Non cambiare il testo italiano" | Prompt riscritto sulla lingua di partenza, e nella lingua dell'edizione (il prompt è un testo che il lettore copia). |
| 10:601, 603 | "segnala anche le chiavi che l'italiano non ha"; "una regola di lint che cerca stringhe in italiano" | "che la lingua di partenza non ha"; "stringhe nella lingua di partenza". |
| 10:611, 622, 624 | "con l'italiano come lingua di partenza"; "il `ComboBox` ha ancora i suoi testi in italiano"; "`example-app/` resta in italiano" | Seguire la base. |
| 10:651-661 | Prova: "Italiano selezionato. Il pulsante dice 'Salva'... English... 'Save'... Deutsch"; `aria-label` "Close" in English | Partire dalla lingua predefinita della base; il controllo dell'`aria-label` va fatto in una lingua diversa da quella di partenza (per esempio Deutsch, "Schließen"), altrimenti non prova nulla. |
| 10:720; 15:212, 319; 16:157; C:267 | "in italiano, inglese e tedesco"; "prima in italiano e poi in inglese e tedesco" | "nella lingua di partenza, poi nelle altre due", con l'ordine della base. |
| 10:728-738 | Esercizio: "quarta lingua, il francese"; "trasforma il dizionario italiano" | Il francese resta la quarta lingua (anche nell'edizione francese: è un esercizio sul meccanismo). "Dizionario della lingua di partenza". |
| 11:12, 26 | "scelto l'italiano, anche date, numeri e valute escono in formato italiano" | "scelta una lingua, i formati seguono quella lingua". |
| 11:241; 10:405 | "la `Table` ordinava il testo con la lingua fissa `'it'`... come un italiano" | Dipende dalla lingua fissa della base: se diventa `'en'`, riscrivere "chi usa la tabella in tedesco ordina secondo le regole inglesi". |
| 12:264-266 | Blocco `it:` / `en:` / `de:` di `campo.dataErrore` | Riordinare con la lingua di partenza prima; testi della base. |
| 12:434 | "scrive il formato italiano nei dati perché è quello degli esempi" | "il formato locale degli esempi". |
| 13:205, 225, 232 | "nelle tre lingue in `messaggi.ts`"; "in italiano, inglese e tedesco" | Con l'ordine della base. |
| 15:142, 152, 231 | "chiavi... in italiano, inglese e tedesco"; "Un valore che non conosce vale il predefinito: l'italiano e il formato italiano"; "`main.tsx` resta in italiano" | Seguire i predefiniti della base. |
| 15:147 | "in italiano l'ordine coincide con quello dei testi solo per caso" | Verificare sulla base inglese (codici e testi inglesi possono coincidere sempre): l'argomento va riformulato sulla lingua in cui non coincide. |
| 16:431 | FAQ "**Si può scrivere la regola in inglese?** Il repository è in italiano, e il file di istruzioni deve restare nella lingua del team" | Capovolgere: "Si può scrivere la regola in un'altra lingua? Il file resta nella lingua del team (in questo repository l'inglese)". Il senso, una sola lingua del team, resta. |
| 17:52, 97 | "confronta i dizionari di italiano, inglese e tedesco. Ogni chiave italiana deve esistere"; "Un testo italiano scritto dentro un componente" | "della lingua di partenza". |
| 17:211; B:655 | "lingua italiana e tedesca per la lunghezza dei testi"; "nel riferimento è il tedesco" | Con la base inglese: "lingua di partenza e tedesco". |
| B:61, 605, 681 | "italiano, inglese e tedesco"; "Nel riferimento restano in italiano i testi interni di `ComboBox`"; "i file con i testi ancora in italiano" | Seguire la base. |
| B:657 | "togliendo il tedesco... `check:i18n` passano con due lingue" | Resta (il tedesco non è la lingua di partenza in nessuna ipotesi). |
| C:928, 932 | "Passando all'inglese, i testi cambiano lingua"; "l'attributo `lang` della pagina diventa `en`" | Se l'inglese è la lingua predefinita, la prova va fatta passando a un'altra lingua (per esempio `de`). |
| E:3 | "Dove è utile, tra parentesi c'è il termine inglese" | Nell'edizione inglese le parentesi spariscono e l'ordine alfabetico si rifà; nelle altre edizioni restano. |

## 7. Output di comandi e script con testo italiano

| File:riga | Passo (estratto breve) | Proposta di adattamento |
|---|---|---|
| 10:562-567, 577-579 | `de: manca la chiave "azione.esporta"`; `de: variabili diverse in ... (it: {formato}, de: {format})` | Output vero della base inglese, copiato com'è; l'esempio va rifatto (vedi categoria 2, 10:553-581). |
| 10:643; 10:734; B:649 | "una riga con il numero di chiavi e di lingue"; "con 4 lingue nel messaggio" | Descrizione allineata all'output della base. |
| 17:63-69, 436-437 | `52 token validi`; `Traduzioni: 60 chiavi, 3 lingue, nessun problema`; `Formati: nessun uso di Intl...` | Rieseguire `npm run check` sulla base e copiare le righe; il numero di chiavi può cambiare. |
| 17:115-125 | Tabella delle rotture: `riferimento {color.brand.650} che non esiste`, `en: manca la chiave "azione.salva"`, `Intl fuori dal modulo dei formati`... | Rieseguire ogni rottura sulla base e copiare il messaggio vero. Nella riga 121 la lingua mostrata (`it: {}`) diventa la lingua di partenza. |
| 17:141, 446; 07:378 | `"bg-blue-500" — classe che non esiste nel tema né nei componenti` | Output della base. |
| 06:181, 264 | `color.brand.600: hex #1f6f79 non corrisponde a components` | Output della base. |
| 13:380 | Storybook: "il fuso 'Milano'... Poi scegliere 'New York'" | Etichette del selettore Fuso della base. |
| 04:101, 116, 205, 213, 222, 229, 392-405 | Combo box d'esempio: "Italia", "Francia", "Italiano", "Inglese", `lingue=Italiano`, "Rimuovi Italiano" | Dati di prova del repository: seguire la base e riscrivere la prova passo per passo (la lettera "I" della figura 4.2 e le posizioni nell'elenco possono cambiare; la figura va rifatta). |
| 08:208, 211, 265, 344-347, 414-416; 09:366 | "mostra 'Italia' per `it`"; "Rimuovi Italiano"; "scrivere 'fr'... testo 'Francia'" | Come sopra. Il filtro `fr` funziona anche in inglese ("France") e in tedesco ("Frankreich"): verificarlo sulla base. |
| 08:350 | "ordinamento su Totale: 38,50 €, 249,00 €, 1120,00 €" | Output della pagina d'esempio della base. |
| 15:272; C:851 | "Elimina i selezionati (8)"; "Confermare mostra '2 ordini eliminati.'" | Testi del dizionario della base. |
| 12:470; 11:349 | Prove in Storybook con `it-IT` ("la data è `13 dic 2026`") | Restano se le regioni restano; sono output di `Intl`, da non tradurre. |
| 13:179 | `// mostra "13/12/26, 03:00 GMT-5" in it-IT` | Resta: output di `Intl` con la regione dichiarata. |

## Decisioni generali proposte

> **Correzione C del 31/12/2026, rispetto alla decisione 0.4.** La base inglese avrà **cinque** dizionari (inglese, italiano, tedesco, spagnolo, francese) e le regioni `es-ES` e `fr-FR`. Quindi, nelle regole qui sotto: dove si legge "tre dizionari" valgono cinque, con l'inglese come lingua di partenza; per spagnolo e francese gli esempi si rigenerano in `es-ES` e `fr-FR` come per le altre lingue, e `it-IT` resta solo dove mostra una regola propria dell'italiano.

1. **Una sola base inglese per tutte le edizioni, con l'inglese come lingua di partenza.** Il repository tradotto ha i dizionari `en` (partenza), `it`, `de`. Ogni passo che dice "l'italiano è la lingua di partenza" diventa "l'inglese è la lingua di partenza"; l'italiano resta una delle tre lingue. Le prove che oggi passano "all'inglese" per vedere un cambiamento passano al tedesco o all'italiano. È la decisione che sblocca le categorie 6 e 7: va presa prima di tradurre il capitolo 10.
2. **Gli output non si traducono mai a mano.** Gli output di `Intl` restano quelli della regione dichiarata accanto (un "13 dic 2026" in `it-IT` resta tale in ogni edizione). Gli output degli script (`check:i18n`, `check:formati`, `validate.mjs`, `lint:css`) si rieseguono sulla base inglese e si copiano com'è, uguali in tutte le edizioni.
3. **`it-IT` come "una regione", non come "la nostra".** Dove l'esempio mostra una regola propria dell'italiano (migliaia da 10.000, `many` per i milioni, `1.5` rifiutato, mese in italiano dentro una pagina inglese), resta su `it-IT` e si nomina "formato italiano". Dove mostra "il formato predefinito" senza dire la regione (tabella 10.3, stili `corto`/`medio`/`esteso`, tempo relativo, elenchi), si rigenera nella regione dell'edizione supportata dal repository (`en-GB` o `en-US`, `de-DE`); per spagnolo e francese, regioni non supportate, resta `it-IT` dichiarato.
4. **Milano è la sede dell'azienda d'esempio, non la casa del lettore.** `Europe/Rome` e le date dell'ora legale europea 2026 restano (le verificano i test); il capitolo 13 lo dice una volta in apertura. Le frasi scritte dal punto di vista di chi sta in Italia ("dall'Italia", "Il mondo non è l'Italia") diventano neutre ("dal proprio fuso", "a est di Greenwich"). Le città nella prosa prendono l'esonimo dell'edizione; gli identificatori IANA e gli output di `Intl` no.
5. **Notazioni e testi d'interfaccia nella lingua del lettore, giochi di parole ricostruiti.** `AAAA-MM-GG` diventa `YYYY-MM-DD` e `gg/mm/aaaa` diventa `dd/mm/yyyy` in tutte le edizioni (sono le lettere dei pattern di ISO e di Unicode). I testi d'interfaccia citati nella prosa si scrivono nella lingua dell'edizione, e dove sono stringhe del repository si usa la stringa esatta del dizionario. I giochi che dipendono da una parola (`{formato}`/`{format}`, *Chiudi*, *Benvenuta*/*Benvenuto*, "dopodomani") si rifanno sulla lingua di partenza o dell'edizione, e si verificano eseguendo il codice: non si traducono.
6. **Fonti con il titolo originale, libri della serie con il titolo dell'edizione.** Nelle fonti si usa il titolo che la pagina ha davvero (in inglese, o nella lingua dell'edizione per i testi UE di EUR-Lex), non una descrizione tradotta. Oggi il libro non rimanda ad altri libri della serie; se un rimando sarà aggiunto, nelle edizioni straniere si usa il titolo pubblicato in quella lingua, e se il libro non esiste in quella lingua si toglie il rimando o lo si sostituisce con una frase autonoma.
