<!--
Niveau : intermédiaire
Dépendances : chapitres 2 et 5
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 6 : des tokens au code

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez générer `tokens.css` et `tokens.ts` à partir de `tokens.json` avec un script de build, et vérifier qu'ils restent synchronisés.

Jusqu'ici, le design system est fait de fichiers HTML et CSS et d'un `tokens.json`. Ils conviennent pour apprendre, mais dans une entreprise ils ne suffisent pas. Il y a plusieurs équipes, plusieurs applications, plusieurs personnes qui touchent aux mêmes tokens, et personne ne veut recopier à la main une couleur d'un fichier à l'autre.

Ce chapitre ouvre la deuxième partie du livre. Le design system quitte les fichiers écrits à la main et devient un paquet de code. La première étape concerne les tokens : `tokens.json` reste la source de vérité, et tout le reste est généré à partir de lui.

Le code se trouve dans `design-system/chapter-06/`. Par rapport au chapitre 5, ni les composants ni les valeurs des tokens ne changent : ce qui change, c'est la façon dont les valeurs arrivent au CSS et au code.

## La limite de la copie à la main

![Avant et après : tokens.json et tokens.css copiés à la main, chaque modification faite deux fois ; après, tokens.json comme seule source et les deux fichiers générés avec npm run build:tokens](images/06-01-hand-copy-vs-generated.svg)

*Figure 6.1 : avant, deux fichiers synchronisés à la main ; après, une seule source écrite à la main et les fichiers générés par `npm run build:tokens`.*

Aux chapitres 2 et 5, nous avons gardé deux fichiers synchronisés : `tokens.json` et `tokens.css`. Chaque modification devait être faite dans les deux, et la discipline était la seule vérification. Le chapitre 5 en est un exemple : nous avons changé quatre valeurs de police, ajouté trois points de rupture et un token de hauteur, et chaque changement était une occasion de plus de se tromper.

Quand il y a plus d'une équipe, la discipline ne suffit pas. Une personne met à jour la couleur dans le JSON et oublie le CSS. Une autre copie le CSS dans un projet qui ne l'a jamais reçu. Au bout de six mois, personne ne sait lequel des deux fichiers est le bon.

La solution n'est pas d'être plus attentif. C'est de supprimer la copie : un seul fichier écrit à la main, et tous les autres générés à partir de lui.

Ce qui reste valable de la première partie : les tokens, leur structure en tokens primitifs et en rôles, les composants et les règles d'usage. Seule change la façon dont les valeurs arrivent au code.

## TypeScript

Le code qui utilise les tokens depuis JavaScript est écrit en TypeScript. Ce choix a une raison précise : un type est une règle que le compilateur vérifie. Si le token `semantic.color.action.primary` est écrit `semantic.color.action.primay`, le compilateur signale l'erreur avant que la page soit prête, pas quand un utilisateur voit le bouton sans couleur.

Le compilateur, cependant, doit être exécuté. Node.js sait exécuter un fichier `.ts`, mais il le fait en retirant les types sans les vérifier : le fichier avec la faute de frappe s'exécute tranquillement et affiche la valeur. Seul `tsc`, le compilateur TypeScript, fait la vérification.

Pour suivre le livre, vous n'avez pas besoin de devenir expert en TypeScript. Trois choses suffisent :

- un type s'écrit après les deux-points, comme dans `name: string` ;
- un objet `as const` indique que ses valeurs ne changent pas ;
- un type peut être construit à partir des valeurs d'un objet, comme dans `keyof typeof tokens`.

Le projet demande une version LTS de Node.js, la 22.18 ou une version ultérieure. Les scripts qui lisent et génèrent les tokens sont des fichiers `.mjs`, du JavaScript sans bibliothèques : ils fonctionnent dès que vous clonez le dépôt, sans rien installer. La seule dépendance est une dépendance de développement, `typescript`, et elle sert à une seule commande, `npm run typecheck`. Vous l'installez une fois avec `npm install`. Le `tsconfig.json` active les vérifications les plus strictes.

### Le dépôt de ce chapitre

