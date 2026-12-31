<!--
Niveau : avancé
Dépendances : chapitres 11 et 12
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 13 : fuseaux horaires

**Niveau : avancé.** À la fin de ce chapitre, vous saurez enregistrer, afficher et saisir des instants et des heures locales dans des fuseaux différents, en gérant l'heure d'été.

Une application d'entreprise a des utilisateurs, des clients et des serveurs à des endroits différents. Le même instant correspond à 9:00 à Milan, 8:00 à Londres et 3:00 à New York, et chacun s'attend à lire sa propre heure. Le chapitre 12 a séparé le jour de l'instant : un anniversaire est un jour, la création d'une commande est un instant. Ce chapitre traite des instants et des heures locales : comment les enregistrer, dans quel fuseau les afficher, comment les faire saisir, et ce qui se passe quand l'horloge d'un lieu change.

Le format ISO du chapitre 12 est le même ici. Un instant s'écrit `2026-12-13T08:00:00Z`, avec le `Z` qui signifie "UTC". Pour la date calendaire, les trois types de date et le format ISO, la référence est le chapitre 12. Les exemples adoptent le point de vue d'une entreprise basée à Milan : son fuseau est `Europe/Rome`, dont les tests vérifient les dates et les décalages.

Version du design system : `design-system/chapter-13/`. Elle part de la version du chapitre 12 et ajoute le module `src/date/timezones.ts`, le fuseau parmi les préférences de format, et les propriétés `timeZone` et `withTimeZone` du composant `DateText`.

## Le même instant, des heures différentes

Une réunion fixée à 9:00 à Milan est un seul moment. Quelqu'un qui la lit à Londres la voit à 8:00, et à New York à 3:00 du matin. Personne ne se trompe : chacun lit le même instant sur sa propre horloge. Le problème commence quand le logiciel oublie cette différence.

Il y a deux erreurs typiques, et elles viennent presque toujours de la même habitude : écrire l'heure que le serveur a en tête.

- **L'heure du serveur montrée à l'utilisateur.** Le serveur tourne en UTC, ou dans le fuseau du centre de données. Une commande créée à 8:00 UTC apparaît à 8:00 à Milan, une heure avant l'heure réelle, et le client de New York la voit à 8:00, cinq heures après le moment où elle a eu lieu pour lui.
- **Le rendez-vous qui glisse d'une heure.** Une réunion fixée à 9:00 à Milan en décembre est enregistrée comme 8:00 UTC. Fin mars, l'Union européenne, France et Italie comprises, passe à l'heure d'été, 8:00 UTC devient 10:00 à Milan, et la réunion de tous les lundis glisse d'une heure sans que personne ait rien changé.

Les deux problèmes ont la même racine : l'heure a été enregistrée sans le lieu auquel elle appartient, ou avec le mauvais lieu. Les règles de ce chapitre l'évitent.

![Un instant enregistré en UTC et lu par trois cadres : Milan lit 09:00, Londres 08:00 et New York 03:00. Il n'y a qu'une seule valeur ; ce qui change, c'est l'horloge avec laquelle on la lit](images/13-01-same-instant-three-clocks.svg)

*Figure 13.1 : un seul instant enregistré en UTC, lu avec trois horloges : Milan, Londres et New York.*

## UTC, décalage, fuseau

Trois mots sont employés comme synonymes, et ils ne le sont pas.

- **UTC** est la référence : l'horloge universelle, sans heure d'été et sans pays. Un instant enregistré en UTC ne change jamais de sens.
- **Le décalage** est la différence avec UTC à un instant précis : `+01:00` signifie "une heure d'avance sur UTC". Il vaut pour ce moment-là, pas pour un lieu. Une heure plus tard, le décalage peut être différent.
- **Le fuseau horaire** (time zone) est le nom d'un lieu avec ses règles, par exemple `Europe/Rome`. Du fuseau, on obtient le décalage pour chaque instant, et le fuseau sait quand il change.

La différence compte parce que le décalage ne suffit pas à décrire un lieu. Milan en décembre est à `+01:00` ; en juillet, à `+02:00`. Si vous enregistrez `+01:00` pour "Milan", en juillet le rendez-vous est faux d'une heure. Enregistrer seulement le décalage, c'est enregistrer une photographie, pas la règle.

Le dépôt le montre dans le code. La fonction `offsetOf` de `src/date/timezones.ts` reçoit un instant et un fuseau et renvoie le décalage de ce moment. Dans les exemples du chapitre, les instants et les jours sont écrits comme du texte par souci de brièveté ; dans le code TypeScript, ils passent par `parseIsoInstant` et `asIsoDate`, comme au chapitre 12.

```ts
offsetOf('2026-12-13T08:00:00Z', 'Europe/Rome')  // "+01:00"
offsetOf('2026-07-13T08:00:00Z', 'Europe/Rome')  // "+02:00"
```

### UTC, GMT et Z

Trois notations créent de la confusion. `Z` à la fin d'un instant signifie décalage zéro : c'est UTC. GMT est le nom historique de l'heure de Greenwich, et c'est aujourd'hui surtout le nom de l'heure normale britannique : le fuseau `Europe/London` est en GMT l'hiver et en BST l'été, donc "heure de Londres" et "UTC" ne coïncident qu'environ cinq mois par an, de fin octobre à fin mars. Dans le code et dans les données, on écrit UTC ; GMT n'apparaît que comme texte qu'`Intl` produit pour l'utilisateur ("GMT-5").

### Les noms des fuseaux

Le fuseau s'écrit sous la forme d'un nom IANA, `Continent/Ville`. La base de données des fuseaux horaires de l'IANA (appelée aussi tz ou zoneinfo) est la liste publique des fuseaux et de leur histoire, et les systèmes d'exploitation, les bases de données et les navigateurs l'utilisent.

`Intl` accepte pourtant bien plus que ce que le design system veut dans ses données. Il accepte `+01:00`, qui est un décalage fixe ; `CET` et `EST`, qui sont des abréviations ; `Etc/GMT+1`, qui est une zone fixe avec le signe inversé (elle vaut UTC−1, selon une convention des systèmes Unix) ; et `europe/rome` en minuscules. Autant de valeurs qui, une fois enregistrées, produisent des erreurs plus tard. C'est pourquoi le dépôt a deux fonctions :

- `canonicalTimeZone(text)` renvoie le nom sous lequel le fuseau s'enregistre, ou `null`. Elle refuse les décalages, les abréviations et les zones fixes, admet `UTC`, et corrige les majuscules : `europe/rome` devient `Europe/Rome`.
- `isValidTimeZone(name)` indique si le nom est déjà sous la forme sous laquelle il s'enregistre. Une valeur qui vient de l'extérieur (une API, un fichier importé) passe d'abord par `canonicalTimeZone`.

```ts
canonicalTimeZone('europe/rome')    // "Europe/Rome"
canonicalTimeZone('+01:00')         // null: an offset is not a place
canonicalTimeZone('CET')            // null: an abbreviation is not a place
canonicalTimeZone('Asia/Calcutta')  // "Asia/Kolkata"
isValidTimeZone('Europa/Roma')      // false
```

Le dernier exemple montre un problème moins connu. La base de l'IANA renomme les fuseaux quand le nom d'une ville change : `Europe/Kiev` est devenu `Europe/Kyiv`, `Asia/Calcutta` est devenu `Asia/Kolkata`. Les moteurs JavaScript, eux, suivent les identifiants du CLDR, qui ne changent jamais, et renvoient l'ancien nom même quand ils reçoivent le nouveau : à qui demande `Europe/Kyiv`, Node 22.23 et Chromium 158 répondent `Europe/Kiev` (vérifié en décembre 2026). Pour une application qui montre le nom du fuseau à un utilisateur ukrainien, ce n'est pas un détail. Le dépôt garde une petite table des noms changés, et `canonicalTimeZone` comme `availableTimeZones` renvoient le nom actuel. La table couvre les noms les plus visibles ; un nom absent reste celui qu'écrit l'environnement d'exécution, qui est de toute façon valide. Si un jour un moteur renvoie déjà le nom actuel, la table ne fera rien : il ne faut pas la supprimer, parce que d'autres moteurs peuvent rester en retard.

