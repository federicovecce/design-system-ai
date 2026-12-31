<!--
Niveau : intermédiaire
Dépendances : chapitres 4, 8, 11, 12, 13 et 14
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 15 : écrans d'entreprise

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez composer un écran avec des filtres, un tableau, un détail et des actions groupées, gérer ses états, et demander l'écran entier à l'IA.

Les composants seuls ne font pas une application. Un écran d'entreprise est une liste de données avec des filtres, un tri, un panneau de détail et des actions qui touchent plusieurs lignes à la fois. Aucune de ces pièces n'est difficile à écrire seule. Le problème est de les assembler de façon cohérente, et de dire à l'assistant IA ce qu'il doit garder ensemble.

Ce chapitre construit un écran d'exemple, la liste des commandes, en utilisant seulement les composants de `src/`. Là où un composant manque, le chapitre le dit au lieu de l'inventer, comme le demande `CLAUDE.md` : un seul, la case à cocher, a été ajouté après confirmation.

Version du design system : `design-system/chapter-15/`. Application : `example-app/`, page `enterprise.html`.

La version part de celle du chapitre 14 : elle a déjà les traductions du chapitre 10, les formats de l'utilisateur, les dates et les fuseaux horaires des chapitres 11, 12 et 13, et les thèmes du chapitre 14. L'écran les utilise : chaque texte est une clé, chaque montant et chaque date passent par les formats de l'utilisateur, et chaque couleur est un rôle qui change avec le thème.

![Anatomie de l'écran Orders : titre, filtres, actions groupées au-dessus du tableau avec les colonnes Order, Customer, Status, Date et Total, panneau de détail à droite et région d'état](images/15-01-enterprise-screen-anatomy.svg)

*Figure 15.1 : les parties de l'écran Orders, de haut en bas : titre, filtres, région d'état, actions groupées et tableau, avec le panneau de détail à droite.*

## Des composants aux modèles d'écran

Un composant est une pièce : un bouton, un champ, un tableau. Un modèle d'écran est une solution qui revient dans plusieurs écrans, faite de plusieurs composants placés dans un certain ordre. "Liste avec filtres et panneau de détail" est un modèle. "Long formulaire en sections" en est un autre.

Les modèles aident l'IA pour la même raison qu'ils aident les collègues : sans description, chaque écran sort différent du précédent. Un modèle documenté dit quels composants utiliser, dans quel ordre, avec quels états, et ce qu'il ne faut pas faire. C'est pourquoi le modèle de ce chapitre vit à trois endroits :

- `docs/enterprise-screens.md`, dans le dossier du design system : la description, avec les règles et les cas à éviter ;
- `example-app/enterprise.tsx` : l'écran qui fonctionne, que l'IA peut lire comme exemple ;
- les stories des composants dans `src/ui/`, qui montrent chaque pièce seule.

## La structure de l'application

L'écran de ce chapitre se trouve dans une page à part. La page a trois parties :

- le titre, `h1`, avec le nom de la section : "Orders" ;
- la zone des filtres ;
- la zone du contenu, avec la liste à gauche et le détail à droite.

L'en-tête général de l'application, la navigation latérale et le fil d'Ariane (breadcrumb) n'y sont pas. Il n'y a pas de composant de navigation dans le système : quand il en faudra un, il faudra le proposer et le documenter comme les autres. Sur les petits écrans, la colonne du détail passe sous la liste, comme le montre la classe `lg:flex-row` : le point de rupture `lg` est celui de `docs/breakpoint.md`, et la mise en page à deux colonnes ne commence qu'à partir de 64 rem.

Le titre de la page est un `h1`, une seule fois. Chaque section a un `h2` (Filters, List), et les panneaux utilisent `Card` avec le bon niveau de titre.

## Filtres et tri

Le filtre est un choix de la page, pas du tableau. La page garde l'état des filtres (texte recherché, statuts choisis), calcule les lignes qui passent avec `useMemo`, et ne passe que celles-ci à la `Table`. Le tableau fait une seule chose : il trie les lignes qu'il reçoit.

![De la recherche au tableau trié : les filtres de la page choisissent les lignes, le tableau ne reçoit que celles-ci et montre le tri avec aria-sort](images/15-02-filter-sort-flow.svg)

*Figure 15.2 : la page filtre, le tableau trie. Seule la colonne triée déclare `aria-sort` ; le signe ▲ est décoratif.*

Dans le code :

```tsx
function filterOrders(orders: Order[], search: string, selectedStatuses: string[]): Order[] {
  const q = search.trim().toLowerCase();
  return orders.filter(
    (o) =>
      (selectedStatuses.length === 0 || selectedStatuses.includes(o.status)) &&
      (q === '' || o.customer.toLowerCase().includes(q) || o.id.includes(q)),
  );
}

const filtered = useMemo(
  () => filterOrders(orders, search, selectedStatuses),
  [orders, search, selectedStatuses],
);

<Table caption={t('list.caption', { n: filtered.length })} columns={columns} rows={filtered} getRowKey={(o) => o.id} />
```

Trois choix de ce code méritent une explication.

