<!--
Niveau : intermédiaire
Dépendances : chapitres 10 et 11
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 12 : dates, format ISO et format d'affichage

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez choisir le bon type de donnée pour chaque date, l'enregistrer au format ISO, l'afficher et la lire sans décaler le jour.

Une date vit sous deux formes. Dans les données, c'est une valeur précise, toujours écrite de la même façon : `2026-12-13`. À l'écran, c'est un texte pour une personne : "13 décembre 2026", "13/12/2026", "dimanche prochain". Les erreurs naissent quand les deux formes se mélangent : on enregistre le texte, on trie sur le format affiché, on convertit avec une fonction qui décale le jour. Ce chapitre fixe la forme des données, la forme d'affichage et les conversions entre les deux, dans les deux sens.

Le chapitre 11 a déjà posé la règle générale : les données s'enregistrent sous une forme neutre, et le format sert seulement à les afficher et à les lire. Ici, la règle s'applique aux dates, qui sont le cas où une erreur coûte le plus cher. Une date décalée d'un jour ne fait pas de bruit : elle apparaît dans le tableau, dans l'e-mail, dans le PDF, et personne ne s'en aperçoit avant qu'une réclamation arrive.

Version du design system : `design-system/chapter-12/`. Elle part de la version du chapitre 11, parce que les dates utilisent les formateurs et les préférences que le chapitre 11 introduit.

## Deux formes de la même date

La forme dans les données sert au programme : on la compare, on la trie, on l'enregistre dans une base de données, on l'envoie à une API. La forme à l'écran sert à une personne : elle doit être lisible dans sa langue et dans sa façon d'écrire les dates.

La première forme se choisit une fois. La seconde change avec l'utilisateur. Une commande créée le 13 décembre 2026 est le même jour pour un utilisateur français, qui la lit "13/12/2026", et pour un utilisateur américain, qui la lit "12/13/2026". Dans la base de données, c'est une seule date.