### La base change

La base des fuseaux n'est pas fixée une fois pour toutes. Les pays changent leurs règles, et ils le font souvent : ces dernières années, le Brésil a aboli l'heure d'été (2019), le Mexique aussi, pour presque tout le pays (2022), l'Égypte l'a rétablie (2023), le Kazakhstan a unifié ses fuseaux (2024), et le Groenland a changé de fuseau puis adopté l'heure d'été. À chaque fois, la base publie une nouvelle version, et les systèmes la reçoivent avec leurs mises à jour.

Le design system ne copie pas la base dans le code : il interroge l'environnement d'exécution avec `Intl`, et `availableTimeZones()` renvoie la liste que cet environnement connaît. La conséquence à garder en tête est que le navigateur et le serveur peuvent avoir des versions différentes de la base. Un serveur à jour et un navigateur vieux d'un an, pour un pays qui vient de changer ses règles, calculent deux instants différents pour la même heure locale future. La section "Ce qu'il faut enregistrer" explique pourquoi la bonne donnée rend ce problème inoffensif.

## L'heure d'été

Deux fois par an, l'horloge de nombreux pays change. En France et en Italie, l'horloge passe de 02:00 à 03:00 le dernier dimanche de mars, et revient de 03:00 à 02:00 le dernier dimanche d'octobre. Le jour du changement a des heures étranges, et le logiciel doit en tenir compte de trois façons.

**L'heure qui n'existe pas.** Le 29 mars 2026, 02:30 n'existe pas : l'horloge saute de 02:00 à 03:00. Un champ qui accepte "02:30" et l'enregistre comme un instant ne sait pas où le placer. Le design system distingue trois cas avec `localTimeStatus` : l'heure est normale, n'existe pas, ou se répète.

**L'heure qui existe deux fois.** Le 25 octobre 2026, l'horloge revient de 03:00 à 02:00, et 02:30 se répète. Laquelle des deux veut-on dire ? La réponse tient à la façon de choisir : `instantFromLocalTime` avec `'earlier'` prend la première occurrence (00:30 UTC), avec `'later'` la seconde (01:30 UTC). Il faut le décider et l'écrire, pas le laisser au hasard.

**Les jours de 23 et de 25 heures.** Le 29 mars a 23 heures : il va de 23:00 UTC le 28 à 22:00 UTC le 29. Le 25 octobre en a 25. Un calcul qui ajoute 24 heures à un instant se trompe deux jours par an, sans que personne le remarque.

