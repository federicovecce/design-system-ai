# Mappa dei nomi it > en per la base di codice inglese (voce 2.1 di `traduzioni.md`)

Proposta C del 31/12/2026, **approvata da F il 31/12/2026** con le scelte in fondo. Si applica a `translations/code/` (versioni 1-15, `package/`, `app/`, `ai/`).

Come si legge: la tabella copre la **superficie pubblica**, cioè ciò che il libro cita e il lettore usa (esportazioni, tipi, proprietà, valori, file, script, classi CSS, chiavi dei testi). Le variabili locali e i nomi che esistono solo nelle versioni storiche si traducono durante l'applicazione con gli stessi criteri. Finito il lavoro, C elenca quei nomi in un'appendice di questo file, per una rilettura veloce.

Criteri:
- inglese idiomatico di React e TypeScript, non calco: `leggiData` > `parseDate`, non `readDate`;
- l'ordine delle parole segue l'inglese: `DataIso` > `IsoDate`;
- i nomi già inglesi non cambiano (`Button`, `Table`, `tokens.json`, i token CSS);
- i numeri delle regole del `CLAUDE.md` non cambiano: il libro li cita.

## 1. Cartelle e file

| Italiano | Inglese |
|---|---|
| `design-system/capitolo-NN/` | `design-system/chapter-NN/` |
| `pacchetto/` | `package/` |
| `applicazione/` | `app/` |
| `ai/controlla-regole.mjs` | `ai/check-rules.mjs` |
| `ai/controlla-controlli.mjs` | `ai/check-guards.mjs` |
| `ai/prompt-di-esempio.md` | `ai/example-prompts.md` |
| `ai/richieste-di-prova.md` | `ai/test-requests.md` |
| `docs/regole-d-uso.md` | `docs/usage-rules.md` |
| `docs/schermate-enterprise.md` | `docs/enterprise-screens.md` |
| `docs/debiti.md` | `docs/debts.md` |
| `docs/controlla-debiti.mjs` | `docs/check-debts.mjs` |
| `docs/breakpoint.md` | invariato |
| `src/i18n/messaggi.ts` | `src/i18n/messages.ts` |
| `src/i18n/traduttore.ts` | `src/i18n/translator.ts` |
| `src/i18n/formati.ts` (e `.test.mjs`) | `src/i18n/formats.ts` |
| `src/i18n/Formati.stories.tsx` | `src/i18n/Formats.stories.tsx` |
| `src/i18n/glossario.md` | `src/i18n/glossary.md` |
| `src/i18n/controlla.mjs` | `src/i18n/check.mjs` |
| `src/i18n/controlla-formati.mjs` | `src/i18n/check-formats.mjs` |
| `src/date/fusi.ts` (e `.test.mjs`) | `src/date/timezones.ts` |
| `src/date/controlla-date.mjs` | `src/date/check-dates.mjs` |
| `src/date/iso.ts` | invariato |
| `tokens/esempio.ts` | `tokens/example.ts` |
| `example-app/esempi-errori.tsx` | `example-app/error-examples.tsx` |
| `examples/bottone-tailwind.html` | `examples/button-tailwind.html` |
| `examples/pagina-login.html` | `examples/login-page.html` |
| `scripts/controlla-pacchetto.mjs` | `scripts/check-package.mjs` |
| `components/barra-laterale/` | `components/sidebar/` |
| `components/barra-superiore/` | `components/top-bar/` |
| `components/caricamento/` | `components/loading/` |
| `components/notifica/` | `components/notice/` |
| `components/paginazione/` | `components/pagination/` |

*Tabella 1: cartelle e file.*

## 2. Script npm

| Italiano | Inglese |
|---|---|
| `check:debiti` | `check:debts` |
| `check:formati` | `check:formats` |
| `check:date` | `check:dates` |
| `check:fusi` | `check:timezones` |
| gli altri (`check`, `check:tokens`, `check:i18n`, `lint:css`, `build:*`, `typecheck`) | invariati |

