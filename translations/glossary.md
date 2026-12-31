# Glossario delle traduzioni (voce 1.1 di `traduzioni.md`)

Proposta C del 31/12/2026, approvata da F lo stesso giorno.

Ogni termine ha **una sola** traduzione per lingua, da usare sempre, nel testo, nelle figure e nelle didascalie. "Da non usare" elenca le varianti che lo script dei controlli (4.3) segnala. Fonti: Appendice E, `src/i18n/glossario.md` del prodotto, forme della serie in `book/CLAUDE.md`, nomi delle sezioni dei capitoli.

Dove il termine dipende dal titolo ancora da scegliere (0.1), la voce lo dice.

## 1. Struttura del libro

| Italiano | English | Deutsch | Español | Français |
|---|---|---|---|---|
| Capitolo N | Chapter N | Kapitel N | Capítulo N | Chapitre N |
| Appendice A | Appendix A | Anhang A | Apéndice A | Annexe A |
| Figura N.k | Figure N.k | Abbildung N.k | Figura N.k | Figure N.k |
| Tabella N.k | Table N.k | Tabelle N.k | Tabla N.k | Tableau N.k |
| Indice | Contents | Inhalt | Índice | Table des matières |
| Livello: base, intermedio, avanzato | Level: beginner, intermediate, advanced | Niveau: Einstieg, Fortgeschritten, Experte | Nivel: básico, intermedio, avanzado | Niveau : débutant, intermédiaire, avancé |
| Alla fine del capitolo saprai... | By the end of this chapter, you will know... | Am Ende dieses Kapitels weißt du, ... | Al final del capítulo sabrás... | À la fin de ce chapitre, vous saurez... |
| Il repository dopo questo capitolo | The repository after this chapter | Das Repository nach diesem Kapitel | El repositorio después de este capítulo | Le dépôt après ce chapitre |
| Prova | Try it | Ausprobieren | Pruébalo | Essayez |
| Domande frequenti | Frequently asked questions | Häufige Fragen | Preguntas frecuentes | Questions fréquentes |
| Limiti e punti aperti | Limits and open questions | Grenzen und offene Fragen | Límites y cuestiones abiertas | Limites et questions ouvertes |
| Riepilogo | Summary | Zusammenfassung | Resumen | Récapitulatif |
| Errori comuni | Common mistakes | Häufige Fehler | Errores comunes | Erreurs courantes |
| Verifica | Review questions | Kontrollfragen | Preguntas de repaso | Questions de révision |
| Esercizio | Exercise | Übung | Ejercicio | Exercice |
| Fonti del capitolo | Chapter sources | Quellen des Kapitels | Fuentes del capítulo | Sources du chapitre |
| regola N (del `CLAUDE.md`) | rule N | Regel N | regla N | règle N |

*Tabella 1: struttura del libro.*

## 2. Design system, token e componenti