**Filtres dans le navigateur ou sur le serveur ?** Dans cet exemple, les données sont en mémoire, donc le filtre s'exécute dans le navigateur. Avec des milliers de lignes, le filtre va sur le serveur : la page envoie le texte recherché et reçoit seulement les lignes de la page. Aujourd'hui `Table` trie lui-même les lignes qu'il reçoit ; avec le serveur, il faudrait donc laisser le tri au serveur, et changer le composant pour qu'il ne trie pas à nouveau. C'est une modification à proposer, pas à faire dans ce chapitre.

**État vide du filtre.** Quand aucun statut n'est choisi, le filtre ne filtre pas. Le texte sous le champ le dit : "No selection: shows all statuses." Un filtre qui cache tout sans le dire est la première erreur que l'on commet en écrivant ces écrans.

**Le filtre dit ce qu'il a fait.** Qui voit le tableau remarque que les lignes ont changé. Qui utilise un lecteur d'écran est en train de taper dans le champ de recherche, et ne sait rien de la liste. C'est pourquoi le filtre est une fonction à part, `filterOrders()` : la liste l'utilise, et la page l'utilise pour compter les lignes et écrire le résultat dans la région d'état, "2 orders found." ou "No orders match the filters". La région est décrite plus loin, dans la section sur les notifications. Pendant la saisie de la recherche, cependant, une annonce à chaque touche interromprait le lecteur d'écran à chaque lettre : le résultat arrive après une pause dans la saisie, environ une demi-seconde, avec un `setTimeout` que la touche suivante annule. Choisir un statut dans le `ComboBox` est un seul geste, et il est annoncé tout de suite.

Le champ de recherche est un `Input` de type `search`, avec un libellé et un texte d'aide. Le statut est un `ComboBox` en mode multiple, avec une liste comme valeur : ainsi une sélection vide est une liste vide, et aucun bouton "Clear" n'est nécessaire pour l'effacer.

## Tableaux avec beaucoup de données

Le tableau de l'exemple a cinq colonnes. La première colonne a la case à cocher "Select all" dans son en-tête, et dans chaque ligne une case à cocher avec le numéro de la commande comme libellé : elle sélectionne la ligne. Pour cette raison, la colonne n'est pas triable : son en-tête est une case à cocher, et `Table` ne met pas de bouton de tri autour d'une case à cocher. La colonne `Customer` est un bouton qui ouvre le détail. Son nom accessible est "Northwind Ltd: open the details of order 1042" : il contient le texte visible, comme l'exige la règle sur le nom visible dans le libellé, et il dit aussi de quelle commande il s'agit. La case à cocher a la classe `whitespace-nowrap`, ainsi le numéro ne passe pas à la ligne dans une colonne étroite.

Les autres colonnes suivent les règles de `components/table/README.md` : en-têtes `th`, montants alignés à droite avec `align: 'end'`. La date de la commande est une date calendaire, donc dans les données c'est un `IsoDate` (chapitre 12), et la cellule l'affiche avec le composant `DateText` dans le format de l'utilisateur. Le tableau trie la valeur des données, pas le texte affiché : sous la forme `YYYY-MM-DD`, l'ordre alphabétique est aussi l'ordre chronologique, quel que soit le format dans lequel l'utilisateur lit la date.

Trois aspects des tableaux avec beaucoup de données ne sont pas dans cet exemple, et il vaut mieux le dire clairement :

- **Pagination.** Il n'y a pas de composant de pagination. Avec la liste complète dans la page, le tableau défile simplement. Avec des milliers de lignes, la pagination doit être proposée comme nouveau composant.
- **Colonnes fixes et choix des colonnes.** Le tableau défile horizontalement à l'intérieur de `.table-wrap`, comme le dit son README. Les colonnes fixes et le menu pour les masquer demandent un nouveau composant, et ne sont pas dans le système.
- **Virtualisation.** N'afficher que les lignes visibles rend le tableau rapide avec des milliers de lignes, mais la liste se lit mal avec un lecteur d'écran si les lignes sortent du DOM. Elle se choisit avec soin, et se vérifie avec un vrai lecteur d'écran.

### Quand les données ne tiennent pas en mémoire

L'exemple a huit commandes en mémoire. Avec des milliers de lignes, le travail passe au serveur, et la forme de la conversation change :

- **la requête porte la page, la taille, le tri et les filtres** ; la réponse porte les lignes de la page et le total, dont la pagination et le comptage ont besoin ("1 240 commandes trouvées") ;
- **`aria-sort` suit le tri appliqué par le serveur**, pas celui que le tableau ferait tout seul : l'en-tête déclare l'état réel des données ;
- **"Select all" demande un choix explicite** : toutes les lignes de la page, ou tous les résultats des filtres. Dans le second cas, l'action envoie au serveur les filtres, pas une liste d'identifiants que la page n'a pas ;
- **les filtres, le tri et la page vivent dans l'adresse**, ainsi une liste se partage et le bouton retour fonctionne.

Les alternatives à la pagination sont la densité compacte, qui afficherait plus de lignes par écran mais reste une proposition au chapitre 14, et la virtualisation, avec les limites décrites dans la section "Tableaux avec beaucoup de données". L'annexe C applique cette forme à l'application d'exemple, avec les données en mémoire mais avec les filtres et la page dans l'adresse.