![Deux colonnes côte à côte : dans les données, la date est 2026-12-13, une seule forme ; à l'écran, la même date devient 13 décembre 2026 ou 13/12/2026 selon la région](images/12-01-two-forms-of-the-date.svg)

*Figure 12.1 : dans les données, la date a une seule forme, ISO ; à l'écran, elle prend le format de l'utilisateur, et elle est toujours reconstruite à partir de la donnée.*

La règle du dépôt tient en une phrase : une seule forme dans les données et les échanges, celle de l'utilisateur à l'écran. Le texte se déduit toujours de la donnée. Le chemin inverse, du texte à la donnée, n'existe qu'à un seul endroit : quand l'utilisateur saisit une date, et là il passe par une fonction de lecture qui peut refuser le texte.

Que se passe-t-il quand on enregistre le texte affiché ? Trois problèmes, l'un après l'autre. Le premier est le tri : triées comme du texte, les dates `01/12/2026`, `02/01/2026` et `13/12/2025` finissent dans le mauvais ordre, et janvier 2026 apparaît avant décembre 2025. Le deuxième est la lecture : avec une autre région, la même chaîne devient une autre date. Le troisième est la conversion : chaque réécriture de la chaîne dans un autre format risque d'inverser le jour et le mois. `"03/12/2026"` ne dit pas à elle seule s'il s'agit du 3 décembre ou du 12 mars.

## Le format ISO 8601

ISO 8601 est la norme internationale pour écrire les dates et les heures. Le format du jour est le plus simple : `YYYY-MM-DD`, avec l'année sur quatre chiffres, le mois et le jour sur deux.

```text
2026-12-13
```

Il a une propriété qui vaut plus que toutes les autres : l'ordre alphabétique coïncide avec l'ordre chronologique. `2026-02-01` vient avant `2026-12-01` même quand on le trie comme du texte, sans le lire et sans connaître la langue de la personne qui regarde. Toutes les bases de données, tous les tableurs et tous les langages le trient ainsi.

La propriété ne vaut que si la forme est toujours la même : quatre chiffres pour l'année, deux pour le mois et le jour. `2026-1-3` la casse, de même qu'une année à cinq chiffres ou avec un signe, que la norme ISO admet pour les dates historiques. Le dépôt n'accepte que les années de `0000` à `9999`.

Le format ne dépend ni du fuseau horaire ni de la langue. `2026-12-13` est le même jour à Rome, à New York et à Tokyo.

### L'heure, la date avec l'heure et le décalage

Quand l'heure est aussi nécessaire, ISO ajoute un `T` et l'heure au format `hh:mm:ss` :

```text
2026-12-13T09:30:00
```

Cette forme n'a pas de fuseau : c'est une heure locale, "9:30 un jour donné, là où se trouve la personne qui l'a écrite". Pour un instant, c'est-à-dire un point précis dans le temps, on ajoute le fuseau, de deux façons : le `Z`, qui signifie UTC, ou le décalage (offset) par rapport à UTC.

```text
2026-12-13T09:30:00Z        # UTC: 9:30 in Greenwich
2026-12-13T10:30:00+01:00   # the same instant, seen from Rome in winter
```

Le chapitre 13 est consacré aux fuseaux horaires et à l'heure d'été. Ici, il suffit de savoir que les deux écritures expriment le même instant, et qu'une date et heure sans fuseau n'identifie pas un instant.

### ISO 8601 et RFC 3339

RFC 3339 est un profil d'ISO 8601 conçu pour Internet : il prend quelques formes de la norme et les rend obligatoires. Pour les instants, il exige le fuseau, le `Z` ou le décalage. Il admet le `t` et le `z` minuscules et, comme choix de l'application, une espace à la place du `T`. Il a aussi une convention qu'ISO n'a pas : le décalage `-00:00` dit "l'heure est en UTC, mais nous ne connaissons pas le fuseau du lieu".

Quand une API traite des instants, la forme à utiliser est celle de RFC 3339 avec un `T` majuscule, parce que tous les langages la lisent sans surprise. Le dépôt accepte le `T` et pas l'espace. Pour la date calendaire, la forme reste `YYYY-MM-DD`.

Le dépôt s'écarte de RFC 3339 sur trois points, déclarés dans le commentaire de `parseIsoInstant`. Il accepte les minutes sans secondes (`T09:00Z`), que RFC 3339 n'admet pas. Il refuse la seconde intercalaire `:60`, que `Date` ne sait pas représenter. Il accepte `-00:00`, mais le traite comme UTC, et perd le sens de "fuseau du lieu inconnu".

### Durées, intervalles et semaines

ISO définit aussi les durées (`P3D` pour trois jours, `PT2H` pour deux heures), les intervalles (`2026-12-01/2026-12-31`) et les semaines (`2026-W51`, la cinquante et unième semaine de 2026). Le dépôt n'utilise pas les durées et les intervalles dans les interfaces : les formulaires ont besoin de deux dates, et la durée se calcule. Ils sont utiles dans les échanges entre systèmes, quand une API doit décrire une période. Les semaines ont leur propre piège, que le chapitre traite dans la section sur les calculs.

### Ce qui n'est pas ISO

Certaines formes ressemblent à des dates mais, au sens du dépôt, n'en sont pas :

- `13/12/2026` : un format régional (français, italien, britannique, espagnol...). Il dépend de la région, il n'a donc pas sa place dans les données.
- `12-13-2026` : le mois avant le jour, comme aux États-Unis. Ce n'est pas ISO.
- `2026-12-13 10:00` : le `T` manque, et s'il s'agit d'un instant, le fuseau manque. Des navigateurs et des versions de JavaScript différents l'ont lu de façons différentes : comme heure locale, comme UTC ou comme date non valide.
- `2026-1-3` : les zéros manquent. La comparaison comme texte se trompe.

La fonction qui reconnaît une date, `parseIsoDate`, refuse toutes ces formes et n'accepte que `YYYY-MM-DD`.

## Trois types de données différents

"Date" ne désigne pas toujours la même chose. Le dépôt a trois types, et le type doit être choisi pour chaque champ, parce que chacun se comporte différemment.

- **La date calendaire.** Une échéance de paiement, un anniversaire. Elle n'a ni heure ni fuseau : le 31 décembre est le 31 décembre partout. Elle s'écrit `2026-12-31`.
- **L'instant.** Le moment où une commande a été créée. C'est un point dans le temps, et le jour où il tombe dépend du fuseau de la personne qui regarde. Il s'écrit `2026-12-13T09:30:00Z`.
- **La date et heure locales.** L'ouverture d'un magasin à 9:00. Elle n'a pas de fuseau, parce que 9:00 est l'heure du lieu, même pour quelqu'un qui la regarde depuis Tokyo. Elle s'écrit `2026-12-13T09:00`, sans `Z`.

La différence n'est pas théorique. Une échéance, qui est une date calendaire, enregistrée comme un instant à minuit UTC apparaît la veille pour toute personne à l'ouest de Greenwich. Un instant enregistré comme un jour perd son heure, et le jour enregistré dépend du fuseau de celui qui le calcule : deux commandes créées à 23:30 et à 00:30, heure de Rome, tombent sur deux jours différents si le jour est calculé par un ordinateur à Rome, et sur le même jour s'il est calculé par un serveur à Londres, où il est 22:30 et 23:30. Une ouverture à 9:00 enregistrée comme un instant change d'heure quand l'heure d'été change.

Le type doit être écrit dans le code. Le dépôt utilise trois types distincts en TypeScript :

```ts
export type IsoDate = string & { readonly __brand: 'IsoDate' };             // the calendar date
export type IsoInstant = string & { readonly __brand: 'IsoInstant' };       // the instant, with time zone
export type LocalDateTime = string & { readonly __brand: 'LocalDateTime' }; // date and time, without time zone
```

À l'exécution, ce sont des chaînes. La marque `__brand` n'existe que pour le compilateur : une chaîne quelconque n'est pas un `IsoDate`, et pour en obtenir un, on passe par une fonction qui contrôle le texte (`parseIsoDate`, `parseIsoInstant`, `parseLocalDateTime`). Ainsi, une fonction qui attend un jour ne reçoit pas un instant par erreur, et le compilateur le signale.

Il y a une réserve. La marque peut être forcée avec `as IsoDate`, et le compilateur le croit. Dans le dépôt, le forçage n'apparaît qu'à l'intérieur de `iso.ts`, là où le texte vient d'être contrôlé ou construit. Un `as IsoDate` dans une page est une erreur à signaler en revue.

Le problème le plus fréquent est celui-ci : un champ "échéance" qui affiche la veille dans le navigateur d'un collègue, parce que la valeur a été traitée comme un instant. La règle est simple : chaque champ déclare son type, et le type ne change pas en chemin.

## Les pièges de `Date`

Le type `Date` de JavaScript est l'endroit où naissent la plupart des bugs de dates. Il n'est pas faux : c'est un instant, et il se comporte comme tel. Le problème est qu'on l'utilise aussi pour les dates calendaires.

- **`new Date('2026-12-13')` est minuit UTC.** Sur un ordinateur à l'ouest de Greenwich, le jour local est le 12 décembre. À l'est de Greenwich (en France ou en Italie, par exemple), le jour semble juste ; à l'ouest (dans les Amériques), c'est la veille. Le résultat dépend du fuseau de l'ordinateur qui exécute le code. `new Date('2026-12-13T00:00')`, sans fuseau, est en revanche minuit local : deux écritures presque identiques, deux instants différents.
- **Les mois sont comptés à partir de zéro.** `new Date(2026, 11, 13)` est le 13 décembre : décembre est le mois 11.
- **Les valeurs hors limites glissent.** `new Date(2026, 1, 31)` n'est pas une erreur : cela devient le 3 mars. `Date.parse` de V8 fait de même avec `2026-02-30T10:00:00Z`, qui devient le 2 mars.
- **Les années 0 à 99 deviennent des années 1900.** `new Date(50, 0, 1)` et `Date.UTC(50, 0, 1)` donnent 1950. C'est un cas rare, mais une date ISO comme `0050-01-01` est valide, et une fonction qui la transmet ainsi la décale de 1900 ans.
- **Les formats non ISO sont interprétés différemment.** `new Date('13/12/2026')` est non valide dans certains environnements et donne une date fausse dans d'autres.
- **`toISOString()` change le jour.** La méthode convertit en UTC. `new Date(2026, 11, 13, 0, 30).toISOString()` donne `2026-12-12T23:30:00.000Z` : à Rome, c'est le 13 ; en UTC, c'est le 12. Cette méthode ne doit pas servir pour le jour local.
- **`JSON.stringify` appelle `toISOString()`.** Un objet `{ dueDate: new Date(2026, 11, 13) }` envoyé à une API devient `{"dueDate":"2026-12-12T23:00:00.000Z"}` si l'ordinateur est à Rome. Le serveur reçoit le 12. Le bug ne se voit pas dans le code : aucune conversion n'y est écrite. La section sur la frontière avec le serveur y revient.

Le code correct, sans fonction dédiée, découpe la chaîne ISO à la main et utilise le constructeur avec des nombres, qui est local :

```ts
const [year, month, day] = iso.split('-').map(Number);
return dateFormat.format(new Date(year, month - 1, day));
```

Il est correct, mais c'est une ligne que chaque écran devrait répéter, et que quelqu'un qui ne connaît pas le piège peut écrire de travers. Le chapitre déplace l'opération dans une seule fonction, `dateFromIsoDate`.

## L'outil

JavaScript a une nouvelle norme, `Temporal`, prévue dans ES2027, avec des types distincts pour chaque cas : `PlainDate` pour la date calendaire, `Instant` pour l'instant, `PlainDateTime` pour la date et heure locales. C'est la solution la plus propre, et les trois types du dépôt reprennent ses noms. Mais Node 22, la version minimale du dépôt, ne l'a pas : `typeof Temporal` renvoie `undefined`. Dans les navigateurs, la prise en charge est arrivée à des moments différents : Chrome 144, Firefox 139, Safari 27.3, et Node à partir de la version 26 (vérifié en décembre 2026 sur les données de MDN). Tant que le minimum du dépôt est Node 22, la décision tient.

Il y a deux autres possibilités. Une bibliothèque de dates (par exemple `date-fns` ou `Luxon`) résout les cas difficiles, mais c'est une nouvelle dépendance, et la règle 7 de `CLAUDE.md` exige la confirmation de l'utilisateur. La seconde est d'écrire quelques fonctions à soi, pour le seul cas que le dépôt utilise, sans calculs de fuseaux.

Le dépôt choisit la seconde voie, dans `design-system/chapter-12/src/date/iso.ts`. Le fichier travaille sur le texte et sur les nombres, en UTC quand il le faut, et n'utilise `Date` que là où la valeur entre dans `Intl` ou dans le composant. Les fonctions principales :

| Fonction | Ce qu'elle fait |
| --- | --- |
| `parseIsoDate(text)` | Renvoie la date si elle existe, sinon `null` |
| `asIsoDate(text)` | Comme la précédente, mais lève une erreur : pour les données déjà déclarées comme dates |
| `parseIsoInstant(text)` | N'accepte un instant qu'avec un fuseau, et seulement si la date, l'heure et le décalage existent |
| `parseLocalDateTime(text)` | Accepte une date et heure sans fuseau, comme `2026-12-14T09:00` |
| `isoDateFromDate(d)` | Du `Date` au texte ISO, en utilisant le jour local |
| `dateFromIsoDate(date)` | Du texte ISO à un `Date` à minuit local |
| `today(clock)` | La date du jour, avec l'horloge en paramètre |
| `addDays`, `addMonths` | Arithmétique du calendrier, sans heures et sans fuseau |
| `daysBetween` | Jours entre deux dates, avec le signe |
| `startOfWeek`, `startOfMonth`, `endOfMonth` | Bornes d'une période |
| `businessDaysBetween`, `addBusinessDays` | Compter les jours ouvrés et avancer d'un nombre donné, avec les jours fériés passés en liste |
| `isoWeek(date)` | Numéro et année de la semaine ISO |
| `ageInYears(birth, on)` | L'âge à une date, y compris pour une personne née un 29 février |
| `isInRange(d, start, end)` | Vrai si une date est dans un intervalle, bornes incluses ou exclues |

*Tableau 12.1 : les fonctions de `iso.ts`.*

Trois choix méritent une explication. Les jours fériés ne sont pas dans le code : ils changent selon le pays, la région et l'entreprise, et une liste figée deviendrait fausse en quelques mois. Qui utilise la fonction les passe en liste. `addMonths` tronque au jour qui existe : le 31 janvier plus un mois donne le 28 février, pas le 3 mars. L'arithmétique des mois ne peut pas inventer un jour. Et le fichier n'utilise jamais `Date.UTC(year, …)` seul, à cause du piège des années 0 à 99 : il construit les dates avec `setUTCFullYear`, qui prend l'année telle quelle.

La décision a un coût. Les fonctions couvrent le cas du dépôt et rien d'autre : pas de fuseaux, pas d'heure d'été, pas d'autres calendriers que le grégorien. Quand le projet en a besoin, la voie est la bibliothèque ou `Temporal`, et le choix se fait avec l'utilisateur.

## De la donnée à l'affichage

La donnée entre dans le système en ISO et en sort en ISO. Quand il faut l'afficher, elle passe par une seule fonction qui choisit le format de l'utilisateur. Le chapitre 11 a introduit les formateurs (`useFormatters`), qui dépendent de la région et des préférences, pas de la langue des textes.

Le chemin ne va que dans un sens :

![Schéma à deux chemins : du texte saisi à la donnée, avec parseDate et isoDateFromDate ; de la donnée à l'affichage, avec dateFromIsoDate, le formateur de la région et l'élément time](images/12-02-iso-text-conversions.svg)

*Figure 12.2 : les deux sens de la conversion, du texte saisi à la donnée et de la donnée à l'affichage, avec une fonction par étape.*

De la donnée au texte : la date ISO devient un `Date` à minuit local avec `dateFromIsoDate`, puis le formateur de la région l'écrit. Le formateur `date` du chapitre 11 a trois styles ; en `en-US`, ce sont `short` (12/13/26), `medium` (Dec 13, 2026) et `long` (December 13, 2026). Le choix du style appartient à l'écran, pas à la donnée.

Pourquoi minuit local fonctionne-t-il ? Parce que le `Date` créé et le formateur utilisent le même fuseau, celui de l'ordinateur. Le jour entre comme le 13 et le formateur le lit comme le 13. Si un jour le formateur recevait un autre fuseau, par exemple celui de l'événement au chapitre 13, une date calendaire ne devrait pas passer par là : le fuseau ne concerne pas les jours.

### La date et l'heure ensemble

Pour un instant ou une date et heure locales, il faut aussi l'heure. La tentation est de joindre les deux formateurs du chapitre 11 : `date(d) + ' ' + time(d)`. Le résultat semble juste au premier coup d'œil, mais il ne l'est pas en général, parce que la région décide aussi comment la date et l'heure se joignent :

| Région | Style moyen | Style long |
| --- | --- | --- |
| en-US | Dec 13, 2026, 10:30 AM | December 13, 2026 at 10:30 AM |
| it-IT | 13 dic 2026, 10:30 | 13 dicembre 2026 alle ore 10:30 |
| de-DE | 13.12.2026, 10:30 | 13. Dezember 2026 um 10:30 |

*Tableau 12.2 : la date et l'heure jointes, en style moyen et long, dans trois régions.*

La concaténation perd la virgule et la préposition, et dans d'autres langues aussi l'ordre des parties. C'est pourquoi `formats.ts` a un formateur de plus, `dateTime`, qui demande à `Intl` la date et l'heure en une seule fois, avec le cycle horaire choisi par l'utilisateur. C'est la même règle que le chapitre 10 applique aux textes : on ne construit pas une phrase à partir de morceaux.

### L'élément `time`

HTML a un élément pour les dates, `<time>`, avec un attribut `datetime` qui contient la forme destinée à la machine :

```html
<time datetime="2026-12-13">13 décembre 2026</time>
```

Le texte est pour la personne ; l'attribut est pour les programmes : les moteurs de recherche, les scripts qui lisent la page, les tests, les extensions. Il est toujours en ISO, quelle que soit la langue de la page.

Une précision, parce que l'idée contraire est répandue : les lecteurs d'écran lisent le texte de l'élément, pas l'attribut. `<time>` ne rend pas accessible une date mal écrite. Si le texte est "12/13/26", la personne qui écoute entend ces chiffres. L'accessibilité tient au texte choisi, et la section sur l'accessibilité y revient.

### Le composant `DateText`

Le composant `DateText` écrit l'élément `time`. Le type de donnée est une propriété, pas une déduction :

```tsx
import { DateText, asIsoDate, parseIsoInstant, parseLocalDateTime } from '../src';

<DateText kind="day" value={asIsoDate('2026-12-13')} style="medium" />
<DateText kind="instant" value={order.createdAt} style="short" />
<DateText kind="local" value={store.opening} />
```

Pour le jour, `value` est un `IsoDate`. Pour l'instant, c'est un `IsoInstant`, et le composant l'affiche avec la date et l'heure dans le fuseau et le format de la personne qui regarde ; avec `withTime={false}`, il n'affiche que la date. Pour la date et heure locales, c'est un `LocalDateTime`, affiché tel quel, sans conversion de fuseau. Il y a un piège ici. Si le composant reconstruisait l'heure dans le fuseau du navigateur, une heure qui n'existe pas là deviendrait une autre heure : 02:30 le 29 mars, pour qui se trouve en France ou en Italie, apparaîtrait comme 03:30. C'est pourquoi le formateur `localDateTime` construit le `Date` en UTC avec les mêmes chiffres, avec `utcDateFromLocalDateTime`, et l'affiche en UTC, où l'heure d'été n'existe pas. Le composant n'accepte pas de `Date` : la conversion passe par `isoDateFromDate` en un seul endroit, à l'entrée.

Le composant n'a pas de textes figés. Le texte vient des formateurs, et le seul choix de la page est le style. C'est pourquoi il n'a pas de clés dans les dictionnaires.

### Calendriers et chiffres

`Intl` n'écrit pas toujours le calendrier grégorien. Certaines régions ont un autre calendrier par défaut :

| Région | `dateStyle: 'medium'` pour le 13 décembre 2026 | Calendrier |
| --- | --- | --- |
| th-TH | 13 ธ.ค. 2569 | bouddhiste |
| fa-IR | ۲۲ آذر ۱۴۰۵ | persan |
| th-TH-u-ca-gregory | 13 ธ.ค. 2026 | grégorien, forcé |
| ar-SA | ١٣‏/١٢‏/٢٠٢٦ | grégorien, avec des chiffres indo-arabes |
| ar-SA-u-ca-islamic-umalqura | ٤ رجب ١٤٤٨ هـ | islamique, demandé explicitement |

*Tableau 12.3 : calendriers par défaut de quelques régions.*

Le calendrier par défaut dépend des données CLDR du moteur, et il peut changer d'une version à l'autre : pour l'Arabie saoudite, par exemple, c'est aujourd'hui le grégorien. Les valeurs du tableau ont été vérifiées en décembre 2026 sur Node 22.23 et Chromium.

Pour une personne thaïlandaise, 2569 est la bonne année : c'est ainsi qu'elle l'écrit. Mais un programme qui lit cette année comme grégorienne se trompe de 543 ans, et la lecture des dates saisies du chapitre 11, qui déduit l'ordre des champs à partir d'`Intl`, prendrait 2569 pour l'année. La donnée reste grégorienne dans tous les cas : ISO 8601 n'utilise que ce calendrier.

Le dépôt a six régions, toutes avec le calendrier grégorien, et le problème ne se pose pas. Quand on ajoute une région, on contrôle son calendrier par défaut. S'il n'est pas grégorien, on décide avec l'utilisateur s'il faut afficher le calendrier de la région, uniquement à l'affichage, ou forcer le grégorien avec l'extension `-u-ca-gregory` du code de région. Les chiffres sont un choix à part : `fa-IR-u-ca-gregory` écrit l'année 2026 avec des chiffres persans, `۲۰۲۶`. Le chapitre 11 a montré comment choisir le système de numération avec `-u-nu-`.

## De la saisie à la donnée

L'utilisateur saisit une date, et le système doit la lire avec les règles de sa région. Le résultat doit devenir un `IsoDate` valide.

Le chapitre 11 a déjà la fonction de lecture, `parseDate`. Elle lit `dd/mm/yyyy` en France et `mm/dd/yyyy` aux États-Unis, avec un point, une barre oblique, un tiret ou une espace. L'ordre des champs vient d'`Intl`, il n'est pas écrit à la main. Elle renvoie un `Date` à minuit local, ou `null` si la date n'existe pas. Le passage à `IsoDate` est `isoDateFromDate` :

```ts
const d = formatters.parseDate(text);              // null for 02/31/2026
const dueDate = d ? isoDateFromDate(d) : null;     // '2026-12-13', an IsoDate
```

Le cas le plus insidieux est le 31 février. Un analyseur naïf, qui passe les nombres à `new Date(2026, 1, 31)`, obtient le 3 mars sans avertissement. Pour un calcul, ce comportement est acceptable ; pour une date saisie, il est faux, parce que l'utilisateur s'est trompé et que le système doit le dire. C'est pourquoi `parseDate` vérifie que le `Date` obtenu a le même jour, le même mois et la même année que ceux qui ont été lus, et sinon renvoie `null`.

Les dates qui n'existent pas forment deux familles. La première, ce sont les jours au-delà de la fin du mois : le 31 dans les mois de trente jours (avril, juin, septembre, novembre), le 30 et le 31 février toujours, le 29 février dans les années non bissextiles. La seconde, ce sont les nombres hors limites : le mois 13, le jour 0. 2028 est bissextile, 2026 ne l'est pas ; 2100 ne le sera pas, parce que les années séculaires ne sont bissextiles que si elles sont divisibles par 400. `parseIsoDate('2026-02-29')` renvoie `null`, `parseIsoDate('2028-02-29')` renvoie la date.

### L'année sur deux chiffres

`12/13/26` est une date avec l'année sur deux chiffres. Dans les données, elle n'est pas acceptée : `26` peut être 1926 ou 2026, et le programme ne peut pas choisir. Une règle comme "en dessous de 50, on ajoute 2000" fonctionne pour une échéance et se trompe pour une date de naissance. `parseDate` veut quatre chiffres, et pour `12/13/26` il renvoie `null`.

Le message doit le dire. Un texte comme "Saisissez une date qui existe" serait faux : le 13 décembre 2026 existe, le problème est la façon dont il est écrit. C'est pourquoi le message du dépôt couvre les deux cas.

### Le message d'erreur

Un message d'erreur est un texte, et il passe par une clé comme tout texte (chapitre 10). La clé `field.dateError` dit quoi écrire, avec un exemple dans le format de l'utilisateur :

```text
en: Enter a valid date with a four-digit year, for example {example}.
it: Scrivi una data valida, con l'anno a quattro cifre, per esempio {example}.
de: Geben Sie ein gültiges Datum mit vierstelliger Jahreszahl ein, zum Beispiel {example}.
es: Escribe una fecha válida, con el año de cuatro cifras, por ejemplo {example}.
fr: Saisissez une date valide, avec l'année sur quatre chiffres, par exemple {example}.
```

L'exemple vient du formateur de la région : l'utilisateur américain lit `12/13/2026`, le français `13/12/2026`, l'allemand `13.12.2026`. La forme n'est pas écrite dans une chaîne figée.

Le style `short` ne convient pas pour l'exemple, parce qu'en `en-US` il écrit l'année sur deux chiffres, `12/13/26` : le message demanderait quatre chiffres en en montrant deux, et `parseDate` refuserait l'exemple lui-même. C'est pourquoi `formats.ts` a un formateur dédié, `dateForInput`, qui écrit la date sous la forme que `parseDate` relit : le jour et le mois sur deux chiffres, l'année sur quatre, dans l'ordre et avec le séparateur de la région. Un test vérifie l'aller-retour : le texte de `dateForInput`, passé à `parseDate`, redonne la même date. Le même formateur sert pour la valeur initiale d'un champ de texte qui modifie une date déjà enregistrée.

L'allemand utilise la forme de politesse, comme le glossaire l'exige : "Geben Sie", pas "Gib". Dans une nouvelle clé, c'est l'erreur la plus facile, parce que le "du" est plus court et qu'un traducteur automatique le choisit souvent ; la vérification `check:i18n` ne le voit pas, et seule une personne qui relit avec le glossaire l'arrête.

Le même exemple sert avant l'erreur : comme texte d'aide sous le champ ("Par exemple 13/12/2026"), pour que l'utilisateur sache quelle forme employer avant de se tromper.

## Le champ date

HTML a un champ natif, `<input type="date">`. Sa valeur, la propriété `value`, est toujours en ISO, `YYYY-MM-DD`, quel que soit le format que voit l'utilisateur, ou la chaîne vide si le champ est vide ou incomplet. C'est l'aspect le plus utile du champ : le navigateur fait la conversion, et le programme reçoit la valeur déjà dans le bon format. On la lit avec `parseIsoDate(field.value)`.

Le champ a aussi `valueAsDate`, qui semble plus pratique et ne l'est pas : il renvoie un `Date` à minuit UTC. À l'ouest de Greenwich, `valueAsDate.getDate()` donne la veille. `npm run check:dates` le signale.

Les limites `min` et `max` du champ s'écrivent elles aussi en ISO (`min="2026-12-16"`), et le navigateur empêche de choisir une date en dehors. Elles ne remplacent pas le contrôle dans le code : une valeur peut aussi arriver par un collage ou par un script, et le contrôle doit être refait à la confirmation.

Le champ natif a de vraies limites :

- Son apparence suit le navigateur et le système d'exploitation. Le design system ne la contrôle pas.
- Le format affiché suit la langue du navigateur ou du système, pas les préférences de format du chapitre 11. Un utilisateur dont la région diffère du réglage du navigateur voit un format qu'il n'attend pas, différent de celui des tableaux de la même page.
- Il ne dit pas de lui-même que la fin d'un intervalle vient après le début.
- La prise en charge des calendriers, des périodes et des claviers varie selon les navigateurs.

Le champ natif s'utilise quand il suffit : une date de naissance, une échéance. Quand il importe que le champ suive les préférences de format, on utilise un champ de texte (`Input`) lu avec `parseDate`, avec l'exemple dans le texte d'aide. Le dépôt n'a pas encore de composant calendrier : un calendrier de réservation avec des jours désactivés se propose avant d'être construit.

### Accessibilité d'un calendrier

Un calendrier visuel est difficile à la souris et bien plus difficile au clavier. Un calendrier accessible doit permettre de passer d'un jour à l'autre avec les flèches, d'un mois à l'autre avec Pg préc et Pg suiv, de sélectionner avec Entrée ou Espace, et de fermer avec Échap. Le jour actif a un focus visible. Chaque jour a une étiquette complète pour le lecteur d'écran, pas seulement le numéro, et le changement de mois est annoncé. Le champ de texte reste toujours disponible : quelqu'un qui connaît la date la tape plus vite qu'il ne la trouve dans une grille.

C'est un composant petit mais pas trivial, et le chapitre ne le construit pas : il faut d'abord décider comment il se comporte.

### Intervalle de dates

Un intervalle se construit avec deux champs, l'un pour le début et l'autre pour la fin, ou avec un seul composant. Deux champs fonctionnent avec le champ natif. Le contrôle entre le début et la fin doit être fait à la main : la fin ne peut pas venir avant le début, et le message est lié au champ de fin, ce n'est pas une erreur générique. Avec le champ natif, le `min` de la fin peut suivre la valeur du début.

## À la frontière avec le serveur

La frontière est le point où les données entrent dans l'application ou en sortent, et c'est là que les dates se cassent le plus souvent, parce que deux systèmes écrivent la même date de façons différentes.

La règle est de convertir une seule fois, à l'entrée et à la sortie. À l'entrée, la date arrive de l'API ou du formulaire et elle est reconnue avec `parseIsoDate`, `parseIsoInstant` ou `parseLocalDateTime`. À la sortie, elle part en ISO. Entre les deux, les dates restent dans leur type, sans conversion intermédiaire : chaque conversion supplémentaire est une occasion de se tromper d'un jour.

Le type distingue les chaînes qui arrivent. Une API qui renvoie `"2026-12-13"` pour une échéance et `"2026-12-13T09:30:00Z"` pour une commande produit deux types différents dans le code, `IsoDate` et `IsoInstant`, et le compilateur empêche de les intervertir.

### Valider ce qui arrive

Valider ce qui arrive est l'étape qui manque le plus souvent. Une API qui renvoie `"2026-02-30"` ne doit pas être acceptée sans contrôle : `parseIsoDate` la refuse, et l'écran affiche une erreur au lieu d'une date fausse.

Pour les instants, la validation a un piège de plus. La solution qui vient d'abord à l'esprit est de contrôler la forme avec une expression régulière, puis de demander à `Date.parse` si la valeur est valide. Cela semble prudent, mais `Date.parse` de V8 accepte `2026-02-30T10:00:00Z`, qui devient le 2 mars, et `2026-12-13T24:00:00Z`, qui devient le lendemain. La version du dépôt contrôle chaque partie : la date avec `parseIsoDate`, l'heure de 00 à 23, les minutes et les secondes de 00 à 59, le décalage jusqu'à 23:59. Les tests couvrent ces cas, parce qu'une validation qui ne refuse rien est pire que pas de validation du tout : elle donne un sentiment de sécurité sans la sécurité.

### JSON et `Date`

JSON n'a pas de type pour les dates. À la sortie, `JSON.stringify` transforme un `Date` en instant UTC ; à l'entrée, `JSON.parse` laisse la chaîne telle quelle. Il y a deux conséquences.

À la sortie, un `Date` utilisé pour une date calendaire change de jour sans que personne l'ait demandé :

```ts
JSON.stringify({ dueDate: new Date(2026, 11, 13) });
// in Rome: {"dueDate":"2026-12-12T23:00:00.000Z"}
JSON.stringify({ dueDate: isoDateFromDate(new Date(2026, 11, 13)) });
// everywhere: {"dueDate":"2026-12-13"}
```

C'est pourquoi les données qu'on enregistre ou qu'on envoie ne contiennent jamais de `Date` : elles contiennent un `IsoDate`, qui est une chaîne et traverse JSON sans changer. Le type aide : un champ déclaré `IsoDate` n'accepte pas de `Date`.

À l'entrée, un "reviver" qui transforme en `Date` toute chaîne qui ressemble à une date est pratique et dangereux : il transforme aussi les dates calendaires en instants. Le dépôt reconnaît les champs un par un, avec leur type.

### Bases de données, CSV et Excel

Les bases de données ont des types différents pour les trois cas, et il vaut la peine d'utiliser le bon : un type date seule (en SQL, `DATE`) pour le jour, un type avec fuseau (en PostgreSQL, `timestamptz`) pour l'instant, un type sans fuseau (`timestamp`) pour la date et heure locales. Beaucoup de pilotes convertissent le type `DATE` en `Date` JavaScript, à minuit local ou UTC selon le pilote, et le problème de ce chapitre réapparaît sur le serveur. Si le pilote le permet, lisez la date comme du texte.

Dans les exports (chapitre 11), les dates sortent en ISO quand le fichier est destiné à un programme. Un CSV avec `13/12/2026` n'est lisible que par quelqu'un qui connaît la région de la personne qui l'a écrit. Les tableurs reconnaissent généralement `2026-12-13` comme une date, mais l'affichent ensuite dans le format de l'ordinateur qui ouvre le fichier : c'est le bon comportement, et c'est le même principe que celui de ce chapitre.

## "Aujourd'hui"

"Aujourd'hui" semble la valeur la plus simple, et elle a deux problèmes.

Le premier est qu'elle dépend du fuseau. À 23:30, heure de Rome, le 13 décembre, il est déjà le 14 à Tokyo et c'est encore l'après-midi du 13 à New York. "Aujourd'hui" est la date calendaire de la personne qui regarde, et `today()` la calcule avec le jour local de l'ordinateur. Le chapitre 13 explique quand le bon fuseau n'est pas celui de l'ordinateur, par exemple quand une échéance est "avant la fin de la journée, heure de Milan".

Le second est qu'elle change. Un test qui compare une date avec `new Date()` passe aujourd'hui et échoue demain ; une story qui affiche "dans 3 jours" change tous les jours. C'est pourquoi `today` reçoit l'horloge en paramètre :

```ts
today();                                        // the current day
today(() => new Date(2026, 11, 13, 23, 59));    // in tests and stories: always December 13
```

C'est la même idée que le paramètre `reference` de `relativeTime` au chapitre 11. Dans le code de l'application, on appelle `today()` sans argument ; dans les tests et les stories, on passe une horloge fixe.

## Calculs avec les dates

Les calculs semblent simples et se trompent facilement. Le dépôt les fait avec les fonctions du chapitre, sur la date calendaire et en UTC. Dans les exemples, les dates sont écrites comme du texte par souci de brièveté : en TypeScript, elles passent par `asIsoDate('2026-12-31')`, parce que le type `IsoDate` n'accepte pas une chaîne quelconque.

Ajouter des jours est simple : `addDays('2026-12-31', 1)` donne `2027-01-01`, sans se décaler d'une heure quand l'heure d'été change. Ajouter des mois est plus délicat : `addMonths('2026-01-31', 1)` donne `2026-02-28`. Si le mois d'arrivée est plus court, on utilise le dernier jour qui existe. La conséquence doit être connue : `addMonths` ne s'annule pas de lui-même. Le 31 janvier plus un mois donne le 28 février, et le 28 février moins un mois donne le 28 janvier.

On compare deux dates avec `compareIsoDates`, qui renvoie un nombre négatif, zéro ou positif, adapté à `sort`. La durée se calcule avec `daysBetween`, avec le signe. Le compte est en jours calendaires : l'heure d'été ne modifie pas le résultat.

### Jours ouvrés

Les jours ouvrés posent deux questions différentes, et il y a deux fonctions.

"Combien y a-t-il de jours ouvrés entre le 7 et le 13 décembre ?" est `businessDaysBetween('2026-12-07', '2026-12-13')` : 5, bornes incluses. Si la fin vient avant le début, le résultat est 0.

"Quel jour tombe trois jours ouvrés après le vendredi 11 décembre ?" est `addBusinessDays('2026-12-11', 3)` : le mercredi 16. Le jour de départ ne compte pas, comme dans le langage courant : "sous trois jours ouvrés à compter de la commande" ne compte pas le jour de la commande. Avec un nombre négatif, la fonction recule.

Les deux acceptent la liste des jours fériés. Une échéance "sous deux jours ouvrés" à partir du 23 décembre tombe le 28 si l'on passe le 25 (Noël) comme jour férié, le 25 si on ne le passe pas. Une échéance calculée sans les jours fériés du pays de l'utilisateur est fausse justement dans les mois où elle compte le plus.

Elles acceptent aussi les jours de fin de semaine, qui ne sont pas partout le samedi et le dimanche : en Égypte et en Arabie saoudite, ce sont le vendredi et le samedi. La valeur par défaut est le samedi et le dimanche, celle des six régions du dépôt. La norme donne la fin de semaine et le premier jour de la semaine d'une région avec la méthode `getWeekInfo()` de `Intl.Locale` ; Node 22 n'a que l'ancienne propriété `weekInfo`. Qui la lit aujourd'hui essaie les deux : `locale.getWeekInfo?.() ?? locale.weekInfo` (la prise en charge est traitée au chapitre 11). Si c'est nécessaire, elle entrera dans les préférences de format, à côté du premier jour de la semaine, et pas dans le code des dates.

### Début de semaine et numéro de semaine

Le début et la fin d'une période se calculent avec `startOfWeek`, `startOfMonth` et `endOfMonth`. Le premier jour de la semaine est une préférence de l'utilisateur (chapitre 11) : dans une grande partie de l'Europe (par exemple en France, en Italie et en Allemagne), c'est le lundi, aux États-Unis souvent le dimanche. La fonction le reçoit en paramètre.

Le numéro de semaine est une autre affaire. Dans une grande partie de l'Europe (par exemple en France, en Italie et en Allemagne), on utilise la semaine ISO : elle commence le lundi, et la semaine 1 est celle qui contient le premier jeudi de l'année. Il s'ensuit que l'année de la semaine n'est pas toujours l'année de la date :

```ts
isoWeek('2027-01-01'); // { year: 2026, week: 53 }
isoWeek('2029-12-31'); // { year: 2030, week: 1 }
```

Un rapport "semaine 1 de 2030" qui utilise l'année de la date place le 31 décembre 2029 dans la semaine 1 de 2029, c'est-à-dire un an plus tôt. C'est pourquoi `isoWeek` renvoie toujours l'année avec le numéro. Les États-Unis utilisent souvent une autre numérotation, avec la semaine qui commence le dimanche et la semaine 1 qui contient le 1er janvier : si un produit l'affiche, la numérotation est une préférence à décider, pas un détail.

### L'âge

L'âge à une date se calcule avec `ageInYears(birth, on)`, pas en divisant les jours par 365,25 : la division se trompe sur le jour de l'anniversaire. Le cas particulier est celui d'une personne née un 29 février. La fonction considère l'année révolue le 1er mars dans les années non bissextiles. Certains systèmes juridiques retiennent le 28 février : quand l'âge a un effet juridique (un âge minimum pour un service), la règle doit être décidée avec quelqu'un qui connaît le droit du pays, et écrite dans un test.

## Dates partielles

Toutes les dates n'ont pas de jour. L'expiration d'une carte de paiement est un mois et une année (`12/28`) ; une période de facturation est un mois ; une année de naissance n'est parfois qu'une année.

ISO a aussi une forme pour ces cas : `2028-12` pour le mois, `2028` pour l'année. Le dépôt ne les utilise pas encore, mais la règle est la même : un type à part, pas un jour inventé. Enregistrer l'expiration d'une carte comme `2028-12-01` dit quelque chose de faux, à savoir que la carte expire le premier jour du mois, alors qu'en général elle reste valable jusqu'au dernier. Quand ce sera nécessaire, le module aura un type `IsoMonth` avec sa fonction de lecture, et la proposition doit venir avant de l'écrire.

## Les dates dans les tableaux et les filtres

Un tableau de commandes affiche des dates, les trie et les filtre. Chacune de ces étapes a sa règle.

Pour trier, on utilise la valeur ISO, pas le texte affiché. Si l'on triait le texte `01/02/2026` et `01/12/2026`, décembre finirait après février seulement par hasard, et `01/01/2027` finirait avant les deux. La colonne affiche le format de l'utilisateur, mais le tri travaille sur la donnée.

Pour filtrer par intervalle, il faut décider si les bornes sont incluses. Un filtre "du 1er au 31 décembre" inclut généralement le 31 : l'utilisateur cherche les commandes de ce jour-là. `isInRange` est inclusive par défaut, et le cas exclusif doit être écrit explicitement, comme dans "avant le 15".

Avec les instants, le filtre a un piège. Le filtre "jusqu'au 31 décembre" appliqué aux instants sous la forme `createdAt <= '2026-12-31T00:00'` exclut tout le 31 sauf minuit. La forme correcte est "avant le début du jour suivant" : `createdAt < début du 1er janvier`, avec le début calculé dans le fuseau de l'utilisateur (chapitre 13). Un filtre sur des jours s'écrit avec des jours ; un filtre sur des instants, avec une borne exclue.

Un écran qui affiche une colonne de dates utilise `dateFromIsoDate` et le formateur, ou directement le composant `DateText`, et trie avec la comparaison ISO.

## Accessibilité des dates

Les dates sont du texte, et les règles du chapitre 11 sur les formats s'appliquent : elles sont lues à voix haute, et la forme courte est ambiguë aussi pour la personne qui écoute.

- **Le texte long là où la forme courte est ambiguë.** "03/12/26" lu par un lecteur d'écran donne "zéro trois barre oblique douze barre oblique vingt-six" ou une date, selon le lecteur. Dans les tableaux denses, le style `short` convient à l'œil, mais les dates importantes (une échéance, une date de livraison) s'affichent dans le style `medium` ou `long`, qui disent le mois en toutes lettres.
- **Le format attendu est dans le texte d'aide, pas seulement dans le placeholder.** Le placeholder disparaît quand on tape, et beaucoup de lecteurs d'écran ne le lisent pas. L'exemple de format va dans le texte d'aide relié avec `aria-describedby`, comme le fait déjà le composant `Input`.
- **Le temps relatif a besoin de la date.** "Dans 3 jours" est clair, mais ne dit pas quel jour. Là où c'est important, le composant ou la cellule affiche aussi la date, ou la place dans le `title` et dans un texte pour les lecteurs d'écran.
- **L'erreur est sur le champ.** Le message de `field.dateError` est relié au champ et le marque comme non valide, comme pour tout champ depuis le chapitre 3 ; le composant `Input` du chapitre 8 le fait de lui-même.

## Dans le catalogue et dans les tests

Le catalogue Storybook montre le composant `DateText` avec des dates fixes. Aucune story n'utilise "aujourd'hui" : une telle story change tous les jours, et un test visuel échoue sans que le code ait changé. Le composant a cinq stories : le jour, le jour en style long, l'instant, la date et heure locales, et la Saint-Sylvestre (le 31 décembre : le cas où un décalage d'un jour change aussi l'année).

Une date fixe ne suffit pas à rendre une story stable. La story `Instant` affiche 9:30 UTC dans le fuseau de la personne qui ouvre le catalogue : 10:30 à Rome, 1:30 à Los Angeles. C'est le comportement voulu du composant, mais un test visuel qui la compare à une image enregistrée doit toujours tourner dans le même fuseau. Le chapitre 13 ajoute le fuseau aux préférences, et à partir de là la story pourra le fixer.

Les tests des conversions doivent être écrits dans les deux sens. Du texte à la donnée : `parseIsoDate` reconnaît les bonnes formes et refuse les mauvaises, `parseDate` lit `13/12/2026` en italien et `12/13/2026` en anglais. De la donnée au texte : `isoDateFromDate` et `dateFromIsoDate` restent sur le même jour, et le formateur écrit le format de la région. Un test dans un seul sens ne suffit pas : une conversion qui fonctionne dans un sens et se trompe dans l'autre passe inaperçue.

Ils doivent aussi être écrits dans plusieurs fuseaux. Beaucoup d'erreurs de dates ne se voient pas dans votre propre fuseau : le minuit UTC de `new Date('2026-12-13')` correspond à une heure du matin le même jour à Rome, et le jour semble juste. Le même code à Los Angeles affiche le 12. `iso.test.mjs` répète les conversions dans cinq fuseaux : Rome, Los Angeles, Kiritimati (quatorze heures d'avance sur UTC), Calcutta (avec la demi-heure) et São Paulo. Dans Node, il suffit d'affecter `process.env.TZ` pour que `Date` change de fuseau ; une petite fonction du test, `withTimeZone`, le change et le rétablit. Les dates choisies sont celles où les erreurs se voient : le 1er janvier, le 31 décembre, le 29 février, les jours de changement d'heure, et le 4 novembre 2018, quand à São Paulo l'heure changeait à minuit et que la journée commençait à une heure.

