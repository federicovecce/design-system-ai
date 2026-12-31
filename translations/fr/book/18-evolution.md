<!--
Niveau : avancé
Dépendances : chapitres 2, 16 et 17, annexes A et B
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 18 : évolution

**Niveau : avancé.** À la fin de ce chapitre, vous saurez faire évoluer le design system sans casser les applications : ajouter, renommer, retirer, prévenir et décider qui approuve.

Un design system n'est jamais terminé. Une couleur de la marque change, un composant que personne n'avait prévu apparaît, un nom choisi au départ ne convient plus, une nouvelle version d'un outil dont le système dépend sort. Chaque modification touche des applications que l'on ne voit pas depuis le dépôt du système, et certaines de ces applications, personne ne les met à jour pendant des mois.

C'est surtout un chapitre de méthode. Il n'ajoute ni composants ni tokens, et il ne change pas la version active du design system, qui reste `design-system/chapter-15/`. Ce qu'il explique, c'est comment changer sans casser : comment ajouter, comment renommer, comment retirer, comment prévenir ceux qui utilisent le système, et qui décide de ce qui entre.

Le chapitre n'a pas de nouveaux composants, donc il ne crée pas de dossier chapter-18 dans `design-system/` : `design-system/README.md` le dit aussi, tout comme le texte qui suit. Il ajoute en revanche trois vérifications à la version active, pour que les règles de modification qui peuvent être vérifiées ne restent pas sur le papier : la lecture de `$deprecated` dans `tokens/validate.mjs` et dans `tokens/usage.mjs`, et le fichier des dettes déclarées, `docs/debts.md`, avec sa vérification. Les règles concrètes de modification sont déjà écrites ailleurs, dans le dépôt et dans l'annexe B. Ici, elles sont citées par leur nom, avec leur raison, sans les recopier.

## Promesses à tenir

D'autres chapitres ont renvoyé à celui-ci :

- Chapitre 2 : comment renommer un token sans casser les écrans qui l'utilisent. Le chapitre 2 dit que le renommage est le changement qui casse le plus d'écrans, et qu'il doit se faire en trois étapes. La section "Trois étapes", plus loin dans ce chapitre, en est la suite.
- Annexe A : l'usage de `$deprecated`, le champ du standard qui marque un token à ne plus utiliser.
- Annexe B : versions, journal des modifications (changelog) et maintenance. L'annexe donne les étapes ; ce chapitre dit pourquoi ce sont celles-là.

## Ce que casser veut dire

Un design system a un contrat : l'ensemble des noms et des comportements sur lesquels les applications comptent. Dans le dépôt du livre, le contrat est fait de ces éléments :

- les noms des tokens, qui deviennent des variables CSS : `semantic.color.action.primary` est `--color-action-primary`, et elle est utilisée dans chaque composant et chaque page ;
- les noms des classes des composants et de leurs variantes, comme `button--danger` ;
- les propriétés et les variantes des composants React : le type de `Button` est un contrat, comme le dit la règle 10 de `CLAUDE.md` ;
- les clés de texte, comme `action.save`, que les langues partagent ;
- les classes utilitaires Tailwind que le thème expose, comme `bg-action-primary`.

Une modification entre dans l'une de trois familles. L'annexe B les liste avec un exemple de la façon dont le numéro de version change ; ici, ce qui compte, c'est la distinction :

- **ajoute** : un nouveau token, une nouvelle variante ou un nouveau composant. Ceux qui utilisent le système n'ont rien à changer ;
- **corrige** : une erreur qui ne touche pas le contrat, comme une faute de frappe ou un focus qui ne se voyait pas ;
- **casse** : un nom supprimé ou renommé, une propriété qui n'existe plus, une valeur par défaut modifiée.

La troisième famille est celle à traiter avec soin, mais la frontière n'est pas toujours nette. Une couleur qui change de valeur ne touche le code de personne : c'est un changement visible, mais il ne touche pas le contrat. Ceux qui ont des tests visuels, pourtant, voient la différence sur chaque écran. Il n'y a qu'un cas où un changement de couleur casse sans discussion : quand il fait descendre une paire sous le contraste minimal, parce qu'il rend un texte ou une bordure illisible. Ce cas n'atteint pas les applications, parce que `tokens/contrast.mjs` l'arrête avant le build. Pour tous les autres changements de couleur, le livre choisit de les écrire dans le journal des modifications comme des ajouts, comme le fait l'annexe B, et de les signaler bien en évidence ; une autre organisation peut décider autrement. Ce n'est pas une règle technique : c'est un choix à écrire une fois, dans un document qui ne change pas à chaque version, et à appliquer à chaque fois (voir "Versions et journal des modifications").

### Qui remarque la casse

Une casse se découvre à différents endroits, et plus l'endroit est loin, plus elle coûte.

Dans le dépôt de référence, les vérifications de `npm run check` attrapent beaucoup de casses avant le commit. La première à s'arrêter, quand un rôle est supprimé, est `tokens/validate.mjs` : si un thème ou une marque remplace encore ce rôle, la validation s'arrête avant le build. Dans `check:tokens`, il y a aussi `tokens/fixed-colors.mjs`, qui trouve les couleurs écrites à la main, et `tokens/contrast.mjs`, qui recalcule le contraste quand un rôle change de valeur. Le compilateur TypeScript (`npm run typecheck`) signale une propriété supprimée d'un composant. `tokens/usage.mjs` signale une variable CSS qui n'existe plus dans les composants : le navigateur, seul, ignorerait la règle sans rien dire, comme l'explique le commentaire du script. `styles/lint.mjs` (`npm run lint:css`) signale une classe Tailwind que le thème n'a pas. `src/i18n/check.mjs` (`npm run check:i18n`) signale une clé de texte manquante dans une langue. Ces vérifications ne s'exécutent que dans le dépôt du système.

Dans les applications, la casse arrive plus tard : à un build, à un test visuel s'il y en a un, ou par un utilisateur. C'est pourquoi le premier point de la procédure n'est pas technique : c'est un avertissement, et la section sur les changements qui cassent en traite. Le chapitre 17 liste ce que le système ne vérifie pas encore.

Dans le livre, les versions sont des dossiers `chapter-NN`. Dans un vrai projet, ce sont des numéros de version, et le numéro dit à ceux qui utilisent le paquet à quoi s'attendre, comme l'explique l'annexe B.

