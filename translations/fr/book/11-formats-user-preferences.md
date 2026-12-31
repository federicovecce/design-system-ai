<!--
Niveau : intermédiaire
Dépendances : chapitre 10
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 11 : formats et préférences de l'utilisateur

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez séparer la langue du format, recueillir les préférences de l'utilisateur, et formater et lire les nombres, les montants et les dates selon la région.

Le chapitre 10 a tout lié à la langue : une fois une langue choisie, les dates, les nombres et les devises suivaient aussi cette langue. Dans les applications d'entreprise, cela ne suffit pas. Qui travaille en anglais depuis Milan veut les textes en anglais, mais les dates avec le jour avant le mois, la virgule décimale et l'heure sur 24 heures. Qui travaille en italien à New York veut le contraire. Ce chapitre sépare la langue du format, rassemble les préférences de l'utilisateur en un seul endroit et apporte dans le design system les fonctions qui formatent les données et celles qui lisent ce que l'utilisateur saisit.

Version du design system : `design-system/chapter-11/`.

![Deux choix distincts, la langue et le format, qui entrent dans le même écran : la langue décide des textes, le format décide des nombres, des dates et des heures](images/11-01-language-and-format-two-choices.svg)

*Figure 11.1 : la langue décide des textes, le format décide des nombres, des dates et des heures ; la donnée reste sous forme neutre.*

## La langue et le format sont deux choix

La langue décide des mots : "Commandes en cours", "Montant", "Date". Le format décide de la façon dont s'écrivent les données : le séparateur décimal, le séparateur des milliers, l'ordre du jour et du mois, l'heure sur 12 ou sur 24 heures, le symbole de la devise et sa position. Ce sont deux décisions différentes, et souvent prises par des personnes différentes.

Le cas le plus courant est une personne qui travaille dans une langue et vit dans un autre pays. Une consultante suisse qui lit l'application en anglais, mais veut les nombres écrits comme on les écrit à Zurich. Une employée de Vienne qui utilise l'application en allemand et veut les dates au format autrichien. Le second cas est l'entreprise : un groupe qui impose un format unique à tous ses employés, même quand la langue change d'une filiale à l'autre.

Au chapitre 10, ce n'était pas possible. Une seule valeur, `Language`, pilotait ensemble les textes et les formats : choisir l'anglais voulait dire des dates américaines, et il n'y avait aucun moyen de garder l'anglais avec des dates italiennes. Le design system a maintenant deux contextes distincts :

- `LanguageProvider` décide des textes, pris dans les dictionnaires de `src/i18n/messages.ts` ;
- `FormatProvider` décide de la région, de l'heure, de la devise et du premier jour de la semaine, avec les valeurs de `src/i18n/formats.ts`.

Qui décide quoi, en résumé :

| Quoi | Décidé par |
| --- | --- |
| textes et pluriels | la langue |
| le nombre dans un pluriel ("12 345 commandes") | le format : avec un `FormatProvider`, `plural` écrit le nombre avec la région de l'utilisateur |
| nombres, montants, dates, noms des mois, temps relatif, tri | la région |
| heure sur 12 ou 24 heures, devise, premier jour de la semaine | la préférence, avec la région comme valeur par défaut |
| fuseau horaire | la préférence, seulement pour les instants (chapitre 13) |

*Tableau 11.1 : ce que décident la langue, la région et la préférence.*

Le tableau fait ressortir un cas surprenant : une page en anglais avec le format `it-IT` affiche le temps relatif en italien, "ieri" (hier), parce que le temps relatif appartient à la région, et que la région porte une langue avec elle. La section suivante explique pourquoi.

La valeur de `region` est un code de langue au format BCP 47, celui-là même que reçoit Intl : une langue et un pays. `en-US` est l'anglais des États-Unis, `en-GB` celui du Royaume-Uni, `it-IT` l'italien d'Italie, `it-CH` celui de Suisse, `de-AT` l'allemand d'Autriche. Le livre l'appelle "région" parce qu'ici elle ne sert qu'aux formats, mais elle contient aussi une langue, et la section suivante explique pourquoi cela compte. Le dépôt prend en charge six régions (`en-US`, `en-GB`, `it-IT`, `de-DE`, `es-ES`, `fr-FR`), et la liste se trouve dans `regions`. En ajouter une revient à ajouter l'entrée et sa valeur par défaut, pas à réécrire les composants.

### Le format porte une langue

Séparer la langue et le format a un coût qu'il vaut mieux déclarer tout de suite. Avec la langue anglaise et le format `it-IT`, la date dans le style `medium` est `13 dic 2026` : le mois abrégé est en italien, dans une page en anglais. Cela vient de ce que le nom du mois fait partie du format, et non du texte, et qu'Intl le prend dans la langue du code de région.

Il y a trois façons de traiter le problème, et aucune n'est parfaite :

- **L'accepter.** Qui choisit un format italien lit en général aussi l'italien, et `dic` ne le trouble pas. C'est le choix du dépôt.
- **Utiliser les styles numériques quand les deux langues diffèrent.** `13/12/2026` n'a pas de mots, et donc pas de langue. Cela coûte la lisibilité du mois en lettres, qui est la raison pour laquelle `medium` est la valeur par défaut.
- **Composer un code avec la langue des textes et le pays du format**, comme `en-IT`. Intl l'accepte, mais le résultat dépend des données que le navigateur connaît pour cette combinaison : dans Node, `en-IT` écrit `13 Dec 2026`, mais aussi `€1,234.50`, avec les séparateurs anglais. Le format italien des nombres se perd, et c'est justement ce que l'utilisateur avait demandé.

C'est pourquoi la préférence reste un code entier, et le design system n'essaie pas de la combiner avec la langue des textes. Si le produit veut les mois dans la langue des textes, la bonne approche est le style numérique, choisi par l'écran et non par le formateur.

## D'où viennent les préférences

Une application connaît les préférences de l'utilisateur par trois sources, et il faut les utiliser dans cet ordre :

1. **Le choix explicite de l'utilisateur**, fait dans l'écran des préférences ou dans le sélecteur de l'application. Il l'emporte sur tout.
2. **Le réglage de l'entreprise**, quand l'employé n'a rien choisi mais que l'organisation impose un format. Le profil de l'entreprise le fournit à la connexion.
3. **Le navigateur**, qui déclare les langues préférées avec `navigator.languages` et le code qu'il utilise pour les formats avec `Intl.DateTimeFormat().resolvedOptions().locale`. C'est le point de départ le plus utile, mais c'est une supposition, et plus fragile qu'il n'y paraît. Dans la plupart des navigateurs, ce code suit la langue de l'interface du navigateur, et non les réglages régionaux du système d'exploitation : qui a Chrome en anglais sur un PC Windows configuré pour l'Italie obtient en général `en-US`. Un ordinateur en anglais peut appartenir à une personne qui veut des dates italiennes, et le navigateur ne le sait pas.

La valeur du navigateur doit ensuite être ramenée à une région prise en charge. `navigator.languages` peut contenir `it-CH`, `en-IE` ou seulement `pt`, que le dépôt ne prend pas en charge. La règle la plus simple est de chercher la première région prise en charge avec la même langue (`it-CH` devient `it-IT`), et sinon d'utiliser la valeur par défaut de l'entreprise. Ce n'est pas une règle parfaite : un utilisateur suisse recevra le point des milliers italien, et non l'apostrophe suisse. C'est pourquoi le choix explicite reste la première source, et l'écran des préférences doit être facile à trouver.

