<!--
Niveau : intermédiaire
Dépendances : chapitres 2 et 3
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 4 : composants avancés

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez construire une grille, une combo box et un tableau de données, avec leur comportement au clavier et leurs messages d'état.

Au chapitre 3, nous avons construit le bouton, le champ et la carte. Ce sont des composants simples : ils font une seule chose, et leur comportement se comprend d'un coup d'œil. Ce chapitre en ajoute trois qui ont plus de parties, plus d'états et un comportement au clavier qui va au-delà du clic :

- la **grille**, qui dispose des éléments identiques en colonnes ;
- la **combo box**, un champ qui suggère des valeurs pendant la saisie, avec ses messages d'erreur et son mode de sélection multiple ;
- le **tableau de données**, pour comparer des valeurs ligne par ligne.

Le code se trouve dans `design-system/chapter-04/components/`. Les composants du chapitre 3 ne changent pas : les nouveaux les réutilisent.

## Quand un composant devient avancé

Un composant est avancé quand il présente l'un de ces traits :

- **plusieurs parties qui doivent rester synchronisées**, comme la liste et le champ de la combo box, ou l'en-tête et les cellules d'un tableau ;
- **un comportement au clavier** au-delà du clic, comme les flèches pour parcourir une liste ;
- **une forme qui dépend de l'espace disponible**, comme une grille qui change de nombre de colonnes, ou un tableau plus large que l'écran.

Ici, le risque est plus élevé qu'avec les composants de base. Une combo box à moitié écrite peut sembler fonctionner à la souris et échouer au clavier, et les utilisateurs de lecteur d'écran ne s'en aperçoivent qu'en essayant. Un tableau sans légende ou sans `scope` paraît correct à l'œil et devient confus pour qui le lit avec un lecteur d'écran. C'est pourquoi ce chapitre ne se contente pas de montrer le code : il explique le comportement que le code doit avoir, et comment le vérifier. Pour des modèles complexes comme la combo box et le tableau, la référence pour l'accessibilité au clavier et pour les rôles que lit le lecteur d'écran est le WAI-ARIA Authoring Practices Guide (APG) du W3C, `https://www.w3.org/WAI/ARIA/apg/` ; les spécifications sont WAI-ARIA 1.2 (`https://www.w3.org/TR/wai-aria-1.2/`) et ARIA in HTML (`https://www.w3.org/TR/html-aria/`).

## La grille

Une grille dispose des éléments identiques en colonnes. Le cas typique est une liste de cartes : des commandes, des produits, les tuiles d'un tableau de bord.

```html
<ul class="grid">
  <li class="grid__item">
    <article class="card">
      <h3 class="card__title">Order no. 1042</h3>
      <p class="card__body">Delivery expected on Thursday.</p>
    </article>
  </li>
  <li class="grid__item">
    <article class="card">
      <h3 class="card__title">Order no. 1043</h3>
      <p class="card__body">In preparation.</p>
    </article>
  </li>
</ul>
```

La grille est une liste (`ul`), et chaque carte se trouve dans un élément de liste (`li`). À l'œil, rien ne change, car la grille annule les styles de la liste. Pour le lecteur d'écran, beaucoup de choses changent : il annonce "liste, 2 éléments", et l'utilisateur sait tout de suite combien il y a de commandes et peut sauter de l'une à l'autre. Si les éléments ne forment pas une série du même type, par exemple les tuiles hétérogènes d'un tableau de bord, un `div` convient aussi.

Il y a une exception à connaître : Safari avec VoiceOver retire la sémantique de liste à un `ul` sans puces, c'est-à-dire avec `list-style: none`, exactement comme la grille du système. Pour la conserver, on écrit le rôle de façon explicite, `<ul class="grid" role="list">`. La version active et le paquet le font, et leur composant React `Grid` l'ajoute tout seul ; l'exemple de ce chapitre reste sans, pour montrer la forme la plus simple, comme le composant du chapitre 8. Nous n'avons pas pu le tester sur VoiceOver : le comportement est documenté, mais la vérification demande un Mac.

![La même grille de cartes sur un écran large, avec trois colonnes côte à côte, et sur un écran étroit, avec une seule colonne](images/04-01-grid-columns.svg)

*Figure 4.1 : la grille change de nombre de colonnes selon l'espace, sans points de rupture.*

### Comment elle s'adapte

La grille n'a pas de points de rupture (breakpoints) écrits à la main. Les colonnes ont une largeur minimale, `--layout-column-min` (16 rem), et se partagent l'espace libre :

```css
grid-template-columns: repeat(auto-fit, minmax(min(var(--layout-column-min), 100%), 1fr));
```

Quand l'espace ne suffit pas pour deux colonnes, la grille passe toute seule à une colonne. La fonction `min(..., 100%)` couvre le dernier cas : un conteneur plus étroit que 16 rem. Sans elle, la colonne resterait large de 16 rem et déborderait ; avec `min`, elle rétrécit avec le conteneur. `grid.html` contient un exemple de grille dans un conteneur étroit.

Le token est en `rem`, contrairement aux tokens d'espacement en `px`. C'est voulu : si l'utilisateur agrandit le texte du navigateur, la largeur minimale des colonnes grandit aussi, et les cartes passent à une colonne avant que le texte devienne illisible.

