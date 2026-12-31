<!--
Niveau : débutant
Dépendances : chapitre 1
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 2 : tokens de design

**Niveau : débutant.** À la fin de ce chapitre, vous saurez définir des tokens au format DTCG, distinguer les tokens primitifs des tokens sémantiques, leur donner un nom et vérifier le contraste des paires de couleurs.

Le chapitre 1 a dit que les couleurs, les espacements et les polices doivent être des données, et non des valeurs dispersées dans le code. Ce chapitre les définit : comment on les écrit, comment on les nomme et comment on les organise, pour qu'un changement de marque se fasse à un seul endroit.

## Qu'est-ce qu'un token

Un token est une valeur de design qui porte un nom. Le nom est ce que lisent les personnes, les composants et l'IA ; la valeur est ce qui change quand la marque change.

Dans le fichier `design-system/chapter-02/tokens/tokens.json`, chaque token a une valeur et un type, écrits selon un standard : le format du Design Tokens Community Group, décrit dans la section suivante. Voici une couleur :

```json
"brand": {
  "600": {
    "$value": {
      "colorSpace": "srgb",
      "components": [0.121569, 0.435294, 0.470588],
      "hex": "#1f6f78"
    },
    "$type": "color"
  }
}
```

En CSS, le même token est une variable :

```css
--color-brand-600: #1f6f78;
```

## Le standard : le format DTCG

### Ce que c'est

Le Design Tokens Community Group (DTCG) est un groupe de travail ouvert, hébergé par le W3C, qui réunit des personnes issues des principaux outils de design et de développement. Sa mission est de définir un format commun pour écrire les tokens dans un fichier JSON. La première version stable de la spécification est la 2025.10, et c'est celle qu'utilise le livre.

Une précision : un Community Group du W3C ne produit pas de standards officiels du W3C, comme le sont HTML et CSS. La spécification DTCG est un accord entre celles et ceux qui construisent les outils. C'est pourtant le seul format commun pour les tokens, et c'est celui vers lequel les outils convergent.

### Ce qu'il définit

La spécification fixe peu de règles, toutes visibles dans le `tokens.json` du dépôt :

- **Tokens et groupes.** Un token est un objet avec `$value`. Un objet sans `$value` est un groupe, qui sert à organiser les noms : `color` → `brand` → `600`.
- **Le symbole `$`.** Les propriétés de la spécification commencent par `$` (`$value`, `$type`, `$description`), pour ne pas être confondues avec les noms des tokens.
- **Types explicites.** `$type` dit ce qu'est la valeur : `color`, `dimension`, `fontFamily`, `fontWeight`, `number`, et d'autres encore, comme `duration` ou `shadow`.
- **Valeurs structurées.** Une couleur est un objet avec l'espace colorimétrique (`colorSpace`), les composantes numériques et, de façon facultative, le `hex`. Une dimension a un nombre et une unité : `{ "value": 16, "unit": "px" }`. Une famille de polices est une liste de noms ; une graisse est un nombre, comme `500`.
- **Références.** Un token peut pointer vers un autre avec son chemin entre accolades : `"{color.brand.600}"`. C'est ainsi qu'on écrit les tokens sémantiques.
- **Descriptions.** `$description` explique à quoi sert un token. Pour l'IA, comme le montre la suite du chapitre, c'est la partie la plus utile.

Le standard a de nombreux types et règles que ce chapitre n'utilise qu'en partie. Pour chacun d'eux, avec des exemples et les erreurs les plus courantes, voir l'[annexe A : le standard DTCG](appendix-a-dtcg.md).

### Pourquoi l'utiliser

On pourrait inventer son propre format, plus court. Il y a quatre bonnes raisons de ne pas le faire.