| Italiano | English | Deutsch | Español | Français | Da non usare / nota |
|---|---|---|---|---|---|
| design system | design system | Designsystem | sistema de diseño | design system | FR: non "système de design". ES: titolo e testo "sistema de diseño" (decisione 0.1) |
| token (di design) | (design) token | (Design-)Token, *der* | token (de diseño), *el* | token (de design), *le* | DE: genere maschile |
| primitivo | primitive token | primitiver Token | token primitivo | token primitif | EN: non "base token" |
| semantico (token) | semantic token | semantischer Token | token semántico | token sémantique | |
| ruolo (semantico) | role | Rolle | rol | rôle | |
| riferimento (alias) | reference (alias) | Referenz (Alias) | referencia (alias) | référence (alias) | |
| fonte di verità | source of truth | maßgebliche Quelle (Source of Truth) | fuente de verdad | source de vérité | |
| file generato | generated file | generierte Datei | archivo generado | fichier généré | |
| build | build | Build, *der* | build, *la* | build, *le* | ES/FR: non "compilación/compilation" per lo script dei token |
| componente | component | Komponente | componente | composant | |
| variante | variant | Variante | variante | variante | |
| stato | state | Zustand | estado | état | Lo stato dell'ordine è un'altra cosa: vedi 6 |
| contratto (di un componente) | contract | Vertrag | contrato | contrat | |
| regola d'uso | usage rule | Nutzungsregel | regla de uso | règle d'usage | |
| pulsante | button | Button | botón | bouton | DE: non "Knopf"; "Schaltfläche" solo se serve evitare l'anglicismo in una frase |
| campo | field | Feld | campo | champ | |
| messaggio di aiuto | hint | Hinweistext | texto de ayuda | texte d'aide | |
| messaggio di errore | error message | Fehlermeldung | mensaje de error | message d'erreur | |
| card | card | Card | tarjeta (card) | carte (card) | |
| griglia | grid | Grid | cuadrícula (grid) | grille | |
| tabella (componente) | table | Tabelle | tabla | tableau | |
| combo box | combo box | Combobox | combo box | combo box | Il nome del ruolo ARIA è `combobox` |
| selezione multipla | multi-select | Mehrfachauswahl | selección múltiple | sélection multiple | |
| paginazione | pagination | Paginierung | paginación | pagination | |
| segnaposto di caricamento | loading placeholder | Ladeplatzhalter | marcador de carga | indicateur de chargement | |
| notifica (componente) | notice | Hinweis | aviso | avis | Componente `Notice` |
| barra laterale | sidebar | Seitenleiste | barra lateral | barre latérale | |
| testata / barra superiore | top bar | obere Leiste | barra superior | barre supérieure | |
| schermata | screen | Ansicht | pantalla | écran | |
| modello di schermata (pattern) | screen pattern | Ansichtsmuster | patrón de pantalla | modèle d'écran | |
| caricamento, vuoto, errore (stati) | loading, empty, error | Laden, leer, Fehler | carga, vacío, error | chargement, vide, erreur | |
| azioni massive | bulk actions | Massenaktionen | acciones masivas | actions groupées | |
| catalogo (Storybook) | catalog | Katalog | catálogo | catalogue | |
| storia (story) | story | Story | historia | story | ES: termine della documentazione di Storybook |
| funzione `play` | `play` function | `play`-Funktion | función `play` | fonction `play` | |
| test visivo | visual test | visueller Test | prueba visual | test visuel | |
| tipo (TypeScript) | type | Typ | tipo | type | |
| pacchetto | package | Paket | paquete | paquet | |
| versionamento semantico | semantic versioning | semantische Versionierung | versionado semántico | versionnage sémantique | |
| registro delle modifiche | changelog | Changelog | registro de cambios | journal des modifications | |
| deprecato | deprecated | veraltet | obsoleto | déprécié | |
| debito dichiarato | declared debt | dokumentierte Schuld | deuda declarada | dette déclarée | |
| libreria di comportamento | behavior library | Verhaltensbibliothek | biblioteca de comportamiento | bibliothèque de comportement | |
| portale | portal | Portal | portal | portail | |
| virtualizzazione | virtualization | Virtualisierung | virtualización | virtualisation | |

*Tabella 2: design system, token e componenti.*

## 3. CSS, responsive, temi e marchi

| Italiano | English | Deutsch | Español | Français | Da non usare / nota |
|---|---|---|---|---|---|
| soglia (breakpoint) | breakpoint | Breakpoint | punto de corte (breakpoint) | point de rupture (breakpoint) | |
| container query | container query | Container Query | container query | container query | |
| media query | media query | Media Query | media query | media query | |
| utility (classe di utilità) | utility class | Utility-Klasse | clase de utilidad | classe utilitaire | |
| valore arbitrario | arbitrary value | beliebiger Wert | valor arbitrario | valeur arbitraire | Nome della documentazione di Tailwind |
| layer | layer | Layer | capa (layer) | couche (layer) | |
| tema / tema scuro / tema chiaro | theme / dark theme / light theme | Theme / dunkles Theme / helles Theme | tema / tema oscuro / tema claro | thème / thème sombre / thème clair | DE: non "Design" né "Modus" |
| marchio | brand | Marke | marca | marque | |
| multi-brand | multi-brand | Multi-Brand | multimarca | multimarque | |
| densità | density | Dichte | densidad | densité | |
| contrasto | contrast | Kontrast | contraste | contraste | |

*Tabella 3: CSS e temi.*

## 4. Accessibilità

| Italiano | English | Deutsch | Español | Français | Da non usare / nota |
|---|---|---|---|---|---|
| accessibilità | accessibility | Barrierefreiheit | accesibilidad | accessibilité | DE: non "Zugänglichkeit" |
| focus visibile | visible focus | sichtbarer Fokus | foco visible | focus visible | |
| lettore di schermo | screen reader | Screenreader | lector de pantalla | lecteur d'écran | |
| regione di stato | status region | Statusbereich | región de estado | région d'état | `role="status"` |
| ordine di tabulazione | tab order | Tab-Reihenfolge | orden de tabulación | ordre de tabulation | |

*Tabella 4: accessibilità.*

## 5. Lingua, formati, date e fusi