```text
design-system/chapter-06/
├── package.json       # scripts: validate:tokens, build:tokens, check:tokens, typecheck, check
├── tsconfig.json      # TypeScript checks
├── .gitattributes     # line endings of the generated files
└── tokens/
    ├── tokens.json    # source of truth, written by hand
    ├── lib.mjs        # reading and resolving the tokens
    ├── validate.mjs   # checks on tokens.json
    ├── build.mjs      # generates tokens.css and tokens.ts
    ├── usage.mjs      # checks the CSS variables used by the components
    ├── example.ts     # example of using tokens.ts, written by hand
    ├── tokens.css     # generated
    └── tokens.ts      # generated
```

## Générer au lieu de copier

![Chaîne de génération : tokens.json passe par validate et build ; build écrit tokens.css et tokens.ts ; usage vérifie les composants, typecheck vérifie les types](images/06-02-token-generation-pipeline.svg)

*Figure 6.2 : la chaîne de génération, de `tokens.json` aux fichiers générés et aux vérifications.*

La chaîne est simple. Le fichier `tokens.json` au format DTCG, le standard vu dans l'annexe A, passe par un script de build. Le script produit les fichiers que le code utilise.

### La chaîne en bref

```text
tokens.json (DTCG)  →  validate  →  build  →  tokens.css  →  usage (components)
                                          →  tokens.ts   →  typecheck
```

Des outils prêts à l'emploi existent pour ce build. **Style Dictionary** est le plus répandu : il lit les tokens DTCG, les transforme avec des règles configurables, et produit du CSS, du JavaScript, du TypeScript et plus encore. **Terrazzo** est plus récent et suit le même schéma. Un script à soi, comme celui de ce chapitre, a un coût différent : zéro dépendance et un comportement qu'on lit en une heure, mais il faut le maintenir.

Ce livre utilise son propre script, pour deux raisons. La première : vous voyez chaque étape, et il est plus facile de comprendre ce qui se passe avec une référence. La seconde : la version 2025.10 du standard, celle de l'annexe A, est stable, mais les outils sont encore en train de la rattraper. Les couleurs écrites comme des objets avec `components` et les dimensions avec `value` et `unit` sont les nouveautés qu'un outil pourrait ne pas encore lire. Si le projet grandit, Style Dictionary est le choix naturel : avant de l'adopter, ou d'adopter n'importe quel autre outil, vérifiez qu'il prend en charge la 2025.10.

### La première sortie : tokens.css

Le script lit tous les tokens et les écrit comme variables CSS. Le nom de la variable est dérivé du chemin DTCG avec deux règles :

- les groupes `semantic.` et `typography.` sont supprimés : dans le JSON, ils aident à organiser, mais dans le CSS ce serait du bruit ;
- les points deviennent des tirets, et le camelCase devient des tirets : `primaryHover` devient `primary-hover`.

Ainsi, `semantic.color.action.primaryHover` devient `--color-action-primary-hover`. C'est la règle du chapitre 2, qui jusqu'ici n'était qu'écrite : maintenant, elle est dans le code.

Une couleur s'écrit en hexadécimal, calculé à partir de `components`. Dans le standard, la vraie valeur d'une couleur, ce sont ses composantes ; `hex` est facultatif, une commodité pour le lecteur. S'il est présent, le validateur vérifie qu'il décrit la même couleur.

Une référence comme `{color.brand.700}` devient `var(--color-brand-700)`. Le CSS reste lisible : qui regarde la variable voit que c'est un rôle qui pointe vers un token primitif, et changer le token primitif change tous les rôles qui l'utilisent.

Le fichier généré a les mêmes noms et les mêmes valeurs que le `tokens.css` écrit à la main au chapitre 5 : 48 variables en tout, aucune manquante, aucune différente. Seul l'ordre des lignes change, car la version générée suit l'ordre de `tokens.json` et non celui dans lequel nous l'écrivions à la main. Vous pouvez le vérifier vous-même : triez les lignes des deux fichiers et comparez-les (c'est l'une des étapes de la section "Essayez").

Parmi les 48 figurent les trois points de rupture du chapitre 5, `--layout-breakpoint-sm`, `-md` et `-lg`. En tant que variables CSS, ils restent inutilisables dans `@media`, à cause de la limite du langage vue au chapitre 5 : le fichier `docs/breakpoint.md` reste la référence pour les media queries. Dans `tokens.ts`, en revanche, les points de rupture deviennent utiles : le code JavaScript peut les passer à `matchMedia`.

