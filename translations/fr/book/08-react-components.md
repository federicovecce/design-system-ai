<!--
Niveau : intermédiaire
Dépendances : chapitres 3, 4, 6 et 7
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 8 : composants en React

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez écrire des composants en React et TypeScript, avec des variantes et des règles d'accessibilité vérifiées par les types, et les utiliser dans une application.

Jusqu'ici, un composant était un morceau de HTML à copier, avec ses classes. Cela fonctionne tant que les copies restent peu nombreuses. Dans une application d'entreprise, il devient du code : on l'importe, on le configure avec des propriétés, et le compilateur signale les mauvais usages. Une variante inventée, un bouton sans texte qui n'a pas d'`aria-label`, un champ qui ne reçoit pas son message d'erreur : au chapitre 3, vous trouviez ces erreurs à la main, et ici vous les trouvez avant d'ouvrir la page.

Ce chapitre réécrit les composants des chapitres 3 et 4 en React et TypeScript, et construit l'application d'exemple qui les utilise.

Version du design system : `design-system/chapter-08/`. Composants React : `design-system/chapter-08/src/ui/`. Application d'exemple : `design-system/chapter-08/example-app/`.

## Du balisage au composant

Au chapitre 3, le bouton est un élément avec deux classes : `button button--primary`. Qui l'utilise doit se souvenir des classes, du `type`, de l'état désactivé. Chaque page qui le copie peut le faire différemment, et les copies divergent : un `<button>` sans `type` dans un formulaire envoie le formulaire, et personne ne s'en aperçoit avant que cela arrive.

Un composant React enveloppe tout cela dans une fonction. Qui l'utilise écrit `<Button variant="primary">Save</Button>`. Le `type` par défaut est déjà dans le composant, le composant ajoute lui-même les classes, et la variante est une valeur que le compilateur vérifie.

```tsx
import { Button } from '../src';

<Button variant="primary" type="submit">Save</Button>
```

Pourquoi React ? Ce n'est pas la seule façon : un design system peut être écrit pour Vue, pour Angular, ou seulement sous forme de web components. React est le plus répandu, et le code que les assistants d'IA produisent pour React est le plus fiable, parce que les exemples dans les données d'entraînement sont innombrables. Le contrat, en revanche, ne change pas : les variantes, les états et les règles d'accessibilité des chapitres 3 et 4 valent dans n'importe quelle technologie. Seul change celui qui les fait respecter.

Un composant React, en bref, est une fonction qui reçoit des propriétés et renvoie l'élément à afficher. Les propriétés sont des données ; l'état est ce dont le composant se souvient entre une action et la suivante, comme le texte saisi dans un champ. Ce chapitre n'enseigne pas React : il n'utilise que les fonctions, les propriétés et l'état, avec les hooks `useState` et `useId` ; la combo box utilise aussi `useRef` et `useEffect`, pour atteindre le champ et son formulaire.

## Les variantes deviennent des types

Le bouton du chapitre 3 a trois variantes. En HTML, `button--tertiary` n'est qu'une classe : le navigateur l'accepte, rien ne se passe, et le bouton reste gris. En React, la variante est un type :

```tsx
export type ButtonVariant = 'primary' | 'secondary' | 'danger';
```

![Deux essais sur la variante : variant tertiary ne compile pas, parce qu'elle n'est pas dans le type ButtonVariant ; variant primary compile et produit le bouton du système](images/08-01-variants-as-types.svg)

*Figure 8.1 : la variante est un type : `tertiary` ne compile pas, `primary` compile.*

Si la personne qui écrit le code passe `variant="tertiary"`, le compilateur signale l'erreur avant que la page s'exécute. La preuve est dans le fichier `example-app/error-examples.tsx`, qui contient l'erreur marquée avec `@ts-expect-error` : si le compilateur cessait de la signaler, la vérification échouerait.

### Le bouton avec icône seule

La règle du chapitre 3 dit qu'un bouton sans texte visible a besoin d'un `aria-label`. Comment la faire respecter ? Avec deux formes possibles du type :

```tsx
type CommonProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'children'> & {
  variant?: ButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
};

export type ButtonProps =
  | (CommonProps & { iconOnly?: false; 'aria-label'?: string })
  | (CommonProps & { iconOnly: true; 'aria-label': string });
```

Le bouton normal n'a besoin de rien. Le bouton avec `iconOnly` doit avoir un `aria-label`, sinon il ne compile pas. Ce n'est pas une convention qu'on peut oublier : c'est une règle du type.

```tsx
<Button iconOnly aria-label="Close">×</Button>   // compiles
<Button iconOnly>×</Button>                       // error: aria-label is missing
```

Le second cas se trouve dans le fichier de test, avec son erreur attendue. Quand le compilateur la signale, la règle fonctionne.

### Les propriétés de l'élément HTML

