<!--
Niveau : intermédiaire
Dépendances : chapitres 8 et 9
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 10 : traductions et localisation

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez sortir les textes du code avec des clés et des dictionnaires, gérer les pluriels et les formats, et traduire les clés manquantes avec l'IA sous votre contrôle.

Une application d'entreprise parle presque toujours plusieurs langues. Traduire, ce n'est pas seulement remplacer des mots : la longueur des textes change, et aussi les pluriels, les formats des dates et des nombres, et parfois le sens de lecture. Ce chapitre prépare le design system à tout cela, et automatise les traductions avec l'IA.

Version du design system : `design-system/chapter-10/`.

## Traduire et localiser

Trois mots s'emploient comme s'ils désignaient la même chose, et ce n'est pas le cas :

- **Internationalisation** : préparer le code pour qu'il puisse parler plusieurs langues. On l'abrège en **i18n** : le *i*, les 18 lettres au milieu du mot anglais *internationalization*, le *n*. C'est un travail de développeur, et il se fait une fois : il concerne la structure, pas les mots.
- **Localisation** (**l10n**, de *localization*) : adapter le produit à un marché. Elle comprend la traduction, mais aussi les devises, les formats, les unités de mesure, les textes juridiques du pays, et les images et les couleurs qui ailleurs veulent dire autre chose.
- **Traduction** : écrire dans une autre langue les phrases qui existent déjà. C'est la partie la plus visible, et la moins risquée si la structure a été bien préparée.

L'ordre compte. Sans internationalisation, chaque localisation est une copie du code. Avec une internationalisation bien faite, ajouter une langue revient à ajouter un fichier.

### Ce que couvre l'i18n

Internationaliser ne veut pas seulement dire "sortir les textes du code". Cela représente six choses, et ce chapitre les aborde toutes :

1. **Les textes** : hors du code, dans un fichier par langue.
2. **Les variables et les pluriels** : "1 commande" et "3 commandes" sont la même phrase, avec des règles qui changent d'une langue à l'autre.
3. **Les formats** : dates, nombres, devises, unités. `13/12/2026` en Italie s'écrit `12/13/2026` aux États-Unis.
4. **Le tri et la recherche** : l'ordre alphabétique n'est pas le même partout.
5. **L'espace** : les textes traduits sont plus longs ou plus courts, et la mise en page doit tenir.
6. **Le sens de lecture** : certaines langues se lisent de droite à gauche.

### Une langue a un code

Chaque langue est identifiée par un code standard, le même que celui de l'attribut HTML `lang` (le standard s'appelle BCP 47). Le code a une partie obligatoire et une partie facultative :

- `it`, `en`, `de` : la langue seule.
- `it-CH`, `en-GB`, `de-CH` : la langue et le pays. Le pays ne change pas les mots, ou les change peu, mais il change les formats : le même montant en euros s'écrit `1.120,00 €` en `de` et `EUR 1'120.00` en `de-CH` (avec l'apostrophe du clavier dans les données Unicode récentes, avec l'apostrophe typographique `’` dans les données antérieures : le chapitre 11 raconte ce changement) ; la même date s'écrit `13/12/26` en `it` et `12/13/26` en `en-US`.

Le couple langue et pays s'appelle une ***locale***. C'est le mot que l'on rencontre dans toutes les bibliothèques : `locale="it"`, `lng: 'de'`. Ce chapitre utilise cinq codes sans pays, `en`, `it`, `de`, `es` et `fr` : ils suffisent tant que le produit n'a pas à distinguer, par exemple, l'Allemagne de la Suisse.

### Les pièces d'un système d'i18n

Tous les systèmes d'internationalisation, du plus petit à la bibliothèque la plus complète, ont les quatre mêmes pièces :

![Les quatre pièces : langue courante, catalogue des messages, fonction de traduction, format. En dessous, le nom de chaque pièce dans le dépôt, dans i18next et dans react-intl](images/10-01-i18n-system-pieces.svg)

*Figure 10.1 : les quatre pièces de tout système d'i18n, avec leur nom dans le dépôt, dans i18next et dans react-intl.*

- **La langue courante.** Une valeur unique pour toute l'application, que chaque composant peut lire. Sa provenance est un choix de produit : la préférence enregistrée par l'utilisateur, puis la langue du navigateur (`navigator.languages`), puis une langue de repli (fallback).
- **Le catalogue des messages.** Un dictionnaire par langue : à chaque clé correspond un texte. Ici, on l'appelle *dictionnaire* ; les bibliothèques l'appellent *messages*, *resources* ou *catalog*.
- **La fonction de traduction.** Par convention, elle s'appelle `t()`. Elle reçoit une clé et les variables, cherche le texte dans le dictionnaire de la langue courante et remplace les variables.
- **Le format.** Les règles qui dépendent de la langue : quelle forme du pluriel utiliser, comment écrire un nombre ou une date. On ne les écrit pas à la main : c'est le navigateur qui les fournit, avec l'API `Intl`.

Deux pièces de plus apparaissent quand le produit grandit. La **langue de repli** : si une clé manque en `de-CH`, le système essaie `de`, puis la langue source, au lieu d'afficher un trou. Et le **chargement à la demande** : avec vingt langues, on n'envoie pas vingt dictionnaires au navigateur, seulement celui qui sert.

### Design system et application

Le design system couvre la partie qui se répète sur chaque écran : les composants, leurs textes par défaut, les formats. L'application couvre les textes du produit : "Commande expédiée", "Le paiement a été refusé". La frontière compte, parce qu'elle décide où vit chaque texte.

Il vaut mieux y penser maintenant, et pas quand le produit est terminé. Un texte écrit dans un composant, quand le produit a déjà cent écrans, doit être cherché à la main dans cent fichiers. Une structure à base de clés coûte peu au début, et beaucoup plus à refaire à la fin.

## Aucun texte dans le code : seulement des clés

Dans les chapitres précédents, les textes étaient dans les fichiers : `<button>Save</button>`, `label="Email"`, `<p>Open orders: 3</p>`. Le code connaissait les mots. Pour traduire, il fallait les chercher un par un.

La méthode est différente. Le code connaît une **clé**, un nom qui dit à quoi sert le texte. Les textes sont dans un fichier à part, un par langue :

![À gauche, le texte écrit dans le code ; à droite, la clé et trois dictionnaires avec sa traduction](images/10-02-keys-outside-code.svg)

*Figure 10.2 : le code ne connaît que la clé ; les textes sont dans un dictionnaire par langue, avec les mêmes clés.*

Le fichier anglais est la langue source : c'est le seul qu'une personne écrit à la main. Les autres langues ont les mêmes clés. Dans ce dépôt, le fichier est `src/i18n/messages.ts` :

```ts
export const en = {
  'action.save': 'Save',
  'field.email': 'Email',
  'orders.one': '{n} open order',
  'orders.other': '{n} open orders',
};

export type Messages = typeof en;

