<!--
Niveau : intermédiaire
Dépendances : chapitres 2, 3 et 4
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 5 : design system responsive

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez choisir entre une container query, un point de rupture de page et ni l'un ni l'autre, et rendre les textes et les contrôles adaptés au zoom et au toucher.

Au chapitre 4, la grille s'adaptait toute seule : les colonnes ont une largeur minimale, et quand l'espace manque, elles passent à une colonne. Sans un seul point de rupture écrit à la main. C'est un bon début, mais cela ne couvre pas tout. Un écran n'est jamais un seul type d'écran : un téléphone tenu à la verticale, une tablette, un ordinateur portable avec la fenêtre à moitié ouverte, un moniteur avec le texte agrandi à 200 %. Et tout ce qui change avec la largeur ne se résout pas avec une grille.

Ce chapitre ajoute le comportement responsive au système. Non pas comme une liste de media queries, mais comme un ensemble de décisions : où vit le point de rupture, quels tokens changent, quand il faut changer la structure, et comment vérifier le résultat. Les règles qui en découlent se trouvent à la fin du chapitre ; le chapitre 16 les reprend avec les autres règles pour l'IA.

Le code se trouve dans `design-system/chapter-05/`. Par rapport au chapitre 4, les tokens de typographie changent (de `px` à `rem`), et le chapitre ajoute le token `target.min`, les trois points de rupture `layout.breakpoint.sm`, `md` et `lg`, et le fichier `docs/breakpoint.md`. Les composants restent ceux du chapitre 4, avec une seule modification : le bouton a une hauteur minimale de 44 px au lieu d'une hauteur qui dépend seulement du texte.

## Le même composant, à des endroits différents

![La même carte dans deux conteneurs : dans une zone large, image et texte côte à côte ; dans une colonne latérale étroite, empilés](images/05-01-card-in-two-places.svg)

*Figure 5.1 : la même carte dans une zone large et dans une colonne latérale. Elle réagit à l'espace de son conteneur, pas à l'écran.*

Une carte peut occuper toute la page sur un ordinateur portable, ou se trouver dans une colonne latérale de 280 px de large. Dans le premier cas, il est logique de placer l'image et le texte côte à côte. Dans le second, non. L'écran est le même, mais l'espace dont dispose la carte est différent.

Les media queries regardent la largeur de la fenêtre (le `viewport`). Les **container queries** regardent la largeur du conteneur dans lequel se trouve le composant. Pour un composant réutilisable, c'est le bon choix : le composant décide comment changer selon l'espace dont il dispose, pas selon l'écran qui l'affiche.

```css
.card-slot {
  container-type: inline-size;
}

.card {
  display: grid;
  gap: var(--space-md);
}

@container (min-width: 28rem) {
  .card {
    grid-template-columns: 8rem 1fr;
  }
}
```

Le conteneur (`.card-slot`) déclare `container-type: inline-size` : le navigateur mesure sa largeur. La règle `@container` porte sur l'enfant et s'applique quand la largeur du conteneur dépasse le point de rupture. La carte ne sait pas quel écran l'affiche, et elle peut aller n'importe où sans être réécrite.

Les container queries sont présentes dans tous les principaux navigateurs depuis 2023 : Chrome 105, Firefox 110, Safari 16 (vérifié en décembre 2026 sur les données de MDN). Pour un système qui doit durer des années, il vaut quand même la peine de vérifier la prise en charge chez votre public réel, et de garder une version simple en solution de repli : une seule colonne fonctionne toujours.

## Un point de rupture n'entre pas dans une media query

Ici, le livre se heurte à une limite concrète. Le chapitre 2 a dit que les valeurs doivent vivre dans les tokens. Essayez d'écrire un point de rupture sous forme de token :

```css
:root {
  --bp-md: 48rem;
}

@media (min-width: var(--bp-md)) {
  /* this rule is not applied */
}
```

Cela ne fonctionne pas. Les variables CSS ne peuvent pas être utilisées dans `@media` : le navigateur évalue la condition avant de substituer les valeurs. C'est une limite du langage, pas une erreur d'écriture, et l'assistant IA s'y heurte souvent parce que cela paraît logique.

![Deux chemins pour un point de rupture : dans les composants, une container query avec le point de rupture dans leur CSS ; dans les pages, une media query avec le point de rupture copié depuis docs/breakpoint.md](images/05-02-breakpoints-components-pages.svg)

