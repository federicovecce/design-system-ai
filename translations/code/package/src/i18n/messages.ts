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

  // Checkbox in the header of a column or of a group: selects all the visible items.
  'selection.all': 'Select all',
  // Example checkbox in the stories: an independent option of a filter.
  'selection.shipped': 'Include shipped orders',
  // Title of a group of checkboxes, one per customer.
  'selection.customers': 'Customers to include',

  // Statuses of an order: they appear in the table, in the filter and in the detail. One or two words.
  'status.pending': 'To be confirmed',
  'status.processing': 'In preparation',
  'status.shipped': 'Shipped',

  // Order list screen (example-app/enterprise.tsx). Page title and section titles.
  'list.title': 'Orders',
  'list.filters': 'Filters',
  'list.section': 'List',
  // Search field above the table: label and hint below the field.
  'list.search': 'Search by customer or order number',
  'list.searchHint': 'Type the customer name or part of the number.',
  // Multiple-choice filter on the status: label, hint, list without results.
  // "Status" is also the column header.
  'list.status': 'Status',
  'list.statusHint': 'No selection: shows all statuses.',
  'list.statusEmpty': 'No status found.',
  // Caption of the table: {n} is the number of visible rows.
  'list.caption': 'Orders ({n})',
  // Column headers: a noun.
  'list.customerColumn': 'Customer',
  'list.totalColumn': 'Total',
  // Accessible name of the button that opens the detail: it starts with the visible text, the customer.
  'list.openDetail': '{customer}: open the details of order {id}',
  // Bulk actions on the selected rows: {n} is how many rows the action affects.
  'list.markShipped': 'Mark as shipped ({n})',
  'list.deleteSelected': 'Delete selected ({n})',
  // Confirmation card before deleting: title, text and a button that says what it deletes.
  'list.confirmTitle': 'Confirm deletion?',
  'list.confirmText.one': '{n} selected order will be deleted. This cannot be undone.',
  'list.confirmText.other': '{n} selected orders will be deleted. This cannot be undone.',
  'list.confirmDelete.one': 'Delete {n} order',
  'list.confirmDelete.other': 'Delete {n} orders',
  // Outcome messages, read by the screen reader in the status region. A sentence with a period.
  'list.shipped.one': '{n} order marked as shipped.',
  'list.shipped.other': '{n} orders marked as shipped.',
  'list.deleted.one': '{n} order deleted.',
  'list.deleted.other': '{n} orders deleted.',
  // Error message in the notice of the list: it says what did not happen and what to do.
  'list.deleteFailed': 'The deletion failed. Check your connection and try again.',
  // Outcome of a filter, read by the screen reader in the status region: how many orders remain.
  'list.results.one': '{n} order found.',
  'list.results.other': '{n} orders found.',
  // Empty state: the filters find no orders. Title of the card, explanation, button to get out of it.
  'list.emptyTitle': 'No orders match the filters',
  'list.emptyText': 'Change the search or remove the selected statuses.',
  'list.clearFilters': 'Remove filters',

  // Detail panel next to the list: title, rows with the value, button, text when nothing is selected.
  'detail.title': 'Order details',
  'detail.order': 'Order {id}',
  'detail.customer': 'Customer: {customer}',
  'detail.status': 'Status: {status}',
  'detail.total': 'Total: {total}',
  'detail.close': 'Close details',
  'detail.empty': 'Choose a customer from the table to see the details.',
  // Navigation between the pages of a list. The name of the block is read by the screen reader.
  'pagination.navigation': 'Pagination',
  // Button that goes to the previous page. One word.
  'pagination.previous': 'Previous',
  // Button that goes to the next page. One word.
  'pagination.next': 'Next',
  // Status next to the buttons: {n} is the current page, {total} the number of pages.
  'pagination.status': 'Page {n} of {total}',
  // Placeholder while a screen loads the data. Read by the screen reader. A short sentence.
  'loading.text': 'Loading…',
  // Name of the main navigation of the application (sidebar). Read by the screen reader.
  'navigation.main': 'Main navigation',
  // Name of the session area in the top bar (avatar, name, Sign in or Sign out). Read by the screen reader.
  'session.area': 'Account',
  // Top bar button to enter the application. A verb.
  'session.signIn': 'Sign in',
  // Top bar button to leave the application. A verb.
  'session.signOut': 'Sign out',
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

  'selection.all': 'Seleziona tutti',
  'selection.shipped': 'Includi gli ordini spediti',
  'selection.customers': 'Clienti da includere',

  'status.pending': 'Da confermare',
  'status.processing': 'In preparazione',
  'status.shipped': 'Spedito',

  'list.title': 'Ordini',
  'list.filters': 'Filtri',
  'list.section': 'Elenco',
  'list.search': "Cerca per cliente o numero d'ordine",
  'list.searchHint': 'Scrivi il nome del cliente o una parte del numero.',
  'list.status': 'Stato',
  'list.statusHint': 'Nessuna scelta: mostra tutti gli stati.',
  'list.statusEmpty': 'Nessuno stato trovato.',
  'list.caption': 'Ordini ({n})',
  'list.customerColumn': 'Cliente',
  'list.totalColumn': 'Totale',
  'list.openDetail': "{customer}: apri i dettagli dell'ordine {id}",
  'list.markShipped': 'Segna come spediti ({n})',
  'list.deleteSelected': 'Elimina i selezionati ({n})',
  'list.confirmTitle': "Confermi l'eliminazione?",
  'list.confirmText.one': "Verrà eliminato {n} ordine selezionato. L'azione non si può annullare.",
  'list.confirmText.other': "Verranno eliminati {n} ordini selezionati. L'azione non si può annullare.",
  'list.confirmDelete.one': 'Elimina {n} ordine',
  'list.confirmDelete.other': 'Elimina {n} ordini',
  'list.shipped.one': '{n} ordine segnato come spedito.',
  'list.shipped.other': '{n} ordini segnati come spediti.',
  'list.deleted.one': '{n} ordine eliminato.',
  'list.deleted.other': '{n} ordini eliminati.',
  'list.deleteFailed': "L'eliminazione non è riuscita. Controlla la connessione e riprova.",
  'list.results.one': '{n} ordine trovato.',
  'list.results.other': '{n} ordini trovati.',
  'list.emptyTitle': 'Nessun ordine corrisponde ai filtri',
  'list.emptyText': 'Cambia la ricerca o rimuovi gli stati scelti.',
  'list.clearFilters': 'Rimuovi i filtri',

  'detail.title': 'Dettaglio ordine',
  'detail.order': 'Ordine {id}',
  'detail.customer': 'Cliente: {customer}',
  'detail.status': 'Stato: {status}',
  'detail.total': 'Totale: {total}',
  'detail.close': 'Chiudi dettaglio',
  'detail.empty': 'Scegli un cliente dalla tabella per vederne il dettaglio.',
  'pagination.navigation': 'Paginazione',
  'pagination.previous': 'Precedente',
  'pagination.next': 'Successiva',
  'pagination.status': 'Pagina {n} di {total}',
  'loading.text': 'Caricamento in corso…',
  'navigation.main': 'Navigazione principale',
  'session.area': 'Account',
  'session.signIn': 'Accedi',
  'session.signOut': 'Esci',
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

  'selection.all': 'Alle auswählen',
  'selection.shipped': 'Versandte Bestellungen einschließen',
  'selection.customers': 'Einzubeziehende Kunden',

  'status.pending': 'Zu bestätigen',
  'status.processing': 'In Vorbereitung',
  'status.shipped': 'Versandt',

  'list.title': 'Bestellungen',
  'list.filters': 'Filter',
  'list.section': 'Liste',
  'list.search': 'Nach Kunde oder Bestellnummer suchen',
  'list.searchHint': 'Geben Sie den Kundennamen oder einen Teil der Nummer ein.',
  'list.status': 'Status',
  'list.statusHint': 'Keine Auswahl: zeigt alle Status.',
  'list.statusEmpty': 'Kein Status gefunden.',
  'list.caption': 'Bestellungen ({n})',
  'list.customerColumn': 'Kunde',
  'list.totalColumn': 'Gesamt',
  'list.openDetail': '{customer}: Details der Bestellung {id} öffnen',
  'list.markShipped': 'Als versandt markieren ({n})',
  'list.deleteSelected': 'Ausgewählte löschen ({n})',
  'list.confirmTitle': 'Löschen bestätigen?',
  'list.confirmText.one': '{n} ausgewählte Bestellung wird gelöscht. Das lässt sich nicht rückgängig machen.',
  'list.confirmText.other': '{n} ausgewählte Bestellungen werden gelöscht. Das lässt sich nicht rückgängig machen.',
  'list.confirmDelete.one': '{n} Bestellung löschen',
  'list.confirmDelete.other': '{n} Bestellungen löschen',
  'list.shipped.one': '{n} Bestellung als versandt markiert.',
  'list.shipped.other': '{n} Bestellungen als versandt markiert.',
  'list.deleted.one': '{n} Bestellung gelöscht.',
  'list.deleted.other': '{n} Bestellungen gelöscht.',
  'list.deleteFailed': 'Das Löschen ist fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
  'list.results.one': '{n} Bestellung gefunden.',
  'list.results.other': '{n} Bestellungen gefunden.',
  'list.emptyTitle': 'Keine Bestellung entspricht den Filtern',
  'list.emptyText': 'Ändern Sie die Suche oder entfernen Sie die gewählten Status.',
  'list.clearFilters': 'Filter entfernen',

  'detail.title': 'Bestelldetails',
  'detail.order': 'Bestellung {id}',
  'detail.customer': 'Kunde: {customer}',
  'detail.status': 'Status: {status}',
  'detail.total': 'Gesamt: {total}',
  'detail.close': 'Details schließen',
  'detail.empty': 'Wählen Sie einen Kunden in der Tabelle, um die Details zu sehen.',
  'pagination.navigation': 'Seitennummerierung',
  'pagination.previous': 'Zurück',
  'pagination.next': 'Weiter',
  'pagination.status': 'Seite {n} von {total}',
  'loading.text': 'Wird geladen …',
  'navigation.main': 'Hauptnavigation',
  'session.area': 'Konto',
  'session.signIn': 'Anmelden',
  'session.signOut': 'Abmelden',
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

  'selection.all': 'Seleccionar todos',
  'selection.shipped': 'Incluir los pedidos enviados',
  'selection.customers': 'Clientes que incluir',

  'status.pending': 'Pendiente',
  'status.processing': 'En preparación',
  'status.shipped': 'Enviado',

  'list.title': 'Pedidos',
  'list.filters': 'Filtros',
  'list.section': 'Lista',
  'list.search': 'Buscar por cliente o número de pedido',
  'list.searchHint': 'Escribe el nombre del cliente o una parte del número.',
  'list.status': 'Estado',
  'list.statusHint': 'Ninguna selección: muestra todos los estados.',
  'list.statusEmpty': 'No se ha encontrado ningún estado.',
  'list.caption': 'Pedidos ({n})',
  'list.customerColumn': 'Cliente',
  'list.totalColumn': 'Total',
  'list.openDetail': '{customer}: abrir los detalles del pedido {id}',
  'list.markShipped': 'Marcar como enviados ({n})',
  'list.deleteSelected': 'Eliminar los seleccionados ({n})',
  'list.confirmTitle': '¿Confirmas la eliminación?',
  'list.confirmText.one': 'Se eliminará {n} pedido seleccionado. Esta acción no se puede deshacer.',
  'list.confirmText.other': 'Se eliminarán {n} pedidos seleccionados. Esta acción no se puede deshacer.',
  'list.confirmDelete.one': 'Eliminar {n} pedido',
  'list.confirmDelete.other': 'Eliminar {n} pedidos',
  'list.shipped.one': '{n} pedido marcado como enviado.',
  'list.shipped.other': '{n} pedidos marcados como enviados.',
  'list.deleted.one': '{n} pedido eliminado.',
  'list.deleted.other': '{n} pedidos eliminados.',
  'list.deleteFailed': 'No se ha podido eliminar. Comprueba la conexión y vuelve a intentarlo.',
  'list.results.one': '{n} pedido encontrado.',
  'list.results.other': '{n} pedidos encontrados.',
  'list.emptyTitle': 'Ningún pedido coincide con los filtros',
  'list.emptyText': 'Cambia la búsqueda o quita los estados elegidos.',
  'list.clearFilters': 'Quitar los filtros',

  'detail.title': 'Detalle del pedido',
  'detail.order': 'Pedido {id}',
  'detail.customer': 'Cliente: {customer}',
  'detail.status': 'Estado: {status}',
  'detail.total': 'Total: {total}',
  'detail.close': 'Cerrar detalle',
  'detail.empty': 'Elige un cliente de la tabla para ver su detalle.',
  'pagination.navigation': 'Paginación',
  'pagination.previous': 'Anterior',
  'pagination.next': 'Siguiente',
  'pagination.status': 'Página {n} de {total}',
  'loading.text': 'Cargando…',
  'navigation.main': 'Navegación principal',
  'session.area': 'Cuenta',
  'session.signIn': 'Iniciar sesión',
  'session.signOut': 'Cerrar sesión',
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

  'selection.all': 'Tout sélectionner',
  'selection.shipped': 'Inclure les commandes expédiées',
  'selection.customers': 'Clients à inclure',

  'status.pending': 'En attente',
  'status.processing': 'En préparation',
  'status.shipped': 'Expédiée',

  'list.title': 'Commandes',
  'list.filters': 'Filtres',
  'list.section': 'Liste',
  'list.search': 'Rechercher par client ou numéro de commande',
  'list.searchHint': 'Saisissez le nom du client ou une partie du numéro.',
  'list.status': 'Statut',
  'list.statusHint': 'Aucune sélection : affiche tous les statuts.',
  'list.statusEmpty': 'Aucun statut trouvé.',
  'list.caption': 'Commandes ({n})',
  'list.customerColumn': 'Client',
  'list.totalColumn': 'Total',
  'list.openDetail': '{customer} : ouvrir les détails de la commande {id}',
  'list.markShipped': 'Marquer comme expédiées ({n})',
  'list.deleteSelected': 'Supprimer la sélection ({n})',
  'list.confirmTitle': 'Confirmez-vous la suppression ?',
  'list.confirmText.one': '{n} commande sélectionnée sera supprimée. Cette action ne peut pas être annulée.',
  'list.confirmText.other': '{n} commandes sélectionnées seront supprimées. Cette action ne peut pas être annulée.',
  'list.confirmDelete.one': 'Supprimer {n} commande',
  'list.confirmDelete.other': 'Supprimer {n} commandes',
  'list.shipped.one': '{n} commande marquée comme expédiée.',
  'list.shipped.other': '{n} commandes marquées comme expédiées.',
  'list.deleted.one': '{n} commande supprimée.',
  'list.deleted.other': '{n} commandes supprimées.',
  'list.deleteFailed': 'La suppression a échoué. Vérifiez votre connexion et réessayez.',
  'list.results.one': '{n} commande trouvée.',
  'list.results.other': '{n} commandes trouvées.',
  'list.emptyTitle': 'Aucune commande ne correspond aux filtres',
  'list.emptyText': 'Modifiez la recherche ou retirez les statuts choisis.',
  'list.clearFilters': 'Effacer les filtres',

  'detail.title': 'Détail de la commande',
  'detail.order': 'Commande {id}',
  'detail.customer': 'Client : {customer}',
  'detail.status': 'Statut : {status}',
  'detail.total': 'Total : {total}',
  'detail.close': 'Fermer le détail',
  'detail.empty': 'Choisissez un client dans le tableau pour en voir le détail.',
  'pagination.navigation': 'Pagination',
  'pagination.previous': 'Précédent',
  'pagination.next': 'Suivant',
  'pagination.status': 'Page {n} sur {total}',
  'loading.text': 'Chargement…',
  'navigation.main': 'Navigation principale',
  'session.area': 'Compte',
  'session.signIn': 'Se connecter',
  'session.signOut': 'Se déconnecter',
};