Le composant ne réinvente pas les propriétés du bouton. Il hérite de celles de l'élément avec `ComponentPropsWithRef<'button'>` : `disabled`, `onClick`, `form`, `aria-*`, toutes celles que le navigateur connaît, plus `ref`, qui permet à la page d'atteindre l'élément, par exemple pour y déplacer le focus. Les seules choses qui changent sont le `type`, qui a une valeur par défaut, et les `children`, qui sont obligatoires : un bouton sans contenu n'a pas de sens.

Le composant transmet les propriétés au `<button>` et ajoute ses classes. Les classes ne s'écrivent pas à la main : elles sont composées à partir de la variante et de la classe que la personne qui utilise le composant ajoute éventuellement.

```tsx
const classes = ['button', `button--${variant}`, className].filter(Boolean).join(' ');
return <button {...rest} type={type} className={classes} />;
```

L'état désactivé utilise l'attribut natif `disabled`, comme au chapitre 3 : un bouton désactivé ne reçoit pas le focus clavier et ne peut pas être pressé. Le composant n'introduit pas d'autre convention.

## Les composants de base

### Button

Le bouton a déjà été décrit : les variantes comme type, `type="button"` par défaut, l'icône seule avec un `aria-label` obligatoire, et les propriétés de l'élément HTML.

### Input

Le champ du chapitre 3 a trois parties : le libellé, le texte d'aide, le message d'erreur. Au chapitre 3, il fallait les relier à la main, avec `id`, `aria-describedby` et `aria-invalid`. Le composant React les relie tout seul :

```tsx
const inputId = id ?? generated;          // generated comes from useId()
const hintId = `${inputId}-hint`;
const errorId = `${inputId}-error`;

const describedBy =
  [rest['aria-describedby'], hint ? hintId : null, error ? errorId : null]
    .filter(Boolean).join(' ') || undefined;
```

![Le composant Input avec un message d'erreur : libellé, champ avec aria-invalid, texte d'aide et message d'erreur reliés par les id générés avec useId](images/08-02-react-field.svg)

*Figure 8.2 : le composant `Input` relie tout seul le libellé, le texte d'aide et l'erreur au champ.*

Qui utilise le composant écrit `<Input label="Email" hint="We only write to you about your order." error={error} />`. Il n'a pas à se souvenir des id, ni de quel champ est en erreur : l'attribut `aria-invalid` apparaît quand il y a une `error`, et le message est relié au champ.

`useId` génère un id unique pour chaque champ, même quand le même composant apparaît plusieurs fois dans la page. C'est pourquoi on n'utilise pas d'id écrits à la main : ils se répéteraient.

Les propriétés du champ viennent de `ComponentPropsWithRef<'input'>`, qui inclut `ref`. Sans lui, la page ne pourrait pas déplacer le focus sur le premier champ en erreur, comme l'exige le chapitre 3. En React 19, `ref` est une propriété comme les autres, et le composant la transmet à l'`input`. `forwardRef` n'est plus nécessaire ; vous le trouvez encore dans du code de style React 18, et c'est ce que l'IA propose souvent.

### Card

La carte a une structure fixe : un titre, un corps et des actions en bas. Le titre est un intitulé de section (heading), et son niveau dépend de l'endroit où se trouve la carte dans la page : un `h2` dans la section principale, un `h3` à l'intérieur d'une section. C'est pourquoi le composant a la propriété `level`, avec les valeurs admises 2, 3 et 4 :

```tsx
<Card title="Personal details" level={2}>...</Card>
```

Un titre de mauvais niveau ne donne aucune erreur dans le navigateur, mais il casse la structure que les lecteurs d'écran utilisent pour la navigation. Le type n'admet que les niveaux prévus par le système.

## Les composants avancés

### Grid

La grille du chapitre 4 utilise `repeat(auto-fit, minmax(min(var(--layout-column-min), 100%), 1fr))`. Le composant React ne répète pas la formule : il utilise le CSS du chapitre 4, qui lit le token.

```tsx
<Grid>
  <Card title="Open orders">...</Card>
  <Card title="Deletion">...</Card>
</Grid>
```

Le composant n'a pas de propriété pour changer la largeur minimale. Une propriété comme `minColumn="12rem"` accepterait n'importe quelle chaîne : ce serait une valeur écrite à la main, le même problème que `p-[13px]` au chapitre 7. Si une grille a vraiment besoin de colonnes plus étroites, cette largeur devient un nouveau token, proposé et documenté. Le type peut alors n'accepter que des noms de tokens, et pas n'importe quelle valeur.

Chaque enfant devient un élément de liste, et la grille reste ainsi une liste pour les utilisateurs de lecteur d'écran (à l'exception de Safari avec VoiceOver, vue au chapitre 4).

### Table

