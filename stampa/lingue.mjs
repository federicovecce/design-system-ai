// Testi e impostazioni di stampa per lingua, usati da genera-pdf.mjs, genera-epub.mjs e genera-copertina.mjs.
// L'italiano è l'edizione originale (book/); le traduzioni stanno in translations/<lingua>/book/.
// Si sceglie con --lingua <codice> (predefinito it). Le uscite dell'italiano restano in stampa/,
// quelle delle traduzioni vanno in stampa/<lingua>/.
//
// Spazi del francese: U+202F (fine non separabile) prima di ; ! ? e dentro « »; U+00A0 prima di :.

import { readdirSync, existsSync } from 'node:fs';
import { join, resolve, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const qui = dirname(fileURLToPath(import.meta.url));
export const radice = resolve(qui, '..');

const AUTORE = 'Federico Vecce';
const ANNO = '2027';
const REPOSITORY = 'github.com/federicovecce/design-system-ai';
const ORIGINALE = 'Design system per sviluppare con l’AI';

const CAPITOLI_IT = [
  '01-perche-un-design-system.md',
  '02-token-di-design.md',
  '03-componenti-base.md',
  '04-componenti-avanzati.md',
  '05-responsive.md',
  '06-dai-token-al-codice.md',
  '07-tailwind-css.md',
  '08-componenti-react.md',
  '09-storybook.md',
  '10-traduzioni.md',
  '11-formati-preferenze-utente.md',
  '12-date-formato-iso.md',
  '13-fusi-orari.md',
  '14-temi-multi-brand.md',
  '15-schermate-enterprise.md',
  '16-regole-per-ai.md',
  '17-verifica.md',
  '18-evoluzione.md',
  'appendice-a-dtcg.md',
  'appendice-b-design-system-da-zero.md',
  'appendice-c-applicazione.md',
  'appendice-d-fonti.md',
  'appendice-e-glossario.md',
  'appendice-f-libreria-di-comportamento.md',
];

const LINGUE = {
  it: {
    titolo: ORIGINALE,
    sottotitolo: 'Token, componenti e regole perché l’assistente scriva interfacce coerenti, accessibili e manutenibili',
    capitolo: 'Capitolo',
    appendice: 'Appendice',
    figura: ['Figura', 'Figure'],
    tabella: 'Tabella',
    indice: 'Indice',
    virgolette: ['“', '”'],
    isbn: '9798155329060',
    colophon: {
      codiceTitolo: 'Il codice degli esempi',
      codicePdf: 'Inquadra il QR code per aprire il repository del libro: il design system capitolo per capitolo, gli esempi e l’applicazione dell’appendice C.',
      codiceEpub: 'Il repository del libro contiene il design system capitolo per capitolo, gli esempi e l’applicazione dell’appendice C:',
      diritti: `© ${ANNO} ${AUTORE}. Tutti i diritti riservati, salvo quanto indicato qui sotto.`,
      licenza: 'Il testo e le figure sono distribuiti anche con licenza Creative Commons Attribuzione - Non commerciale 4.0 Internazionale (CC BY-NC 4.0). Il codice di esempio è distribuito con licenza GNU General Public License v3.0.',
      traduzione: null,
      edizione: `Prima edizione: ${ANNO}.`,
      edizioneEbook: `Prima edizione: ${ANNO}. Edizione ebook.`,
    },
    epub: {
      identificatore: 'urn:uuid:5d0c8a52-3f64-4b0e-9f0a-6d6e2a1b7c41',
      frontespizio: 'Frontespizio',
      colophon: 'Colophon',
      riferimenti: 'Punti di riferimento',
      inizio: 'Inizio',
      dirittiBrevi: 'Testo e figure: CC BY-NC 4.0. Codice: GPL v3.0.',
      accessibilita: 'Testo con indice navigabile, figure con testo alternativo e didascalia, tabelle con intestazioni.',
    },
    copertina: {
      titolo: 'Design system<br>per sviluppare<br><em>con l’AI</em>',
      apre: 'Chiedi a un assistente AI «fammi una pagina di login» e ottieni una pagina qualunque. Dagli regole, componenti e token chiari e ottieni codice che somiglia al tuo prodotto.',
      retro: [
        'Questo libro mostra come costruire quelle regole: un design system che guida l’intelligenza artificiale nella scrittura di interfacce coerenti, accessibili e facili da mantenere.',
        'Dai token di design nello standard DTCG ai componenti base e avanzati, con tastiera e accessibilità; poi TypeScript, CSS generato dai token, Tailwind CSS, React e Storybook con i test.',
        'Traduzioni e plurali, formati di numeri e valute, date ISO e fusi orari, tema scuro e più marchi, schermate enterprise. E infine il file di istruzioni per l’assistente, la verifica automatica del codice generato e l’evoluzione del sistema senza rompere ciò che esiste.',
        'Per sviluppatori front-end, designer e product builder che lavorano con l’AI ogni giorno.',
      ],
      repository: 'Codice e design system capitolo per capitolo:',
    },
  },

  en: {
    titolo: 'Design Systems for AI-Assisted Development',
    sottotitolo: 'Tokens, components and rules that help your AI assistant write consistent, accessible, maintainable interfaces',
    capitolo: 'Chapter',
    appendice: 'Appendix',
    figura: ['Figure'],
    tabella: 'Table',
    indice: 'Contents',
    virgolette: ['“', '”'],
    isbn: null,
    colophon: {
      codiceTitolo: 'The example code',
      codicePdf: 'Scan the QR code to open the book’s repository: the design system chapter by chapter, the examples, and the application from Appendix C.',
      codiceEpub: 'The book’s repository contains the design system chapter by chapter, the examples, and the application from Appendix C:',
      diritti: `© ${ANNO} ${AUTORE}. All rights reserved, except as stated below.`,
      licenza: 'The text and figures are also distributed under the Creative Commons Attribution-NonCommercial 4.0 International license (CC BY-NC 4.0). The example code is distributed under the GNU General Public License v3.0.',
      traduzione: `Translated with artificial intelligence. Original edition: <em>${ORIGINALE}</em> (Italian, ${ANNO}).`,
      edizione: `First edition: ${ANNO}.`,
      edizioneEbook: `First edition: ${ANNO}. Ebook edition.`,
    },
    epub: {
      identificatore: 'urn:uuid:8f3b2e1a-6c4d-4a7e-b5f2-1d9c0e7a3b64',
      frontespizio: 'Title page',
      colophon: 'Copyright',
      riferimenti: 'Landmarks',
      inizio: 'Start',
      dirittiBrevi: 'Text and figures: CC BY-NC 4.0. Code: GPL v3.0.',
      accessibilita: 'Text with a navigable table of contents, figures with alternative text and captions, tables with headers.',
    },
    copertina: {
      titolo: 'Design Systems<br>for <em>AI-Assisted</em><br>Development',
      apre: 'Ask an AI assistant to “make me a login page” and you get a generic page. Give it clear rules, components, and tokens, and you get code that looks like your product.',
      retro: [
        'This book shows how to build those rules: a design system that guides artificial intelligence to write interfaces that are consistent, accessible, and easy to maintain.',
        'From design tokens in the DTCG standard to basic and advanced components, with keyboard support and accessibility; then TypeScript, CSS generated from tokens, Tailwind CSS, React, and Storybook with tests.',
        'Translations and plurals, number and currency formats, ISO dates and time zones, dark theme and multiple brands, enterprise screens. And finally the instructions file for the assistant, automated checks of the generated code, and evolving the system without breaking what already exists.',
        'For front-end developers, designers, and product builders who work with AI every day.',
      ],
      repository: 'Code and design system, chapter by chapter:',
    },
  },

  de: {
    titolo: 'Designsysteme für die Entwicklung mit KI',
    sottotitolo: 'Tokens, Komponenten und Regeln, damit der KI-Assistent konsistente, barrierefreie und wartbare Oberflächen schreibt',
    capitolo: 'Kapitel',
    appendice: 'Anhang',
    figura: ['Abbildung'],
    tabella: 'Tabelle',
    indice: 'Inhalt',
    virgolette: ['„', '“'],
    isbn: null,
    colophon: {
      codiceTitolo: 'Der Code der Beispiele',
      codicePdf: 'Scanne den QR-Code, um das Repository des Buchs zu öffnen: das Designsystem Kapitel für Kapitel, die Beispiele und die Anwendung aus Anhang C.',
      codiceEpub: 'Das Repository des Buchs enthält das Designsystem Kapitel für Kapitel, die Beispiele und die Anwendung aus Anhang C:',
      diritti: `© ${ANNO} ${AUTORE}. Alle Rechte vorbehalten, soweit unten nicht anders angegeben.`,
      licenza: 'Text und Abbildungen werden auch unter der Lizenz Creative Commons Namensnennung - Nicht kommerziell 4.0 International (CC BY-NC 4.0) verbreitet. Der Beispielcode wird unter der GNU General Public License v3.0 verbreitet.',
      traduzione: `Mit künstlicher Intelligenz übersetzt. Originalausgabe: <em>${ORIGINALE}</em> (Italienisch, ${ANNO}).`,
      edizione: `Erste Auflage: ${ANNO}.`,
      edizioneEbook: `Erste Auflage: ${ANNO}. E-Book-Ausgabe.`,
    },
    epub: {
      identificatore: 'urn:uuid:2a7d4c90-9e15-4f3b-8c6a-5b0e1f7d2c38',
      frontespizio: 'Titelseite',
      colophon: 'Impressum',
      riferimenti: 'Orientierungspunkte',
      inizio: 'Anfang',
      dirittiBrevi: 'Text und Abbildungen: CC BY-NC 4.0. Code: GPL v3.0.',
      accessibilita: 'Text mit navigierbarem Inhaltsverzeichnis, Abbildungen mit Alternativtext und Bildunterschrift, Tabellen mit Kopfzeilen.',
    },
    copertina: {
      titolo: 'Designsysteme<br>für die Entwicklung<br><em>mit KI</em>',
      apre: 'Bitte einen KI-Assistenten „Mach mir eine Login-Seite“, und du bekommst irgendeine Seite. Gib ihm klare Regeln, Komponenten und Tokens, und du bekommst Code, der wie dein Produkt aussieht.',
      retro: [
        'Dieses Buch zeigt, wie du diese Regeln aufbaust: ein Designsystem, das die künstliche Intelligenz beim Schreiben konsistenter, barrierefreier und wartbarer Oberflächen anleitet.',
        'Von Design-Tokens im DTCG-Standard über einfache und komplexe Komponenten mit Tastaturbedienung und Barrierefreiheit bis zu TypeScript, aus Tokens generiertem CSS, Tailwind CSS, React und Storybook mit Tests.',
        'Übersetzungen und Pluralformen, Zahlen- und Währungsformate, ISO-Datumsangaben und Zeitzonen, dunkles Theme und mehrere Marken, Enterprise-Ansichten. Und schließlich die Anweisungsdatei für den Assistenten, die automatische Prüfung des generierten Codes und die Weiterentwicklung des Systems, ohne Bestehendes zu brechen.',
        'Für Frontend-Entwickler, Designer und Product Builder, die jeden Tag mit KI arbeiten.',
      ],
      repository: 'Code und Designsystem, Kapitel für Kapitel:',
    },
  },

  es: {
    titolo: 'Sistemas de diseño para desarrollar con IA',
    sottotitolo: 'Tokens, componentes y reglas para que el asistente escriba interfaces coherentes, accesibles y mantenibles',
    capitolo: 'Capítulo',
    appendice: 'Apéndice',
    figura: ['Figura'],
    tabella: 'Tabla',
    indice: 'Índice',
    virgolette: ['«', '»'],
    isbn: null,
    colophon: {
      codiceTitolo: 'El código de los ejemplos',
      codicePdf: 'Escanea el código QR para abrir el repositorio del libro: el sistema de diseño capítulo a capítulo, los ejemplos y la aplicación del apéndice C.',
      codiceEpub: 'El repositorio del libro contiene el sistema de diseño capítulo a capítulo, los ejemplos y la aplicación del apéndice C:',
      diritti: `© ${ANNO} ${AUTORE}. Todos los derechos reservados, salvo lo indicado a continuación.`,
      licenza: 'El texto y las figuras se distribuyen también con la licencia Creative Commons Atribución-NoComercial 4.0 Internacional (CC BY-NC 4.0). El código de ejemplo se distribuye con la licencia GNU General Public License v3.0.',
      traduzione: `Traducción realizada con inteligencia artificial. Edición original: <em>${ORIGINALE}</em> (italiano, ${ANNO}).`,
      edizione: `Primera edición: ${ANNO}.`,
      edizioneEbook: `Primera edición: ${ANNO}. Edición de libro electrónico.`,
    },
    epub: {
      identificatore: 'urn:uuid:c4e6a1f8-2b3d-4e9a-a7c5-0f8d6b2e4a19',
      frontespizio: 'Portada',
      colophon: 'Créditos',
      riferimenti: 'Puntos de referencia',
      inizio: 'Inicio',
      dirittiBrevi: 'Texto y figuras: CC BY-NC 4.0. Código: GPL v3.0.',
      accessibilita: 'Texto con índice navegable, figuras con texto alternativo y pie, tablas con encabezados.',
    },
    copertina: {
      titolo: 'Sistemas de diseño<br>para desarrollar<br><em>con IA</em>',
      apre: 'Pide a un asistente de IA «hazme una página de inicio de sesión» y obtendrás una página cualquiera. Dale reglas, componentes y tokens claros y obtendrás código que se parece a tu producto.',
      retro: [
        'Este libro muestra cómo construir esas reglas: un sistema de diseño que guía a la inteligencia artificial para escribir interfaces coherentes, accesibles y fáciles de mantener.',
        'De los tokens de diseño en el estándar DTCG a los componentes básicos y avanzados, con teclado y accesibilidad; después TypeScript, CSS generado a partir de los tokens, Tailwind CSS, React y Storybook con pruebas.',
        'Traducciones y plurales, formatos de números y monedas, fechas ISO y zonas horarias, tema oscuro y varias marcas, pantallas empresariales. Y, por último, el archivo de instrucciones para el asistente, la verificación automática del código generado y la evolución del sistema sin romper lo que ya existe.',
        'Para desarrolladores front-end, diseñadores y product builders que trabajan con IA cada día.',
      ],
      repository: 'El código y el sistema de diseño, capítulo a capítulo:',
    },
  },

  fr: {
    titolo: 'Design system pour développer avec l’IA',
    sottotitolo: 'Tokens, composants et règles pour que l’assistant écrive des interfaces cohérentes, accessibles et maintenables',
    capitolo: 'Chapitre',
    appendice: 'Annexe',
    figura: ['Figure'],
    tabella: 'Tableau',
    indice: 'Table des matières',
    virgolette: ['« ', ' »'],
    isbn: null,
    colophon: {
      codiceTitolo: 'Le code des exemples',
      codicePdf: 'Scannez le QR code pour ouvrir le dépôt du livre : le design system chapitre par chapitre, les exemples et l’application de l’annexe C.',
      codiceEpub: 'Le dépôt du livre contient le design system chapitre par chapitre, les exemples et l’application de l’annexe C :',
      diritti: `© ${ANNO} ${AUTORE}. Tous droits réservés, sauf indication contraire ci-dessous.`,
      licenza: 'Le texte et les figures sont également distribués sous licence Creative Commons Attribution - Pas d’Utilisation Commerciale 4.0 International (CC BY-NC 4.0). Le code d’exemple est distribué sous licence GNU General Public License v3.0.',
      traduzione: `Traduction réalisée avec l’intelligence artificielle. Édition originale : <em>${ORIGINALE}</em> (italien, ${ANNO}).`,
      edizione: `Première édition : ${ANNO}.`,
      edizioneEbook: `Première édition : ${ANNO}. Édition numérique.`,
    },
    epub: {
      identificatore: 'urn:uuid:6b9f0d27-8a41-4c5e-9d3b-e2a7c1f05b86',
      frontespizio: 'Page de titre',
      colophon: 'Mentions légales',
      riferimenti: 'Repères',
      inizio: 'Début',
      dirittiBrevi: 'Texte et figures : CC BY-NC 4.0. Code : GPL v3.0.',
      accessibilita: 'Texte avec table des matières navigable, figures avec texte alternatif et légende, tableaux avec en-têtes.',
    },
    copertina: {
      titolo: 'Design system<br>pour développer<br><em>avec l’IA</em>',
      apre: 'Demandez à un assistant IA « faites-moi une page de connexion » et vous obtenez une page quelconque. Donnez-lui des règles, des composants et des tokens clairs, et vous obtenez du code qui ressemble à votre produit.',
      retro: [
        'Ce livre montre comment construire ces règles : un design system qui guide l’intelligence artificielle dans l’écriture d’interfaces cohérentes, accessibles et faciles à maintenir.',
        'Des tokens de design au standard DTCG aux composants de base et avancés, avec le clavier et l’accessibilité ; puis TypeScript, le CSS généré à partir des tokens, Tailwind CSS, React et Storybook avec les tests.',
        'Traductions et pluriels, formats des nombres et des devises, dates ISO et fuseaux horaires, thème sombre et marques multiples, écrans d’applications d’entreprise. Enfin, le fichier d’instructions pour l’assistant, la vérification automatique du code généré et l’évolution du système sans casser l’existant.',
        'Pour les développeurs front-end, les designers et les product builders qui travaillent chaque jour avec l’IA.',
      ],
      repository: 'Le code et le design system, chapitre par chapitre :',
    },
  },
};

const escRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Capitoli di una traduzione: i file NN-*.md in ordine, poi le appendici <parola>-<lettera>-*.md.
function capitoliDa(cartella) {
  if (!existsSync(cartella)) throw new Error(`Cartella dei capitoli mancante: ${cartella}`);
  const file = readdirSync(cartella).filter((f) => f.endsWith('.md'));
  const capitoli = file.filter((f) => /^\d\d-/.test(f)).sort();
  const appendici = file.filter((f) => /^[^\d][^-]*-[a-f]-/i.test(f)).sort((a, b) => a.match(/-([a-f])-/i)[1].localeCompare(b.match(/-([a-f])-/i)[1]));
  return [...capitoli, ...appendici];
}

// Impostazioni complete della lingua scelta con --lingua (o --lingua=xx); predefinita it.
export function lingua(argv = process.argv.slice(2)) {
  let codice = 'it';
  const resto = [];
  for (let k = 0; k < argv.length; k++) {
    const a = argv[k];
    if (a === '--lingua') codice = argv[++k];
    else if (a.startsWith('--lingua=')) codice = a.slice('--lingua='.length);
    else resto.push(a);
  }
  const l = LINGUE[codice];
  if (!l) throw new Error(`Lingua sconosciuta: ${codice}. Disponibili: ${Object.keys(LINGUE).join(', ')}`);
  const originale = codice === 'it';
  const cartella = originale ? join(radice, 'book') : join(radice, 'translations', codice, 'book');
  const capitoli = originale ? CAPITOLI_IT : capitoliDa(cartella);
  if (capitoli.length !== CAPITOLI_IT.length) {
    console.warn(`Attenzione: ${capitoli.length} file su ${CAPITOLI_IT.length} in ${cartella}.`);
  }
  const uscite = originale ? qui : join(qui, codice);
  const nome = (it, altro) => join(uscite, originale ? it : altro.replace('<l>', codice));
  return {
    ...l,
    codice,
    autore: AUTORE,
    anno: ANNO,
    repository: REPOSITORY,
    // Indirizzo stampato (colophon, copertina) e QR: le traduzioni portano alla base di codice inglese.
    // `repository` resta la radice, da cui l'EPUB costruisce i collegamenti ai file.
    indirizzoCodice: originale ? REPOSITORY : `${REPOSITORY}/tree/main/translations/code`,
    qr: join(qui, originale ? 'qr-repository.svg' : 'qr-repository-translations.svg'),
    cartella,
    capitoli,
    uscite,
    argomenti: resto,
    file: {
      interno: nome('design-system-ai-interno.pdf', 'design-system-ai-<l>-interior.pdf'),
      html: nome('libro.html', 'book-<l>.html'),
      epub: nome('design-system-ai.epub', 'design-system-ai-<l>.epub'),
      copertinaEbook: nome('copertina-ebook.jpg', 'cover-ebook-<l>.jpg'),
      copertina: nome('design-system-ai-copertina.pdf', 'design-system-ai-<l>-cover.pdf'),
    },
    // "Capitolo 5: titolo", "Appendice A: titolo"; in francese "Chapitre 5 : titolo".
    reTitolo: new RegExp(`^((?:${escRe(l.capitolo)} \\d+)|(?:${escRe(l.appendice)} [A-Z]))\\s*:\\s*(.*)$`),
    reFigura: new RegExp(`^\\s*\\*(${l.figura.map(escRe).join('|')})\\b.*\\*\\s*$`),
    reTabella: new RegExp(`^\\*${escRe(l.tabella)} [\\dA-Z]+\\.\\d+\\s*:`),
  };
}