## Sélection et actions groupées

Les actions groupées, comme supprimer plusieurs commandes ou les marquer ensemble, travaillent sur une sélection : l'utilisateur coche les lignes. La case à cocher est le composant `Checkbox` de ce chapitre, avec son libellé visible et l'état indéterminé. Nous l'avons ajouté après avoir demandé confirmation, comme l'exige la règle 10 de `CLAUDE.md`.

Dans l'exemple, la sélection ne s'applique qu'aux lignes visibles. Quand vous changez de filtre, les lignes masquées sont désélectionnées : ainsi aucune action ne touche des commandes que l'utilisateur ne voit pas. "Mark as shipped" change le statut des commandes sélectionnées qui ne sont pas encore expédiées, et "Delete selected" supprime les commandes sélectionnées. Le nombre dans le bouton dit combien de commandes l'action touche : "Mark as shipped (2)". Sans ligne sélectionnée, les deux boutons sont désactivés.

La case "select all" se trouve dans l'en-tête de la colonne de sélection. `Table` le permet avec la colonne `sortable: false`, qui retire le bouton de tri et laisse l'en-tête tel quel. La case est indéterminée quand seules certaines lignes sont sélectionnées. Le prix est que la colonne des numéros de commande ne peut pas être triée : une colonne de sélection et une colonne triable demanderaient deux colonnes avec des clés différentes.

Une action qui supprime plusieurs données demande toujours une confirmation. Dans l'exemple, la confirmation est une carte qui apparaît sous les boutons, avec le nombre de commandes sélectionnées et le texte "This cannot be undone." Le focus va sur le bouton de confirmation, et le bouton "Cancel" remet l'écran comme il était. Le bouton de confirmation a `aria-describedby` sur le texte de la carte : avec le focus sur le bouton, le lecteur d'écran lit "Delete 3 orders" puis l'avertissement, qui sinon resterait un paragraphe que personne ne lit.

![Suppression groupée avec confirmation : le bouton ouvre une carte qui reçoit le focus, la confirmation indique le nombre, Cancel ne change rien](images/15-03-bulk-delete-confirmation.svg)

*Figure 15.3 : la suppression groupée en trois étapes. La confirmation reçoit le focus et indique le nombre ; Cancel ne change rien et ramène le focus au bouton de départ.*

```tsx
{confirmOpen && (
  <Card title={t('list.confirmTitle')} level={3}>
    <p id={confirmTextId}>{plural('list.confirmText', selected.length)}</p>
    <Button variant="danger" ref={confirmRef} aria-describedby={confirmTextId} onClick={deleteSelected}>
      {plural('list.confirmDelete', selected.length)}
    </Button>
    <Button variant="secondary" onClick={cancelDelete}>
      {t('action.cancel')}
    </Button>
  </Card>
)}
```

C'est React qui génère l'id du texte, avec `const confirmTextId = useId();` en haut de la page : comme pour les champs du chapitre 8, un id écrit à la main se répéterait si la même page, ou deux confirmations, apparaissaient ensemble.

La carte n'est pas une boîte de dialogue : tant qu'elle est ouverte, le reste de la page reste actif. L'utilisateur peut décocher une ligne, et le nombre dans la carte se met à jour. Il peut même toutes les décocher : dans ce cas la carte se ferme toute seule, parce que "Delete 0 orders" n'est pas une question. C'est le prix de l'absence d'un composant de dialogue, et la page doit le gérer.

Deux règles du chapitre 3 s'appliquent ici. Le bouton de confirmation est `danger` et a un texte qui dit ce qu'il supprime, pas "Oui". Et il n'y a qu'un seul bouton `primary` : "Mark as shipped" est l'action principale, et "Delete" est `danger`, qui n'est pas principal.

Là où la sélection touche les données, il vaut la peine de rappeler la frontière : la page garde les lignes sélectionnées et décide quoi faire ; la case à cocher ne sait rien des données.

## Textes et thèmes dans l'écran

La règle 12 de `CLAUDE.md`, arrivée avec le chapitre 10, interdit les textes écrits dans le code. L'écran la respecte : titres, libellés, boutons et messages sont des clés de `src/i18n/messages.ts`, en anglais, italien, allemand, espagnol et français. Les clés de l'écran commencent par `list.` et `detail.`, celles de la case à cocher par `selection.`, et les statuts de la commande par `status.`.

Trois cas de l'écran montrent pourquoi les clés ne suffisent pas seules.

