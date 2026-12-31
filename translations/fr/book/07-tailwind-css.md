<!--
Niveau : intermédiaire
Dépendances : chapitres 5 et 6
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 7 : Tailwind CSS

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez relier Tailwind aux tokens avec un thème généré, et décider quand utiliser les classes utilitaires et quand utiliser les composants.

Tailwind CSS est la bibliothèque de classes utilitaires la plus répandue, et les assistants d'IA la connaissent très bien. C'est justement pour cela qu'il faut la guider. Sans thème, un assistant qui écrit `bg-blue-500` et `p-4` produit des interfaces avec les couleurs et les espacements par défaut de Tailwind, pas ceux du système. C'est le problème du chapitre 1, encore une fois, sous une forme plus rapide.

Ce chapitre relie Tailwind aux tokens. Le thème ne s'écrit pas à la main : le build du chapitre 6 le génère, et Tailwind lit les noms des tokens comme des noms d'utilitaires.

Version du design system : `design-system/chapter-07/`.

## Ce qu'est Tailwind

Tailwind ne fournit pas de composants. Il fournit des classes utilitaires, une par propriété CSS :

```html
<p class="mt-md text-sm text-text-secondary">Supporting text.</p>
```

Chaque classe ne fait qu'une chose : `mt-md` définit une marge, `text-sm` une taille de police, `text-text-secondary` une couleur. Aux chapitres 3 et 4, nous avons utilisé des classes de composant, `button button--primary`, qui cachent le style derrière un nom. Les utilitaires le montrent directement dans le balisage (markup).

Un utilitaire se lit ainsi :

- la première partie nomme la propriété : `m` pour la marge (margin), `p` pour le padding, `gap` pour l'espace entre les enfants, `rounded` pour les coins, `bg` pour le fond, `text` pour la couleur ou la taille du texte ;
- la deuxième partie nomme la valeur, et le thème décide quelles valeurs existent : `mt-md` utilise `--spacing-md`, `mt-lg` utilise `--spacing-lg`, `mt-7` n'existe pas dans le système ;
- le signe moins inverse la valeur : `-mt-xs` remonte l'élément de 4 px ;
- les préfixes de variante changent le moment où la classe s'applique : `hover:`, `md:`, `@md:`, `focus-visible:`.

Une page est donc une liste de classes, chacune avec une seule responsabilité. Pour changer l'aspect d'un élément, on change ses classes, dans le balisage, sans ouvrir de fichier CSS. C'est l'avantage pour qui écrit le code, et aussi pour l'IA : le balisage dit tout ce que fait l'élément.

Le coût, c'est la longueur du balisage. Un élément avec dix utilitaires a dix noms à lire. C'est pourquoi le chapitre indique quand utiliser un composant plutôt qu'une longue suite d'utilitaires.

Les deux approches ne s'excluent pas, et le chapitre les compare à la fin. Ici, la question est autre : pourquoi l'IA aime les utilitaires, et pourquoi, sans thème, ils deviennent un problème. Les utilitaires de Tailwind s'écrivent de façon simple et répétitive, donc un modèle les produit bien. Mais les noms par défaut (`blue-500`, `gray-200`, `p-4`) ne sont pas ceux du système. Une interface construite avec ces noms fonctionne, et ne ressemble pas au design system.

## Comment fonctionne Tailwind

Tailwind n'est pas une bibliothèque de styles tout prêts à inclure. C'est un compilateur : il lit vos fichiers, trouve les classes que vous utilisez, et écrit un fichier CSS qui ne contient que celles-là. Pour le comprendre, il faut regarder quatre aspects : l'analyse des fichiers, la génération, le thème sous forme de variables et les couches.

![Quatre étapes à la suite : pages et composants, analyse, génération et dist/app.css. theme.css, généré à partir des tokens, alimente la génération par en dessous](images/07-01-tailwind-pipeline.svg)

*Figure 7.1 : des classes écrites dans le balisage à `dist/app.css`, avec le thème généré à partir des tokens.*

### 1. L'analyse

Tailwind cherche dans les fichiers indiqués avec `@source` (et, par défaut, dans le projet) chaque chaîne qui ressemble à une classe. Il n'exécute ni le HTML ni le JavaScript : c'est une recherche de texte. Il en découle deux conséquences :

- une classe construite à l'exécution, comme `'text-' + color`, n'est pas trouvée : Tailwind voit `text-` et ne sait pas quelle couleur ce sera. Les classes doivent être écrites en entier, dans un fichier JavaScript ou TypeScript aussi ;
- un commentaire ou une chaîne qui contient `p-4` est trouvé quand même. L'analyse ne distingue pas le balisage du texte.

Quand la classe dépend d'une donnée, la forme sûre est une table de correspondance avec les classes complètes, que l'analyse trouve :

```ts
const textColor = {
  shipped: 'text-text-default',
  late: 'text-text-danger',
} as const;

<span className={textColor[status]}>…</span>
```

Tailwind a aussi la directive `@source inline()`, qui liste, dans le CSS, des classes à générer dans tous les cas : avec la table, elle n'est pas nécessaire, parce que les classes sont déjà écrites dans le code. La vérification des classes décrite plus loin dans ce chapitre, en revanche, ne lit que les attributs `class` et `className` : les valeurs d'une table sont vérifiées par la revue, pas par le script.