### La deuxième sortie : tokens.ts

Le second fichier est `tokens.ts`. Il contient trois choses :

- `tokens` : un objet plat, avec le chemin complet du token comme clé et la valeur déjà résolue, sous forme de chaîne prête pour le CSS. Une référence est remplacée par la valeur finale : `semantic.color.action.primary` vaut `"#1f6f78"`, pas un renvoi. Les dimensions valent `"16px"` ou `"1rem"`, la famille de polices est la même liste que dans le CSS, et la graisse vaut `"400"`.
- `TokenName` : le type union de tous les noms. Un nom qui n'existe pas ne compile pas.
- `cssVar` : le nom de variable CSS de chaque token, sans `var()` : `cssVar['semantic.color.action.primary']` vaut `"--color-action-primary"`.

```ts
import { tokens, type TokenName } from './tokens.ts';

const name: TokenName = 'semantic.color.action.primary'; // compiles
const typo: TokenName = 'semantic.color.action.primay'; // error with npm run typecheck
```

L'import a l'extension `.ts`. Node l'exige, et le `tsconfig.json` l'autorise avec l'option `allowImportingTsExtensions`.

Dans ce chapitre, aucune page n'importe `tokens.ts` : le navigateur ne lit pas le TypeScript. L'application d'exemple et les composants React l'utiliseront, à partir du chapitre 8, par l'intermédiaire de leur outil de build. En attendant, le fichier `tokens/example.ts` montre comment l'utiliser, et sert de test pour le compilateur : il contient justement la ligne avec la faute de frappe, marquée avec `// @ts-expect-error`. Si le compilateur cessait de voir l'erreur, `npm run typecheck` échouerait.

### Comment les références sont résolues

![Le même token dans deux sorties : tokens.css conserve la référence var(--color-brand-600), tokens.ts contient la valeur hexadécimale déjà résolue](images/06-03-references-css-vs-ts.svg)

*Figure 6.3 : le même token dans `tokens.css`, où la référence reste, et dans `tokens.ts`, où elle est déjà résolue.*

Une référence peut pointer vers un token qui pointe lui-même vers un autre. Le script suit la chaîne jusqu'à la valeur finale, et il s'arrête avec une erreur dans deux cas : la référence n'existe pas, ou la chaîne revient sur elle-même.

Pour `tokens.css`, la chaîne n'est pas résolue : la référence reste `var(...)`, et c'est le navigateur qui la résout. Pour `tokens.ts`, elle est résolue, car le code a besoin d'une valeur, pas d'un renvoi. Les deux versions sont cohérentes parce qu'elles viennent de la même fonction de lecture.

## Les fichiers générés

Les fichiers `tokens.css` et `tokens.ts` ne se modifient pas à la main. Chacun commence par un en-tête qui le dit :

```css
/*
 * Generated by tokens/build.mjs from tokens.json. Do not edit by hand.
 */
```

La règle vaut aussi pour l'assistant IA, et elle doit être écrite dans `CLAUDE.md` : pour changer une valeur, on modifie `tokens.json`, puis on régénère. Un assistant qui lit `tokens.css` et le corrige à la main crée la divergence que le chapitre veut éliminer.

Reste une question pratique : les fichiers générés sont-ils enregistrés dans le dépôt ou non ?

- **Les enregistrer** : le code peut être importé sans exécuter le build, et dans une revue on voit tout de suite comment une valeur a changé. Le coût est que le dépôt contient des fichiers qui peuvent être régénérés, et qu'un changement de `tokens.json` produit aussi un diff dans les fichiers générés.
- **Ne pas les enregistrer** : le dépôt est plus propre, mais qui clone le projet doit exécuter le build avant de l'utiliser, et qui ne l'exécute pas voit des erreurs étranges.

Ce livre les enregistre. Le diff d'un changement de couleur montre l'ancienne valeur et la nouvelle, dans `tokens.json` et dans les fichiers générés : c'est plus facile à relire. La vérification que les fichiers sont à jour se trouve dans le script lui-même, comme vous le verrez plus loin dans le chapitre.