export const it: Dictionary = {
  'action.save': 'Salva',
  'field.email': 'Email',
  'orders.one': '{n} ordine aperto',
  'orders.other': '{n} ordini aperti',
};
```

Deux détails comptent :

- **Le nom dit le rôle, pas le contenu.** `action.save` reste valable même si demain le bouton dit "Confirmer". `button.save-now` vieillit avec le texte. C'est le même principe que pour les tokens du chapitre 2 : `--color-action-primary` dit à quoi il sert, pas de quelle couleur il est.
- **Le type protège les clés.** `Messages` est le type du dictionnaire anglais. Les autres dictionnaires sont déclarés avec le type `Dictionary`, construit sur les clés de l'anglais : s'il manque une clé, ou si un dictionnaire en a une que l'anglais n'a pas, le compilateur s'arrête. Une clé qui n'existe pas ne compile pas, comme une variante de `Button` qui n'existe pas. Dans le vrai fichier, le type a une seule exception, pour les pluriels des autres langues : la section sur les pluriels l'explique.

Ce mécanisme est écrit à la main, en quelques dizaines de lignes : un dictionnaire par langue, une fonction `t()`, un contexte React avec la langue courante. Les vraies applications utilisent en général une bibliothèque, et la section "Les bibliothèques d'i18n", plus loin, les présente et explique pourquoi aucune n'a été ajoutée ici.

La fonction `t()` est le cœur du mécanisme. Elle reçoit une clé et renvoie le texte dans la langue courante, avec les variables remplacées :

```ts
const { t } = useTranslator();
t('action.save');                       // "Save" in English, "Salva" in Italian
t('field.emailError');                  // "The @ is missing from the address." (or the translation)
```

La langue courante vient du `LanguageProvider`, qui enveloppe l'application ou, dans Storybook, chaque story :

```tsx
<LanguageProvider language="de">
  <App />
</LanguageProvider>
```

Le composant ne sait pas dans quelle langue il parle. Il reçoit le texte déjà traduit, comme il reçoit `label` aujourd'hui.

Le mécanisme du dépôt n'a pas de langue de repli, et ce n'est pas un oubli : le type `Dictionary` oblige chaque langue à avoir toutes les clés, donc une clé manquante est une erreur signalée par le compilateur, et non un trou à combler pendant que l'application tourne.

## Les bibliothèques d'i18n

Écrire le mécanisme à la main aide à le comprendre. Dans un produit, on utilise presque toujours une bibliothèque, parce que les cas difficiles (vingt langues, dictionnaires chargés à la demande, phrases avec un lien à l'intérieur) sont déjà résolus. Les deux plus répandues dans le monde React sont i18next et FormatJS. Elles ont les quatre mêmes pièces que la figure précédente, avec des noms et des choix différents.

### i18next et react-i18next

**i18next** est une bibliothèque JavaScript générique : elle ne sait rien de React, et elle fonctionne aussi sur un serveur ou dans une application sans framework. **react-i18next** est la pièce qui la relie à React : elle fournit le hook `useTranslation()` et fait redessiner les composants quand la langue change. On les installe ensemble.

La configuration se fait une fois, au démarrage :

```ts
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

i18next.use(initReactI18next).init({
  lng: 'en',                 // current language
  fallbackLng: 'en',         // fallback language, if a key is missing
  keySeparator: false,       // our keys have a dot in the name
  interpolation: { escapeValue: false },   // React already protects from HTML
  resources: {
    en: { translation: { 'action.save': 'Save', orders_one: '{{count}} open order', orders_other: '{{count}} open orders' } },
    it: { translation: { 'action.save': 'Salva', orders_one: '{{count}} ordine aperto', orders_other: '{{count}} ordini aperti' } },
  },
});
```

Et dans les composants, on l'utilise ainsi :

```tsx
import { useTranslation } from 'react-i18next';

function Summary({ n }: { n: number }) {
  const { t, i18n } = useTranslation();
  return (
    <>
      <p>{t('orders', { count: n })}</p>
      <Button onClick={() => i18n.changeLanguage('it')}>{t('action.save')}</Button>
    </>
  );
}
```

Ce qu'il faut savoir :

- **Les variables s'écrivent avec deux accolades**, `{{count}}`, et non une.
- **Le pluriel est un suffixe de la clé.** Vous demandez `t('orders', { count: 3 })` et la bibliothèque cherche `orders_one` ou `orders_other`, en choisissant avec les mêmes règles que `Intl.PluralRules`. C'est le schéma que nous avons copié dans le dépôt avec `.one` et `.other`.
- **Le point dans les clés a un sens.** Pour i18next, `action.save` veut dire "l'entrée `save` dans l'objet `action`". Si les clés sont plates, comme celles du dépôt, on désactive ce comportement avec `keySeparator: false` ; sinon, on écrit le dictionnaire sous forme d'objets imbriqués.
- **Les namespaces** divisent le dictionnaire en plusieurs fichiers (`common`, `orders`, `invoices`), à charger seulement là où ils servent.
- **Les plugins** ajoutent les pièces facultatives : `i18next-browser-languagedetector` choisit la langue initiale à partir du navigateur, `i18next-http-backend` télécharge les dictionnaires à la demande, `i18next-icu` lit les messages au format ICU.
- **Le composant `Trans`** traduit les phrases qui contiennent des éléments, par exemple un lien au milieu du texte, sans les découper en trois clés.
- **Les types** se branchent en déclarant le dictionnaire source dans le type `CustomTypeOptions` de la bibliothèque : à partir de là, `t('action.svae')` ne compile pas, comme avec le type `MessageKey` du dépôt.

C'est le choix le plus courant quand on a besoin de souplesse : beaucoup de plugins, beaucoup de frameworks, beaucoup de documentation.

### FormatJS et react-intl

**FormatJS** est une famille de bibliothèques construites autour des standards : le format de messages ICU et l'API `Intl`. **react-intl** est sa partie pour React.

La principale différence est le format du message. Avec FormatJS, le pluriel n'est pas dans deux clés : il est dans le texte, écrit avec la syntaxe ICU.

```tsx
import { FormattedMessage, IntlProvider, useIntl } from 'react-intl';

const en = {
  'action.save': 'Save',
  'orders': '{n, plural, one {# open order} other {# open orders}}',
};

function Summary({ n }: { n: number }) {
  const intl = useIntl();
  return (
    <>
      <p><FormattedMessage id="orders" values={{ n }} /></p>
      <Button>{intl.formatMessage({ id: 'action.save' })}</Button>
    </>
  );
}

<IntlProvider locale="en" defaultLocale="en" messages={en}>
  <Summary n={3} />
