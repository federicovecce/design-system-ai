<!--
Niveau : intermédiaire
Dépendances : chapitres 2, 6 et 9
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 14 : thèmes et multimarque

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez ajouter un thème sombre et plusieurs marques en changeant les valeurs des rôles sémantiques, sans toucher aux composants.

Le chapitre 2 a séparé les tokens primitifs des tokens sémantiques avec une promesse : changer l'apparence sans toucher aux composants. Jusqu'ici, la promesse n'a pas été mise à l'épreuve. Tous les composants lisaient un seul ensemble de valeurs, celui du thème clair. Ce chapitre la met à l'épreuve de deux façons : le même design system affiche un thème sombre, et il habille plusieurs marques de la même entreprise.

Si la promesse tient, le travail se voit à peu d'endroits. Les composants des chapitres 8 et 12 ne changent pas d'une ligne. Les valeurs des rôles sémantiques changent, et le reste suit. Si au contraire quelque chose casse, le problème est presque toujours un composant qui contenait une couleur fixe : la section "Erreurs courantes" explique comment le reconnaître.

Version du design system : `design-system/chapter-14/`.

## Ce qu'est un thème

Un thème est un ensemble de valeurs différentes pour les mêmes tokens sémantiques. Le thème clair attribue le blanc à `semantic.color.surface.default` ; le thème sombre lui attribue un bleu presque noir. Le nom du rôle ne change pas, ni le composant qui l'utilise : le bouton secondaire dit toujours `background-color: var(--color-surface-default)`, et le navigateur choisit la valeur selon le thème actif.

Trois axes indépendants décident de l'apparence d'un écran :

- le **thème**, clair ou sombre, qui change les couleurs et les surfaces ;
- la **marque**, qui change la couleur de l'action principale et du focus et, si la marque le demande, aussi les polices et les rayons ;
- la **densité**, confortable ou compacte, qui change les espacements.

Chacun se combine avec les autres : une marque dans le thème sombre et en densité compacte est une combinaison valide. Le composant n'a pas besoin de savoir quelle combinaison il utilise.

![Trois cadres, un par axe (thème, marque, densité), avec des flèches qui descendent vers un seul composant : le bouton, le champ de texte et le tableau restent les mêmes](images/14-01-three-axes-theme-brand-density.svg)

*Figure 14.1 : trois axes indépendants, thème, marque et densité. Le composant est le même dans chaque combinaison : ce sont les tokens qu'il lit qui changent.*

Dans ce chapitre, la densité n'est le troisième axe qu'en paroles. Le dépôt ne l'implémente pas : la section consacrée à la densité explique pourquoi elle demanderait un nouveau token, et pourquoi nous ne l'avons pas ajouté sans le demander.

## Le thème sombre

Inverser les couleurs ne suffit pas. Un thème inversé mécaniquement, avec le blanc devenu noir et le noir devenu blanc, paraît en général faux : les ombres, s'il y en a, disparaissent, les bordures deviennent trop fortes ou trop faibles, l'état d'erreur perd du contraste et la couleur de la marque change de ton sans raison. Le thème sombre se dessine, valeur par valeur.

La méthode est celle du chapitre 2 : chaque valeur naît d'un rôle. Pour le thème sombre, ce qui compte est la liste des rôles qui changent, pas celle des couleurs qui changent.

### Quels rôles changent

Dans le dépôt, le thème sombre change huit des quinze rôles de `semantic`. Les autres restent les mêmes. Deux rôles de bordure (`border.input` et `border.danger`) ont la même valeur dans les deux thèmes, mais ils sont aussi déclarés dans le thème sombre : ainsi leur contraste sur le fond sombre est écrit et vérifié, et non tenu pour acquis.

| Rôle | Thème clair | Thème sombre |
| --- | --- | --- |
| `surface.default` | blanc | neutral 900 |
| `surface.subtle` | neutral 100 | neutral 800 |
| `text.default` | neutral 900 | neutral 50 |
| `text.secondary` | neutral 700 | neutral 100 |
| `text.muted` | neutral 500 | neutral 300 |
| `text.danger` | danger 700 | danger 400 |
| `border.default` | neutral 300 | neutral 700 |
| `border.input` | neutral 500 | neutral 500 |
| `border.danger` | danger 600 | danger 600 |
| `focus` | brand 700 | neutral 50 |

*Tableau 14.1 : les rôles sémantiques qui changent dans le thème sombre.*

Ce qui reste identique : l'action principale (`action.primary`, `action.danger` et leurs états de survol), `text.onAction`, ainsi que les espacements, les rayons et les polices. Le bouton principal sur le thème sombre a le même bleu canard, avec le même texte blanc, qui donne 5,8:1 sur le bleu canard.

Il y a une limite, et il faut la dire. La forme du bouton principal sur le fond sombre donne 3,06:1, juste au-dessus du seuil de 3:1 ; au survol, elle descend à 2,3:1. Le bouton reste reconnaissable parce qu'il a un texte lisible, et la vérification automatique ne le signale pas. Un thème sombre plus soigné aurait un vert plus clair pour `action.primary` : ce serait un nouveau primitif, à proposer.

Une deuxième limite a été corrigée en revanche, et la façon de la corriger mérite d'être racontée. La première version du thème sombre attribuait neutral 700 à `surface.subtle`, la même valeur que `border.default`. Le panneau Accessibility ne signalait rien, mais un calcul paire par paire montrait deux défauts :

- là où une bordure se trouvait sur une surface atténuée, la bordure disparaissait : dans les pastilles de la combo box, dans le champ désactivé, dans le bouton secondaire au survol ;
- le champ en lecture seule, qui a le fond `surface.subtle` et la bordure `border.input`, donnait 2,2:1, en dessous des 3:1 exigés pour la bordure d'un champ. C'est un champ actif, qui reçoit le focus ; dans le thème clair, la même paire donne 4,3:1.

La cause était unique : il manquait une marche entre neutral 700 et neutral 900. Avec les primitifs existants, la seule possibilité était d'éclaircir toutes les bordures, même là où elles convenaient déjà ; la correction a donc été un nouveau primitif, `color.neutral.800`, proposé et approuvé comme le demande `CLAUDE.md`, et attribué à `surface.subtle` dans le thème sombre. Désormais la bordure du champ en lecture seule donne 3,07:1, et `border.default` se distingue du fond atténué. Le composant `Input` n'a pas changé : c'est la règle de ce chapitre appliquée à nous-mêmes, un rôle qui ne passe pas se corrige dans le thème.