- **Les nombres demandent des pluriels.** "1 order deleted." et "3 orders deleted." sont deux clés, `list.deleted.one` et `list.deleted.other`, et `plural()` choisit entre elles avec les règles de la langue. Une phrase construite avec `n + ' orders'` serait fausse avec 1 en anglais, et dans d'autres langues aussi avec d'autres nombres.
- **Le statut est un code dans les données.** Dans les données, la commande a `status: 'shipped'`, pas le texte "Shipped". Le texte vient de `status.shipped`. Ainsi le filtre et l'action "Mark as shipped" comparent des codes, et ils ne cessent pas de fonctionner quand la langue change. La limite est le tri : `Table` trie selon la valeur des données, c'est-à-dire selon le code, et en anglais l'ordre des codes n'est pas l'ordre des textes. Les codes `pending`, `processing` et `shipped` placent "To be confirmed" avant "In preparation" et "Shipped", ce qui n'est pas l'ordre alphabétique. Depuis le chapitre 11, la `Table` compare les textes avec la langue et la région courantes, mais ici elle reçoit des codes, pas des textes : la comparaison est correcte, elle porte simplement sur la mauvaise chose. Trier selon le texte affiché est une modification du composant, à proposer.
- **Les données ne se traduisent pas, mais elles se formatent.** "Northwind Ltd" et "1042" sont des données, pas des textes de l'interface : ils n'ont pas de clés. Les montants et les dates restent des valeurs neutres dans les données (un nombre, un `IsoDate`), et `useFormatters().amount` et le composant `DateText` les écrivent dans le format choisi par l'utilisateur. Le format ne dépend pas de la langue, comme l'exige la règle 17 : l'écran peut se lire en français avec des dates et des montants au format allemand. Une page qui appellerait `Intl` avec le code de la langue ne passerait pas `npm run check:formats`.

Pour les thèmes, les composants ne demandent rien : ils n'utilisent que des rôles sémantiques, donc ils changent avec `data-theme`. La page, cependant, doit faire sa part, celle que le chapitre 14 appelle "l'attribut ne peint rien". Le `<body>` de `enterprise.html` a les classes `bg-surface-default text-text-default`. Sans elles, dans le thème sombre, la page prend le fond sombre par défaut du navigateur, à cause de `color-scheme` : cela semble fonctionner, mais le fond n'est pas `surface.default`, et les cartes finissent d'une couleur différente de la page qui les contient.

La langue, le format et le thème peuvent s'essayer depuis l'adresse : `enterprise.html?language=fr&format=de-DE&theme=dark`. La page lit les trois paramètres au démarrage, passe la langue au `LanguageProvider` et la région au `FormatProvider`, et écrit `lang` et `data-theme` sur l'élément `html`. Une valeur qu'elle ne connaît pas revient à la valeur par défaut : l'anglais et le format des États-Unis (`en-US`). C'est un moyen d'essayer, pas un sélecteur : une application réelle prend la langue, le format et le thème dans les préférences de l'utilisateur, comme l'expliquent les chapitres 10, 11 et 14.

La nouvelle case à cocher, en revanche, doit être vérifiée sur le fond sombre, comme l'exige la règle 15. La bordure de la case a un contraste de 3,75:1 sur le fond sombre. La case cochée atteint 3,06:1, juste au-dessus du seuil de 3:1, et la coche blanche à l'intérieur de la case a 5,83:1. Avec la marque 2, la case cochée descend à 2,42:1 sur le fond sombre : c'est la même limite connue que pour les boutons, et l'état se reconnaît à la coche blanche, qui a 7,38:1. La case à cocher désactivée a un contraste faible par choix, comme tout contrôle désactivé.

## Panneaux et détail

Le détail est une `Card` à droite de la liste. Il montre la commande choisie dans le tableau, ou une phrase qui dit comment en choisir une. Le bouton "Close details" remet le panneau dans son état vide.

Ouvrir le détail déplace le focus sur le panneau. Il y a deux raisons. Sur un écran étroit, le panneau se trouve sous la liste, à plus d'un écran de distance : sans le focus, vous touchez le nom du client et rien de visible ne se passe. Et qui utilise un lecteur d'écran, à n'importe quelle largeur, ne saurait pas que le panneau a changé. Avec le focus, le navigateur amène le panneau dans la vue et le lecteur d'écran lit son nom. À la fermeture, le focus revient au bouton du client d'où vous étiez parti, ainsi vous reprenez la liste au même point.

Le détail suit la commande seulement si elle existe encore : la page ne garde pas de copie de la commande, elle cherche le numéro choisi dans la liste actuelle. Si une action groupée supprime cette commande, le panneau redevient vide tout seul, sans erreur.

Le panneau est un `aside` avec un nom, donné par `aria-label`, et avec `tabIndex={-1}`, qui le rend atteignable depuis le code sans le mettre dans l'ordre de tabulation. Le nom sert deux fois : le lecteur d'écran le lit quand le panneau reçoit le focus, et il le liste parmi les points de repère (landmarks) de la page. `aria-labelledby` ne peut pas s'utiliser ici : le titre est à l'intérieur de `Card`, qui n'expose pas d'`id`.

## Les états d'un écran

Un écran a quatre états que l'utilisateur peut voir, et chacun doit être pensé.

![Les états de l'écran : plein et aucun résultat sont dans l'exemple, chargement et erreur n'ont pas de composant, l'accès refusé est une décision de produit](images/15-04-screen-states.svg)

*Figure 15.4 : quatre états de l'écran. Deux sont dans l'exemple, deux demandent un composant que le système n'a pas, et l'accès refusé est une décision de produit.*