### À plusieurs sur le même fichier

Quand deux personnes changent des tokens sur des branches différentes, le conflit apparaît aussi dans les fichiers générés, que personne n'a écrits à la main. Il ne se résout pas là : il se résout dans `tokens.json`, puis on régénère, et les fichiers générés redeviennent cohérents tout seuls. Si quelqu'un oublie de régénérer, `npm run check:tokens` échoue, et dans le pipeline de CI du chapitre 17, il bloque la modification avant qu'elle entre dans la branche principale. Avec beaucoup d'équipes sur le même système, l'autre possibilité est de ne pas enregistrer les fichiers générés et de les créer dans le pipeline ou au moment de la publication. Le chapitre 18 explique qui décide quel chemin prendre, et qui approuve un changement de tokens.

La commande de build est :

```bash
npm run build:tokens
```

Elle doit être exécutée après chaque modification de `tokens.json`, avant le commit. Elle lance d'abord la validation : si `tokens.json` contient une erreur, elle ne génère rien. Le script `check:tokens` fait le même travail sans écrire : il sort en erreur si les fichiers générés ne correspondent pas à `tokens.json`.

Sous Windows, il y a un détail. Git peut réécrire les fichiers avec les fins de ligne de Windows, et une comparaison octet par octet dirait que les fichiers générés ne sont pas à jour même quand ils le sont. La vérification ignore les fins de ligne, et le fichier `.gitattributes` du dossier demande à Git de les garder au format Unix pour les fichiers générés. Le même fichier les marque comme `linguist-generated` : GitHub replie leur diff dans les revues, pour que la personne qui relit une modification regarde d'abord `tokens.json`.

## Vérifications

La copie à la main des chapitres 2 et 5 disparaît. Le besoin de vérifier, lui, ne disparaît pas : il se déplace vers `tokens.json` et vers le build.

![Les quatre vérifications de npm run check : validate sur tokens.json, check:tokens sur les fichiers générés, usage sur les composants, typecheck sur les types](images/06-04-four-checks.svg)

*Figure 6.4 : les quatre vérifications que `npm run check` exécute, en local et dans le pipeline.*

Avant de générer les fichiers, `validate.mjs` lit `tokens.json` et vérifie que :

- chaque token a un type, écrit sur le token ou sur le groupe qui le contient, comme le prévoit le standard, et que ce type fait partie de ceux que le système utilise (`color`, `dimension`, `fontFamily`, `fontWeight`, `number`). Le standard en a d'autres, comme `duration` ou `shadow` : on les ajoute au validateur quand c'est nécessaire ;
- chaque référence existe, a le même type que le token qui l'utilise, et ne crée pas de cycle ;
- chaque couleur a `colorSpace: "srgb"` et trois `components` entre 0 et 1 ; si elle a aussi un `hex`, il doit correspondre aux `components`, avec la tolérance de l'arrondi (chaque composante multipliée par 255, à moins d'un demi-point de l'octet) ;
- chaque dimension a une valeur numérique et une unité, `px` ou `rem` ;
- chaque rôle sémantique a une `$description` ;
- deux tokens différents ne produisent pas le même nom CSS.

À partir du chapitre 15, le validateur vérifie aussi la forme du fichier (dans ce chapitre, pas encore) : un nom avec `.`, `{` ou `}` est une erreur, car il casserait les références ; une clé avec `$` que le standard ne prévoit pas est une "propriété inconnue" ; un token qui a aussi des enfants est une erreur. L'annexe A indique quelles clés du standard le dépôt refuse parce que le build ne les prend pas en charge.

Le script liste tous les problèmes, avec le chemin de chaque token. Le message est celui dont vous avez besoin pour corriger : `color.brand.600: hex #1f6f79 does not match components`.

La vérification des couleurs est la plus utile. Un `hex` écrit à la main peut ne pas correspondre aux composantes : le lecteur du fichier voit une couleur, alors que le CSS, calculé à partir des composantes, en utilise une autre. Et un autre outil, par exemple un plugin Figma qui lit `tokens.json`, pourrait utiliser l'une ou l'autre. Le validateur trouve la différence en une ligne.

### Les composants utilisent-ils des tokens qui existent ?