C'est mieux qu'un point de rupture fixe, pour deux raisons. La première : cela fonctionne avec n'importe quelle largeur de conteneur, pas seulement avec celle de l'écran. Une grille placée dans une colonne latérale étroite se comporte correctement même si l'écran est large. La seconde : la règle vit dans un token, donc changer la largeur minimale se fait à un seul endroit.

L'espace entre les colonnes est `--space-md`, le même à l'horizontale et à la verticale. Il n'y a pas d'espace distinct pour les lignes et les colonnes : s'il en faut un, c'est une variante à documenter.

### Quand ne pas l'utiliser

- **Pour un formulaire.** Les champs d'un formulaire restent sur une colonne, comme au chapitre 3. Une grille les dispose sur plusieurs colonnes : l'ordre dans le code reste le même, mais l'œil doit zigzaguer d'une colonne à l'autre, et il est facile de sauter un champ.
- **Pour des données à comparer.** Si l'utilisateur doit comparer des valeurs ligne par ligne, il faut un tableau : une grille de cartes n'aligne pas les valeurs par catégorie. Le tableau arrive plus loin dans ce chapitre.

### Règles de la grille

- **L'ordre du code est l'ordre de lecture.** La grille est un conteneur visuel : si le CSS réordonne les éléments autrement que le code, le lecteur d'écran lit un ordre et l'écran en montre un autre. Ne réordonnez pas avec `order`.
- **`min-width: 0` sur les éléments.** Sans cette règle, un texte long qui ne passe pas à la ligne élargit la colonne et casse la grille. La classe `grid__item` l'inclut.
- **Pas de hauteurs fixes.** Une carte haute de 120 pixels coupe le texte dès que la police grandit. Laissez l'élément s'étendre avec son contenu.
- **Un titre par section.** Une grille se trouve dans une section avec son titre. Qui navigue par titres doit pouvoir la trouver.
- **Un élément sur toute la ligne, si besoin.** `grid__item--full` occupe toutes les colonnes : utile pour un message comme "Aucune commande trouvée" dans la grille.

## La combo box

Une combo box est un champ de texte qui suggère des valeurs. L'utilisateur tape les premières lettres, une liste se filtre, et il choisit le bon élément. Elle est utile quand les options sont nombreuses et connues : des pays, des villes, les produits d'un catalogue.

```html
<div class="field">
  <label class="field__label" for="country">Country of residence</label>
  <div class="combo-box">
    <input class="input combo-box__input" id="country" type="text" role="combobox"
           autocomplete="off" aria-autocomplete="list"
           aria-expanded="false" aria-controls="country-list">
    <ul class="combo-box__list" id="country-list" role="listbox"
        aria-label="Suggested countries" hidden>
      <li class="combo-box__option" id="country-it" role="option" aria-selected="false">Italy</li>
      <li class="combo-box__option" id="country-fr" role="option" aria-selected="false">France</li>
    </ul>
  </div>
</div>
```

Le champ est un `combobox`, la liste est un `listbox`, et chaque suggestion est un `option`. Ce sont trois rôles différents, et chacun a une tâche précise pour les utilisateurs de lecteur d'écran. Le champ a `aria-expanded` pour dire si la liste est ouverte, et `aria-controls` pour dire quelle liste il contrôle. La liste a son propre nom, avec `aria-label`, car certains lecteurs d'écran l'annoncent à l'ouverture.

### Avant de la construire : un `select` suffit-il ?

Une combo box faite à la main est le composant le plus délicat du système. Le modèle ARIA qu'elle suit est standard, mais les lecteurs d'écran l'interprètent de façons différentes : un comportement parfait avec NVDA peut être confus avec VoiceOver. Chaque modification doit être testée avec au moins deux lecteurs d'écran.

C'est pourquoi la première question est toujours de savoir si vous en avez vraiment besoin. Pour un choix parmi peu d'options, jusqu'à sept ou huit, le `select` natif est la meilleure solution : il fonctionne partout, au clavier et avec tous les lecteurs d'écran, sans une ligne de JavaScript. Le système le documente dans le README du composant `input`, sous la forme `<select class="input">` : c'est la "forme minimale" dont parlait le chapitre 3. La combo box sert quand les options sont si nombreuses qu'il faut les filtrer en tapant.

![Une combo box avec "I" saisi dans le champ et trois suggestions filtrées, Italy en surbrillance. À droite, les touches : flèche bas, Entrée et Échap](images/04-02-combo-box-keyboard.svg)

*Figure 4.2 : la combo box avec le focus sur le champ et l'option mise en surbrillance avec les flèches.*

### Le focus reste sur le champ

Le point le plus important de la combo box est celui-ci : quand l'utilisateur déplace la surbrillance avec les flèches, le focus ne bouge pas. Il reste sur le champ, là où l'utilisateur tape. L'option en surbrillance est communiquée avec `aria-activedescendant`, qui indique au lecteur d'écran quelle option est active.

La raison est pratique. Si le focus passait sur l'option, l'utilisateur ne pourrait plus taper pour restreindre la liste, et le champ perdrait son texte à chaque flèche. Le modèle avec le focus sur le champ est celui que les lecteurs d'écran attendent pour les combobox.

### Le clavier

