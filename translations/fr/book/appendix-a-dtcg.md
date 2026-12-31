<!--
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Annexe A : le standard DTCG

Cette annexe explique le format des tokens utilisé dans le dépôt, type par type. Vous n'avez pas besoin de la lire pour suivre le livre : les chapitres 2 et 3 présentent les concepts qui sont approfondis ici. Elle est utile quand vous devez écrire un nouveau token, contrôler un fichier généré par l'IA ou comprendre une erreur d'un outil de transformation.

La source est la spécification du Design Tokens Community Group (DTCG), version 2025.10. Le DTCG l'a publiée le 28 octobre 2025 comme *Final Community Group Report*, et la spécification elle-même se déclare stable. Elle est hébergée par le W3C, mais ce n'est pas un standard du W3C, comme l'explique le chapitre 2. Elle se trouve à l'adresse `https://www.designtokens.org/TR/2025.10/` et se divise en trois modules : le format (`/format/`), les couleurs (`/color/`) et le resolver pour les thèmes et les modes (`/resolver/`). Si une règle de cette annexe ne correspond pas à la spécification, c'est la spécification qui l'emporte.

## Récapitulatif des types

| Type | Forme de la valeur | Exemple |
|---|---|---|
| `color` | objet avec `colorSpace`, `components` et, facultatifs, `alpha` et `hex` | `{ "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588], "hex": "#1f6f78" }` |
| `dimension` | objet avec `value` et `unit` (`px` ou `rem`) | `{ "value": 16, "unit": "px" }` |
| `fontFamily` | une chaîne ou une liste de chaînes | `["system-ui", "sans-serif"]` |
| `fontWeight` | un nombre de 1 à 1 000 ou un nom fixe | `500` ou `"medium"` |
| `duration` | objet avec `value` et `unit` (`ms` ou `s`) | `{ "value": 200, "unit": "ms" }` |
| `cubicBezier` | quatre nombres | `[0.4, 0, 0.2, 1]` |
| `number` | un nombre sans unité | `1.5` |
| `strokeStyle`, `border`, `transition`, `shadow`, `gradient`, `typography` | types composites : un objet (ou une liste) de valeurs des autres types de ce tableau | voir "Les types composites" |

*Tableau A.1 : les types DTCG, avec la forme de la valeur et un exemple.*

## Le fichier comme un arbre

Un fichier de tokens est un objet JSON. Chaque nœud est soit un **groupe**, c'est-à-dire un objet qui contient d'autres nœuds, soit un **token**, c'est-à-dire un objet qui a `$value`.

```json
{
  "color": {
    "brand": {
      "600": {
        "$value": { "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588], "hex": "#1f6f78" },
        "$type": "color"
      }
    }
  }
}
```

Le chemin du token est la chaîne des noms : `color.brand.600`. Le chemin est aussi le nom utilisé dans les références et, avec les transformations décrites au chapitre 2, dans le CSS.

![Le fichier comme un arbre : color et brand sont des groupes sans valeur, 600 est un token avec $value et $type ; à droite, le chemin color.brand.600 et les deux règles sur $value et les enfants](images/a-01-dtcg-token-tree.svg)

*Figure A.1 : le fichier comme un arbre. Les groupes n'ont pas de valeur ; le token a `$value` et `$type`, et son chemin est le nom utilisé dans les références.*

### Règles de nommage

- Un nom ne peut pas commencer par `$` : les clés avec `$` sont réservées à la spécification.
- Un nom ne peut pas contenir `.`, `{` ou `}`, car ce sont les caractères des références. `1.5` comme nom de token est une erreur : écrivez-le, par exemple, `1-5`.
- Les noms distinguent les majuscules et les minuscules : `primaryHover` et `primaryhover` sont deux tokens différents. C'est valide, mais c'est une source d'erreurs, et certains outils le signalent.

Ces règles sont les premières à vérifier dans un fichier généré par l'IA.

### Groupes et tokens

