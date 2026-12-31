<!--
Niveau : débutant
Dépendances : chapitres 1 et 2
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 3 : composants de base

**Niveau : débutant.** À la fin de ce chapitre, vous saurez construire et documenter un bouton, un champ de texte et une carte, avec leurs variantes, leurs états et leur accessibilité.

Le chapitre 2 a défini les tokens : les couleurs ont un nom, et les composants les utilisent à travers des rôles sémantiques. Ce chapitre construit les composants qu'une interface utilise tous les jours : le bouton, le champ de texte et la carte. Pour chacun, vous trouverez les règles d'usage, les états et les choix d'accessibilité, parce qu'un composant n'est utile que si la personne ou l'IA qui l'utilise sait comment se comporter.

Le code se trouve dans `design-system/chapter-03/components/`. Le bouton est le même qu'au chapitre 2, avec une documentation enrichie. Les nouveaux composants sont `input` et `card`.

## Qu'est-ce qu'un composant

Un composant est un morceau d'interface réutilisable avec un comportement défini : un bouton, un champ, une carte. Il a trois parties qui doivent rester ensemble :

1. **Le code** : le CSS et le HTML d'exemple, qui n'utilisent que des tokens.
2. **Les états et les variantes** : la liste de ses apparences et de ses réactions, par exemple au focus ou en cas d'erreur.
3. **La documentation** : le `README.md` qui dit quand l'utiliser et quand ne pas l'utiliser.

Les trois parties servent à des personnes différentes. Le code sert au navigateur. Les états servent à qui conçoit et à qui vérifie. La documentation sert à qui doit *choisir* : un nouveau collègue, ou un assistant IA. `CLAUDE.md` demande à l'assistant de lire le `README.md` d'un composant avant de l'utiliser ou de le modifier, et c'est là qu'il trouve les règles que le CSS ne peut pas exprimer, comme "un seul bouton principal par écran". Un composant sans documentation est réinventé à chaque fois, avec des couleurs et des classes différentes.

### Variantes et états

Deux mots reviennent souvent, et il est facile de les confondre :

- une **variante** est une version du composant choisie par la personne qui écrit la page, et elle ne change pas pendant que l'utilisateur s'en sert : `button--primary`, `button--danger` ;
- un **état** est une condition qui change pendant l'utilisation : *hover*, focus, erreur, désactivé.

La différence compte aussi dans le code. Une variante est une classe que vous choisissez. Un état, quand c'est possible, vient d'un attribut ou d'une pseudo-classe du navigateur (`:focus-visible`, `disabled`, `aria-invalid`), et non d'une classe ajoutée à la main. Ainsi, l'apparence ne peut pas dire autre chose que ce que savent le navigateur et le lecteur d'écran.

## Comment nommer les classes

Tous les composants suivent la même convention de nommage, appelée BEM (*Block, Element, Modifier*) :

| Partie | Forme | Exemple | Signification |
|---|---|---|---|
| Bloc | `name` | `card` | Le composant |
| Élément | `name__part` | `card__title` | Une partie du composant, qui n'existe qu'à l'intérieur de celui-ci |
| Modificateur | `name--variant` | `button--primary` | Une variante du bloc ou de l'élément |

*Tableau 3.1 : les parties de la convention BEM pour les noms de classes.*

La convention n'est pas élégante à lire, mais elle a un avantage décisif : d'après le nom d'une classe, vous savez à quel composant elle appartient, et si vous pouvez l'utiliser seule. `card__title` en dehors d'une `.card` est une erreur qui se voit au premier coup d'œil. C'est vrai aussi pour l'IA : un schéma régulier est plus facile à suivre que des noms choisis au cas par cas, et il rend évident le moment où l'IA invente une classe qui n'existe pas.

Les classes n'ont pas de préfixe : `button`, et non `ds-button`. Cela fonctionne tant que le système sert une seule application, qui n'a pas d'autres classes portant les mêmes noms. Avec plusieurs applications, ou à côté d'une bibliothèque de classes utilitaires (utility classes), un préfixe évite les collisions : Tailwind, qui arrive au chapitre 7, a une classe utilitaire `grid` et une classe utilitaire `table`, avec les mêmes noms que deux blocs du système. C'est pourquoi le paquet npm de l'annexe B appelle ces deux blocs `ds-grid` et `ds-table`.

## Le composant button, revu

Le bouton existe depuis le chapitre 1, mais jusqu'ici le livre n'a parlé que de ses couleurs. Avant d'ajouter de nouveaux composants, il vaut la peine de compléter ses règles : ce sont les mêmes qui reviennent dans les champs et les cartes.

### Bouton ou lien ?

La première question est de savoir quel élément HTML utiliser.

- Un **bouton** (`<button>`) *fait* quelque chose dans la page : il enregistre, envoie, ouvre une fenêtre, supprime.
- Un **lien** (`<a href>`) vous *emmène* ailleurs : une autre page, une autre section.

La différence n'est pas esthétique. Le lecteur d'écran annonce "bouton" ou "lien", et l'utilisateur attend des comportements différents : un lien s'ouvre dans un nouvel onglet avec le bouton central de la souris, un bouton non. La touche Espace active un bouton, mais pas un lien.

Parfois, un lien doit avoir l'apparence d'un bouton, comme "Voir les détails" dans une carte. C'est correct : l'élément reste un `<a>`, et la classe `button` ne change que son apparence.