La faute de frappe la plus fréquente n'est ni dans `tokens.json` ni dans le TypeScript. Elle est dans le CSS des composants, et c'est celle que l'assistant IA fait le plus souvent : `var(--color-action-primay)`. Le navigateur ne signale aucune erreur : il ignore la règle, et le bouton reste sans couleur.

Le script `usage.mjs` lit les fichiers CSS, HTML et JavaScript sous `components/` et vérifie que chaque `var(--…)` est un token. Une variable déclarée dans le composant lui-même est admise. Le message donne le fichier et la ligne :

```text
components/button/button.css:28: --color-action-primay is not a token
```

`check:tokens` l'exécute après la vérification des fichiers générés.

### Le build dans le pipeline

Dans une entreprise, le build ne se lance pas à la main. La même commande s'exécute en intégration continue, à chaque modification :

```bash
npm ci
npm run check
```

`npm run check` exécute `check:tokens` (validation, fichiers générés à jour, variables utilisées par les composants), puis `typecheck`.

Si la commande échoue, la modification n'est pas fusionnée. La vérification est la même que celle que le développeur lance en local, il n'y a donc pas de différence entre son ordinateur et le serveur. Le livre n'ajoute pas de fichier de pipeline, car cela dépend de l'outil que chaque entreprise utilise. La commande, en revanche, est celle-ci.

## Règles pour l'IA

Les règles de ce chapitre entrent dans `CLAUDE.md`, car l'assistant doit les suivre à chaque fois :

- modifier uniquement `tokens/tokens.json` ;
- après la modification, exécuter `npm run build:tokens`, puis `npm run check` ;
- ne jamais modifier `tokens.css` ni `tokens.ts` : ils sont générés. Si une vérification échoue, la correction va dans `tokens.json` ou dans le composant ;
- si un composant a besoin d'un nouveau token, le proposer d'abord ; après confirmation, l'ajouter à `tokens.json` avec la `$description`, et régénérer.

Une règle de `CLAUDE.md` doit être modifiée, pas seulement complétée. Jusqu'au chapitre 5, elle disait de proposer un nouveau token "dans `tokens.json` et `tokens.css` ensemble". Si elle reste, l'assistant a deux instructions qui se contredisent, et tôt ou tard il suit la mauvaise. Quand une instruction devient fausse, il faut la retirer.

Le prompt d'exemple du livre change en conséquence. Au lieu de "changez la couleur du bouton dans le CSS", il devient :

> Le bouton primaire doit être plus foncé. Changez la référence de `semantic.color.action.primary` dans `tokens/tokens.json`, sans toucher aux tokens primitifs, puis régénérez avec `npm run build:tokens` et vérifiez avec `npm run check`. Ne touchez pas aux fichiers générés.

Le prompt dit de changer la référence, pas le token primitif : `color.brand.600` est aussi utilisé par d'autres rôles, et le changer les déplacerait tous. C'est la distinction du chapitre 2, et il vaut la peine de l'écrire dans le prompt.

## Le dépôt après ce chapitre

```text
design-system/chapter-06/
├── package.json       # new, with typescript as the only development dependency
├── tsconfig.json      # new
├── .gitattributes     # new
├── .gitignore         # new: excludes node_modules/
├── tokens/
│   ├── tokens.json    # values unchanged from chapter 5
│   ├── lib.mjs        # new
│   ├── validate.mjs   # new
│   ├── build.mjs      # new
│   ├── usage.mjs      # new
│   ├── example.ts     # new
│   ├── tokens.css     # generated, same 48 variables as chapter 5
│   └── tokens.ts      # generated, new
├── components/        # unchanged from chapter 5
└── docs/              # breakpoint.md: the step for changing a breakpoint now regenerates the files
```

Les composants ne changent pas : ils continuent d'utiliser les variables CSS, qui ont les mêmes noms qu'avant. Un composant écrit au chapitre 3 fonctionne à l'identique sans modification.

## Essayez : du JSON au CSS

Ouvrez un terminal dans le dossier `design-system/chapter-06/`.