## Ajouter

Ajouter est la modification la plus fréquente et la moins dangereuse, à condition de le faire au bon endroit.

- **Un nouveau token.** Vous suivez la procédure "Le token qui manque" du chapitre 2 : d'abord le primitif, puis le rôle sémantique qui l'utilise, puis la documentation. Dans le dépôt, il s'ajoute seulement à `tokens/tokens.json`, avec la `$description`, et se régénère avec `npm run build:tokens`. Les fichiers générés ne se modifient pas à la main, comme le dit la section "Sources of truth" de `CLAUDE.md`.
- **Une nouvelle variante ou propriété.** Elle devient un type : une chaîne que le type n'autorise pas ne compile pas. Il faut aussi ajouter la story, parce qu'une variante sans story n'est pas terminée (règle 11).
- **Un nouveau composant.** La règle pour entrer dans le système est dans "What goes into the design system" de `CLAUDE.md` : une structure devient un composant quand elle apparaît dans trois écrans avec le même comportement. Jusque-là, elle reste dans la page qui l'utilise, construite avec les composants existants. Le cas de référence est la case à cocher du chapitre 15 : la page de liste en avait besoin, le composant manquait, et nous l'avons ajouté après confirmation, comme l'exige la règle 10. C'est une exception déclarée à la règle des trois écrans : un élément de base comme la case à cocher ne peut pas être construit dans la page avec les composants existants, et le refaire sur chaque écran serait pire que de l'ajouter.
- **Dire non.** Une demande peut être une exception, pas un nouveau rôle. Une exception née d'un seul écran, avec un besoin qui ne se répète pas, ne mérite pas de token. Elle se résout dans la page, avec un commentaire qui dit pourquoi et jusqu'à quand (voir "Les exceptions", plus loin dans ce chapitre).

## Renommer et retirer

Renommer et retirer sont les changements qui cassent. Ils ont une seule procédure, et la raison est qu'un nom utilisé ne peut pas être changé en une seule passe sans que quelqu'un, quelque part, s'en aperçoive trop tard.

### Trois étapes

La procédure a trois étapes, comme l'explique le chapitre 2 et comme le reprend l'annexe B :