`npm run check:dates` exécute deux vérifications : `check-dates.mjs` et les tests de `iso.test.mjs`. La première cherche dans le code les formes reconnaissables des erreurs typiques : `new Date` ou `Date.parse` avec une date ISO écrite à la main, `toISOString()` coupé pour obtenir le jour, `valueAsDate`. La vérification a une limite, et il est juste de le dire : elle cherche du texte, et elle ne voit pas `new Date(variable)` ni un `Date` passé à `JSON.stringify` à l'intérieur d'un objet. Ces cas sont arrêtés par les types, parce qu'un `IsoDate` n'est pas un `Date`, et par la revue. Une vérification qui passe dit que les formes les plus courantes sont absentes, pas que le code est correct.

## Règles pour l'IA

Un assistant d'IA qui écrit du code avec des dates a trois habitudes dangereuses : il utilise `new Date(string)` parce que c'est la première chose qu'il trouve, il écrit dans les données le format local des exemples, et il met un `Date` dans l'objet qu'il envoie à l'API parce que c'est le type qu'il a sous la main. Les règles vont dans `CLAUDE.md`, où l'assistant les lit avant chaque modification.

Les règles à ajouter sont les suivantes :

- Dans les données et les échanges, les dates sont uniquement en ISO : `YYYY-MM-DD` pour les jours, RFC 3339 pour les instants.
- Chaque champ qui contient une date déclare son type : `IsoDate` pour le jour, `IsoInstant` pour l'instant, `LocalDateTime` pour la date et heure sans fuseau. Le type ne change pas en chemin.
- Ne pas écrire `new Date(string)` ni `Date.parse` sur une date. Pour un jour, utiliser `dateFromIsoDate` ; pour reconnaître un texte qui vient d'une API, les fonctions `parse…` de `iso.ts` ; pour un texte saisi, `parseDate`.
- Les données qu'on enregistre ou qu'on envoie ne contiennent pas de `Date`. Ne pas utiliser `toISOString()` pour obtenir le jour, ni `valueAsDate`.
- L'affichage passe par les formateurs (`date`, `time`, `dateTime`, `localDateTime`) et par le composant `DateText`. La date et l'heure ne se composent pas en concaténant des textes. Dans un champ de texte, la date s'écrit avec `dateForInput`, la forme que `parseDate` relit.
- "Aujourd'hui" s'obtient avec `today()`, et dans les tests avec une horloge fixe.