1. Exécutez `npm install`, une seule fois : cela installe le compilateur TypeScript.
2. Exécutez `npm run check`. La commande doit dire que les 48 tokens sont valides, que les fichiers générés sont à jour et que les composants n'utilisent que des tokens, et la vérification des types ne doit afficher aucune erreur.
3. Ouvrez `tokens/tokens.json` et cherchez `semantic.color.action.primary`. Changez la référence en `{color.brand.700}`.
4. Exécutez de nouveau `npm run check:tokens`. La commande doit échouer et dire que `tokens.css` et `tokens.ts` ne sont pas à jour.
5. Exécutez `npm run build:tokens`. Les fichiers générés changent.
6. Ouvrez `tokens/tokens.css` et cherchez `--color-action-primary`. Elle vaut maintenant `var(--color-brand-700)`. Remarquez une chose qu'aucun script ne signale : désormais `primary` et `primaryHover` ont la même couleur, et le bouton ne change plus au survol de la souris.
7. Remettez la référence à `{color.brand.600}` et régénérez.

Essayez maintenant trois erreurs, une à la fois, en remettant tout en place à chaque fois :

- Dans `tokens.json`, changez le `hex` de `color.brand.600` en `#1f6f79`, en laissant les `components` inchangés, puis exécutez `npm run build:tokens`. La commande doit signaler `color.brand.600: hex #1f6f79 does not match components`, sans rien générer.
- Dans `components/button/button.css`, écrivez `--color-action-primay` au lieu de `--color-action-primary`, puis exécutez `npm run check:tokens`. La commande doit indiquer le fichier et la ligne de la faute de frappe.
- Dans `tokens/example.ts`, supprimez la ligne `// @ts-expect-error`, puis exécutez `npm run typecheck`. Le compilateur signale la faute de frappe et propose le bon nom.

Enfin, si vous avez encore le dossier du chapitre 5, comparez les variables : triées, elles doivent être identiques. Sous Linux ou macOS, et sous Windows dans Git Bash, qui s'installe avec Git : `diff <(grep -o -- '--[a-z0-9-]*:.*' ../chapter-05/tokens/tokens.css | sort) <(grep -o -- '--[a-z0-9-]*:.*' tokens/tokens.css | sort)` n'affiche rien.

## Questions fréquentes

**Pourquoi ne pas utiliser simplement Style Dictionary ?** Vous le pouvez, et pour un grand projet c'est un bon choix. Dans ce livre, notre propre script montre chaque étape, de la lecture des références à l'écriture du CSS. Quand le projet grandit, la transition est simple : les règles de nommage restent les mêmes.

**Ai-je besoin de `tokens.ts` si j'utilise seulement du CSS ?** Vous en avez besoin quand du code JavaScript ou TypeScript doit lire une valeur, par exemple pour un graphique qui utilise la couleur de la marque, ou un point de rupture à passer à `matchMedia`. Sans ce besoin, le fichier peut rester : il coûte peu, et le type `TokenName` évite les fautes de frappe. Pour le CSS, la vérification équivalente est `usage.mjs`.

**Pourquoi une dépendance, si les scripts n'en ont aucune ?** Parce que seul le compilateur fait la vérification des types, et en écrire un n'a pas de sens. La dépendance est une dépendance de développement : elle ne finit pas dans le code qui arrive au navigateur, et elle sert seulement à `npm run typecheck`. Tout le reste fonctionne même sans `npm install`.

**Puis-je changer les noms des variables ?** Oui, mais c'est une modification qui casse tous les composants qui les utilisent. Le nom vient du chemin DTCG : si vous changez le chemin, vous changez la variable. C'est pourquoi le chapitre 2 disait de bien choisir les noms avant de construire dessus.

**Le type `TokenName` change-t-il si j'ajoute un token ?** Oui, et c'est le comportement voulu : le code qui utilise le nouveau nom compile, celui qui utilise un ancien nom supprimé ne compile pas.

## Récapitulatif