Un objet ne peut pas avoir à la fois `$value` et des enfants : c'est une erreur. Si un groupe a besoin d'une valeur propre, la spécification prévoit le nom réservé `$root` :

```json
"accent": {
  "$root": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588] } },
  "light": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0.4, 0.6, 0.62] } }
}
```

On désigne le token propre du groupe avec `{accent.$root}`. Écrire `{accent}` est une erreur, car `accent` est un groupe et non un token.

Un groupe peut aussi hériter des tokens d'un autre groupe avec `$extends`, puis ajouter ou remplacer seulement ce qui change. `$extends` ne peut pointer que vers un groupe, jamais vers un token, et les chaînes circulaires sont interdites. Nous ne l'utilisons pas dans le dépôt.

## Les propriétés réservées

| Propriété | Où | À quoi elle sert |
|---|---|---|
| `$value` | token | La valeur. Obligatoire. |
| `$type` | token ou groupe | Le type de la valeur. Sur un groupe, il s'applique à tous les enfants qui ne le remplacent pas. |
| `$description` | token ou groupe | Texte lisible sur ce que c'est et à quoi cela sert. |
| `$deprecated` | token ou groupe | Signale un token à ne plus utiliser : `true`, ou une chaîne qui explique quoi utiliser à la place. `false` indique qu'il n'est pas déprécié et, sur un token, annule la valeur héritée du groupe. La valeur reste, pour que les références ne cassent pas. |
| `$extensions` | token ou groupe | Données propres à un outil. Les outils qui ne les connaissent pas les ignorent. |
| `$root` | dans un groupe | Le token propre du groupe. |
| `$extends` | groupe | Hérite des tokens d'un autre groupe. |
| `$ref` | à la place de `$value`, ou d'une partie de la valeur | Référence au format JSON Pointer (voir "Les références"). |

*Tableau A.2 : les propriétés réservées du format DTCG.*

Dans le dépôt, nous utilisons `$value`, `$type` et `$description` et, à partir du chapitre 14, `$extensions` pour déclarer si un thème est clair ou sombre. `$deprecated` est autorisé et, à partir du chapitre 18, lu par deux vérifications : `tokens/validate.mjs` vérifie qu'il vaut `true`, `false` ou une chaîne, que le remplaçant indiqué existe et que, pendant la migration, chaque thème et chaque marque remplacent aussi l'ancien nom ; `tokens/usage.mjs` avertit quand un composant l'utilise. Aujourd'hui, aucun token n'est déprécié. `$root`, `$extends` et `$ref` font partie du standard, mais le build du dépôt ne les gère pas : `validate.mjs` les rejette avec un message qui le dit, au lieu de les ignorer en silence.

### Comment le type est déterminé

Le type d'un token est déterminé dans cet ordre :

1. si la valeur est une référence, le type est celui du token vers lequel elle pointe ;
2. sinon, c'est le `$type` du token qui s'applique, ou celui du groupe le plus proche qui le déclare ;
3. sinon, le token **n'est pas valide**.

La spécification interdit aux outils de deviner le type en regardant la valeur : `{ "value": 16, "unit": "px" }` sans `$type` ne devient pas une dimension par déduction.

![Le type d'un token en trois étapes : si la valeur est une référence, le type est celui du token pointé ; sinon le $type du token ou du groupe ; sinon le token n'est pas valide. En dessous, une dimension sans $type qui ne devient pas une dimension](images/a-02-token-type.svg)

*Figure A.2 : comment le type d'un token est déterminé, en trois étapes. Le type n'est jamais déduit de la valeur.*

## Les références

Une valeur peut être une référence à un autre token, écrite comme un chemin entre accolades :

```json
"semantic": {
  "color": {
    "action": {
      "primary": {
        "$value": "{color.brand.600}",
        "$type": "color"
      }
    }
  }
}
```

La référence est une valeur à part entière : si `color.brand.600` change, `semantic.color.action.primary` change aussi. Une référence qui pointe vers un token inexistant est une erreur, tout comme une référence circulaire. Un outil de validation signale les deux.