La correction a un prix. Neutral 800 est plus proche du fond que 700 : la surface atténuée se détache moins de la page, 1,2:1 contre 1,7. Le survol du bouton secondaire et l'option active de la combo box sont donc moins évidents ; l'option active reste reconnaissable grâce à la barre latérale dans la couleur du focus. Et 3,07 est une marge étroite, comme celle du bouton principal.

Reste enfin le bouton danger au survol : 2,8:1 contre le fond sombre. Comme le bouton principal, il compte sur son texte.

La hiérarchie des textes s'aplatit aussi. Dans le thème clair, les trois textes donnent 18, 10 et 4,8:1 sur le fond ; dans le thème sombre, 17, 16 et 12. Ils passent tous, mais le texte secondaire et le texte principal ne se distinguent presque plus : un autre signe que l'échelle des neutres a été pensée pour le thème clair.

Aucun nouveau rôle n'a été nécessaire. Les quinze rôles existants suffisent aussi pour le thème sombre : il a fallu deux primitifs de plus, `color.danger.400` et `color.neutral.800`.

Le composant `Input` montre clairement la différence : le code est le même, ce sont les valeurs qu'il lit qui changent.

![Deux panneaux côte à côte avec le même bouton principal et le même champ de texte : à gauche le thème clair, à droite le thème sombre. En dessous, trois rôles avec leurs valeurs dans les deux thèmes : surface, texte principal et focus](images/14-02-same-component-two-themes.svg)

*Figure 14.2 : le même bouton et le même champ dans les deux thèmes. Le code ne change pas ; les valeurs de la surface, du texte et du focus changent.*

### Le contraste se vérifie par thème

Le contraste du chapitre 2 est une propriété d'une paire de couleurs, pas d'une couleur. Le même rouge qui passe sur un fond blanc peut ne pas passer sur un fond sombre. C'est pourquoi la vérification se répète pour chaque thème, et pour chaque paire que le composant utilise.

Le cas le plus instructif est le texte d'erreur. Le rouge `danger 600`, utilisé pour la bordure, donne 3,7:1 sur le fond sombre : assez pour une bordure, qui doit atteindre 3:1, mais pas pour un texte, qui doit atteindre 4,5:1. Le rouge `danger 400`, plus clair, donne 6,5:1. C'est pourquoi le texte et la bordure de l'erreur sont deux rôles distincts, `text.danger` et `border.danger` : dans le thème sombre, le premier prend `danger 400`, le second reste `danger 600`.

![Tableau de sept paires dans le thème sombre, chacune avec son rapport de contraste et le seuil WCAG : le texte principal passe à 17,1:1, le rouge de la bordure échoue comme texte à 3,7:1, le rouge plus clair passe à 6,5:1](images/14-03-dark-theme-contrast.svg)

*Figure 14.3 : sept paires du thème sombre avec leur contraste. Le rouge de la bordure ne suffit pas pour le texte : c'est pourquoi le texte et la bordure de l'erreur sont deux rôles.*

La règle pratique tient en une phrase : un rôle qui ne passe pas se corrige dans le thème, pas dans le composant. Si `text.danger` ne passe pas sur le fond sombre, vous changez la valeur de `text.danger` dans le thème sombre, et le composant `Input` reste tel quel.

### Images, figures et icônes

Une icône change avec le thème seulement si elle est dessinée avec `currentColor` ou avec un rôle : avec la couleur fixe `#0f172a`, elle devient invisible sur le fond sombre. Le dépôt n'a pas d'icônes ; la règle vaut pour le jour où vous en ajouterez.

Pour les photographies et les illustrations, il n'y a pas de règle automatique. Une figure au fond transparent et au texte sombre ne se lit que sur une page claire : soit elle a son propre fond, soit elle existe en deux versions. Les figures de ce livre ont un fond blanc dessiné dans le fichier, elles restent donc lisibles même si la page qui les affiche est sombre.

## Les thèmes dans les tokens

Un thème est un remplacement : il dit quelle valeur prend un rôle quand un certain thème est actif. Le dépôt l'écrit dans `tokens/tokens.json`, dans le groupe `themes`, avec la même forme que les rôles de `semantic` :

```json
"themes": {
  "dark": {
    "semantic": {
      "color": {
        "surface": {
          "default": { "$type": "color", "$value": "{color.neutral.900}" }
        }
      }
    }
  }
}
```

La valeur est une référence à un primitif, comme au chapitre 2 : un thème n'écrit jamais `#0f172a` directement. Ainsi la règle du chapitre 2 reste vraie aussi dans le thème sombre : changer un primitif change tous les rôles qui l'utilisent, dans tous les thèmes.

Les groupes `themes` et `brands` sont une convention de ce projet, pas du standard DTCG. Un outil générique les lirait comme des tokens normaux, avec le chemin `themes.dark.semantic.color.surface.default` ; seul le build du dépôt sait que ce sont des remplacements. La voie du standard est le module Resolver, présenté à l'annexe A : des primitifs communs dans un fichier, un fichier de rôles par thème, et un document qui dit comment les combiner. Il est rentable quand les thèmes et les marques sont nombreux et que les fichiers se multiplient. Ici, il y a un thème et une marque, et un seul fichier se lit mieux. Le prix est déclaré : qui porte ces tokens dans un autre outil doit traduire les deux groupes.

### Du fichier à la variable CSS

Le build du chapitre 6 a été étendu, sans changer son fonctionnement pour les tokens de base. Pour chaque thème et chaque marque, il écrit un bloc CSS avec un sélecteur d'attribut :

```css
[data-theme="dark"] {
  color-scheme: dark;
  --color-surface-default: var(--color-neutral-900);
  --color-text-default: var(--color-neutral-50);
  /* ... */
}
```

Le sélecteur est un attribut, pas `:root`. Un thème s'applique donc à toute la page, mais aussi à un seul conteneur :

```html
<html data-theme="dark">
  <body class="bg-surface-default text-text-default">...</body>
</html>
```

Les stories utilisent la deuxième possibilité : chacune se trouve dans un conteneur avec son propre thème.