- `tokens.json` est la source de vérité : `tokens.css` et `tokens.ts` sont générés à partir de lui, et ne se modifient pas à la main.
- Le script de build n'a pas de dépendances : il lit le DTCG, résout les références, et écrit le CSS et le TypeScript. La seule dépendance, de développement, est le compilateur TypeScript.
- Le validateur vérifie le JSON avant le build, et `check:tokens` échoue si les fichiers générés ne sont pas à jour ou si un composant utilise une variable qui n'existe pas.
- Le `tokens.css` généré a les mêmes 48 variables qu'au chapitre 5, avec les mêmes valeurs.
- Avec `npm run typecheck`, TypeScript rend impossible l'utilisation d'un nom de token qui n'existe pas. Node, à lui seul, exécute le fichier en retirant les types, sans les vérifier.
- Les règles pour l'IA entrent dans `CLAUDE.md` : modifier `tokens.json`, régénérer, ne pas toucher aux fichiers générés.

Au chapitre suivant, les tokens deviennent le thème de Tailwind, généré à partir du même `tokens.json`. Les composants typés arrivent au chapitre 8, avec React.

## Erreurs courantes

**Modifier le CSS généré.** Cela semble plus rapide, mais le build suivant efface la modification, et personne ne s'en aperçoit jusqu'à ce que la valeur redevienne l'ancienne. Modifiez toujours `tokens.json`.

**Un `hex` qui ne correspond pas aux composantes.** Le CSS est généré à partir des composantes, alors que le lecteur du fichier regarde le `hex`. S'ils ne correspondent pas, deux parties du système disent des choses différentes. Le validateur le signale.

**Une faute de frappe dans une variable CSS.** `var(--color-action-primay)` ne donne aucune erreur dans le navigateur : la règle disparaît en silence. `check:tokens` la trouve dans les composants ; pour les pages écrites hors de `components/`, il faut étendre la vérification à elles aussi.

**Une référence qui pointe vers le mauvais token.** `{color.brand.700}` au lieu de `{color.brand.600}` passe la validation, car la référence existe. C'est pourquoi un contrôle visuel reste nécessaire, même avec tous les scripts au vert.

**Oublier le build avant le commit.** Le `check` dans le pipeline le signale, mais il vaut mieux s'en apercevoir plus tôt : exécutez `npm run build:tokens` en local.

**Ajouter un rôle sémantique sans `$description`.** Le validateur le refuse. Ce n'est pas un caprice : sans description, le token ne dit pas où il s'utilise, et l'assistant IA l'utilisera là où il semble convenir.

## Questions de révision

- [ ] `tokens.json` est le seul fichier écrit à la main parmi les fichiers des tokens.
- [ ] `npm run check` passe : tokens valides, fichiers générés à jour, composants qui n'utilisent que des tokens, types corrects.
- [ ] Aucun `hex` ne contredit ses `components`.
- [ ] Chaque rôle sémantique a une `$description`.
- [ ] `CLAUDE.md` dit de ne pas modifier `tokens.css` et `tokens.ts`, et ne contient plus la règle de mettre à jour `tokens.css` à la main.
- [ ] Les fichiers générés ont des fins de ligne Unix (`.gitattributes`).
- [ ] Les composants utilisent toujours les mêmes variables CSS qu'au chapitre 5.

## Exercice

Le bouton `button--danger` utilise `text.onAction`, c'est-à-dire le blanc, pour son texte. Aujourd'hui cela convient, mais au chapitre 14, avec le thème sombre, le texte sur le rouge et le texte sur le bleu canard pourraient devoir être différents. Préparez le rôle : ajoutez un token `semantic.color.text.onDanger` qui utilise `{color.white}`, avec une `$description` qui dit où il s'utilise et pourquoi il ne coïncide pas avec `onAction`. Ensuite :

1. exécutez `npm run build:tokens`, et vérifiez que `tokens.css` contient `--color-text-on-danger` ;
2. essayez d'écrire un token qui pointe vers `{color.brand.999}`, et vérifiez que le validateur le signale ;
3. dans `tokens/example.ts`, ajoutez une ligne qui utilise `cssVar['semantic.color.text.onDanger']`, et vérifiez avec `npm run typecheck` que le type l'accepte ;
4. utilisez `--color-text-on-danger` dans le CSS de `button--danger`, et vérifiez avec `npm run check:tokens` que le nom est correct.

Un nouveau rôle avec la même valeur qu'un autre n'est pas un doublon si les deux servent à des choses différentes : la `$description` est l'endroit où le dire.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve dans l'annexe D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