| Touche | Ce qu'elle fait |
|---|---|
| Flèche bas | ouvre la liste si elle est fermée, puis déplace la surbrillance vers le bas |
| Flèche haut | ouvre la liste si elle est fermée, en mettant en surbrillance la dernière option ; puis déplace la surbrillance vers le haut |
| Entrée | choisit l'option en surbrillance (ou la retire, en sélection multiple). Sans surbrillance, elle ne fait rien, et dans un formulaire elle laisse passer l'envoi normal |
| Échap | ferme la liste sans choisir ; le texte saisi reste dans le champ |
| Retour arrière | sur un champ vide, en sélection multiple, retire la dernière pastille (chip) |
| Tab | quitte le champ et ferme la liste, sans choisir |

*Tableau 4.1 : commandes clavier de la combo box.*

Le comportement se trouve dans `combo-box.js` : environ 260 lignes, commentaires compris, sans dépendances. Le fichier suit les règles du tableau, plus une qui les résume : aucune touche ne change la valeur sans un choix explicite.

Le modèle ARIA de référence prévoit aussi des touches facultatives que le composant ne gère pas : Début et Fin pour aller à la première et à la dernière option, Alt + flèche bas pour ouvrir la liste sans déplacer la surbrillance. Elles sont listées en tête du script comme limites connues : si un jour elles deviennent nécessaires, on les ajoute là, pas dans une page.

La souris a un comportement à part. Survoler une option la met en surbrillance, comme les flèches. Le clic utilise `mousedown` et non `click` : ainsi le champ ne perd pas le focus avant que le choix soit enregistré, et la liste ne se ferme pas au milieu du geste.

### Les états

| État | Comment on l'obtient | Ce qu'on voit |
|---|---|---|
| Fermée | aucune saisie, ou Échap | seulement le champ, `aria-expanded="false"` |
| Ouverte | saisie ou flèche bas | la liste sous le champ, `aria-expanded="true"` |
| Option en surbrillance | flèches ou souris | fond `surface.subtle`, texte en gras, barre à gauche dans la couleur `focus` |
| Choisie | Entrée ou clic | le champ prend la valeur, `aria-selected="true"` |
| Aucun résultat | le texte ne correspond à aucune option | message d'état, voir la section suivante |
| Erreur | valeur non valide à l'envoi | bordure `border.danger` et message lié, voir la section suivante |

*Tableau 4.2 : états de la combo box.*

La surbrillance mérite une remarque. Le fond `surface.subtle` sur blanc a un contraste d'environ 1,1:1 : seul, il se voit à peine. C'est pourquoi l'option en surbrillance a aussi un texte en gras et une barre verticale dans la couleur du focus, qui sur blanc atteint environ 7,8:1. Une personne peu sensible aux contrastes, ou qui utilise un écran en plein soleil, comprend quand même où elle se trouve.

### Aucun résultat et erreur : deux messages différents

Une combo box peut afficher deux messages, et les confondre est une erreur courante.

**Aucun résultat** signifie que la liste ne contient pas ce que l'utilisateur cherche. Cela ne dit pas que la valeur est fausse, cela dit que la recherche ne trouve rien. Le message est un paragraphe avec `role="status"`, pour que le lecteur d'écran l'annonce pendant la saisie, sans déplacer le focus :

```html
<p class="combo-box__empty" role="status"
   data-message="No country found. Try the first letters."></p>
```

Le paragraphe est toujours dans la page, mais vide. Le texte se trouve dans `data-message` : le script l'insère quand la liste est ouverte et qu'aucune option ne correspond, et le retire quand au moins une suggestion revient. Vide, le paragraphe n'occupe aucune place.

Pourquoi ne pas le cacher avec `hidden` et l'afficher au besoin, comme cela semblerait naturel ? Parce qu'une région `role="status"` fonctionne ainsi : le lecteur d'écran la surveille, et annonce les *changements de son texte*. Si la région elle-même apparaît soudain, beaucoup de lecteurs d'écran ne la surveillaient pas et restent muets. La règle générale : une région d'état doit exister avant le message qu'elle annonce.

**Erreur** signifie que la valeur envoyée n'est pas valide. Ici, il faut le modèle du chapitre 3 : `aria-invalid="true"` sur le champ, un message texte qui dit quoi faire, et `aria-describedby` qui relie les deux :

```html
<div class="field">
  <label class="field__label" for="country">Country of residence</label>
  <div class="combo-box" data-required>
    <input class="input combo-box__input" id="country" role="combobox" ...>
    ...
  </div>
  <p class="field__message field__message--error" id="country-error" hidden>
    Choose a country from the list.
  </p>
</div>
```

Le message d'erreur apparaît quand l'utilisateur envoie le formulaire, pas pendant qu'il tape. Une valeur est valide si elle correspond à une option de la liste : taper un texte libre absent de la liste est une erreur, pas un choix. `data-required` sur le conteneur rend le choix obligatoire.

C'est `combo-box.js` qui fait la vérification. À l'envoi du formulaire, si la valeur n'est pas valide, le script affiche le message, met `aria-invalid="true"`, ajoute le message à `aria-describedby` et ramène le focus sur le champ : c'est le modèle du chapitre 3, appliqué automatiquement. Dès que l'utilisateur choisit une option valide, l'erreur disparaît, sans attendre un nouvel envoi. Dans la page, il suffit d'écrire le message, caché, dans le `.field`.