Les règles entrent dans `CLAUDE.md` comme une section à part, "Dates (chapter 12)", et à partir d'ici elles valent pour toute version active : toutes les versions suivantes, jusqu'à la 15, contiennent `src/date/iso.ts` et la vérification `check:dates`.

Le prompt d'exemple pour le formulaire avec une échéance se trouve dans `ai/example-prompts.md`. Il dit explicitement que le formulaire n'existe pas et doit être créé dans un nouveau fichier : un prompt qui renvoie à un fichier inexistant pousse l'assistant à l'inventer ou à modifier le mauvais. Le prompt demande un champ qui produit un `IsoDate`, refuse les dates illisibles avec la clé `field.dateError`, calcule la limite avec `addBusinessDays` et `today()`, et ne touche à aucun autre fichier.

## Le dépôt après ce chapitre

La version du chapitre 12 se trouve dans `design-system/chapter-12/`. Elle part du chapitre 11 et ajoute :

- `src/date/iso.ts` : les trois types de date et les fonctions sur les dates ISO, sans nouvelle dépendance.
- `src/date/iso.test.mjs` et `src/date/check-dates.mjs` : les tests des conversions, répétés dans cinq fuseaux, et la vérification des erreurs typiques.
- Les formateurs `dateTime`, `localDateTime` et `dateForInput` dans `src/i18n/formats.ts`, avec leurs tests.
- `src/ui/DateText.tsx` et `src/ui/DateText.stories.tsx` : le composant qui affiche une date, avec le type de donnée comme propriété, et ses stories à dates fixes.
- La clé `field.dateError` dans les cinq dictionnaires, avec l'exemple dans le format de la région.
- La commande `npm run check:dates`, ajoutée à `npm run check`.