- **Plein.** Le tableau avec les lignes, le détail, les actions.
- **Aucun résultat.** Quand les filtres ne trouvent rien, la page affiche une carte avec la raison et le bouton "Remove filters", à la place du tableau. Le tableau vide, avec seulement les en-têtes, ne dit rien : la story `NoData` de `Table` le montre, et le chapitre 9 le signale.
- **Chargement.** Le système n'a ni indicateur de chargement (skeleton) ni indicateur d'attente. Dans l'exemple, les données sont déjà en mémoire, donc l'état n'apparaît pas. Dès que les données viendront du serveur, il faudra les deux, et un composant doit être proposé.
- **Erreur.** Même chose : il n'y a pas de message d'erreur avec une action pour réessayer. Aujourd'hui la page ne peut pas dire à l'utilisateur ce qui s'est passé, et il faut le signaler.

Il y a un cinquième cas, l'accès refusé, qui n'est pas un problème de composant. Si une action n'est pas permise, il y a trois voies. La masquer, et dire quelque part qu'elle existe et qui peut l'exécuter. La montrer désactivée, avec la raison visible à côté : le `disabled` natif retire le bouton de l'ordre de tabulation, et les utilisateurs du clavier ne le trouvent pas, donc la raison ne peut pas vivre seulement dans le bouton. Ou bien `aria-disabled="true"` avec `aria-describedby` sur la raison : le bouton reste atteignable et explique pourquoi il ne fonctionne pas. `Button` accepte l'attribut et l'affiche atténué, comme le dit son README, mais il ne bloque pas le clic : la page doit l'ignorer dans son `onClick`. Dans tous les cas, la permission se vérifie aussi sur le serveur : un bouton masqué ne protège rien. Et les permissions peuvent s'appliquer par ligne et par action : une commande expédiée ne peut pas être supprimée, même si l'utilisateur peut supprimer les autres.

Tous les états, dans un tableau :

| État | Quand | Ce que la page affiche | Ce que le lecteur d'écran annonce |
| --- | --- | --- | --- |
| Plein | les données sont là | tableau, actions, nombre | le nombre, dans une région d'état |
| Vide initial | il n'y a encore aucune donnée | une phrase et l'action pour créer le premier élément | rien : la phrase se lit avec la page |
| Vide après filtre | les filtres ne trouvent rien | la raison et "Remove filters" | "No orders match the filters", dans la région d'état |
| Chargement | les données arrivent | un indicateur : il manque, à l'annexe C c'est `Loading` | "Loading" |
| Erreur | les données n'arrivent pas | le message et "Retry" : il manque, à l'annexe C c'est `Notice` | le message, tout de suite (`role="alert"`) |
| Erreur partielle | une action groupée ne réussit qu'en partie | quelles lignes ont réussi et lesquelles non | le résultat, avec les deux nombres |
| Données anciennes en cours de mise à jour | une liste déjà affichée est rechargée | la liste précédente, avec un indicateur de mise à jour | rien tant qu'elle ne change pas, puis le nombre |
| Session expirée | le serveur répond 401 | la connexion, puis le retour à la même page | le titre de la page de connexion |
| Conflit de modification | quelqu'un d'autre a changé la donnée | la nouvelle valeur et le choix entre garder et écraser | le message, tout de suite |
| Accès refusé | l'action n'est pas permise | l'action masquée ou désactivée, avec la raison | la raison, liée à l'action |

*Tableau 15.1 : les états de l'écran, avec ce qui se voit et ce qui s'annonce.*

Chaque état que le système prend en charge a sa story dans Storybook. L'état "Aucun résultat" de l'écran est dans l'exemple de la page, pas dans une story, parce que l'écran n'est pas dans `src/ui/` : la règle 11 de `CLAUDE.md` demande des stories pour les composants, pas pour les pages.

## Confirmations et notifications

Le système a la carte de confirmation, déjà vue dans la section sur les actions groupées. Il n'a ni boîte de dialogue ni notification temporaire (toast). C'est pourquoi l'écran utilise une région d'état, un `<p role="status">`, qui annonce le texte qui change : "3 orders marked as shipped." Le lecteur d'écran le lit sans déplacer le focus. La même région annonce le résultat des filtres : "2 orders found."

Elle a une limite : elle n'annonce un texte que lorsqu'il change. Deux actions identiques de suite, par exemple deux fois "1 order marked as shipped.", produisent le même texte, et la seconde n'est pas lue. Dans cet écran, cela arrive rarement ; là où cela arrive souvent, il faut un vrai composant de notification, et il fait partie de ceux qui manquent.

La règle pour les notifications est la suivante : si un message confirme une action, il va dans la région d'état. Si un message demande une décision, il se trouve dans une carte avec des boutons, et le focus va au premier bouton. Un toast qui disparaît après cinq secondes n'est pas accessible à lui seul : les utilisateurs d'un lecteur d'écran peuvent ne pas l'atteindre à temps.

## Demander un écran entier à l'IA

Quand vous demandez un écran, la demande doit dire quatre choses : les données, les actions, les états, les permissions. Un exemple :