</IntlProvider>
```

Ce qu'il faut savoir :

- **`IntlProvider`** est l'équivalent du `LanguageProvider` du dépôt : il reçoit la *locale* et le dictionnaire de cette langue. Pour changer de langue, on change les deux propriétés.
- **Deux façons de traduire** : le composant `<FormattedMessage>` dans le JSX, et la fonction `intl.formatMessage()` là où il faut une chaîne, par exemple pour un `aria-label` ou pour la propriété `label` d'un `Input`.
- **Le traducteur voit la phrase entière.** Avec ICU, toutes les formes du pluriel sont dans un seul texte : la personne qui traduit en polonais ajoute les formes dont sa langue a besoin sans toucher au code.
- **Des composants pour les formats** : `<FormattedNumber>`, `<FormattedDate>`, `<FormattedRelativeTime>` sont des enveloppes autour d'`Intl`.
- **L'extraction des messages.** Le texte source peut s'écrire à côté de la clé, dans le code (`defaultMessage`), et un outil en ligne de commande l'extrait dans un fichier pour les traducteurs. C'est pratique, mais c'est l'opposé de la règle du dépôt : ici, le texte ne vit que dans le dictionnaire.

C'est le choix naturel quand les traductions passent par une agence ou par une plateforme de traduction : ICU est le format que ces outils connaissent.

### Les autres

- **Lingui** : des messages ICU comme FormatJS, mais écrits dans le code avec des macros (`<Trans>Save</Trans>`) et extraits dans des catalogues. Les catalogues sont compilés avant la publication, et la partie qui arrive au navigateur est petite.
- **Les bibliothèques des frameworks** : si vous utilisez Next.js, vous trouvez `next-intl`, qui ajoute à ces mêmes concepts les adresses par langue (`/en/orders`, `/de/bestellungen`) et la traduction côté serveur.
- **MessageFormat 2** : la nouvelle version du standard Unicode pour les messages, conçue pour remplacer la syntaxe ICU. Il existe une proposition pour l'intégrer au langage sous le nom `Intl.MessageFormat`, mais les navigateurs ne l'offrent pas encore. Pour l'instant, c'est une chose à connaître, pas à utiliser.

### Comparaison

| | Le mécanisme du dépôt | i18next + react-i18next | FormatJS (react-intl) |
|---|---|---|---|
| Variable | `{n}` | `{{count}}` | `{n}` |
| Pluriel | deux clés : `orders.one`, `orders.other` | deux clés : `orders_one`, `orders_other` | un message ICU |
| Qui choisit la forme | `Intl.PluralRules` | `Intl.PluralRules` | `Intl.PluralRules` |
| Langue courante | `LanguageProvider` | `i18n.changeLanguage()` | `IntlProvider locale` |
| Traduction | `useTranslator()` : `t()` | `useTranslation()` : `t()` | `useIntl()` : `formatMessage()` |
| Langue de repli | non : les clés manquantes ne compilent pas | oui, `fallbackLng` | en partie : `defaultMessage`, le texte source écrit à côté de la clé |
| Dictionnaires à la demande | non | oui, avec un plugin | oui, c'est l'application qui les charge |
| Clés contrôlées par les types | oui, type `MessageKey` | oui, à configurer | oui, à configurer |
| Dates et nombres | `Intl` directement | `Intl` directement, ou formats dans les messages | composants et fonctions sur `Intl` |

*Tableau 10.1 : le mécanisme du livre comparé à i18next et à FormatJS.*

La ligne "qui choisit la forme" est la plus instructive : en dessous, toutes utilisent le navigateur. Les bibliothèques ne contiennent pas les règles des langues ; elles organisent les dictionnaires et appellent `Intl`.

### Pourquoi aucune bibliothèque ici, et quand en ajouter une

Ce dépôt n'en ajoute aucune, pour deux raisons. La règle 7 de `CLAUDE.md` demande une confirmation pour chaque nouvelle dépendance. Et avec cinq langues et une douzaine de clés, le mécanisme écrit à la main suffit, et il se lit en une page.

Les signes qu'il est temps de passer à une bibliothèque :

- les langues ne tiennent plus dans un seul fichier, et doivent être chargées à la demande ;
- vous avez besoin de phrases avec des éléments à l'intérieur (un lien, du texte en gras) ;
- les traductions sont faites par quelqu'un d'extérieur à l'équipe, avec ses propres outils et ses propres formats ;
- vous avez besoin d'une langue de repli, parce que les traductions arrivent après la mise en production.

Le passage coûte peu si les règles de ce chapitre ont été respectées. Les clés restent les mêmes, les dictionnaires changent peu (les accolades des variables, les noms des clés de pluriel), et `useTranslator()` devient `useTranslation()` ou `useIntl()`. Les composants du design system ne changent pas du tout, parce qu'ils reçoivent des textes déjà traduits : c'est l'avantage de ne pas avoir mis la traduction dans les composants.

## Les textes dans les composants

Un design system a ses propres textes, qui ne viennent pas de la page. La `ComboBox` affiche "No results." quand la recherche ne trouve rien. Les pastilles des choix ont un bouton de suppression avec le libellé "Remove France", lu par les lecteurs d'écran. Les valeurs `aria-label` sont aussi des textes, et elles doivent être traduites autant que le reste.

Il y a deux façons de gérer ces textes :

1. **Le texte arrive comme propriété.** C'est la voie de `Button` et d'`Input` : le libellé, le texte d'aide et l'erreur sont passés par qui utilise le composant, déjà traduits. Le composant ne change pas, et le même `Input` sert dans toutes les langues.
2. **Le design system fournit des messages par défaut, à remplacer.** C'est la voie de la `ComboBox` : si la propriété `emptyMessage` manque, le texte par défaut apparaît. C'est pratique, mais le texte par défaut est écrit en anglais dans le composant. Un texte par défaut est un texte dans le code, même s'il est fait pour être changé.

La `ComboBox` du dépôt a des textes écrits dans le composant : le message par défaut "No results.", et les libellés "Remove …" et "… selected". Le dépôt les laisse ainsi, pour une raison précise : la règle 10 de `CLAUDE.md` interdit d'ajouter des propriétés aux composants sans demander. La bonne tâche est de signaler le problème et de proposer la modification, comme dans l'exercice du chapitre 9. La proposition consiste à passer les libellés comme propriétés, avec une valeur par défaut dans la langue source documentée comme telle, et à ajouter les clés au dictionnaire.

Dans les stories de `Button` et d'`Input`, en revanche, les textes sont déjà des clés. `Button.stories.tsx` n'écrit pas "Save" : il écrit `messageKey: 'action.save'`, et un petit wrapper traduit la clé et passe le texte au `Button` :

```tsx
function TranslatedButton({ messageKey, variant, disabled, iconOnly }: TranslatedArgs) {
  const { t } = useTranslator();
  if (iconOnly) {
    return (
      <Button variant={variant} disabled={disabled} iconOnly aria-label={t(messageKey)}>
        <span aria-hidden="true">×</span>
      </Button>
    );
  }
  return <Button variant={variant} disabled={disabled}>{t(messageKey)}</Button>;
}
```

Avec `iconOnly`, la clé ne devient pas un texte visible mais l'`aria-label` : le nom que lit le lecteur d'écran est traduit comme tout le reste.

Le même schéma s'applique à `Input.stories.tsx`, avec le libellé, le texte d'aide et l'erreur. Le composant `Button` et le composant `Input` restent les mêmes qu'avant : ils ne reçoivent rien de nouveau.

Le wrapper a un coût, et il faut le dire. Dans le fichier de la story, `component` n'est plus `Button` : c'est `TranslatedButton`. Le panneau Controls affiche donc les arguments du wrapper, `messageKey` et son propre `iconOnly`, et non les vraies propriétés du composant, `children` et `iconOnly`. Qui ouvre la story pour apprendre à utiliser `Button` doit lire le wrapper, ou le README du composant. C'est un compromis acceptable dans un catalogue qui sert à vérifier les langues ; dans un catalogue qui sert surtout de documentation, il vaudrait mieux garder `component: Button` et traduire dans la fonction `render` de la story.

Les stories de `Card`, `Grid`, `Table` et `ComboBox`, elles, restent en anglais : leurs textes sont des données d'exemple (noms de clients, pays, statuts de commande), et les convertir toutes aurait rempli le dictionnaire de clés qui n'apprennent rien de nouveau. Avec le sélecteur sur Deutsch, elles affichent toujours "Recent orders" et "Edit". Ce n'est pas un oubli caché : la règle 12 de `CLAUDE.md` renvoie à la dette `texts` de `docs/debts.md` (le registre des dettes naît au chapitre 18), qui liste ces fichiers comme non encore convertis, pour qu'un assistant d'IA sache que les textes fixes qu'il y trouve ne sont pas un modèle à copier.

Les messages d'erreur des champs, déjà vus au chapitre 3, se traitent de la même façon. "The @ is missing from the address." est un texte du produit, pas du composant : le composant affiche l'erreur qu'il reçoit, et qui écrit la page choisit la clé, `field.emailError`, et la traduction.

## Pluriels, variables et formats

### Ne pas concaténer les chaînes

Le texte "You have 3 open orders" (vous avez 3 commandes en cours) s'écrit souvent ainsi :

```ts
'You have ' + n + ' open orders'   // wrong
```

Cela fonctionne en anglais, mais pas dans d'autres langues. En allemand, le verbe va à la fin de la phrase ; en japonais, l'ordre des mots est différent ; en polonais, les noms changent de forme avec le nombre de façon plus compliquée qu'en anglais. Un texte avec une variable doit s'écrire comme une seule phrase avec un emplacement réservé :

```ts
'orders.other': '{n} open orders'
```

Le code remplace `{n}`, et la phrase reste entière : le traducteur peut déplacer la variable là où la langue la veut.

### Pluriels

Le pluriel, ce n'est pas "un" ou "plus d'un". Le standard Unicode prévoit six catégories : `zero`, `one`, `two`, `few`, `many`, `other`. Chaque langue en utilise certaines :

| Langue | Catégories | Exemple |
|---|---|---|
| Anglais, allemand | `one`, `other` | 1 order, 3 orders |
| Italien | `one`, `many`, `other` | 1 ordine, 3 ordini ; `many` seulement pour les millions ronds |
| Russe, polonais | `one`, `few`, `many`, `other` | en russe, 1 est `one`, 3 est `few`, 5 est `many` |
| Arabe | les six | |
| Japonais | seulement `other` | pas de pluriel |

*Tableau 10.2 : catégories du pluriel dans quelques langues.*

`other` existe dans toutes les langues : c'est la forme de repli. Attention aux noms : `one` ne veut pas dire "le nombre 1". En russe, 21 est aussi `one`, et en italien 0 est `other` ("0 ordini"). En français, au contraire, 0 est `one` ("0 commande") : la langue de ce livre contredit elle aussi l'idée que `one` désigne le nombre 1. Si le zéro demande une phrase différente, comme "Aucune commande en cours", c'est une clé à part, que la page choisit avec `n === 0` : c'est l'équivalent de `=0` dans le format de messages ICU.

Ces règles ne s'écrivent pas à la main. Le navigateur les connaît, et on les interroge avec `Intl.PluralRules` :

```ts
new Intl.PluralRules('it').select(1);   // "one"
new Intl.PluralRules('it').select(0);   // "other"
new Intl.PluralRules('ru').select(3);   // "few"
```

Le format le plus répandu pour écrire des messages avec des pluriels est **ICU MessageFormat** (ICU veut dire *International Components for Unicode*). Il met toutes les formes dans un seul texte ; `#` est le nombre, déjà formaté :