Les versions précédentes ne changent pas.

## Essayez

Ouvrez `design-system/chapter-12/` et lancez `npm run check:dates`. La commande doit dire qu'il n'y a pas d'usages directs qui décalent le jour, et tous les tests doivent passer.

Lancez ensuite `npm run check` depuis le même dossier : tokens, traductions, formats, dates, CSS, types, build de l'application et build de Storybook doivent passer.

Essayez ensuite un fuseau lointain. Sous macOS ou Linux, `TZ=Pacific/Kiritimati npm run check:dates` doit donner le même résultat. Pour voir une erreur, écrivez dans un fichier de `src/` une ligne avec `new Date('2026-12-13')` et relancez la vérification : elle doit la signaler. Puis supprimez-la.

Enfin, ouvrez Storybook (`npm run storybook`) et cherchez la story `Components/DateText`. Comparez `Day` et `EndOfYear` : le 13 et le 31 décembre. Changez le format avec le sélecteur : le texte change, la date reste la même. Ouvrez `Instant` et `LocalTime` avec le format `en-US`, puis `it-IT` : l'ordre du jour et du mois et le cycle horaire changent, et la date et l'heure restent jointes comme le veut la région.

## Questions fréquentes

**Pourquoi ne pas utiliser `Temporal` ?** Parce que Node 22, la version minimale du dépôt, ne l'a pas : c'est une norme prévue dans ES2027, arrivée dans Node avec la version 26. Quand la prise en charge sera là où il le faut, le choix sera refait avec l'utilisateur ; les trois types du dépôt correspondent déjà aux types de `Temporal`.