Le profil enregistré dans l'application contient le choix explicite et le réglage de l'entreprise. Le navigateur ne s'enregistre pas : on le lit à chaque fois, parce qu'il change si l'utilisateur change d'ordinateur ou de système. Un cas à éviter est d'enregistrer la région du navigateur dans le profil comme s'il s'agissait d'un choix : à la première visite depuis un autre ordinateur, les dates changent sans raison visible.

Pour le design system, cette étape compte peu, parce que le composant ne sait pas d'où vient la valeur. Le code qui décide de la source vit dans l'application, et le provider reçoit le résultat, comme il reçoit la langue.

## La liste des préférences

Les préférences à proposer sont peu nombreuses. Chaque préférence en plus est un choix que l'utilisateur doit comprendre, et un panneau avec vingt options n'est pas lu. Dans le dépôt, le type `Preferences` en a quatre :

| Préférence | Valeurs | Exemple |
| --- | --- | --- |
| `region` | `en-US`, `en-GB`, `it-IT`, `de-DE`, `es-ES`, `fr-FR` | séparateurs, ordre de la date, symbole de la devise |
| `hourCycle` | `'24'` ou `'12'` | 17:05 ou 5:05 PM |
| `currency` | code ISO 4217 | `EUR`, `USD`, `GBP` |
| `firstDay` | `'monday'` ou `'sunday'` | la première colonne du calendrier |

*Tableau 11.2 : les préférences de l'utilisateur et leurs valeurs.*

L'heure est une préférence à part, parce qu'elle ne suit pas toujours la région. Un utilisateur américain qui travaille pour une entreprise européenne peut vouloir tous les formats des États-Unis, mais l'heure sur 24 heures, qu'il utilise déjà pour ses horaires de travail ou de vol. Un utilisateur de Londres peut vouloir le contraire, l'heure sur 12 heures qu'il utilise à l'oral. Le code de langue peut exprimer le même choix avec une extension Unicode, comme `en-GB-u-hc-h23` (heures de 0 à 23) ou `de-DE-u-fw-mon` (lundi comme premier jour). Le dépôt utilise l'option `hourCycle` d'Intl plutôt que l'extension, parce qu'elle est plus lisible dans le code. Pour l'heure, les deux formes donnent le même résultat : `de-DE-u-hc-h12` et `hourCycle: 'h12'` écrivent toutes deux `5 PM`. L'extension `-u-fw-`, en revanche, ne change que le premier jour que renvoie `Intl.Locale`, parce qu'aucun formateur ne l'utilise.

La valeur par défaut de la devise n'est pas une opinion : elle dépend du pays où l'application est utilisée, et non de la langue. Qui travaille en anglais depuis Milan a probablement besoin de l'euro.

## Le design system : un contexte pour les préférences

Le code de `src/i18n/formats.ts` réunit trois choses : le type `Preferences`, la fonction `createFormatters` qui construit tous les formateurs à partir d'un ensemble de préférences, et les fonctions qui lisent ce que l'utilisateur saisit. Le provider se trouve dans `src/i18n/index.tsx`, à côté de `LanguageProvider` :

```tsx
<LanguageProvider language="en">
  <FormatProvider region="it-IT">
    <Orders />
  </FormatProvider>
</LanguageProvider>
```

Ici, la page est en anglais, mais les nombres, les montants et les dates suivent l'Italie. Un composant qui veut formater une donnée utilise `useFormatters()` :

```tsx
function Amount({ value }: { value: number }) {
  return <>{useFormatters().amount(value, 'EUR')}</>;
}
```

Les formateurs disponibles sont `number`, `amount`, `percent`, `compact`, `date`, `time`, `range`, `relativeTime` et `compare`. Ils sont créés une fois par changement de préférences, avec `useMemo`, et non à chaque ligne d'un tableau : un `Intl.NumberFormat` créé pour chaque cellule de mille lignes est une dépense inutile. Les formateurs qui dépendent d'un argument, comme `amount` avec sa devise ou `number` avec ses décimales, sont créés à la première utilisation et gardés en mémoire dans `createFormatters` : un tableau de mille montants en dollars crée un seul formateur pour le dollar.

La règle est qu'aucun composant, aucune story ni aucune page n'appelle `Intl` directement. Le chapitre 10 avait déjà des cas de ce genre : `Formats.stories.tsx` appelait `Intl` avec la langue courante, tandis que `Table.stories.tsx` et `example-app/main.tsx` avaient des appels `new Intl.NumberFormat('it-IT', …)` dispersés. Le problème n'est pas le résultat, qui était correct pour l'italien, mais le fait que le code figeait le format à plusieurs endroits : changer de région obligeait à les retrouver tous. La vérification `npm run check:formats` cherche maintenant quatre choses : l'utilisation d'`Intl.` hors du module des formats, les méthodes `toLocaleString`, `toLocaleDateString` et `toLocaleTimeString`, qui utilisent Intl en coulisse, les codes de langue écrits à la main comme `'it-IT'`, et `localeCompare`, qui trie les textes hors de la comparaison de la région. Le module des formats et le traducteur (`src/i18n/translator.ts`, pour le pluriel) sont les seules exceptions, et ils sont listés dans la vérification ; le chapitre 13 ajoutera le module des fuseaux horaires.

Le pluriel du traducteur mérite une ligne. "12 345 commandes en cours" a un texte, qui suit la langue, et un nombre, qui suit le format. C'est pourquoi le traducteur quitte `index.tsx` et passe dans son propre fichier, `src/i18n/translator.ts`, qui reçoit la langue et, s'il y en a une, la région. Dans un `FormatProvider`, `useTranslator()` lit aussi la région, et `plural` écrit le nombre avec elle : des textes en anglais avec le format italien donnent "12.345 open orders". Sans `FormatProvider`, comme au chapitre 10, le nombre suit la langue. Un test de `formats.test.mjs` fixe les trois cas.

Le design system fournit les fonctions, l'application choisit les préférences. Le composant `Table` ne sait pas si l'utilisateur veut des dates américaines : il reçoit une valeur `Date` et le formateur du contexte. C'est la frontière : le design system dit comment formater, l'application dit ce que veut l'utilisateur.

## Nombres et montants