L'attribut a deux limites. La première : il change les variables, il ne peint rien. Le conteneur qui le reçoit doit utiliser `surface.default` comme fond et `text.default` comme couleur du texte, comme le `<body>` de l'exemple ; sans cela, les composants deviennent sombres sur une page restée blanche. La seconde : le thème clair est la valeur de départ, et il n'a pas de bloc qui rétablit ses valeurs ; `:root` déclare seulement `color-scheme: light`, comme on le verra plus loin. À l'intérieur d'un conteneur sombre, on ne peut pas revenir au clair. Ce n'est pas un oubli. Un îlot clair dans un conteneur sombre casserait le bloc de combinaison entre thème et marque décrit plus loin, `[data-theme="dark"] [data-brand]` : ce bloc vaut pour toute marque à l'intérieur du conteneur sombre, même dans l'îlot, et là il mettrait le focus presque blanc sur un fond blanc. Si un produit demande un îlot clair, la voie est un bloc clair explicite et une règle selon laquelle le thème de l'élément le plus proche l'emporte, avec `@scope` : une modification du build, à proposer.

La troisième limite concerne les contenus affichés au-dessus de la page. Un portail React (`createPortal`) monte le contenu à la fin de `<body>`, hors du conteneur qui porte `data-theme` : une fenêtre ouverte depuis une section sombre apparaîtrait claire. C'est pourquoi l'application met le thème sur `<html>`, qui contient tout. Un `<dialog>` ouvert avec `showModal()`, ou un élément avec l'attribut `popover`, s'affiche au-dessus de la page sans se déplacer dans le DOM : le navigateur le dessine dans la *top layer* comme s'il était frère de la racine du document, mais l'élément reste où il est, et il hérite toujours les variables du thème de son conteneur (vérifié en décembre 2026 sur la spécification CSS Positioned Layout 4 et sur Chromium). Si un portail est vraiment nécessaire, il doit être monté à l'intérieur du conteneur du thème, ou en copier les attributs.

Le build écrit aussi les mêmes blocs dans `tokens/theme.css`, avec les valeurs finales à la place des références. Une page qui ne charge que le CSS de Tailwind, sans `tokens.css`, a ainsi le thème sombre pour les classes utilitaires comme `bg-surface-default`.

Le build vérifie les thèmes comme il vérifie les tokens de base. `tokens/validate.mjs` vérifie que chaque remplacement :

- concerne un rôle qui existe dans `semantic` ;
- a le même type que le rôle ;
- pointe vers un primitif existant, et non vers une valeur fixe ou un autre rôle ;
- s'il s'agit d'un thème, déclare s'il est clair ou sombre (la section sur `color-scheme` explique pourquoi).

Un thème qui écrit `#0f172a` au lieu de `{color.neutral.900}` ne passe pas la validation : la valeur fixe échapperait à la règle des primitifs, et aucune vérification de contraste ne la verrait.

Un thème qui pointe vers un autre rôle ne passe pas non plus, par exemple `surface.default` avec la valeur `{semantic.color.text.default}`. La référence existe et a le bon type, mais le rôle vers lequel elle pointe peut à son tour changer avec le thème ou la marque, et la valeur finale dépendrait de l'ordre des blocs. Un thème choisit des primitifs, qui ne changent jamais.

![Quatre étapes de gauche à droite : les primitifs avec les valeurs fixes, les rôles sémantiques, le bloc du thème qui remplace seulement les rôles qui changent, et le composant qui lit le rôle sans connaître le thème actif](images/14-04-cascade-primitives-roles-theme.svg)

*Figure 14.4 : du primitif au composant. Le bloc du thème remplace seulement les rôles qui changent ; le composant lit le rôle et ne sait pas quel thème est actif.*

## Les thèmes dans le CSS

Un thème doit être choisi d'une façon ou d'une autre. Il y a trois voies, et le dépôt n'en utilise qu'une.

**`prefers-color-scheme`** suit la préférence du système d'exploitation. C'est le bon point de départ, mais à elle seule elle ne laisse pas choisir : qui a un système réglé en clair mais veut l'application en sombre n'a aucun moyen de le dire.

**`light-dark()`** est une fonction CSS qui choisit entre deux valeurs selon la propriété `color-scheme` de l'élément. Le build pourrait écrire chaque rôle sous la forme `light-dark(clair, sombre)`, dans un seul bloc. Cela fonctionne pour deux thèmes et seulement pour les couleurs : un troisième thème, comme le contraste élevé, ou une marque n'y entrent pas.

**L'attribut `data-theme`** est la voie du dépôt. Le thème est une valeur que l'application définit, et le CSS la lit avec un sélecteur. Cela permet le choix de l'utilisateur, et cela permet aux stories de fixer un thème pour chacune.

### `color-scheme` et les contrôles natifs

La propriété `color-scheme: dark` dans le bloc du thème ne change pas les couleurs du design system : elle dit au navigateur que les contrôles natifs, comme les barres de défilement et les champs que le système ne dessine pas, doivent utiliser leur version sombre. Sans cette ligne, une barre de défilement blanche apparaît sur une page noire.

La valeur n'est pas le nom du thème. `color-scheme` n'accepte que `light` et `dark`, et un thème peut s'appeler `high-contrast` ou `night`. C'est pourquoi chaque thème la déclare dans le fichier des tokens, avec la propriété `$extensions`, que le standard DTCG réserve aux données propres à un outil :

```json
"dark": {
  "$extensions": { "design-system-ai.color-scheme": "dark" },
  "semantic": { "...": "..." }
}
```

Le build copie cette valeur dans le bloc CSS, et la validation refuse un thème qui ne la déclare pas. Sans cette règle, un thème `high-contrast` produirait `color-scheme: high-contrast`, une ligne que le navigateur ignore sans rien dire.

Le thème de départ déclare aussi la sienne : le build écrit `color-scheme: light` dans `:root`, avant les blocs des thèmes, qui la remplacent parce qu'ils viennent plus loin dans le fichier. La ligne sert quand la page dit au navigateur qu'elle prend en charge deux thèmes, comme dans le script de la section suivante. Sans elle, avec un système d'exploitation sombre et le choix "clair" enregistré, la page aurait les couleurs claires du design system et des barres de défilement et des contrôles natifs sombres.

Le nom de la clé suit une recommandation du standard DTCG : les clés de `$extensions` devraient utiliser la notation en domaine inversé, comme les noms des paquets Java, pour ne pas entrer en conflit avec celles d'autres outils. Un système d'entreprise utiliserait son propre domaine, par exemple `com.company.color-scheme` ; ce projet, qui n'en a pas, utilise son nom comme préfixe.