*Figure 5.2 : les deux chemins pour un point de rupture. Dans les composants, une container query ; dans les pages, une media query avec la valeur copiée depuis `docs/breakpoint.md`.*

Le système a donc deux chemins, et il utilise les deux, chacun dans son cas.

1. **Les container queries, dans les composants.** Les points de rupture des composants ne sont pas des media queries : ce sont des points de rupture de conteneur, écrits dans le CSS du composant, à côté de son README. Le composant reste autonome. Le point de rupture d'un composant est local : il s'écrit en `rem` dans son CSS, avec un commentaire qui dit pourquoi cette valeur, et il ne devient pas un token. Ici aussi, les variables CSS ne peuvent pas aller dans la condition : `@container (min-width: var(--x))` ne fonctionne pas, pour la même raison que `@media`.
2. **Les media queries, dans les pages et la mise en page.** Pour la structure de la page (par exemple la navigation), il faut des media queries. Les points de rupture sont des tokens dans `tokens.json` ; la référence pour qui écrit une media query est un seul fichier, `docs/breakpoint.md`, et dans le CSS la valeur est copiée avec un commentaire qui renvoie à ce fichier.

```css
/* breakpoint: layout.breakpoint.md, see docs/breakpoint.md */
@media (min-width: 48rem) {
  .site-nav__toggle {
    display: none;
  }
}
```

Le fichier `docs/breakpoint.md` contient un tableau avec les points de rupture du système. Ainsi, qui change un point de rupture sait où les trouver tous, et l'IA lit un seul point de référence :

| Nom | Valeur | Usage |
|---|---|---|
| `layout.breakpoint.sm` | 30rem (480 px) | Du téléphone au téléphone large : seul l'ordre de certains éléments change |
| `layout.breakpoint.md` | 48rem (768 px) | Navigation, colonnes latérales |
| `layout.breakpoint.lg` | 64rem (1024 px) | Mise en page de la page sur plusieurs colonnes |

*Tableau 5.1 : les points de rupture de page du système et leur usage.*

Les points de rupture restent des tokens : ils sont dans `tokens.json` sous les noms `layout.breakpoint.sm`, `md` et `lg`, chacun avec une `$description`, et deviennent des variables dans `tokens.css`. Le nom et la valeur ont donc une seule source, `tokens.json` ; `docs/breakpoint.md` en reprend le tableau et explique comment les utiliser. Ce que le token ne peut pas faire, c'est entrer dans une `@media` : là, la valeur est copiée à la main dans le CSS, comme les couleurs dans `tokens.css` jusqu'au chapitre 6. À partir du chapitre 7, les pages écrites avec Tailwind prennent les points de rupture dans les tokens. Il n'y a pas de vérification pour les media queries écrites à la main : le chapitre 17 constate que le CSS des composants n'en contient aucune avec des points de rupture d'écran, et la règle se vérifie en revue. Ce n'est pas une solution élégante, mais elle est honnête : le langage ne permet pas de faire mieux.

## La limite du standard : pas de valeurs fluides

Une typographie fluide, qui grandit avec la largeur de la fenêtre, s'écrit en CSS avec `clamp()` :

```css
font-size: clamp(1rem, 0.9rem + 0.5vw, 1.25rem);
```

Le standard DTCG (annexe A) n'a pas de type pour cela. Une `dimension` a un nombre et une unité, `px` ou `rem`, et rien d'autre. Une fonction comme `clamp()` n'est pas une valeur du format.