![Deux lignes du temps de l'horloge de Rome. Le 29 mars, 02:30 n'existe pas et l'horloge saute à 03:00. Le 25 octobre, 02:30 se répète, une fois à 00:30 UTC et une fois à 01:30 UTC](images/13-02-dst-jump-and-repeat.svg)

*Figure 13.2 : le 29 mars, 02:30 n'existe pas ; le 25 octobre, cette heure existe deux fois, à 00:30 et à 01:30 UTC.*

La différence entre "dans 24 heures" et "demain à la même heure" est la forme la plus courante de l'erreur. Le samedi 28 mars à 09:00, heure de Rome, "dans 24 heures" correspond au dimanche à 10:00, heure de Rome, tandis que "demain à la même heure" correspond au dimanche à 09:00. Les deux expressions disent des choses différentes, et un rappel doit utiliser celle que l'utilisateur a en tête. Le design system a la seconde, qui conserve aussi les secondes et les millisecondes :

```ts
sameTimeTomorrow('2026-03-28T08:00:00Z', 'Europe/Rome')  // "2026-03-29T07:00:00.000Z": Sunday at 09:00
```

Les fonctions qui transforment une heure locale en instant suivent la même règle que les calendriers (RFC 5545) : `instantFromShiftedLocalTime` avance une heure inexistante d'autant que l'horloge saute, donc 02:30 le 29 mars devient 03:30, et pour une heure répétée, elle prend la première occurrence. Elle ne renvoie jamais `null`, et c'est le bon choix pour les récurrences. `instantFromLocalTime`, en revanche, renvoie `null` pour une heure qui n'existe pas : c'est le bon choix pour un champ, où l'utilisateur doit être averti.

## Le monde n'est pas votre fuseau

Si vous écrivez du code en pensant seulement à votre propre fuseau, vous voyez l'heure d'été comme "une heure de plus au printemps, une heure de moins à l'automne". Le reste du monde a d'autres règles, et chacune casse une hypothèse différente. Les tests du dépôt en fixent quelques-unes, parce que c'est là qu'un calcul écrit en pensant à un seul pays se casse.

- **Les décalages non entiers.** L'Inde est à `+05:30`, le Népal à `+05:45`, une partie de l'Australie à `+09:30`. Un calcul qui arrondit à l'heure se trompe d'une demi-heure ou de trois quarts d'heure.
- **L'heure d'été d'une demi-heure.** L'île Lord Howe, en Australie, déplace l'horloge de trente minutes : l'hiver, elle est à `+10:30`, l'été à `+11:00`. Le 4 octobre 2026, 02:15 n'existe pas.
- **L'hémisphère sud.** À Sydney, l'heure d'été va d'octobre à avril. Le 5 avril 2026, 02:30 se répète, alors qu'en Europe l'heure d'été vient de commencer. Une réunion entre Milan et Sydney change d'écart quatre fois par an, pas deux.
- **Le changement à minuit.** Dans certains pays, l'horloge changeait à minuit : à São Paulo, le 4 novembre 2018, l'horloge est passée de 00:00 à 01:00, et cette journée a commencé à une heure. Un code qui construit "le début du jour" avec `T00:00` tombe sur une heure qui n'existe pas. `dayRangeInTimeZone` utilise `instantFromShiftedLocalTime` et renvoie le premier instant existant du jour.
- **Un jour sauté.** Les Samoa, fin 2011, ont déplacé la ligne de changement de date : le 29 décembre a été suivi du 31. Le 30 décembre 2011 n'existe pas aux Samoa, et `dayRangeInTimeZone` renvoie un intervalle de durée nulle, dans lequel aucune commande ne peut tomber.
- **Des règles qui ne suivent pas les saisons.** Le Maroc est à `+01:00` presque toute l'année, mais revient à `+00:00` pendant le ramadan, qui tombe chaque année à une période différente. Aucune règle "mars et octobre" ne le décrit.
- **L'heure moyenne locale.** Avant que les fuseaux existent, chaque ville avait son heure, avec des secondes : Rome était à `+00:49:56`. Le décalage écrit selon RFC 3339 n'a pas de secondes, et `offsetOf` l'arrondit à `+00:50`. Cela ne concerne que des dates historiques, mais une archive de documents du XIXe siècle tombe en plein dedans.

Il n'y a qu'une leçon : on n'écrit pas de règle sur l'heure dans le code. On interroge le fuseau, pour l'instant dont on a besoin.

## Ce qu'il faut enregistrer

La règle de base est simple : **les instants s'enregistrent en UTC et ne se convertissent qu'à l'affichage.** La base de données contient `2026-12-13T08:00:00Z`. Sur l'écran Orders, le client de Milan voit 09:00, celui de New York 03:00. La valeur dans les données est la même pour tout le monde, et cela rend les comparaisons, les tris et les filtres corrects sans avoir à y penser.

Certaines données, pourtant, ne sont pas des instants.

**Les événements futurs dans un lieu.** Un rendez-vous fixé à "9:00 à Milan le 10 mai" est écrit par une personne dans un lieu. Si vous n'enregistrez que l'UTC calculé aujourd'hui, et que le gouvernement change les règles entre-temps, le rendez-vous se déplace sans raison. Dans ces cas, on enregistre l'heure locale et le fuseau : `2026-05-10T09:00` (le type `LocalDateTime` du chapitre 12) avec `Europe/Rome`. La valeur UTC se calcule quand il le faut, avec `instantFromLocalTime`, et se recalcule si la base change.

C'est aussi la réponse au problème des bases différentes dans le navigateur et sur le serveur. Si la donnée est l'heure locale avec le fuseau, l'erreur d'une base ancienne reste dans le calcul d'un instant, qui peut être refait ; elle n'entre pas dans les données.

**Les rendez-vous récurrents.** "Tous les lundis à 9:00" suit le lieu, pas UTC. Un rendez-vous récurrent enregistré comme une liste d'instants UTC se déplace d'une heure deux fois par an. Enregistré comme une règle (jour de la semaine, heure locale, fuseau), il reste à 9:00 à Milan toute l'année. La fonction `nextOccurrences` calcule les instants à partir d'une règle :

```ts
nextOccurrences({ weekday: 1, time: '09:00', timeZone: 'Europe/Rome' }, '2026-03-23', 2)
// ["2026-03-23T08:00:00.000Z", "2026-03-30T07:00:00.000Z"]
```

Le lundi 23 mars, 09:00 correspond à 08:00 UTC, parce que l'heure d'été n'a pas encore commencé. Le lundi 30, c'est 07:00 UTC. En UTC, la valeur change ; dans le lieu, non.

La fonction contrôle la règle avant de calculer : une heure écrite `9:00`, un fuseau `Europa/Roma` ou un jour `7` sont refusés avec un message qui dit ce qui ne va pas dans la règle. C'est un choix délibéré : sans le contrôle, l'erreur viendrait de l'intérieur, avec un message sur une heure construite par la fonction, que la personne qui a écrit la règle ne reconnaît pas. La règle du dépôt ne couvre que la récurrence hebdomadaire, sans date de fin et sans exceptions. Un vrai calendrier en a besoin, et le format à imiter est celui de RFC 5545 (`RRULE`), qui les prévoit.

**La date calendaire ne se convertit pas.** Un anniversaire, une échéance de paiement, un jour de fermeture sont des jours du calendrier, pas des instants. Le 13 décembre est le 13 décembre à Milan, à Londres et à New York. Le convertir en instant reviendrait à choisir un fuseau à la place de l'utilisateur, et l'échéance glisserait d'un jour pour toute personne située à l'ouest. Le chapitre 12 utilise pour cela le type `IsoDate`, et le composant `DateText` avec `kind: 'day'` n'affiche jamais d'heure.

Le type de donnée décide de la règle. C'est pourquoi le composant `DateText` reçoit `kind: 'day'`, `'instant'` ou `'local'`, et ne déduit pas le comportement de la valeur. Le fuseau des préférences ne s'applique qu'aux instants : un jour et une date et heure locales s'affichent tels qu'ils sont écrits, quel que soit le fuseau choisi par l'utilisateur.

### Dans la base de données

Les types des bases de données suivent la même distinction, mais leurs noms sont trompeurs.

- Dans PostgreSQL, `timestamptz` ("avec fuseau") n'enregistre pas le fuseau : il convertit en UTC à l'entrée, en utilisant le décalage de la valeur ou le fuseau de la session, et enregistre l'instant. C'est le bon type pour les instants. `timestamp` ("sans fuseau") enregistre l'horloge telle qu'elle est écrite : c'est le type pour le `LocalDateTime`, et il lui faut une colonne avec le fuseau à côté.
- Dans MySQL, `TIMESTAMP` convertit du fuseau de la session vers UTC et a une limite en 2038 ; `DATETIME` enregistre l'horloge sans conversion. Le fuseau de la session décide de ce qui entre, et il doit être fixé à UTC dans la connexion.
- Dans SQL Server, `datetimeoffset` enregistre l'instant avec le décalage, mais pas le fuseau : pour un événement futur, cela ne suffit pas, pour la raison donnée dans "UTC, décalage, fuseau".

Pour un événement futur dans un lieu, la conception qui tient est la suivante : l'heure locale (`timestamp` ou `DATETIME`), le fuseau (du texte, écrit par `canonicalTimeZone`) et, si c'est nécessaire pour les filtres, l'instant calculé dans une colonne dérivée, recalculée quand la base des fuseaux change. La colonne dérivée est pratique pour chercher ; les vraies données sont les deux premières.

### Dans les API

À l'entrée, une API peut recevoir des instants avec n'importe quel décalage : `2026-12-13T09:00:00+01:00` et `2026-12-13T08:00:00Z` sont le même instant. Le serveur les reconnaît avec `parseIsoInstant` et les enregistre en UTC. Le décalage fourni par l'appelant ne dit pas le fuseau : `+01:00` peut être Rome, Paris ou Lagos. Si le fuseau est nécessaire, il voyage dans un champ séparé, avec le nom IANA.

Pour le cas de l'événement futur, il existe un format standard qui réunit les deux : RFC 9557, de 2024, ajoute à RFC 3339 le fuseau entre crochets, `2026-05-10T09:00:00+02:00[Europe/Rome]`. C'est le format qu'utilise `Temporal` (chapitre 12). Le dépôt ne le lit pas encore ; c'est la voie à suivre quand une API le propose.

## Quel fuseau utiliser

Il n'y a pas un seul fuseau "juste" pour un écran. Il y en a trois, et chacun répond à une question différente.

- **Le fuseau de l'utilisateur.** Il répond à "quand cela s'est-il passé pour moi ?". C'est en général celui du navigateur, lu avec `browserTimeZone()`. Si l'utilisateur a choisi un fuseau dans son profil, c'est celui du profil : la préférence se trouve à côté des autres préférences de format du chapitre 11, et elle est passée à `FormatProvider` avec la propriété `timeZone`.
- **Le fuseau de l'événement.** Il répond à "à quelle heure cela a-t-il lieu ?". Le vol Milan–New York part à 10:15, heure de Milan : quelqu'un qui le lit à New York doit voir l'heure de Milan, et doit le savoir. C'est pourquoi `DateText` accepte `timeZone` et `withTimeZone`.
- **Le fuseau de l'entreprise.** Il répond à "quand est-ce que cela arrive à échéance ?", pour les clôtures comptables et les échéances fiscales. Un bilan se clôt à minuit dans le pays qui le reçoit, pas à minuit chez la personne qui le prépare.

La décision doit être prise champ par champ, et écrite dans la documentation du champ. Un champ "Échéance" sans fuseau déclaré provoque des discussions pendant des années.

### L'utilisateur qui voyage

Le fuseau du navigateur change avec la position de l'appareil. Un utilisateur de Milan en déplacement professionnel à New York ouvre l'application et voit toutes les heures décalées de six heures. Est-ce ce qu'il veut ? Cela dépend de l'écran. Pour "quand ce message est-il arrivé", oui : il veut l'horloge de l'endroit où il se trouve. Pour le calendrier des réunions à Milan, non : il veut l'heure du lieu de la réunion.

Deux règles gardent le cas sous contrôle. La première : un fuseau choisi dans le profil l'emporte sur celui du navigateur, et l'écran des préférences affiche les deux quand ils diffèrent ("Le fuseau de votre profil est Rome ; cet appareil est à New York"). La seconde : pour les réservations et les événements, ce qui compte est le fuseau de l'événement, pas celui du moment. Le design system ne décide pas à la place de l'application s'il faut avertir l'utilisateur quand les deux fuseaux divergent ; le choix doit être écrit, comme tous ceux de ce chapitre.

## Afficher une heure

Pour afficher une heure, le design system utilise les formateurs de `formats.ts`, qui passent l'option `timeZone` à `Intl.DateTimeFormat`. Le format décide de l'apparence (24 ou 12 heures, ordre, séparateurs), le fuseau décide de l'horloge. Ce sont deux choix différents, et ils restent séparés dans le code aussi : `date`, `time` et `dateTime` reçoivent le fuseau en dernier paramètre, et sans lui ils utilisent celui des préférences.

```tsx
// order.created is the instant 2026-12-13T08:00:00Z
<DateText kind="instant" value={order.created} style="short" timeZone="America/New_York" withTimeZone />
// shows "12/13/26, 3:00 AM EST" in en-US: the short time zone name is written by Intl
```

Une remarque sur le code. Le chapitre 12 demande de ne pas composer la date et l'heure en concaténant des textes, et `dateTime` les produit avec un seul formateur. Le nom du fuseau fait exception, à cause d'une limite d'`Intl` : l'option `timeZoneName` ne se combine pas avec `dateStyle` et `timeStyle`, et le formateur lève une erreur. Le composant demande le nom à part, avec le formateur `timeZoneName`, et l'ajoute après la date et l'heure. Dans toutes les régions du dépôt, le nom du fuseau va à la fin, donc le résultat est correct ; pour une région qui le voudrait ailleurs, la voie est de composer les parties avec `formatToParts`.

### Le nom du fuseau

Le nom du fuseau à côté de l'heure (`withTimeZone`) est nécessaire quand l'heure appartient à un autre lieu, et qu'il faut dire d'où elle vient : "3:00 AM EST" dit qu'il s'agit d'une autre heure, "3:00 AM" ne le dit pas. Quand l'heure est dans le fuseau de l'utilisateur, le nom dans la valeur est superflu et encombre : le composant le laisse de côté si vous ne passez pas `withTimeZone`, et le fuseau est déclaré une seule fois, dans le libellé de la colonne ou du champ ("Création (heure de Rome)").

`Intl` connaît quatre styles de nom, et `timeZoneName` les offre tous :

| Style | en-US, Chicago en décembre | it-IT, Chicago en décembre |
| --- | --- | --- |
| `short` (par défaut) | CST | GMT-6 |
| `generic` | CT | Ora Chicago |
| `long` | Central Standard Time | Ora standard centrale USA |
| `offset` | GMT-6 | GMT-6 |

*Tableau 13.1 : les quatre styles du nom d'un fuseau.*

Le style court a deux défauts. Il est ambigu : CST est l'heure du centre des États-Unis, celle de Cuba et celle de la Chine. Et il dépend de la région : en italien, `Intl` a l'abréviation pour Rome ("CET") mais pas pour Chicago, et écrit le décalage. Pour une heure dans un lieu lointain, le style long ou le style générique est plus clair. Aujourd'hui, `DateText` utilise le style court ; ajouter une propriété pour choisir le style est une modification du contrat du composant, et elle doit être proposée avant d'être faite.

### Deux heures sur la même ligne, et le jour qui change

Afficher deux heures est utile dans bien des cas : un rendez-vous dans un autre pays, une commande avec l'heure du client et celle de l'entrepôt. La forme la plus claire est l'heure de l'événement comme première valeur, et celle de l'utilisateur entre parenthèses : "09:00 Milan (03:00 New York)". Le design system n'impose pas d'ordre ; c'est l'écran qui le décide, et la règle doit être écrite une fois.

Quand les deux heures tombent sur des jours différents, la seconde doit être signalée. Un événement à 15:30 UTC le 13 décembre a lieu à 16:30 à Milan et à 00:30 le 14 à Tokyo. Écrire "16:30 Milan (00:30 Tokyo)" fait-il comprendre à quelqu'un à Tokyo qu'il s'agit de la nuit du 13 au 14, ou de la nuit du 12 au 13 ? La convention des compagnies aériennes résout la question : "00:30 (+1)", c'est-à-dire le lendemain. Le jour s'obtient en comparant `dayInTimeZone` dans les deux fuseaux, avec `daysBetween`. Le composant `DateText` n'affiche pas encore l'indicateur : c'est un ajout à proposer, avec le texte de l'indicateur dans les cinq langues dans `messages.ts`.

### "Aujourd'hui", "hier" et le temps relatif

"Aujourd'hui" et "hier" dépendent du fuseau. Une commande créée à 23:30 UTC le 12 décembre date du 13 pour quelqu'un à Milan, et du 12 pour quelqu'un à New York. Le temps relatif de `formats.ts` compare les jours dans le fuseau de l'utilisateur, pas dans celui du serveur : c'est pourquoi `relativeTime` utilise `dayInTimeZone` avec le fuseau des préférences.

### Accessibilité

Un lecteur d'écran lit les abréviations lettre par lettre : "GMT-5" devient "G M T moins cinq", "CET" devient "C E T". Pour une heure dans le fuseau de l'utilisateur, le problème ne se pose pas, parce que le nom n'est pas affiché. Pour une heure dans un autre lieu, le style long ("heure normale de l'Est nord-américain") s'écoute mieux que l'abréviation. L'élément `time` du chapitre 12 n'aide pas : le lecteur lit le texte, pas l'attribut `datetime`. C'est le texte qui compte.

## Saisir une heure

Le champ dans lequel l'utilisateur tape une heure est le point le plus délicat. Écrire "09:00" ne dit pas où. Le dépôt n'a pas encore de composant pour saisir une date et une heure avec un fuseau, et il ne faut pas le construire sans le proposer : cette section décrit son contrat, c'est-à-dire ce que devra lui faire faire la personne qui le construira.

- **Le fuseau est déclaré.** C'est en général le fuseau de l'événement, s'il y en a un, sinon celui de l'utilisateur. Le libellé ou le texte d'aide le dit : "Heure de Milan". Un champ qui ne déclare pas le fuseau produit en silence un rendez-vous faux.
- **La valeur est une date et heure locales avec le fuseau.** Le champ renvoie `2026-05-10T09:00` avec `Europe/Rome`, pas un instant : l'instant est calculé par qui enregistre, si nécessaire, avec `instantFromLocalTime`.
- **Une heure qui n'existe pas est signalée.** Le 29 mars à 02:30 à Milan, le champ contrôle `localTimeStatus` et affiche une erreur : "Cette heure n'existe pas le 29 mars à Milan, car l'horloge passe de 02:00 à 03:00. Choisissez une autre heure." Ou bien il la déplace avec `instantFromShiftedLocalTime`, en le disant. Le choix doit être fait une seule fois, pour tout le produit.
- **Une heure répétée fait l'objet d'une question.** Le 25 octobre à 02:30, il y a deux instants. Le champ demande lequel ("avant ou après le changement d'heure ?"), ou choisit la première occurrence selon une règle écrite.
- **Un aperçu dans le fuseau de l'utilisateur.** Si le fuseau du champ n'est pas celui de l'utilisateur, le champ affiche sous la valeur l'heure correspondante pour lui : "Pour vous : 03:00 à New York". C'est la vérification que fait d'un coup d'œil la personne qui tape.

Les textes de ces messages sont des textes d'interface, et ils suivent la règle du chapitre 10 : une clé dans `messages.ts`, en anglais, italien, allemand, espagnol et français, avec des variables pour l'heure, le jour et le lieu. Les clés s'ajoutent avec le composant.

### Le sélecteur de fuseau

Le sélecteur de fuseau, lui aussi, est un composant à proposer avant de le construire. Le dépôt fournit les pièces nécessaires, et cette section dit comment les assembler.

- **La liste.** `availableTimeZones()` renvoie un peu plus de quatre cents noms, avec les noms actuels à la place des anciens et avec `UTC`. Elle est triée par nom, mais une liste de quatre cents entrées se cherche, elle ne se fait pas défiler : le composant à utiliser est le `ComboBox`, qui filtre pendant la frappe.
- **La recherche par ville.** Un utilisateur cherche "Milan", et dans la base de l'IANA il n'y a pas Milan : il y a `Europe/Rome`, la plus grande ville du fuseau. `Intl` n'aide pas, parce qu'`Intl.DisplayNames` n'a pas de noms pour les fuseaux. La recherche par ville demande une table écrite par le projet, avec les villes que ses utilisateurs cherchent vraiment et leurs noms dans les cinq langues. C'est une décision de produit, pas du design system.
- **Le libellé de chaque entrée.** Le nom IANA est pour le programme ; la personne a besoin du nom du fuseau et du décalage actuel : "CT (GMT-6)". `timeZoneName` avec les styles `generic` et `offset` les produit. Le style générique n'est pas uniforme : en `en-US`, `Intl` écrit "CT" pour Chicago et "Italy Time" pour Rome ; en italien, il écrit "Ora Chicago" pour Chicago et "CET" pour Rome. Pour une liste homogène, mieux vaut le style long, ou le nom de la ville tiré de la table du projet.
- **La valeur par défaut.** C'est le fuseau du navigateur, et le sélecteur l'affiche clairement, pas comme une entrée vide.

Le sélecteur n'est pas nécessaire sur tous les écrans. Il l'est là où l'utilisateur doit choisir un lieu pour un événement. Là où le fuseau est implicite (l'écran de votre propre calendrier), il n'est pas nécessaire, et l'ajouter embrouille.