### Le choix de l'utilisateur

Le design system n'enregistre pas le choix, et l'application d'exemple n'a pas de sélecteur de thème : le thème s'essaie dans le catalogue. Une application réelle part de la préférence du système, enregistre le choix de l'utilisateur, par exemple dans `localStorage`, et le remet comme attribut au chargement. Il faut du JavaScript : le CSS ne peut pas écrire un attribut.

Le risque est un flash : la page apparaît claire pendant une fraction de seconde, puis devient sombre. On l'évite en posant l'attribut avant que le corps de la page soit dessiné, avec un petit script dans le `<head>` :

```html
<meta name="color-scheme" content="light dark">
<script>
  (function () {
    var allowed = ['light', 'dark'];
    var theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try {
      var saved = localStorage.getItem('theme');
      if (allowed.indexOf(saved) !== -1) theme = saved;
    } catch (e) {
      // Blocked storage (private mode, company policies): the system theme stays.
    }
    document.documentElement.setAttribute('data-theme', theme);
  })();
</script>
```

Chaque ligne a une raison. La balise `meta` dit au navigateur, avant même le CSS, que la page a deux thèmes : le fond initial suit le système au lieu de rester blanc. Dès que l'attribut et le CSS sont là, c'est la ligne `color-scheme` du thème choisi qui décide, y compris celle du thème clair dans `:root` : ainsi les barres de défilement et les contrôles natifs suivent le choix de l'utilisateur, pas celui du système. La fonction qui s'exécute immédiatement ne laisse pas de noms globaux. `localStorage` peut lever une erreur, et sans `try` le script s'arrêterait en laissant la page claire. La liste des valeurs admises écarte une valeur ancienne ou écrite à la main. Et la préférence du système sert de repli quand il n'y a pas de choix enregistré. L'application de l'annexe C utilise ce modèle, avec la clé et le JSON de ses préférences (étape C12).

Trois cas restent en dehors de ce modèle. Avec plusieurs onglets ouverts, un choix fait dans l'un n'arrive aux autres que lorsqu'ils sont rechargés : l'événement `storage` les atteint. Avec le rendu côté serveur, le thème se lit dans un cookie, et le serveur écrit l'attribut directement dans le HTML. Avec une Content Security Policy stricte, un script en ligne ne s'exécute pas sans un `nonce` ou son empreinte (hash) dans la politique.

### Les préférences du système

Le thème sombre n'est pas la seule préférence que le système d'exploitation transmet à la page. Trois media queries comptent pour un design system :

- **`forced-colors: active`** : le contraste élevé de Windows remplace les couleurs de la page par celles de l'utilisateur. Ce n'est pas un thème à dessiner : c'est une vérification à réussir, avec des signaux faits de bordures et non de fonds (chapitre 3, encadré "Limites connues").
- **`prefers-contrast: more`** : l'utilisateur demande plus de contraste. C'est la porte d'entrée naturelle vers un thème à contraste élevé, que le système n'a pas (les questions fréquentes en parlent) : ce thème s'activerait avec cette préférence comme le thème sombre avec `prefers-color-scheme`.
- **`prefers-reduced-motion: reduce`** : l'utilisateur demande moins de mouvement. Aujourd'hui aucun composant n'est animé : le CSS des composants ne contient ni `transition`, ni `animation`, ni `@keyframes`. C'est pourquoi `CLAUDE.md` a une règle pour l'avenir : une nouvelle animation ou transition respecte `prefers-reduced-motion`.

### Tailwind et la variante `dark:`

Si les tokens changent tout seuls, `dark:` est-il encore nécessaire ? Non, et c'est pour cela que le thème est écrit dans les tokens et non dans les classes. Une classe utilitaire comme `bg-surface-default` lit `--color-surface-default` au moment du dessin, elle change donc avec le thème sans deuxième classe.

La variante `dark:` ramènerait le choix du thème dans chaque page, classe par classe : chaque élément devrait répéter deux valeurs, et un troisième thème demanderait une troisième variante. Il y a aussi un risque technique. Par défaut, dans Tailwind, `dark:` suit la préférence du système d'exploitation, pas l'attribut `data-theme` : une page pourrait avoir la moitié de ses couleurs choisies par l'utilisateur et l'autre moitié par le système. On peut lier `dark:` à l'attribut, avec `@custom-variant`, mais le premier problème demeure. La vérification `npm run lint:css` a donc une règle de plus : une classe avec la variante `dark:` est une erreur, même si la classe utilitaire existe.

## Plusieurs marques

Une marque est une identité différente pour un produit de la même entreprise, ou pour un client qui utilise le design system en marque blanche (white label). Ce qui change entre deux marques dépend du contrat que l'entreprise a avec ses produits. En général, changent :

- les couleurs de la marque, en particulier l'action principale ;
- la police, si la marque a sa propre typographie ;
- les rayons, si la marque est plus douce ou plus anguleuse.

Ce qui ne change pas :

- les espacements, qui sont une question de lisibilité et de cibles tactiles (chapitre 5) ;
- le comportement des composants : clavier, focus, messages d'erreur ;
- les vérifications de contraste, qui restent celles du thème.

Le dépôt montre la forme la plus simple : une marque, `brand-2`, qui remplace trois rôles : l'action principale, son survol et le contour du focus. Les couleurs de la marque sont dans deux nouveaux primitifs, `color.brand2.600` et `color.brand2.700`, et le groupe `brands` les relie aux rôles. Dans un vrai projet, le groupe porte le nom de la marque, pas un numéro.

```json
"brands": {
  "brand-2": {
    "semantic": {
      "color": {
        "action": {
          "primary": { "$type": "color", "$value": "{color.brand2.600}" },
          "primaryHover": { "$type": "color", "$value": "{color.brand2.700}" }
        },
        "focus": { "$type": "color", "$value": "{color.brand2.700}" }
      }
    }
  }
}
```

Le build écrit la marque sous la forme d'un bloc `[data-brand="brand-2"]`. Le sélecteur est un attribut, comme pour le thème : un conteneur peut avoir une marque différente du reste de la page.

![Deux rangées de boutons : dans la marque par défaut, le bouton principal est bleu canard, dans la marque 2 il est violet ; le bouton secondaire et le bouton danger restent les mêmes. À droite, les trois rôles remplacés par la marque et la liste de ce qui ne change pas](images/14-05-brand-two-action-and-focus.svg)