Le tableau du chapitre 4 a des colonnes avec des en-têtes, le tri et l'alignement des nombres. Le composant est générique : le type des données détermine les colonnes, et le compilateur vérifie qu'elles existent.

```tsx
type Order = { id: string; customer: string; status: string; total: number };

const columns: Column<Order>[] = [
  { key: 'id', header: 'Order' },
  { key: 'total', header: 'Total', align: 'end' },
];
```

La clé d'une colonne est un champ de `Order` : si vous écrivez `key: 'totle'`, le compilateur répond que `"totle"` ne fait pas partie de `"customer" | "id" | "status" | "total"`, et suggère `"total"`.

Le tri compare les nombres comme des nombres, et le texte en anglais avec l'option `numeric: true` :

```tsx
function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'en', { numeric: true });
}
```

Sans `numeric: true`, le texte "1100" viendrait avant "999", parce que la comparaison s'arrête au premier chiffre différent. Le cas est fréquent : les numéros de commande sont des chaînes, pas des nombres. L'en-tête trié reçoit `aria-sort` avec `ascending` ou `descending`, et les autres n'ont pas l'attribut, comme au chapitre 4 : ARIA le veut sur une seule colonne à la fois.

La légende du tableau donne son nom à la région qui défile (`aria-labelledby`). Son `id` vient de `useId`, comme dans les champs : deux tableaux sur la même page ne se volent pas leur nom.

### ComboBox

La combo box est le composant le plus difficile du livre. Au chapitre 4, c'était un script d'environ 260 lignes, avec le clavier, l'état du champ et les pastilles gérés à la main. En React, l'état est déclaré, et le comportement découle de l'état :

```tsx
const [query, setQuery] = useState(() => labelOf(options, singleValue));
const [open, setOpen] = useState(false);
const [active, setActive] = useState(-1);
```

Les options visibles sont celles qui contiennent le texte saisi. Il n'est pas nécessaire de mettre la liste à jour à la main : c'est un calcul sur l'état. En mode multiple, les éléments déjà choisis restent dans la liste avec `aria-selected="true"` et la coche, comme au chapitre 4 : Entrée sur un élément choisi le retire, et la surbrillance reste où elle est.