![Graphique : la taille du texte grandit selon une courbe continue en pointillés, ou par paliers fixes qui ne changent qu'à un point de rupture](images/05-03-font-steps-vs-clamp.svg)

*Figure 5.3 : texte fluide avec `clamp()` contre paliers fixes à un point de rupture. Seuls les paliers restent dans le format DTCG.*

Il y a trois chemins, et aucun n'est parfait :

- **Une échelle à paliers fixes.** Le token a une valeur par écran : par exemple, `typography.fontSize.md` vaudrait 1 rem sur le téléphone et 1,125 rem sur l'ordinateur, avec le changement à un point de rupture, dans un bloc du fichier CSS des tokens. C'est le chemin que ce livre recommande quand c'est nécessaire : le fichier JSON reste valide, et le comportement est lisible.
- **Une extension.** `$extensions` peut contenir les données de l'outil, mais la valeur fluide resterait hors du format, et aucun outil ne la lirait de façon standard.
- **`clamp()` écrit à la main.** Cela enfreint la règle "utiliser uniquement des tokens", et chaque page peut inventer sa propre courbe.

Si un jour le texte fluide devient nécessaire, la forme accessible combine une valeur en `rem` avec une en `cqi` ou `vw`, comme dans l'exemple de `clamp()` au début de cette section : avec `vw` seul, le texte suit la fenêtre et non le zoom, et qui agrandit le texte ne voit rien changer (WCAG 1.4.4). Pour l'instant, le système n'en a pas besoin : il y a une seule échelle de polices à toutes les largeurs, et qui veut un texte plus grand l'obtient avec la taille de police du navigateur ou avec le zoom, car les polices sont en `rem` (nous y venons bientôt). Le jour où ce sera nécessaire, les paliers fixes auront un coût : ils changent par sauts, et l'échelle demande une réflexion attentive. Mais ils respectent la règle du système, et le fichier des tokens reste la source de vérité.

## Des px aux rem

Au chapitre 2, nous avons utilisé `px` pour toutes les tailles, et l'annexe A signalait la limite : un utilisateur qui augmente la taille de police par défaut du navigateur ne voit pas grandir les textes fixés en `px`. Ce chapitre règle la question.

Les tailles de police passent en `rem`, avec 16 px égal à 1 rem. Un token comme `typography.fontSize.md` devient :

```json
"fontSize": {
  "md": {
    "$type": "dimension",
    "$value": { "value": 1, "unit": "rem" },
    "$description": "Body text. Do not use px: text must grow with the user's preferences."
  }
}
```

Les espacements restent en `px`. C'est une échelle de mesures de la page, pas du texte, et les faire grandir n'aide pas la lecture. L'interligne (`lineHeight`) est un nombre, il ne change donc pas.

Le passage est une modification de token : avant de la faire, il faut chercher où `--font-size-*` est utilisé et vérifier qu'aucun composant n'a une taille fixe en `px`. Si un composant a `font-size: 14px` écrit à la main, c'est déjà une erreur au chapitre 3, à corriger d'abord.

## Le texte qui grandit

Deux critères des WCAG protègent les personnes qui agrandissent le texte ou utilisent le zoom :

- **1.4.4 Redimensionnement du texte (AA)** : le texte doit pouvoir être agrandi jusqu'à 200 % sans perte de contenu ni de fonctionnalité.
- **1.4.10 Redistribution (Reflow) (AA)** : à une largeur de 320 px (l'équivalent d'un zoom à 400 % sur un portable de 1280 px), le contenu doit se redistribuer sur une colonne, sans défilement horizontal. Les tableaux, les cartes géographiques et les contenus qui ont besoin de deux dimensions font exception.

Le premier est respecté même avec le zoom du navigateur, qui agrandit aussi les `px` ; les polices en `rem` permettent en plus d'agrandir seulement le texte, depuis les réglages du navigateur, sans rien perdre. Le second dépend des composants : la grille du chapitre 4 le respecte, car elle passe à une colonne. Le tableau ne le respecte que parce qu'il se trouve dans `.table-wrap` : c'est une exception admise, mais elle doit être déclarée dans son README. Le champ, la carte et le bouton doivent pouvoir passer à la ligne sans couper le texte.

Un bouton avec un texte long, par exemple "Enregistrer les modifications du profil", peut tenir sur deux lignes à 320 px. Le composant ne doit avoir ni largeur fixe, ni hauteur fixe qui couperait le texte. Le padding et la hauteur minimale sont là, mais la hauteur grandit avec le contenu.

## Quand la structure change

La grille change le nombre de colonnes. Mais certaines choses ne sont pas des colonnes : ce sont des structures. Le menu de navigation est le cas classique. Sur un ordinateur portable, ses éléments sont côte à côte dans une barre. Sur un téléphone, ils ne tiennent pas, et la page doit afficher un bouton "Menu" qui ouvre la liste.

Ici, la grille ne suffit pas, et il faut une media query, avec le point de rupture du système :

```html
<header class="site-header">
  <a class="site-header__brand" href="/">Orders</a>
  <button class="button button--secondary site-nav__toggle" type="button"
          aria-expanded="false" aria-controls="site-nav">
    Menu
  </button>
  <nav class="site-nav" id="site-nav" aria-label="Main">
    <a href="/orders">Orders</a>
    <a href="/customers">Customers</a>
  </nav>
</header>
```

Le bouton `Menu` n'est visible qu'en dessous du point de rupture `layout.breakpoint.md`. Au-dessus, la navigation est toujours visible et le bouton est caché. Le bouton utilise `aria-expanded` et `aria-controls` : le lecteur d'écran sait si le menu est ouvert. Le comportement d'ouverture est du code de page, pas du code du composant `button`.

Le même raisonnement vaut pour un tableau de données qui devient une liste de cartes sur un téléphone. Le chapitre 4 a choisi le défilement dans `.table-wrap`. C'est la solution la plus simple et celle à préférer, car le tableau reste un tableau pour le lecteur d'écran. Le transformer en cartes est possible, mais cela devient un nouveau composant, et il faut le proposer sous la forme vue au chapitre 3.

![Décision : si le nombre d'éléments change, une grille sans points de rupture ; si la place d'un élément change, un point de rupture de mise en page ; si sa nature change, un nouveau composant](images/05-04-decision-grid-breakpoint-component.svg)

*Figure 5.4 : que choisir selon ce qui change avec l'espace : combien d'éléments, où ils se trouvent, ou ce qu'ils sont.*

Un critère pratique pour décider :

- si **le nombre** d'éléments côte à côte change (colonnes, cartes, pastilles) : la grille ou `flex-wrap`, sans points de rupture ;
- si **la place** d'un élément change (menu, colonne latérale, barre) : un point de rupture de mise en page, tiré de `docs/breakpoint.md` ;
- si **la nature** de l'élément change (un tableau qui devient des cartes) : un nouveau composant, avec son README.

## Cibles tactiles

Le chapitre 3 a introduit la taille minimale des contrôles que l'on touche. Le bouton fait 42 px de haut. Les WCAG 2.2 au niveau AA (critère 2.5.8) demandent au moins 24 × 24 px. Le critère AAA (2.5.5) demande 44 × 44 px, et beaucoup de plateformes mobiles le recommandent comme taille de référence.

Le système n'est pas obligé d'utiliser 44 px, mais il vaut la peine de choisir de façon explicite. Ce chapitre propose d'ajouter un token pour la taille minimale des cibles tactiles :

```json
"target": {
  "min": {
    "$type": "dimension",
    "$value": { "value": 2.75, "unit": "rem" },
    "$description": "Minimum height of touch targets (44 px). Use it as the min-height of buttons and controls, not as a fixed height."
  }
}
```

Le bouton reçoit `min-height: var(--target-min)`. La valeur devient 44 px, le texte reste centré, et le bouton ne grandit que si le contenu l'exige. Le changement touche tous les boutons, il doit donc être vérifié comme toute modification de token : chercher où le composant est utilisé, et contrôler les écrans qui ont un bouton primaire.

Le token ne s'applique pas à tout, et il vaut mieux le savoir. Dans cette version, seul le bouton l'utilise. Ne l'utilisent pas : le champ et le `select` avec la classe du champ, hauts de 42 px ; le bouton qui retire une pastille dans la combo box, 24 px, le minimum AA, par choix, parce qu'il se trouve dans le champ ; le bouton de tri du tableau, qui remplit l'en-tête. Dans les chapitres suivants, la case à cocher l'utilise aussi (chapitre 15).

Porter les autres à 44 px aussi est une décision à prendre au cas par cas, pas une erreur à corriger en silence.

## Les règles qui en découlent

Ces règles entrent dans `CLAUDE.md` au chapitre 16. Elles sont présentées dès maintenant parce qu'elles expliquent les choix du chapitre :

- Un composant n'écrit pas de points de rupture d'écran. S'il doit changer, il utilise une container query, avec le point de rupture dans son CSS.
- Une page utilise les points de rupture de `docs/breakpoint.md`, jamais des nombres choisis au hasard.
- Avant une media query, vérifiez si une grille ou un `flex-wrap` suffit.
- Les tailles de texte sont des tokens en `rem`. Pas de `font-size` en `px` dans les composants.
- Un bouton n'a ni largeur ni hauteur fixes, et son texte peut passer à la ligne.

## Le dépôt après ce chapitre

```text
design-system/chapter-05/
├── tokens/
│   ├── tokens.json     # fonts in rem, added target.min and layout.breakpoint.sm, md, lg
│   └── tokens.css      # --font-size-* in rem, --target-min, --layout-breakpoint-*
├── components/
│   ├── button/         # min-height: var(--target-min)
│   ├── input/          # unchanged
│   ├── card/           # unchanged
│   ├── grid/           # unchanged: already without breakpoints
│   ├── combo-box/      # behavior unchanged, one comment corrected
│   └── table/          # README with reflow on narrow screens, declared exception
└── docs/
    ├── breakpoint.md   # new: the page breakpoints and how to change them
    └── usage-rules.md
```

Deux exemples du chapitre ne sont pas dans le dépôt : la carte avec la container query et le menu avec le bouton "Menu". Ce sont des exemples de page, et le dépôt n'aura pas de page avant le chapitre 8. Le code est dans le texte, pour que vous l'essayiez dans un fichier à vous.

Les espacements restent en `px`, comme l'explique la section "Des px aux rem". Les versions des chapitres précédents restent telles quelles.

## Essayez : le texte qui grandit

Ouvrez `design-system/chapter-05/components/button/button.html` dans le navigateur.

1. Dans les réglages du navigateur, à l'option de taille de police, choisissez "Très grande" (ou réglez 24 px). Le texte des boutons grandit, et les boutons avec lui : la hauteur minimale est un minimum, pas une limite.
2. Remettez la police à sa valeur par défaut et utilisez le zoom à 200 % (`Ctrl +`). Les boutons grandissent avec le texte, et aucun libellé n'est coupé.
3. Maintenant, cassez le système. Dans `tokens/tokens.css`, remplacez `--font-size-md: 1rem` par `--font-size-md: 16px`, rechargez et répétez l'étape 1. Le texte des boutons ne grandit plus : qui a choisi une grande police ne le voit pas.

À la fin, remettez `1rem` comme avant.

Ouvrez ensuite `components/grid/grid.html` et réduisez la fenêtre à 320 px, ou utilisez la vue appareils du navigateur. Les cartes passent à une colonne et il n'y a pas de défilement horizontal. Ouvrez `components/table/table.html` à la même largeur : le tableau défile dans son conteneur, qui reçoit le focus avec Tab. C'est l'exception déclarée dans le README.

## Questions fréquentes

**Pourquoi les points de rupture utilisent-ils `min-width` ?** Parce que la version étroite est le point de départ, et les points de rupture ajoutent de la structure quand l'espace grandit. Il est plus facile d'ajouter des colonnes à une page qui fonctionne sur une colonne que d'en retirer à une page conçue large.

**Pourquoi 44 px et pas 48 ?** Les deux tailles circulent : 44 vient du critère WCAG 2.5.5 et des recommandations de beaucoup de plateformes, 48 d'autres. Le système en choisit une et la déclare dans un token, avec sa description. La changer revient à changer une seule valeur.

**Les container queries fonctionnent-elles aussi avec Tailwind ?** Oui : à partir du chapitre 7, les variantes `@sm:`, `@md:` et `@lg:` utilisent les points de rupture du système, comme `sm:`, `md:` et `lg:` pour les media queries.

**Faut-il un tableau qui devient des cartes sur téléphone ?** Seulement si les utilisateurs s'en servent vraiment depuis un téléphone, et c'est alors un nouveau composant, à proposer. Le défilement dans `.table-wrap` reste le choix par défaut, car le tableau reste un tableau pour le lecteur d'écran.

## Récapitulatif

- Un composant réagit à l'espace dont il dispose, pas à l'écran : c'est pourquoi il utilise des container queries.
- Les media queries ne lisent pas les variables CSS. Les points de rupture de page sont dans `docs/breakpoint.md` et se copient à la main, comme les couleurs.
- Le standard DTCG n'a pas de valeurs fluides. Aujourd'hui, il y a une seule échelle de polices ; si une échelle par écran devient un jour nécessaire, ce seront des paliers fixes à un point de rupture, à un seul endroit.
- Les tailles de texte sont en `rem`, pour respecter les préférences de l'utilisateur et le zoom.
- Quand la structure change (menu, colonne latérale), il faut un point de rupture. Quand seul le nombre d'éléments change, la grille suffit.
- Les cibles tactiles ont une taille minimale déclarée comme token.

Au chapitre suivant commence la deuxième partie du livre : le design system devient du code, et `tokens.css` cesse d'être une copie faite à la main. Le chapitre 16 reprend les règles pour l'IA, avec ces décisions déjà prises : l'assistant sait quand utiliser une container query, quand un point de rupture de page, et quand aucun des deux n'est nécessaire.

## Erreurs courantes

**Une variable dans `@media`.** `@media (min-width: var(--bp-md))` semble le choix cohérent, mais le navigateur ignore la règle sans signaler d'erreur. Le point de rupture se copie, avec le commentaire qui nomme le token.

**Une media query dans un composant.** Le composant fonctionne dans la page où il est né, et casse quand vous le déplacez dans une colonne étroite. Les composants utilisent des container queries.

**Une container query sans conteneur.** Une règle `@container` ne s'applique jamais si aucun ancêtre ne déclare `container-type: inline-size`. Le composant semble ne pas réagir, et l'erreur n'apparaît nulle part.

**Le conteneur qui s'effondre.** `container-type: inline-size` fait ignorer le contenu au navigateur quand il calcule la largeur du conteneur. Dans un élément qui prend sa largeur de son contenu, comme un enfant flex sans largeur ou un `inline-block`, le conteneur se réduit à zéro et le contenu déborde. Le conteneur doit avoir une largeur qui vient de l'extérieur : un bloc normal, ou un élément flex avec `flex: 1`.

**Un point de rupture choisi à l'œil.** `@media (max-width: 767px)` fonctionne, mais c'est un point de rupture qui n'est pas dans `docs/breakpoint.md`. Quand les points de rupture changent, personne ne le retrouve.

**Du texte en `px`.** Un `font-size: 14px` écrit dans un composant ne grandit pas avec la taille de police choisie par l'utilisateur. Dans les tests avec le zoom, tout semble correct, car le zoom agrandit aussi les `px` : pour voir l'erreur, il faut l'étape 1 de la section "Essayez".

**Une hauteur de bouton fixe.** `height: 44px` coupe le texte quand il passe à la ligne. Le bouton a `min-height`, et il grandit.

**Le défilement caché.** `overflow-x: hidden` sur la page retire la barre de défilement, pas le problème : le contenu qui dépasse le bord devient inaccessible.

## Questions de révision

Vérifiez le résultat avec cette liste, à trois largeurs : 320 px, 768 px et 1280 px.

- [ ] À 320 px, il n'y a pas de défilement horizontal, sauf dans le tableau à l'intérieur de `.table-wrap`.
- [ ] Avec le zoom du navigateur à 200 %, le texte n'est pas tronqué et ne chevauche aucun élément.
- [ ] Le menu est accessible au clavier à toutes les largeurs, et le bouton `Menu` annonce s'il est ouvert.
- [ ] Le focus visible reste sur les boutons, les champs et les liens à toutes les largeurs.
- [ ] Aucun composant n'a de `font-size` en `px`, ni de point de rupture écrit hors de `docs/breakpoint.md`.
- [ ] Les cibles tactiles font au moins 24 px, et les boutons principaux 44 px.
- [ ] La grille de cartes a une seule colonne à 320 px, et plusieurs colonnes à 1280 px.

Pour le test du zoom, le navigateur suffit : `Ctrl +` jusqu'à 200 % ou 400 %, ou la fenêtre réduite à 320 px. Pour le test du menu, essayez de l'utiliser seulement avec Tab et Entrée.

## Exercice

Prenez la carte du chapitre 3 et placez-la dans deux conteneurs : une colonne latérale de 16 rem et une zone de 40 rem. Écrivez la container query qui la fait passer d'une colonne à deux. Essayez ensuite de le faire avec une media query et notez la différence : lequel des deux codes fonctionne si la carte est déplacée dans une autre page ?

Placez ensuite le formulaire du chapitre 3 (la section "Assembler les composants : un formulaire") et la carte dans un fichier à vous, et vérifiez-les avec le zoom à 200 %. Notez chaque endroit où le texte est coupé ou se chevauche.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve dans l'annexe D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *Container queries* (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries`.
- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