*Figure 14.5 : la marque 2 remplace trois rôles, l'action principale, son survol et le focus. Les espacements, les polices, les rayons et les autres variantes restent ceux du système.*

Le focus fait partie de la marque parce que, dans le thème clair, c'est une couleur de la marque : sans le remplacement, le produit violet aurait le contour vert de la première marque.

La marque passe aussi par la vérification de contraste. Le blanc sur le violet `color.brand2.600` donne 7,4:1, donc `text.onAction` ne change pas. Le violet `color.brand2.700` sur le blanc donne 9,6:1, plus que les 3:1 exigés pour le focus.

### Marque et thème ensemble

La marque et le thème remplacent tous deux `focus`. Sur le même élément, les deux sélecteurs ont la même spécificité, et c'est le bloc écrit plus loin dans le fichier qui l'emporte. Le build écrit d'abord les marques, puis les thèmes : le thème l'emporte. Dans le thème sombre, le focus de la marque 2 reste donc presque blanc, parce que le violet foncé ne se verrait pas sur le fond sombre. La règle générale : une marque propose, le thème a le dernier mot sur les rôles dont il a vérifié le contraste.

L'ordre dans le fichier, cependant, ne suffit pas. Dans une application, le cas le plus courant est un autre : le thème sur `<html>`, la marque sur une section de la page. Une variable CSS vaut à partir de l'endroit où elle est définie, vers le bas, et l'élément le plus proche l'emporte : dans cette section, le focus redeviendrait violet, à 1,9:1 sur le fond sombre, c'est-à-dire invisible. C'est pourquoi le build écrit un troisième bloc, avec seulement les rôles que le thème et la marque remplacent tous les deux :

```css
[data-theme="dark"] [data-brand] {
  --color-focus: var(--color-neutral-50);
}
```

Le sélecteur dit "un élément avec une marque, à l'intérieur d'un thème sombre" : il redéfinit `focus` directement sur l'élément de la marque, et il a deux attributs contre un, donc il l'emporte. Ainsi "le thème l'emporte" est vrai dans les trois cas : même élément, marque à l'intérieur du thème, thème à l'intérieur de la marque. Le bloc est généré : si demain une marque remplace un autre rôle que le thème touche aussi, il apparaît tout seul.

La limite du mécanisme est qu'une marque ne peut pas avoir des valeurs différentes selon le thème. Le violet est le même en clair et en sombre, et sur le fond sombre la forme du bouton donne 2,4:1, et 1,85:1 au survol : elle compte sur son texte, comme le vert. Ces paires sous le seuil ne sont pas cachées : elles forment la liste des limites connues de `tokens/contrast.mjs` (chapitre 17), chacune avec son minimum, et une dette déclarée du système (chapitre 18). Une marque avec ses propres couleurs sombres demande une entrée pour chaque paire marque et thème. Avec beaucoup de marques, c'est le moment où le Resolver devient rentable.

### Quand une marque demande une exception

Tôt ou tard, une marque demandera un composant qui n'existe pas dans le design system, ou une couleur qui n'est pas un rôle. La réponse n'est pas d'ajouter une exception pour cette marque. Il y a trois questions à poser :

1. Le besoin existe-t-il aussi pour les autres marques ? Si oui, c'est un nouveau rôle, et il s'ajoute à toutes.
2. Le besoin change-t-il le comportement, ou seulement l'apparence ? S'il change le comportement, c'est un nouveau composant ou une nouvelle variante, à discuter avec qui maintient le design system, pas une exception.
3. La valeur est-elle un nouveau primitif ? Alors elle se propose comme token, comme le dit `CLAUDE.md`, avant d'entrer dans le fichier.

Un non motivé est une réponse valable. On dit oui quand le besoin est du même type que les autres, et l'exception devient un rôle.

> **Quand un troisième niveau est nécessaire.** Le système a deux niveaux de tokens, primitifs et sémantiques (chapitre 2). Beaucoup de grands systèmes en ont un troisième, les tokens de composant, comme `button.primary.background`. Il devient nécessaire quand ces signaux apparaissent :
>
> - une marque veut changer un composant sans changer le rôle partagé : le bouton violet, mais les liens dans la couleur d'avant ;
> - deux équipes surchargent le même composant de façons différentes ;
> - un rôle n'est utilisé que par un seul composant, et c'est donc déjà un token de composant sous un autre nom.
>
> La décision revient à qui possède le système, comme au chapitre 18, pas à qui a le problème. Et la règle est la même que pour les thèmes : un token de composant pointe toujours vers un token sémantique, jamais vers un primitif ni vers une valeur fixe, ainsi le thème et le contraste continuent de fonctionner.

## La densité

La densité est le troisième axe, et dans ce chapitre elle reste une proposition. Une application d'entreprise affiche beaucoup de données, et un tableau confortable montre trop peu de lignes pour qui doit en lire des centaines. Un mode compact réduit les espacements, et avec eux la hauteur des lignes et des champs.

La contrainte est la hauteur minimale des cibles tactiles, fixée au chapitre 5. Le token `target.min` (2,75 rem, soit 44 px) ne se réduit pas en mode compact : un bouton plus petit ne serait plus utilisable au doigt sur un écran tactile. La densité change donc les espacements, mais pas la hauteur minimale des contrôles.

Pour l'ajouter, il faudrait le même mécanisme que pour le thème, appliqué aux espacements : un groupe `densities` dans le fichier des tokens et un bloc `[data-density="compact"]` qui attribue des valeurs plus petites aux variables que les composants lisent déjà, comme `--space-md`. Le composant continue d'écrire `var(--space-md)` et ne sait pas dans quelle densité il se trouve. Les valeurs compactes seraient de nouveaux primitifs, par exemple `space.compact.sm` et `space.compact.md`, utilisés seulement par le bloc de la densité, comme `color.brand2.600` n'est utilisé que par la marque. Un composant qui lirait `--space-compact-md` directement devrait connaître la densité : c'est l'erreur à éviter.

Nous ne les avons pas ajoutés : ce sont de nouveaux tokens, et `CLAUDE.md` demande de les proposer d'abord. Il faudrait aussi étendre la validation, qui aujourd'hui n'accepte des remplacements qu'à l'intérieur de `semantic`, alors que les espacements sont des primitifs. La proposition est le résultat de cette section ; l'exercice vous demande de l'écrire.