![Trois cadres en ligne : ajouter le nouveau nom à côté de l'ancien, migrer les écrans, supprimer l'ancien seulement quand plus personne ne l'utilise](images/18-01-three-step-rename.svg)

*Figure 18.1 : le renommage en trois étapes. L'ancien nom n'est supprimé que lorsque la recherche ne trouve plus d'usages.*

1. **Ajouter le nouveau.** Le nouveau token ou la nouvelle propriété arrive à côté de l'ancien, avec la même valeur dans chaque thème et avec chaque marque. Rien ne casse : les écrans continuent d'utiliser l'ancien nom. Pour un token, "la même valeur" cache un piège, expliqué dans la section "L'ancien nom dans les thèmes et les marques".
2. **Migrer.** Les écrans passent au nouveau nom, un par un ou avec une modification répétitive, comme décrit plus loin dans ce chapitre. Pendant cette étape, l'ancien et le nouveau coexistent.
3. **Supprimer l'ancien.** C'est seulement quand la recherche ne trouve plus d'usages et que les applications sont passées au nouveau nom que l'ancien est supprimé, et la version qui le supprime est une version qui casse.

La troisième étape ne se fait pas dans le même commit que la première. Réunir les trois étapes est l'erreur la plus courante de cette procédure, parce que cela efface toute chance de remarquer un usage oublié.

### L'ancien nom dans les thèmes et les marques

La première étape semble la plus simple : vous copiez le token avec le nouveau nom. Dans ce système, cela ne suffit pas, parce qu'un rôle a une valeur pour chaque thème et chaque marque.

Prenez un rôle appelé `action.main` que vous voulez renommer en `action.primary`. La marque 2 remplace le rôle : après le renommage, l'entrée dans `brands` remplace `action.primary`, et le build n'écrit la couleur violette que pour `--color-action-primary`. L'ancien nom reste au vert de base. Chaque écran pas encore migré perd la couleur de la marque, précisément pendant l'étape où "rien ne casse".

Faire pointer l'ancien nom vers le nouveau, avec `"$value": "{semantic.color.action.primary}"`, n'aide qu'en partie. La validation l'accepte, et le build écrit `--color-action-main: var(--color-action-primary)`. Mais le navigateur ne résout une variable qu'une fois, dans l'élément où elle est déclarée, et les enfants héritent de la valeur déjà calculée. Nous l'avons essayé dans une page de test, avec la même règle CSS : avec `data-brand` sur l'élément `html`, l'ancien nom suit la marque ; avec `data-brand` sur un conteneur, comme le fait la story Storybook (le wrapper dans `.storybook/preview.tsx`) et comme le font les pages avec une marque imbriquée, il reste vert.

La règle qui fonctionne est celle-ci : pendant la migration, chaque thème et chaque marque qui remplace le nouveau nom remplace aussi l'ancien, avec le même primitif. L'entrée `brand-2` a deux lignes de plus tant que l'ancien nom existe, et les perd à la troisième étape. `tokens/validate.mjs` le vérifie, à une condition : que l'ancien nom soit marqué avec `$deprecated` (section suivante). Si un thème ou une marque remplace le nouveau nom et pas l'ancien, la validation s'arrête avec un message qui nomme les deux.

### `$deprecated`

Le standard DTCG prévoit `$deprecated` pour marquer un token à ne plus utiliser. L'annexe A le décrit : sa valeur est `true`, ou une chaîne qui dit quoi utiliser à la place du token ; `false` dit que le token n'est pas déprécié, et sert à annuler un `$deprecated` écrit sur le groupe. La valeur reste, donc les références ne cassent pas. Un exemple, avec un nom inventé :

```json
"action": {
  "main": {
    "$value": "{semantic.color.action.primary}",
    "$type": "color",
    "$description": "Primary button. Replaced by action.primary: see the changelog. Every theme and every brand that replaces action.primary also replaces this role, as long as it exists.",
    "$deprecated": "Use semantic.color.action.primary"
  }
}
```

Le standard dit ce que signifie le champ, pas ce qu'un outil doit en faire. Dans le dépôt, deux scripts du dossier `tokens/` le lisent, dans `npm run check:tokens` :

- `validate.mjs` arrête le build dans trois cas : `$deprecated` n'est pas `true`, `false` ou une chaîne ; la chaîne nomme un token qui n'existe pas (dans l'exemple, `semantic.color.action.primary` doit exister) ; un thème ou une marque remplace le nouveau nom et pas l'ancien. Il prend le nouveau nom dans la chaîne, ou dans la référence de `$value`. Il refuse aussi un `$deprecated` écrit dans `themes` ou `brands` : le champ va sur le token lui-même, pas sur un remplacement. Sur un groupe, il vérifie seulement que la valeur a l'une de ces trois formes : les autres vérifications, et l'avertissement de `usage.mjs`, lisent le champ écrit sur le token.
- `usage.mjs` avertit quand le CSS d'un composant utilise la variable d'un token déprécié, et répète la chaîne avec le remplacement. C'est un avertissement, pas une erreur : l'ancien nom reste valide jusqu'à la troisième étape.

`build.mjs` ne lit pas le champ : un token déprécié produit les mêmes variables qu'un token normal, parce que les écrans pas encore migrés en ont besoin. Aujourd'hui, aucun token du dépôt n'est déprécié, donc les deux vérifications ne disent rien : nous les avons essayées sur des copies de `tokens.json` avec un token déprécié utilisé par un composant, avec un remplacement inexistant, et avec une marque qui ne remplaçait que le nouveau nom.

Le champ dit que le nom s'en va, pas quand. L'échéance va dans `docs/debts.md`, comme toute autre dette (section "Les dettes déclarées") : une ligne avec le token et la date à laquelle l'ancien nom est supprimé. La vérification des échéances fait le reste, et quand la date est passée, `npm run check` s'arrête.

### Retirer une propriété ou un composant

Pour une propriété ou un composant React, le mécanisme est le même, avec les outils dont dispose le code. L'étape d'avertissement (annexe B, étape 1 de la séquence pour les versions qui cassent) dit ce qui va disparaître : dans le README du composant, dans le journal des modifications et, si possible, dans le code. TypeScript a une annotation `@deprecated` que les éditeurs affichent barrée : elle n'est pas utilisée dans le dépôt, mais elle est disponible sans nouvelles dépendances.

L'ancien composant ou l'ancienne propriété reste exporté dans la version qui annonce le retrait. Ils sont supprimés dans la version suivante, celle qui casse.

### Combien de temps garder l'ancien

L'annexe B dit de garder l'ancien et le nouveau ensemble pendant au moins une version, quand c'est possible. Elle ne fixe pas un nombre de mois, et ce chapitre n'en fixe pas non plus. La durée se mesure en versions, pas en temps calendaire : une version qui ne sort jamais ne libère rien. Combien de temps garder l'ancien est une décision de la personne propriétaire du système, à écrire dans le journal des modifications, avec la date ou la version à laquelle l'ancien est supprimé.

## Versions et journal des modifications

Le numéro de version a trois parties, et le critère pour augmenter l'une ou l'autre est dans "Versions et journal des modifications" de l'annexe B : trois questions à la suite, dans l'ordre. Il n'est pas répété ici.

Ce que ce chapitre ajoute, c'est le travail autour du numéro :

- **Le journal des modifications**, écrit pour ceux qui utilisent le système. Une entrée par version, avec trois sections : ce qui a été ajouté, ce qui a changé, et la section "To do in applications". La dernière est la plus utilisée, et elle vaut la peine d'être écrite même quand la réponse est "rien".
- **Le critère pour la valeur d'une couleur.** Comme le dit la section "Ce que casser veut dire", le livre la traite comme un ajout et la signale bien en évidence dans le journal des modifications. Ceux qui ont des tests visuels, ou une marque qui contrôle chaque pixel, peuvent décider que c'est une casse. Le choix ne va pas dans le journal des modifications, qui a une entrée par version : il s'écrit une fois dans un document qui reste, par exemple les décisions initiales de l'annexe B ou `docs/usage-rules.md`, et s'applique toujours de la même façon. Ce qui va dans le journal des modifications, c'est la conséquence : la section dans laquelle chaque changement de couleur se retrouve.
- **Plus de paquets, plus de journaux.** Avec un seul paquet, le journal des modifications s'écrit à la main. Quand il y a plus d'un paquet dans le même dépôt, il vaut la peine d'utiliser un outil comme Changesets, qui recueille une note pour chaque modification et calcule les versions, ou les commits conventionnels (conventional commits), qui déduisent le numéro du message de commit. Le dépôt n'utilise ni l'un ni l'autre.
- **La préversion (prerelease).** Avant une version qui casse, il vaut la peine de publier une préversion, pour vérifier le guide de migration sur une vraie application. npm le permet sans nouveaux outils : un numéro avec un suffixe, comme `2.0.0-beta.0`, publié avec `npm publish --tag next`. L'étiquette `next` empêche `npm install` de la choisir à la place de la dernière version stable : seuls ceux qui la demandent par son nom l'installent. Le suffixe compte aussi pour les plages de versions : une préversion comme `1.5.0-beta.0` reste hors de `^1.4.2`, même si le numéro y entrerait, parce que npm exclut les versions avec suffixe d'une plage qui ne les nomme pas. Pour `2.0.0-beta.0`, le premier numéro suffit déjà. L'annexe B ne la décrit pas et le dépôt ne la prévoit pas : si une organisation l'utilise, elle doit l'écrire comme une procédure.

Dans le dépôt, le journal des modifications et le numéro de version n'existent que pour le paquet des annexes, dans le dossier `package/`. Son `package.json` est à la version 1.1.0, et `package/CHANGELOG.md` a deux entrées : 1.0.0, le paquet né à l'étape 6 de l'annexe B, et 1.1.0, avec les composants ajoutés à l'étape C4 de l'annexe C. L'entrée 1.1.0 a les trois sections de ce chapitre, et la section "To do in applications" est là même si elle dit "Nothing". Les dossiers `design-system/chapter-NN/`, en revanche, n'ont pas de journal des modifications : le `package.json` de `design-system/chapter-15/` porte un numéro (`0.15.0`) qui ne suit pas le critère de ce chapitre, parce que c'est un numéro de dossier, pas une promesse faite à ceux qui utilisent un paquet.

## Migrer les applications

Un design system qui change a des applications qui changent à des vitesses différentes. C'est le problème pratique.

### Plusieurs applications sur des versions différentes

L'annexe B rappelle que la plage par défaut de npm (`^1.4.2`) autorise les corrections et les ajouts, et jamais une version qui casse. Autoriser n'est pas recevoir : la version installée est celle de `package-lock.json`, et elle reste celle-là jusqu'à ce que quelqu'un mette à jour. Une application bloquée sur une ancienne version est normale, et doit être traitée comme un fait, pas comme une erreur.

Combien de versions maintenir en même temps n'est écrit nulle part. C'est une décision de la personne propriétaire du système, qui dépend de ce que coûte la maintenance. Un critère simple consiste à maintenir la version actuelle et une version précédente, et à dire clairement quand la précédente cesse de recevoir des corrections. C'est une proposition : le dépôt de référence n'en maintient pas plus d'une.

### Le guide de migration

Le guide se trouve dans le journal des modifications, dans la section avec les étapes de migration, et l'annexe B dit comment l'écrire : quoi chercher dans le code, et par quoi le remplacer. Un bon guide est une liste de recherches et de remplacements, pas un récit. Un exemple de la forme :

- cherchez `--color-action-main` dans tout le code et remplacez-le par `--color-action-primary` ;
- cherchez `variant="primary-old"` et utilisez `variant="primary"` ;
- après les modifications, le `npm run check` de l'application et une revue des écrans avec des boutons primaires.

Écrit ainsi, le guide peut être donné à un assistant d'IA sans le réécrire.

### Faire faire la migration par l'assistant

Une migration est un travail que l'assistant fait bien s'il a des règles claires, et mal si vous lui demandez de "tout mettre à jour". La méthode recommandée suit les règles déjà présentes dans `CLAUDE.md`, sans en ajouter :

1. **D'abord la liste.** Demandez à l'assistant de chercher les endroits à modifier et de rendre une liste, sans rien modifier. C'est le même schéma que le prompt de revue dans `ai/example-prompts.md`, qui lit et ne touche à rien.
2. **Puis les modifications, par petits groupes.** Un écran ou un dossier à la fois, avec la vérification après chaque groupe.
3. **Les vérifications.** La vérification du travail est le `npm run check` de l'application : le compilateur TypeScript, le build, et `lint:css` si l'application l'a copié. Le paquet de l'annexe B n'emporte pas avec lui les scripts de vérification du système, donc une variable CSS qui n'existe plus, dans une application, n'est signalée par personne : c'est pourquoi la recherche de l'étape suivante reste nécessaire. Une vérification qui échoue se corrige à la source, elle ne se contourne pas (règle de la section "How to work").
4. **La revue.** Une personne lit le résultat, avec la checklist du chapitre 17. Pour les textes et le ton, la revue humaine reste obligatoire, comme l'exige le chapitre 10.

Les règles ne sont pas une contrainte technique du système : elles sont la façon dont le travail devient reproductible.

### Des modifications automatiques pour les changements répétitifs

Un renommage qui touche cent fichiers se fait avec une recherche et un remplacement contrôlés, ou avec un script qui cherche et réécrit. Le risque est toujours le même : le remplacement trouve aussi ce qu'il n'aurait pas dû trouver. Le remède consiste à chercher d'abord et à compter, puis à remplacer, puis à chercher de nouveau : l'ancien nom doit rester à zéro. Un nom qui se trouve aussi dans une chaîne, dans un commentaire ou dans un fichier généré doit être traité à part. Dans le dépôt, `tokens/usage.mjs` trouve les variables CSS restées sans token correspondant ; les applications ont besoin d'une vérification équivalente, que le système ne fournit pas encore.

## Tout garder aligné

Une modification du système touche presque toujours cinq endroits du dépôt : le token ou le composant, les stories, la documentation, les textes, les règles. Si le contrat change, il y en a un sixième hors du dépôt : les applications, qui l'apprennent par le journal des modifications.

![Cinq endroits du dépôt, chacun avec sa vérification ou avec la seule lecture, et un sixième à l'extérieur : les applications, atteintes par le journal des modifications](images/18-02-five-places-of-a-change.svg)

*Figure 18.2 : les cinq endroits qu'une modification touche dans le dépôt, chacun avec sa vérification, et le sixième à l'extérieur : les applications.*

Dans le dépôt, chacun a son propre fichier :

| Endroit | Où il se trouve | Ce que le système vérifie |
|---|---|---|
| Token ou composant | `tokens/tokens.json`, `components/`, `src/ui/` | build, `validate.mjs`, `usage.mjs`, `typecheck` |
| Stories | `src/ui/*.stories.tsx` | `build:storybook`, panneau Accessibility |
| Documentation | le `README.md` du composant, `docs/usage-rules.md` | rien : elle se lit |
| Textes | `src/i18n/messages.ts` | `check:i18n` |
| Règles | `CLAUDE.md` | `ai/check-rules.mjs`, pour les chemins |

*Tableau 18.1 : où se trouve chaque partie du système et ce qui la vérifie.*

La dernière colonne dit la chose la plus importante. La documentation et les règles n'ont aucune vérification qui sache si elles disent vrai. C'est pourquoi la checklist d'une modification du contrat doit contenir les éléments que les vérifications ne couvrent pas :

- est-ce écrit dans le journal des modifications, avec la section "To do in applications" ?
- les stories couvrent-elles la nouvelle variante ou le nouveau nom, dans le thème sombre et dans la marque 2 ?
- le `README.md` du composant dit-il quels noms sont retirés et ce qui les remplace ?
- les nouveaux textes sont-ils dans les cinq langues, avec le commentaire au-dessus de la clé ?
- les règles de `CLAUDE.md` qui citent l'ancien nom sont-elles à jour ?

Cette liste est une proposition : elle n'est écrite ni dans `CLAUDE.md` ni dans aucun fichier du dépôt.

### Les dettes déclarées

Un système vivant a des dettes, et la façon de les gérer est de les déclarer. Une dette déclarée peut être soldée ; une dette non déclarée reste. Jusqu'au chapitre 17, les dettes étaient dans les règles de `CLAUDE.md`, chacune avec sa propre liste, et le chapitre 16 a montré qu'une liste dans une règle vieillit sans que personne s'en aperçoive.

À partir de ce chapitre, elles sont dans un seul fichier, `design-system/chapter-15/docs/debts.md` : un tableau avec un identifiant, ce qu'est la dette, où elle se trouve, qui la solde (un rôle, pas un nom), pour quand, et un plafond si la dette peut être comptée. Les règles 1, 12 et 15 de `CLAUDE.md` renvoient au fichier. Aujourd'hui, il y a trois entrées :

| Id | Dette | Comment elle se mesure |
|---|---|---|
| `texts` | stories et textes internes pas encore dans des clés de texte (règle 12) | pas comptée : c'est une liste de fichiers |
| `contrast` | les formes des boutons primaire et danger sous 3 à 1 sur le fond sombre (règle 15) | dans `tokens/contrast.mjs`, paire par paire |
| `px` | les tailles fixes en pixels dans le CSS des composants (règle 1) | `check:debts` les compte : 24 aujourd'hui, et le plafond est 24 |

*Tableau 18.2 : les dettes déclarées et comment elles se mesurent.*

La vérification est `npm run check:debts` (`docs/check-debts.mjs`), dans `npm run check` juste après `check:tokens`. Elle lit le tableau et échoue dans trois cas :

- une date dans "Due" est passée : la dette est soldée, ou la personne propriétaire du système déplace la date et l'écrit. La vérification dépend du calendrier : le lendemain de l'échéance, elle échoue aussi sur `main`, et sur des pull requests sans rapport, sans que personne ait changé de code. C'est voulu, mais il faut le savoir ;
- les valeurs en pixels dans les fichiers CSS de `components/` dépassent le plafond : quelqu'un en a ajouté une ;
- les valeurs descendent sous le plafond et le plafond reste où il est : quelqu'un en a retiré une sans l'abaisser.

Le troisième cas semble tatillon, et c'est le plus utile. Un plafond qui ne descend pas laisse de la marge : celui qui retire deux `px` et celui qui en ajoute deux le lendemain passeraient sans que personne le remarque. Ainsi, le plafond suit la mesure, et une dette ne peut que diminuer. Une dette sans date ne fait rien échouer : le script vous la rappelle par un avertissement, et la date est décidée par la personne propriétaire du système. Aujourd'hui, les trois entrées n'ont pas de date, et l'avertissement apparaît à chaque exécution.

Sur les tailles fixes, le chapitre 17 a laissé un choix ouvert : soit des tokens d'épaisseur, soit une liste d'exceptions. Le plafond sur les `px` est une voie plus légère, qui maintient la dette en l'état en attendant : tant que les valeurs restent dans les 24 déclarées, la vérification les accepte, et dépasser le plafond la fait échouer. Les transformer en tokens reste une décision ouverte.

Le contraste suit le même schéma dans un autre fichier. `KNOWN_LIMITS` dans `tokens/contrast.mjs` liste les cinq paires qui sont sous le seuil, chacune avec le rapport d'aujourd'hui comme minimum. Si une paire se dégrade, le script s'arrête ; si elle s'améliore au point de passer le seuil, il s'arrête quand même et demande de retirer l'entrée. `debts.md` le cite sans recopier les nombres, donc il n'y a qu'une seule source. Une couleur qui s'améliore relève le minimum dans le commit qui la modifie, et la ligne `Check-modified` du chapitre 17 le rend visible.

Avant d'ajouter une dette ou de relever un plafond, vous demandez, comme pour toute liste d'exceptions : `CLAUDE.md` le dit, et il place `docs/check-debts.mjs` dans la liste des scripts protégés. Le fichier du tableau n'est pas dans la liste, et sa modification ne demande pas la ligne `Check-modified` : celui qui fait la revue de la modification la voit, et avec `CODEOWNERS` (section "Qui est propriétaire du système") ce peut être une personne précise. Celui qui solde une dette, ou une partie, retire la ligne ou abaisse le plafond dans le même commit.

## Mettre à jour les outils

Le design system dépend d'outils qui changent : Tailwind, React, Storybook, TypeScript, Vite. Leurs versions sont dans les `devDependencies` de `package.json`, avec la plage `^`, donc une mise à jour mineure arrive toute seule si vous exécutez `npm update`.

Le dépôt ne dit pas quand mettre à jour. Ce chapitre propose deux règles, qui ne sont pas encore dans `CLAUDE.md` :

- **Une dépendance à la fois.** Une mise à jour de Tailwind et une de React ensemble rendent impossible de savoir laquelle a cassé quoi. Le remède est un commit par dépendance.
- **Avec les vérifications comme filet de sécurité.** Chaque mise à jour passe par `npm run check`. Le chapitre 17 explique quelles vérifications existent et lesquelles n'existent pas : une mise à jour qui passe `check` mais change l'apparence d'un écran doit passer une revue à la main.

Ajouter une nouvelle dépendance est une autre affaire : la règle 7 de `CLAUDE.md` exige la confirmation de l'utilisateur avant de le faire.

### Le standard des tokens évolue

Le standard DTCG n'est pas figé. Le module Resolver, décrit dans l'annexe A et présenté en avant-première au chapitre 14, est le format du standard pour les thèmes et les modes. Le dépôt ne l'utilise pas : les thèmes et les marques sont dans `themes` et `brands` à l'intérieur de `tokens.json`, une convention du projet que le chapitre 14 explique. Passer au Resolver est un changement de format, et il faut le faire quand le nombre de thèmes et de marques rend le fichier unique peu pratique, pas avant. Le chapitre 14 indique le moment : quand les marques demandent des couleurs différentes dans le thème sombre, une entrée pour chaque paire ne suffit plus.

## Qui décide

Un design system sans personne qui décide devient une collection d'exceptions. Le livre dit ce qui doit être décidé, et il ne peut pas dire qui le fait : cela dépend de l'organisation.

### Qui est propriétaire du système

Chaque système a un propriétaire, et son nom doit être écrit dans les décisions initiales, comme le prévoit la checklist de l'annexe B. Le livre ne peut pas le nommer. Un nom manquant produit des demandes sans réponse, et la première conséquence est que les équipes font chacune à leur façon.

Sur GitHub, le propriétaire peut aussi être écrit dans un fichier, `CODEOWNERS`, à la racine du dépôt ou dans `.github/`. Chaque ligne associe un chemin à une personne ou à une équipe :

```text
/design-system/chapter-15/tokens/  @acme/design-system
/design-system/chapter-15/docs/    @acme/design-system
/ai/                               @acme/design-system
/.githooks/                        @acme/design-system
/.github/                          @acme/design-system
```

À lui seul, le fichier demande une revue à ces personnes. Avec la règle sur la branche `main` que le chapitre 17 recommande pour le pipeline, et avec l'option qui exige l'approbation des propriétaires du code, une modification des tokens, des dettes déclarées ou des vérifications n'est pas fusionnée sans leur accord. Les trois dernières lignes comptent plus qu'il n'y paraît : sur une pull request, le workflow qui s'exécute est celui écrit dans la pull request elle-même, et celui qui pourrait le modifier sans approbation pourrait retirer précisément la vérification qui le concerne. C'est le complément de la ligne `Check-modified` : la ligne rend la modification visible, `CODEOWNERS` dit qui doit l'approuver. Le dépôt du livre n'a pas ce fichier, parce qu'il a un seul auteur ; `@acme/design-system` est un nom inventé.

### Comment une demande arrive et comment elle est évaluée

L'annexe B liste trois questions, dans cet ordre :

1. **Quelque chose le fait-il déjà ?** Souvent oui, sous un autre nom. La réponse est un renvoi à la documentation, et peut-être une description à améliorer.
2. **Est-ce utile à plus d'un écran ?** Si c'est utile une seule fois, cela reste dans l'application, construit avec les tokens. Un composant entre quand il apparaît dans trois écrans, comme le dit `CLAUDE.md` ; un token ou une variante peuvent entrer plus tôt, parce qu'ils coûtent moins.
3. **Est-ce un token, une variante ou un composant ?** Le token est la plus petite modification ; le composant, la plus grande.

Une demande arrive écrite en quatre lignes : le problème, avec l'écran où il se pose ; ce qui est ajouté ; pourquoi ce qui existe ne suffit pas ; ce qui change pour ceux qui utilisent déjà le système. La quatrième ligne est celle que beaucoup de demandes omettent, et sans elle l'évaluation ne peut pas se faire.

### Les contributions des équipes

Une équipe qui construit un écran peut proposer un composant ou un token. Pour que la proposition soit acceptée, il faut : la demande en quatre lignes ; l'écran qui la motive ; les stories de la nouvelle partie, dans le thème clair et dans le thème sombre ; la documentation, avec les cas à éviter ; et, pour les textes, les clés dans les cinq langues. Une contribution sans ces éléments est un brouillon, et doit être traitée comme tel.

### Les exceptions

Une exception est un écran qui, pour une bonne raison, ne suit pas le système. L'annexe B dit comment la gérer : elle ne se cache pas, elle s'écrit dans le code avec un commentaire qui dit pourquoi et jusqu'à quand. Une exception sans échéance est une variante non documentée.

Celui qui accorde l'exception est le propriétaire du système, ou une personne à qui il la délègue. L'autorisation s'écrit dans une ligne de `docs/debts.md`, avec la date à laquelle elle expire : la vérification des échéances la rappelle à tous quand elle est passée. Quand elle expire, l'exception revient à la règle ou devient une demande.

### Le rôle de l'assistant

L'assistant propose, il ne décide pas. `CLAUDE.md` le dit à plusieurs endroits : demander quand un token ne couvre pas le cas, ne pas ajouter de variantes sans demander, ne pas créer de composants que le système n'a pas, ne pas publier, ni faire de commit ou de push, sans demande explicite. Les décisions de ce chapitre restent entre les mains de la personne propriétaire du système, et l'assistant les rend visibles : il liste ce qui change, où, et ce qui casse.

## Savoir si le système est utilisé

Un design system a de la valeur s'il est utilisé. Le dépôt ne mesure pas l'usage : aucun script du système ne compte combien de composants apparaissent dans les applications. C'est la première limite à reconnaître.

Les signes d'un usage faible sont ceux de l'annexe B : couleurs et tailles fixes dans les applications, boutons et champs recréés dans les pages, un assistant qui ignore les composants, applications bloquées sur une ancienne version, demandes qui cessent d'arriver. Le dernier est le plus grave, et aucun script ne le trouve.

Pour mesurer sans en faire un classement, il vaut la peine de compter trois choses par application, au fil du temps : les valeurs hors des tokens, les composants recréés, la version installée du système. Un nombre qui monte ou qui descend vous dit si le système s'éloigne des applications. Une comparaison entre équipes, écrite en public, les pousse à cacher les problèmes au lieu de les résoudre.

Une première mesure ne demande pas d'outils. Ces lignes, exécutées dans le dossier d'une application, comptent les fichiers qui importent le paquet, les lignes avec une couleur fixe (les mêmes recherches que `tokens/fixed-colors.mjs`, pour les hexadécimaux et les fonctions de couleur) et la version installée :

```bash
package='@federicovecce/design-system'
total=$(find src -name '*.tsx' | wc -l)
using=$(grep -rl --include='*.tsx' "from '$package'" src | wc -l)
echo "TSX files that import the package: $using of $total"
colors=$(grep -rEn --include='*.css' --include='*.ts' --include='*.tsx' \
  -e '#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b' \
  -e '\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(' src | wc -l)
echo "Lines with a fixed color: $colors"
node -p "'Installed version: ' + require('./package-lock.json').packages['node_modules/$package'].version"
```

Sur l'application de l'annexe C, cela donne 8 fichiers sur 11, aucune couleur fixe et la version 1.1.0. Les trois fichiers qui n'importent pas le paquet sont le point d'entrée, le logo et le titre de la page, et aucun des trois ne devrait le faire : le nombre ne doit pas être lu seul. Ce qui compte, c'est son évolution dans le temps, enregistrée à chaque version. Les composants recréés, la troisième mesure, ne peuvent pas être comptés avec une recherche : on les trouve en relisant les écrans.

Écouter ceux qui utilisent le système est la vérification qui manque dans toutes les listes. Quatre questions suffisent pour commencer : qu'est-ce qui vous manque ; qu'est-ce qui vous gêne ; qu'est-ce que vous refaites de zéro à chaque fois ; qu'avez-vous construit sans le système, et pourquoi.

## Quand recommencer

Il y a des moments où une refonte profonde coûte moins cher que beaucoup de petites modifications. Les signes sont reconnaissables :

- les exceptions sont plus nombreuses que les écrans qui suivent le système, ou elles expirent sans que personne les renouvelle ;
- les dettes déclarées augmentent plus vite qu'elles ne sont soldées ;
- les migrations coûtent plus cher que les modifications qui les ont causées, et les applications restent sur d'anciennes versions par choix, pas par oubli ;
- beaucoup de noms de rôles ne décrivent plus leur usage, et les renommages en trois étapes s'accumulent plus vite que les applications n'arrivent à migrer.

Quand une refonte profonde est nécessaire, deux versions majeures coexistent pendant un temps. Le livre le fait avec les dossiers `chapter-NN` : le dossier précédent reste tel quel, et le nouveau part d'une copie. Dans un vrai projet, on peut le faire avec deux paquets aux noms différents, ou avec deux dossiers ; la règle est la même : l'ancienne version n'est plus modifiée, et la nouvelle se construit en parallèle. Ceux qui migrent le font quand ils sont prêts, avec leur guide.

## Règles pour l'IA

`CLAUDE.md` ne contient pas encore les règles de ce chapitre. Le chapitre les propose ici, sans les avoir ajoutées au fichier :

- ne pas renommer ni supprimer un token, un composant ou une propriété sans la procédure en trois étapes ;
- chaque modification du contrat met à jour les stories et la documentation, et le journal des modifications quand il existe ;
- un nom retiré ne s'utilise pas dans du nouveau code.

Les ajouter est une modification de `CLAUDE.md`, que ce chapitre ne fait pas : elle doit être décidée et faite comme toute autre règle, et si le nouveau texte cite des chemins ou des commandes, la vérification des références, `node ai/check-rules.mjs`, les vérifie.

Un exemple de prompt pour renommer un rôle sémantique dans tout le dépôt serait un cas pour `ai/example-prompts.md`. Ce chapitre ne l'ajoute pas : la bonne demande est la même que dans l'étape "D'abord la liste" de la section "Faire faire la migration par l'assistant", avec la liste des occurrences comme premier résultat et la modification seulement après confirmation.

## Le dépôt après ce chapitre

Ces fichiers changent :

- 18-evolution.md, ce chapitre ;
- images/18-01-three-step-rename.svg et images/18-02-five-places-of-a-change.svg, nouveaux ;
- `design-system/chapter-15/docs/debts.md` et `design-system/chapter-15/docs/check-debts.mjs`, nouveaux, et le script `check:debts` dans le `package.json` de la version active, dans `check` ;
- `design-system/chapter-15/tokens/validate.mjs` et `tokens/usage.mjs` : la lecture de `$deprecated`, avec la même modification dans `package/tokens/` ;
- `CLAUDE.md` : les règles 1, 12 et 15 renvoient à `docs/debts.md`, et `docs/check-debts.mjs` entre dans la liste des scripts protégés ;
- `design-system/README.md` : une ligne dans le tableau et un paragraphe pour le chapitre 18, sans dossier ;
- appendix-b-design-system-from-scratch.md : dans la question "Est-ce utile à plus d'un écran ?", le critère pour un composant est celui de `CLAUDE.md`, trois écrans avec le même comportement ;
- `ai/example-prompts.md` : les prompts qui demandent `npm run check` renvoient à la version active ;
- le `README.md` de la racine : l'entrée du chapitre 18, cochée et avec le lien vers le chapitre.

Les tokens, les composants et l'annexe C ne changent pas. Les demandes de test de `ai/test-requests.md` restent telles quelles.

## Essayez

Cet exercice ne demande pas de modifier le système. Il montre combien d'endroits un nom touche.

1. Choisissez un rôle sémantique de `design-system/chapter-15/tokens/tokens.json`, par exemple `action.primary`.
2. Imaginez que vous le renommez. Avant de chercher, écrivez à la main la liste des fichiers qui changeraient.
3. Cherchez sa variable CSS dans le dossier `design-system/chapter-15/`, avec une recherche textuelle : `--color-action-primary`. Ne cherchez pas dans tout le dépôt : vous trouveriez aussi les versions historiques, auxquelles on ne touche pas, et le texte du livre. Comptez les occurrences par dossier : composants, pages, stories, documentation. Cherchez aussi la classe utilitaire Tailwind, `action-primary`, et le rôle dans `tokens.json`. Les fichiers générés (`tokens.css`, `tokens.ts`, `theme.css`) et les scripts de `tokens/` se traitent à part : les premiers se régénèrent, les seconds se lisent.
4. Comparez votre liste avec la recherche. Dans la référence, le rôle apparaît à plus d'endroits que quiconque ne s'en souvient : le CSS du bouton et de la case à cocher, le README de la case à cocher et un commentaire dans ses stories, `docs/usage-rules.md`, la classe utilitaire `bg-action-primary` dans `examples/button-tailwind.html`, le nom du token dans `tokens/example.ts`, l'entrée `brand-2` et sa description dans `tokens.json`, et la liste des paires de `tokens/contrast.mjs`. Ce dernier est un script de vérification : `CLAUDE.md` vous demande de ne pas modifier ses listes sans demander, donc un renommage passe aussi par une demande explicite.
5. Regardez maintenant ce que diraient les vérifications. Copiez le dossier du chapitre 15 dans un dossier à vous, exécutez `npm install`, et dans la copie supprimez le rôle `action.primary` de `tokens.json`. `npm run check:tokens` s'arrête tout de suite, à la validation : la marque 2 remplace un rôle qui n'existe plus. Exécutez ensuite `node tokens/usage.mjs` : il liste les cinq lignes de `button.css` et de `checkbox.css` qui utilisent encore la variable. Le dépôt du livre ne change pas.

La comparaison entre votre liste et la recherche est la leçon : celui qui renomme de mémoire oublie toujours quelque chose. La seconde leçon est l'ordre des vérifications : la première à s'arrêter est la marque, pas le composant.

## Questions fréquentes

**Puis-je renommer un token directement ?**
Seulement dans le dépôt de référence, et seulement si aucune application ne l'utilise. Les vérifications couvrent une partie des usages : `validate.mjs` arrête un thème ou une marque qui remplace le nom supprimé, `usage.mjs` signale les variables restées dans le CSS de `components/`, `lint:css` les classes utilitaires Tailwind qui n'existent plus. Rien ne vérifie la documentation : `docs/usage-rules.md` et les README citent les variables par leur nom, et il faut les chercher à la main. Pour les applications, l'étape d'avertissement et la migration restent nécessaires, parce que les vérifications ne les voient pas.

**Une couleur qui change de valeur est-elle une casse ?**
Le livre la traite comme un ajout, et la signale bien en évidence dans le journal des modifications. Si votre organisation a des tests visuels qui la voient comme une casse, écrivez-la comme une casse. Le choix compte moins que la cohérence : écrivez-le une fois dans un document qui reste, pas dans une entrée du journal des modifications.

**Combien de temps dois-je garder l'ancien nom ?**
Au moins une version, quand c'est possible. Le nombre exact n'est pas dans le livre : la personne propriétaire du système le décide, et l'écrit dans le journal des modifications.

**Dois-je utiliser `$deprecated`, ou la documentation suffit-elle ?**
Utilisez les deux, plus une ligne dans `docs/debts.md`. Le champ du standard informe la machine et celui qui lit le token : dans le dépôt, `validate.mjs` vérifie les thèmes et les marques, et `usage.mjs` avertit celui qui l'utilise. La documentation dit pourquoi et comment migrer, et la ligne de dette dit quand l'ancien nom est supprimé.

**Qui écrit le journal des modifications ?**
La personne propriétaire du système, avec la contribution de celui qui a fait la modification. Le journal des modifications est écrit pour ceux qui utilisent le système, pas pour ceux qui le construisent.

## Récapitulatif

Un design system évolue sans casser l'existant si chaque modification est classée (ajoute, corrige, casse), si celui qui casse suit la procédure en trois étapes, et si ceux qui utilisent le système savent ce qui change avant que cela change. Le dépôt a les vérifications qui attrapent beaucoup de casses dans le système lui-même, y compris un nom retiré oublié dans un thème et une dette qui grandit ; les applications les voient plus tard. Les règles concrètes de modification sont dans `design-system/chapter-15/docs/usage-rules.md`, dans la section "How to change the design system" ; la numérotation des versions, le journal des modifications et les étapes de migration sont dans l'annexe B. Ce chapitre dit pourquoi, et laisse les décisions à la personne propriétaire du système.

## Erreurs courantes

- **Supprimer l'ancien dans le même commit que celui qui ajoute le nouveau.** Il ne reste pas de temps pour la migration, et un usage oublié casse en production.
- **Copier le token avec le nouveau nom et oublier les thèmes et les marques.** L'ancien nom reste à la valeur de base, et les écrans non migrés perdent la couleur de la marque. Pendant la migration, chaque thème et chaque marque remplace les deux noms.
- **Changer la valeur d'un rôle sans chercher où il est utilisé.** `CLAUDE.md` l'exige dans "How to work" : vous cherchez d'abord, puis vous changez.
- **Marquer un token comme retiré seulement dans le README.** Le signal doit être là où celui qui écrit le code le lit : la `$description`, le `$deprecated` et le journal des modifications.
- **Une exception sans échéance.** Elle devient une variante non documentée, et tôt ou tard quelqu'un la copie.
- **Écrire `$deprecated` dans le JSON et croire que cela suffit.** `usage.mjs` n'avertit que pour le CSS des composants, et seulement dans le dépôt du système : les applications ne reçoivent pas l'avertissement, et le lisent dans le journal des modifications. Et sans ligne dans `docs/debts.md`, l'ancien nom n'a pas de date de suppression.
- **Relever le plafond d'une dette pour faire passer la vérification.** La vérification n'a pas été satisfaite : elle a été à moitié éteinte. Un plafond ne se relève qu'après avoir demandé, et celui qui relit la modification doit pouvoir le voir dans le message de commit.
- **Demander à l'assistant de "tout mettre à jour".** Sans liste et sans vérifications, la modification est une supposition, pas un travail.
- **Ne pas écrire la quatrième ligne de la demande.** Sans le changement pour ceux qui utilisent le système, rien ne peut être évalué.

## Questions de révision

- Un nom renommé passe-t-il par les trois étapes, dans trois commits ou trois versions distincts ?
- Pendant la migration, chaque thème et chaque marque qui remplace le nouveau nom remplace-t-il aussi l'ancien ?
- L'ancien nom apparaît-il encore dans le code, dans les stories ou dans la documentation ? La recherche dit-elle zéro ?
- Le journal des modifications a-t-il la section "To do in applications", même quand la réponse est "rien" ?
- L'ancien nom a-t-il `$deprecated`, et `npm run check:tokens` passe-t-il ?
- Chaque exception et chaque token déprécié ont-ils une ligne dans `docs/debts.md`, avec une date ?
- `npm run check:debts` passe-t-il, et le plafond des `px` est-il égal à la mesure ?
- Le propriétaire du système est-il écrit quelque part ?

## Exercice

Prenez un nom du dépôt de référence que vous aimeriez changer, par exemple un rôle de `tokens.json`. Écrivez, sans rien modifier :

1. le nouveau nom et la raison ;
2. la liste des endroits qui changent, avec la recherche qui les trouve ;
3. la `$description` et le `$deprecated` de l'ancien nom, et les lignes que chaque thème et chaque marque doivent ajouter pour ne pas arrêter `validate.mjs` ;
4. la section "To do in applications" de la prochaine version ;
5. la ligne de `docs/debts.md`, avec la date à laquelle l'ancien nom est supprimé.

Pour voir les vérifications à l'œuvre, refaites l'exercice dans une copie du dossier du chapitre 15, comme à l'étape 5 de "Essayez" : écrivez le nouveau nom et l'ancien avec `$deprecated`, et regardez ce que disent `npm run check:tokens` et `node tokens/usage.mjs`. Supprimez ensuite l'une des lignes de la marque 2 et regardez le message.

Si l'étape 3 n'a pas de réponse, le nom n'est pas encore prêt à être changé.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, est dans l'annexe D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
- *Semantic Versioning* (semver.org), `https://semver.org/`.
- *node-semver*, les plages de versions de npm (npm), `https://github.com/npm/node-semver`.
- *npm publish* et *npm dist-tag* (npm), `https://docs.npmjs.com/cli/commands/npm-publish/` et `https://docs.npmjs.com/cli/commands/npm-dist-tag/`.
- *Changesets* (Changesets), `https://github.com/changesets/changesets`.
- *Conventional Commits* (Conventional Commits), `https://www.conventionalcommits.org/`.
- *About code owners* (GitHub), `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners`.
- *About rulesets* et *About protected branches* (GitHub), `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` et `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`.