```html
<a class="button button--secondary" href="/orders/1042">View details</a>
```

L'inverse n'est pas correct : un `<button>` qui change de page avec JavaScript, ou pire un `<div>` avec `onclick`, dit au lecteur d'écran quelque chose de faux.

### Écrivez toujours `type`

Pour le navigateur, un `<button>` dans un `<form>` sans attribut `type` est un bouton d'envoi. Un bouton "Annuler" écrit ainsi envoie le formulaire au lieu d'annuler. C'est l'une des erreurs les plus fréquentes dans le code généré, et elle reste invisible jusqu'à ce que quelqu'un appuie dessus.

```html
<button class="button button--secondary" type="button">Cancel</button>
<button class="button button--primary" type="submit">Submit request</button>
```

La règle du système est simple : chaque `<button>` a un `type` écrit.

### Boutons avec icône seule

Un bouton qui n'a qu'une icône, comme un X pour fermer, n'a pas de texte que le lecteur d'écran puisse lire. Il lui faut un nom, avec `aria-label` :

```html
<button class="button button--secondary" type="button" aria-label="Close">
  <svg aria-hidden="true" focusable="false"><!-- icon --></svg>
</button>
```

`aria-hidden="true"` sur l'icône évite qu'elle soit lue deux fois, ou lue comme "image sans nom".

### Désactivé : `disabled` ou `aria-disabled` ?

Le composant prend en charge deux façons de désactiver un bouton, avec des effets différents.

| | `disabled` | `aria-disabled="true"` |
|---|---|---|
| Peut-on appuyer dessus ? | Non, le navigateur l'empêche | Oui : l'action doit être bloquée dans le code |
| L'atteint-on avec Tab ? | Non | Oui |
| Le lecteur d'écran le trouve-t-il ? | Souvent non, si l'utilisateur navigue avec Tab | Oui, et il l'annonce comme indisponible |

*Tableau 3.2 : différences entre `disabled` et `aria-disabled`.*

`aria-disabled` sert quand l'utilisateur doit pouvoir trouver le bouton et comprendre qu'il existe, par exemple pour lire un message qui explique pourquoi il n'est pas disponible. Mais l'attribut seul ne bloque rien : sans une ligne de JavaScript qui ignore le clic, le bouton fonctionne comme avant, seulement avec un aspect atténué.

Une question vient avant celle-ci : le bouton doit-il vraiment être désactivé ? Un bouton "Envoyer" qui reste atténué tant que le formulaire n'est pas complet ne dit pas à l'utilisateur ce qui manque. Il vaut souvent mieux le laisser actif et, quand on appuie dessus, afficher les erreurs à côté des champs.

### La taille des cibles tactiles

Un bouton doit être assez grand pour qu'on appuie dessus avec un doigt sans toucher celui d'à côté. Les WCAG 2.2 demandent une surface d'au moins 24 × 24 px, ou assez d'espace autour. Le bouton du système mesure 42 px de haut : une ligne de texte de 24 px (une police de 16 px avec une hauteur de ligne de 1,5), 8 px de padding en haut et en bas, et une bordure de 1 px de chaque côté. L'exigence est respectée sans y penser, et c'est un autre avantage de construire la taille avec des tokens plutôt qu'au cas par cas. Les 24 px sont le minimum du niveau AA (critère 2.5.8). Pour le tactile, le niveau AAA (critère 2.5.5) et les recommandations d'Apple demandent 44 px, celles d'Android 48 dp : au chapitre 5, le bouton passe de 42 à 44 px, avec le token `--target-min`.

## Le composant input

Un champ de texte semble simple, et c'est le composant où l'on se trompe le plus. Les règles se voient mieux dans le code.

```html
<div class="field">
  <label class="field__label" for="email">Email</label>
  <input class="input" id="email" name="email" type="email"
         autocomplete="email" aria-describedby="email-hint">
  <p class="field__message" id="email-hint">We only write to you about the order.</p>
</div>
```