> Créez un écran de liste des commandes dans `design-system/chapter-15/example-app/`, comme `enterprise.tsx`. Données : numéro, client, statut, date, total. Filtres : recherche par client et statut à choix multiple. Tri sur les colonnes de données, avec `aria-sort`. Sélection : une case à cocher pour chaque ligne et "Select all" dans l'en-tête. Action principale : "Mark as shipped" sur les lignes sélectionnées. Action destructive : "Delete selected", avec confirmation. États : plein, aucun résultat. Chaque texte est une clé dans `src/i18n/messages.ts`, en anglais, italien, allemand, espagnol et français, avec les pluriels pour les nombres. La date est un `IsoDate` affiché avec le composant `DateText` ; les montants passent par `useFormatters`. Utilisez seulement les composants de `src/` et les classes de mise en page du thème. Si un composant manque, dites-le-moi et ne le créez pas.

Après le résultat, relisez l'écran avec une checklist :

- chaque valeur de couleur, d'espacement et de police vient d'un token ou d'une classe du thème ;
- les montants et les dates passent par `useFormatters` et le composant `DateText`, jamais par `Intl`, et les dates dans les données sont des `IsoDate` ;
- aucun texte n'est écrit dans le code : chaque texte est une clé, et les nombres utilisent le pluriel ;
- aucune condition sur le thème ou la marque, et aucune variante `dark:` ;
- il n'y a qu'un seul bouton `primary` ;
- les boutons destructifs demandent une confirmation et disent ce qu'ils suppriment ;
- les tableaux ont une légende et des en-têtes `th`, avec `aria-sort` sur les colonnes triables ;
- les filtres ont un libellé et un texte d'aide, et disent ce qui se passe sans sélection ;
- le focus va là où l'utilisateur l'attend après une action ;
- les états vide et erreur existent, ou sont signalés comme manquants.

Le fichier `ai/example-prompts.md` contient le prompt complet pour l'écran de liste.

## Règles pour l'IA

`CLAUDE.md` a maintenant une règle pour les écrans : la règle 16. Chaque écran qui charge des données gère le chargement, le vide et l'erreur, ou déclare lesquels de ces états il ne gère pas et pourquoi. Les écrans utilisent les modèles documentés dans `docs/enterprise-screens.md`. Pour la règle 12, sur les textes, `docs/usage-rules.md` note que `example-app/enterprise.tsx` utilise déjà les clés, tandis que `main.tsx` reste en anglais seulement. Les règles réunies jusqu'ici sont dans `CLAUDE.md` ; le chapitre 16 les regroupera par thème, sans changer les numéros.

## Le dépôt après ce chapitre

La version active du design system est `design-system/chapter-15/`. Par rapport au chapitre 14, changent :

- `example-app/enterprise.tsx` et `example-app/enterprise.html` : l'écran de liste des commandes, avec filtres, tableau triable, sélection de lignes, actions groupées, confirmation, panneau de détail et état vide. Le `body` utilise les rôles de fond et de texte, et la page lit la langue, le format et le thème dans l'adresse. Les montants et les dates passent par `useFormatters` et le composant `DateText`.
- `vite.config.ts` : le build a deux pages, `index.html` (chapitre 8) et `enterprise.html`. La vérification, `npm run check`, construit les deux.
- `docs/enterprise-screens.md` : le modèle d'écran de liste, avec les composants à utiliser, les états et les cas à éviter.
- `src/i18n/messages.ts` et `src/i18n/glossary.md` : les clés de l'écran, de la case à cocher et des statuts de la commande dans les cinq langues, et les termes "Shipped" et "Customer" dans le glossaire.
- `CLAUDE.md` : la version active est le chapitre 15, la règle 16 sur les écrans, et `chapter-14` devient une version historique.
- `ai/example-prompts.md` : le prompt pour un écran de liste.
- `README.md` et `design-system/README.md` : index mis à jour.

`src/ui/Checkbox.tsx` est le nouveau composant de ce chapitre, avec ses stories et son README dans `components/checkbox/`, ajouté après confirmation ; `src/index.ts` l'exporte. `src/ui/Table.tsx` change à deux endroits. Une colonne peut avoir un en-tête différent de son texte et peut être non triable (`sortable: false`) : cela sert à la case à cocher "select all", et a la story `WithSelection`. Et `aria-sort` n'apparaît que sur la colonne triée, comme l'exige ARIA et comme le fait déjà l'exemple HTML de `components/table/` ; `components/table/README.md` est mis à jour. Les autres composants ne changent pas dans ce chapitre ; les corrections arrivées plus tard dans la version active, comme `role="list"` sur `Grid` et les couleurs forcées de la combo box, sont décrites aux chapitres 3 et 4. Le dossier `design-system/chapter-14/` ne change pas : il reste la version historique.

## Essayez

1. Entrez dans le dossier du chapitre et installez les dépendances :

   ```bash
   cd design-system/chapter-15
   npm ci
   ```

2. Lancez l'application :

   ```bash
   npm run dev
   ```

3. Ouvrez `http://localhost:5173/enterprise.html`. Vous voyez huit commandes, avec un tableau et un panneau vide à droite.