## Les thèmes dans le catalogue

Le thème se vérifie à deux niveaux : le build des tokens, qui valide les remplacements, et le catalogue Storybook, qui les montre.

À côté des sélecteurs Language, Format et Time zone des chapitres 10, 11 et 13, Storybook a deux nouveaux sélecteurs dans la barre d'outils : **Theme** (Light ou Dark) et **Brand** (Default ou Brand 2). Ce sont deux `globalTypes` dans `.storybook/preview.tsx`, et un décorateur les transforme en attributs sur le conteneur de chaque story :

```tsx
const themeDecorator: Decorator = (Story, context) => {
  const theme = context.parameters.theme ?? context.globals.theme;
  const brand = context.parameters.brand ?? context.globals.brand;
  return (
    <div
      data-theme={theme === 'dark' ? 'dark' : undefined}
      data-brand={brand === 'brand-2' ? 'brand-2' : undefined}
      className="bg-surface-default text-text-default p-md"
    >
      <Story />
    </div>
  );
};
```

Le conteneur fait les deux choses décrites dans la section "Du fichier à la variable CSS" : il porte les attributs, et il peint le fond avec `surface.default`. Aucun `if` ne choisit une couleur : le décorateur écrit un attribut, et le CSS fait le reste.

Le sélecteur de la barre d'outils vaut pour toutes les stories. Une story peut fixer son propre thème avec `parameters`, qui l'emporte sur la barre d'outils :

```tsx
export const DarkTheme: Story = { parameters: { theme: 'dark' } };
```

Ainsi une story sombre reste sombre même quand la barre d'outils est sur Light, et la vérification d'accessibilité la contrôle toujours dans son propre thème.

Le décorateur du thème travaille avec celui de la langue : l'un enveloppe l'autre, et aucun des deux ne connaît l'autre. Les stories de thème de `Button` et `Input` prennent leurs textes dans les clés, comme le demande la règle 12, donc chaque thème se voit dans chaque langue. Les stories de `Card`, `Grid`, `Table` et `ComboBox` ont encore leurs textes écrits en anglais dans le code, comme leurs stories du chapitre 10 : elles restent en anglais quelle que soit la langue choisie.

Chaque composant a au moins une story dans le thème sombre :

- `Button/VariantsLightTheme` et `Button/VariantsDarkTheme` : les trois variantes et l'état désactivé ;
- `Button/PrimaryBrandTwo` et `Button/VariantsBrandTwoDarkTheme` : la deuxième marque, seule et avec le thème sombre ;
- `Input/StatesLightTheme` et `Input/StatesDarkTheme` : par défaut, avec texte d'aide, en erreur, désactivé et en lecture seule ;
- `Card/DarkTheme`, `Grid/DarkTheme` et `Table/DarkTheme` ;
- `ComboBox/OpenListDarkTheme`, `ComboBox/SingleErrorDarkTheme` et `ComboBox/MultipleDarkTheme` : la liste ouverte est l'état le plus risqué, parce que la liste se trouve au-dessus du fond et a une option active ;
- `DateText/InstantDarkTheme` : `DateText` n'a pas de couleurs propres et hérite la couleur du texte de son conteneur. La story vérifie justement cela : la date et le nom du fuseau horaire sont clairs sur le fond sombre sans une ligne de CSS.

Aucun des sept composants n'a été modifié pour ces stories. Toutes les stories du catalogue, anciennes et nouvelles, passent la vérification d'accessibilité sans violations.

La vérification automatique a des limites, et dans le thème sombre elles pèsent davantage. Elle ne mesure pas le contraste des états que la story ne montre pas, comme le survol et le focus, et elle ne juge pas la forme d'un bouton contre le fond. Les chiffres de ce chapitre pour ces cas viennent d'un calcul séparé, pas du panneau.

### Combien de combinaisons

Deux thèmes, deux marques et deux densités donnent huit combinaisons pour chaque story. Avec les cinq langues du chapitre 10, elles deviennent quarante, et avec les six régions de format du chapitre 11, deux cent quarante, sans compter les fuseaux horaires. Le catalogue compte une cinquantaine de stories : environ douze mille écrans, et chaque nouvel axe multiplie le compte. Inutile de toutes les essayer. Le critère : on vérifie une combinaison quand un rôle que le composant utilise change.

- Le thème sombre change les surfaces, les textes et les bordures, que tous les composants utilisent : une story sombre par composant, sur les états les plus risqués.
- La marque 2 change `action.primary` et `focus` : le bouton principal suffit, plus une story avec la marque et le thème ensemble pour vérifier lequel l'emporte.

Le test visuel, qui compare l'apparence dans le temps, est laissé au chapitre 17.

## Règles pour l'IA

`CLAUDE.md` a trois nouvelles règles :

- **Règle 13, thèmes et marques dans les composants.** Aucune couleur liée à un thème ou à une marque n'apparaît dans les composants, et il n'y a pas de conditions comme `if (theme === 'dark')` dans le code : le thème est un attribut que le CSS lit. Avec Tailwind, la variante `dark:` ne s'utilise pas.
- **Règle 14, thèmes et marques dans les tokens.** Un thème ou une marque remplace seulement des rôles déjà présents dans `semantic`, avec des références à des primitifs, et un thème déclare s'il est clair ou sombre. Une nouvelle marque est une entrée dans `brands`, pas une copie des composants. Si le thème et la marque remplacent le même rôle, le thème l'emporte, même quand ils sont sur des éléments différents.
- **Règle 15, contraste par thème.** Une couleur changée dans le thème sombre se vérifie sur le fond sombre : 4,5:1 pour le texte, 3:1 pour les bordures des champs et le focus. Un rôle qui ne passe pas se corrige dans le thème. La règle demande aussi de calculer les paires que le panneau ne voit pas, comme une bordure sur `surface.subtle`.

Les deux premières ont une vérification automatique : `lint:css` refuse `dark:`, et `validate.mjs` refuse un thème avec une valeur fixe, avec une référence à un autre rôle, avec un rôle qui n'existe pas ou sans `color-scheme` déclaré. La troisième, dans ce chapitre, n'en a pas : le contraste des thèmes se calcule à la main. Le chapitre 17 l'automatise avec `tokens/contrast.mjs`, et la règle 15 du `CLAUDE.md` de la fin du livre nomme cette vérification.