## Filtres, regroupements et échéances

"Les commandes du jour" : le jour de qui ? Pour un responsable à Milan, les commandes du jour sont celles créées entre minuit à Milan et le minuit suivant. Pour un entrepôt à New York, c'est un autre intervalle d'instants UTC, de 24 heures, ou de 23 ou 25 le jour du changement d'heure.

La règle est de traduire le jour du fuseau en un intervalle d'instants, et d'envoyer au serveur l'intervalle, pas le jour :

```ts
const { from, to } = dayRangeInTimeZone('2026-12-13', 'Europe/Rome')
// from: "2026-12-12T23:00:00.000Z", to: "2026-12-13T23:00:00.000Z"
// filter on the server: created >= from AND created < to
```

Le serveur n'a pas besoin de connaître le fuseau de l'utilisateur. Il reçoit deux instants, fait deux comparaisons, et le résultat est correct même les jours de 23 et de 25 heures. Il en va de même pour les totaux par jour : un rapport partagé entre Milan et New York regroupe par jour dans le fuseau du rapport, écrit dans le titre ("Commandes par jour, heure de Rome"), pas dans celui du serveur. Un regroupement fait par la base de données avec la fonction de date doit être fait dans le bon fuseau : dans PostgreSQL, `date(created AT TIME ZONE 'Europe/Rome')`, pas `date(created)`, qui utilise le fuseau de la session.