4. Tapez `northwind` dans le champ de recherche : il reste deux commandes, 1042 et 1048, et "2 orders found." apparaît au-dessus de la liste, une demi-seconde après la dernière lettre. Videz la recherche et choisissez le statut `Shipped` : il reste 1042, 1045 et 1048. Retirez le statut : elles reviennent toutes.

5. Cliquez deux fois sur l'en-tête `Total` : les lignes passent de l'ordre croissant à l'ordre décroissant. Regardez l'attribut `aria-sort` dans le panneau Elements du navigateur.

6. Tapez `zzz` dans le champ de recherche : la carte "No orders match the filters" apparaît. Cliquez sur "Remove filters" : les huit commandes reviennent et le focus va au titre "List".

7. Cliquez sur le nom du client d'une commande : le panneau de droite affiche le détail et reçoit le focus. Cliquez sur "Close details" : le focus revient sur le nom du client. Cochez une case dans la première colonne : le nombre dans les boutons des actions groupées change.

8. Cochez "Select all" dans l'en-tête de la première colonne : le bouton "Delete selected (8)" devient actif. Cliquez sur "Delete selected" : la carte de confirmation apparaît et le focus va sur le bouton "Delete 8 orders". Appuyez sur Tab : le focus passe à "Cancel". Appuyez sur Entrée sur "Cancel" : la carte disparaît, le focus revient sur "Delete selected", et les commandes restent.

9. Ouvrez `http://localhost:5173/enterprise.html?language=de&theme=dark` : l'écran est en allemand, mais les dates et les montants restent au format des États-Unis (`11/3/26`, `€249.00`), parce que le format ne suit pas la langue. Ajoutez `&format=fr-FR` : les dates deviennent `03/11/2026` et les montants `249,00 €`, avec les textes toujours en allemand. Toute la page est sombre, pas seulement les cartes. Réduisez la fenêtre sous 1024 px et cliquez sur un client : le panneau de détail, qui se trouve maintenant sous la liste, entre dans la vue.

10. Lancez le catalogue avec `npm run storybook` et ouvrez `Components / Checkbox / Group With Select All`. Choisissez Français dans le sélecteur Language : "Select all" devient "Tout sélectionner". Ouvrez ensuite `States Dark Theme` et regardez le panneau Accessibility : zéro violation.

11. Lancez le build et la vérification complète :

   ```bash
   npm run check
   ```

   La vérification doit se terminer sans erreurs. Elle vérifie les tokens, les dettes, les traductions, les formats, les dates et les fuseaux horaires, puis construit le CSS, les types, les deux pages et Storybook.

## Questions fréquentes

**Pourquoi la colonne des numéros de commande ne peut-elle pas être triée ?**
Parce que la même colonne contient la case à cocher "Select all" dans son en-tête, et qu'une case à cocher ne peut pas se trouver à l'intérieur du bouton de tri. Si vous devez trier par numéro, la sélection va dans une colonne séparée : `Column` exige une clé différente pour chaque colonne, il faudrait donc une clé qui ne corresponde pas à un champ des données.

**Dois-je écrire une story Storybook pour l'écran ?**
Non. L'écran n'est pas un composant de `src/ui/`. Chaque pièce qu'il utilise a déjà sa story. La règle 11 s'applique aux composants, pas aux pages.

**Puis-je mettre l'écran dans `src/` ?**
Non, pas maintenant. `src/` contient des composants réutilisables. L'écran est un exemple de leur utilisation, et il vit dans `example-app/`. Si une pièce se répète dans plusieurs écrans, cette pièce devient un composant, avec ses stories.

**Quelle taille doit atteindre un tableau avant d'être paginé ?**
Il n'y a pas de nombre magique. Quand la page devient lente à charger, ou quand l'utilisateur ne trouve pas ce qu'il cherche, c'est le moment. Le critère est l'usage, pas le nombre de lignes.

**Le filtre va-t-il dans le navigateur ou sur le serveur ?**
Cela dépend des données. En mémoire, dans le navigateur. Depuis la base de données, sur le serveur. Aujourd'hui `Table` ne trie que dans le navigateur : avec le serveur, le composant a besoin d'une modification, à proposer.

## Récapitulatif

Un écran d'entreprise est une composition de composants que vous connaissez déjà : des filtres dans une page, un tableau qui trie, un panneau qui montre le détail, des actions groupées avec confirmation. La partie difficile est de garder ensemble les états, le focus, les textes traduits et l'accessibilité en un seul endroit, et de le dire à l'IA avec un modèle documenté. Là où le système n'a pas de composant (pagination, chargement, erreur, notification), le chapitre le signale et ne l'invente pas : c'est la règle 16 de `CLAUDE.md` appliquée à un écran entier. La case à cocher, en revanche, n'est entrée dans le système qu'après la proposition et la confirmation.

## Erreurs courantes