Un exemple de prompt pour ajouter une marque se trouve dans `ai/example-prompts.md`. Il demande à l'assistant d'ajouter les primitifs et l'entrée dans `brands`, et de ne toucher à aucun composant. Il demande aussi trois contrastes : le blanc sur la couleur du bouton, le focus sur le blanc, et la couleur du bouton sur le fond sombre, qui pour la marque 2 est le point faible. La règle de ne pas inventer de tokens reste la même que toujours : le prompt demande de proposer les primitifs avant de les écrire.

## Le dépôt après ce chapitre

La version active du design system est `design-system/chapter-14/`. Elle part de la version du chapitre 13 : elle a déjà les textes par clé du chapitre 10, les formats de l'utilisateur du chapitre 11, les dates du chapitre 12 et les fuseaux horaires du chapitre 13, avec leurs vérifications.

Par rapport au chapitre 13, changent :

- `tokens/tokens.json` : quatre nouveaux primitifs (`color.danger.400`, `color.neutral.800`, `color.brand2.600` et `color.brand2.700`), les groupes `themes` et `brands`, la `$description` qui les explique et le `color-scheme` déclaré par le thème ;
- `tokens/lib.mjs`, `tokens/build.mjs`, `tokens/validate.mjs` : la lecture, la génération et la validation des thèmes et des marques ;
- `tokens/tokens.css` et `tokens/theme.css` : `color-scheme: light` dans `:root` pour le thème de départ, puis les blocs `[data-brand="brand-2"]`, `[data-theme="dark"]` et `[data-theme="dark"] [data-brand]`, dans cet ordre, générés et non modifiés à la main ; `tokens/tokens.ts` est aussi régénéré, avec les nouveaux primitifs ;
- `.storybook/preview.tsx` : les sélecteurs Theme et Brand dans la barre d'outils, à côté de Language, Format et Time zone, et le décorateur qui applique les attributs ;
- `styles/app.css` : il lit aussi `.storybook/`, pour que les classes du conteneur soient générées ;
- `styles/lint.mjs` : la règle qui refuse la variante `dark:` ;
- `src/ui/*.stories.tsx` : les stories dans le thème sombre pour les sept composants, `DateText` compris, et celles de la marque 2 pour `Button` ;
- `docs/usage-rules.md` et les `README.md` de `button` et `input` : la section sur les thèmes et les marques ;
- `package.json` : le nom et la version du chapitre.

En dehors du dossier changent : `CLAUDE.md` (version active et règles 13, 14 et 15), `ai/example-prompts.md` (le prompt pour une nouvelle marque, et le prompt de traduction, qui renvoie maintenant au glossaire) et les index des deux `README.md`.

Le CSS de `components/` et les composants React de `src/ui/` ne changent pas. C'est la vérification la plus importante du chapitre : si un composant doit changer pour le thème, le problème est dans le composant, pas dans le thème.

Le dossier `design-system/chapter-13/` ne change pas : il reste la version historique.

## Essayez

1. Entrez dans le dossier du design system et installez les dépendances, si ce n'est pas déjà fait :

   ```bash
   cd design-system/chapter-14
   npm ci
   ```

2. Vérifiez les tokens et les fichiers générés :

   ```bash
   npm run check:tokens
   ```

   La commande doit dire que les tokens sont valides et que les fichiers générés sont à jour. Si vous modifiez `tokens.json` sans régénérer, `check:tokens` le signale.

3. Lancez le catalogue :

   ```bash
   npm run storybook
   ```

4. Ouvrez `Components/Input` et choisissez la story **States Dark Theme**. Le champ en erreur affiche le message en rouge clair. Dans le panneau Accessibility, l'onglet Violations doit indiquer zéro violation.

5. Dans la barre d'outils, choisissez **Theme: Dark** et ouvrez une story qui ne fixe pas le thème, par exemple `Components/Button` > **Primary**. Le bouton reste bleu canard et le fond devient sombre. Choisissez ensuite **Brand: Brand 2** : le bouton devient violet.

6. Ouvrez `Components/ComboBox` > **Open List Dark Theme** : la liste s'ouvre toute seule, et l'option active se distingue des autres.

7. Lancez la vérification complète :

   ```bash
   npm run check
   ```

   La vérification doit se terminer sans erreurs, build de Storybook compris.

## Questions fréquentes

**Faut-il un thème sombre pour chaque marque ?**
Non, tant que la marque accepte les mêmes couleurs dans les deux thèmes : la marque 2 utilise le thème sombre du design system tel quel. Si une marque demande des couleurs différentes dans le thème sombre, le mécanisme de ce chapitre ne suffit pas, parce qu'une entrée de `brands` vaut pour tous les thèmes. Il faut une entrée pour chaque paire marque et thème, ou le Resolver.

**Le thème sombre s'écrit-il à la main, ou le design system le génère-t-il ?**
Il s'écrit à la main : un thème décide quels rôles changent et avec quels primitifs, et ce choix appartient à qui conçoit le design. Le build génère le CSS à partir de ce choix, et la vérification de contraste dit s'il est bon.

**Pourquoi le thème est-il un attribut et pas une classe `.dark-theme` ?**
Pour la même raison que le composant ne connaît pas le thème : un attribut sur un conteneur vaut pour tout ce qu'il contient, et le même sélecteur fonctionne pour la page entière et pour une story.

**Puis-je utiliser `prefers-color-scheme` avec les thèmes ?**
Oui, et c'est le comportement recommandé : la préférence du système est la valeur de départ, et le choix de l'utilisateur la remplace. Il faut un script qui lit l'une et l'autre et écrit `data-theme`, comme celui de la section "Le choix de l'utilisateur". Le design system ne l'inclut pas ; l'application de l'annexe C, si.

**Faut-il un thème à contraste élevé ?**
C'est un thème comme les autres : un ensemble de remplacements des rôles. Il déclare dans `$extensions` s'il part du clair ou du sombre, et il doit être vérifié comme le thème sombre, avec le contraste plus élevé que le cas d'usage exige. Il n'est pas inclus dans ce chapitre.

## Récapitulatif