Les échéances sont le même problème vu de l'autre côté. "Au plus tard le 31 décembre" est une date calendaire, mais la question "est-ce encore dans les délais ?" concerne un instant. L'échéance s'enregistre comme un jour plus le fuseau qui la régit, celui de l'entreprise ou de l'organisme qui la fixe, et le contrôle se fait avec l'intervalle : tout ce qui arrive avant `dayRangeInTimeZone('2026-12-31', 'Europe/Rome').to`, c'est-à-dire avant 23:00 UTC le 31, est dans les délais. Un utilisateur de New York qui envoie à 20:00 le 31 décembre, heure locale, est en retard : à Rome, il est 2:00 le 1er janvier. L'écran doit le lui dire avant : "Échéance le 31 décembre à minuit, heure de Rome (18:00 pour vous)".

## Durées et horloge

Deux opérations se ressemblent et ne sont pas la même chose.

- **Une durée** est une quantité de temps : "dans deux heures", "la session expire au bout de 30 minutes", le compte à rebours d'une enchère. Elle se calcule sur des instants, en millisecondes, et ne dépend pas du fuseau. Deux heures font toujours deux heures, même la nuit du changement d'heure.
- **Un pas de calendrier** est un déplacement de l'horloge locale : "demain à 9 heures", "lundi prochain", "dans un mois". Il se calcule sur l'heure locale, avec le fuseau, et la durée réelle change : du samedi au dimanche, le 29 mars, il s'écoule 23 heures.

L'erreur vient de l'emploi du premier pour le second : "demain" comme 24 heures, "la semaine prochaine" comme 7 × 24 heures. `npm run check:dates` cherche le jour écrit en millisecondes (`86_400_000`, `24 * 60 * 60 * 1000`) et le signale ; une heure en millisecondes reste admise, parce que "dans deux heures" est une vraie durée.

Le compte à rebours est une durée, mais sa ligne d'arrivée souvent non. "L'offre expire à minuit" : minuit où ? La ligne d'arrivée se calcule une fois, avec le bon fuseau, comme un instant ; ensuite, le compte à rebours est la différence entre deux instants.

## Tâches planifiées et rappels