*Tabella 2: script npm.*

## 3. Componenti, proprietà e valori

| Italiano | Inglese |
|---|---|
| `Data`, `DataProps` | `DateText`, `DateTextProps` (`Date` è già il tipo globale) |
| proprietà di `Data`: `tipo: 'giorno' \| 'istante' \| 'locale'`, `valore`, `stile`, `conOra`, `fuso`, `conFuso` | `kind: 'day' \| 'instant' \| 'local'`, `value`, `style`, `withTime`, `timeZone`, `withTimeZone` |
| `Paginazione`, `PaginazioneProps` | `Pagination`, `PaginationProps` |
| `pagina`, `pagineTotali`, `onCambia` | `page`, `totalPages`, `onChange` |
| `Caricamento` | `Loading` |
| `Notifica`, `NotificaProps` | `Notice`, `NoticeProps` |
| `tono: 'informativo' \| 'errore'` | `tone: 'info' \| 'error'` |
| `BarraLaterale`, `BarraLateraleProps` | `Sidebar`, `SidebarProps` |
| `VoceNavigazione` (`href`, `etichetta`) | `NavItem` (`href`, `label`) |
| `voci`, `corrente`, `onNaviga` | `items`, `current`, `onNavigate` |
| `BarraSuperiore`, `BarraSuperioreProps` | `TopBar`, `TopBarProps` |
| `UtenteCollegato` (`nome`) | `SignedInUser` (`name`) |
| `marchio`, `hrefMarchio`, `utente`, `onAccedi`, `onEsci` | `brand`, `brandHref`, `user`, `onSignIn`, `onSignOut` |
| Card: `tono: 'predefinito' \| 'pericolo'` | `tone: 'default' \| 'danger'` |
| Storybook: `parameters: { tema: 'scuro' }`, `{ marchio: 'marchio-2' }` | `{ theme: 'dark' }`, `{ brand: 'brand-2' }` |
| marchio `marchio-2` in `tokens.json` e `data-brand` | `brand-2` |

*Tabella 3: componenti.*

Classi CSS: `barra-laterale*` > `sidebar*`, `barra-superiore*` > `top-bar*` (`__marchio` > `__brand`, `__sessione` > `__session`, `__utente` > `__user`), `caricamento*` > `loading*` (`__barra` > `__bar`), `notifica*` > `notice*` (`--errore` > `--error`, `--vuota` > `--empty`), `paginazione*` > `pagination*` (`__stato` > `__status`), `card--pericolo` > `card--danger`, `barra-laterale__voce` > `sidebar__item`, `__elenco` > `__list`. Le altre (`button`, `field`, `combo-box`, `ds-table`, `ds-grid`) sono già inglesi.

## 4. Date (`src/date/iso.ts`)

| Italiano | Inglese |
|---|---|
| `DataIso`, `IstanteIso`, `DataOraLocale` | `IsoDate`, `IsoInstant`, `LocalDateTime` |
| `parseDataIso`, `parseIstanteIso`, `parseDataOraLocale` | `parseIsoDate`, `parseIsoInstant`, `parseLocalDateTime` |
| `comeDataIso` | `asIsoDate` |
| `dataIsoDaDate`, `dateDaDataIso` | `isoDateFromDate`, `dateFromIsoDate` |
| `dateDaDataOraLocale`, `dateUtcDaDataOraLocale` | `dateFromLocalDateTime`, `utcDateFromLocalDateTime` |
| `istanteIso` | `isoInstant` |
| `oggi` (`orologio`) | `today` (`clock`) |
| `giorniNelMese`, `esisteData` | `daysInMonth`, `isValidDate` |
| `aggiungiGiorni`, `aggiungiMesi`, `aggiungiGiorniLavorativi` | `addDays`, `addMonths`, `addBusinessDays` |
| `differenzaGiorni`, `giorniLavorativi` | `daysBetween`, `businessDaysBetween` |
| `giornoDellaSettimana`, `settimanaIso` (`anno`, `settimana`) | `dayOfWeek`, `isoWeek` (`year`, `week`) |
| `inizioSettimana`, `inizioMese`, `fineMese` | `startOfWeek`, `startOfMonth`, `endOfMonth` |
| `anniCompiuti` | `ageInYears` |
| `FineSettimana`, `sabatoEDomenica`, `festivita` | `Weekend`, `saturdayAndSunday`, `holidays` |
| `confrontaDataIso`, `nelIntervallo` (`estremiInclusi`) | `compareIsoDates`, `isInRange` (`inclusive`) |
| valori `'lunedi' \| 'domenica'` | `'monday' \| 'sunday'` |

