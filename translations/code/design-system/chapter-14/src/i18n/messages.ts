// Interface messages, one list per language. The source language is English:
// all the other languages must have the same keys and the same variables, otherwise they do not compile
// (for the keys) or do not pass `npm run check:i18n` (for the variables).
//
// Naming convention: `role.name`, as for the tokens. The name says what the text is for,
// not what it says: `action.save`, not `button.save-now`.
//
// A variable is written between braces: `{n}`. The plural uses two keys: `.one` and `.other`.
//
// The comment above a key is its context: where the text appears, who reads it, how long it can
// be. It is read by whoever translates, person or AI. Fixed terms are in `glossary.md`.

export const en = {
  // Date field of the form: message below the field when the date cannot be read. It applies to a date
  // that does not exist (31/02), to a different format and to a two-digit year (13/12/26): that is why
  // it does not say "that exists" but "valid". {example} is a date already in the user's format.
  'field.dateError': 'Enter a valid date with a four-digit year, for example {example}.',
  // Action buttons. Verb in the base form, one or two words.
  'action.save': 'Save',
  // Secondary button next to "Save": discards the changes, does not cancel an order.
  'action.cancel': 'Cancel',
  // Danger button: permanently deletes the selected item.
  'action.delete': 'Delete',
  // Icon-only button: closes a panel or a window, not an order.
  // The text becomes the aria-label: the screen reader reads it. At most 12 characters.
  'action.close': 'Close',
  // Test text for the layout: the longest button the product can have.
  'action.longText': 'Send the refund request to customer service',

  // Labels of a summary: a noun, without a colon.
  'format.orders': 'Orders',
  'format.date': 'Date',
  'format.amount': 'Amount',
  // Labels of the formats example card: one noun each, without a colon.
  'format.number': 'Number',
  'format.time': 'Time',
  'format.percent': 'Percentage',
  'format.relative': 'Relative time',
  'format.parsed': 'Number read from the input',

  // Email field of the order form: label, hint below the field, format error.
  'field.email': 'Email',
  'field.emailHint': 'We only write to you about your order.',
  'field.emailError': 'The @ is missing from the address.',

  // Summary of the orders not yet closed. {n} is the number, already formatted.
  'orders.one': '{n} open order',
  'orders.other': '{n} open orders',
};

// The keys are decided by English.
export type Messages = typeof en;

// The base name of a plural: every `base.other` key produces `base`.
type PluralBase = { [K in keyof Messages]: K extends `${infer Base}.other` ? Base : never }[keyof Messages];

// The type of every other language: all the English keys, required, and no others.
// The only exception are the plural forms that English does not write and other languages do
// (for example `orders.few` and `orders.many` in Russian): they are allowed, and optional.
export type Dictionary = Messages & { [K in `${PluralBase}.${'zero' | 'two' | 'few' | 'many'}`]?: string };

export const it: Dictionary = {
  'field.dateError': "Scrivi una data valida, con l'anno a quattro cifre, per esempio {example}.",
  'action.save': 'Salva',
  'action.cancel': 'Annulla',
  'action.delete': 'Elimina',
  'action.close': 'Chiudi',
  'action.longText': 'Invia la richiesta di rimborso al servizio clienti',
  'format.orders': 'Ordini',
  'format.date': 'Data',
  'format.amount': 'Importo',
  'format.number': 'Numero',
  'format.time': 'Ora',
  'format.percent': 'Percentuale',
  'format.relative': 'Tempo relativo',
  'format.parsed': 'Numero letto dall\'input',

  'field.email': 'Email',
  'field.emailHint': "Ti scriviamo solo per l'ordine.",
  'field.emailError': "Manca la @ nell'indirizzo.",

  'orders.one': '{n} ordine aperto',
  'orders.other': '{n} ordini aperti',
};

export const de: Dictionary = {
  'field.dateError': 'Geben Sie ein gültiges Datum mit vierstelliger Jahreszahl ein, zum Beispiel {example}.',
  'action.save': 'Speichern',
  'action.cancel': 'Abbrechen',
  'action.delete': 'Löschen',
  'action.close': 'Schließen',
  'action.longText': 'Rückerstattungsantrag an den Kundenservice senden',
  'format.orders': 'Bestellungen',
  'format.date': 'Datum',
  'format.amount': 'Betrag',
  'format.number': 'Zahl',
  'format.time': 'Uhrzeit',
  'format.percent': 'Prozent',
  'format.relative': 'Relative Zeit',
  'format.parsed': 'Aus der Eingabe gelesene Zahl',

  'field.email': 'E-Mail',
  'field.emailHint': 'Wir schreiben Ihnen nur wegen der Bestellung.',
  'field.emailError': 'In der Adresse fehlt das @-Zeichen.',

  'orders.one': '{n} offene Bestellung',
  'orders.other': '{n} offene Bestellungen',
};

export const es: Dictionary = {
  'field.dateError': 'Escribe una fecha válida, con el año de cuatro cifras, por ejemplo {example}.',
  'action.save': 'Guardar',
  'action.cancel': 'Cancelar',
  'action.delete': 'Eliminar',
  'action.close': 'Cerrar',
  'action.longText': 'Enviar la solicitud de reembolso a atención al cliente',
  'format.orders': 'Pedidos',
  'format.date': 'Fecha',
  'format.amount': 'Importe',
  'format.number': 'Número',
  'format.time': 'Hora',
  'format.percent': 'Porcentaje',
  'format.relative': 'Tiempo relativo',
  'format.parsed': 'Número leído de la entrada',

  'field.email': 'Correo electrónico',
  'field.emailHint': 'Solo te escribimos por el pedido.',
  'field.emailError': 'Falta la @ en la dirección.',

  'orders.one': '{n} pedido abierto',
  'orders.other': '{n} pedidos abiertos',
};

// French typography: a no-break space ( ) before the colon and a narrow no-break space
// ( ) before the question mark, so the sign never starts a new line.
export const fr: Dictionary = {
  'field.dateError': "Saisissez une date valide, avec l'année sur quatre chiffres, par exemple {example}.",
  'action.save': 'Enregistrer',
  'action.cancel': 'Annuler',
  'action.delete': 'Supprimer',
  'action.close': 'Fermer',
  'action.longText': 'Envoyer la demande de remboursement au service client',
  'format.orders': 'Commandes',
  'format.date': 'Date',
  'format.amount': 'Montant',
  'format.number': 'Nombre',
  'format.time': 'Heure',
  'format.percent': 'Pourcentage',
  'format.relative': 'Temps relatif',
  'format.parsed': 'Nombre lu depuis la saisie',

  'field.email': 'E-mail',
  'field.emailHint': 'Nous vous écrivons uniquement au sujet de votre commande.',
  'field.emailError': "Il manque le @ dans l'adresse.",

  'orders.one': '{n} commande en cours',
  'orders.other': '{n} commandes en cours',
};