**Pourquoi pas une bibliothèque de dates ?** Parce que le dépôt a besoin de peu de fonctions, et qu'une nouvelle dépendance doit être confirmée (règle 7 de `CLAUDE.md`). Si les cas se multiplient, avec des fuseaux et des calendriers différents, la bibliothèque devient le bon choix : la décision appartient à l'utilisateur.

**Le champ natif `type="date"` suffit-il ?** Pour une date de naissance ou une échéance, oui, s'il est acceptable que le format suive le navigateur et non les préférences de l'utilisateur. Il ne suffit pas pour un calendrier avec des jours désactivés : il faut alors un composant à part, à proposer avant de le construire.

**Pourquoi `addMonths` tronque-t-elle le jour ?** Parce que le 31 février n'existe pas. La date la plus proche que le calendrier possède est le 28 février, ou le 29 dans les années bissextiles.

**`businessDaysBetween` compte-t-elle le jour de départ ?** Oui, parce qu'elle compte les jours d'un intervalle, bornes incluses. `addBusinessDays` ne le compte pas, parce qu'elle répond à "trois jours ouvrés après". Ce sont deux questions différentes.

**Le composant `DateText` affiche-t-il l'heure locale ou UTC ?** Pour l'instant, il affiche l'heure locale de la personne qui regarde. Pour la date et heure locales, il affiche l'heure telle qu'elle est écrite, sans conversion. Le chapitre 13 explique comment choisir le fuseau de l'utilisateur ou celui de l'événement.