*Tabella 4: date.*

## 5. Fusi orari (`src/date/timezones.ts`)

| Italiano | Inglese |
|---|---|
| `Fuso` | `TimeZone` |
| `fusoDelBrowser`, `fusoCanonico`, `fusoValido`, `fusiDisponibili` | `browserTimeZone`, `canonicalTimeZone`, `isValidTimeZone`, `availableTimeZones` |
| `giornoNelFuso`, `dataEOraNelFuso` (`data`, `ora`) | `dayInTimeZone`, `dateAndTimeInTimeZone` (`date`, `time`) |
| `scostamentoDi` | `offsetOf` |
| `esitoOra`: `'normale' \| 'inesistente' \| 'ripetuta'` | `localTimeStatus`: `'normal' \| 'nonexistent' \| 'repeated'` |
| `istanteDaOra` (`scelta: 'prima' \| 'dopo'`) | `instantFromLocalTime` (`choice: 'earlier' \| 'later'`) |
| `istanteDaOraSpostata` | `instantFromShiftedLocalTime` |
| `intervalloGiornoNelFuso` (`da`, `a`) | `dayRangeInTimeZone` (`from`, `to`) |
| `stessaOraDomani` | `sameTimeTomorrow` |
| `RegolaRicorrenza` (`giornoSettimana`, `ora`, `fuso`) | `RecurrenceRule` (`weekday`, `time`, `timeZone`) |
| `prossimeOccorrenze` (`quante`) | `nextOccurrences` (`count`) |

*Tabella 5: fusi orari.*

## 6. Lingua e formati (`src/i18n/`)

| Italiano | Inglese |
|---|---|
| `LinguaProvider`, `useLingua`, `Lingua`, `lingue` (`codice`, `nome`) | `LanguageProvider`, `useLanguage`, `Language`, `languages` (`code`, `name`) |
| `useTraduttore`, `creaTraduttore`, `Traduttore` | `useTranslator`, `createTranslator`, `Translator` |
| `Chiave`, `ChiavePlurale`, `Testi` | `MessageKey`, `PluralKey`, `Messages` |
| `FormatoProvider`, `useFormati`, `usePreferenzeFormato` | `FormatProvider`, `useFormatters`, `useFormatPreferences` |
| `creaFormatori`, `Formatori` | `createFormatters`, `Formatters` |
| `Preferenze` (`regione`, `ora`, `valuta`, `primoGiorno`, `fuso`) | `Preferences` (`region`, `hourCycle`, `currency`, `firstDay`, `timeZone`) |
| `Regione`, `regioni`, `preferenzeDi` | `Region`, `regions`, `preferencesFor` |
| `Ora` (`'12' \| '24'`), `PrimoGiorno` | `HourCycle`, `FirstDay` |
| `FormaNomeFuso`: `'breve' \| 'generico' \| 'lungo' \| 'scostamento'` | `TimeZoneNameStyle`: `'short' \| 'generic' \| 'long' \| 'offset'` |
| `separatoriDi` (`gruppo`, `decimale`) | `separatorsFor` (`group`, `decimal`) |
| `leggiNumero`, `leggiData` | `parseNumber`, `parseDate` |
| `normalizzaPerRicerca` | `normalizeForSearch` |
| formattatori: `numero`, `importo`, `percentuale`, `compatto` | `number`, `amount`, `percent`, `compact` |
| `data`, `ora`, `dataOra`, `dataOraLocale`, `dataPerCampo` | `date`, `time`, `dateTime`, `localDateTime`, `dateForInput` |
| `nomeFuso`, `intervallo`, `tempoRelativo`, `confronta`, `primo`, `preferenze` | `timeZoneName`, `range`, `relativeTime`, `compare`, `firstDay`, `preferences` |
| stili della data `'corto' \| 'medio' \| 'esteso'` | `'short' \| 'medium' \| 'long'` |