```text
{n, plural, one {# open order} other {# open orders}}
```

Le même format gère les choix qui ne dépendent pas d'un nombre, avec `select`. Il sert pour le genre, et en général pour toute phrase qui change selon une valeur. L'exemple est en français, parce que le "Welcome" anglais ne change pas avec le genre : *Vous êtes la bienvenue* est la forme féminine, *Vous êtes le bienvenu* la masculine, et *Nous vous souhaitons la bienvenue* évite le choix :

```text
{gender, select, female {Vous êtes la bienvenue} male {Vous êtes le bienvenu} other {Nous vous souhaitons la bienvenue}}
```

Ici aussi il y a `other`, et il est obligatoire : c'est le texte pour le cas où la valeur n'est pas connue. Souvent, la meilleure solution est d'écrire la phrase de façon à ne pas avoir besoin du genre.

Dans le dépôt, le format est plus simple : deux clés, `.one` et `.other`, et le navigateur choisit la forme avec `Intl.PluralRules`. C'est la même logique, avec moins de syntaxe à apprendre :

```ts
export function plural(base: PluralKey, n: number): string {
  const category = new Intl.PluralRules(language).select(n);   // 'one' or 'other'
  // ...chooses base.one or base.other and replaces {n}
}
```

Si la forme demandée par le navigateur n'est pas dans le dictionnaire, `plural()` utilise `.other`. Cela arrive en italien avec un million, que le navigateur classe comme `many` : le dépôt n'a pas `orders.many`, et le texte italien est "1.000.000 ordini aperti". C'est acceptable, pas parfait : la catégorie `many` existe justement parce que l'italien soigné écrit "1.000.000 di ordini aperti", avec une préposition devant le nom. Le français a la même catégorie, pour la même raison : on écrit "1 000 000 de commandes". Qui a vraiment des nombres de cette taille ajoute la clé `orders.many` au dictionnaire de sa langue.

Ici, le type `Dictionary` montre une limite. Le russe a besoin de `orders.few` et `orders.many`, que l'anglais n'a pas, et un type qui exige "les mêmes clés que l'anglais, et aucune autre" les refuserait. C'est pourquoi, dans le vrai fichier, le type a une exception écrite exprès :

```ts
export type Messages = typeof en;   // the keys are decided by English

// All the English keys, required, plus the plural forms of other languages, optional.
export type Dictionary = Messages & { [K in `${PluralBase}.${'zero' | 'two' | 'few' | 'many'}`]?: string };
```

`PluralBase` est la liste des noms qui ont une forme `.other` : aujourd'hui seulement `orders`. Un dictionnaire russe peut donc avoir `orders.few` et `orders.many`, mais pas n'importe quelle clé en plus. Le code de `plural()` ne change pas, et le script de vérification compare les variables de ces formes avec celles de `orders.other`.

### Dates, nombres, devises

Les dates et les nombres ne s'écrivent pas à la main : on les formate avec **`Intl`**. C'est l'API d'internationalisation du langage JavaScript : elle est déjà dans le navigateur et dans Node, et il n'y a rien à installer. Les données qu'elle utilise (noms des mois, séparateurs, symboles des devises, règles des pluriels) viennent d'un référentiel public maintenu par le consortium Unicode, le CLDR, celui-là même qu'utilisent les systèmes d'exploitation. C'est pourquoi le format qu'elle produit est celui que l'utilisateur voit dans le reste de son ordinateur.

On l'utilise toujours de la même façon : on crée un formateur avec la langue et les options, puis on lui passe la valeur.

```ts
new Intl.DateTimeFormat('de', { dateStyle: 'long' }).format(date);                 // "13. Dezember 2026"
new Intl.NumberFormat('it', { style: 'currency', currency: 'EUR' }).format(1120);  // "1120,00 €"
new Intl.NumberFormat('de', { style: 'currency', currency: 'EUR' }).format(1120);  // "1.120,00 €"
new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(1120); // "€1,120.00"
```

La devise et la langue sont deux choses distinctes : le montant reste en euros, ce qui change, c'est la façon de l'écrire. Et les détails surprennent : en italien, le séparateur des milliers n'apparaît qu'à partir de 10 000, comme le rappelle un commentaire dans l'application d'exemple. Ce sont des règles que l'on se trompe à écrire à la main.