### 2. La génération

Pour chaque chaîne trouvée, Tailwind vérifie si elle correspond à un utilitaire et à une valeur existante. Si oui, il écrit la règle CSS. Sinon, il n'écrit rien. Le `dist/app.css` du dépôt contient `.bg-action-primary` et `.bg-surface-subtle`, parce que ces valeurs existent dans le thème. Il ne contient pas `.bg-blue-500` : la valeur n'existe pas, et la classe ne génère rien. Une faute de frappe ne casse pas le build : la règle manque, tout simplement, et l'élément n'a pas de style.

### 3. Le thème sous forme de variables

Le bloc `@theme` ne génère pas seulement des utilitaires : il écrit aussi des variables CSS dans la couche `theme`, dans `:root` :

```css
@layer theme {
  :root, :host {
    --color-action-primary: #1f6f78;
  }
}
```

`:host` est la racine d'un composant avec Shadow DOM : Tailwind l'ajoute pour que les variables s'y appliquent aussi.

L'utilitaire `bg-action-primary` devient une règle qui lit cette variable :

```css
.bg-action-primary {
  background-color: var(--color-action-primary);
}
```

La valeur n'est pas copiée dans la règle : la règle pointe vers la variable. C'est pourquoi le thème peut être changé dans un contexte, par exemple dans un bloc `[data-theme="dark"]`, sans recompiler le CSS. Le thème et les utilitaires restent un seul système.

### 4. Les couches

Tailwind 4 déclare l'ordre des couches (layers) au début du CSS compilé :

```css
@layer properties;
@layer theme, base, components, utilities;
```

La couche `properties` ne contient que des valeurs de repli pour quelques variables internes de Tailwind, et elle ne nous concerne pas ici. Les quatre autres sont celles qui comptent :

- `theme` contient les variables ;
- `base` contient le reset (preflight) : il supprime les marges et le padding, définit `box-sizing: border-box`, et c'est la raison pour laquelle un `<h1>` n'a plus sa marge par défaut ;
- `components` est disponible pour le CSS de composant que vous voulez garder dans une couche ;
- `utilities` contient les classes comme `.p-md`.