Les accolades ont deux limites :

- **Elles ne pointent que vers des tokens entiers.** `{color.brand.600}` donne toute la couleur ; avec les accolades, il n'y a aucun moyen de prendre une seule de ses composantes.
- **Elles occupent toute la valeur.** `"{color.brand.600}"` est valide. La spécification ne prévoit pas de chaînes qui mélangent une référence avec un autre texte, comme `"rgba({color.brand.600}, 0.5)"` ou `"{space.md} + 4px"` : ce ne sont pas des références, et les outils ne sont pas tenus de les résoudre.

Pour pointer vers une partie d'une valeur, la spécification utilise un second format, `$ref`, avec un chemin JSON Pointer. Ici, une couleur prend les canaux rouge et vert de `color.brand.600`, et ne change que le bleu :

```json
"brand-variant": {
  "$type": "color",
  "$value": {
    "colorSpace": "srgb",
    "components": [
      { "$ref": "#/color/brand/600/$value/components/0" },
      { "$ref": "#/color/brand/600/$value/components/1" },
      0.7
    ]
  }
}
```

Le même format peut aussi remplacer un token entier : `"$ref": "#/color/brand/600/$value"`, écrit à la place de `$value`, équivaut à `"$value": "{color.brand.600}"`.

La figure suivante compare les deux formats : les accolades occupent toute la valeur, `$ref` peut pointer vers une partie de celle-ci.

![Comparaison entre les accolades et $ref : "{color.brand.600}" est valide car elle occupe toute la valeur, la chaîne rgba avec des accolades à l'intérieur ne l'est pas ; $ref atteint la première composante de la couleur avec un chemin JSON Pointer](images/a-03-braces-vs-ref.svg)

*Figure A.3 : les accolades pointent vers un token entier et occupent toute la valeur ; `$ref` peut atteindre une partie de la valeur.*

Les outils doivent prendre en charge les deux formats. Dans le dépôt, nous n'utilisons que les accolades, plus lisibles et suffisantes pour nos références à des tokens entiers.

Dans un type composite, chaque champ peut être une valeur ou une référence avec accolades : une ombre peut prendre sa couleur de `{color.neutral.900}` et son décalage de `{space.xs}`.

## Les types simples

### `color`

Une couleur est un objet avec ces champs :