*Tabella 6: lingua e formati.*

Con la decisione 0.4: `Language` = `'en' | 'it' | 'de' | 'es' | 'fr'`; `Region` aggiunge `'es-ES'` e `'fr-FR'`. La lingua di partenza dei dizionari diventa l'inglese (regola 12: "una chiave nuova si aggiunge prima in inglese").

## 7. Chiavi dei testi

| Gruppo italiano | Gruppo inglese | Chiavi (italiano > inglese) |
|---|---|---|
| `azione.*` | `action.*` | `annulla` > `cancel`, `chiudi` > `close`, `elimina` > `delete`, `salva` > `save`, `testoLungo` > `longText`, `confermaOrdine` (esempio del `CLAUDE.md`) > `confirmOrder` |
| `campo.*` | `field.*` | `dataErrore` > `dateError`, `email`, `emailAiuto` > `emailHint`, `emailErrore` > `emailError` |
| `caricamento.*` | `loading.*` | `testo` > `text` |
| `dettaglio.*` | `detail.*` | `chiudi` > `close`, `cliente` > `customer`, `ordine` > `order`, `stato` > `status`, `titolo` > `title`, `totale` > `total`, `vuoto` > `empty` |
| `elenco.*` | `list.*` | `apriDettaglio` > `openDetail`, `cerca` > `search`, `cercaAiuto` > `searchHint`, `colonnaCliente` > `customerColumn`, `colonnaTotale` > `totalColumn`, `confermaElimina` > `confirmDelete`, `confermaTesto` > `confirmText`, `confermaTitolo` > `confirmTitle`, `didascalia` > `caption`, `eliminaSelezionati` > `deleteSelected`, `eliminati` > `deleted`, `eliminazioneFallita` > `deleteFailed`, `filtri` > `filters`, `rimuoviFiltri` > `clearFilters`, `risultati` > `results`, `segnaSpediti` > `markShipped`, `sezione` > `section`, `spediti` > `shipped`, `stato` > `status`, `statoAiuto` > `statusHint`, `statoVuoto` > `statusEmpty`, `titolo` > `title`, `vuotoTesto` > `emptyText`, `vuotoTitolo` > `emptyTitle` |
| `formato.*` | `format.*` | `data` > `date`, `importo` > `amount`, `letto` > `parsed`, `numero` > `number`, `ora` > `time`, `ordini` > `orders`, `percentuale` > `percent`, `relativo` > `relative` |
| `navigazione.*` | `navigation.*` | `principale` > `main` |
| `ordini.*` | `orders.*` | `one`, `other` |
| `paginazione.*` | `pagination.*` | `navigazione` > `navigation`, `precedente` > `previous`, `stato` > `status`, `successiva` > `next` |
| `selezione.*` | `selection.*` | `clienti` > `customers`, `spediti` > `shipped`, `tutti` > `all` |
| `sessione.*` | `session.*` | `accedi` > `signIn`, `area`, `esci` > `signOut` |
| `stato.*` | `status.*` | `daConfermare` > `pending`, `inPreparazione` > `processing`, `spedito` > `shipped` |

*Tabella 7: chiavi dei testi.*

## 8. Applicazione (`app/`)