![Cinq bandes de priorité : en haut le CSS hors de toute couche, comme tokens.css et button.css, qui l'emporte sur toutes les couches ; en dessous utilities, components, base et theme](images/07-02-layer-cascade.svg)

*Figure 7.2 : les bandes de priorité de la cascade, du CSS hors de toute couche, qui l'emporte sur toutes, à la couche `theme`.*

Quand deux règles s'opposent sur le même élément, celle de la couche qui vient plus loin dans l'ordre l'emporte. C'est pourquoi `utilities` l'emporte sur `base` : `p-md` gagne sur le reset.

Attention à un cas qui existe déjà dans le système du livre. Le CSS qui n'est dans aucune couche, comme `components/button/button.css` et `tokens/tokens.css`, l'emporte sur **toutes** les couches, selon la règle de la spécification CSS. Si `.button` a un padding et que vous ajoutez `p-md` au bouton, c'est le padding du composant qui gagne, pas l'utilitaire. Ce n'est pas un défaut à corriger dans Tailwind : c'est la conséquence d'avoir deux systèmes de style. C'est pourquoi le chapitre conseille d'utiliser les utilitaires pour la mise en page autour du composant, et de ne pas écraser le padding du composant avec un utilitaire.

### Les variantes

Un préfixe comme `hover:` ou `md:` ne change pas la classe : il change la règle que Tailwind écrit. Voici quelques cas, tirés du CSS compilé :

```css
/* hover:bg-action-primary-hover, only where a pointer exists */
@media (hover: hover) {
  .hover\:bg-action-primary-hover:hover {
    background-color: var(--color-action-primary-hover);
  }
}

/* md:p-xl */
@media (width >= 48rem) {
  .md\:p-xl {
    padding: var(--spacing-xl);
  }
}

/* @md:text-md, inside a container with @container */
@container (width >= 48rem) {
  .\@md\:text-md {
    font-size: var(--text-md);
  }
}
```

La variante `hover:` est enveloppée dans `@media (hover: hover)` : sur un téléphone, où il n'y a pas de pointeur, l'effet ne s'applique pas, et il ne reste pas "bloqué" après un appui du doigt. Le composant `button` du chapitre 3 ne le fait pas ; c'est une différence à connaître.

Les variantes sont donc de trois sortes : un état (`hover:`, `focus-visible:`, `disabled:`), un attribut ARIA (`aria-invalid:`, qui lit l'attribut `aria-invalid="true"`), ou un point de rupture (`md:` pour la fenêtre, `@md:` pour le conteneur). Tailwind les combine, et leur ordre dans le CSS est fixe : un `hover:` l'emporte sur un utilitaire de base.

### L'ordre dans le balisage ne compte pas

Si un élément a deux classes qui définissent la même propriété, comme `p-md p-lg`, c'est celle que Tailwind écrit plus loin dans le CSS qui gagne. Ce n'est pas celle écrite en dernier dans l'attribut `class`. L'ordre dans le CSS dépend de la propriété et de la valeur, pas du balisage. C'est une erreur courante : qui écrit `p-lg p-md` pense que `p-md` s'applique, et en réalité le résultat dépend du CSS compilé. La règle est simple : ne mettez pas deux utilitaires sur la même propriété. Si vous avez besoin des deux, utilisez une seule classe avec la bonne variante.

## Installation

Ce livre utilise Tailwind 4 avec sa CLI. Aucun bundler n'est nécessaire : un fichier d'entrée et une commande suffisent.

```bash
npm install -D tailwindcss @tailwindcss/cli
```

Le fichier d'entrée est `styles/app.css` :

```css
@import "tailwindcss";
@import "../tokens/theme.css";

@source "../examples";
@source "../components";
```

Quatre lignes, avec deux différences par rapport à Tailwind 3.

La première ligne, `@import "tailwindcss"`, apporte trois choses : le thème par défaut (des variables pour les couleurs, les espacements, les polices, les ombres et bien plus), le reset et les utilitaires. Le thème par défaut est vidé à l'étape suivante ; le reset reste, parce que tous les éléments en ont besoin.

La deuxième ligne, `@import "../tokens/theme.css"`, ajoute le thème du système. Elle vient après le thème par défaut : sa première instruction le vide, et le reste le remplace par les tokens.

Les lignes `@source` disent où chercher les classes. Tailwind ne génère que les utilitaires qu'il trouve dans ces fichiers : tout le reste ne va pas dans le CSS final. C'est le deuxième point de la section "Comment fonctionne Tailwind".

Les deux différences avec Tailwind 3 sont les suivantes. La configuration ne se trouve pas dans un fichier JavaScript, `tailwind.config.js`, mais dans le CSS, dans `@theme`. Et le fichier d'entrée est un fichier CSS ordinaire, qui peut importer d'autres fichiers CSS.

La commande de build est :

```bash
npm run build:css
```

Elle produit `dist/app.css`. Le dossier `dist/` n'est pas enregistré dans le dépôt : il est généré.

> Le livre aurait pu utiliser Vite, qui est la façon la plus courante d'intégrer Tailwind dans un projet avec un framework. Pour un chapitre sur le thème, la CLI suffit et a moins de choses à apprendre. Vite arrive quand le projet a un bundler, par exemple avec les composants React.

## Le thème généré à partir des tokens

Dans `@theme`, Tailwind lit des variables au nom particulier. Le préfixe décide quel utilitaire l'utilise :

| Variable du thème | Utilitaire |
|---|---|
| `--color-*` | `bg-*`, `text-*`, `border-*` |
| `--spacing-*` | `p-*`, `m-*`, `gap-*`, `min-h-*` |
| `--radius-*` | `rounded-*` |
| `--text-*` | `text-*` (taille de police) |
| `--font-*` | `font-*` (famille) |
| `--font-weight-*` | `font-*` (graisse) |
| `--leading-*` | `leading-*` |
| `--breakpoint-*` | `md:`, `lg:` (media query) |
| `--container-*` | `max-w-*`, `min-w-*`, `@md:` (conteneurs) |

*Tableau 7.1 : préfixes des variables du thème et utilitaires correspondants.*

Le fichier `tokens/theme.css` est une troisième sortie du build du chapitre 6, à côté de `tokens.css` et de `tokens.ts`. Chaque token devient une variable du thème avec le bon nom, selon la table de correspondance que le script applique :

| Token dans `tokens.json` | Variable du thème | Utilitaire |
|---|---|---|
| `semantic.color.action.primary` | `--color-action-primary` | `bg-action-primary` |
| `space.md` | `--spacing-md` | `p-md` |
| `radius.md` | `--radius-md` | `rounded-md` |
| `typography.fontSize.md` | `--text-md` | `text-md` |
| `typography.fontFamily.sans` | `--font-sans` | `font-sans` |
| `typography.fontWeight.medium` | `--font-weight-medium` | `font-medium` |
| `typography.lineHeight.body` | `--leading-body` | `leading-body` |
| `layout.breakpoint.md` | `--breakpoint-md` et `--container-md` | `md:`, `@md:` |
| `layout.column.min` | `--container-column-min` | `min-w-column-min` |
| `target.min` | `--spacing-target-min` | `min-h-target-min` |

*Tableau 7.2 : des tokens aux variables du thème et aux utilitaires.*

![Trois exemples de correspondance : le token semantic.color.action.primary devient la variable --color-action-primary et l'utilitaire bg-action-primary ; space.md devient --spacing-md et p-md ; layout.breakpoint.md devient --breakpoint-md et --container-md, utilisées par md: et @md:](images/07-03-token-theme-utility.svg)

*Figure 7.3 : du token à la variable du thème et à l'utilitaire, en trois exemples.*

Deux choix du tableau méritent une explication.

**Uniquement les tokens sémantiques.** Le thème contient `color.action.primary` (le token sémantique), pas `color.brand.600` (le token primitif). Le script exclut les tokens primitifs : un utilitaire `bg-brand-600` n'existe pas, parce que le nom du primitif n'est pas dans le thème. C'est la règle du chapitre 2, désormais imposée par le build.

**Les points de rupture valent aussi pour les conteneurs.** Le chapitre 5 a défini `sm`, `md` et `lg` pour la page. Tailwind les utilise pour `md:` (la fenêtre) et pour `@md:` (le conteneur). Le script écrit la même valeur dans les deux espaces de noms (namespaces) : ainsi, le système a une seule échelle de largeurs, et une interface qui change à 48rem change au même point dans la page et dans un conteneur. L'échelle unique est pensée pour la page. Pour un conteneur, 48rem, c'est grand : une carte dans une colonne latérale n'y arrive jamais, et le point de rupture utile est souvent `@sm:`. Un composant qui a besoin d'un point de rupture à lui l'écrit dans son propre CSS, comme le dit le chapitre 5.

Ce choix a un prix, et il faut le dire à l'IA. Dans Tailwind standard, `@md:` se déclenche à 28rem ; ici, à 48rem.

Avec les largeurs, la surprise est plus grande. `max-w-md` ne vaut ni 28rem ni 48rem, mais 16px : pour les utilitaires de dimension, Tailwind cherche d'abord le nom dans l'échelle d'espacement, et `md` y existe déjà (`--spacing-md`). Il en va de même pour `max-w-sm`, `w-lg`, `min-w-xs`. Un assistant qui écrit `max-w-md` pour un formulaire étroit obtient une colonne large d'un doigt, sans aucune erreur. Pour utiliser une largeur de l'échelle des conteneurs, on écrit la variable : `max-w-(--container-md)`. Le lint signale les utilitaires de dimension avec des noms d'espacement, et la règle est dans `CLAUDE.md` et dans `docs/breakpoint.md`. Les points de rupture écrits dans le CSS d'un composant, comme le dit le chapitre 5, restent où ils sont : `@md:` sert aux pages qui composent les composants avec des utilitaires.

**Tous les tokens n'entrent pas.** `layout.list.max` est la hauteur maximale de la liste de la combo box. Dans l'espace de noms `--container-*`, il deviendrait une largeur, `max-w-list-max` : le script l'exclut. `layout.column.min` entre, sous la forme `min-w-column-min`, parce que c'est vraiment une largeur.

### Retirer le thème par défaut

Tailwind arrive avec un thème complet : couleurs, espacements, rayons, ombres, largeurs, mais aussi graisses de police, interlettrage, flous, animations. S'il reste, `bg-blue-500` compile, et l'IA l'utilisera. Le thème généré le vide entièrement avant d'ajouter les tokens du système :

```css
@theme {
  --*: initial;

  --color-action-primary: #1f6f78;
  /* ...the rest of the tokens... */
}
```

La première ligne vide tout le thème par défaut, et la seconde partie le remplit uniquement avec les tokens.

Vider un espace de noms à la fois (`--color-*: initial`, `--font-*: initial`, et ainsi de suite) semble équivalent, mais ne l'est pas : avec neuf espaces de noms vidés, `font-bold`, `tracking-wide`, `drop-shadow-md`, `blur-sm` et `animate-spin` compilaient encore. `--font-*` ne couvre pas `--font-weight-*`, et les ombres intérieures, les flous et les animations ont leurs propres espaces de noms. La liste est longue et change d'une version de Tailwind à l'autre : `--*: initial` ne dépend pas de la liste.

On vérifie le résultat dans le CSS compilé : il n'y a aucune couleur au format `oklch`, qui est le format de la palette par défaut de Tailwind 4, et `shadow-sm` ou `font-bold` ne génèrent rien. (`oklab` apparaît une fois : c'est la couleur des placeholders dans le reset, pas la palette.)

Les utilitaires qui ne lisent pas le thème restent : `flex`, `items-center`, `rounded-full`, `cursor-pointer`, `outline-offset-2`. Ils n'ont pas de valeurs à choisir, donc ils ne peuvent pas faire sortir du système.

Un détail sur les points de rupture. La valeur par défaut de `sm` est 40rem ; celle du système est 30rem. `md` et `lg` correspondent aux valeurs par défaut (48rem et 64rem). On les écrit quand même, parce que le système doit déclarer lui-même tous ses points de rupture.

### Le thème ne contient pas de références

`tokens.css` utilise `var(--color-brand-600)` pour les références, parce que le navigateur les résout. Le thème pourrait faire de même, parce que `@theme` accepte `var()`. Mais les tokens primitifs ne sont pas dans le thème : `var(--color-brand-600)` ne fonctionnerait que dans les pages qui chargent aussi `tokens.css`, et ailleurs la couleur disparaîtrait. C'est pourquoi `theme.css` contient des valeurs finales, comme `#1f6f78`, calculées par la même fonction de lecture que `tokens.ts`. Les versions ne peuvent pas diverger, parce que `npm run check:tokens` compare `tokens.css`, `tokens.ts` et `theme.css` avec `tokens.json`.

Il y a une conséquence à connaître. Une page qui charge à la fois le CSS de Tailwind et `tokens.css`, comme la page de connexion, a deux définitions de `--color-action-primary` : celle du thème, dans la couche `theme`, et celle de `tokens.css`, hors des couches. C'est la seconde qui gagne, selon la règle des couches de la section sur les couches. Les deux donnent toujours la même couleur : le build les écrit à partir du même `tokens.json`, et `npm run check:tokens` échoue si elles divergent. C'est une raison de plus pour ne modifier ni l'une ni l'autre à la main.

### Deux noms pour le même token

Certains tokens ont deux noms de variable : un dans `tokens.css` et un dans le thème.

| Token | Dans `tokens.css` (composants) | Dans le thème (utilitaires) |
|---|---|---|
| `space.md` | `--space-md` | `--spacing-md` |
| `typography.fontSize.md` | `--font-size-md` | `--text-md` |
| `typography.lineHeight.body` | `--line-height-body` | `--leading-body` |

*Tableau 7.3 : tokens avec un nom différent dans `tokens.css` et dans le thème.*

C'est Tailwind qui impose les noms du thème : le préfixe décide quel utilitaire les utilise. Le CSS des composants utilise toujours les noms de `tokens.css`, parce que les composants fonctionnent aussi sans Tailwind. Un composant qui écrit `var(--spacing-md)` ne fonctionne que dans les pages qui chargent Tailwind ; `npm run check:tokens` le signale, parce que `--spacing-md` n'est pas une variable de `tokens.css`. La règle est aussi dans `CLAUDE.md`.

## Responsive

Le chapitre 5 a placé les points de rupture de page dans `docs/breakpoint.md`. Avec le thème, les classes responsive utilisent ces points de rupture :

```html
<main class="mx-auto flex min-h-screen max-w-(--container-sm) flex-col justify-center p-lg md:p-xl">
```

`md:p-xl` s'applique à partir de 48rem, comme le point de rupture `md` du chapitre 5. `max-w-(--container-sm)` limite la page à 30rem, le point de rupture `sm`. Les parenthèses transmettent à Tailwind le nom d'une variable du thème : la valeur reste le token, et le lint l'accepte. Les crochets, eux, contiennent une valeur écrite à la main. La limite du chapitre 5 était qu'une variable CSS ne fonctionne pas dans `@media`. Tailwind résout le problème au moment du build : `md:` est transformé en media query avec la valeur numérique.

Pour les composants, Tailwind 4 utilise les container queries. La variante `@md:` regarde la largeur du conteneur, pas celle de la fenêtre :

```html
<div class="@container rounded-md border border-border-default p-md">
  <p class="text-sm text-text-secondary @md:text-md">Text that changes with the width of the container.</p>
</div>
```

Le conteneur doit déclarer `@container`. Le texte change quand le conteneur dépasse 48rem, même si la fenêtre est plus étroite. C'est le choix du chapitre 5 : le composant décide selon l'espace dont il dispose, la page selon la fenêtre.

## Utilitaires ou classes de composant ?

Il y a trois approches :

1. **Uniquement des utilitaires** : chaque élément porte ses propres classes, dans le balisage.
2. **Des classes de composant avec `@apply`** : le CSS du composant appelle les utilitaires, et le balisage reste simple.
3. **Un usage mixte** : les utilitaires pour la mise en page et la composition de la page, les composants pour tout ce qui a des états et des variantes.

Le livre choisit la troisième. Les utilitaires servent à disposer les éléments : marges, colonnes, alignements. Les composants servent à ce qui a des états et des variantes : un bouton a `primary`, `danger`, `hover`, `focus-visible`, `disabled`. Les écrire uniquement avec des utilitaires, c'est répéter la même liste de classes dans chaque bouton de la page, et changer le bouton devient une modification à cent endroits.

La deuxième approche, `@apply`, est écartée pour une raison précise : les composants doivent aussi fonctionner sans Tailwind, avec seulement `tokens.css`, comme dans la page de connexion. Un CSS de composant écrit avec `@apply` n'existe qu'une fois compilé par Tailwind. Les composants React du chapitre 8 utilisent les mêmes classes, donc le choix vaut aussi pour eux.

Voici le bouton du chapitre 3, avec Tailwind. Le même aspect, avec les utilitaires du thème :

```html
<button type="button"
  class="inline-flex min-h-target-min items-center justify-center gap-sm
         rounded-md border border-transparent bg-action-primary px-md py-sm
         font-sans text-md leading-body font-medium text-text-on-action cursor-pointer
         hover:bg-action-primary-hover
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
         disabled:cursor-not-allowed disabled:border-border-default
         disabled:bg-surface-subtle disabled:text-text-muted">
  Save
</button>
```

![Bouton avant et après : à gauche deux classes de composant, à droite vingt-cinq utilitaires répartis sur douze lignes, avec le même bouton Save](images/07-04-button-before-after.svg)

*Figure 7.4 : le même bouton avec deux classes de composant et avec vingt-cinq utilitaires.*

Cela fait vingt-cinq classes, contre deux pour le composant. Il est facile d'en écrire moins et de croire avoir le même bouton. Avec dix-sept classes, il semble identique, mais seulement à l'état normal : il manque la police et la hauteur de ligne, ainsi que le curseur (le reset de Tailwind le remet à la valeur par défaut), l'espace entre le contour de focus et la bordure, et l'état désactivé. Et le raccourci le plus courant pour l'état désactivé, `disabled:opacity-50`, n'est pas celui du composant : il rend semi-transparent le blanc sur bleu canard, au lieu d'utiliser les trois couleurs du système. Chaque détail que le composant a déjà décidé doit être redit avec les utilitaires, et en oublier un ne donne aucune erreur.

Le fichier `examples/button-tailwind.html` montre le bouton normal et le bouton désactivé. Pour un bouton unique, c'est acceptable. Pour un système avec des centaines de boutons, le composant l'emporte : c'est un seul endroit à modifier, et aucun détail à retenir.

### États et variantes

Les variantes de Tailwind couvrent les états du chapitre 3 :

- `hover:` pour le pointeur au-dessus de l'élément ;
- `focus-visible:` pour le focus clavier, comme dans le composant ;
- `disabled:` pour les contrôles désactivés ;
- `aria-invalid:` pour les champs en erreur, lié à l'attribut `aria-invalid="true"` du chapitre 3.

Les quatre apparaissent dans le CSS compilé. Le focus visible ne doit jamais être supprimé : `focus-visible:outline-2 focus-visible:outline-focus` utilise la couleur de focus du système, donc il reste reconnaissable dans chaque thème.

## Les valeurs arbitraires

Tailwind permet d'écrire une valeur directement dans la classe, entre crochets :

```html
<button class="bg-[#1f6f78] p-[13px]">Save</button>
```

C'est pratique, et c'est la première erreur que fait un assistant d'IA. La valeur `#1f6f78` est la couleur du token, mais elle n'est pas reliée au token : si le token change, le bouton reste tel quel. `p-[13px]` n'est même pas sur l'échelle du système.

Il en va de même pour les espacements numériques : `p-4` et `gap-2` sont des valeurs de l'échelle par défaut de Tailwind, pas celles du système. Avec le thème, `p-4` n'apparaît pas dans le CSS compilé : l'échelle numérique passe par les espaces de noms d'espacement, que nous avons vidés. La vérification reste comme deuxième ligne de défense : si quelqu'un rétablit l'échelle, la règle sur le texte des classes continue de s'appliquer. Le système utilise les noms des tokens, `p-md` et `gap-sm`.

La vérification se trouve dans `styles/lint.mjs`. Elle lit les classes des fichiers HTML et JavaScript de `examples/` et de `components/`, écrites sous la forme `class="…"`, `class='…'` ou `className`, et signale quatre choses :

- toute classe avec un crochet, c'est-à-dire une valeur arbitraire ;
- toute valeur de l'échelle numérique (`p-4`, `gap-2`, `w-8`, `top-2`) ;
- toute dimension avec un nom d'espacement (`max-w-md`, `w-sm`), qui ne fait que quelques pixels ;
- toute classe qui n'existe pas : ce n'est ni un utilitaire généré dans `dist/app.css` ni une classe d'un composant.

La quatrième règle est la plus importante. Tailwind ignore en silence une classe qu'il ne connaît pas : `bg-blue-500`, `shadow-sm` ou une faute de frappe comme `bg-action-primay` ne donnent aucune erreur, et l'élément reste sans style. La vérification compare chaque classe avec le CSS compilé, donc elle les trouve toutes. C'est pourquoi `npm run lint:css` exécute d'abord `build:css`.

La vérification donne un message par problème, avec le fichier et la ligne :

```text
examples/login-page.html:16: "shadow-sm" — class that exists neither in the theme nor in the components
```

`shadow-sm` est l'erreur la plus facile à laisser passer : elle apparaît dans presque tous les exemples de Tailwind, donc un assistant l'écrit souvent, et sur la page elle ne donne aucun signe. Une vérification qui ne regarderait que les crochets et les nombres la laisserait passer.

![Vérification des utilitaires : à gauche trois classes refusées, bg-[#1f6f78], p-4 et gap-2 ; à droite les équivalents admis, bg-action-primary, p-md et gap-sm](images/07-05-utility-lint.svg)

*Figure 7.5 : trois classes que la vérification refuse et leurs équivalents avec les noms des tokens.*

La vérification ne remplace pas la revue. Elle ne sait pas si une classe est juste dans son contexte : `p-md` passe, mais ce peut être le mauvais espacement pour cette ligne. Elle garantit seulement que la classe appartient au système.

## Règles pour l'IA

Les règles vont dans `CLAUDE.md`, parce que l'assistant doit les suivre à chaque fois :

- utiliser uniquement les utilitaires du thème : `bg-action-primary`, `text-text-danger`, `p-md`, `text-md` ;
- ne pas écrire de valeurs arbitraires (`bg-[...]`, `p-[...]`) ni d'espacements numériques (`p-4`, `gap-2`) ;
- après avoir modifié une page, exécuter `npm run lint:css`, qui compile le CSS et vérifie les classes ;
- pour les boutons et les champs, utiliser les composants, pas les utilitaires ;
- `@md:` utilise le point de rupture du système, 48rem ; pour une largeur de conteneur, écrire `max-w-(--container-md)`, jamais `max-w-md`, qui vaut 16px ;
- dans le CSS des composants, utiliser les noms de `tokens.css` (`--space-md`), pas ceux du thème (`--spacing-md`).

Le prompt d'exemple change en conséquence :

> Créez une page de connexion. Utilisez le composant `button` (variante `primary`) pour l'envoi. Pour tout le reste, utilisez uniquement les utilitaires du thème de `design-system/chapter-07/` (par ex. `p-md`, `bg-surface-subtle`, `text-text-secondary`). N'écrivez pas de valeurs arbitraires, d'espacements numériques ni de classes de la palette par défaut.

Le prompt ne demande pas de "faire joli" : il demande d'utiliser les noms du système. C'est la différence entre une interface qui ressemble au design system et une interface qui est le design system.

## Le dépôt après ce chapitre

```text
design-system/chapter-07/
├── package.json        # scripts: build:tokens, check:tokens, build:css, lint:css, typecheck, check
├── tsconfig.json
├── styles/
│   ├── app.css         # Tailwind entry point: @import and @source
│   └── lint.mjs        # class check: they exist, no arbitrary values
├── tokens/
│   ├── tokens.json     # source of truth, values unchanged from chapter 6
│   ├── build.mjs       # generates tokens.css, tokens.ts, and theme.css
│   ├── theme.css       # new, generated for @theme
│   └── ...
├── examples/
│   ├── login-page.html        # layout with utilities, fields and button as components
│   └── button-tailwind.html   # button, container, and field with utilities only
├── components/         # unchanged from chapter 6
├── dist/               # generated by build:css, not in the repository
└── docs/               # usage rules and breakpoints updated for Tailwind
```

Les composants ne changent pas. Ils continuent d'utiliser `tokens.css` avec les mêmes variables, et ils fonctionnent aussi sans Tailwind. Une page qui utilise Tailwind et les composants ensemble charge `dist/app.css`, puis `tokens.css` et les fichiers CSS des composants, comme la page de connexion.

## Essayez

Ouvrez un terminal dans le dossier `design-system/chapter-07/`.

1. Exécutez `npm install`, puis `npm run build:css`. `dist/app.css` doit apparaître.
2. Cherchez `.bg-action-primary` dans `dist/app.css`. La règle doit utiliser `var(--color-action-primary)`.
3. Cherchez `oklch` : il ne doit pas apparaître. S'il apparaît, la palette par défaut est encore dans le thème. Cherchez aussi `@layer` : parmi les premières lignes du fichier, vous devez trouver `@layer theme, base, components, utilities;`.
4. Exécutez `npm run lint:css`. Il doit indiquer que toutes les classes existent.
5. Dans `examples/login-page.html`, remplacez `p-lg` par `p-4` et relancez `npm run lint:css`. Il doit signaler la ligne.
6. Remplacez maintenant `p-4` par `shadow-sm p-lg`. La vérification signale `shadow-sm` : ce n'est ni une valeur arbitraire ni un nombre, mais la classe n'existe pas dans le thème.
7. Rétablissez la classe et relancez la vérification : elle doit passer.
8. Ouvrez `examples/button-tailwind.html` dans le navigateur et appuyez sur Tab pour parcourir les deux boutons : le premier montre le contour de focus détaché de la bordure, le second est désactivé et ne reçoit pas le focus.

Ensuite, modifiez un token. Dans `tokens/tokens.json`, passez `semantic.color.action.primary` à `{color.brand.700}`, régénérez avec `npm run build:tokens`, relancez `npm run build:css`, et vérifiez que dans `dist/app.css` la variable `--color-action-primary` a la nouvelle valeur (la règle `.bg-action-primary` ne change pas). Rétablissez la valeur d'origine.

## Questions fréquentes

**Pourquoi ne pas garder la palette par défaut et utiliser seulement les noms du système ?** Parce que l'IA l'utiliserait. Un modèle qui voit `blue-500` dans tous ses exemples l'écrit, même s'il n'existe pas dans le projet. La retirer rend l'erreur impossible.

**Le thème doit-il contenir tous les tokens ?** Non. N'entrent que les tokens qui deviennent des utilitaires : couleurs sémantiques, espacements, rayons, polices, points de rupture. `layout.column.min` est dans `--container-*`, parce que c'est une largeur. `layout.list.max` reste dehors : c'est une hauteur, et l'espace de noms des conteneurs la transformerait en largeur. Les tokens primitifs restent dehors par choix. Tous restent dans `tokens.css`.

**Puis-je ajouter un utilitaire que le système n'a pas ?** Pas dans le code d'un composant ou d'une page. Le token doit être ajouté à `tokens.json`, avec sa `$description`, après la confirmation prévue par le chapitre 2 et par `CLAUDE.md`.

**Qu'est-ce qui change si je passe à Vite ?** Le thème ne change pas : `theme.css` reste le même, et `app.css` reçoit seulement des lignes `@source` pour les nouveaux dossiers à lire. Le plugin Vite s'ajoute à côté du build en ligne de commande : c'est ce que fait le chapitre 8. C'est l'étape naturelle quand le projet a un bundler.

## Récapitulatif

- Tailwind 4 se configure dans le CSS, avec `@theme` : aucun fichier JavaScript n'est nécessaire.
- `tokens/theme.css` est généré par le build du chapitre 6 : chaque token devient une variable du thème avec le nom que l'utilitaire utilise.
- Le thème vide entièrement le thème par défaut avec `--*: initial` : seul le système reste. Vider un espace de noms à la fois en laisse beaucoup de côté.
- Les points de rupture de page deviennent aussi des points de rupture de conteneur, donc `md:` et `@md:` utilisent les mêmes valeurs, qui diffèrent de celles par défaut de Tailwind. `max-w-md`, en revanche, est une valeur d'espacement : pour les largeurs, on écrit `max-w-(--container-md)`.
- Certains tokens ont deux noms : ceux de `tokens.css` pour les composants, ceux du thème pour les utilitaires.
- Les valeurs arbitraires, l'échelle numérique et les classes qui n'existent pas sont interdites, et `npm run lint:css` le vérifie sur le CSS compilé.
- Les utilitaires servent à la mise en page ; les boutons et les champs restent des composants, parce qu'ils ont des états et des variantes que les utilitaires doivent redire un par un.

Au chapitre suivant, les composants deviennent des composants React, et le thème de ce chapitre entre dans l'application.

## Erreurs courantes

**Utiliser la palette par défaut.** `bg-blue-500` n'existe plus dans le thème. Si l'assistant l'écrit, la règle n'apparaît pas dans le CSS et le bouton n'a pas de couleur. `npm run lint:css` la signale comme une classe qui n'existe pas. Il en va de même pour `shadow-sm` et `font-bold`, qui semblent inoffensives parce qu'elles sont partout dans les exemples de Tailwind.

**Vider le thème un espace de noms à la fois.** `--color-*: initial` et ses semblables laissent en place tout ce qu'ils ne listent pas : graisses de police, ombres intérieures, flous, animations. `--*: initial` vide tout.

**Écrire `max-w-md` pour une largeur.** Cela vaut 16px, pas 28rem : voir la section sur les largeurs. Le lint le signale.

**Copier la valeur dans la classe.** `bg-[#1f6f78]` semble fonctionner, mais ne suit pas le token. La vérification l'interdit.

**Oublier `build:css`.** Après une modification du thème, le CSS compilé est périmé. Le symptôme est une couleur qui ne change pas. Exécutez toujours le build avant de regarder la page.

**Écrire `md:` en pensant au conteneur.** `md:` regarde la fenêtre, `@md:` regarde le conteneur. Le conteneur doit avoir `@container`, sinon `@md:` ne fait rien.

**Deux utilitaires sur la même propriété.** C'est celui écrit plus loin dans le CSS qui gagne, pas celui placé le plus à droite dans le balisage : voir la section sur l'ordre.

**Écraser un composant avec un utilitaire.** Le CSS du composant l'emporte sur les utilitaires, selon la règle des couches. Modifiez le composant, pas le bouton.

**Des classes construites à l'exécution.** `'text-' + color` n'est pas trouvé par l'analyse : la classe n'apparaît pas dans le CSS. Écrivez la classe en entier.

**Décomposer le composant en utilitaires.** Le bouton à vingt-cinq classes copié à quarante endroits en est le symptôme : il fallait utiliser le composant. Et s'il y a moins de vingt-cinq classes, il manque quelque chose, en général l'état désactivé.

**Utiliser les noms du thème dans le CSS des composants.** Voir la section sur les deux noms pour le même token.

## Questions de révision

- [ ] `theme.css` est généré par le build et ne contient que des tokens, sans tokens primitifs.
- [ ] `theme.css` commence par `--*: initial`, et `dist/app.css` ne contient pas `oklch`.
- [ ] `font-bold`, `shadow-sm` et `bg-blue-500` ne génèrent rien, et `npm run lint:css` les signale.
- [ ] Les pages utilisent les composants pour les boutons et les champs, et les utilitaires pour la mise en page.
- [ ] Le CSS des composants n'utilise pas les noms du thème (`--spacing-*`, `--text-*`, `--leading-*`).
- [ ] `.bg-action-primary` utilise `var(--color-action-primary)`.
- [ ] `md:` et `@md:` utilisent les points de rupture du chapitre 5.
- [ ] `npm run lint:css` passe sur les pages d'exemple : toutes les classes existent.
- [ ] `npm run check` passe : tokens, composants, utilitaires et TypeScript.

## Exercice

Écrivez une page avec un titre, un paragraphe et deux boutons : "Enregistrer" (primaire) et "Annuler" (secondaire). Utilisez uniquement des utilitaires du thème pour la mise en page, et le composant `button` pour les boutons. Ensuite :

1. exécutez `npm run build:css` et `npm run lint:css` ;
2. ajoutez une classe `p-[13px]` à un élément et vérifiez que le lint la signale ;
3. ajoutez une variante `md:` qui change l'espacement et vérifiez dans `dist/app.css` qu'elle se trouve dans une media query à 48rem ;
4. ajoutez `font-bold` au titre, ce qui semblerait le choix évident à un assistant : vérifiez que le lint la signale, et remplacez-la par la graisse du système, `font-semibold`.