Un thème est un ensemble de valeurs pour les mêmes rôles sémantiques. Le thème sombre change huit rôles, et chacun est choisi pour un but, pas par inversion. Le contraste se vérifie par thème et par paire, et un rôle qui ne passe pas se corrige dans le thème. Les thèmes et les marques sont des remplacements des rôles écrits dans le fichier des tokens, avec des références aux primitifs, et le build les transforme en blocs CSS avec un sélecteur d'attribut. C'est une convention du projet, pas du standard. Quand le thème et la marque touchent le même rôle, le thème l'emporte, sur le même élément ou sur des éléments imbriqués. Le composant ne sait pas quel thème ni quelle marque est actif : il lit un rôle, comme dans les chapitres précédents, et aucun des sept composants n'a été modifié. Les stories sombres et les sélecteurs de la barre d'outils de Storybook rendent le résultat visible, et la vérification d'accessibilité le contrôle, dans ses limites. La densité reste une proposition, parce qu'elle introduit de nouveaux tokens, et c'est pourquoi elle se propose d'abord.

## Erreurs courantes

- **Dans le thème sombre, une partie d'un composant reste claire, ou disparaît.** Cette partie a une couleur fixe, comme `#0f172a`, ou utilise un primitif comme `--color-neutral-900` : elle ne passe pas par un rôle, donc le thème ne l'atteint pas. Cherchez dans le CSS du composant les valeurs qui commencent par `#` et les variables qui ne sont pas des rôles, et remplacez-les par le rôle sémantique.
- **Les composants deviennent sombres, mais la page reste blanche.** L'attribut change les variables, il ne peint pas le fond. Le conteneur avec `data-theme` doit avoir `surface.default` comme fond et `text.default` comme couleur du texte.
- **Une fenêtre ou un menu apparaît clair sur une page sombre.** Le contenu est monté avec un portail à la fin de `<body>`, hors du conteneur avec `data-theme`. Utilisez `<dialog>` ou `popover`, qui restent à leur place dans le DOM, ou mettez le thème sur `<html>`.
- **Le thème sombre ne s'applique pas à un conteneur.** Le sélecteur est `[data-theme="dark"]`, pas `:root` : l'attribut se met sur le conteneur ou sur l'un de ses ancêtres, et il vaut pour tout ce qui se trouve à l'intérieur.
- **Dans le thème sombre, le focus de la marque 2 n'est pas violet.** C'est voulu : le thème et la marque remplacent tous deux `focus`, et le thème l'emporte, même si la marque se trouve sur un élément à l'intérieur de celui du thème.
- **`lint:css` refuse une classe qui commence par `dark:`.** La variante ne s'utilise pas : écrivez la classe utilitaire du rôle, comme `bg-surface-subtle`, qui change déjà avec le thème.
- **Le texte d'erreur est illisible dans le thème sombre.** Le rôle `text.danger` utilise un rouge trop foncé. La bonne valeur est `danger.400` ; la vérification de contraste du tableau explique pourquoi.
- **`check:tokens` signale un rôle qui n'existe pas.** Une entrée de `themes` ou de `brands` remplace un rôle qui n'est pas dans `semantic`, par exemple `surface.defualt`. Le message donne le chemin exact.
- **La barre d'outils affiche Dark mais la story reste claire.** La story fixe le thème avec `parameters.theme`, et le paramètre l'emporte sur la barre d'outils. C'est voulu : cette story documente un thème précis. Pour essayer le sélecteur, ouvrez une story sans le paramètre.
- **Le build dit "the value must be a reference to a primitive".** Un thème a écrit une couleur fixe au lieu d'un primitif. Écrivez `{color.neutral.900}`, pas `#0f172a`.
- **La validation dit "reference to another role".** Un thème a pointé vers un rôle de `semantic` au lieu d'un primitif. Choisissez le primitif que ce rôle utilise dans le thème que vous écrivez.
- **La validation dit que `$extensions` manque.** Un nouveau thème n'a pas déclaré s'il est clair ou sombre. Ajoutez `"$extensions": { "design-system-ai.color-scheme": "dark" }`, ou `"light"`.
- **Dans le thème sombre, une bordure disparaît sur une surface atténuée.** Deux rôles ont pris le même primitif, comme cela arriverait à `border.default` et `surface.subtle` s'ils utilisaient tous deux `neutral.700`. Ne le corrigez pas dans le composant : changez la valeur de l'un des deux rôles dans le thème, et si aucun primitif ne convient, proposez-en un nouveau.

## Questions de révision

Le chapitre est terminé quand :

- `npm run check:tokens` se termine sans erreurs, avec les fichiers générés à jour ;
- `tokens/tokens.json` contient `themes.dark` et `brands.brand-2`, et chaque remplacement pointe vers un primitif ;
- `tokens/tokens.css` déclare `color-scheme: light` dans `:root`, et contient le bloc `[data-brand="brand-2"]` et, après lui, les blocs `[data-theme="dark"]` et `[data-theme="dark"] [data-brand]` ;
- le sélecteur Theme et le sélecteur Brand apparaissent dans la barre d'outils de Storybook ;
- chacun des sept composants a au moins une story dans le thème sombre, et aucun fichier CSS de `components/` ni aucun composant de `src/ui/*.tsx` (stories exclues) n'a changé par rapport au chapitre 13 ;
- toutes les stories affichent zéro violation dans le panneau Accessibility ;
- une classe avec `dark:` fait échouer `npm run lint:css` ;
- `npm run check` se termine sans erreurs, build de Storybook compris.

## Exercice

Écrivez la proposition de densité compacte comme si vous la présentiez à qui maintient le design system, sans ajouter de tokens. Listez les nouveaux primitifs qui seraient nécessaires (par exemple `space.compact.sm` et `space.compact.md`), quelles variables ils remplaceraient dans le bloc `[data-density="compact"]`, et pourquoi `target.min` ne change pas. Expliquez aussi pourquoi aucun composant ne doit lire ces primitifs directement. Demandez ensuite l'approbation, comme le dit la règle sur les tokens de `CLAUDE.md`.

Comme exercice de code, ajoutez la story `Table/ManyRowsDarkTheme` sur le modèle de `Table/DarkTheme` : fixez le thème avec `parameters.theme`, utilisez les quarante lignes de `ManyRows` et vérifiez que le panneau Accessibility ne signale aucune violation. Essayez ensuite de casser le thème : dans `components/table/table.css`, remplacez un rôle par une couleur fixe, regardez la story sombre, et remettez le rôle. Enfin, écrivez une deuxième proposition, sur le modèle de neutral 800 : un vert plus clair pour `action.primary` dans le thème sombre, avec les contrastes qui changeraient pour la forme du bouton et pour le texte blanc.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve à l'annexe D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