Une tâche planifiée chaque nuit à 02:30, heure de Rome, ne s'exécute pas le 29 mars, parce que 02:30 n'existe pas, et le 25 octobre elle peut s'exécuter deux fois. Ce que fait le planificateur dépend de l'implémentation : certains rattrapent l'exécution sautée, d'autres non ; certains évitent la double exécution, d'autres non. Deux règles tiennent. Les tâches techniques (sauvegardes, nettoyages, synchronisations) se planifient en UTC, qui n'a pas de changement d'heure. Les tâches liées à la journée d'un lieu (le récapitulatif de 8:00 pour l'équipe de Milan) se planifient dans le fuseau du lieu, en dehors de la plage où tombent les changements d'heure européens. En Europe (Union européenne et Royaume-Uni), l'heure change à 01:00 UTC dans tous les pays en même temps, c'est-à-dire entre 01:00 (Londres, Lisbonne) et 04:00 (Helsinki, Athènes) en heure locale : le 29 mars 2026, Londres est passée de 01:00 à 02:00, Rome de 02:00 à 03:00, Helsinki de 03:00 à 04:00. Si une tâche doit rester dans cette plage, son heure se contrôle avec `localTimeStatus`, qui dit si elle existe, se répète ou manque.

Un rappel pour un utilisateur se calcule comme un instant, au moment où on le fixe, à partir de l'heure locale de l'événement et de son fuseau : la réunion de 9:00 à Milan avec un rappel 15 minutes avant est un instant, 06:45 UTC en été. Si l'événement est récurrent, le rappel se recalcule pour chaque occurrence à partir de `nextOccurrences`, il ne se décale pas d'une semaine en millisecondes.

## Exporter et partager

Une heure qui sort de l'application perd son contexte, et doit être écrite de façon que la personne qui la reçoit la comprenne.

- **Les invitations de calendrier.** Un fichier `.ics` (RFC 5545) écrit l'heure avec son fuseau, `DTSTART;TZID=Europe/Rome:20260510T090000`, et inclut la définition du fuseau (`VTIMEZONE`). Ainsi, le calendrier de la personne qui reçoit l'invitation, à New York, affiche 3:00 et continue d'afficher la bonne heure même si le changement d'heure tombe entre l'envoi et la réunion. Une invitation écrite en UTC fonctionne pour un événement unique, mais pour une récurrence elle reproduit le problème de la liste d'instants.
- **CSV et Excel.** Un tableur ne connaît pas les fuseaux : une cellule avec `2026-12-13 09:00` est une horloge, sans lieu. Pour un fichier destiné à un programme, on exporte les instants en ISO avec le `Z`. Pour un fichier destiné à une personne, on exporte les heures dans un seul fuseau, écrit dans l'en-tête de colonne : "Création (heure de Rome)". Une colonne avec des heures de fuseaux différents, sans le dire, est illisible.
- **Les textes à copier.** Une heure copiée dans un message ("on s'appelle à 9 heures") n'emporte pas le fuseau avec elle. Là où l'interface offre un bouton "Copier", le texte copié inclut le nom du fuseau, même s'il n'est pas à l'écran.

## Le rendu côté serveur

Le dépôt construit une application qui tourne dans le navigateur. Beaucoup d'applications React, pourtant, produisent la première version de la page sur le serveur, puis le navigateur l'"hydrate", c'est-à-dire relie le code au texte déjà présent. Si le serveur affiche l'heure dans son fuseau et le navigateur dans celui de l'utilisateur, le texte diffère, et React signale une erreur d'hydratation, ou remplace le texte avec un saut visible.

Le serveur ne connaît pas le fuseau du navigateur : la première requête ne le contient pas. Il y a trois solutions. Le fuseau est une préférence enregistrée dans le profil, et le serveur la connaît. Ou bien le navigateur l'envoie dans un cookie, à partir de la deuxième requête. Ou bien les heures ne s'affichent qu'après l'hydratation, avec un indicateur à la place avant. Le composant `DateText` est prêt pour la première solution : il lit le fuseau dans `FormatProvider`, qui reçoit la même valeur sur le serveur et dans le navigateur.

## L'outil

Le dépôt utilise `Intl` et ses propres fonctions dans `src/date/timezones.ts`. `Intl` fait déjà la partie difficile : il connaît la base des fuseaux, le décalage pour chaque instant, les noms des fuseaux dans chaque langue et l'heure d'été de chaque région. Il ne fait pas la partie métier : calculer une heure locale à partir de son fuseau de façon réversible, dire si elle est inexistante ou répétée, avancer d'un jour sans perdre l'heure. Pour cela, il faut les fonctions de ce chapitre.

| Fonction | Ce qu'elle fait |
| --- | --- |
| `browserTimeZone()` | Le fuseau de l'ordinateur, avec le nom actuel |
| `canonicalTimeZone(text)`, `isValidTimeZone(name)` | Le nom sous lequel le fuseau s'enregistre, et si un nom l'est déjà |
| `availableTimeZones()` | La liste des fuseaux de l'environnement d'exécution, pour un sélecteur |
| `offsetOf(instant, timeZone)` | Le décalage à un instant, comme `+01:00` |
| `dateAndTimeInTimeZone(instant, timeZone)`, `dayInTimeZone` | L'horloge d'un lieu à un instant, et son jour |
| `localTimeStatus(localTime, timeZone)` | Si une heure locale est normale, inexistante ou répétée |
| `instantFromLocalTime`, `instantFromShiftedLocalTime` | D'une heure locale à l'instant : avec `null` ou avec le décalage des calendriers |
| `dayRangeInTimeZone(date, timeZone)` | Où un jour commence et finit, pour les filtres |
| `sameTimeTomorrow(instant, timeZone)` | Le lendemain, à la même heure locale |
| `nextOccurrences(rule, from, count)` | Les instants d'une récurrence hebdomadaire |

*Tableau 13.2 : les fonctions de `timezones.ts`.*

Il n'y a qu'une seule technique, et elle vaut la peine d'être connue. Pour connaître l'horloge d'un lieu à un instant, on demande à `Intl` d'écrire les parties numériques (année, mois, jour, heures, minutes, secondes) dans ce fuseau, et de la différence avec UTC on déduit le décalage. Le chemin inverse, de l'horloge à l'instant, essaie les décalages de la veille et du lendemain, et garde ceux qui concordent : aucun si l'heure n'existe pas, deux si elle se répète. Le formateur qui lit les parties est créé une fois par fuseau et gardé en mémoire : en créer un à chaque conversion coûte plus que la conversion elle-même, et un tableau de mille lignes en demanderait mille.

### Pourquoi des fonctions maison

Le chapitre 12 avait écrit que ses fonctions ne couvrent pas les fuseaux, et que, quand le projet en aurait besoin, la voie serait une bibliothèque ou `Temporal`. Ce chapitre prend une autre route, et le choix demande une explication.

`Temporal.ZonedDateTime` est la solution standard : un objet qui porte le fuseau avec lui, avec une arithmétique du calendrier correcte et le format de RFC 9557. Mais Node 22, la version minimale du dépôt, ne l'a pas (`typeof Temporal` vaut `undefined`), et dans les navigateurs la prise en charge est arrivée à des moments différents : Chrome 144, Firefox 139, Safari 27.3, et Node à partir de la 26 (vérifié en décembre 2026 sur les données de MDN). Une bibliothèque (`Luxon`, ou `date-fns` avec son module de fuseaux) résout tout, mais c'est une nouvelle dépendance, et la règle 7 de `CLAUDE.md` exige la confirmation de l'utilisateur.

Les fonctions de `timezones.ts` sont peu nombreuses, elles s'appuient sur la base d'`Intl` sans la copier, et les tests fixent les cas difficiles. C'est une solution qui tient pour ce dépôt. Quand `Temporal` sera disponible là où il le faut, les fonctions de `timezones.ts` resteront la façade et seul leur intérieur changera : qui utilise le design system ne change pas de code. Si les cas se multiplient (récurrences avec exceptions, calendriers partagés, fuseaux historiques), le choix est refait avec l'utilisateur.

Un avertissement sur la règle : le design system ne calcule jamais de décalage fixe. Dans le code, vous ne trouverez ni `'+01:00'` écrit à la main, ni `getTimezoneOffset`, ni un jour en millisecondes en dehors de `iso.ts` et de `timezones.ts` (qui l'utilisent pour l'arithmétique en UTC et pour chercher les décalages), et `npm run check:dates` signale les trois. La vérification cherche des formes reconnaissables dans le texte : un `+ 3600000` caché dans une variable lui échappe, et là il faut la revue et les tests. Le décalage se demande au fuseau, pour l'instant dont on a besoin.

## L'écran Orders

L'écran Orders du chapitre 15 affiche la date de la commande, qui est une date calendaire (`IsoDate`) et n'a pas de fuseau. Quand l'écran aura aussi la date et l'heure de création, cette valeur sera un instant. Sa colonne affichera l'heure dans le fuseau de l'utilisateur, avec le composant `DateText`, et le fuseau écrit une fois dans l'en-tête :

```tsx
<DateText kind="instant" value={order.created} style="short" />
```

Le détail de la commande aura besoin d'une deuxième ligne : l'heure du client, dans le fuseau du client, avec le nom du fuseau. Elle sert au personnel qui répond au téléphone : "il a commandé à 23:40 depuis Londres". La ligne utilisera `timeZone={order.customerTimeZone}` et `withTimeZone`. Le fuseau du client fait partie des données de la commande, enregistré à côté de l'instant, parce que le fuseau du navigateur du personnel ne le dit pas. Le filtre "commandes du jour" envoie au serveur l'intervalle de `dayRangeInTimeZone` dans le fuseau de l'utilisateur, et l'export CSV écrit l'instant en UTC pour les programmes, ou l'heure de Rome avec le fuseau dans l'en-tête pour les personnes.

C'est le point où le chapitre 12 et le chapitre 13 se rejoignent. La date de la facture est un jour (`kind: 'day'`), l'heure de création est un instant, l'heure de livraison convenue avec le client est une heure locale avec son fuseau. Le composant les distingue par leur type, et le lecteur voit la différence.

## Dans le catalogue et dans les tests

L'outil le plus utile pour les fuseaux est le catalogue Storybook, qui a désormais un sélecteur Time zone à côté de Language et de Format. Le changer affiche chaque story de date et d'heure dans le fuseau choisi, sans toucher au code. La story `Components/DateText` montre le même instant dans le fuseau choisi, dans celui de New York, et avec le nom du fuseau ; les stories du jour et de la date et heure locales ne changent pas, parce qu'elles n'ont pas de fuseau.

Les tests, en revanche, doivent se faire dans le code, pas à l'œil. Le fichier `src/date/timezones.test.mjs` s'exécute avec `npm run check:timezones` et couvre les cas qui cassent :

- le même instant lu dans trois fuseaux, avec le jour qui change ;
- le décalage qui change entre décembre et juillet ;
- les noms des fuseaux : décalages et abréviations refusés, majuscules et anciens noms corrigés ;
- l'heure inexistante et l'heure répétée du 29 mars et du 25 octobre 2026 ;
- les jours de 23 et de 25 heures ;
- la récurrence qui reste à 9:00 heure locale à travers le changement d'heure, et la règle non valide refusée ;
- la différence entre "demain à la même heure" et "dans 24 heures", avec les secondes conservées ;
- les fuseaux du reste du monde : l'Inde et le Népal, Lord Howe, Sydney, São Paulo en 2018, les Samoa en 2011, le Maroc.

Le test le plus important est celui qui fixe le fuseau. Un test qui passe à Milan et échoue à New York n'est pas un test : c'est une habitude. C'est pourquoi les tests passent le fuseau explicitement, et ne se fient pas à celui de la machine. En plus, le dernier test répète les conversions avec le fuseau de la machine changé cinq fois (Rome, Los Angeles, Kiritimati, Calcutta et UTC), avec la même méthode qu'au chapitre 12 : il affecte `process.env.TZ`, que Node relit immédiatement. `formats.test.mjs` a aussi ses tests de fuseaux : le même instant dans deux fuseaux avec deux formateurs différents, les quatre styles du nom, et le piège de la date calendaire affichée dans le fuseau des préférences.

Ce piège mérite deux lignes. `dateFromIsoDate` construit le minuit du jour dans le fuseau de l'ordinateur. Si vous l'affichez dans le fuseau de New York depuis un ordinateur à Rome, minuit le 13 devient 18:00 le 12, et l'échéance se décale d'un jour. C'est pourquoi le composant `DateText` affiche les jours et les dates et heures locales dans le fuseau du navigateur, et n'utilise le fuseau des préférences que pour les instants.

## Règles pour l'IA

Un assistant d'IA qui écrit du code avec des dates et des heures répète les mêmes erreurs : il utilise `new Date()` et `getHours()`, ajoute 24 heures, écrit `+01:00`, enregistre un fuseau comme "CET". Les règles du dépôt rendent explicite le comportement attendu. Elles sont dans `CLAUDE.md`, dans la section "Time zones (chapter 13)", et les voici :

- les instants s'enregistrent en UTC ; l'heure locale ne s'enregistre qu'avec son fuseau, pour les événements futurs dans un lieu ;
- le fuseau s'enregistre comme nom IANA sous la forme de `canonicalTimeZone`, jamais comme décalage ni comme abréviation ;
- une heure d'un autre lieu s'affiche avec le nom du fuseau (`withTimeZone`) ; une heure dans le fuseau de l'utilisateur déclare le fuseau une fois, dans le libellé de la colonne ou du champ ;
- pas de calculs avec des décalages fixes, avec `getTimezoneOffset` ni avec un jour en millisecondes : utiliser `offsetOf`, `instantFromLocalTime` et les autres fonctions de `timezones.ts` ;
- l'heure du serveur n'est jamais montrée à l'utilisateur ;
- "demain à la même heure" utilise `sameTimeTomorrow`, jamais une somme de 24 heures ;
- une heure inexistante ou répétée se reconnaît avec `localTimeStatus` et se gère avec un choix écrit ;
- un filtre sur un jour envoie au serveur l'intervalle de `dayRangeInTimeZone`.

Le prompt d'exemple est un écran avec des rendez-vous entre des bureaux situés dans des fuseaux différents. Le texte se trouve dans `ai/example-prompts.md` : il demande à l'assistant d'utiliser le fuseau de l'événement pour l'heure, celui de l'utilisateur pour le rappel, de signaler les heures qui n'existent pas le jour du changement d'heure, et de s'arrêter pour proposer avant de créer un champ ou un sélecteur de fuseau.

## Le dépôt après ce chapitre

La version du chapitre 13 se trouve dans `design-system/chapter-13/`. Elle part du chapitre 12 et ajoute :

- `src/date/timezones.ts` : les fonctions sur les fuseaux, avec la table des noms changés et les formateurs gardés en mémoire par fuseau, sans nouvelle dépendance.
- `src/date/timezones.test.mjs` : les tests des fuseaux, y compris ceux du reste du monde et les exécutions avec le fuseau de la machine changé ; la commande `npm run check:timezones`, ajoutée à `npm run check`.
- Dans `src/i18n/formats.ts` : le fuseau parmi les préférences, le paramètre `timeZone` de `date`, `time` et `dateTime`, et `timeZoneName` avec ses quatre styles. `formats.ts` et `timezones.ts` sont les seuls fichiers qui appellent `Intl` pour l'heure.
- Dans `src/ui/DateText.tsx` : les propriétés `timeZone` et `withTimeZone` pour l'instant ; le jour et la date et heure locales restent dans le fuseau du navigateur.
- Dans `src/date/check-dates.mjs` : les règles sur `getTimezoneOffset`, sur les décalages écrits à la main et sur le jour en millisecondes.
- Le sélecteur Time zone dans la barre d'outils de Storybook et les stories du composant `DateText` avec le fuseau.

Par rapport au chapitre 12, ce qui change, c'est la façon d'afficher un instant et les fonctions qui le convertissent ; le thème et les composants existants restent les mêmes. Les versions 14 et 15 partent de celle-ci : les thèmes et l'écran Orders trouvent déjà les formats, les dates et les fuseaux.

## Essayez

Pour vérifier que le chapitre fonctionne, faites quatre essais.

1. Depuis le dossier `design-system/chapter-13/`, lancez `npm run check:timezones`. Les 25 tests doivent tous passer.
2. Ouvrez Storybook avec `npm run storybook`, choisissez la story `Components/DateText/Instant` et le fuseau "Milan (Europe/Rome)" : la commande de 9:30 UTC se lit 10:30 AM. Choisissez ensuite "New York (America/New_York)" : pour le même instant, l'heure passe à 4:30 AM. La story `Day`, elle, ne change pas.
3. Réglez le fuseau du système d'exploitation sur `Europe/Rome`, puis sur `America/New_York`, et rouvrez la story de l'instant avec un fuseau choisi dans la barre d'outils. Le résultat doit rester celui du fuseau choisi, pas celui du système. Avec "Browser time zone", en revanche, il suit le système, et c'est correct.
4. Appelez `localTimeStatus('2026-03-29T02:30', 'Europe/Rome')` puis `instantFromShiftedLocalTime` avec la même valeur : la première doit dire `nonexistent`, la seconde doit renvoyer `2026-03-29T01:30:00.000Z`. Un champ qui accepte une heure locale doit faire le même contrôle avant de l'enregistrer. Pour appeler les deux fonctions depuis le terminal, dans le dossier `design-system/chapter-13/` :

   ```bash
   node -e "import('./src/date/timezones.ts').then((m) => console.log(m.localTimeStatus('2026-03-29T02:30', 'Europe/Rome'), m.instantFromShiftedLocalTime('2026-03-29T02:30', 'Europe/Rome')))"
   ```

## Questions fréquentes

**Pourquoi ne pas tout enregistrer dans l'heure locale de l'utilisateur ?** Parce que l'utilisateur change de fuseau (voyages, déménagements) et que la donnée garderait la mauvaise étiquette. Un instant en UTC a le même sens pour tout le monde ; une heure locale n'a de sens qu'avec son fuseau.

**Le décalage ne suffit-il vraiment pas ?** Il suffit pour un instant, pas pour un lieu. Pour connaître l'heure de Milan dans six mois, il faut savoir que Milan est `Europe/Rome`, c'est-à-dire la règle, pas le décalage d'aujourd'hui.

**Alors pourquoi ne pas enregistrer l'instant avec son décalage, comme `2026-12-13T09:00:00+01:00` ?** Parce que le décalage ne dit pas le lieu : `+01:00`, c'est Rome, Paris et Lagos, et seules deux des trois changent d'heure en mars. Pour un instant passé, le décalage n'ajoute rien à l'UTC ; pour un événement futur, il ne suffit pas. Si le lieu est nécessaire, le fuseau s'enregistre dans un champ séparé.

**Le navigateur n'a-t-il pas déjà tout ?** Il a l'horloge de l'ordinateur et le fuseau du système. Le fuseau du système n'est pas celui du client, et il n'y a rien sur le client dans le navigateur du personnel. Le design system lit le fuseau du navigateur comme valeur par défaut, et laisse les utilisateurs en choisir d'autres.

**`Intl` est-il fiable pour l'heure d'été ?** Autant que la base de l'environnement d'exécution qui le fait tourner. Une ancienne version du moteur peut avoir des règles dépassées ; la mise à jour arrive avec le système ou le navigateur. C'est pourquoi les tests du dépôt fixent des dates de 2026, et pourquoi, pour un événement futur, on enregistre l'heure locale avec le fuseau : une base ancienne fausse un calcul, pas la donnée.

**Et les secondes intercalaires ?** Le design system les ignore, comme `Date`, qui compte chaque jour comme 86 400 secondes. Pour une application de gestion, l'erreur est au plus d'une seconde, et elle ne se voit pas. La Conférence générale des poids et mesures (CGPM) a décidé en 2022 de cesser d'en ajouter d'ici 2035.

**Faut-il un sélecteur de fuseau sur chaque écran ?** Non. Il en faut un là où l'utilisateur doit choisir un lieu pour un événement. Là où le fuseau est implicite (l'écran de votre propre calendrier), il n'est pas nécessaire, et l'ajouter embrouille.

