# Regole di scrittura delle traduzioni (voce 1.2 di `traduzioni.md`)

Proposta C del 31/12/2026, approvata da F lo stesso giorno. Le regole comuni valgono per tutte le lingue; ogni lingua aggiunge le sue.

## Regole comuni

- **Stile della serie.** Frasi corte, un'idea per frase, paragrafi di 2-5 frasi, nessun tono da marketing. Niente trattino lungo come inciso: virgole, due punti o parentesi. Si traduce il senso, non la sintassi italiana: una frase italiana lunga si può dividere, ma non si aggiunge né si toglie contenuto.
- **Persona.** Seconda persona singolare come nell'originale (decisione 0.3: "you", "du", "tú", "vous"). La prima persona plurale solo dove l'originale racconta ciò che è stato eseguito davvero.
- **Struttura identica.** Stessi titoli, sezioni, tabelle, figure, didascalie e numerazioni dell'originale. I nomi delle sezioni fisse vengono dal glossario (tabella 1).
- **Codice.** Il codice non si traduce a mano: blocchi e nomi tra apici inversi vengono dalla base inglese (`translations/code/`) e dalla mappa dei nomi. Un nome italiano in un blocco o tra apici inversi è un errore.
- **Testi dell'interfaccia citati nella prosa** ("Salva", "Elimina"): si usano quelli dei dizionari nella lingua dell'edizione. Gli esempi della regola 6 ("OK", "Clicca qui", "Invia") si rendono con gli equivalenti idiomatici ("OK", "Click here", "Submit").
- **Termini.** Solo le forme del glossario. Nelle edizioni DE, ES e FR vale la regola della serie: il termine inglese tra parentesi alla prima comparsa, se è quello che il lettore trova negli strumenti.
- **Fatti.** Numeri, versioni, comandi, URL, date delle verifiche ("verificato a dicembre 2026") e rimandi a capitoli e regole non cambiano. Nessuna aggiunta di fatti, nemmeno per spiegare meglio.
- **Fonti.** Titoli delle fonti nella lingua originale della fonte, non tradotti. Le fonti italiane restano; si valuta caso per caso se esiste una versione nella lingua dell'edizione (voce 1.3).
- **Riga BOZZA e scheda HTML.** La riga BOZZA non c'è (l'edizione è pubblicata). La scheda in commento HTML in testa al capitolo si traduce e si mantiene: serve a chi lavora sul testo, e gli script di stampa la saltano (decisione F del 31/12/2026, voce 0.5).
- **Privacy.** Come nell'originale: nessun nome, email o percorso locale; unico nome ammesso l'account GitHub `federicovecce`.
- **Numeri nella prosa** secondo la lingua (sotto); i numeri dentro il codice e negli output restano come li produce il codice.

## Inglese

- **Varietà: inglese americano** ("color", "behavior", "catalog"), coerente con CSS, React e la documentazione degli strumenti. Confermato da F il 31/12/2026: il mercato principale è amazon.com.
- Titoli dei capitoli in minuscolo dopo i due punti, come in italiano: `# Chapter 5: Responsive design system`. Nessun Title Case.
- Nel Markdown si scrivono virgolette dritte "…": le converte la stampa (`virgolette` in `stampa/lingue.mjs`), come per l'italiano.
- Virgolette doppie curve “ ”, interne ‘ ’. Punteggiatura dentro le virgolette solo se fa parte della citazione (scelta della serie, più vicina all'uso tecnico).
- Serial comma ("tokens, components, and rules").
- Numeri: `1,200.5`; rapporti di contrasto `4.5:1`; date nel testo "December 31, 2026".
- Rimandi: "(chapter 5)", "(chapters 3 and 5)", "(Appendix A)". Mai "ch.", "above", "below".
- Didascalie: `*Figure 3.1: ...*`, `*Table 3.1: ...*`, `*Table A.1: ...*`.

## Tedesco

- **"du"**, minuscolo (regola Duden attuale), con verbi e possessivi coerenti ("dein Repository").
- Il prodotto resta alla forma che il glossario dell'interfaccia stabilisce ("Sie" nei testi dei dizionari): il libro dà del "du" al lettore, l'interfaccia di esempio dà del "Sie" all'utente. Non è un'incoerenza: il tono per lingua è una scelta del glossario del prodotto, e i capitoli 10 (riga 517) e 12 (riga 273) e l'Appendice B (riga 432) la spiegano proprio così. Per spagnolo e francese, che i dizionari ricevono con la decisione 0.4, il glossario del prodotto va completato: proposta C "tú" per lo spagnolo e "vous" per il francese.
- Sostantivi composti con il trattino quando contengono un nome di codice o un anglicismo lungo: `Token-Datei`, `CLAUDE.md-Datei`, `Storybook-Katalog`.
- Virgolette „ “, interne ‚ ‘.
- Numeri: `1.200,5`; contrasto `4,5:1`; date "31. Dezember 2026".
- Rimandi: "(Kapitel 5)", "(Kapitel 3 und 5)", "(Anhang A)".
- Didascalie: `*Abbildung 3.1: ...*`, `*Tabelle 3.1: ...*`.
- Attenzione alle figure: il tedesco è il più lungo, controllare l'ingombro (4.2, 5.2).

## Spagnolo

- **"tú"**, spagnolo neutro di Spagna (mercato amazon.es), senza voseo e senza forme esclusivamente regionali; "vosotros" mai, come "voi" in italiano.
- "Ordenador" o "computadora" si evitano dove si può ("equipo", "máquina").
- Virgolette « », interne “ ”, poi ‘ ’ (RAE).
- Numeri: `1200,5` (nessun separatore fino a quattro cifre), `12 000,5` con spazio fisso dalle cinque cifre (RAE); contrasto `4,5:1`; date "31 de diciembre de 2026".
- Rimandi: "(capítulo 5)", "(capítulos 3 y 5)", "(apéndice A)".
- Didascalie: `*Figura 3.1: ...*`, `*Tabla 3.1: ...*`.
- Punti interrogativi ed esclamativi di apertura (¿ ¡) sempre, anche nelle domande della "Verifica".

## Francese

- **"vous"**.
- Spazi tipografici: spazio fine non separabile (U+202F) prima di `;`, `!`, `?` e dentro le virgolette « »; spazio non separabile (U+00A0) prima di `:`. Mai dentro il codice. Lo script dei controlli verifica gli spazi (4.3) e lo script di stampa non deve spezzarli.
- Virgolette « », interne “ ”.
- Maiuscole accentate (É, À) come vuole l'Imprimerie nationale.
- Numeri: `1 200,5` con spazio fine; contrasto `4,5:1`; date "31 décembre 2026".
- Rimandi: "(chapitre 5)", "(chapitres 3 et 5)", "(annexe A)".
- Didascalie: `*Figure 3.1 : ...*`, `*Tableau 3.1 : ...*`, con lo spazio prima dei due punti.
- Titoli: `# Chapitre 5 : ...`, con lo spazio prima dei due punti (lo script di stampa deve riconoscerlo, voce 3.2).
- Anglicismi accettati nel francese tecnico corrente (design system, token, build, story, lint); si evitano le forme ufficiali poco usate ("jeton" per token, "mot-dièse" e simili).