Le séparateur décimal et le séparateur des milliers ne sont pas les mêmes partout dans le monde. En français, on écrit `1 234,56`, avec une espace fine qui ne passe pas à la ligne, en anglais `1,234.56`, en italien `1.234,56` et en allemand de Suisse `1'234.56`. Intl connaît ces règles, et le code ne doit pas les écrire. Les règles changent aussi avec le temps : l'apostrophe suisse était typographique (`’`) dans les versions antérieures des données Unicode, et elle est devenue celle du clavier (`'`). Une application qui écrit les séparateurs à la main prend du retard ; une application qui utilise Intl se met à jour avec le navigateur.

Les surprises sont réelles. En italien, selon les données Unicode qu'utilise Intl, le séparateur des milliers n'apparaît qu'à partir de 10 000 : `1120,00 €` mais `12.500,00 €`. En allemand, non : `1.120,00 €`. Et l'anglais de l'Inde groupe les chiffres deux par deux après les trois premiers : `en-IN` écrit `12,34,567.5`. C'est une règle que peu de gens connaissent, et que qui écrit les séparateurs à la main est sûr de rater. Un test du dépôt la fixe (`it.amount(1120)`) : non pas pour vérifier Intl, mais pour s'apercevoir si elle change un jour, comme c'est arrivé avec l'apostrophe suisse. La règle vaut aussi pour la lecture : `1234,5` et `1.234,5` sont tous deux valides en italien, et `parseNumber` accepte les deux.

Les décimales fixes servent pour les montants, pas pour les quantités. Le formateur `number(n, decimals)` les accepte ; sans décimales, Intl en affiche au plus trois. L'arrondi est celui d'Intl, avec la moitié arrondie en s'éloignant de zéro : `number(2.345, 2)` donne `2,35` en italien.

Les grands nombres se raccourcissent avec la notation compacte : `compact(1200000)` donne `1.2M` en anglais et `1,2 Mln` en italien. C'est utile dans les graphiques, les cartes de synthèse et les en-têtes de colonne. On ne l'utilise pas pour les montants que l'utilisateur doit comparer : 1,2 M et 1,25 M se confondent facilement.

Les pourcentages se passent sous forme de fractions, comme le fait Intl : `percent(0.125)` donne `12.5%` en `en-US`. Si vous avez une valeur déjà en pourcentage, c'est-à-dire 12,5, divisez-la d'abord par cent.

### La devise appartient à la donnée, le format à l'utilisateur

Un montant a deux propriétés distinctes : la devise, qui vient de la donnée (une commande en dollars reste en dollars), et le format, qui vient de l'utilisateur (ce dollar se lit comme le lit la personne qui le regarde). C'est pourquoi `amount(value, currency)` reçoit la devise en argument, et n'utilise la devise par défaut de la préférence que si elle manque.

Le même montant, 1120 euros, s'écrit `€1,120.00` pour un utilisateur du Royaume-Uni (avec la devise EUR), `1120,00 €` pour un utilisateur italien et `1.120,00 €` pour un utilisateur allemand. La valeur numérique ne change pas, et dans la base de données elle reste `1120` avec la devise `EUR`. Aucune donnée enregistrée ne contient le texte formaté.

Plusieurs devises dans le même tableau sont un cas normal : une colonne avec des commandes en euros et en dollars. Chaque ligne porte sa propre devise, et le formateur l'utilise. Le total par devise se calcule par devise, et non en additionnant des euros et des dollars.

### Toutes les devises n'ont pas deux décimales

Il est facile de penser qu'un montant a toujours deux décimales. Ce n'est pas le cas : le yen japonais n'en a pas, le dinar koweïtien en a trois. Avec la région `en-US`, `amount(1500, 'JPY')` écrit `¥1,500` et `amount(1500, 'KWD')` écrit `KWD 1,500.000`, parce qu'Intl connaît les décimales de chaque devise. C'est pourquoi `amount` n'accepte pas de nombre de décimales : un `toFixed(2)` ou un `number(n, 2)` utilisé pour un montant est faux dès que la devise change.

Il en va de même pour le symbole. En italien, un montant en dollars s'écrit `38,50 USD`, et non `$38,50` : le symbole `$` est utilisé par beaucoup de devises (dollar américain, canadien, australien), et Intl ne l'affiche que là où il n'y a pas d'ambiguïté. Pour un utilisateur américain, un montant en dollars canadiens s'écrit `CA$38.50`. Il n'y a rien à corriger : c'est la règle qui évite de confondre deux devises différentes qui ont le même signe.

### Les calculs sur les montants

Le format résout l'écriture, pas les calculs. En JavaScript, `0.1 + 0.2` vaut `0.30000000000000004` : `amount` l'écrit en euros sous la forme `0,30 €`, et le défaut disparaît de l'écran, mais il reste dans la donnée. Additionné mille fois, ou comparé avec `===`, il produit une différence d'un centime que personne ne sait expliquer.

La règle du design system est simple : le design system affiche les montants, il ne les calcule pas. Les totaux, les remises et la TVA se calculent sur le serveur, ou dans l'application avec des montants en unités minimales (des centimes, en entiers) ou avec une bibliothèque pour les décimaux. Ce choix appartient au produit, et le chapitre se contente de le signaler : le formateur reçoit un nombre déjà juste.

### Les montants négatifs

Un montant négatif a deux écritures courantes : avec le signe moins (`-$38.50`) et, dans les documents comptables, entre parenthèses (`($38.50)`). Intl connaît les deux, avec l'option `currencySign: 'accounting'`. Le dépôt n'utilise que le signe moins, qui se lit dans toutes les langues ; la forme comptable s'ajoute si un produit la demande, comme option d'`amount`, et non comme formateur écrit à la main dans une page. Certaines régions, comme la Suède et la Norvège, écrivent le moins typographique (`−`, un caractère différent du trait d'union) : une raison de plus de ne pas comparer à la main le premier caractère d'un montant pour savoir s'il est négatif.

### Dans un tableau

Un nombre dans un tableau s'aligne à droite, avec des chiffres à largeur fixe, parce que la colonne se lit de haut en bas et que les séparateurs doivent tomber les uns sous les autres. Le dépôt le fait déjà : la colonne avec `align: 'end'` ajoute la classe `table__cell--num`, qui utilise les chiffres tabulaires. Un nombre négatif doit rester lisible même sans couleur : le signe moins est là, et c'est celui qu'écrit Intl.

Le tri est un cas à part, et la section sur le tri le traite.

## Les dates et les heures à l'affichage

Une date peut s'écrire dans trois styles, et chacun a son usage. Dans le dépôt, ce sont `short`, `medium` et `long` (ici avec la région `fr-FR`) :

- `short`, comme `13/12/2026` : pour les tableaux denses, où la place manque. Mais c'est aussi le format le plus ambigu.
- `medium`, comme `13 déc. 2026` : la valeur par défaut. Il n'y a pas de doute sur le jour et le mois, et il tient dans une colonne.
- `long`, comme `13 décembre 2026` : pour un panneau de détail, une lettre, un titre.

Le format court est celui qui produit le plus d'erreurs, et c'est la raison pour laquelle `03/04/2026` ne se lit pas de la même façon partout : pour un Américain, c'est le 4 mars, pour un Français, le 3 avril. Aucun tableau ne devrait laisser le lecteur deviner. Si la place manque, le mois en lettres est plus court qu'il n'y paraît : `13 déc.` contre `13/12`, avec seulement deux caractères de plus.

Les heures suivent la même logique. `time(d)` écrit `17:05` sur 24 heures et `5:05 PM` sur 12 heures, et n'ajoute les secondes que si elles sont utiles : dans un journal ou pour une échéance. Dans une interface normale, les secondes sont du bruit. Sur 24 heures, l'heure a toujours deux chiffres (`09:05`), sur 12 heures, non (`9:05 AM`) : ce sont les habitudes de ceux qui utilisent l'une ou l'autre forme, et la fonction les suit. Attention à AM et PM : sur 12 heures, les lecteurs peuvent ignorer que minuit et demi s'écrit `12:30 AM`. Pour une échéance à minuit, le choix le plus sûr est d'éviter l'heure et d'écrire le jour : "avant la fin du 13 décembre", et non "avant 12:00 AM le 14".

### Le temps relatif

"Hier", "demain", "dans 3 jours" sont plus lisibles qu'une date pour les choses récentes : une notification, la dernière connexion, une livraison prévue. `relativeTime(d, reference)` les produit avec `Intl.RelativeTimeFormat`, en utilisant les jours du calendrier et non les heures exactes : la notification d'hier à 23:50 est "hier" même à 00:10 aujourd'hui, et non "dans 0 jour".

À partir de sept jours, la fonction renvoie la date complète. C'est un choix voulu : "dans 40 jours" oblige le lecteur à faire le calcul, et la date dit tout de suite de quel jour il s'agit. La limite est écrite dans le code de `relativeTime` (au-delà de six jours, la date), et on la change là si le produit a d'autres besoins. Avec l'option `numeric: 'auto'`, certaines langues ont aussi un nom pour deux jours : le français écrit "après-demain" et "avant-hier", l'italien "dopodomani" et l'allemand "übermorgen". L'anglais n'a pas ce mot dans Intl : `en-US` écrit "in 2 days" et "2 days ago".

Le temps relatif a un problème que le format de date n'a pas : il change tout seul. Une page ouverte à 10 h dit "aujourd'hui" et à 18 h elle dit toujours "aujourd'hui", mais le lendemain, cette même notification ne dit "hier" que si la page est redessinée. Pour les écrans qui restent ouverts longtemps, le temps relatif doit être recalculé à intervalles réguliers, ou accompagné de la date exacte au survol.

### Les intervalles

Un intervalle s'écrit sous forme compacte : en `fr-FR`, "3–5 déc. 2026" au lieu de "3 déc. 2026 – 5 déc. 2026". `range(from, to)` utilise `formatRange` d'Intl, qui sait aussi quand les deux bornes tombent dans le même mois ou la même année. Un intervalle qui traverse l'année reste complet : "28 déc. 2026 – 3 janv. 2027". La forme change beaucoup d'une région à l'autre : en anglais britannique, le même intervalle de décembre s'écrit "3 – 5 Dec 2026", en allemand "03.–05.12.2026". C'est un cas où l'écrire à la main mène presque toujours à une erreur.

### Le premier jour de la semaine

Dans les calendriers, le premier jour change avec la région : dans la plus grande partie de l'Europe (par exemple en Italie et en Allemagne), c'est le lundi, aux États-Unis le dimanche. Le dépôt le garde dans la préférence `firstDay`, et le `firstDay` des formateurs renvoie le nombre d'Intl (1 pour lundi, 7 pour dimanche), prêt pour un composant calendrier. Le design system n'a pas encore de calendrier : quand il en aura un, le composant utilisera cette valeur et ne décidera pas tout seul. Les valeurs par défaut de `preferencesFor` sont écrites à la main pour les six régions. Le standard les expose avec la méthode `getWeekInfo()` d'`Intl.Locale`, à partir de Chrome 130, Firefox 153, Safari 17 et Node 24 ; Node 22 n'a que l'ancienne propriété `weekInfo` (vérifié en décembre 2026 sur les données de MDN et sur Node 22.23). Si vous la lisez aujourd'hui, essayez les deux : `locale.getWeekInfo?.() ?? locale.weekInfo`. Pour six régions, la valeur écrite dans le code est plus sûre, et le test la maintient en place. Attention à une différence de numérotation : Intl et `firstDay` comptent comme ISO, 1 pour lundi et 7 pour dimanche ; `src/date/iso.ts` compte comme `getDay()` de JavaScript, 0 pour dimanche. D'ISO à `getDay()`, on passe avec `n % 7`, dans l'autre sens avec `n === 0 ? 7 : n`.

## Lire ce que l'utilisateur saisit

Le problème inverse est plus difficile. Un utilisateur saisit `1.234,5` et un autre `1,234.5` : c'est le même nombre, écrit selon deux conventions différentes. Le code qui les reçoit doit savoir quelle convention utilise la personne qui écrit, parce que la même chaîne peut vouloir dire deux choses différentes.

La bonne façon est d'interpréter le texte selon le format de l'utilisateur, puis d'enregistrer le résultat sous forme neutre : un nombre avec le point décimal, `1234.5`, que la base de données et les API lisent sans ambiguïté. Le format ne s'enregistre jamais dans la donnée.

`parseNumber(text, region)` fait cela. Il tire les séparateurs d'Intl (`separatorsFor`), et vérifie que le texte a la bonne forme : un groupe de milliers doit avoir exactement trois chiffres, et le séparateur décimal doit être celui de la région. Les espaces, le symbole de la devise et le moins typographique sont admis, parce qu'un nombre collé depuis un tableur les emporte avec lui. Le résultat est le suivant :

| Texte | Région | Résultat |
| --- | --- | --- |
| `1.234,5` | `it-IT` | `1234.5` |
| `1,234.5` | `en-US` | `1234.5` |
| `1,234.5` | `it-IT` | `null` : ce n'est pas un nombre en italien |
| `1.234,5` | `en-US` | `null` : le groupe `,` doit venir avant le décimal `.` |
| `1.5` | `it-IT` | `null` : en italien, le point sépare un groupe de milliers, et `1.5` n'a pas trois chiffres après |
| `1.234,50 €` | `it-IT` | `1234.5` : le symbole de la devise est ignoré |
| `1.234` | `it-IT` | `1234` |
| `1.234` | `en-US` | `1.234` : le même texte, un nombre mille fois plus petit |

*Tableau 11.3 : comment `parseNumber` interprète un texte selon la région.*

Le cas de `1.5` est le plus important. Un Italien qui écrit `1.5` veut probablement dire une valeur décimale, mais le système ne peut pas savoir s'il veut dire un et demi ou quinze. Le choix du dépôt est de refuser le texte et d'afficher un message, et non de deviner. Une application qui devine produit des montants faux sans que personne ne s'en aperçoive.

Les deux dernières lignes montrent la limite de cette défense. `1.234` est un nombre valide en italien comme en anglais, et il veut dire deux choses différentes : 1234 pour un Italien, un peu plus de un pour un Américain. Le texte a la bonne forme dans les deux régions, et aucune règle sur la forme ne peut le refuser. Cela arrive vraiment, par exemple quand un utilisateur avec le format `en-US` colle un nombre copié d'un document italien.

La défense, dans ce cas, est dans l'interface : le champ affiche la valeur lue, réécrite dans le format de l'utilisateur, dès que l'utilisateur quitte le champ. Qui a le format `en-US` et colle `1.234` dans un champ de montant, en pensant à mille deux cent trente-quatre dollars, voit apparaître `1.23` : la différence se remarque. Pour les gros montants ou pour les opérations qui ne s'annulent pas, la confirmation récapitule la valeur en lettres ou avec la devise, avant de l'enregistrer.

### Texte collé et chiffres différents

Un nombre saisi et un nombre collé ne sont pas la même chose. Qui copie depuis un tableur emporte des espaces insécables, parfois une apostrophe comme séparateur des milliers, le signe moins typographique ou le symbole de la devise. `parseNumber` retire les espaces de tout type, le symbole et le moins typographique ; pas l'apostrophe, parce qu'aucune des six régions ne l'utilise. Avec une région suisse, il faudrait l'ajouter, et Intl le dirait par `separatorsFor`.

Toutes les régions n'écrivent pas les chiffres latins. En arabe égyptien, `1234.5` s'écrit `١٬٢٣٤٫٥`, avec des chiffres et des séparateurs différents. Le dépôt ne prend pas en charge les régions aux chiffres non latins, et `parseNumber` les refuserait. Si le produit les ajoute, la lecture doit convertir les chiffres avant de vérifier la forme ; pour l'écriture, Intl les gère déjà, et un code comme `ar-EG-u-nu-latn` demande les chiffres latins pour ceux qui les préfèrent. Le chapitre 10 a traité les langues de droite à gauche ; les chiffres sont un problème différent, et une application peut avoir l'un sans l'autre.

![Le même texte lu selon la région : 1.234,5 en italien vaut 1234.5 ; 1,234.5 en anglais est le même nombre ; 1,234.5 en italien est refusé avec un message](images/11-02-parse-number-two-regions.svg)

*Figure 11.2 : le même texte lu selon la région de l'utilisateur : un nombre valide, le même nombre, ou une erreur.*

Les dates saisies suivent la même règle. `parseDate(text, region)` accepte `dd/mm/yyyy` avec un point, une barre oblique, un trait d'union ou une espace, et tire l'ordre du jour et du mois d'Intl : `03/04/2026` est le 3 avril en `it-IT` et le 4 mars en `en-US`. Une date qui n'existe pas, comme `31/02/2026`, renvoie `null` : elle ne devient pas le 3 mars, comme le ferait `new Date()` avec un texte erroné.

`parseDate` renvoie un `Date` à minuit heure locale, et c'est là que naît l'erreur la plus courante sur les dates : l'enregistrer avec `toISOString()`. En Italie comme en France, minuit le 13 décembre correspond au 12 décembre à 23 h en UTC, et `toISOString()` écrit `2026-12-12T23:00:00.000Z` : le jour enregistré est la veille. Cela arrive à l'est de Greenwich, donc un lecteur américain ne le voit pas sur son propre ordinateur ; chez lui, l'erreur apparaît ailleurs, avec `new Date('YYYY-MM-DD')` (chapitre 12). Le chapitre 12 traite la forme neutre des dates et les fonctions qui passent d'un `Date` à une date calendaire ; ici, il suffit de savoir que `parseDate` produit une valeur à afficher ou à convertir, et non une chaîne à enregistrer.

Le format accepté est volontairement strict. Le dépôt ne lit pas une année à deux chiffres (`13/12/26`), ni "3 avril 2026", ni "hier", ni même la date ISO `2026-12-13` saisie à la main : pour ces cas, il faut un sélecteur de date, qui est un composant à proposer, et non à inventer dans la page. La limite doit être écrite dans le message d'erreur, avec un exemple dans le format de l'utilisateur : "Écrivez la date ainsi : 13/12/2026."

### Le champ numérique

Le champ `<input type="number">` semble être la solution, mais il ne l'est pas pour ce problème. Le format qu'il accepte dépend du navigateur et de la langue du navigateur, et non des préférences de l'application : l'un accepte la virgule, un autre seulement le point, aucun n'accepte les séparateurs des milliers. Un utilisateur italien qui écrit `1.234,5` peut voir le champ refuser le texte, et la valeur que lit le code est vide, sans message. Le champ numérique a aussi d'autres défauts pour les montants : la molette de la souris change la valeur, et les flèches l'augmentent d'une unité. L'attribut `inputmode="decimal"` ouvre le clavier numérique sur le téléphone, mais il ne change pas le format accepté.

C'est pourquoi un champ de montant est un champ de texte, avec `inputmode="decimal"` et avec le texte lu au bon moment. Lequel ? Pendant que l'utilisateur tape, la valeur ne doit pas être reformatée : cela déplacerait le curseur sous ses doigts. Quand il quitte le champ, le texte est normalisé avec le formateur des nombres, avec les décimales de la devise du champ (deux pour l'euro) et sans symbole : en `en-US`, `12345.5` devient `12,345.50`, et la valeur neutre, `12345.5`, va dans l'état de l'application. Si l'utilisateur revient dans le champ, le texte avec les séparateurs se relit sans erreur. La devise n'est pas dans le champ : c'est un libellé à côté, écrit avec le formateur, ou dans le texte d'aide, comme le fait le formulaire de commande de l'annexe C ("Montant en euros"). Ainsi, l'aller-retour "quitter, revenir, relire" ne porte que sur le nombre, et ne dépend pas de la façon dont chaque région écrit le symbole ou le code de la devise. `parseNumber` accepte quand même le symbole, mais pour le texte collé, pas pour l'aller-retour du champ. Si le texte ne peut pas être lu, le champ affiche l'erreur et n'efface pas ce que l'utilisateur a écrit. L'erreur, comme tout texte, vient des dictionnaires, et elle contient un exemple écrit avec le formateur, et non à la main : "Écrivez le montant ainsi : 1,234.50" en `en-US`, ou `1234,50` en `it-IT`, qui, comme vous l'avez vu, n'a pas de point des milliers.

Le design system n'a pas encore de champ numérique ni de champ de montant. Le chapitre en signale le besoin : un composant qui gère ce cycle (saisie, sortie du champ, erreur, valeur neutre) est plus sûr que dix pages qui le réinventent. Mais le créer sans demander enfreint la règle 10, et le dépôt le laisse à l'état de proposition.

## Tri et recherche

Le chapitre 10 avait laissé une note : la `Table` triait le texte avec la langue fixe `'en'`. Un utilisateur qui travaillait en allemand ou en italien voyait le même ordre qu'un anglophone, selon les règles de l'anglais et non celles de sa langue. Au chapitre 11, le tableau utilise `compare` du contexte, et suit la région courante.

La comparaison a trois règles, et toutes trois doivent être respectées ensemble :

- **Les nombres se trient par valeur**, et non comme du texte. Sans cela, `999` vient après `1100`, parce que le premier caractère est `9`.
- **Les dates se trient par instant**, et non par la chaîne formatée. `13/12/2026` ne se trie pas bien comme texte : `01/02/2027` viendrait avant `13/12/2026`.
- **Les textes se trient selon la région**, avec `Intl.Collator` et `numeric: true`. Ainsi, `10` vient après `9` même dans un texte comme "Commande 10", et `è` tombe près de `e`, et non après `z`.

Le premier et le deuxième point sont ceux sur lesquels on se trompe le plus souvent : une colonne de dates triée comme du texte semble fonctionner tant que les dates sont toutes de la même année et dans le même format. Le troisième est celui que le chapitre 10 ne voyait pas.

Le troisième point cache un choix : l'ordre alphabétique dépend de la langue, et non du pays. En allemand, `ä` se trie avec `a`, en suédois après `z`. Le dépôt trie avec la région du format, parce que c'est le seul code complet dont dispose le formateur ; pour les six régions prises en charge, le résultat coïncide avec celui de la langue. Si un jour le produit a le suédois, le collator devra recevoir la langue des textes, qui est celle dans laquelle l'utilisateur lit les noms.

Deux détails complètent la règle. Le collator n'utilise pas `sensitivity: 'base'`, qui rendrait `e` et `è` égaux : avec cette option, dans une colonne qui contient les deux mots, l'ordre entre eux dépendrait de l'ordre des données. Sans elle, les lettres de base décident d'abord, et à lettres égales décident les accents puis les majuscules, comme le fait un dictionnaire : `perche`, `Perche`, `perché`, `pèrche` (le mot italien pour "pourquoi", avec et sans accents) sortent toujours dans cet ordre, quel que soit l'ordre de départ, et un test le vérifie. Les cellules vides doivent être traitées à part : aujourd'hui, `compare` les trie comme du texte, et une valeur `null` devient le mot "null". Un tableau avec beaucoup de champs vides devrait les mettre tous en bas, dans les deux sens ; le dépôt ne le fait pas encore, et c'est une limite à déclarer dans la documentation de la `Table`.

La recherche suit une règle semblable. `normalizeForSearch` retire les accents et les majuscules avant la comparaison, ainsi "perche" trouve "perché" et "Muller" trouve "Müller". La comparaison se fait sur le texte normalisé des deux côtés, et non seulement sur la recherche : un nom avec l'accent dans la base de données et un nom sans accent doivent se trouver avec la même requête.

La fonction retire les signes, mais elle ne translittère pas. En allemand, l'orthographe de "Müller" sans tréma est "Mueller", avec le `e`, et "Mueller" ne trouve pas "Müller" : les deux textes normalisés sont `mueller` et `muller`. Il en va de même pour `ß`, qui s'écrit `ss`. Une recherche sur des noms allemands a besoin d'une règle de plus, qui remplace `ü` par `ue` des deux côtés ; c'est une règle de la langue, et elle ne s'ajoute que si le produit l'exige, avec un test.

D'autres cas que la normalisation ne couvre pas, à connaître avant de promettre une recherche "insensible aux accents" : `ł`, `ø`, `đ` et `ß` ne changent pas, parce que ce ne sont pas des lettres accentuées mais des lettres différentes, et "Lodz" ne trouve pas "Łódź" ; en japonais, elle retire le signe qui change la syllabe, et `ガ` devient `カ`, une autre syllabe ; en turc, le `ı` sans point ne trouve pas `i`. Tous ces cas demandent la translittération, que le chapitre laisse parmi les propositions.

Une autre limite doit être déclarée : la normalisation retire les accents, mais dans certaines langues un accent change le sens. En allemand, `schön` et `schon` sont des mots différents, et pour cette recherche il faut accepter que les deux reviennent. Qui cherche un nom propre est presque toujours content du résultat plus large ; qui cherche un terme technique peut ne pas l'être.

## L'écran des préférences

Qui change de langue ou de format doit voir le résultat tout de suite. Un écran des préférences bien fait a trois parties : le choix de la langue, le choix du format, et un aperçu en direct qui montre la même date, le même montant et le même nombre écrits avec les deux choix. L'aperçu aide à comprendre les conséquences avant de confirmer : une personne qui choisit `en-GB` doit voir la date passer de `Dec 13, 2026` à `13 Dec 2026` et l'heure de `5:05 PM` à `17:05`.

Le choix doit s'appliquer sans recharger la page : les deux providers sont en haut de l'arbre des composants, et changer la valeur les redessine tous. L'enregistrement dans le profil se fait après la confirmation, et non à chaque clic, parce qu'un aperçu qui enregistre à chaque frappe est un piège : l'utilisateur qui essaie `de-DE` par curiosité se retrouve avec un profil modifié.

Les noms des régions dans le sélecteur sont des textes de l'interface, et ils vont dans la langue des textes. Dans le dépôt, la liste `regions` les a en anglais ("Germany (de-DE)"), écrits dans le code : cela convient pour la barre d'outils de Storybook, qu'utilisent les développeurs, mais dans un écran pour l'utilisateur cela enfreindrait la règle 12. Aucune clé de dictionnaire n'est nécessaire : `Intl.DisplayNames` connaît les noms des pays, des langues et des devises dans toutes les langues (`DE` est "Allemagne" en français et "Germany" en anglais, `USD` est "US-Dollar" en allemand). Comme toute utilisation d'Intl, il s'ajoute à `formats.ts`, et non à l'écran.

Le dépôt ne contient pas encore cet écran. Il doit être construit avec les composants existants : `Card` pour le panneau, `ComboBox` pour le choix de la région, `Button` pour confirmer et pour annuler. Le chapitre 15 introduira les modèles d'écran (patterns), et celui-ci sera un écran de modification. S'il manque un composant pour un sélecteur avec aperçu, il faut le proposer, et non le créer.

## Listes, unités et noms

Les nombres et les dates sont les formats les plus courants, mais pas les seuls. Trois cas apparaissent tôt dans toute application, et Intl les couvre tous. Le dépôt ne les a pas encore ; quand ils sont nécessaires, ils s'ajoutent à `formats.ts` avec la même règle.

- **Les listes.** "rouge, vert et bleu" en français, "red, green, and blue" en anglais américain, avec la virgule avant la conjonction, et "red, green and blue" en anglais britannique. `Intl.ListFormat` les écrit selon la règle de la langue, même avec "ou" au lieu de "et". Une liste assemblée avec `join(', ')` et un `' et '` écrit à la main est du texte dans le code, et elle se trompe de ponctuation dans la moitié des langues.
- **Les unités de mesure.** `12,5 kg`, `60 miles par heure`, `1 kilomètre` : `Intl.NumberFormat` avec `style: 'unit'` écrit l'unité dans la bonne langue, abrégée ou en toutes lettres, et avec le pluriel. Attention à ne pas confondre l'écriture et la conversion : Intl écrit les miles, mais il ne convertit pas les kilomètres en miles. Le système métrique ou impérial est une préférence de plus, que le dépôt n'a pas, et qui ne se déduit pas de la région sans demander.
- **Les noms des pays, des langues et des devises.** `Intl.DisplayNames` les connaît dans toutes les langues, comme on l'a vu pour l'écran des préférences. C'est le moyen d'afficher "dollar des États-Unis" dans une note sous un tableau sans ajouter des dizaines de clés aux dictionnaires.

Les listes et les noms suivent la langue des textes, et non le format : ce sont des mots, pas des données. C'est la même séparation que dans le reste du chapitre, appliquée à la frontière. Un formateur de listes doit donc être créé avec la langue du `LanguageProvider`, et le module des formats doit la recevoir.

## Hors de l'écran

Les préférences de l'utilisateur ne valent pas seulement dans le navigateur. Une application d'entreprise produit des e-mails, des PDF, des exports et des notifications, et chacun d'eux est écrit ailleurs, souvent sur le serveur. Si le serveur formate une date avec son propre format par défaut, l'utilisateur qui a choisi `en-US` reçoit des dates françaises dans l'e-mail, et l'écran des préférences semble ne pas fonctionner.

Il y a trois règles :

- **Les préférences sont dans le profil, pas seulement dans le navigateur.** Le serveur les y lit quand il écrit un e-mail ou un PDF, et utilise les mêmes fonctions, ou des fonctions avec les mêmes tests. `createFormatters` ne dépend pas de React, et il fonctionne aussi dans Node.
- **Un document pour une personne utilise les préférences de cette personne.** Une facture imprimée pour un client utilise les préférences du client, et non celles de l'employé qui l'imprime.
- **Un fichier pour un programme utilise la forme neutre.** Un export qui finit dans un autre système écrit les nombres avec le point et les dates en ISO, et le déclare dans l'en-tête ou dans la documentation.

Le cas difficile est le fichier CSV ouvert dans Excel. Excel lit le CSV avec les réglages de l'ordinateur : en France, en Italie et dans beaucoup de pays européens, il attend le point-virgule comme séparateur de colonnes et la virgule comme séparateur décimal. Un CSV sous forme neutre, avec des virgules entre les colonnes et le point dans les décimales, s'ouvre dans une seule colonne, ou avec les chiffres transformés en dates. Avec des réglages américains ou britanniques, le même CSV s'ouvre correctement : le défaut n'apparaît qu'avec les réglages européens. Il n'y a pas de solution qui marche pour tout le monde : soit vous produisez deux exports, un pour les programmes et un pour les personnes, soit vous exportez dans un format qui porte les types, comme un vrai fichier Excel. Dans les deux cas, le choix doit être fait et documenté, et non laissé au hasard.

Deux détails du CSV pour les personnes. Excel ne reconnaît l'encodage UTF-8 que si le fichier commence par le BOM, trois octets invisibles (`EF BB BF`) : sans lui, "été" devient "Ã©tÃ©". Et une cellule qui commence par `=`, `+`, `-` ou `@` est lue comme une formule : un nom de client comme `=HYPERLINK(...)` devient un lien que personne n'a écrit. La défense est de placer une apostrophe devant ces cellules, qu'Excel affiche alors comme du texte.

## Accessibilité des formats

Un lecteur d'écran lit ce qui est écrit, et certains formats se lisent mal. `1,2 M` peut être lu lettre par lettre ; `13 déc.` comme "13 déc", sans comprendre qu'il s'agit de décembre. Pour les nombres compacts, Intl offre la forme longue (`compactDisplay: 'long'` écrit `1,2 million`), adaptée quand la place le permet. Pour les dates, le chapitre 12 introduit l'élément `time` avec la date sous forme ISO dans l'attribut `datetime`.

Le temps relatif a le même problème sous une autre forme : "hier" est clair pour qui le lit, mais la valeur exacte doit être accessible même sans souris. Une infobulle qui n'apparaît qu'au survol ne suffit pas : la date complète doit aussi être disponible au clavier et au lecteur d'écran, par exemple comme texte masqué ou dans l'attribut de l'élément `time`.

## Dans le catalogue et dans les tests

Le catalogue Storybook a maintenant deux sélecteurs dans la barre d'outils : Language, qui existait déjà, et Format, qui choisit la région. La valeur de Format arrive à chaque story depuis le contexte global, comme la langue, et une story peut la fixer avec `globals`. La story `Translations/Formats` montre un nombre de commandes avec son pluriel, un nombre, un montant, un pourcentage, une date, une heure et un temps relatif ; les stories `UnitedStatesFormat` et `GermanLanguageAndFormat` les fixent sur une autre combinaison de langue et de format.

Les tests comparent les chaînes que produit Intl, avec une précaution : Intl utilise des espaces insécables, et le symbole de l'euro suit une espace qui n'est pas celle du clavier. `formats.test.mjs` normalise les espaces avant de comparer, et vérifie les valeurs qui comptent : le séparateur, la position du symbole, la forme de la date, la lecture des nombres et des dates.

Ces tests dépendent des données d'Intl, qui changent avec la version de Node et du navigateur. C'est arrivé avec l'apostrophe suisse, et cela peut arriver avec l'abréviation d'un mois ou avec l'espace devant le signe de pourcentage. Un test qui échoue après une mise à jour n'est pas forcément une erreur du code : il faut le lire, et si le nouveau format est juste, on met le test à jour. Pour les cas où seule une partie compte, comme le séparateur, `formatToParts` permet de vérifier cette partie sans dépendre du reste de la chaîne. Le navigateur de l'utilisateur peut aussi avoir des données différentes de celles de Node : un PDF écrit sur le serveur et une page affichée dans le navigateur peuvent différer d'une espace.

Les tests s'exécutent avec `node --test`, sans nouvelle dépendance : Node lit directement le fichier TypeScript, comme le fait la vérification des dictionnaires. Il faut Node 22.18 ou une version plus récente, comme le déclare `package.json`. Le dépôt n'ajoute pas de bibliothèque de test : la règle 7 demande de la confirmer avec l'utilisateur, et ces vérifications n'en ont pas besoin.

Une limite des tests : ils vérifient les fonctions, pas le rendu dans le navigateur. La vérification de Storybook (`build:storybook`) dit que les stories compilent, mais pas que le sélecteur de format est visible et lisible. Cela se vérifie en ouvrant le catalogue, comme pour toute nouvelle story.

## Vérifications

`npm run check:formats` fait deux choses. La première cherche dans les fichiers du design system et de l'application l'utilisation d'`Intl.` et les codes de langue écrits à la main, et signale chaque ligne avec son fichier et son numéro de ligne. La seconde exécute les tests. Les deux sont dans `npm run check`, après la vérification des dictionnaires.

La vérification n'est pas parfaite. Elle cherche du texte, pas du sens : une chaîne `'it-IT'` dans un commentaire est signalée, et un format construit en morceaux (`'it' + '-IT'`) passe. La vérification est là pour arrêter les habitudes, pas pour prouver que le code est correct. Pour cela, il y a les tests et la revue.

## Des règles pour l'IA

Un assistant d'IA qui écrit une interface a tendance à écrire `toFixed(2)` pour un montant, `new Date(text)` pour une date saisie et `'it-IT'` pour la région. Ce sont trois habitudes différentes, et toutes trois cassent le système. Le `CLAUDE.md` du dépôt a maintenant une règle pour les formats, la numéro 17. En résumé, elle dit trois choses. Les nombres, les montants, les pourcentages, les dates et les heures se formatent et se lisent seulement avec les fonctions de `src/i18n/formats.ts` (`useFormatters()`), jamais avec `Intl`, avec `toLocaleString` ou avec des codes de langue écrits à la main (`'it-IT'`), et les textes se trient avec `compare`. La langue des textes et le format de l'utilisateur sont deux choix distincts : on ne déduit pas l'un de l'autre. Un nombre ou une date saisis par l'utilisateur se lisent avec `parseNumber` ou `parseDate`, et non avec `parseFloat` ou `new Date(text)`, et s'enregistrent sous forme neutre.

Chaque partie de la règle répond à une erreur vue dans le chapitre. L'interdiction d'`Intl` direct évite les formats figés dispersés dans le code. La séparation entre la langue et le format évite de déduire les dates de l'anglais. La lecture avec `parseNumber` évite que `1.234,5` devienne `1.234`, c'est-à-dire un nombre faux d'un facteur mille.

Le prompt d'exemple du dépôt demande un tableau avec des montants et des dates dans le format de l'utilisateur. Il se trouve dans `ai/example-prompts.md`, et il dit à l'assistant de passer par les formateurs sans écrire les régions à la main.

La règle 17 entre dans `CLAUDE.md` avec ce chapitre, et à partir d'ici elle vaut pour chaque version active : toutes les versions suivantes, jusqu'à la 15, contiennent `formats.ts` et la vérification `check:formats`.

## Le dépôt après ce chapitre

Le dépôt a une nouvelle version, `design-system/chapter-11/`, copie de la version du chapitre 10 avec le module des formats. Peu de choses changent pour qui utilise les composants : `Table` trie avec la région courante, et `Table.stories.tsx` et `example-app/main.tsx` formatent les montants avec `useFormatters()` au lieu d'`Intl`. Pas de nouveaux composants, pas de nouvelles dépendances.

Restent en dehors, et le chapitre les signale comme propositions : le champ de montant, le calendrier, l'écran des préférences, les listes, les unités et les noms avec `Intl.DisplayNames`, la translittération pour la recherche en allemand, les cellules vides en bas du tri.

Le nouveau module est `src/i18n/formats.ts`. Le traducteur passe dans `src/i18n/translator.ts`, parce que le nombre dans le pluriel suit la région ; les providers et les hooks restent dans `src/i18n/index.tsx`, et la vérification se trouve dans `src/i18n/check-formats.mjs`. Les figures du chapitre sont dans le dossier `images/` à côté des chapitres, avec des noms qui commencent par `11-`.

## Essayez

Depuis le dossier `design-system/chapter-11/` :

```bash
npm ci
npm run check:formats
npm run storybook
```

Dans le catalogue, ouvrez `Translations/Formats`. Avec le sélecteur Language sur English et Format sur `de-DE`, la date doit apparaître sous la forme `13.12.2026`, et le nombre avec la virgule. Passez ensuite Format sur `en-US` : la date devient `Dec 13, 2026` et l'heure `5:05 PM`, tandis que les textes restent en anglais. Enfin, mettez Format sur `it-IT` avec la langue anglaise : la date est `13 dic 2026`, avec le mois en italien, comme l'explique la section sur le format qui porte une langue.

## Questions fréquentes

**Pourquoi `1.5` est-il refusé en italien, et non lu comme un et demi ?** Parce que le système ne peut pas savoir si la personne qui écrit veut dire un et demi ou quinze. Un message d'erreur avec un exemple vaut mieux qu'un montant faux.

**Puis-je avoir le format de l'utilisateur sans le provider ?** Oui : `createFormatters(preferencesFor('en-US'))` donne les formateurs hors de React, par exemple dans un export ou un script. Dans un composant, le provider est la bonne voie, parce qu'il garde les préférences en un seul endroit.

**Pourquoi la devise n'est-elle pas dans le format ?** Parce que la devise appartient à la donnée. Une commande en dollars reste en dollars, même pour un utilisateur italien. Le format dit comment s'écrit ce dollar.

**Pourquoi, avec la langue anglaise et le format italien, les mois sont-ils en italien ?** Parce que le nom du mois fait partie du format, et que le format est un code entier. Si le produit veut les mois dans la langue des textes, il utilise le style numérique de la date ; composer un code comme `en-IT` change aussi les séparateurs des nombres.

**Si `1.234` est valide dans deux régions, comment éviter l'erreur ?** Pas avec la lecture, qui ne peut pas savoir ce que voulait dire l'utilisateur, mais avec l'interface : le champ réécrit la valeur lue dans le format de l'utilisateur, et les opérations importantes affichent un récapitulatif avant la confirmation.

**Ai-je besoin d'une bibliothèque de dates ?** Pas dans ce chapitre. `Intl` couvre le formatage, la lecture avec les règles de la région et le temps relatif. Les calculs (jours ouvrés, fuseaux horaires, récurrences) sont le sujet des chapitres 12 et 13, qui choisissent quelques fonctions à eux plutôt qu'une bibliothèque, et disent quand ce choix devra être revu.

## Récapitulatif

- La langue et le format sont deux choix distincts, avec deux providers distincts : `LanguageProvider` et `FormatProvider`. Le format apporte avec lui les noms des mois de sa langue.
- Les préférences de format sont la région, l'heure, la devise et le premier jour ; elles se choisissent dans un ordre précis et ne s'enregistrent pas à partir du navigateur.
- Les nombres, les montants, les dates et les heures passent par `formats.ts`, qui utilise Intl et n'écrit pas les formats à la main.
- Les montants s'enregistrent comme nombre et devise, avec les décimales de la devise ; le design system les affiche, il ne les calcule pas.
- Les dates et les nombres saisis se lisent avec la région de l'utilisateur, et quand ils ne peuvent pas être lus, ils sont refusés. Quand un texte est valide dans deux régions, l'interface affiche la valeur lue.
- Le temps relatif vaut pour la semaine ; au-delà, la date.
- Le tri suit la valeur pour les nombres et les dates, et la région pour les textes.
- Les préférences valent aussi hors de l'écran : dans les e-mails, les PDF et les exports.
- `npm run check:formats` vérifie l'utilisation d'Intl et exécute les tests des formats.

## Erreurs courantes

- **Un `Intl.NumberFormat('it-IT')` dans le composant.** Le format est figé dans le code, et changer de région oblige à le chercher. Utilisez `useFormatters()`, ou passez le formateur comme propriété si le composant n'est pas sous un provider.
- **Une date triée comme du texte.** Cela fonctionne tant que les dates sont de la même année et dans le même format. Triez la valeur `Date`, comme le fait `compare`.
- **Un montant enregistré comme texte formaté.** `"1.120,00 €"` ne peut pas être additionné, comparé ni lu dans une autre région. Enregistrez `1120` et la devise.
- **`parseFloat` sur une saisie italienne.** `parseFloat('1.234,5')` vaut `1.234`, sans erreur : un nombre faux d'un facteur mille qu'aucune vérification ne signale. Utilisez `parseNumber`.
- **Le format choisi d'après la langue.** Un code `en` qui entraîne avec lui des dates américaines : la langue ne dit pas le format, et le provider existe justement pour les séparer.
- **Deux décimales pour chaque montant.** `toFixed(2)` ou `number(n, 2)` sont faux avec le yen et avec le dinar koweïtien. Utilisez `amount`, qui connaît les décimales de la devise.
- **Des montants calculés avec les nombres décimaux de JavaScript.** `0.1 + 0.2` ne vaut pas `0.3`. Le format cache le défaut, mais la donnée reste fausse. Les calculs se font en centimes, ou sur le serveur.
- **L'e-mail au format du serveur.** Les préférences valent pour tout ce que lit l'utilisateur, pas seulement pour la page.
- **`toISOString()` sur une date lue par `parseDate`.** À l'est de Greenwich (en France ou en Italie, par exemple), le jour enregistré est la veille. Le chapitre 12 explique comment enregistrer une date calendaire.
- **Le temps relatif dans une page restée longtemps ouverte.** "Aujourd'hui" reste "aujourd'hui" tant que la page n'est pas redessinée. Recalculez-le à intervalles réguliers, ou affichez la date exacte.

## Questions de révision

- Chaque date, heure, montant et nombre du composant passe par `useFormatters()` ou par `formats.ts`.
- Aucun code de région n'est écrit à la main hors du module, sauf comme valeur par défaut.
- Les montants sont enregistrés comme nombre et devise, jamais comme texte.
- Un nombre saisi se lit avec `parseNumber`, et une valeur non valide affiche une erreur avec un exemple.
- `Table` trie par valeur pour les nombres et les dates, et par région pour les textes.
- Aucun montant n'utilise un nombre fixe de décimales : les décimales viennent de la devise.
- Les e-mails, les PDF et les exports destinés aux personnes utilisent les préférences de l'utilisateur ; les fichiers destinés à d'autres programmes utilisent la forme neutre.
- `npm run check:formats` passe.

## Exercice

Ajoutez une colonne "Livraison" au tableau des commandes, avec une date par ligne. Affichez-la au format `medium`, et quand la date est à six jours ou moins, affichez-la comme temps relatif. Triez la colonne par date, et non par texte, et vérifiez que le tableau fonctionne avec `Language` sur l'allemand et `Format` sur `en-US`. Ajoutez ensuite un test dans `formats.test.mjs` pour l'intervalle de dates qui traverse l'année (28 décembre – 3 janvier) : qu'affiche `range` ?

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve à l'annexe D.

- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