**Dois-je trier sur le texte affiché, par cohérence ?** Non. Le texte change avec la région, et l'ordre changerait avec l'utilisateur. Le tri sur la donnée ISO donne le même résultat pour tout le monde.

**Un `IsoDate` est-il sûr même s'il vient d'un `as IsoDate` ?** Non. Le compilateur fait confiance au forçage. En dehors de `iso.ts`, une date s'obtient uniquement avec les fonctions qui la contrôlent.

## Récapitulatif

Les dates ont deux formes : la donnée, toujours en ISO, et le texte pour la personne, qui dépend de la région. Le type de donnée se choisit pour chaque champ : date calendaire, instant avec fuseau, date et heure locales, chacun avec son type TypeScript et sa fonction de lecture. `Date` sert à afficher, pas à calculer sur des jours ni à échanger des données : `new Date(string)`, `toISOString()`, `valueAsDate` et `JSON.stringify` décalent le jour, et le dépôt les contrôle là où il le peut. La validation contrôle chaque partie, parce que `Date.parse` accepte des dates qui n'existent pas. Les conversions passent par quelques fonctions, dans les deux sens, et les tests les essaient dans plusieurs fuseaux. La date et l'heure se joignent avec `dateTime`, pas en concaténant des textes. Le composant `DateText` écrit l'élément `time` avec l'attribut ISO, qui sert aux programmes ; pour les personnes, c'est le texte qui compte. Le chapitre 13 reprend le problème des fuseaux horaires, où le type de l'instant devient décisif.