| Italiano | Inglese |
|---|---|
| `src/dati/` (`confine`, `filtri`, `ordineSchema`, `ordini`, `richiesta`, `server`, `stati`, `useRichiesta`) | `src/data/` (`boundary`, `filters`, `orderSchema`, `orders`, `request`, `server`, `statuses`, `useRequest`) |
| `src/pagine/` (`Accesso`, `DettaglioOrdine`, `ElencoOrdini`, `FormOrdine`, `Preferenze`, `Titolo`) | `src/pages/` (`SignIn`, `OrderDetail`, `OrderList`, `OrderForm`, `Preferences`, `Title`) |
| `src/marchio/`, `src/preferenze/` (`salvataggio`), `src/sessione/` | `src/brand/`, `src/preferences/` (`storage`), `src/session/` |
| `Ordine`, `OrdineDalServer`, `leggiOrdine` | `Order`, `ServerOrder`, `parseOrder` |
| `DIMENSIONE_PAGINA`, `Filtri`, `leggiFiltri`, `scriviFiltri`, `applicaFiltri`, `paginaDi` | `PAGE_SIZE`, `Filters`, `readFilters`, `writeFilters`, `applyFilters`, `pageOf` |
| `schemaOrdine`, `BozzaOrdine` | `orderSchema`, `OrderDraft` |
| `Stato`, `Azione`, `riduci` | `State`, `Action`, `reducer` |
| `Scenario`, `richiediOrdini`, `segnaSpediti`, `DatiOrdine`, `salvaOrdine`, `eliminaOrdini` | `Scenario`, `fetchOrders`, `markShipped`, `OrderData`, `saveOrder`, `deleteOrders` |
| `STATI_ORDINE`, `StatoOrdine` | `ORDER_STATUSES`, `OrderStatus` |
| `ChiaveApp`, `useTraduttoreApp` | `AppMessageKey`, `useAppTranslator` |
| `Scelta`, `Ammesse`, `leggiScelta` | `Choice`, `Allowed`, `readChoice` |
| `NuovoOrdine`, `ModificaOrdine` | `NewOrder`, `EditOrder` |
| `PreferenzeProvider`, `usePreferenze`, `SessioneProvider`, `useSessione` | `PreferencesProvider`, `usePreferences`, `SessionProvider`, `useSession` |
| `scripts/controlla-classi.mjs`, `controlla-testi.mjs`, `controlla-formati.mjs` | `scripts/check-classes.mjs`, `check-texts.mjs`, `check-formats.mjs` |
| test `richiesta`, `confine`, `filtri`, `ordineSchema`, `eliminazione`, `preferenze` | `request`, `boundary`, `filters`, `orderSchema`, `deletion`, `preferences` |
| `dist/controllo-css` | `dist/css-check` |

*Tabella 8: applicazione.*

## 9. Convenzioni del repository

| Italiano | Inglese |
|---|---|
| riga di commit `Controllo-modificato: <motivo>` | `Check-modified: <reason>` |
| debiti `testi`, `contrasto` in `docs/debts.md` | `texts`, `contrast` |
| `LIMITI_NOTI` (`contrast.mjs`) | `KNOWN_LIMITS` |
| `CLAUDE.md`: sezioni "Fonti di verità", "Regole da rispettare", "Come lavorare", "Esempio" | "Sources of truth", "Rules", "How to work", "Example" (numeri delle regole invariati) |

*Tabella 9: convenzioni.*

## Punti decisi (F, 31/12/2026)

1. `Data` > **`DateText`** (`DateTextProps`).
2. `importo` > **`amount`** (formattatore e chiave `format.amount`).
3. `esitoOra` > **`localTimeStatus`**.
4. Dati finti dell'applicazione: **nomi internazionali neutri**, uguali per le quattro edizioni.
5. Lingua di partenza dei dizionari: **l'inglese**. La regola 12 della base inglese dice "una chiave nuova si aggiunge prima in inglese".