1. **Vous n'avez à expliquer le format à personne.** Un outil ou un collègue qui connaît la spécification lit le fichier sans instructions. C'est vrai aussi pour l'IA : la spécification est publique et documentée, le modèle en connaît donc la structure et la respecte quand il ajoute un token.
2. **Les types permettent des vérifications.** Si un token indique `"$type": "color"`, un script peut vérifier que la valeur est vraiment une couleur, et que chaque référence pointe vers un token existant. Avec un format libre, chaque vérification doit être écrite de zéro. Le chapitre 6 utilise justement ces types.
3. **Un fichier, plusieurs cibles.** Des outils de transformation comme Style Dictionary ou Terrazzo lisent le format DTCG et génèrent du CSS, du code pour les applications iOS et Android, ou des variables pour les outils de design. Le fichier des tokens reste la source de vérité, et les copies sont générées au lieu d'être écrites à la main.
4. **Le format ne se périme pas.** Quand vous changez d'outil, les tokens restent valides. Un format inventé pour un projet doit être migré à chaque fois.

### Ce qu'il coûte

Le standard a aussi un prix, et il est juste de le regarder.

- **Il est long.** Une couleur occupe une dizaine de lignes au lieu d'une. D'un coup d'œil, le fichier est moins confortable à lire qu'une liste de variables CSS.
- **On ne l'écrit pas de mémoire.** Les `components` d'une couleur sont les valeurs de rouge, de vert et de bleu divisées par 255. Personne ne les calcule de tête : plus loin dans cette section, vous trouverez comment les obtenir.
- **Le `hex` est une seconde copie.** Il reste parce qu'il est lisible et que presque tous les outils le comprennent, mais il doit correspondre aux `components`. La vérification du chapitre 6 contrôlera aussi ce point.
- **La prise en charge est encore en cours.** Les outils adoptent les nouveautés de la version 2025.10, comme les couleurs sous forme d'objet, une version à la fois. Avant de choisir un outil de transformation, vérifiez quelle version de la spécification il lit.

Pourquoi l'accepter, alors, dans un livre qui demandait des fichiers simples au chapitre 1 ? Parce que "simple" ne veut pas dire "court". Un format connu, avec des types explicites et des descriptions, est plus facile à comprendre pour une personne qui arrive et pour l'IA qu'un format court que vous seul connaissez. La longueur est un coût d'écriture ; un format inventé est un coût de compréhension, payé chaque fois que quelqu'un lit le fichier.

### Comment écrire une couleur

Pour ajouter une couleur, le mieux est de partir du hex et d'en déduire les `components`. Ouvrez la console du navigateur (F12, onglet Console) et collez cette ligne, avec votre couleur à la place de `16a34a` :

```js
"16a34a".match(/../g).map(c => +(parseInt(c, 16) / 255).toFixed(6))
```

Le résultat, `[0.086275, 0.639216, 0.290196]`, va dans le champ `components`, et le hex dans le champ `hex`. Si vous travaillez avec un assistant IA, vous pouvez aussi lui demander d'ajouter le token : il connaît la spécification et fait le calcul. Vérifiez cependant que le hex est bien celui que vous avez demandé.

## Deux niveaux de tokens : primitifs et sémantiques

Pour les couleurs, le système a deux niveaux de tokens.

| Niveau | Exemple | Question à laquelle il répond | Qui l'utilise |
|---|---|---|---|
| **Primitif** | `color.brand.600` = `#1f6f78` | Quelle couleur est-ce ? | Seulement les tokens sémantiques |
| **Sémantique** | `semantic.color.action.primary` → `color.brand.600` | À quoi sert-elle ? | Composants et pages |

*Tableau 2.1 : les deux niveaux des tokens de couleur.*

Le token sémantique pointe vers un token primitif. Le composant `button` ne sait pas que `action.primary` est bleu canard : il sait seulement que c'est la couleur de l'action principale.

Cela sépare deux choses qui changent pour des raisons différentes :

- Si la marque change de couleur, vous modifiez le token primitif. Tous les rôles qui pointent vers cette valeur changent ensemble, et on ne touche pas aux composants.
- Si le rôle d'une couleur change (par exemple, l'action principale passe de la couleur de la marque à une couleur plus foncée), vous modifiez le token sémantique. Le token primitif reste tel quel.