## Erreurs courantes

**Utiliser `new Date('2026-12-13')` pour un jour.** C'est minuit UTC, et à l'ouest de Greenwich c'est la veille. Le bug n'apparaît que pour certains utilisateurs. La solution est `dateFromIsoDate`.

**Mettre un `Date` dans les données à envoyer.** `JSON.stringify` l'écrit comme un instant UTC, et à Rome minuit le 13 devient le 12. Les données contiennent l'`IsoDate`.

**Enregistrer le texte affiché.** Une date enregistrée comme `13/12/2026` ne peut être ni triée ni lue de façon sûre. La donnée s'enregistre en ISO ; le texte se déduit de la donnée.

**Trier sur le texte.** `02/01/2027` vient avant `13/12/2026` si l'on compare les chaînes. Le tri doit se faire sur la valeur ISO.

**Utiliser `toISOString()` ou `valueAsDate` pour obtenir le jour.** Les deux passent par UTC. Pour le jour local, utilisez `isoDateFromDate` ; pour le champ natif, `parseIsoDate(field.value)`.

**Traiter un jour comme un instant.** Une échéance enregistrée avec une heure et un fuseau change de jour avec le fuseau de la personne qui la lit. Le type doit être choisi pour chaque champ.

**Valider un instant avec `Date.parse`.** Il accepte le 30 février et 24:00 et les décale. Utilisez `parseIsoInstant`.

**Accepter le 31 février.** `new Date(2026, 1, 31)` devient le 3 mars sans avertissement. Pour une date saisie, `parseDate` la refuse.

**Concaténer la date et l'heure.** `date(d) + ' ' + time(d)` perd la ponctuation et l'ordre de la région. Utilisez `dateTime`.

**Utiliser l'année de la date pour la semaine.** Le 31 décembre 2029 est dans la semaine 1 de 2030. `isoWeek` renvoie aussi l'année.

**Utiliser la date du jour dans les stories et les tests.** Le résultat change tous les jours. Passez une horloge fixe à `today`.

**Tester les dates uniquement dans votre propre fuseau.** Beaucoup d'erreurs n'apparaissent qu'à l'ouest de Greenwich ou loin vers l'est. Les tests tournent dans plusieurs fuseaux.

**Mettre les jours fériés dans le code.** Ils changent selon le pays et l'entreprise. Ils doivent être passés en liste.

## Questions de révision

- Un champ date enregistre-t-il un `IsoDate`, et non un texte au format de l'utilisateur ni un `Date` ?
- Chaque champ date déclare-t-il son type parmi jour, instant et date et heure locales ?
- Le code évite-t-il `new Date(string)`, `Date.parse`, `toISOString()` pour le jour et `valueAsDate` ?
- Les dates qui arrivent de l'API passent-elles par `parseIsoDate`, `parseIsoInstant` ou `parseLocalDateTime` ?
- Le 31 février, le 29 février d'une année non bissextile et l'année sur deux chiffres sont-ils refusés, avec un message qui dit quoi écrire ?
- La date et l'heure ensemble passent-elles par `dateTime` ?
- Le tri d'un tableau utilise-t-il la valeur ISO, et le filtre sur les instants exclut-il la borne finale ?
- Les stories et les tests utilisent-ils des dates fixes et une horloge fixe ?
- Les tests des conversions tournent-ils dans plusieurs fuseaux ?
- `npm run check:dates` passe-t-il ?

## Exercice

Ajoutez au formulaire d'une commande le champ "date de livraison prévue", qui doit tomber au moins trois jours ouvrés après la date de la commande. Le champ enregistre un `IsoDate`. La limite se calcule avec `addBusinessDays`, avec la liste des jours fériés passée en paramètre ; la date de la commande vient de `today()`, avec une horloge fixe dans les tests. La valeur `02/31/2026` et la valeur `12/13/26` produisent le message de la clé `field.dateError`. Écrivez un test pour une commande du 23 décembre, avec Noël et la Saint-Étienne (25 et 26 décembre) parmi les jours fériés, et un autre pour une commande passée un vendredi. La liste dépend du pays : le 26 décembre est un jour férié national en Italie, mais pas en France.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve dans l'annexe D.

- *ISO 8601-1:2019* (ISO, 2019), avec l'amendement Amd 1:2022 : fiche dans le catalogue ISO, `https://www.iso.org/standard/70907.html`, et page du comité ISO/TC 154, `https://www.isotc154.org/standards/iso-8601-1-2019/`.
- *RFC 3339, Date and Time on the Internet: Timestamps* (IETF, 2002), `https://www.rfc-editor.org/rfc/rfc3339`.
- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
- *Temporal documentation* (TC39), `https://tc39.es/proposal-temporal/docs/`, et prise en charge dans les navigateurs et dans Node (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal`.