**Que se passe-t-il si l'Union européenne abolit l'heure d'été ?** Le débat dure depuis des années. Si cela arrive, la base publiera les nouvelles règles, et les données enregistrées comme le demande ce chapitre resteront correctes : les instants passés ne changent pas, les événements futurs sont des heures locales avec leur fuseau, et les récurrences sont des règles. Les seules données à recalculer sont les colonnes dérivées.

## Récapitulatif

- Un instant s'enregistre en UTC et s'affiche dans le fuseau de la personne qui regarde ou dans celui du lieu de l'événement.
- Le décalage est la valeur d'un instant ; le fuseau est la règle du lieu, et il s'enregistre comme nom IANA sous la forme de `canonicalTimeZone`.
- L'heure d'été crée des heures qui n'existent pas et des heures qui se répètent, et des jours de 23 et de 25 heures ; dans le monde, il y a aussi des décalages d'une demi-heure, des changements à minuit et des jours sautés. Ils doivent être gérés avec des fonctions dédiées, pas avec des sommes de millisecondes.
- Les événements futurs s'enregistrent comme heure locale avec le fuseau, les rendez-vous récurrents comme une règle, et les dates calendaires ne se convertissent pas.
- Les filtres et les échéances traduisent un jour en un intervalle d'instants dans le bon fuseau.
- Le code de `src/date/timezones.ts`, les formateurs de `formats.ts` et le composant `DateText` donnent sa forme au chapitre ; les tests de `src/date/timezones.test.mjs` en fixent les cas, dans plusieurs fuseaux.