La raison pour laquelle le message d'absence de résultat n'est pas une erreur est pratique. Une erreur liée au champ est lue quand l'utilisateur y entre. Un message d'état est annoncé tout de suite, pendant la saisie. Si vous les inversez, l'utilisateur entend "non valide" alors qu'il est encore en train de chercher.

### La sélection multiple

Certaines combo box doivent accepter plusieurs valeurs : les langues parlées, les services auxquels une personne est affectée, les catégories d'un article. Pour cela, le composant a un mode multiple, activé avec l'attribut `data-multiple` sur le conteneur `.combo-box` :

```html
<div class="combo-box" data-multiple>
  <input class="input combo-box__input" id="languages" role="combobox" ...>
  <ul class="combo-box__list" id="languages-list" role="listbox"
      aria-multiselectable="true" hidden>
    <li class="combo-box__option" id="language-it" role="option" aria-selected="true">Italian</li>
    <li class="combo-box__option" id="language-en" role="option" aria-selected="false">English</li>
  </ul>
  <p class="combo-box__empty" role="status" data-message="No language found."></p>
  <ul class="combo-box__chips" aria-label="Selected languages"></ul>
</div>
```

![Sélection multiple : un champ avec deux pastilles, Italian et English, chacune avec un X pour la retirer, et une liste où les deux choix sont marqués d'une coche](images/04-03-multi-select.svg)

*Figure 4.3 : en mode multiple, les choix sont des pastilles sous le champ, et la liste reste ouverte.*

Il y a quatre différences avec le mode simple :

- **La liste reste ouverte après Entrée.** Qui choisit plusieurs valeurs ne doit pas rouvrir la liste à chaque élément. Entrée ajoute le choix, ou le retire s'il était déjà présent, et la surbrillance reste sur l'élément : un second appui sur Entrée annule le choix qui vient d'être fait.
- **La liste déclare `aria-multiselectable="true"`.** Le lecteur d'écran annonce qu'on peut choisir plusieurs éléments, et chaque option choisie a `aria-selected="true"`.
- **Les choix apparaissent sous forme de pastilles.** Chaque pastille est un élément de la liste `.combo-box__chips`, avec le nom du choix et un bouton pour le retirer.
- **Le formulaire envoie les choix.** Le champ de texte sert seulement à filtrer, et son contenu n'est pas un choix. C'est pourquoi le script déplace le `name` du champ vers un champ caché pour chaque pastille : un formulaire avec trois langues choisies envoie `languages=Italian`, `languages=English`, `languages=French`. Sans cette étape, le serveur ne recevrait que le texte du filtre, en général vide.

### Le bouton pour retirer un choix

Le bouton de suppression d'une pastille est un vrai `button` avec un nom :

```html
<button class="combo-box__chip-remove" type="button" aria-label="Remove Italian">×</button>
```

Le `×` n'est pas lu, car le nom se trouve dans `aria-label`. Sans le nom, le lecteur d'écran annonce "bouton, ×", et l'utilisateur ne sait pas quel choix il va retirer. Le bouton est accessible avec Tab, et après le clic le focus revient sur le champ, pour que l'utilisateur puisse continuer à taper.

Le symbole est petit, mais pas le bouton : il mesure au moins 24 × 24 px, la taille des cibles tactiles vue au chapitre 3. Le CSS y parvient avec `min-width` et `min-height` égaux à `--space-lg`, sans agrandir le X.

Les choix sont toujours visibles, même quand la liste se ferme. Ne les cachez pas derrière un compteur comme "3 langues" : l'utilisateur doit pouvoir voir lesquels ils sont, et en retirer un sans rien ouvrir.

### Erreurs courantes

**Un `datalist` à la place de la combo box.** Un champ avec un `datalist` ressemble à une combo box obtenue sans effort, mais il se comporte différemment d'un navigateur et d'un système à l'autre, et son apparence ne peut pas s'adapter aux tokens. Pour peu d'options, utilisez un `select` ; pour une longue liste à filtrer, la combo box.

**La liste qui reste ouverte.** Une combo box qui ne se ferme qu'avec un clic à l'extérieur laisse la liste ouverte quand l'utilisateur sort avec Tab, par-dessus le contenu qu'il essaie de lire. La liste se ferme aussi quand le focus quitte le composant.

**Des choix multiples qui n'arrivent jamais au serveur.** Les pastilles sont du texte, pas des champs. Sans un champ caché pour chaque choix, le formulaire n'envoie que le texte du filtre.

**Le focus qui saute sur l'option.** C'est le pire choix : l'utilisateur ne peut plus taper, et le lecteur d'écran change de contexte à chaque flèche. Utilisez `aria-activedescendant`.

**Le clic sans le clavier.** Une combo box qui ne fonctionne qu'à la souris n'est pas accessible. Vérifiez toujours avec les flèches, Entrée et Échap.

**Une liste sans `role="listbox"`.** Un `ul` d'éléments `li` cliquables est une liste pour le lecteur d'écran, pas une liste de choix. Les rôles doivent être déclarés.

**Un `div` à la place du champ.** Un `div` contenteditable n'est pas un champ de texte, ni pour le lecteur d'écran ni pour les formulaires. Utilisez un `input`.

**Des messages d'absence de résultat ou d'erreur sans rôle.** Un paragraphe qui apparaît sous le champ, sans `role="status"` ou sans `aria-describedby`, n'est pas annoncé. Les utilisateurs de lecteur d'écran ne savent pas que la recherche ne donne rien. Et une région d'état cachée avec `hidden` puis affichée n'est souvent pas annoncée non plus : elle doit déjà être là, vide.

**Des pastilles sans bouton nommé.** Une pastille avec un X qui n'a pas d'`aria-label` est un bouton sans nom.

## Le tableau de données

Un tableau sert à comparer des valeurs du même type, ligne par ligne : des commandes, des transactions, des produits avec leur prix et leur disponibilité. Dans la forme utilisée dans ce chapitre, le seul contrôle est le tri des colonnes : les autres interactions, comme la sélection des lignes, viennent plus tard.

```html
<div class="table-wrap" tabindex="0" role="region" aria-labelledby="orders-caption">
  <table class="table">
    <caption id="orders-caption" class="table__caption">Orders this month</caption>
    <thead>
      <tr>
        <th scope="col" aria-sort="ascending">
          <button class="table__sort" type="button">Order <span class="table__sort-mark" aria-hidden="true">▲</span></button>
        </th>
        <th scope="col">Customer</th>
        <th scope="col" class="table__cell--num">Total</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">1042</th>
        <td>Northwind Ltd</td>
        <td class="table__cell--num">249,00 €</td>
      </tr>
    </tbody>
  </table>
</div>
```

![Anatomie d'un tableau : légende en haut, en-têtes avec une flèche de tri, colonne Total alignée à droite](images/04-04-data-table.svg)

*Figure 4.4 : les parties d'un tableau de données, de la légende à la colonne numérique.*

### Les parties

1. **Conteneur** (`.table-wrap`) : il fait défiler le tableau à l'horizontale sur les écrans étroits, au lieu de pousser toute la mise en page hors de l'écran. Il peut recevoir le focus (`tabindex="0"`) et il a un nom (`aria-labelledby`), pour que le clavier puisse le faire défiler et que le lecteur d'écran l'annonce avec sa légende.
2. **Légende** (`caption`) : elle dit ce que contient le tableau. Elle doit toujours être présente : les utilisateurs de lecteur d'écran la trouvent dans la liste des tableaux et savent de quoi il s'agit.
3. **En-têtes de colonne** (`th scope="col"`) : un par colonne. Le `scope` indique au lecteur d'écran à quelle colonne appartient chaque cellule, même quand l'utilisateur passe d'une cellule à l'autre.
4. **En-tête de ligne** (`th scope="row"`) : seulement sur la première colonne, quand elle identifie la ligne, comme le numéro de commande.
5. **Colonne numérique** (`.table__cell--num`) : alignée à droite, avec des chiffres de largeur égale (`tabular-nums`), pour que les chiffres se comparent d'un coup d'œil.

### Le tri

Une colonne triable a un bouton dans son en-tête (`.table__sort`). Le `th` déclare l'état avec `aria-sort` :

| Valeur | Signification |
|---|---|
| `ascending` | triée par ordre croissant |
| `descending` | triée par ordre décroissant |
| `none`, ou pas d'attribut | non triée pour l'instant |

*Tableau 4.3 : valeurs de `aria-sort` dans une colonne triable.*

Une seule colonne est triée à la fois : quand l'utilisateur en choisit une autre, `aria-sort` est retiré de la précédente. Le signe ▲ ou ▼ est décoratif : l'état est dans `aria-sort`, pas dans le symbole.

Le composant ne contient pas la logique de tri : c'est du code de page, car il dépend des données. Trier du texte, des nombres au format italien comme "1.120,00 €" ou des dates demande des règles différentes, et avec beaucoup de données, c'est le serveur qui trie. Dans `table.html`, vous trouvez un exemple de ce code, une quarantaine de lignes dans la page : il trie les lignes, met à jour `aria-sort` et le symbole. C'est un exemple à adapter, pas une partie du composant.

Ne triez pas en changeant seulement l'apparence, sans `aria-sort` : le lecteur d'écran ne saurait pas comment les lignes sont triées, et l'utilisateur n'aurait aucun moyen de le découvrir.

### Quand ne pas l'utiliser

- **Pour disposer des cartes ou des tuiles.** Ce sont des éléments avec une structure propre : il leur faut la grille.
- **Pour la mise en page.** Un tableau sert à lire des données. L'utiliser pour aligner des éléments de mise en page trouble le lecteur d'écran, qui l'annonce comme un tableau de données.
- **Pour un formulaire.** Un formulaire avec des libellés et des champs n'est pas un tableau, même s'il y ressemble.

### Quand le tableau ne suffit pas

Le tableau de ce chapitre sert à lire et à trier. Les besoins qui le dépassent, un par ligne :

- **sélection des lignes**, avec une case à cocher par ligne et une pour toutes : chapitre 15 ;
- **en-tête fixe** pendant le défilement : un `position: sticky` sur les en-têtes, que le composant n'a pas ;
- **densité**, c'est-à-dire des lignes plus basses pour voir plus de données : le chapitre 14 explique pourquoi le système ne l'a pas encore ;
- **pagination** : chapitre 15 et annexe C ; avec des milliers de lignes chargées par petits lots (virtualisation), le tableau déclare le total avec `aria-rowcount` et la position de chaque ligne avec `aria-rowindex` ;
- **navigation avec les flèches** d'une cellule à l'autre : elle demande un autre rôle, comme l'explique le paragraphe suivant ;
- **états vide et chargement** : chapitre 15 et annexe C.

Le critère pour choisir : `table` pour lire des données, même avec un bouton ou une case à cocher dans certaines cellules. Le rôle `grid` (à ne pas confondre avec la grille de cartes du système) ne sert que quand les cellules sont interactives et qu'on se déplace entre elles avec les flèches, comme dans un tableur. C'est alors un nouveau composant, avec son propre clavier et son propre README : on le propose, on ne l'obtient pas en ajoutant un attribut au tableau.

### Règles du tableau

- **Chaque tableau a une légende** (`caption`), et le conteneur a un nom.
- **Les en-têtes sont des `th`**, avec `scope`. Un `td` en gras n'est pas un en-tête pour le lecteur d'écran.
- **Les nombres sont alignés à droite** avec `.table__cell--num`, et dans la même unité : ne mélangez pas euros et pourcentages dans la même colonne.
- **Pas de cellules fusionnées** (`colspan`, `rowspan`) dans les tableaux de données. Elles rendent difficile le suivi d'une colonne avec le lecteur d'écran. Si vous en avez besoin, le tableau doit probablement être divisé.
- **Les lignes ne changent pas de couleur au survol de la souris.** C'est un choix du système, comme l'absence de survol sur le champ au chapitre 3 : moins d'états, moins de combinaisons à vérifier. Dans les tableaux très larges, mettre la ligne en surbrillance aide l'œil à la suivre ; si besoin, cela devient une variante documentée, pas une règle ajoutée dans une page.

### Erreurs courantes

**Le tableau sans légende.** Un tableau avec seulement des colonnes et des valeurs semble clair, mais le lecteur d'écran ne sait pas de quoi il parle. Ajoutez toujours la `caption`.

**Des en-têtes qui sont des `td`.** À l'œil, le résultat est identique, mais le lecteur d'écran n'associe pas les valeurs aux colonnes.

**La flèche comme seul signal de tri.** Un symbole sans `aria-sort` dit aux personnes voyantes ce qui est trié, mais pas aux utilisateurs de lecteur d'écran.

**Le tableau qui pousse la page hors de l'écran.** Sans un `.table-wrap` qui défile, un tableau large élargit toute la page sur un téléphone.

## Ensemble : des composants dans une grille

Un composant est rarement seul. Une grille peut contenir plusieurs cartes, et chaque carte peut avoir un champ ou un tableau. Deux choses à vérifier.

La première : la liste de la combo box ne doit pas être coupée par la carte. C'est pourquoi la liste est positionnée en absolu et le conteneur du champ a `position: relative` : la liste passe au-dessus des autres cartes, au lieu de pousser le contenu.

La seconde : un tableau dans une carte doit défiler dans son conteneur. Le `.table-wrap` a `overflow-x: auto`, donc un tableau large défile dans la carte sans l'élargir.

Les deux règles ensemble ont une conséquence : une combo box ne doit pas aller dans un tableau. Un conteneur qui défile coupe tout ce qui dépasse de ses bords, y compris la liste des suggestions, qui resterait à moitié cachée. Si une ligne doit être modifiable, la modification se fait hors du tableau, par exemple dans un formulaire en dessous, ou dans une page de détail.

C'est une limite de ce composant, pas une règle du web. Une liste affichée avec l'attribut `popover` monte dans la *top layer*, un niveau au-dessus de la page qu'aucun conteneur ne coupe, et l'*anchor positioning* de CSS l'accroche au champ (`anchor-name`). Les principaux navigateurs le prennent en charge : `popover` depuis Chrome 114, Firefox 125 et Safari 17 ; `anchor-name` depuis Chrome 125, Firefox 147 et Safari 26 (vérifié en décembre 2026 sur les données de MDN). La combo box du système ne l'utilise pas : tant qu'elle ne le fait pas, la règle reste.

## Le dépôt après ce chapitre

```text
design-system/chapter-04/
├── tokens/
│   ├── tokens.json     # added layout.column.min and layout.list.max
│   └── tokens.css      # --layout-column-min and --layout-list-max
├── components/
│   ├── button/         # unchanged
│   ├── input/          # code unchanged, README with the native select
│   ├── card/           # unchanged
│   ├── grid/           # responsive columns, no breakpoints, also as a list
│   ├── combo-box/      # field with a filterable list, messages, validation, multi-select
│   └── table/          # data table, with sortable headers
└── docs/
    └── usage-rules.md  # one line for each advanced component
```

Les deux nouveaux tokens sont les premiers en `rem`. Les espacements restent en `px`, car ils sont la distance entre des éléments déjà connus ; les mesures de mise en page, elles, doivent grandir quand l'utilisateur agrandit le texte du navigateur. L'annexe A traite de la différence.

Le `CLAUDE.md` pointe vers `chapter-04`. Les versions des chapitres précédents restent telles quelles.

## Essayez : le clavier sans souris

Ouvrez `design-system/chapter-04/components/combo-box/combo-box.html` dans le navigateur. Ne touchez pas à la souris. La page d'exemple est en anglais, et les étapes citent ses textes tels qu'ils apparaissent.

1. Appuyez sur Tab jusqu'au champ "Country of residence". Le contour de focus doit être visible.
2. Sans rien taper, appuyez sur Tab jusqu'au bouton "Save" (vous passez d'abord par le champ "Languages spoken", qui est valide et ne bloque pas l'envoi, et par le bouton × de "Italian") et appuyez sur Entrée. Le formulaire n'est pas envoyé : le focus revient sur le champ, la bordure devient rouge, et "Choose a country from the list." apparaît.
3. Appuyez sur la flèche bas : la liste s'ouvre et Italy est en surbrillance, avec la barre à gauche.
4. Appuyez de nouveau sur la flèche bas : France est en surbrillance. La flèche haut vous ramène à Italy.
5. Appuyez sur Entrée : le champ prend "Italy", la liste se ferme, et l'erreur disparaît.
6. Rouvrez avec la flèche bas, puis appuyez sur Échap : la liste se ferme et le champ reste "Italy".
7. Effacez le texte et tapez "fra" : la liste n'affiche que France.
8. Effacez de nouveau et tapez "xyz" : le message "No country found" apparaît.
9. Appuyez sur Tab : le focus passe au champ suivant, et la liste se ferme.

Vous êtes maintenant dans le champ "Languages spoken", qui est en mode multiple. Italian est déjà choisi, et apparaît comme une pastille.

10. Appuyez deux fois sur la flèche bas, jusqu'à "English", puis sur Entrée : l'élément est ajouté comme pastille, la liste reste ouverte, et "English" reste en surbrillance.
11. Appuyez de nouveau sur Entrée : la pastille "English" disparaît.
12. Avec le champ vide, appuyez sur Retour arrière : la dernière pastille, Italian, est retirée.
13. Ajoutez deux langues et appuyez sur Tab : le focus passe aux boutons × des pastilles. Sur chacun, le lecteur d'écran dit "Remove" et le nom de la langue.

Si une étape ne fonctionne pas, vérifiez que `combo-box.js` est chargé (la dernière ligne de `combo-box.html`) et que la liste a `role="listbox"`.

Pour le tableau, ouvrez `table.html` et appuyez sur Tab : le conteneur reçoit le focus, et vous pouvez le faire défiler avec les flèches s'il est plus large que l'écran. Appuyez encore sur Tab jusqu'au bouton "Total" et appuyez sur Entrée : les lignes sont triées par total croissant, le symbole ▲ passe sur la colonne Total, et `aria-sort` se déplace avec lui. Un second appui sur Entrée inverse l'ordre. Avec un lecteur d'écran, en entrant dans l'en-tête, vous entendez "trié par ordre croissant" ou "décroissant".

## Questions fréquentes

**La grille ne devrait-elle pas utiliser des points de rupture, comme on le fait d'habitude ?** Les points de rupture fonctionnent, mais ils demandent de savoir à l'avance où la mise en page change, et souvent chaque page définit les siens. Avec `auto-fit`, la grille réagit à la largeur de son conteneur, ce qui compte vraiment.

**Pourquoi la combo box n'utilise-t-elle pas l'élément `select` natif ?** Le `select` convient parfaitement pour peu d'options, et c'est ce que le système recommande dans ce cas, sous la forme `<select class="input">`. Pour les longues listes, le `select` natif ne permet pas de taper pour filtrer : l'utilisateur doit faire défiler deux cents pays. C'est là que la combo box est utile, et le prix est un composant à vérifier avec plusieurs lecteurs d'écran.

**Une combo box à sélection multiple est-elle un autre composant ?** Non : c'est la même combo box avec `data-multiple`. Le comportement d'Entrée, la fermeture de la liste et la présence des pastilles changent, mais le champ, le filtre et le clavier restent les mêmes. Pour deux options seulement, en revanche, il faut des cases à cocher, que le système n'a pas encore.

**Pourquoi le tableau n'a-t-il pas de tri automatique ?** Parce que le tri dépend des données : dates, nombres, texte, et parfois le serveur. Le composant fournit le contrat (`aria-sort`, le bouton dans l'en-tête), et la page fournit la logique. Ainsi, le même composant fonctionne avec des données locales et avec des données du serveur. L'exemple de `table.html` montre la logique pour des données locales.

**Pourquoi la combo box a-t-elle sa validation dans le script, et pas le tableau ?** Parce que la règle de la combo box ne dépend pas des données : une valeur est valide si elle fait partie de la liste, toujours. C'est la même règle sur chaque page, donc elle appartient au composant. Le tri du tableau change d'une page à l'autre, donc il appartient à la page.

**Un message d'erreur peut-il aller dans une infobulle ?** Non, pour les mêmes raisons qu'au chapitre 3 : l'infobulle n'est pas accessible au clavier et n'est pas lue de façon fiable par le lecteur d'écran.

## Récapitulatif

- Un composant est avancé quand il a plusieurs parties, un comportement au clavier ou une forme qui dépend de l'espace.
- La grille s'adapte toute seule : les colonnes ont une largeur minimale, pas de points de rupture écrits à la main, et elles rétrécissent dans les conteneurs étroits. Une série d'éléments identiques est une liste. Elle ne remplace ni un formulaire ni un tableau.
- Avant une combo box, demandez-vous si un `select` suffit. Si la combo box est nécessaire, elle garde le focus sur le champ et communique l'option en surbrillance avec `aria-activedescendant`.
- Le message d'absence de résultat est un état, dans une région toujours présente, annoncé pendant la saisie. L'erreur est liée au champ, apparaît à l'envoi et disparaît avec un choix valide. Il ne faut pas les confondre.
- La sélection multiple est la même combo box avec `data-multiple` : la liste reste ouverte, les choix sont des pastilles avec un bouton nommé, et ils arrivent au serveur sous forme de champs cachés.
- Le tableau a une légende, des en-têtes `th` avec `scope`, des nombres alignés à droite, et un tri déclaré avec `aria-sort`.
- Chaque touche a un effet précis, et aucune ne change la valeur sans un choix explicite.

## Erreurs courantes

Les erreurs de chaque composant sont listées dans sa section : la combo box et le tableau ont les leurs. Voici celles qui concernent les trois composants ensemble, et que l'assistant IA commet le plus souvent quand vous lui demandez "une page avec une liste".

**Une grille avec des points de rupture.** L'assistant écrit trois media queries pour passer d'une à deux puis à trois colonnes. Cela fonctionne sur l'écran où elle a été testée, et casse quand la grille se retrouve dans une colonne latérale. La grille du système a une largeur minimale par colonne et aucun point de rupture.

**Des cartes pour des données à comparer.** Des commandes, des montants et des dates dans une grille de cartes sont beaux à voir et difficiles à comparer : l'œil doit chercher la même valeur à des endroits différents. Si l'utilisateur compare des lignes, il faut un tableau.

**Un composant réécrit dans la page.** Une combo box "simplifiée" écrite dans la page perd le clavier, les messages et la validation. Utilisez la combo box du système, avec son script, ou un `select` si les options sont peu nombreuses.

**Un ordre visuel différent de l'ordre du code.** `order` ou `grid-row` déplacent un élément à l'écran mais pas dans l'ordre de lecture : le lecteur d'écran et Tab suivent le code.

**Une hauteur fixe pour aligner les cartes.** Les cartes d'une même ligne paraissent mieux rangées, jusqu'à ce que la police grandisse ou qu'une traduction soit plus longue : alors le texte est coupé. Les règles de la grille l'interdisent.

## Questions de révision

- [ ] La grille utilise `--layout-column-min` et n'a pas de points de rupture écrits à la main.
- [ ] La grille ne déborde pas d'un conteneur étroit.
- [ ] Une grille d'éléments du même type est une liste `ul`.
- [ ] La grille ne réordonne pas les éléments avec `order`.
- [ ] Pour peu d'options, il y a un `select`, pas une combo box.
- [ ] La combo box a `role="combobox"` sur le champ et `role="listbox"` sur la liste.
- [ ] Les flèches déplacent la surbrillance avec `aria-activedescendant`, sans déplacer le focus.
- [ ] Entrée choisit, Échap ferme sans choisir, Tab quitte le champ et ferme la liste.
- [ ] Le message d'absence de résultat est `role="status"`, toujours présent, et n'est pas une erreur.
- [ ] L'erreur de la combo box est liée avec `aria-invalid` et `aria-describedby`, apparaît à l'envoi et disparaît avec un choix valide.
- [ ] En sélection multiple, chaque pastille a un bouton de suppression avec `aria-label`, d'au moins 24 × 24 px.
- [ ] En sélection multiple, le formulaire envoie tous les choix.
- [ ] Le tableau a une `caption`, des en-têtes `th` avec `scope`, et le conteneur peut recevoir le focus.
- [ ] Le tri est déclaré avec `aria-sort`, pas seulement avec un symbole.
- [ ] La liste défile au-delà de `--layout-list-max`.

## Exercice

Ajoutez à un formulaire une combo box "Ville" avec une liste de six villes, en mode simple et obligatoire. Le champ doit avoir un libellé, un message quand il n'y a pas de résultat, et un message d'erreur si l'utilisateur envoie le formulaire sans ville valide.

Utilisez les classes `combo-box` et `input`, `data-required` et `combo-box.js` tel quel : le script fait déjà la validation à l'envoi, et il ne vous reste qu'à écrire le message. Si le comportement vous semble incomplet, proposez-le comme modification du composant, et n'écrivez pas un second script.

Ajoutez ensuite un tableau avec six villes et trois colonnes (nom, département, population). La colonne de la population doit être numérique, avec un en-tête triable. Pour le tri, partez du code d'exemple de `table.html` : c'est du code de page, vous pouvez donc l'adapter ici. Vérifiez que "1.250.000" vient après "980.000" (le code d'exemple lit les nombres au format italien).

Enfin, demandez les deux mêmes composants à un assistant IA, en lui indiquant les README, et comparez le résultat avec les questions de révision.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve dans l'annexe D.

- *WAI-ARIA 1.2* (W3C, 2023), `https://www.w3.org/TR/wai-aria-1.2/`.
- *ARIA in HTML* (W3C), `https://www.w3.org/TR/html-aria/`.
- *WAI-ARIA Authoring Practices Guide (APG)* (W3C WAI), `https://www.w3.org/WAI/ARIA/apg/`.