![Les deux modes de la combo box : en choix unique, la valeur est une chaîne ou null ; en choix multiple, c'est une liste de chaînes avec les pastilles](images/08-03-combo-modes.svg)

*Figure 8.3 : les deux modes de la combo box, séparés par le type de la valeur.*

La combo box a deux modes, et le type les sépare. En mode unique, la valeur est une chaîne ou `null` ; en mode multiple, c'est une liste :

```tsx
type SingleProps = {
  multiple?: false;
  value: string | null;
  onChange: (value: string | null) => void;
};

type MultipleProps = {
  multiple: true;
  value: string[];
  onChange: (values: string[]) => void;
};
```

Passer une liste à une combo box unique ne compile pas, et il en va de même pour le mode opposé. Le fichier de test le vérifie avec une erreur attendue.

Le compilateur ne vérifie pas, en revanche, le rapport entre le texte et la valeur, qui sont deux choses différentes. Le texte est ce que l'utilisateur voit et saisit, "France" ; la valeur est ce que le formulaire envoie, `fr`. Le composant les garde alignés à trois endroits :

- **Quand l'utilisateur saisit.** Si le texte n'est plus le libellé du choix, par exemple `Francex`, la valeur revient à `null`. Sinon, le formulaire enverrait `fr` alors que l'utilisateur voit un autre texte.
- **Quand la valeur change de l'extérieur.** Si la page passe une valeur initiale, ou l'efface avec Cancel, le texte suit : il affiche "Italy" pour `it`, et se vide pour `null`. La réinitialisation du formulaire est traitée à part, parce que la valeur peut déjà être `null` quand le texte ne correspond plus au choix : voir "Réinitialisation du formulaire" plus loin dans ce chapitre.
- **Quand le formulaire envoie.** Le nom du champ (`name="country"`) n'est pas sur le champ de texte, mais sur un champ caché qui porte la valeur. Le formulaire reçoit `country=fr`, pas `country=France`.

En mode multiple, les choix deviennent des pastilles, et chaque pastille a un bouton pour la retirer, avec `aria-label="Remove Italian"`. Un champ caché pour chaque choix apporte la valeur au formulaire, avec le même nom de champ. Retour arrière sur un champ vide retire la dernière pastille.

La liste s'ouvre avec les flèches ou en tapant, pas quand le champ reçoit le focus : qui parcourt le formulaire avec Tab ne voit pas des listes s'ouvrir et se fermer à chaque étape. Les touches sont celles du chapitre 4, avec deux différences : pendant que vous tapez, le premier élément est déjà en surbrillance, donc Entrée le choisit sans passer par les flèches, et en mode multiple le texte du filtre reste après le choix. La souris fait aussi ce qu'elle faisait : le survol d'une option la met en surbrillance, le clic la choisit.

Le composant accepte aussi `hint`, le texte d'aide, relié avec `aria-describedby` comme dans `Input`, et un `ref` qui atteint le champ de texte.

### Qui vérifie les erreurs

Au chapitre 4, la combo box vérifiait toute seule la valeur obligatoire, à l'envoi du formulaire. En React, la vérification passe à la page : `required` définit `aria-required`, mais le message est décidé par la personne qui utilise le composant, et transmis avec `error`. La raison est qu'en React il n'y a qu'un seul formulaire. Si chaque composant validait de son côté, la page aurait plusieurs endroits qui décident si le formulaire peut être envoyé, et aucun qui sache quel champ est le premier en erreur. La page, elle, les connaît tous : elle vérifie, affiche les messages et déplace le focus sur le premier champ incorrect, grâce au `ref`.

![Trois états de la combo box : fermé avec la valeur choisie, ouvert avec un élément en surbrillance relié depuis le champ, et aucun résultat annoncé comme message d'état](images/08-04-combo-states.svg)

*Figure 8.4 : trois états de la combo box : fermé, ouvert avec un élément en surbrillance, sans résultat.*

Le message pour la liste vide se passe avec la propriété `emptyMessage` (la valeur par défaut est "No results." ; la page d'exemple utilise "No country found. Try the first few letters."). Il se trouve dans une région `role="status"` toujours présente dans la page, dont le texte change. Le lecteur d'écran l'annonce quand il change, alors qu'un élément qui apparaît de nulle part n'est souvent pas lu.

### Construire ou réutiliser ?

La combo box est difficile à bien écrire : clavier, annonces aux lecteurs d'écran, positionnement de la liste, gestion du focus. Il existe des bibliothèques qui font ce travail sans imposer de style, par exemple React Aria et Base UI (Radix, répandue pour d'autres composants, n'a pas de combo box). Le livre ne les utilise pas : la combo box est écrite à la main parce que le livre veut montrer le contrat. Pour un vrai projet, le bon choix est souvent une bibliothèque de comportement sous vos propres composants. Le style reste celui du design system ; la bibliothèque se charge du comportement difficile. Ce choix doit être fait avec l'équipe et écrit dans le README du composant. L'annexe F le met à l'épreuve sur la combo box.

## L'application d'exemple

L'application d'exemple est la page "Customer area". Elle sert à deux choses : montrer comment les composants de `src/ui/` s'utilisent dans une vraie page, et offrir un banc d'essai dans le navigateur pour ce que le compilateur ne voit pas, comme le clavier et le lecteur d'écran.

### Comment elle est faite

Quatre fichiers la composent, tous dans `design-system/chapter-08/` :

- `example-app/index.html` : une page vide avec un `div` `root` et le script `main.tsx`. La langue est `en`.
- `example-app/main.tsx` : toute la logique de la page, des données aux composants, plus le formulaire.
- `vite.config.ts` : indique à Vite que la racine est `example-app/`, active React et Tailwind, utilise le port 5173 et écrit le build dans `dist-app/`.
- `example-app/error-examples.tsx` : il ne fait pas partie de la page. C'est le fichier de test pour le compilateur, décrit plus loin dans ce chapitre.

Le design system entre avec un seul import, `import { Button, Card, ComboBox, Grid, Input, Table } from '../src'`. Le point d'entrée `src/index.ts` exporte les composants, donc la page ne connaît pas les fichiers internes.

Les styles viennent de deux endroits. `styles/app.css` charge Tailwind pour la mise en page (`mx-auto`, `flex`, `gap-md`, `max-w-(--container-md)`), et `tokens/tokens.css` apporte les variables de couleur et d'espacement. Chaque composant importe son propre CSS depuis `components/`, donc la page n'a pas à le faire.

### Comment la lancer

Depuis le dossier `design-system/chapter-08/` :

```bash
npm install
npm run dev
```

Vite affiche l'adresse, en général `http://localhost:5173/`. Le port est fixe (`strictPort`) : s'il est occupé, la commande échoue au lieu de changer de port. Pour le build de production, il y a `npm run build:app`, qui écrit dans `dist-app/`.

### La page, de haut en bas

- **Titre.** Un `h1` "Customer area", le seul titre de premier niveau.
- **Carte "Personal details" (niveau 2).** Elle contient le formulaire du profil. Niveau 2, parce que c'est une section principale sous le titre.
- **Le formulaire.** Quatre contrôles :
  1. **Email** (`Input`) : un champ `type="email"`, avec le texte d'aide "We only write to you about your order." et un message d'erreur qui n'apparaît qu'après une tentative d'envoi.
  2. **Country of residence** (`ComboBox` à choix unique, obligatoire) : Italy, France, Germany, Spain. La saisie filtre la liste ; Entrée ou un clic choisissent ; Échap ferme.
  3. **Languages spoken** (`ComboBox` multiple) : les choix deviennent des pastilles avec le bouton "×" pour les retirer. Retour arrière sur un champ vide retire la dernière.
  4. **Save** (`Button` primaire, `type="submit"`) et **Cancel** (`Button` secondaire, `type="reset"`), qui ramène le formulaire à son état initial.
  5. Sous les boutons, la région `role="status"` qui indique "Details saved." après un envoi réussi.
- **Cartes "Open orders" et "Deletion" (niveau 3)**, dans une `Grid` qui les dispose en colonnes adaptatives. La seconde a parmi ses actions un bouton `danger` "Delete", qui ici ne fait rien.
- **Tableau "Orders this month".** Trois lignes (1042, 1043, 1044) avec les colonnes Order, Customer, Status et Total. Un clic sur un en-tête trie, le second clic inverse. La colonne Total est alignée à droite et affiche `249,00 €`, formaté avec `Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })`, donc au format italien. En italien, les milliers sont séparés à partir de 10 000 : `1120,00 €`, mais `12.500,00 €`. Écrire le formatage à la main n'en vaut pas la peine.
- **Bouton "×"** en bas, avec `iconOnly` et `aria-label="Close"`. Il ne fait rien : il montre la règle du type.

### Comment fonctionne l'état du formulaire

Le formulaire garde cinq valeurs dans React : `email`, `country`, `selectedLanguages`, `errors` et `saved`. Chaque champ est contrôlé : la valeur vit dans React et le composant la reçoit comme propriété. Aucun `FormData` n'est lu.

Quand on appuie sur Save, la fonction `submit` vérifie que l'e-mail contient `@` et que le pays n'est pas `null`. Les erreurs vont dans `errors`, et le focus va sur le premier champ incorrect, avec le `ref` du composant :

```tsx
if (newErrors.email) emailRef.current?.focus();
else if (newErrors.country) countryRef.current?.focus();
```

S'il n'y a pas d'erreur, `saved` devient `true`. La région d'état est toujours dans la page, vide, et seul le texte change :

```tsx
<p role="status">{saved ? 'Details saved.' : ''}</p>
```

Écrire `{saved && <p role="status">Details saved.</p>}` serait plus court, mais l'élément apparaîtrait de nulle part, et beaucoup de lecteurs d'écran ne le lisent pas. C'est la même règle que pour le message "No country found". Toute modification ultérieure des champs efface le message, qui sinon parlerait de données désormais différentes.

Cancel est un `type="reset"`. La réinitialisation native, cependant, ne suffit pas : les champs contrôlés vivent dans React, et le navigateur ne sait pas les ramener au départ. Le formulaire écoute l'événement `reset` et remet toutes les valeurs à l'état initial, erreurs comprises.

La vérification est faite à la main. Le formulaire a `noValidate`, donc le navigateur n'affiche pas ses propres messages : ceux que vous voyez appartiennent au design system, avec `aria-invalid` et `aria-describedby` reliés au champ.

### Réinitialisation du formulaire

La page remet ses valeurs en place, mais une partie de l'état n'appartient pas à la page : le texte saisi dans la combo box vit à l'intérieur du composant, et ni le navigateur ni la page ne l'atteignent. C'est pourquoi le composant écoute lui aussi l'événement `reset` de son formulaire. Quand il arrive, il vide le texte, ferme la liste et, s'il y a un choix, le retire : `null` pour le mode unique, une liste vide pour le mode multiple.

```tsx
// The listener is attached again on every render, so it always reads the current values.
useEffect(() => {
  const form = inputRef.current?.form;
  if (!form) return;
  function onReset() {
    setQuery('');
    close();
    if (props.multiple === true) {
      if (props.value.length > 0) props.onChange([]);
    } else if (props.value !== null) {
      props.onChange(null);
    }
  }
  form.addEventListener('reset', onReset);
  return () => form.removeEventListener('reset', onReset);
});
```

L'effet n'a pas de liste de dépendances, et c'est une exception voulue, pas un modèle à copier : il est rattaché à chaque rendu pour que `onReset` lise toujours la valeur et le `onChange` actuels. React 19.2 a `useEffectEvent` dans le même but ; le système ne l'utilise pas parce qu'il exigerait que la personne qui utilise le système ait au moins cette version. L'écouteur est sur le formulaire, pas sur le bouton, parce que la réinitialisation vient du formulaire. Le champ a deux refs : celle de la page, qui arrive avec `ref`, et celle interne, qui sert à atteindre le formulaire. Le composant les réunit dans une seule fonction, `setInputRef`.

Pour l'essayer dans le navigateur, fermez d'abord la liste avec Échap. Tant qu'elle est ouverte, la liste recouvre la partie de la page sous le champ (chapitre 4), boutons compris : en mode multiple, elle reste ouverte après chaque choix, et un clic à l'endroit où se trouve Cancel tombe sur l'option qui le recouvre, qui est choisie ou retirée. Ce n'est pas un défaut de la réinitialisation, mais c'est un effet de la liste superposée qu'il vaut mieux connaître.

### Ce que montre chaque composant

- **Input.** L'`id` vient de `useId`. Le texte d'aide et l'erreur sont reliés au champ avec `aria-describedby`, et avec une erreur `aria-invalid="true"` apparaît.
- **ComboBox.** Le type décide du mode. Avec `multiple`, la valeur est une liste, et le composant écrit un champ caché `name="languages"` pour chaque choix. En mode unique, la valeur est une chaîne ou `null`, et un seul champ caché `name="country"` porte la valeur. Dans les deux cas, le formulaire reçoit les valeurs, pas les libellés.
- **Table.** Les colonnes sont typées (`key: keyof Order`) : `key: 'totle'` ne compile pas. La comparaison est numérique pour les nombres et en anglais pour le texte, avec les chiffres lus comme des nombres.

### Le fichier des erreurs attendues

`example-app/error-examples.tsx` contient trois mauvais usages, chacun précédé de `@ts-expect-error` :

- `variant="tertiary"` sur le bouton ;
- `<Button iconOnly>` sans `aria-label` ;
- un `ComboBox` à choix unique avec `value={['it']}`.

`npm run typecheck` ne passe que si chacun donne une erreur. Si l'un d'eux cessait de la donner, le `@ts-expect-error` deviendrait inutilisé et la vérification échouerait. Le fichier n'est jamais exécuté.

### Ce qu'il faut vérifier dans le navigateur

Avec le serveur lancé, essayez ces comportements :

- le focus sur "Country of residence" n'ouvre pas la liste ; la flèche bas l'ouvre ;
- combo box à choix unique : taper "fr", Entrée, texte "France", liste fermée, et `country=fr` dans le formulaire ;
- modifier le texte après le choix efface la valeur, et Save signale "Choose a country from the list.", avec le focus sur le champ ;
- taper "zz" affiche "No country found" ;
- mode multiple : Entrée sur "Italian" crée la pastille et le champ caché `languages=it`, l'élément reste dans la liste avec `aria-selected="true"`, une seconde pression sur Entrée le retire ; Retour arrière sur un champ vide retire la dernière pastille ;
- e-mail vide : "Enter a valid email address." avec `aria-invalid="true"`, et le focus sur le champ e-mail ;
- Cancel vide l'e-mail, le pays, les langues et les erreurs, même quand le pays a été tapé sans être choisi ;
- tri sur Total : 38,50 €, 249,00 €, 1120,00 €, avec `aria-sort="ascending"`.

Delete et Close ne font rien : ils sont là pour montrer la variante `danger` et la règle du bouton avec icône seule.

## Documentation

Chaque composant a toujours son `README.md`, comme dans les chapitres précédents. Qu'est-ce qui reste écrit à la main, et qu'est-ce que les types disent déjà ?

- **Dans le README :** quand utiliser le composant, ce qu'il ne faut pas faire, comment il se comporte au clavier, les règles d'usage que le type ne peut pas exprimer (par exemple "une seule action primaire par écran").
- **Dans les types :** quelles variantes existent, quelles propriétés sont obligatoires, quelles combinaisons ne compilent pas. Un README qui liste les variantes peut se désynchroniser du code ; le type ne le peut pas, parce que le compilateur le vérifie.

C'est pourquoi le README décrit l'usage du composant, c'est-à-dire ce que le type ne dit pas, et laisse la liste des propriétés admises au type `ButtonProps`.

## Règles pour l'IA

Les règles vont dans `CLAUDE.md` :

- importer les composants depuis `src/`, ne pas les réécrire dans le code d'une page ;
- ne pas ajouter de propriété à un composant sans demander : c'est une modification du contrat du système ;
- pour une nouvelle interface, utiliser les composants existants et signaler ce qui manque ;
- le type est la source : si l'assistant veut passer une variante que le type n'admet pas, il ne doit pas l'ajouter au type : il doit demander.

Le prompt d'exemple change en conséquence :

> Créez un écran d'inscription dans `example-app/`. Utilisez les composants de `src/` (`Input`, `ComboBox`, `Button`). Ne réécrivez pas les composants et n'ajoutez pas de propriétés : s'il manque quelque chose, dites-le-moi.

L'idée est la même qu'au chapitre 7 : pas "fais joli", mais "utilise ce que nous avons". Un assistant qui réécrit la combo box obtient une combo box qui a l'air juste, et qui échoue aux tests au clavier.

## Le dépôt après ce chapitre

```text
design-system/chapter-08/
├── package.json          # scripts: dev, build:app, typecheck, check, plus those of chapters 6 and 7
├── tsconfig.json         # JSX, Vite types, strict checking
├── vite.config.ts        # root example-app/, React and Tailwind plugins
├── src/
│   ├── index.ts          # entry point of the design system
│   └── ui/               # Button, Input, Card, Grid, Table, ComboBox in TSX
├── .gitignore            # excludes node_modules/, dist/, and dist-app/
├── example-app/
│   ├── index.html
│   ├── main.tsx          # example application
│   └── error-examples.tsx # expected compiler errors
├── components/           # CSS and HTML of chapters 3 and 4, unchanged and used by the components
├── examples/             # HTML pages with Tailwind from chapter 7
├── styles/               # Tailwind, as in chapter 7
├── tokens/               # generated tokens, as in chapter 6
├── dist/                 # CSS built by build:css, not in the repository
└── dist-app/             # build of the application, not in the repository
```

Les fichiers CSS des composants restent dans `components/`. Les composants React les importent, donc le comportement visuel ne change pas par rapport aux chapitres précédents : seule la façon de les utiliser change.

Dans `package.json`, `react` et `react-dom` sont des dépendances de développement : ici, elles servent seulement à faire tourner l'application d'exemple. Quand le design system deviendra un paquet à installer dans d'autres applications, elles passeront dans les `peerDependencies`. Ainsi, l'application qui l'utilise apporte sa propre copie de React, et deux copies ne se retrouvent pas sur la même page.

La vérification des classes du chapitre 7 lit maintenant aussi `src/` et `example-app/`, et `npm run lint:css` construit d'abord le CSS. Elle vérifie les classes écrites en entier dans un attribut, comme `className="mx-auto flex gap-md"` : là, une classe incorrecte est signalée comme dans une page HTML. Elle ne vérifie pas les classes composées dans le code, comme le tableau du bouton ``['button', `button--${variant}`, className]`` ou les valeurs d'une table de correspondance : pour celles-là, il reste le type, qui limite les variantes, et la revue.

## Essayez

Ouvrez un terminal dans le dossier `design-system/chapter-08/`.

1. Exécutez `npm install`, puis `npm run check`. Il doit passer : tokens, CSS, classes, types et build de l'application. Avec les versions récentes de npm, l'installation peut avertir que le script d'installation de `@parcel/watcher` n'est pas approuvé : c'est un avertissement, et les commandes du livre fonctionnent quand même.
2. Exécutez `npm run dev` et ouvrez la page indiquée dans le terminal.
3. Appuyez sur "Save" avec les champs vides : les deux messages d'erreur doivent apparaître, et le focus doit aller sur le champ e-mail.
4. Dans le champ "Country of residence", tapez `fr`, appuyez sur la flèche bas puis sur Entrée. Le champ doit afficher "France" et la liste doit se fermer.
5. Tapez une lettre de plus. Appuyez sur Échap, saisissez un e-mail valide et appuyez sur "Save" : le formulaire doit signaler "Choose a country from the list.", avec le focus sur le pays.
6. Dans le champ "Languages spoken", appuyez sur la flèche bas puis sur Entrée : une pastille avec la langue doit apparaître, et l'élément doit rester dans la liste avec la coche. Appuyez de nouveau sur Entrée : la pastille doit disparaître.
7. Appuyez sur Échap pour fermer la liste des langues, puis sur "Cancel" : l'e-mail, le pays et les langues doivent redevenir vides. Refaites l'essai après avoir tapé "Francex" dans le pays sans choisir : le texte doit se vider quand même.
8. Cliquez sur l'en-tête "Total" du tableau : les lignes doivent être triées par ordre croissant, et l'en-tête doit déclarer `aria-sort="ascending"`.
9. Dans `example-app/error-examples.tsx`, supprimez un `@ts-expect-error`, puis exécutez `npm run typecheck`. Il doit échouer et indiquer la ligne, désormais sans marqueur, avec son erreur de type.

## Questions fréquentes

**Le design system doit-il être en React ?** Non. Il doit être un contrat : variantes, états, accessibilité. Le livre utilise React pour les raisons données au début du chapitre, mais le contrat du chapitre 3 vaut aussi en Vue ou avec des web components.

**Pourquoi des types et pas seulement des tests ?** Les tests vérifient les cas que quelqu'un a pensé à écrire. Les types vérifient chaque usage, même ceux que personne n'a prévus, et ils le font avant que le code s'exécute. Les tests restent utiles pour le comportement ; les types, pour le contrat.

**Puis-je utiliser une bibliothèque de composants au lieu de les écrire ?** Oui, avec la même prudence qu'au chapitre 1 : une bibliothèque impose un style, et c'est le design system qui doit décider du style. Pour le comportement difficile, comme la combo box, une bibliothèque sans style est souvent le meilleur choix. Il faut le décider avec l'équipe et le documenter.

**Que se passe-t-il si un composant change ses propriétés ?** Le type change, et le compilateur signale tous les usages à mettre à jour. C'est le principal avantage de ce chapitre : une modification du contrat ne se propage pas en silence.

## Récapitulatif

- Un composant React est une fonction avec des propriétés : le `type` par défaut, les classes et le lien entre libellé, texte d'aide et erreur vivent à l'intérieur, pas dans la page qui l'utilise.
- Les variantes sont des types : une variante inventée ne compile pas.
- Les règles d'accessibilité deviennent des types quand c'est possible : `aria-label` obligatoire pour l'icône seule, la valeur de la combo box unique ou multiple.
- Le comportement difficile, comme celui de la combo box, doit être testé dans le navigateur : le compilateur ne voit pas le clavier.
- L'application d'exemple importe les composants depuis `src/` et ne les copie pas.

Au chapitre suivant, les composants sont documentés et testés isolément avec Storybook.

## Erreurs courantes

**Une variante que le type ne connaît pas.** `variant="tertiary"` ne compile pas. Si l'assistant l'ajoute à la page, le compilateur le signale. On n'ajoute pas de variante au type sans demander.

**Un bouton avec icône seule sans `aria-label`.** Avec `iconOnly`, il ne compile pas. Sans `iconOnly`, le composant ne peut pas savoir que le texte manque : c'est à la personne qui utilise le bouton de le déclarer.

**Des id écrits à la main dans les champs.** `id="email"` répété à deux endroits de la page casse `aria-describedby`. Le composant utilise `useId`.

**Une valeur qui ne correspond pas au texte.** Dans la combo box à choix unique, la valeur doit être effacée quand le texte change, et le texte doit être mis à jour quand la valeur change de l'extérieur. Dans le composant, c'est le gestionnaire du champ et la comparaison avec la valeur précédente qui s'en chargent, mais qui écrit une nouvelle combo box doit s'en souvenir.

**Un message d'état qui apparaît de nulle part.** `{saved && <p role="status">…</p>}` crée la région en même temps que le message, et le lecteur d'écran ne le lit souvent pas. La région doit toujours être écrite, et seul le texte change.

**Un champ sans `ref`.** Un composant qui n'accepte pas `ref` empêche la page de déplacer le focus sur la première erreur. C'est pourquoi `Input` et `ComboBox` l'acceptent.

**Une liste d'options qui change à chaque rendu.** `options={[...]}` écrit dans le composant crée un nouveau tableau à chaque rendu. Le composant n'en souffre pas, mais pour les longues listes, mieux vaut la définir hors de la fonction.

**Réécrire le composant dans la page.** Une combo box copiée dans la page diverge du système à la première correction. Il fallait importer le composant.

## Questions de révision

- [ ] `npm run check` passe : tokens, CSS, classes, types et build.
- [ ] `error-examples.tsx` contient trois `@ts-expect-error`, et en supprimer un fait échouer le typecheck.
- [ ] La combo box à choix unique efface la valeur quand le texte change, affiche la valeur qu'elle reçoit de la page et envoie la valeur, pas le libellé.
- [ ] En mode multiple, les éléments choisis ont `aria-selected="true"`, Entrée les retire, et Retour arrière sur un champ vide retire la dernière pastille.
- [ ] Après un envoi avec des erreurs, le focus est sur le premier champ incorrect.
- [ ] "Details saved." apparaît dans une région `role="status"` déjà présente dans la page.
- [ ] Le tableau trie les nombres comme des nombres, et `aria-sort` suit l'état.
- [ ] Aucun composant n'est copié dans l'application d'exemple : ils viennent tous de `src/`.

## Exercice

Ajoutez à `ComboBox` la navigation avec Début et Fin, qui amène à la première et à la dernière option visible. Ensuite :

1. écrivez la modification du gestionnaire de clavier dans `src/ui/ComboBox.tsx` ;
2. vérifiez avec `npm run typecheck` que le type ne change pas ;
3. vérifiez les deux cas dans le navigateur : avec la liste ouverte, Début et Fin déplacent la surbrillance sur la première et la dernière option ; avec la liste fermée, elles ne font rien de spécial, et le curseur se déplace au début ou à la fin du texte, comme dans n'importe quel champ.

Le modèle de référence ARIA laisse le choix libre quand la liste est ouverte : Début peut aussi ramener le curseur au début du texte. Quel que soit votre choix, écrivez-le dans le README du composant.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve à l'annexe D.

- *React Aria Components, ComboBox* (Adobe), `https://react-aria.adobe.com/ComboBox`.
- *Base UI, Combobox* (Base UI), `https://base-ui.com/react/components/combobox`.
- *Radix UI* (npm), `https://www.npmjs.com/package/radix-ui`.