![Anatomie d'un champ de texte : libellé en haut, champ au milieu, message en dessous. À côté de chaque partie, une note dit à quoi elle sert](images/03-01-field-anatomy.svg)

*Figure 3.1 : les trois parties d'un champ, toujours dans le même ordre.*

Le composant a deux blocs : `field` est le conteneur qui tient les parties ensemble, `input` est le champ proprement dit. Ils sont séparés parce que le champ peut aussi s'utiliser en dehors d'un `field`, par exemple dans une barre de recherche, alors que le libellé et le message n'ont de sens qu'avec le champ.

Le champ se compose de trois parties, toujours dans le même ordre : le libellé, le champ et un message facultatif.

- Le **libellé** est relié au champ avec `for` et `id`. Ce lien fait deux choses : un clic sur le libellé place le curseur dans le champ, et un lecteur d'écran lit le nom du champ quand l'utilisateur y entre.
- Le **message**, y compris un texte d'aide, est relié au champ avec `aria-describedby`. Sans ce lien, une personne qui utilise un lecteur d'écran passe du libellé au champ et n'entend jamais le message, qui se trouve plus bas dans la page.

### Type et `autocomplete`

Deux attributs que l'IA oublie souvent, et qui changent beaucoup l'expérience :

- **`type`** dit ce que contient le champ. `type="email"` et `type="tel"` affichent sur un téléphone le clavier adapté, avec l'arobase ou avec les chiffres. `type="password"` masque les caractères.
- **`autocomplete`** indique au navigateur quelle donnée personnelle va dans le champ : `email`, `tel`, `given-name`, `postal-code`, `new-password`. Le navigateur peut le remplir tout seul, et les personnes qui ont des difficultés motrices ou de mémoire n'ont pas à saisir chaque fois les mêmes données. Pour les champs qui demandent des données de l'utilisateur, les WCAG l'exigent.

La taille du texte a aussi une raison : le champ utilise `font-size-md`, soit 16 px. Sur un iPhone, un champ dont le texte fait moins de 16 px fait zoomer la page quand l'utilisateur le touche.

### Le placeholder n'est pas un libellé

Le placeholder est le texte gris à l'intérieur du champ vide. Il est tentant de l'utiliser à la place du libellé, parce qu'il fait gagner de la place. Cela pose trois problèmes :

- il disparaît dès que l'utilisateur tape, et ne lui rappelle donc plus ce qu'il doit saisir ;
- de nombreux lecteurs d'écran ne le lisent pas comme le nom du champ ;
- son contraste est souvent trop faible. Le placeholder du système utilise `text.muted`, qui atteint 4,76:1 sur blanc et réussit, mais beaucoup de styles par défaut n'y arrivent pas.

Le composant exige donc le libellé visible. Le placeholder reste un exemple du format, par exemple `name@example.com`.

### Les états

![Quatre états du champ : par défaut avec une bordure grise, focus avec un contour bleu canard, erreur avec une bordure rouge et un message, désactivé avec un fond gris](images/03-02-field-states.svg)

*Figure 3.2 : quatre états du champ ; la lecture seule est décrite dans le tableau. L'erreur utilise trois signaux ensemble, pas seulement la couleur.*

| État | Comment l'obtenir | Apparence |
|---|---|---|
| Par défaut | aucun attribut | bordure `border.input` |
| Focus | clavier ou clic, `:focus-visible` | contour `focus`, toujours visible |
| Erreur | `aria-invalid="true"` | bordure `border.danger`, message en `text.danger` |
| Lecture seule | `readonly` | fond `surface.subtle`, texte et bordure à plein contraste |
| Désactivé | `disabled` | fond `surface.subtle`, texte atténué |

*Tableau 3.3 : états du champ de texte, comment les obtenir et à quoi ils ressemblent.*

Notez qu'aucun état ne vient d'une classe. L'erreur, en particulier, est liée à l'attribut `aria-invalid` : la bordure rouge n'apparaît que si le lecteur d'écran sait que le champ n'est pas valide. On ne peut pas avoir l'un sans l'autre, et c'est précisément le but.

### Lecture seule ou désactivé ?

Les deux états se ressemblent, mais ils servent à des choses différentes.

- **`readonly`** est pour une valeur que l'utilisateur doit voir mais pas modifier : un code client, un numéro de commande. Le champ reste accessible avec Tab, le texte peut être sélectionné et copié, et la valeur est envoyée avec le formulaire. Le texte a un plein contraste, parce qu'il doit être lu.
- **`disabled`** est pour un champ qu'on ne peut pas utiliser pour le moment. On ne l'atteint pas avec Tab, la valeur n'est pas envoyée, et le texte est atténué. La raison pour laquelle le champ n'est pas disponible doit être écrite dans le message, sinon l'utilisateur ne sait pas quoi faire.

Dans `input.html`, vous trouverez un exemple de chacun : "Customer code" en lecture seule et "Discount code" désactivé, avec la raison en dessous.

### L'état d'erreur

L'état d'erreur ne se limite pas à la couleur. La bordure rouge seule ne suffit pas : les personnes qui ne voient pas la couleur, ou qui utilisent un lecteur d'écran, doivent savoir que le champ n'est pas valide. C'est pourquoi une erreur a trois éléments ensemble :

```html
<input class="input" id="password" name="password" type="password"
       autocomplete="new-password"
       aria-invalid="true" aria-describedby="password-error">
<p class="field__message field__message--error" id="password-error">
  The password must have at least 8 characters.
</p>
```

`aria-invalid` indique au lecteur d'écran que la valeur n'est pas valide. `aria-describedby` relie le message au champ, pour qu'il soit lu avec lui. Le message texte dit quoi corriger.

Si le champ avait déjà un texte d'aide, l'erreur ne le remplace pas forcément : `aria-describedby` accepte plusieurs `id` séparés par une espace, et le lecteur d'écran les lit tous.

### Quand afficher l'erreur

Une erreur affichée trop tôt est aussi gênante qu'une erreur affichée trop tard. Si le champ e-mail devient rouge dès la première lettre, l'utilisateur se fait reprendre alors qu'il est encore en train de taper. La règle la plus simple et la plus sûre :

1. **ne vérifiez pas pendant que l'utilisateur tape** ;
2. **vérifiez quand il envoie le formulaire** et, si vous le souhaitez, quand il quitte le champ ;
3. **retirez l'erreur dès que la valeur devient valide**, sans attendre un nouvel envoi.

Il y a un problème qu'on ne remarque qu'avec un lecteur d'écran. Le message relié par `aria-describedby` est lu quand l'utilisateur *entre* dans le champ. Si l'erreur apparaît pendant que l'utilisateur est ailleurs, personne ne le lui dit. C'est pourquoi, quand l'envoi échoue, le code doit déplacer le focus sur le premier champ en erreur : le lecteur d'écran lit le libellé, l'état "non valide" et le message, tout ensemble. Avec beaucoup de champs, vous pouvez aussi afficher un récapitulatif des erreurs en haut du formulaire, avec un lien vers chaque champ.

Le même problème rend coûteuse la vérification à la sortie du champ : l'erreur apparaît quand le focus est déjà sur le champ suivant, et le lecteur d'écran ne l'annonce pas. Si vous l'utilisez, placez aussi le message dans une région d'état (`role="status"`, qui équivaut à `aria-live="polite"`), qui le fait lire sans déplacer le focus : le chapitre 4 en utilise une avec la combo box, et le chapitre 15 aussi. Sinon, reportez la vérification à l'envoi.

### Les champs obligatoires

Le composant n'a pas d'état visuel "obligatoire", mais il a une règle :

- si presque tous les champs sont obligatoires, marquez les champs facultatifs avec "(facultatif)" dans le libellé ;
- si presque tous sont facultatifs, marquez les champs obligatoires avec "(obligatoire)".

Un astérisque seul ne suffit pas : tout le monde ne sait pas ce qu'il signifie, et le lecteur d'écran le lit comme "astérisque". Dans le code, l'attribut `required` indique au navigateur et au lecteur d'écran que le champ est obligatoire. Si vous utilisez les messages du composant plutôt que ceux du navigateur, ajoutez `novalidate` au formulaire : sinon, le navigateur affiche ses propres bulles, qui ne suivent pas le design system et disparaissent après quelques secondes.

### Comment écrire un message d'erreur

Le message est la partie que l'IA écrit le plus souvent de façon générique, et celle que l'utilisateur lit avec le plus d'attention. Un bon message dit ce qui ne va pas et comment le corriger.

| À éviter | Correct | Pourquoi |
|---|---|---|
| "Erreur" | "Saisissez une adresse e-mail valide, comme name@example.com." | Il dit quoi corriger et montre un exemple. |
| "Champ non valide" | "Le mot de passe doit comporter au moins 8 caractères." | Il donne le critère, pas seulement le verdict. |
| "Format incorrect" | "Le code postal comporte cinq chiffres, par exemple 75001." | Il montre le format attendu. |
| "Champ obligatoire" | "Saisissez votre nom." | Il dit quoi faire, pas quelle règle a été enfreinte. |

*Tableau 3.4 : messages d'erreur génériques et versions qui disent comment corriger.*

Trois règles pratiques :

- **Gardez le même niveau de formalité** que le reste du produit, et ne changez pas de ton d'un champ à l'autre.
- **Ne rejetez pas la faute sur l'utilisateur.** "Saisissez une adresse e-mail" vaut mieux que "Vous vous êtes trompé d'adresse e-mail".
- **Écrivez le message près du champ**, jamais seulement en haut de la page ou dans une notification qui disparaît.

### La bordure doit être visible

La bordure des champs utilise `border.input`, c'est-à-dire `neutral.500` (`#64748b`), qui atteint 4,76:1 sur blanc. Nous avons ajouté ce token sémantique exprès. La bordure la plus claire des composants, `border.default` (`#cbd5e1`), a un rapport de 1,48:1 : elle convient pour séparer une carte du fond, mais un champ avec cette bordure semble éteint, et les personnes malvoyantes ne le distinguent pas.

Le chapitre 2 a montré que les éléments non textuels nécessaires à la compréhension de l'interface exigent au moins 3:1, et que la bordure du bouton secondaire peut ne pas y arriver parce que le bouton se reconnaît à son texte. Le champ est le cas inverse : un champ vide n'a pas de texte, et la bordure est le seul signe qu'on peut y écrire. C'est pourquoi `border.input` doit dépasser 3:1, et sa `$description` le dit.

La bordure d'erreur respecte elle aussi le seuil : `border.danger` est `danger.600`, à 4,83:1 sur blanc. Le texte de l'erreur utilise en revanche `text.danger`, c'est-à-dire `danger.700`, plus foncé, qui atteint 6,47:1 : pour le texte, le seuil est de 4,5:1, et une marge supplémentaire garde le message lisible même sur des écrans peu contrastés.

> **Limites connues : les couleurs forcées.** Avec le contraste élevé de Windows (en CSS, `forced-colors: active`), le navigateur remplace les couleurs de la page par celles que l'utilisateur a choisies. Les bordures, les contours et le texte restent, avec les couleurs système ; les fonds et les ombres disparaissent. Un signal fait seulement d'un fond ou d'un `box-shadow` disparaît avec eux. Dans le système, c'est arrivé à deux composants des chapitres suivants : la barre de l'état indéterminé de la case à cocher (chapitre 15), qui est un fond, et l'option active de la combo box (chapitre 4), marquée par une ombre intérieure. Un bloc `@media (forced-colors: active)` avec des couleurs système (`CanvasText`, `Highlight`, `HighlightText`) les corrige, dans la version active et dans le paquet. Le test a été fait avec l'émulation de Chromium (dans Playwright, `forcedColors: 'active'`), qui est une approximation : le vrai test se fait sous Windows, avec un thème à contraste élevé.

## Le composant card

Une carte regroupe des informations qui vont ensemble : une commande, une expédition, un profil.

```html
<article class="card">
  <h2 class="card__title">Order no. 1042</h2>
  <p class="card__body">Delivery expected on Thursday.</p>
  <div class="card__actions">
    <a class="button button--secondary" href="/orders/1042">View details</a>
  </div>
</article>
```

![Comparaison entre une carte à éviter, entièrement cliquable et inaccessible au clavier, et une carte bien faite, avec un bouton à l'intérieur accessible avec Tab](images/03-03-card-right-wrong.svg)

*Figure 3.3 : à gauche, la carte cliquable à éviter. À droite, la carte avec l'action à l'intérieur.*

### La carte n'est pas un bouton

La carte n'a pas d'états interactifs. Elle ne change pas d'apparence au survol, et elle n'est pas cliquable dans son ensemble. C'est le point le plus important du composant.

La raison est pratique. Si vous mettez un `onclick` sur un `div` qui représente une carte, les personnes qui utilisent le clavier ne l'atteignent pas avec Tab, et le lecteur d'écran ne l'annonce pas comme une action. Une action va à l'intérieur de la carte, sous forme de bouton ou de lien, et a ses propres états.

Il existe une façon accessible de rendre toute la carte cliquable : un vrai lien dans le titre, dont le pseudo-élément `::after` s'étend pour couvrir la carte. Cela fonctionne au clavier et avec le lecteur d'écran, mais avec des limites : le texte de la carte ne peut plus être sélectionné, et si la carte contient aussi un autre bouton, les deux cibles se chevauchent. Le système ne le prévoit pas pour l'instant. Si un jour c'est nécessaire, ce sera une variante documentée, `card--link`, et non un `onclick` ajouté à une page : c'est exactement le cas décrit plus loin dans "Quand un composant ne suffit pas".

### Titres, hiérarchie et actions

Le titre est un `h2` ou un `h3`, et non un `div` avec la grande classe. Ainsi, les personnes qui utilisent un lecteur d'écran trouvent les cartes dans la liste des titres de la page. Le choix entre les deux dépend de la page : si les cartes se trouvent sous un titre `h2`, leurs titres sont des `h3`. La classe `card__title` donne l'apparence, la balise donne la position dans la hiérarchie ; les deux sont indépendantes, et c'est pourquoi le composant n'impose pas la balise.

L'élément extérieur est `article` quand la carte a un sens toute seule, comme une commande ou un article. Pour un simple groupe d'informations dans une page, comme "Livraison" dans un récapitulatif, une `section` ou un `div` conviennent aussi.

Enfin, les actions. La règle "un seul bouton principal par écran" s'applique aussi à l'intérieur des cartes. Une carte qui est le contenu principal de la page peut avoir une action `primary`. Dans une liste de dix cartes, en revanche, dix boutons principaux signifient qu'aucun n'est le principal : là, les actions sont `secondary` ou de simples liens.

## Assembler les composants : un formulaire

Un composant est rarement seul. Le cas le plus courant est un formulaire : plusieurs champs et un bouton d'envoi. Vous voyez ici les règles qui concernent le formulaire dans son ensemble, et aucun composant en particulier.

```html
<form novalidate>
  <div class="field">
    <label class="field__label" for="name">Name</label>
    <input class="input" id="name" name="name" type="text"
           autocomplete="given-name" required>
  </div>
  <div class="field">
    <label class="field__label" for="email">Email</label>
    <input class="input" id="email" name="email" type="email"
           autocomplete="email" required>
  </div>
  <div class="field">
    <label class="field__label" for="notes">Notes (optional)</label>
    <input class="input" id="notes" name="notes" type="text">
  </div>
  <button class="button button--primary" type="submit">Submit request</button>
</form>
```

**Une seule colonne.** Les champs vont les uns sous les autres. Sur les petits écrans, c'est aussi la seule mise en page qui fonctionne sans défilement horizontal. Deux champs côte à côte seulement quand ils forment vraiment une paire, comme le code postal et la ville.

**L'espacement vient des tokens.** Entre un champ et le suivant, on met un espacement de l'échelle, par exemple `space-lg`, et non une marge écrite à la main. Le système n'a pas de composant qui fixe l'espacement entre les champs : c'est la page qui le choisit. La grille du chapitre 4 dispose des éléments identiques, pas les champs d'un formulaire.

**Le bouton à la fin.** L'action principale vient après le dernier champ, alignée à gauche comme les champs. Un seul bouton principal par écran, comme nous l'avons écrit dans `CLAUDE.md`.

**Le texte du bouton dit l'action.** "Envoyer la demande" ou "Enregistrer", et non "OK" ou "Continuer" : la personne qui lit le bouton seul, par exemple avec le lecteur d'écran, doit comprendre ce qui va se passer.

**L'ordre de tabulation suit l'ordre visuel.** La touche Tab passe d'un champ au suivant dans l'ordre du code, pas selon la position à l'écran. Si la mise en page est en colonne et que le code suit la colonne, le problème ne se pose pas. Évitez d'utiliser `tabindex` avec des valeurs positives pour changer l'ordre : cela rend la navigation imprévisible.

**Entrée envoie.** Appuyer sur Entrée dans un champ de texte envoie le formulaire : c'est le comportement standard, et beaucoup d'utilisateurs s'y fient. Cela ne fonctionne que si le formulaire a un bouton `type="submit"`. Ne le bloquez pas, et ne confiez pas l'envoi à un bouton `type="button"` avec JavaScript.

## Tester au clavier

Vous pouvez vérifier un composant avec la souris, mais le test le plus utile se fait sans. Voici une vérification de dix minutes, à faire sur chaque formulaire.

1. Ouvrez la page et appuyez sur Tab depuis le début. Le focus doit atteindre chaque champ et le bouton, dans l'ordre, et sauter les champs désactivés.
2. Vérifiez que le contour du focus est toujours visible, y compris sur le bouton et sur les liens des cartes.
3. Tapez dans un champ et appuyez sur Entrée : le formulaire doit être envoyé. Appuyez sur Espace sur un bouton : il doit s'activer.
4. Laissez un champ obligatoire vide et envoyez. Le message d'erreur doit apparaître sous le champ, et le focus doit se déplacer sur le premier champ en erreur.
5. Corrigez le champ : l'erreur doit disparaître sans nouvel envoi.
6. Activez un lecteur d'écran, si vous en avez un, et écoutez chaque champ : vous devez entendre le libellé (pas le placeholder), l'état "non valide" quand il y en a un, et le message.

Sous Windows, il y a NVDA, qui est gratuit ; sur Mac et iPhone, il y a VoiceOver, déjà inclus dans le système. Quelques minutes suffisent pour apprendre les commandes de base.

Ce test ne remplace pas un audit complet, mais il détecte la plupart des problèmes que l'on rencontre dans le travail quotidien. Le chapitre 17 le transforme en checklist.

## Comment documenter un composant

Tous les fichiers `README.md` des composants ont la même structure. Ce n'est pas un hasard : une structure fixe est facile à écrire pour vous, et facile à lire pour l'IA, qui sait où chercher chaque information.

| Section | Ce qu'elle contient | Pourquoi l'IA en a besoin |
|---|---|---|
| **Titre et description** | Une phrase sur ce qu'est le composant | Pour comprendre si c'est le bon |
| **Quand l'utiliser** | Les cas d'usage, et ceux qui demandent autre chose | Pour ne pas l'utiliser au mauvais endroit |
| **Anatomie** | Les parties et leurs classes | Pour écrire le HTML complet, sans oublier de morceaux |
| **Variantes et états** | Chaque variante et chaque état, avec la façon de l'obtenir | Pour ne pas inventer de classes pour un état |
| **Règles** | Ce que le CSS ne peut pas imposer | Pour respecter les choix qui ne se voient pas dans le code |
| **Exemple** | Un fragment de HTML correct, à copier | Pour partir d'un modèle correct |

*Tableau 3.5 : sections du `README.md` d'un composant.*

La section la plus importante est "Quand l'utiliser", et en particulier sa seconde moitié : quand *ne pas* l'utiliser. Un assistant qui sait seulement que le bouton existe l'utilisera aussi pour naviguer. Un assistant qui lit "pour naviguer, utilisez un lien" choisit le bon élément.

Les règles s'écrivent sous forme de consignes, avec la raison : "La carte n'est pas cliquable dans son ensemble : les personnes qui utilisent le clavier ne peuvent pas l'atteindre". Une règle sans raison est suivie à la lettre, mais n'est pas appliquée aux cas similaires ; une règle avec sa raison se généralise.

### Demander un composant à l'IA

Avec les README en place, une demande peut être courte :

> Ajoutez à la page de la commande un formulaire pour changer l'adresse e-mail. Utilisez les composants `input` et `button` de la version active du design system, en suivant leurs README.

Et la vérification du résultat devient une liste, pas une impression :

- chaque champ a-t-il `label`, `type` et `autocomplete` ?
- les messages sont-ils reliés avec `aria-describedby` ?
- chaque `<button>` a-t-il un `type` ?
- n'y a-t-il qu'un seul bouton `primary` ?
- y a-t-il des classes qui n'existent pas dans les composants ?

La dernière question est la plus révélatrice. Une classe inventée, comme `input--large` ou `card__footer`, est le signe que l'assistant a trouvé un cas que personne n'avait prévu et l'a résolu seul. C'est le moment de décider si ce cas mérite une variante, et non de l'accepter en silence.

## Quand un composant ne suffit pas

Le système a trois composants de base, et tout ce dont vous avez besoin n'existe pas forcément. Le champ qui suggère des valeurs à partir d'une longue liste arrive au chapitre 4, avec la combo box. Le menu déroulant arrive au chapitre 4, sous la forme d'un `select` natif avec la classe du champ, et la case à cocher au chapitre 15. Les boutons radio et la zone de texte multiligne ne font pas partie du livre : s'ils sont nécessaires, on les propose, comme tout composant qui manque. L'ombre de la carte n'existe pas, parce qu'elle n'est pas encore nécessaire.

Ce qui compte ici, c'est la règle que nous avons écrite dans `CLAUDE.md` : si un élément non prévu est nécessaire, l'IA ne l'invente pas. Elle le signale et propose l'ajout, avec les tokens et la documentation dans la même étape. Un composant ajouté à la hâte, sans documentation, est le moyen le plus rapide de faire grandir les incohérences que le système devait éviter.

Une proposition utile a toujours la même forme :

1. **le cas** : quel écran en a besoin, et pourquoi les composants existants ne suffisent pas ;
2. **la forme minimale** : une variante d'un composant existant, si cela suffit, avant un nouveau composant ;
3. **les tokens** : ceux qui existent et qu'il utiliserait, et les nouveaux dont il aurait besoin ;
4. **la documentation** : le brouillon du README, avec quand l'utiliser et quand ne pas l'utiliser.

Le point 2 résout souvent tout. Une zone de texte, par exemple, est presque un `input` : même libellé, mêmes messages, mêmes états. Elle peut devenir un élément `<textarea class="input">` documenté dans le README de l'input, au lieu d'un nouveau composant.

D'autres fois, un nouveau composant est vraiment nécessaire, parce que le comportement est différent : c'est le cas de la combo box, qui a ses propres règles de clavier, et de la grille, qui n'est pas un élément mais une façon de disposer les éléments. Le chapitre 4 les traite.

## Le dépôt après ce chapitre

```text
design-system/chapter-03/
├── tokens/
│   ├── tokens.json     # ajoutés : text.danger, border.input, border.danger
│   └── tokens.css      # les mêmes variables en CSS
├── components/
│   ├── button/         # même CSS qu'au chapitre 2, README avec type, lien et désactivé
│   ├── input/          # champ de texte avec libellé, états et messages
│   └── card/           # conteneur d'informations, sans états interactifs
└── docs/
    └── usage-rules.md
```

Les trois nouveaux tokens sont sémantiques et pointent vers des tokens primitifs qui existaient déjà : aucune nouvelle couleur n'a été nécessaire. C'est le cas le plus courant, et c'est le signe que l'échelle du chapitre 2 était assez riche.

Les versions des chapitres 1 et 2 restent telles qu'elles sont.

## Essayez : une erreur à moitié signalée

Ouvrez `design-system/chapter-03/components/input/input.html` dans le navigateur. Le premier champ est normal, le deuxième est en erreur, le troisième est en lecture seule et le quatrième est désactivé.

Essayez maintenant de "casser" le champ en erreur de deux façons différentes, et observez ce qui change.

**1. Retirez le message, gardez l'attribut.** Supprimez le paragraphe `password-error` et gardez `aria-invalid="true"` sur le champ. La bordure reste rouge, mais personne ne dit ce qui ne va pas. C'est l'erreur que l'IA fait le plus souvent quand vous lui demandez de "mettre en évidence les champs incorrects" : de la couleur, mais pas d'explication.

**2. Gardez le message, retirez le lien.** Remettez le paragraphe et retirez `aria-describedby` du champ. À l'œil, tout semble correct. Mais si vous activez un lecteur d'écran et placez le focus sur le champ, vous entendez "Password, non valide" et rien d'autre : le message est dans la page, mais il n'est pas relié au champ.

Le second cas est le plus piégeux, parce qu'il passe la vérification visuelle. C'est la raison pour laquelle le test au lecteur d'écran fait partie de la vérification.

À la fin, remettez le fichier dans son état d'origine.

## Questions fréquentes

**Pourquoi le survol ne change-t-il pas le champ ?** C'est un choix du système, pas une règle universelle. Au survol, un bouton signale qu'il se passe quelque chose quand on appuie dessus ; un champ n'a rien de nouveau à dire, parce que la bordure montre déjà qu'on y écrit. Moins d'états, c'est aussi moins de combinaisons à vérifier. Beaucoup de systèmes foncent la bordure au survol, et ce n'est pas une erreur ; si vous l'ajoutez, cela doit devenir un état documenté dans le README.

**Le message d'erreur peut-il aller dans une infobulle ?** Non. Une infobulle n'apparaît qu'au survol, et elle n'est ni accessible au clavier ni lue de façon fiable par le lecteur d'écran. Le message reste sous le champ, toujours visible.

**Pourquoi la carte n'a-t-elle pas d'ombre ?** La bordure suffit à la séparer du fond, et une ombre exigerait un nouveau token, de type `shadow` (voir l'annexe A). Le système ne prend pas ce type en charge aujourd'hui : l'ajouter voudrait dire étendre le validateur, qui accepte cinq types (chapitre 6), le build et le thème Tailwind, qui bloque `shadow-sm` (chapitre 7). On le fera quand une page en aura vraiment besoin.

**Un champ désactivé doit-il respecter les exigences de contraste ?** Les composants désactivés sont exemptés des exigences de contraste des WCAG, parce qu'ils ne sont pas actifs. Le texte désactivé utilise `text.muted` sur `surface.subtle`, avec un rapport de 4,34:1, en dessous des 4,5:1 du texte normal. Cela convient pour un champ désactivé, mais `text.muted` ne doit pas être utilisé pour un texte que l'utilisateur doit lire ou corriger. Un champ en lecture seule, qui doit être lu, utilise d'ailleurs `text.default`.

**Pourquoi `input` a-t-il `width: 100%` ?** Parce qu'un champ s'adapte à son conteneur : c'est la mise en page qui décide de la largeur, pas le composant. Le CSS utilise aussi `box-sizing: border-box`, pour que la largeur inclue le padding et la bordure, et que le champ ne déborde pas de son conteneur.

**Puis-je utiliser un composant d'une bibliothèque externe ?** Le système ne l'interdit pas, mais `CLAUDE.md` demande de ne pas ajouter de dépendances sans confirmation. Une bibliothèque apporte ses propres couleurs, ses propres états et ses propres classes : il faudrait l'adapter aux tokens, et la documenter comme un composant du système.

## Récapitulatif

- Un composant, c'est du code, des états et de la documentation, et il ne vaut quelque chose que si les trois existent. La documentation suit toujours la même structure.
- Les variantes se choisissent avec des classes ; les états viennent des attributs et du navigateur, pour que l'apparence et l'accessibilité ne puissent pas diverger.
- Un bouton fait, un lien emmène ailleurs. Chaque `<button>` a un `type`.
- Le champ a toujours un libellé visible : le placeholder ne le remplace pas. Chaque message est relié avec `aria-describedby`.
- L'erreur est communiquée de trois façons : la couleur, le message texte et `aria-invalid`. Le message dit comment corriger, et il apparaît quand l'utilisateur envoie, pas pendant qu'il tape.
- Une valeur à lire est `readonly` ; `disabled` est pour ce qu'on ne peut pas utiliser pour le moment, avec la raison écrite.
- La bordure des champs utilise un token avec un contraste d'au moins 3:1, et non la bordure décorative.
- La carte n'est pas cliquable dans son ensemble : les actions sont à l'intérieur, sous forme de boutons ou de liens, et respectent la règle du bouton principal unique.
- Ce qui manque ne s'invente pas : on le propose, avec le cas, la forme minimale, les tokens et la documentation.

Le chapitre suivant passe aux composants avancés : une grille pour disposer les composants dans la page, la combo box, pour choisir une valeur dans une longue liste, avec ses règles de clavier, et le tableau de données, pour comparer des valeurs ligne par ligne.

## Erreurs courantes

**Le placeholder à la place du libellé.** C'est l'erreur la plus fréquente, et l'IA la fait souvent quand la demande dit "un simple champ e-mail". Le champ a l'air épuré, mais la personne qui le remplit perd le rappel dès qu'elle tape.

**Le message non relié.** Le message est sous le champ, mais `aria-describedby` manque. Les personnes qui voient le lisent, celles qui utilisent un lecteur d'écran non.

**Le bouton sans `type`.** Un "Annuler" dans un formulaire, sans `type="button"`, envoie le formulaire.

**`type` et `autocomplete` absents.** Un `type="text"` pour l'e-mail ou le téléphone oblige l'utilisateur à chercher l'arobase ou les chiffres sur le mauvais clavier, et le navigateur ne peut pas remplir le champ.

**Une carte cliquable.** Un `div` avec `onclick` et le style d'une carte n'est pas un bouton. Utilisez un bouton ou un lien à l'intérieur de la carte.

**Un bouton principal par carte.** Dans une liste de cartes, chacune avec son bouton `primary`, aucune action n'est plus importante que les autres.

**Désactivé au lieu de lecture seule.** Un code client dans un champ `disabled` ne peut pas être copié, ne s'atteint pas avec Tab et a un contraste réduit. Si la valeur doit être lue, le champ est `readonly`.

**Une couleur fixe pour la bordure d'erreur.** Écrire `border-color: red` dans une page contourne les tokens. La bordure d'erreur est `border.danger`, et si la marque change, elle change à un seul endroit.

**Une bordure de champ trop claire.** Utiliser `border.default` pour les champs fait paraître désactivés même les champs actifs. La bordure des champs est `border.input`.

**Une erreur générique.** "Erreur" ou "Champ non valide" ne dit pas à l'utilisateur quoi faire. Le message doit dire comment corriger.

## Questions de révision

Vérifiez les trois composants avec cette liste :

- [ ] Chaque champ a un libellé visible relié avec `for`.
- [ ] Chaque champ a le bon `type` et, s'il demande une donnée personnelle, le bon `autocomplete`.
- [ ] Chaque message, d'aide ou d'erreur, est relié au champ avec `aria-describedby`.
- [ ] Un champ en erreur a `aria-invalid="true"` et un message qui dit comment corriger.
- [ ] Les valeurs à lire sont `readonly`, et non `disabled`.
- [ ] Chaque `<button>` a un `type`.
- [ ] Les liens qui ressemblent à des boutons sont des `<a>`, et les boutons ne changent pas de page.
- [ ] Le focus clavier est visible sur le bouton, sur le champ et sur le lien de la carte.
- [ ] La carte n'a ni `onclick` ni état de survol.
- [ ] Il n'y a qu'un seul bouton `primary` par écran, en comptant aussi ceux des cartes.
- [ ] Aucun composant ne contient de valeur de couleur fixe, et aucune page n'utilise de classes que les composants ne définissent pas.
- [ ] Le formulaire se parcourt avec Tab dans l'ordre visuel et s'envoie avec Entrée.

## Exercice

Ajoutez un champ "Numéro de téléphone" avec ces exigences :

- un libellé visible ;
- le `type` et l'`autocomplete` adaptés à un numéro de téléphone ;
- un texte d'aide qui indique le format attendu, relié au champ ;
- un état d'erreur avec un message qui dit quoi corriger, ajouté au texte d'aide sans le remplacer.

Écrivez le champ en utilisant uniquement les classes d'`input`. Ne créez pas de nouvelles classes. Si vous pensez qu'il manque quelque chose, écrivez-le sous forme de proposition, avec la forme vue dans "Quand un composant ne suffit pas", et ne l'implémentez pas.

Demandez ensuite le même champ à un assistant IA, d'abord sans consignes, puis en lui indiquant le README d'`input`. Comparez les trois résultats avec la liste de révision.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve dans l'annexe D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