Les formateurs disponibles :

| Formateur | Ce qu'il fait | Exemple en français |
|---|---|---|
| `Intl.DateTimeFormat` | dates et heures | `13 décembre 2026` |
| `Intl.NumberFormat` | nombres, devises, pourcentages, unités | `12,5 km` |
| `Intl.PluralRules` | catégorie du pluriel | `one`, `other` |
| `Intl.RelativeTimeFormat` | temps relatif | `hier`, `dans 3 jours` |
| `Intl.ListFormat` | listes dans une phrase | `Italie, France et Allemagne` |
| `Intl.Collator` | comparaison pour l'ordre alphabétique | |
| `Intl.DisplayNames` | noms de langues, de pays et de devises | `allemand` pour `de` |
| `Intl.Segmenter` | découpage du texte en mots et en caractères | |

*Tableau 10.3 : formateurs d'`Intl` avec un exemple en français.*

`Intl.ListFormat` mérite l'attention : la virgule et le "et" final sont des textes, et les écrire à la main avec `join(', ')` est une autre forme de concaténation.

La story `Translations/Formats` montre les trois choses dans la langue choisie : le pluriel, la date et le montant. Avec `n` à 1, elle affiche "1 open order", avec 3 "3 open orders", avec 0 la forme `other`. Les séparateurs changent d'une langue à l'autre, et c'est le navigateur qui les décide, pas le code du dépôt.

### Tri et recherche

L'ordre alphabétique dépend lui aussi de la langue. En suédois, *ä* vient après *z* : "apple, zebra, äpple". En allemand, *ä* se trie avec *a* : "apple, äpple, zebra". La recherche a le même problème : qui tape "ete" s'attend à trouver "été", et `Intl.Collator` avec l'option `sensitivity: 'base'` compare en ignorant les accents et les majuscules. Pour trier une liste, on utilise `localeCompare` avec la langue courante, ou `Intl.Collator(language)` quand les comparaisons sont nombreuses. Le tableau du dépôt trie avec `localeCompare`, mais la langue est fixe : `'en'`, écrit dans le composant. C'est un texte caché dans le code, comme les libellés de la combo box, et qui utilise le tableau en allemand trie selon les règles de l'anglais. Cela aussi passe par le contexte de la langue, et se corrige avec la même méthode.

## L'interface qui s'adapte

### Les textes s'allongent

La même phrase a des longueurs différentes selon les langues. L'allemand et le français dépassent souvent l'anglais de 20 ou 30 pour cent, et l'allemand peut doubler la longueur d'un mot composé. Une largeur fixe casse la mise en page dans la langue la plus longue :