| Italiano | English | Deutsch | Español | Français | Da non usare / nota |
|---|---|---|---|---|---|
| traduzione | translation | Übersetzung | traducción | traduction | |
| chiave (di traduzione) | (translation) key | (Übersetzungs-)Schlüssel | clave (de traducción) | clé (de traduction) | |
| dizionario | dictionary | Wörterbuch | diccionario | dictionnaire | |
| lingua di riserva | fallback language | Fallback-Sprache | idioma de reserva | langue de repli | |
| pseudo-localizzazione | pseudo-localization | Pseudolokalisierung | pseudolocalización | pseudo-localisation | |
| internazionalizzazione (i18n) | internationalization (i18n) | Internationalisierung (i18n) | internacionalización (i18n) | internationalisation (i18n) | |
| localizzazione (l10n) | localization (l10n) | Lokalisierung (l10n) | localización (l10n) | localisation (l10n) | |
| locale | locale | Locale | locale | locale | |
| formato | format | Format | formato | format | |
| formattatore | formatter | Formatierer | formateador | formateur | |
| preferenze dell'utente | user preferences | Benutzereinstellungen | preferencias del usuario | préférences de l'utilisateur | |
| regione | region | Region | región | région | |
| importo | amount | Betrag | importe | montant | |
| valuta | currency | Währung | moneda | devise | |
| giorno di calendario | calendar date | Kalendertag | fecha de calendario | date calendaire | |
| istante | instant | Zeitpunkt | instante | instant | |
| data e ora locali | local date and time | lokales Datum mit Uhrzeit | fecha y hora locales | date et heure locales | |
| fuso orario | time zone | Zeitzone | zona horaria | fuseau horaire | |
| scostamento (offset) | offset | Offset | desfase (offset) | décalage | |
| ora legale | daylight saving time | Sommerzeit | horario de verano | heure d'été | |
| archivio dei fusi IANA | IANA time zone database | IANA-Zeitzonendatenbank | base de datos de zonas horarias de la IANA | base de données des fuseaux horaires de l'IANA | |
| ricorrenza | recurrence | Wiederholung | recurrencia | récurrence | |
| giorni lavorativi | business days | Arbeitstage | días hábiles | jours ouvrés | DE: non "Werktage", che comprende il sabato (correzione C in fase 5) |
| festività | holidays | Feiertage | días festivos | jours fériés | |

*Tabella 5: lingua, formati, date e fusi.*

## 6. Caso studio (prodotto)

Le prime righe vengono da `src/i18n/glossario.md`: per l'interfaccia valgono quelle, anche nella prosa che cita un testo dell'interfaccia.

| Italiano | English | Deutsch | Español | Français | Da non usare / nota |
|---|---|---|---|---|---|
| ordine | order | Bestellung | pedido | commande | EN: non "purchase"; DE: non "Auftrag" |
| ordine aperto | open order | offene Bestellung | pedido abierto | commande en cours | |
| cliente | customer | Kunde | cliente | client | EN: non "client" |
| spedito (stato) | shipped | Versandt | Enviado | Expédiée | EN: non "Sent"; DE: non "Gesendet"; FR accordato con "commande" |
| da confermare (stato) | To be confirmed | Zu bestätigen | Pendiente | En attente | Chiave `status.pending`. EN e DE sono i testi già presenti nei dizionari dell'originale: non cambiano |
| in preparazione (stato) | In preparation | In Vorbereitung | En preparación | En préparation | Chiave `status.processing`. Come sopra |
| servizio clienti | customer service | Kundenservice | atención al cliente | service client | |
| rimborso | refund | Rückerstattung | reembolso | remboursement | |
| email | email | E-Mail | correo electrónico | e-mail | Forma della serie: "email" in italiano |
| applicazione di gestione ordini | order management app | Bestellverwaltungs-App | aplicación de gestión de pedidos | application de gestion des commandes | |

*Tabella 6: caso studio.*

## 7. AI e lavoro con l'assistente

| Italiano | English | Deutsch | Español | Français | Da non usare / nota |
|---|---|---|---|---|---|
| AI | AI | KI | IA | IA | Anche nei titoli e in copertina |
| assistente | (AI) assistant | (KI-)Assistent | asistente | assistant | Il libro chiama "assistente" Claude Code: si mantiene (vedi `note.md`) |
| agente | agent | Agent | agente | agent | Esegue comandi e modifica file |
| sotto-agente | subagent | Subagent | subagente | sous-agent | |
| file di istruzioni | instructions file | Anweisungsdatei | archivo de instrucciones | fichier d'instructions | |
| prompt injection | prompt injection | Prompt Injection | inyección de prompts | injection de prompt | |
| controllo (script) | check | Prüfung | comprobación | vérification | `npm run check` resta com'è |
| lint | lint | Lint | lint | lint | |
| pipeline (integrazione continua) | CI pipeline | CI-Pipeline | pipeline de CI | pipeline de CI | |
| deploy / rilascio | deployment / release | Deployment / Release | despliegue / lanzamiento | déploiement / mise en production | Due cose diverse, come nella serie |
| portatore di interesse | stakeholder | Stakeholder | parte interesada | partie prenante | |
| modello finto | fake model | Fake-Modell | modelo simulado | modèle factice | |
| test instabile (flaky) | flaky test | instabiler Test (flaky) | test inestable (flaky) | test instable (flaky) | |

*Tabella 7: AI e strumenti.*