- `colorSpace` (obligatoire) : l'espace colorimétrique. Outre `"srgb"`, la spécification admet notamment `"display-p3"`, `"oklch"`, `"oklab"`, `"hsl"`, `"lab"` et `"lch"`.
- `components` (obligatoire) : une liste de nombres, un par canal. Dans l'espace `srgb`, ce sont trois valeurs entre 0 et 1. Un canal peut aussi valoir `"none"`, comme en CSS, quand il n'a pas de sens (par exemple la teinte d'un gris en `oklch`).
- `alpha` (facultatif) : la transparence, entre 0 et 1. S'il manque, il vaut 1, c'est-à-dire une couleur pleine.
- `hex` (facultatif) : la représentation hexadécimale à six chiffres. Nous l'utilisons parce qu'elle rend le fichier lisible, mais elle doit correspondre aux `components`.

Pour transformer un hexadécimal en composantes, divisez chaque paire de chiffres par 255 :

```js
"1f6f78".match(/../g).map(c => +(parseInt(c, 16) / 255).toFixed(6))
// [0.121569, 0.435294, 0.470588]
```

Une erreur fréquente : écrire la couleur comme une chaîne, `"#1f6f78"`. Beaucoup d'outils l'acceptent par habitude, mais la spécification ne définit une couleur que comme un objet.

### `dimension`

Une dimension est un nombre avec une unité, toujours obligatoire, même quand le nombre vaut zéro :

```json
"$value": { "value": 16, "unit": "px" }
```

Les seules unités admises sont `px` et `rem`. Notre dépôt utilise `px` pour les espacements et les rayons. Jusqu'au chapitre 4, il les utilise aussi pour les polices, avec un coût : un utilisateur qui augmente la taille de police par défaut du navigateur ne voit pas grandir les textes définis en `px`. C'est pourquoi le chapitre 5 convertit les tailles de police en `rem` (16 px = 1 rem).

À partir du chapitre 4, les tokens de mise en page (`layout.column.min`, `layout.list.max`) sont en revanche en `rem`. La raison est justement celle qui vient d'être donnée : si l'utilisateur agrandit le texte, les colonnes et la liste doivent s'élargir aussi, sinon le texte plus grand ne tient pas.

Une erreur fréquente : écrire `"16px"` comme une chaîne. C'est le format du CSS, pas celui de la spécification.

### `fontFamily`

Une famille de polices est une chaîne avec un seul nom, ou une liste de noms par ordre de préférence :

```json
"$value": ["Inter", "system-ui", "sans-serif"]
```

Un nom avec des espaces s'écrit tel quel, sans les guillemets du CSS : `"Helvetica Neue"` est un seul élément de la liste.

### `fontWeight`

Une graisse est un nombre de 1 à 1 000, ou l'un de ces noms :

| Nombre | Noms admis |
|---|---|
| 100 | `thin`, `hairline` |
| 200 | `extra-light`, `ultra-light` |
| 300 | `light` |
| 400 | `normal`, `regular`, `book` |
| 500 | `medium` |
| 600 | `semi-bold`, `demi-bold` |
| 700 | `bold` |
| 800 | `extra-bold`, `ultra-bold` |
| 900 | `black`, `heavy` |
| 950 | `extra-black`, `ultra-black` |

*Tableau A.3 : noms admis pour les graisses de police.*

Un nom équivaut exactement à son nombre. Toute autre chaîne n'est pas valide, même si seule une majuscule diffère (`"Bold"`), et les outils doivent la rejeter. Dans le dépôt, nous n'utilisons que des nombres, qui se recopient tels quels dans le CSS.

### `number`

Un nombre simple, sans unité. Nous l'utilisons pour des valeurs qui ne sont pas des dimensions, comme la hauteur de ligne : `"$value": 1.5`.

### `duration`

Une durée est un nombre avec une unité, `ms` ou `s` :

```json
"$value": { "value": 200, "unit": "ms" }
```

### `cubicBezier`

Une courbe d'animation est une liste de quatre nombres : les coordonnées x et y des deux points de contrôle, `[P1x, P1y, P2x, P2y]`. Les deux valeurs x doivent être comprises entre 0 et 1 ; les valeurs y peuvent prendre n'importe quelle valeur, même hors de cet intervalle, pour obtenir un effet de rebond.

```json
"$value": [0.4, 0, 0.2, 1]
```

Nous n'utilisons pas encore les durées et les courbes, car le dépôt n'a pas d'animations. Le format est déjà prêt pour le jour où il servira.

## Les types composites

La spécification définit aussi des types qui regroupent plusieurs valeurs dans un seul token. Chaque champ est une valeur du type indiqué ou une référence à un token de ce type.

| Type | Champs |
|---|---|
| `strokeStyle` | un mot (`solid`, `dashed`, `dotted`, `double`, `groove`, `ridge`, `outset`, `inset`), ou un objet avec `dashArray` (liste de dimensions) et `lineCap` (`round`, `butt` ou `square`) |
| `border` | `color`, `width` (dimension), `style` (style de trait) |
| `transition` | `duration`, `delay` (durées), `timingFunction` (courbe de Bézier) |
| `shadow` | `color`, `offsetX`, `offsetY`, `blur`, `spread` (dimensions) et, facultatif, `inset`. La valeur peut aussi être une liste d'ombres superposées. |
| `gradient` | une liste d'arrêts, chacun avec `color` et `position` (un nombre entre 0 et 1) |
| `typography` | `fontFamily`, `fontSize` (dimension), `fontWeight`, `letterSpacing` (dimension), `lineHeight` (nombre, multiplicateur de `fontSize`) |

*Tableau A.4 : les types composites et leurs champs.*

Un exemple d'ombre qui utilise des références :

```json
"shadow": {
  "card": {
    "$type": "shadow",
    "$value": {
      "color": "{color.neutral.900}",
      "offsetX": { "value": 0, "unit": "px" },
      "offsetY": "{space.xs}",
      "blur": "{space.sm}",
      "spread": { "value": 0, "unit": "px" }
    }
  }
}
```

Le dépôt n'utilise pas de types composites : nous gardons chaque propriété comme un token séparé. La raison est pratique : un token simple se réutilise à plusieurs endroits et se modifie à un seul. Un token composite ne se réutilise que dans son ensemble. Quand un groupe de valeurs doit toujours être utilisé ensemble, comme les niveaux d'un titre, un token `typography` devient pratique.

Quand vous écrivez un token composite, consultez la section de la spécification consacrée à ce type avant d'écrire les champs : les noms sont précis, et un champ erroné peut faire échouer la transformation sans message clair.

## Thèmes et modes : le module Resolver

Le chapitre 2 explique qu'on obtient un thème sombre en changeant la correspondance entre tokens sémantiques et tokens primitifs. La spécification 2025.10 a un module dédié pour décrire cette correspondance : le **Resolver**.

Un fichier resolver, avec l'extension `.resolver.json`, n'est pas un fichier de tokens. Il indique quels ensembles de tokens combiner et dans quel ordre, selon un ou plusieurs *modificateurs* (modifiers), comme un thème clair ou sombre, ou une densité normale ou compacte. Un outil lit le resolver, choisit les bons ensembles pour la combinaison demandée et produit les tokens complets pour ce contexte.

Nous ne l'utilisons pas dans le dépôt. Le chapitre 14 ajoute un thème sombre et une deuxième marque avec une convention plus simple, dans le même `tokens.json` : les groupes `themes` et `brands`. Quand les thèmes et les marques deviennent nombreux, le Resolver est le format à utiliser plutôt que d'en inventer un.

## Noms et types de fichiers

La spécification recommande l'extension `.tokens.json` (ou `.tokens`) et le type de média `application/design-tokens+json`. Les outils doivent aussi accepter le simple `application/json`. Le dépôt utilise `tokens.json`, qui fonctionne mais ne suit pas la convention : un nom comme `design.tokens.json` aiderait certains outils à reconnaître le fichier d'eux-mêmes.

## Comment le dépôt utilise le standard

À partir de la version `chapter-02/`, le fichier `tokens/tokens.json` suit ces règles :

- les couleurs primitives sont des objets avec `colorSpace`, `components` et `hex` ;
- les dimensions sont des objets avec `value` et `unit` : espacements et rayons en `px`, tokens de mise en page (à partir du chapitre 4) et tailles de police (à partir du chapitre 5) en `rem` ;
- les graisses de police sont des nombres ;
- les rôles sémantiques sont des références avec accolades, comme `"{color.neutral.500}"` ;
- chaque rôle a une `$description` qui dit où il est utilisé.

La version à utiliser pour un nouveau travail est celle indiquée dans `CLAUDE.md`.

Jusqu'au chapitre 5, le fichier `tokens.css` est une copie écrite à la main, à garder synchronisée : si vous ajoutez un token au JSON, vous l'ajoutez aussi au CSS. À partir du chapitre 6, il est généré à partir du JSON et ne se modifie plus à la main.

## Comment valider un fichier

Une vérification minimale, faite avec un script, cherche ces points :

1. Le fichier est un JSON valide.
2. Aucun nom ne commence par `$` (en dehors des propriétés de la spécification) ni ne contient `.`, `{` ou `}`.
3. Aucun objet n'a à la fois `$value` et des enfants.
4. Chaque token a un type : le sien, hérité du groupe ou pris du token vers lequel il pointe.
5. Chaque valeur a la forme de son type : une `color` a `colorSpace` et `components`, une `dimension` a `value` et une `unit` admise, et ainsi de suite.
6. Chaque référence `{...}` pointe vers un token qui existe, sans cycles.
7. Là où il y a un `hex`, il correspond aux `components`.

![Les sept vérifications sur un fichier de tokens, chacune avec une case à cocher : JSON valide, noms, structure en tokens et groupes, types, forme des valeurs, références et hex](images/a-04-seven-token-checks.svg)

*Figure A.4 : les sept vérifications minimales sur un fichier de tokens.*

Vous n'avez pas besoin d'un outil complexe : c'est un script court, `tokens/validate.mjs`, présenté au chapitre 6. Au point 2, le script est plus strict que la spécification : il n'accepte que les clés `$value`, `$type`, `$description`, `$extensions`, `$deprecated` et `$schema`. Une clé inventée, comme `$color`, est une "unknown property" (propriété inconnue) ; pour `$root`, `$extends` et `$ref`, le message dit que la clé "is defined by the standard, but is not supported by this repository" (elle est prévue par le standard, mais ce dépôt ne la prend pas en charge). Le script vérifie aussi les règles du dépôt que le standard n'a pas : les thèmes et les marques du chapitre 14, et `$deprecated` comme décrit dans "Les propriétés réservées".

## Erreurs courantes

**La valeur sous forme de chaîne.** `"$value": "#1f6f78"` au lieu de l'objet couleur, ou `"16px"` au lieu de l'objet dimension. Les transformations fonctionnent parfois quand même, mais le fichier ne respecte pas la spécification et une vérification le rejette.

**Le `$type` oublié.** Si la valeur n'est pas une référence et qu'aucun groupe ne déclare le type, le token n'est pas valide. Les outils ne doivent pas le deviner.

**Le point dans le nom.** Un token nommé `1.5` dans `space` semble inoffensif, mais le point coupe le chemin : `{space.1.5}` ne pointe pas vers ce token. Utilisez un trait d'union.

**La référence à un groupe.** `{color.brand}` n'est pas une référence valide, car `brand` est un groupe. Si le groupe a besoin d'une valeur propre, utilisez `$root`.

**La référence à un token renommé.** Si vous renommez `color.brand.600` sans mettre à jour les références, les tokens sémantiques ne pointent vers rien. Avant de renommer, cherchez où le token est utilisé, ou marquez l'ancien nom avec `$deprecated` jusqu'à la fin de la migration.

**Une clé `$` inventée.** `$color` ou `$note` ne sont pas des propriétés de la spécification. Pour une note, utilisez `$description` ; pour les données d'un outil, `$extensions`. Dans le dépôt, `validate.mjs` la rejette comme propriété inconnue.

**La référence dans une chaîne.** `"rgba({color.brand.600}, 0.5)"` n'est pas une référence : les accolades doivent occuper toute la valeur. Si vous avez besoin d'une couleur transparente, définissez un token séparé avec le champ `alpha`.

**`hex` et `components` qui diffèrent.** Si vous corrigez l'hexadécimal à la main et oubliez les `components`, des outils différents afficheront des couleurs différentes selon le champ qu'ils lisent. Recalculez toujours les `components` à partir de l'hexadécimal.

## Récapitulatif

- Un token est un objet avec `$value` et un type, déclaré, hérité ou pris de la référence. Un groupe est un objet sans `$value` ; s'il a besoin d'une valeur, il utilise `$root`.
- Les noms ne contiennent pas `.`, `{` ou `}` et ne commencent pas par `$`.
- Les références avec accolades pointent vers des tokens entiers et occupent toute la valeur ; pour des parties d'une valeur, il y a `$ref`.
- Chaque type a une forme précise : les couleurs et les dimensions sont des objets, pas des chaînes CSS.
- Les thèmes et les modes ont un module dédié, le Resolver.
- Le format est conçu pour être lu par des outils différents : c'est la spécification, et non les habitudes d'un projet, qui décide de la forme des données.