![Des boutons à largeur fixe qui débordent du bord en allemand, et des boutons à largeur flexible qui s'adaptent au texte](images/10-03-text-length-three-languages.svg)

*Figure 10.3 : avec une largeur fixe, le texte allemand déborde du bouton ; avec une largeur flexible, le bouton suit le texte.*

La règle pratique est la suivante : la mise en page se conçoit autour du texte le plus long, pas du vôtre. Les boutons grandissent avec le texte, jusqu'à un maximum raisonnable. Les tableaux et les cartes n'ont pas de largeur fixe pour les libellés. Le cas `LongText` du `Button` existe justement pour cela : la story montre une phrase longue, et il faut la regarder dans chaque langue.

### Les langues de droite à gauche

L'arabe et l'hébreu se lisent de droite à gauche. Ce dépôt ne les prend pas en charge, mais le design system doit pouvoir le faire sans tout réécrire. Trois choses sont nécessaires :

- l'attribut `dir="rtl"` sur le conteneur, que le navigateur utilise pour inverser l'ordre de lecture ;
- les propriétés logiques de CSS à la place des propriétés physiques : `margin-inline-start` au lieu de `margin-left`, `padding-inline-end` au lieu de `padding-right` ;
- les utilitaires logiques de Tailwind, comme `ms-` et `me-`, qui suivent le sens de la langue.

Le CSS des composants est presque prêt : le tableau aligne avec `text-align: start` et `end`, pas avec `left` et `right`. Il reste un point physique, un `float: right` dans `combo-box.css`, à changer en `float: inline-end` le jour où une langue de droite à gauche sera nécessaire.

Les icônes demandent un choix. Une flèche "suivant" se retourne en arabe ; une horloge ou le symbole d'une vidéo, non. Une icône qui indique une direction se retourne ; une icône qui représente un objet réel, non.

### L'attribut lang

Le navigateur et le lecteur d'écran utilisent l'attribut `lang` pour choisir la prononciation et pour aller à la ligne en coupant les mots en syllabes, quand le CSS le demande avec `hyphens: auto`. Une page en anglais qui contient un texte en italien doit avoir `lang="it"` sur ce texte. Dans le dépôt, l'attribut est sur le conteneur de chaque story : le décorateur de `preview.tsx` le règle avec la langue choisie. Dans une vraie application, il se place sur l'élément `html` au changement de langue.

### La pseudo-localisation

Pour découvrir les problèmes de mise en page, inutile d'attendre les traductions. La **pseudo-localisation** est une fausse langue, générée par un programme à partir de la langue source : chaque lettre est remplacée par une lettre semblable avec un accent, le texte est allongé d'un tiers et placé entre crochets.

### Deux textes pseudo-localisés

```text
Save                 →  [Šàvé···]
3 open orders        →  [3 öþéñ öŕðéŕš······]
```

Le texte reste lisible pour les développeurs, et il montre trois défauts au premier coup d'œil :

- un texte **sans accents** est écrit dans le code et ne passe pas par le dictionnaire ;
- un texte **sans le crochet fermant** est tronqué par la mise en page ;
- une phrase avec des **crochets au milieu** a été construite en assemblant plusieurs morceaux.

Par convention, la fausse langue a le code `en-XA`, et il en existe une pour le sens de droite à gauche, `ar-XB`. Le dépôt ne l'a pas encore : l'ajouter au sélecteur de Storybook est le dernier exercice, à la fin du chapitre.

## Le sélecteur de langue dans Storybook

Au chapitre 9, la barre d'outils de Storybook avait déjà le sélecteur Viewport et l'arrière-plan. Elle a maintenant aussi la langue :

![La barre d'outils de Storybook avec le sélecteur Language ouvert : English, Italiano, Deutsch, Español, Français](images/10-04-storybook-language-selector.svg)

*Figure 10.4 : le sélecteur Language de la barre d'outils de Storybook change le texte de la story, pas le composant.*

Le sélecteur est une entrée `globalTypes` dans `.storybook/preview.tsx`. La valeur initiale se trouve dans `initialGlobals` : depuis Storybook 11, elle ne s'écrit plus sous la forme `defaultValue` dans `globalTypes`, une option que la version 11 a supprimée et que l'on trouve encore dans beaucoup d'exemples en ligne. La valeur choisie arrive à chaque story dans `context.globals.language`, et un décorateur la passe au `LanguageProvider` et règle `lang` sur le conteneur :

```tsx
initialGlobals: { language: 'en' },
globalTypes: {
  language: {
    toolbar: { title: 'Language', icon: 'globe', items: languages.map((l) => ({ value: l.code, title: l.name })) },
  },
},
decorators: [
  (Story, context) => {
    // If the value is not a supported language, English applies.
    const chosen = languages.find((l) => l.code === context.globals.language);
    const language: Language = chosen ? chosen.code : 'en';
    return (
      <LanguageProvider language={language}>
        <div lang={language}><Story /></div>
      </LanguageProvider>
    );
  },
],
```

L'avantage est que chaque story peut se voir dans chaque langue sans écrire une story par langue. Un lien comme `?globals=language:de` ouvre directement la version allemande, utile pour une vérification rapide ou pour un collègue qui veut voir le problème.

Justement parce que la valeur peut venir d'une adresse tapée à la main, le décorateur ne lui fait pas confiance : `?globals=language:pt`, avec une langue que le dépôt n'a pas, affiche la story en anglais. Sans ce contrôle, le traducteur chercherait un dictionnaire qui n'existe pas, et la story afficherait une erreur à la place du composant.

Une chose est à retenir : le sélecteur change la langue des textes, pas le composant. Si un texte n'est pas une clé, le sélecteur ne le change pas, et c'est le moyen le plus rapide de trouver un texte resté dans le code.

## Traductions automatiques avec l'IA

Traduire dix clés à la main est facile. En traduire mille, chaque fois qu'un écran change, ne l'est pas. Le flux proposé est le suivant :

![Le flux en cinq étapes : texte en anglais, clés manquantes, traduction avec l'IA, revue humaine, vérification](images/10-05-ai-translation-flow.svg)

*Figure 10.5 : le flux de traduction avec l'IA, du texte anglais à la vérification finale, avec la revue d'une personne.*

1. **On n'écrit que l'anglais.** Qui travaille sur l'écran ajoute les clés dans `messages.ts`, avec le nom qui dit le rôle.
2. **Un script trouve les clés manquantes.** `npm run check:i18n` compare les langues et signale ce qui manque en italien, en allemand, en espagnol ou en français.
3. **L'IA traduit les clés manquantes.** Mais pas toute seule : elle reçoit le glossaire et le contexte de chaque clé.
4. **Une personne relit.** Pour les textes juridiques, pour les messages d'erreur critiques et pour le ton.
5. **La vérification contrôle.** Les clés et les variables doivent correspondre.

### Le glossaire

Un produit a des termes qui ne se traduisent pas, ou qui se traduisent toujours de la même façon. "Order" doit être "Bestellung" partout, et non "Auftrag" sur un écran et "Bestellung" sur un autre. Le glossaire est une liste de termes avec leur traduction fixe. Dans le dépôt, c'est le fichier `src/i18n/glossary.md` :

```md
| English | Italiano | Deutsch | Español | Français | Note |
|---|---|---|---|---|---|
| Order | Ordine | Bestellung | Pedido | Commande | In German never "Auftrag" |
| Email | Email | E-Mail | Correo electrónico | E-mail | In English without a hyphen |
| Design system | Design system | Design system | Design system | Design system | Not translated |
```

Le même fichier indique le ton de chaque langue. L'anglais n'a pas de distinction entre tutoiement et vouvoiement, donc le fichier demande seulement des phrases courtes sans points d'exclamation. L'italien tutoie ("tu"), l'allemand vouvoie ("Sie"), l'espagnol tutoie ("tú") et le français vouvoie ("vous"). C'est un fichier, et non un morceau de prompt à recopier, pour deux raisons : le traducteur humain le lit aussi, et l'assistant le trouve tout seul, parce que `CLAUDE.md` le cite parmi les sources de vérité.

### Le contexte de chaque clé

Le traducteur, humain ou automatique, devine le sens à partir d'un seul mot. `Close` peut vouloir dire "fermer une fenêtre" (*Schließen*) ou "clôturer une commande" (*abschließen*). C'est pourquoi chaque clé a une description : où elle apparaît, qui la lit, quelle longueur elle peut avoir. La description est un commentaire au-dessus de la clé, dans le dictionnaire anglais. Dans `messages.ts`, elle s'écrit ainsi :

```ts
// Icon-only button: closes a panel or a window, not an order.
// The text becomes the aria-label: the screen reader reads it. At most 12 characters.
'action.close': 'Close',
```

### Variables et pluriels

La traduction doit conserver les variables. "You have {n} orders" peut devenir en allemand "Sie haben {n} offene Bestellungen", mais pas "Sie haben {name} offene Bestellungen" si la variable s'appelle `n`. La vérification automatique compare les variables de chaque clé, et le script `check:i18n` le fait pour chaque langue.

### Le prompt

Avec le glossaire et les commentaires dans le dépôt, la demande à l'assistant est courte. Elle n'a pas à répéter les règles : elle doit dire où elles se trouvent.

```text
J'ai ajouté la clé action.export en anglais dans src/i18n/messages.ts.
Ajoutez les traductions en italien, en allemand, en espagnol et en français, dans le même fichier.

- Utilisez les termes et le ton de src/i18n/glossary.md.
- Lisez le commentaire au-dessus de la clé : il dit où le texte apparaît et quelle longueur il peut avoir.
- Conservez les variables entre accolades, avec le même nom.
- Ne modifiez ni le texte anglais ni les autres clés.
- Si un terme du produit manque dans le glossaire, ne l'inventez pas : signalez-le.
- À la fin, exécutez npm run check:i18n et indiquez le résultat.
```

Les deux dernières lignes sont les plus utiles. L'avant-dernière transforme un doute en question, au lieu d'une traduction plausible et fausse. La dernière fait se terminer le travail par une preuve, et non par un "c'est fait".

### Un exemple du début à la fin

La clé de cet exemple n'est pas dans le dépôt : elle sert à montrer le flux. Dans le dictionnaire anglais, ajoutez un bouton qui exporte le tableau dans un format choisi par l'utilisateur :

```ts
// Button above the orders table. {format} is an acronym that is not translated: CSV, PDF.
'action.export': 'Export as {format}',
```

La vérification dit tout de suite ce qui manque, langue par langue :

```text
> npm run check:i18n

de: missing key "action.export"
es: missing key "action.export"
fr: missing key "action.export"
it: missing key "action.export"
```

Donnez le prompt à l'assistant. Une traduction allemande hâtive pourrait être celle-ci, avec la variable écrite comme un nom allemand, avec une majuscule :

```ts
'action.export': 'Als {Format} exportieren',
```

Le compilateur ne s'en aperçoit pas, parce que c'est une chaîne comme une autre. La vérification, si :

```text
de: different variables in "action.export" (en: {format}, de: {Format})
```

Une fois la variable corrigée, `Als {format} exportieren`, la vérification affiche de nouveau sa ligne sans erreur. Reste l'étape qu'aucun script ne fait : une personne qui parle allemand lit la phrase dans la story, avec le sélecteur sur Deutsch.

Un détail pratique : tant que les traductions manquent, `npm run typecheck` échoue aussi, parce que le type `Dictionary` exige la clé dans chaque langue. C'est voulu. `check:i18n` passe en premier dans la commande `check` justement parce que son message se lit plus facilement que celui du compilateur.

### Ce qu'il faut relire à la main

L'IA traduit bien les textes simples et répétitifs. Elle n'est pas fiable pour :

- les textes juridiques et les mentions sur la confidentialité, où un mot change le sens juridique ;
- les messages d'erreur critiques, par exemple ceux d'un paiement refusé, où un ton mal choisi alarme ou rassure trop ;
- le ton de la marque, qu'une machine ne connaît pas si personne ne le lui explique.

### Garder la trace de ce qui est traduit par la machine

Un texte traduit par l'IA et un texte relu par une personne ne sont pas la même chose, et qui gère le produit doit pouvoir les distinguer. La façon simple est un champ `status` pour chaque clé (`machine` ou `reviewed`), ou un fichier à part avec la date de la revue. Le dépôt ne l'implémente pas dans ce chapitre : c'est une étape suivante, pour quand il y aura plus de cinq langues.

## Vérifications

Un texte manquant ou une variable erronée sont de petites erreurs qui se voient tard, souvent en production. Le dépôt en vérifie trois sortes.

- **Clés manquantes et en trop.** Le compilateur le fait déjà pour les langues déclarées avec le type `Dictionary`. Le script `src/i18n/check.mjs` le refait de façon lisible, et signale aussi les clés que l'anglais n'a pas. Il n'a pas de liste de langues écrite à la main : il vérifie chaque dictionnaire exporté par `messages.ts`, donc une nouvelle langue entre dans la vérification toute seule.
- **Variables différentes.** Un `{n}` en anglais et un `{name}` en allemand laissent passer le compilateur, parce que ce sont des chaînes, mais pas la phrase. Le script compare l'ensemble des variables de chaque clé, y compris les formes de pluriel en plus, comme `orders.few`.
- **Textes écrits dans le code.** Une règle de lint qui cherche des chaînes dans la langue source à l'intérieur des composants et des pages n'est pas dans ce chapitre, pas plus que la correction de la langue fixe du tableau. Ce serait l'étape suivante : un linter avec la liste des textes autorisés, comme celui des valeurs fixes du chapitre 7.

Le script s'exécute dans `npm run check`, comme les vérifications des tokens et du CSS. Un dictionnaire erroné bloque le travail comme un composant cassé. Si le dépôt se dote d'une pipeline de CI, la même commande pourra s'exécuter sur chaque demande de modification.

## Le dépôt après ce chapitre

La version active du design system est `design-system/chapter-10/`. Par rapport au chapitre 9, voici ce qui change :

- `src/i18n/messages.ts` : le dictionnaire, avec l'anglais comme langue source et l'italien, l'allemand, l'espagnol et le français avec les mêmes clés. Chaque clé anglaise a un commentaire avec le contexte.
- `src/i18n/glossary.md` : les termes avec une traduction fixe et le ton de chaque langue.
- `src/i18n/index.tsx` : le traducteur `t()`, la fonction `plural()`, le `LanguageProvider` et les hooks `useLanguage` et `useTranslator`. Le type `MessageKey` est le contrat : une clé qui n'existe pas ne compile pas.
- `src/i18n/check.mjs` : la vérification des clés et des variables, exécutée par le script `check:i18n`.
- `src/i18n/Formats.stories.tsx` : la story avec les pluriels, la date et la devise dans la langue choisie.
- `src/ui/Button.stories.tsx` et `src/ui/Input.stories.tsx` : les stories passent des clés, et un wrapper les traduit. Le composant ne change pas.
- `.storybook/preview.tsx` : le sélecteur de langue dans la barre d'outils et le décorateur qui règle `lang` et revient à l'anglais si la langue demandée n'existe pas.
- `src/index.ts` : exporte le provider et les hooks de traduction.
- `package.json` : le script `check:i18n`, inclus dans `check`.
- `CLAUDE.md` et `docs/usage-rules.md` : la règle 12, "aucun texte dans le code". Les fichiers pas encore convertis forment la dette `texts`, qui à partir du chapitre 18 se trouve dans `docs/debts.md`.

Les composants `Button`, `Input`, `Card`, `Grid`, `Table` et `ComboBox` ne changent pas. La `ComboBox` a encore ses textes écrits à l'intérieur, comme le décrit la section "Les textes dans les composants" : c'est ce que l'exercice vous demande de signaler.

L'application d'exemple dans `example-app/` garde ses textes écrits dans le code, comme les stories de `Card`, `Grid`, `Table` et `ComboBox` : elles n'ont pas encore de clés. Le chapitre montre la méthode sur un périmètre plus petit, les stories de `Button` et d'`Input`.

Le dossier `design-system/chapter-09/` ne change pas : il reste la version historique.

## Essayez

1. Allez dans le dossier du design system et installez les dépendances, si ce n'est pas déjà fait :

   ```bash
   cd design-system/chapter-10
   npm ci
   ```

2. Vérifiez les dictionnaires :

   ```bash
   npm run check:i18n
   ```

   Le résultat est une ligne avec le nombre de clés et de langues, sans erreur.

3. Lancez le catalogue :

   ```bash
   npm run storybook
   ```

4. Ouvrez `http://localhost:6006/?path=/story/components-button--primary`. Dans la barre d'outils, vous trouvez **Language**, avec English sélectionné. Le bouton dit "Save".

5. Passez la langue sur **Italiano** : le bouton devient "Salva". Passez sur **Deutsch** : il devient "Speichern". Le composant est le même : seul a changé le dictionnaire dans lequel on cherche la clé. L'adresse de la page affiche `globals=language:de` ; si vous la changez à la main en `language:pt`, une langue que le dépôt n'a pas, la story revient à l'anglais au lieu de casser.

6. Ouvrez `Components / Button / Long Text` en Deutsch : la phrase "Rückerstattungsantrag an den Kundenservice senden" doit tenir dans le bouton sans déborder.

7. Ouvrez `Components / Input / With Error` et passez en Deutsch : l'erreur devient "In der Adresse fehlt das @-Zeichen." et le champ garde la bordure d'erreur.

8. Ouvrez `Translations / Formats / Several Orders`. En Deutsch, le texte dit "3 offene Bestellungen", la date "13. Dezember 2026" et le montant "1.120,00 €". Ouvrez ensuite `None` : la forme est celle du pluriel, `other`, avec 0.

9. Ouvrez le panneau **Accessibility** sur `Components / Button / Icon Only` en Deutsch : l'`aria-label` est "Schließen", et le nombre de violations est zéro.

10. Exécutez la vérification complète :

    ```bash
    npm run check
    ```

    La vérification doit se terminer sans erreur. Les mêmes avertissements qu'au chapitre 9 sur la taille des fichiers du catalogue apparaissent : ce ne sont pas des erreurs.

## Questions fréquentes

**Pourquoi ne pas utiliser i18next ?**
Parce qu'ajouter une dépendance demande une confirmation, comme le dit la règle 7 de `CLAUDE.md`, et qu'avec cinq langues le mécanisme écrit à la main suffit. Avec i18next, la structure est la même : des clés, des dictionnaires, une fonction `t()`. La section "Les bibliothèques d'i18n" liste les signes qui vous disent quand passer à une bibliothèque.

**Vaut-il mieux i18next ou FormatJS ?**
Cela dépend de qui traduit. Si les traductions passent par une agence ou une plateforme, le format ICU de FormatJS est celui que leurs outils connaissent. Si vous avez besoin de souplesse, avec des dictionnaires chargés à la demande et beaucoup de plugins, i18next est le choix le plus courant. Pour le design system, le choix ne change rien : les composants reçoivent des textes déjà traduits.

**Quelle différence entre `fr` et `fr-FR` ?**
`fr` est la langue, `fr-FR` est la langue dans un pays. Les mots sont presque toujours les mêmes ; les formats changent. `fr-CA`, le français du Canada, écrit les dates autrement que `fr-FR`. On part de la langue seule, et on ajoute le pays quand un marché l'exige.

**`Intl` fonctionne-t-il dans tous les navigateurs ?**
Oui, pour les formateurs de ce chapitre : ils font partie du langage depuis des années. Le résultat peut changer légèrement d'une version du navigateur à l'autre, parce que les données des langues sont mises à jour. C'est pourquoi un test ne devrait pas comparer une date formatée à une chaîne fixe sans savoir que la chaîne peut changer : le chapitre 11 montre comment écrire ces tests et que faire quand ils échouent après une mise à jour.

**Puis-je garder les textes dans une base de données ?**
Oui, pour les contenus qui changent sans mise en production, comme les descriptions d'un catalogue. Les textes de l'interface restent dans les fichiers du dépôt, parce qu'ils changent avec le code et doivent être vérifiés avec le code.

**Faut-il aussi traduire les noms des tokens ?**
Non. Les tokens sont des valeurs de design, pas des textes. Dans le code, le nom `--color-action-primary` n'est jamais vu par l'utilisateur.

**Comment choisir les langues à prendre en charge ?**
D'après le marché et les demandes, pas d'après les goûts. Chaque langue en plus est un dictionnaire à maintenir pendant toute la vie du produit. Deux ou trois langues bien vérifiées valent mieux que dix à moitié traduites.

**Puis-je faire confiance à la traduction automatique ?**
Pour les textes simples et répétitifs, presque toujours oui, avec le glossaire et le contexte. Pour les textes juridiques, les mentions légales et les messages critiques, non : la revue humaine est obligatoire, et la vérification automatique ne la remplace pas.

**Pourquoi les stories passent-elles une clé et pas le texte ?**
Parce qu'ainsi la story peut se voir dans chaque langue avec le sélecteur, sans écrire une story par langue. C'est aussi la façon dont la page devrait utiliser le design system : une clé, pas une chaîne.

## Récapitulatif

Traduire une application commence par la structure, c'est-à-dire par l'internationalisation. Tout système d'i18n a quatre pièces : la langue courante, un dictionnaire par langue, une fonction `t()` et les formats, qui viennent d'`Intl`. Les bibliothèques comme i18next et FormatJS organisent ces pièces et ajoutent la langue de repli et le chargement à la demande ; ici, le mécanisme est écrit à la main, et passer à une bibliothèque ne changerait ni les clés ni les composants. Le code connaît des clés, pas des textes ; les textes sont dans un dictionnaire par langue, avec l'anglais comme langue source. Le type `Dictionary` empêche d'oublier une clé, et `Intl` formate les dates, les nombres, les devises et les pluriels selon la langue. Le sélecteur de Storybook montre chaque story dans chaque langue, et la vérification `check:i18n` contrôle les clés et les variables. L'IA traduit les clés manquantes avec le glossaire et le contexte de chaque clé, mais une personne relit les textes juridiques, les messages critiques et le ton. Les composants du design system ne changent pas : la `ComboBox` a encore des textes écrits à l'intérieur, et le signalement est l'étape suivante.

## Erreurs courantes

- **Le texte reste dans la langue source alors qu'une autre langue est sélectionnée.** La story écrit le texte à la main au lieu de passer une clé. Cherchez la chaîne dans la story : elle doit devenir une clé traduite par le wrapper.
- **Le compilateur dit qu'il manque une clé en `it`.** Vous avez ajouté une clé à l'anglais et pas aux autres langues. Le type `Dictionary` le signale : ajoutez la traduction, même provisoire, dans le même commit.
- **`check:i18n` signale "different variables".** La traduction a changé ou supprimé une variable, par exemple `{n}` devenu `{number}`. Corrigez la traduction, pas la clé.
- **Le pluriel ne change pas.** Avec `plural()`, la clé doit exister sous ses deux formes, `.one` et `.other`. Si `.one` manque, la fonction utilise `.other` pour tous les nombres.
- **Le compilateur refuse une clé qui n'existe que dans une langue.** Chaque langue a les clés de l'anglais, et aucune autre. Les seules exceptions sont les formes de pluriel `.zero`, `.two`, `.few` et `.many` d'un nom qui a déjà `.other`.
- **Le bouton avec la traduction longue casse la mise en page.** La largeur est fixe. Retirez la largeur fixe du composant ou du conteneur, et vérifiez avec la story `LongText` dans chaque langue.
- **La traduction automatique a changé un terme du produit.** Le glossaire n'était pas dans le prompt, ou le terme n'y figurait pas. Ajoutez-le au glossaire et régénérez la clé.
- **La combo box affiche "No results." en allemand.** Le texte vit dans le composant, il ne vient pas de la page. C'est le cas du signalement décrit dans la section "Les textes dans les composants" : le composant doit être modifié, avec une propriété de plus, après confirmation.
- **Une story de `Table` ou de `Card` reste en anglais avec une autre langue.** Ce n'est pas votre erreur : ces stories n'ont pas encore de clés, et elles font partie de la dette `texts` à laquelle renvoie la règle 12.

## Questions de révision

Le chapitre est terminé quand :

- `npm run check:i18n` se termine sans erreur, avec les mêmes clés et variables en anglais, en italien, en allemand, en espagnol et en français ;
- le sélecteur Language de Storybook change le texte de `Button` et d'`Input` sans changer le composant ;
- la story `Translations/Formats` montre le pluriel, la date et la devise dans la langue choisie ;
- le panneau Accessibility affiche zéro violation sur les stories de `Button` et d'`Input` dans chaque langue ;
- `npm run check` se termine sans erreur.

## Exercice

Ajoutez une sixième langue, le portugais (`pt`). Trois modifications sont nécessaires, et le compilateur vous guide de l'une à l'autre :

1. dans `src/i18n/messages.ts`, un dictionnaire `export const pt: Dictionary` avec toutes les clés : le type n'accepte pas une langue à moitié faite ;
2. dans `src/i18n/index.tsx`, le code `'pt'` dans le type `Language`, l'entrée dans la liste `languages` et le dictionnaire dans `dictionaries` ;
3. rien d'autre : le sélecteur de Storybook lit la liste `languages`, et le script de vérification trouve le dictionnaire tout seul.

Pour les traductions, utilisez le prompt du chapitre, avec le glossaire. Mettez ensuite la vérification à l'épreuve : changez `{n}` en `{numero}` dans `orders.other` du portugais et exécutez `npm run check:i18n`. Elle doit signaler les variables différentes ; remettez `{n}` et elle doit revenir sans erreur, avec 6 langues dans le message.

Écrivez ensuite le signalement pour la `ComboBox`, comme le demande la règle 10 de `CLAUDE.md` : quels textes à l'intérieur du composant devraient être passés comme propriétés (`emptyMessage` existe déjà ; les libellés "Remove …" et "… selected", non), quel serait le nouveau type, et comment changerait la story `Open List`. Ne modifiez pas le composant : le signalement est le résultat de l'exercice.

Comme troisième étape, plus longue, ajoutez la pseudo-localisation : une fonction qui transforme le dictionnaire anglais, la langue source, dans la fausse langue `en-XA`, sans toucher aux variables entre accolades, et une entrée de plus dans le sélecteur de Storybook. Regardez ensuite les stories de `ComboBox` et de `Table` avec cette langue : les textes restés sans accents sont ceux qui sont encore écrits dans le code.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve à l'annexe D.

- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