- **Le bouton d'action groupée est gris et ne peut pas être pressé.** Ce n'est pas une erreur : les actions groupées sont désactivées tant qu'aucune ligne n'est sélectionnée, et "Mark as shipped" aussi quand les lignes sélectionnées sont déjà expédiées. Le nombre dans le bouton dit combien de commandes l'action touche.
- **La sélection reste sur des lignes que vous ne voyez pas.** Cela ne doit pas arriver : la page désélectionne les lignes masquées quand le filtre change. Si votre version ne le fait pas, une action pourrait toucher des commandes invisibles.
- **Le détail reste ouvert sur une commande supprimée.** Le panneau doit chercher la commande dans la liste actuelle, pas en garder une copie. Si vous gardez une copie, l'écran montre des données qui n'existent plus.
- **Le tableau trie, mais le lecteur d'écran ne le dit pas.** Vérifiez que l'en-tête a `aria-sort` : `Table` le définit tout seul quand l'utilisateur se sert du bouton de l'en-tête. Si la page change l'ordre d'elle-même, l'état doit être mis à jour à la main.
- **Le lecteur d'écran répète le nombre à chaque lettre.** La région d'état se met à jour à chaque touche. L'annonce de la recherche part après une pause dans la saisie, avec un minuteur que la touche suivante annule.
- **Le filtre cache tout et l'utilisateur ne comprend pas pourquoi.** L'état "Aucun résultat" manque, ou le texte d'aide qui explique le filtre vide.
- **Le focus se perd après la confirmation.** Quand la carte de confirmation disparaît, le focus revient au `body`. Dans l'exemple, après la suppression, le focus va au titre "List", et "Cancel" ramène le focus au bouton qui a ouvert la confirmation. Il en va de même pour chaque action qui fait disparaître son propre bouton ou le désactive : "Remove filters" disparaît avec la carte vide, "Close details" avec le contenu du panneau, et "Mark as shipped" se désactive dès qu'il a terminé. Un bouton qui se désactive pendant qu'il a le focus le perd comme un bouton qui disparaît.
- **Sur un téléphone, je touche un client et rien ne se passe.** Le détail s'est ouvert sous la liste, hors de l'écran. Déplacez le focus sur le panneau quand il s'ouvre.
- **Dans le thème sombre, la page a une couleur différente de celle des cartes.** Le `body` n'a pas `bg-surface-default` : le fond que vous voyez est celui du navigateur par défaut.
- **La carte de confirmation dit "Delete 0 orders".** La sélection a changé pendant que la carte était ouverte. Fermez la carte quand la sélection se vide.
- **`check:i18n` signale une clé manquante.** Une nouvelle clé doit être écrite dans les cinq langues, avec les mêmes variables. Si elle manque en allemand, le compilateur le dit avant même la vérification.
- **"1 orders deleted."** La phrase est construite avec une seule clé. Les nombres ont deux clés, `.one` et `.other`, et s'écrivent avec `plural()`.
- **Une page manque dans le build.** L'entrée dans `rollupOptions.input` doit lister chaque page HTML. Une nouvelle page sans entrée fonctionne en développement, mais le build ne la génère pas et ne donne pas d'erreur : vous ne vous en apercevez qu'en la cherchant dans `dist-app/`.

## Questions de révision

Le chapitre est terminé quand :

- `npm run dev` ouvre `enterprise.html` sans erreurs dans la console ;
- les filtres par texte et par statut combinés montrent les bonnes lignes, et la carte "No orders match the filters" apparaît quand il n'y en a aucune ;
- l'en-tête trié a `aria-sort="ascending"` ou `"descending"`, et les autres en-têtes, y compris la colonne de sélection, n'ont pas l'attribut ;
- "Select all" est indéterminé avec quelques lignes sélectionnées, et les boutons des actions groupées montrent le bon nombre ;
- la confirmation reçoit le focus, et "Cancel" laisse les données comme elles étaient ;
- après chaque action, le focus est sur un élément de la page, jamais sur le `body` : essayez "Remove filters", "Close details" et "Mark as shipped" ;
- la région d'état dit combien de commandes restent après un filtre ;
- avec `?theme=dark`, le fond de la page est `surface.default`, le même que celui des cartes ;
- avec `?language=fr&format=de-DE`, les textes sont en français et les dates et les montants au format allemand ;
- le panneau Accessibility de Storybook affiche zéro violation sur les stories des composants utilisés, c'est-à-dire `Button`, `Checkbox`, `Input`, `ComboBox`, `Card` et `Table` ;
- la story de `Checkbox` se lit en anglais, en italien, en allemand, en espagnol et en français, et dans le thème sombre ; dans `Table/WithSelection`, le libellé de la case à cocher et la légende sont traduits, tandis que les en-têtes et les données restent en anglais ;
- `npm run check` se termine sans erreurs, `check:i18n` compris.

## Exercice

Dans les données de `enterprise.tsx`, deux commandes ont le même client, Northwind Ltd. Triez par `Customer` et observez dans quel ordre les deux restent : le tri de `Table` n'utilise que la valeur de la colonne, donc à valeurs égales l'ordre de départ reste. Triez ensuite d'abord par `Total`, puis par `Customer` : l'ordre des deux change-t-il ? Expliquez pourquoi, en lisant comment `Table` garde l'état du tri.

Comme variante plus petite, rendez de nouveau triable la colonne des numéros de commande, avec la sélection dans une colonne séparée. Pour cela, `Column` doit accepter une colonne sans clé de données : écrivez la proposition (règle 10) avant de changer le type, et dites quelle clé vous utiliseriez.