Le même mécanisme rend possible un thème sombre : les questions fréquentes en parlent.

### Et les espacements, les rayons et les polices ?

Les espacements, les rayons et la typographie n'ont qu'un seul niveau : le composant utilise directement `--space-md`, `--radius-md` ou `--font-size-md`. C'est un choix délibéré. Pour une couleur, la question "à quoi sert-elle ?" a des réponses très différentes (action, texte, bordure, erreur), et la valeur change souvent avec la marque. Un espacement `md`, en revanche, veut déjà dire "l'espace moyen", et un changement de marque y touche rarement.

Un niveau sémantique pour les espacements aussi (par exemple `space.inset.button`) devient utile quand le système grandit et que plusieurs composants doivent changer ensemble. Pour l'instant, il ajouterait des noms sans ajouter de sens. La règle du système est donc : **pour les couleurs, les composants n'utilisent que les tokens sémantiques ; pour tout le reste, ils utilisent les tokens d'échelle.**

Dans le dépôt, `tokens.json` a deux parties : les tokens primitifs, dans `color`, `space`, `radius` et `typography`, et les tokens sémantiques de couleur, dans `semantic.color`. Les tokens sémantiques sont tous des références, par exemple `"{color.brand.600}"`, et chacun a une `$description` qui dit où il est utilisé.