## Erreurs courantes

- **L'heure du serveur.** `new Date(order.created).getHours()` renvoie l'heure du fuseau où tourne le code, pas celle de l'utilisateur. La règle est d'utiliser `DateText` avec `kind: 'instant'`.
- **Le décalage fixe.** Enregistrer `+01:00` pour un lieu est faux de fin mars à fin octobre. Enregistrer le fuseau `Europe/Rome` est correct.
- **L'abréviation comme fuseau.** "CET" ou "EST" dans les données ne disent ni le lieu ni quand l'heure change. Le fuseau s'enregistre comme nom IANA, passé par `canonicalTimeZone`.
- **Les 24 heures.** Ajouter un jour en millisecondes à un instant est faux les jours de changement d'heure. Utilisez `sameTimeTomorrow`, ou `addDays` sur la date calendaire.
- **Le fuseau implicite.** Un champ qui accepte "09:00" sans dire à quel lieu appartient l'heure produit en silence des rendez-vous faux. Le déclarer dans le libellé est la première chose à faire.
- **La date calendaire dans le mauvais fuseau.** Une échéance affichée dans le fuseau des préférences, au lieu d'être affichée comme un jour, se décale d'un jour pour toute personne qui a choisi un fuseau situé à l'ouest.
- **Les tests dans votre propre fuseau.** Un test qui ne passe que sur l'ordinateur de la personne qui l'a écrit ne prouve rien. Le fuseau doit être passé explicitement, et les tests se répètent avec le fuseau de la machine changé.
- **Le filtre sur le jour UTC.** Filtrer "aujourd'hui" avec `new Date().toISOString().slice(0, 10)` utilise le jour UTC. Le filtre correct est l'intervalle de `dayRangeInTimeZone`.
- **La récurrence comme liste UTC.** Enregistrer les instants de chaque lundi en UTC fige l'horaire d'une année et le décale d'une heure deux fois par an. Enregistrez la règle.
- **L'événement futur comme instant.** Un rendez-vous dans un an enregistré seulement en UTC se déplace si le pays change ses règles. Enregistrez l'heure locale et le fuseau.
- **La tâche de nuit à 02:30.** Les jours de changement d'heure, elle ne s'exécute pas, ou s'exécute deux fois. Les tâches techniques se planifient en UTC.

## Questions de révision

- Le même instant lu dans trois fuseaux affiche trois heures différentes, et la valeur ne change pas.
- Les fuseaux dans les données sont des noms IANA sous la forme de `canonicalTimeZone` : ni décalages ni abréviations.
- L'heure inexistante du 29 mars et l'heure répétée du 25 octobre sont reconnues, et le choix est écrit dans le code.
- Le jour du changement d'heure dure 23 ou 25 heures, et "demain à la même heure" n'est pas "dans 24 heures".
- Un rendez-vous récurrent reste à la même heure locale à travers le changement d'heure.
- Une date calendaire ne change pas avec le fuseau choisi dans les préférences.
- Aucun décalage écrit à la main, aucun `getTimezoneOffset` ni aucun jour en millisecondes n'apparaît dans le code en dehors de `iso.ts` et de `timezones.ts` : `npm run check:dates` le confirme.
- `npm run check` dans le dossier `design-system/chapter-13/` se termine sans erreur.

## Exercice

Une entreprise qui a des bureaux à Milan, à Londres et à New York organise une réunion récurrente tous les mardis à 15:00, heure de Milan. La première a lieu le 17 mars 2026. Écrivez la règle, calculez avec `nextOccurrences` les trois premières dates en UTC, et vérifiez que la troisième, le 31 mars, correspond à 13:00 UTC : l'heure d'été est déjà en vigueur et la règle reste à 15:00 à Milan.

Décidez ensuite quelle heure écrire dans l'invitation pour New York. Entre le 8 et le 29 mars 2026, New York est déjà à l'heure d'été et Milan pas encore : la réunion de 15:00 à Milan a lieu à 10:00 à New York. Le reste de l'année, elle a lieu à 9:00, sauf la semaine entre la fin octobre et le début novembre, quand Milan revient à l'heure normale et New York pas encore : là, elle est de nouveau à 10:00. La personne qui écrit l'invitation a deux possibilités : fixer l'heure de Milan et laisser New York lire la sienne, ou écrire les deux heures. Laquelle choisissez-vous, et pourquoi ? Et comment écririez-vous le fichier `.ics` pour que le calendrier de New York suive ces décalages tout seul ?

Pour finir, ajoutez Sydney à la liste des bureaux. À quelle heure a lieu la réunion pour Sydney le 31 mars, et à quelle heure le 7 avril ? Pourquoi cela change-t-il, alors qu'à Milan l'horloge n'a pas bougé entre les deux dates ?

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve dans l'annexe D.

- *ISO 8601-1:2019* (ISO, 2019), avec l'amendement Amd 1:2022 : page dans le catalogue ISO, `https://www.iso.org/standard/70907.html`, et page du comité ISO/TC 154, `https://www.isotc154.org/standards/iso-8601-1-2019/`.
- *RFC 3339, Date and Time on the Internet: Timestamps* (IETF, 2002), `https://www.rfc-editor.org/rfc/rfc3339`.
- *RFC 9557, Date and Time on the Internet: Timestamps with Additional Information* (IETF, 2024), `https://www.rfc-editor.org/rfc/rfc9557`.
- *Time Zones* (IANA), page de la base tz, `https://www.iana.org/time-zones`.
- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
- *Temporal documentation* (TC39), `https://tc39.es/proposal-temporal/docs/`, et prise en charge dans les navigateurs et dans Node (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal`.