![Trois blocs reliés par des flèches : tokens primitifs, tokens sémantiques et composants. Les primitifs disent quelle couleur c'est, les sémantiques à quoi elle sert, et les composants utilisent les sémantiques pour les couleurs](images/02-01-two-token-levels.svg)

*Figure 2.1 : les deux niveaux de tokens et qui les utilise. Les flèches suivent le chemin de la valeur : du token primitif au token sémantique, du token sémantique au composant.*

### Du fichier au bouton : le chemin d'une couleur

Une couleur traverse quatre étapes avant d'apparaître sur une page. Suivez-la pour l'action principale du bouton.

1. **`tokens.json`** : `color.brand.600` contient la couleur `#1f6f78`, écrite sous forme d'objet selon la spécification. `semantic.color.action.primary` contient la référence `{color.brand.600}`.
2. **`tokens.css`** : `--color-brand-600: #1f6f78;` et `--color-action-primary: var(--color-brand-600);`.
3. **`button.css`** : `.button--primary { background-color: var(--color-action-primary); }`.
4. **Le navigateur** applique la couleur à l'élément `<button class="button button--primary">`.

Si la marque change un jour, le chemin reste le même. Vous changez l'étape 1, la valeur change au bout de la chaîne, et on ne touche pas au bouton.

Le nom change légèrement en passant du JSON au CSS. Ce tableau montre les correspondances du système :

| Dans le JSON | Dans le CSS |
|---|---|
| `color.brand.600` | `--color-brand-600` |
| `semantic.color.action.primary` | `--color-action-primary` |
| `semantic.color.action.primaryHover` | `--color-action-primary-hover` |
| `space.md` | `--space-md` |
| `radius.md` | `--radius-md` |
| `typography.fontSize.md` | `--font-size-md` |
| `typography.fontWeight.medium` | `--font-weight-medium` |
| `typography.lineHeight.body` | `--line-height-body` |

*Tableau 2.2 : comment les noms des tokens passent du JSON au CSS.*

Il y a trois règles : les groupes `semantic` et `typography` disparaissent, les points deviennent des tirets, et les noms en *camel case* (`primaryHover`, `fontSize`) deviennent du *kebab case* (`primary-hover`, `font-size`). Dans cette version, la correspondance est appliquée à la main : à partir du chapitre 6, c'est un script qui l'appliquera.

## Comment nommer un token

Le nom est la partie la plus importante, et la plus sous-estimée. Quatre règles :

1. **Nommez par rôle ou par échelle, jamais par apparence.** `action.primary` (rôle) et `brand.600` (échelle) conviennent. `dark-blue` ne convient pas : le bleu peut devenir vert, et le nom resterait faux.
2. **Utilisez une structure régulière :** catégorie, rôle et, s'il y en a un, état. Par exemple, la catégorie `color`, le rôle `action.primary` et l'état *hover* donnent `semantic.color.action.primaryHover`. L'état (*hover*, *focus*, *désactivé*) n'est pas une variante : la variante est une version du composant, comme `primary` ou `danger`.
3. **Utilisez une numérotation régulière.** Les nombres 50, 100, 300, 500, 700, 900 indiquent la luminosité : plus le nombre est élevé, plus la couleur est foncée. Tous les échelons n'ont pas besoin d'exister : la numérotation laisse de la place pour ajouter un échelon intermédiaire, quand il le faut, sans renommer les autres.
4. **Gardez peu de tokens.** Si deux tokens ont le même rôle et la même valeur, gardez-en un. Des centaines de tokens que personne n'utilise valent moins que vingt tokens utilisés par tous.

| À éviter | Mieux | Pourquoi |
|---|---|---|
| `dark-blue` | `action.primaryHover` | Le nom dit à quoi il sert, pas à quoi il ressemble |
| `gray2` | `text.muted` | Le nom dit quand l'utiliser |
| `color1` | `brand.600` | Une échelle a un sens dans son ordre |
| `button-bg` | `action.primary` | Dans un petit système, un rôle partagé vaut pour tous les composants et pas seulement pour le bouton. Quand un troisième niveau devient nécessaire, celui des tokens de composant, le chapitre 14 le traite |

*Tableau 2.3 : noms de tokens à éviter et meilleures alternatives.*

## Les échelles du système

Chaque famille de tokens a une échelle petite et claire.

- **Couleurs neutres** : 50, 100, 300, 500, 700, 900. Elles servent pour le texte, les bordures et les surfaces. Les échelons 200, 400, 600 et 800 manquent parce qu'aucun rôle ne les utilise pour l'instant : on ajoute un échelon quand il est nécessaire, pas pour compléter la série.
- **Couleurs de marque** : 600 et 700. L'échelon 600 est la couleur de base. L'échelon 700, plus foncé, sert à l'état *hover* et au contour du focus.
- **Couleurs d'état** : `danger` avec 600 et 700, pour les actions destructrices. Une échelle similaire sera ajoutée pour les messages de succès ou d'avertissement : c'est l'exercice de ce chapitre.
- **Espacements** : xs 4px, sm 8px, md 16px, lg 24px, xl 32px. Le pas de base est de 4 px : toutes les valeurs en sont des multiples, et elles sont faciles à retenir.
- **Rayons** : sm 4px et md 8px. Deux valeurs suffisent pour un système cohérent.
- **Typographie** : police système, quatre tailles (de 14 à 24 px), trois graisses et une hauteur de ligne de 1,5. La police système évite les téléchargements et les dépendances externes.

Le nombre de valeurs est volontairement faible. Chaque valeur en plus est un choix de plus que l'IA peut faire au hasard.

## Le token qui manque

Il arrive qu'un écran ait besoin d'une couleur que le système n'a pas. La tentation est de l'écrire directement dans le composant. La bonne procédure est différente :

1. Demandez-vous s'il existe déjà un rôle adapté. C'est presque toujours le cas. Si le cas ne concerne qu'un seul écran, demandez-vous aussi si cet écran doit vraiment être différent des autres.
2. Si vous avez vraiment besoin d'un nouveau rôle, ajoutez d'abord le token primitif, si une nouvelle valeur est nécessaire.
3. Ajoutez ensuite le token sémantique qui l'utilise, avec sa `$description`, et recopiez les deux dans `tokens.css`.
4. Seulement ensuite, utilisez-le dans le composant.

Ainsi, la nouvelle couleur reste dans le système, et l'écran suivant la trouve.

Si vous travaillez avec un assistant IA, la procédure change sur un point : l'assistant n'ajoute pas de tokens de lui-même. `CLAUDE.md` lui demande de signaler le cas et de proposer l'ajout, et c'est vous qui décidez. C'est ainsi que vous évitez que chaque demande laisse un nouveau token dans le système.

## Le contraste est une propriété des tokens

Une couleur ne s'évalue pas seule : elle s'évalue à côté de la couleur sur laquelle elle se trouve. Le critère le plus utilisé est le niveau AA des WCAG, les lignes directrices internationales pour l'accessibilité des contenus web. Il exige au moins :

- **4,5:1** pour le texte normal ;
- **3:1** pour le grand texte (à partir de 24 px, ou de 18,7 px en gras) ;
- **3:1** pour les éléments non textuels nécessaires à la compréhension de l'interface, comme le contour du focus ou la bordure d'un champ.

Pour les couleurs du système :

| Paire | Rapport | Seuil | Résultat |
|---|---|---|---|
| Texte blanc sur `action.primary` | 5,83:1 | 4,5:1 | Réussi |
| Texte blanc sur `action.danger` | 4,83:1 | 4,5:1 | Réussi |
| Texte `text.secondary` sur blanc | 10,35:1 | 4,5:1 | Réussi |
| Texte `text.muted` sur blanc | 4,76:1 | 4,5:1 | Réussi |
| Texte `text.muted` sur `surface.subtle` | 4,34:1 | 4,5:1 | Échec |
| Contour `focus` sur blanc | 7,84:1 | 3:1 | Réussi |
| Bordure `border.default` sur blanc | 1,48:1 | 3:1 | Selon l'usage |

*Tableau 2.4 : rapports de contraste des paires de couleurs du système.*

La cinquième paire est un cas instructif. La couleur `text.muted` sur `surface.subtle` n'est utilisée dans le composant que pour l'état désactivé, que les WCAG exemptent de l'exigence. Mais si la même combinaison apparaissait dans un texte normal, la page ne serait pas accessible. C'est pourquoi la `$description` de `text.muted` le dit explicitement.

La dernière paire montre une autre nuance. La bordure du bouton secondaire n'atteint pas 3:1, mais ce n'est pas elle qui rend le bouton reconnaissable : le texte s'en charge déjà, et son contraste est élevé. L'exigence vaut pour les éléments *nécessaires* à la compréhension de l'interface. Si la même bordure était le seul signe d'un champ de texte, elle ne suffirait pas.

La leçon : choisissez les rôles en pensant à l'endroit où ils seront utilisés ensemble, et écrivez dans la description les combinaisons à éviter. Le chapitre 17 montre comment vérifier ces rapports automatiquement. La vérification part d'une liste de paires : qui ajoute un rôle ajoute aussi les paires dans lesquelles il apparaît, parce qu'un rôle sans paires n'est pas vérifié.

## Le dépôt après ce chapitre

Ce chapitre a sa propre version du design system, dans `design-system/chapter-02/`. C'est une copie complète de la version du chapitre 1, avec quelques modifications. Le dossier `chapter-01/` reste tel qu'il était, ce qui vous permet de comparer les deux versions.

Voici les modifications :

- `tokens/tokens.json` : les tokens primitifs sont ceux du chapitre 1, déjà écrits selon la spécification DTCG (couleurs sous forme d'objets `colorSpace`/`components`, dimensions sous forme `value`/`unit`). La nouveauté est la section `semantic`, avec une `$description` pour chaque rôle. La couleur du focus, qui était une valeur à part au chapitre 1, est maintenant le token sémantique `focus` et pointe vers `brand.700`.
- `tokens/tokens.css` : il contient les mêmes variables, avec les tokens sémantiques définis comme des références aux tokens primitifs.
- `components/button/button.css` : pour les couleurs, il n'utilise plus que des tokens sémantiques, par exemple `var(--color-action-primary)`.
- `docs/usage-rules.md` : le tableau des cas à éviter a une ligne qui interdit les tokens primitifs de couleur dans les composants.
- `CLAUDE.md`, à la racine de la base de code : il indique maintenant `chapter-02/` comme version active, et explique à l'assistant la différence entre tokens primitifs et sémantiques.

Le composant `button` n'a pas changé d'apparence. Seule change la façon dont il demande les couleurs : avant, il disait "utilise brand 600" ; maintenant, il dit "utilise la couleur de l'action principale".

Cela explique aussi l'essai du chapitre 1. Une couleur de marque est faite de plusieurs tokens primitifs : `brand.600` pour la couleur de base et `brand.700` pour l'état *hover* et le focus. Pour vraiment changer la marque, vous devez changer les deux tokens primitifs, ensemble. On ne touche pas aux tokens sémantiques.

Le fichier `tokens.css` est encore une copie de `tokens.json`, mise à jour à la main. À partir du chapitre 6, il sera généré automatiquement, et les deux versions ne pourront plus diverger.

## Essayez : ajoutez une couleur de succès

Ajoutez maintenant un rôle que le système n'a pas encore : le succès, par exemple la confirmation d'une commande. Ne modifiez pas `chapter-02/` : copiez-le dans un dossier à vous (par exemple `exercise-02/`, à côté dans `design-system/`) et travaillez là, pour que la version du chapitre reste intacte.

1. Dans `tokens.json`, dans la section `color`, ajoutez une échelle `green` avec la valeur 600 `#16a34a`. Déduisez les `components` avec la ligne de console montrée dans la section "Comment écrire une couleur".
2. Dans la section `semantic.color`, ajoutez `feedback.success` avec la référence `{color.green.600}` et une `$description`.
3. Recopiez les deux variables dans `tokens.css` : `--color-green-600: #16a34a;` parmi les tokens primitifs et `--color-feedback-success: var(--color-green-600);` parmi les tokens sémantiques.
4. Créez une classe `.button--success` dans `button.css` qui utilise `var(--color-feedback-success)` comme fond et `var(--color-text-on-action)` comme couleur du texte.
5. Vérifiez le contraste du texte blanc sur cette couleur avec un calculateur en ligne. Le rapport doit être d'au moins 4,5:1.

Si vous avez fait l'étape 5, vous avez trouvé 3,3:1 : le vert choisi échoue. C'est voulu. Un vert aussi vif semble le choix évident, et il semble parfait jusqu'à ce que vous le mesuriez. Corrigez-le là où il faut le corriger, c'est-à-dire dans le token primitif : ajoutez à l'échelle un `green.700` plus foncé, `#15803d` (5,02:1), et faites pointer `feedback.success` vers `{color.green.700}`. Le composant ne change pas.

À la fin, vérifiez que tout est cohérent : la valeur dans le JSON et dans le CSS doit être la même, et aucun composant ne doit contenir de hex.

## Questions fréquentes

**Puis-je utiliser un token primitif de couleur directement dans une page ?**
Techniquement oui, mais ce n'est pas recommandé. Une page qui utilise `--color-brand-600` dit "ceci est la marque", et non "ceci est l'action principale". Quand le rôle change, il faut retrouver la page et la corriger. Avec le token sémantique, il suffit de changer la correspondance.

**De combien de tokens ai-je besoin ?**
D'autant que vous en utilisez vraiment. Le système du livre a quelques dizaines de valeurs, et chacune a un rôle. Un design system avec des centaines de tokens est presque toujours un système dans lequel plus personne ne sait lequel choisir. Ajoutez un token quand un nouveau rôle apparaît, pas pour l'exception d'un seul écran.

**Et le thème sombre ?**
Avec les tokens sémantiques, c'est une question de correspondance, mais toute la correspondance doit changer ensemble. Dans un thème sombre, `surface.default` pointerait vers `neutral.900` et `text.default` vers `neutral.50` : ne changer que le texte donnerait un texte clair sur fond blanc. Il faudrait aussi de nouveaux échelons dans l'échelle des neutres, et une nouvelle vérification du contraste. Les composants, en revanche, ne changent pas. Le chapitre 14 le met en œuvre : la structure le rend possible sans réécrire un seul composant.

**Dois-je renommer les tokens existants quand je change d'avis ?**
Avec prudence. Renommer un token est un changement qui casse tous les écrans qui l'utilisent. Si le nom ne convient plus, ajoutez le nouveau nom, migrez les écrans, et ne supprimez l'ancien qu'à la fin. Le chapitre 18 expliquera comment gérer ces étapes.

**Suis-je obligé d'utiliser le format DTCG ?**
Non. Le reste du chapitre fonctionne aussi avec un JSON plus simple, ou avec les seules variables CSS. Le format standard est rentable quand vous voulez des vérifications automatiques, plusieurs cibles (web, applications, outils de design) ou un fichier que les outils et l'IA comprennent sans explications. Dans ce livre, nous avons besoin des trois.

## Récapitulatif

- Un token est une valeur de design qui porte un nom. Le nom décrit le rôle ou l'échelon d'une échelle, jamais l'apparence.
- Les tokens suivent le format DTCG : types explicites, références et descriptions, dans un fichier que les outils et l'IA savent lire. Il coûte des lignes en plus, et il les vaut.
- Pour les couleurs, il y a deux niveaux : les tokens primitifs disent quelle couleur c'est, les tokens sémantiques à quoi elle sert. Les espacements, les rayons et les polices n'ont qu'un seul niveau.
- Les composants n'utilisent que les tokens sémantiques de couleur : ainsi, un changement de marque ne touche pas les composants.
- Le contraste est une propriété de la paire de couleurs, pas de la couleur seule.

Le chapitre suivant construit les composants de base : boutons, champs et cartes, avec leurs variantes et leurs états.

## Erreurs courantes

- **Un token pour chaque exception.** Si chaque écran a sa propre couleur, le système n'existe plus. Cherchez d'abord un rôle existant.
- **Des noms liés à l'apparence.** `dark-blue` devient faux au premier changement de marque.
- **Le composant qui utilise le token primitif de couleur.** `var(--color-brand-600)` dans un bouton lie le bouton à la marque : si le rôle change, il faut retrouver chaque endroit.
- **Une copie désynchronisée.** Si `tokens.css` et `tokens.json` divergent, l'assistant suit le mauvais fichier. C'est vrai aussi pour `hex` et `components` dans le JSON. Vérifiez toujours les deux.
- **La couleur comme seul signal.** Utiliser seulement le rouge pour signaler une erreur ne suffit pas : les personnes qui ne distinguent pas les couleurs ne le voient pas. Le rôle `action.danger` doit s'accompagner d'un texte ou d'une icône. Le token dit *quelle* couleur, pas *comment* faire passer le message.
- **Des tokens sans description.** Un token que personne ne sait utiliser est un token inutile. Chaque token sémantique a une `$description` qui dit où il est utilisé et où il ne l'est pas. Par exemple, `action.primary` sert pour un seul bouton par écran, pas pour les liens. C'est aussi l'information que l'IA lit pour choisir le bon token.
- **Des tokens sémantiques qui pointent vers des tokens sémantiques.** Un rôle qui pointe vers un autre rôle, qui pointe lui-même vers un token primitif, est difficile à suivre. Un token sémantique pointe vers un token primitif, directement.

## Questions de révision

- Qu'est-ce que le DTCG, et pourquoi vaut-il mieux utiliser son format plutôt qu'un format inventé ?
- Quelle est la différence entre un token primitif et un token sémantique ?
- Pourquoi le composant `button` utilise-t-il `action.primary` pour la couleur, mais directement `space.md` pour l'espacement ?
- Pourquoi `dark-blue` est-il un mauvais nom de token ?
- Quel est le rapport de contraste minimal pour le texte normal, et pour le contour du focus, selon le niveau AA des WCAG ?

## Exercice

Choisissez un écran que vous avez déjà généré et listez chaque couleur qu'il utilise. Pour chacune, indiquez le rôle : action, texte, surface, bordure ou état. Si vous n'arrivez pas à donner un rôle à une couleur, c'est probablement une couleur qui manque au système ou dont il n'a pas besoin.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve dans l'annexe D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
