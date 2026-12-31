<!--
Niveau : intermédiaire
Dépendances : chapitre 8
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 9 : Storybook

**Niveau : intermédiaire.** À la fin de ce chapitre, vous saurez documenter les composants dans Storybook avec une story pour chaque état, et tester leur accessibilité et leurs interactions.

Un design system que personne ne peut parcourir n'est pas utilisé. Dans les chapitres précédents, vous avez vu les composants de deux façons : dans les fichiers `.html` d'exemple et dans l'application d'exemple, où un bouton n'apparaît que sur la page où quelqu'un l'a placé. Pour voir toutes les variantes et tous les états, il fallait modifier la page.

Storybook résout ce problème. C'est un catalogue : il montre chaque composant dans chaque variante et chaque état, hors de l'application, et il permet de changer les propriétés depuis un panneau. Il devient aussi l'endroit où les composants sont vérifiés : une vérification automatique peut s'exécuter sur chaque story.

Version du design system : `design-system/chapter-09/`.

## Ce qu'est Storybook

Storybook est un atelier pour composants : un programme qui montre chaque story de chaque composant sur une page séparée de l'application. Il s'ouvre à l'adresse `http://localhost:6006` et se divise en trois zones :

- à gauche, la **barre latérale** avec la liste des stories, regroupées selon le titre que chacune déclare ;
- au centre, l'**aperçu** (preview) : le composant, rendu avec les styles réels du design system ;
- à droite, le **panneau** avec les onglets Controls, Actions, Interactions et Accessibility.

![Le catalogue Storybook avec la barre latérale à gauche, l'aperçu du bouton au centre et le panneau avec Controls et Interactions à droite ; en haut, l'adresse avec args=variant:danger](images/09-01-catalog-three-areas.svg)

*Figure 9.1 : les trois zones du catalogue : barre latérale, aperçu et panneau.*

Plusieurs personnes l'utilisent :

- **Les développeurs**, pendant qu'ils écrivent ou modifient un composant, sans avoir à construire une page entière.
- **Les designers**, qui vérifient les variantes et les états sans ouvrir le code.
- **Les testeurs**, qui peuvent essayer le clavier et le focus sur chaque état.
- **L'assistant d'IA**, qui peut lire les stories pour comprendre comment un composant s'utilise avant d'écrire du code.

### Comment il fonctionne à l'intérieur

Storybook fonctionne en deux morceaux qui communiquent entre eux :

- **l'interface (manager)** : la page avec la barre latérale et les panneaux ;
- **l'aperçu** : un `iframe` séparé, `iframe.html`, où la story choisie est rendue. Le composant vit là, et c'est là que s'exécutent les fonctions `play` et la vérification d'accessibilité.

Quand vous choisissez une story, l'interface indique à l'aperçu quelle story charger et avec quels arguments. L'aperçu la rend et renvoie les résultats : erreurs, violations, étapes des tests. C'est pourquoi une story cassée ne casse pas la barre latérale : l'erreur reste dans son aperçu.

![Le schéma de fonctionnement : les fichiers *.stories.tsx, lus par main.ts, deviennent la barre latérale ; l'interface envoie la story à l'aperçu, un iframe séparé, qui renvoie erreurs, violations et étapes des tests](images/09-02-manager-preview.svg)

*Figure 9.2 : l'interface de Storybook et l'aperçu, un iframe séparé, communiquent entre eux.*

L'étape qui rend tout cela possible est l'**indexation**. Au démarrage, Storybook cherche les fichiers qui correspondent au motif écrit dans `.storybook/main.ts` :

```ts
stories: ['../src/**/*.stories.@(ts|tsx)'],
```

Pour chaque fichier, il lit `meta` (le titre, le composant, les arguments communs) et les exports, un par story. Avec cette liste, il construit la barre latérale : le titre `Components/ComboBox` crée le groupe `Components` et l'élément `ComboBox`, et chaque export devient un élément enfant. Le nom de l'export est rendu lisible : `KeyboardChoice` apparaît sous la forme "Keyboard Choice".

Le format de ces fichiers s'appelle Component Story Format (CSF). Ce n'est pas un nouveau langage : c'est un module TypeScript ordinaire. Une story est un objet avec les arguments à passer au composant, et elle peut contenir une fonction (`render`, `play`) quand il faut plus qu'un simple passage de propriétés.

Storybook est installé dans le paquet du design system, comme le build des tokens et l'application d'exemple. Le `package.json` de `design-system/chapter-09/` contient trois nouveaux paquets dans les dépendances de développement :

- `storybook`, le programme ;
- `@storybook/react-vite`, qui lui indique comment lire les composants React en utilisant Vite, le même outil que l'application ;
- `@storybook/addon-a11y`, la vérification d'accessibilité (nous y reviendrons plus loin).

Les nouveaux scripts sont :

```bash
npm run storybook
```

Il lance le catalogue à l'adresse `http://localhost:6006`.

```bash
npm run build:storybook
```

Il produit la version statique dans `storybook-static/`, que vous pouvez publier comme un site web. Le dossier est exclu de Git avec `.gitignore`, comme `dist/`.

### Arguments

Les arguments (`args`) sont les propriétés qu'une story passe au composant. Ils viennent de trois endroits, du plus général au plus spécifique :

1. `meta.args`, communs à toutes les stories du fichier (par exemple `label: 'Country'` dans ComboBox) ;
2. les `args` de la story elle-même, qui remplacent ceux qui sont communs (par exemple `required: true`) ;
3. le panneau Controls, qui les change pendant que vous regardez la story.

Les modifications faites depuis le panneau restent dans l'aperçu jusqu'à ce que vous en décidiez autrement. Storybook les écrit dans l'adresse de la page, à la fin, sous la forme `&args=variant:danger` : elles survivent à un rechargement, et vous pouvez envoyer le lien à un collègue pour lui montrer un cas précis. Un lien, cependant, n'est pas une vérification : personne ne le revérifie quand le composant change.

Les modifications du code de la story, c'est vous qui les faites, dans le fichier : le panneau ne réécrit pas le fichier. Après chaque modification du fichier, exécutez `npm run check`, comme pour toute autre modification.

Quand un composant a besoin d'un état qui change (une valeur choisie, un texte saisi), un argument fixe ne suffit pas. C'est pourquoi les stories de `ComboBox` utilisent un petit composant d'appui avec `useState` : la valeur vit dans la story, comme dans l'application.

### Configuration globale

`.storybook/preview.tsx` s'applique à toutes les stories. Dans le dépôt, il fait deux choses :

- il importe `styles/app.css` et `tokens/tokens.css`, pour que chaque composant apparaisse avec les mêmes styles que l'application. Si ce fichier perdait un import, le catalogue montrerait des composants sans couleurs et sans espacements : l'erreur est dans la configuration, pas dans le composant ;
- il définit les largeurs du sélecteur Viewport, une pour chaque point de rupture du chapitre 5. La section sur la barre d'outils en parle.

### Le cycle de travail

Pendant que vous travaillez, vous gardez `npm run storybook` ouvert. Storybook utilise Vite, comme l'application : quand vous enregistrez un composant ou une story, l'aperçu se met à jour tout seul. `npm run build:storybook` sert à autre chose : il produit la version statique du catalogue, un dossier (`storybook-static/`) de fichiers HTML, CSS et JavaScript. Pour l'ouvrir, vous n'avez besoin ni de Node ni des dépendances, mais il vous faut un serveur de fichiers statiques : ouvert depuis le disque par un double clic sur `index.html`, il ne fonctionne pas. Vous le publiez comme un site web ou vous le joignez à une revue.

## Les stories

Une story est un composant dans un état précis. Le fichier de la story se trouve à côté du composant, dans `src/ui/`, et s'appelle `*.stories.tsx` :

```text
src/ui/
  Button.tsx
  Button.stories.tsx
  Input.tsx
  Input.stories.tsx
  ComboBox.tsx
  ComboBox.stories.tsx
  Table.tsx
  Table.stories.tsx
  Card.tsx
  Card.stories.tsx
  Grid.tsx
  Grid.stories.tsx
```

Le fichier a deux parties. La première, `meta`, dit de quel composant il s'agit et comment il s'appelle dans le catalogue. La seconde est une liste de stories : chaque story est un export avec les arguments que le composant reçoit.

```tsx
const meta = {
  title: 'Components/Button',
  component: Button,
  args: { children: 'Save', variant: 'primary' },
} satisfies Meta<typeof Button>;

export default meta;

export const Primary: Story = {};
export const Secondary: Story = { args: { variant: 'secondary', children: 'Cancel' } };
```

Le `satisfies Meta<typeof Button>` fait travailler TypeScript : si une story passe une propriété que le composant n'accepte pas, la vérification `npm run typecheck` le signale. Les stories deviennent donc une vérification du contrat que nous avons écrit au chapitre 8 : le type de `Button` décide quelles combinaisons sont valides.

### Une story par variante et par état

Chaque variante et chaque état du chapitre 3 et du chapitre 8 devient une story. Pour `Button`, ce sont :

- `Primary`, `Secondary` et `Danger` : les trois variantes ;
- `Disabled` : le bouton ne peut pas être pressé ;
- `IconOnly` : le cas de l'icône seule, qui exige `aria-label` ;
- `LongText` : le cas où le texte est plus long que l'espace disponible.

Pour `Input`, les stories sont `Default`, `WithHint`, `WithError`, `Disabled` et `ReadOnly`. Pour `ComboBox`, il y a `Single`, `SingleRequired`, `SingleError` et `Multiple`, plus deux stories qui utilisent le clavier toutes seules : `OpenList` et `KeyboardChoice`. `Grid` n'a pas de variantes, parce que la largeur minimale des colonnes est un token : ses stories changent le contenu (`Default`, `ManyItems`, `DifferentHeights`), et vous testez la largeur avec le sélecteur Viewport.

L'état de focus n'apparaît pas dans une story comme un état fixe : le focus dépend du clavier. Vous le testez dans le catalogue en appuyant sur Tab sur la story. L'état d'erreur, en revanche, est une propriété (`error`), et il a donc une story.

### Les contrôles

Les arguments d'une story apparaissent dans le panneau **Controls**. Vous pouvez changer le texte d'un bouton, passer d'une variante à une autre ou activer `disabled` sans toucher au code. Quels contrôles apparaissent, et de quel type, se décide dans `argTypes` :

```tsx
argTypes: {
  variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
  children: { control: 'text' },
  disabled: { control: 'boolean' },
},
```

Avec `inline-radio`, les trois variantes apparaissent comme des choix visibles, au lieu d'un menu déroulant. `text` donne une zone de texte, `boolean` un interrupteur.

D'habitude, Storybook déduit les contrôles tout seul, en lisant les types du composant. Dans ce projet, il ne le peut pas : le dépôt utilise TypeScript 7.0, qui n'offre pas l'interface par laquelle Storybook lit les types. Selon la page de la documentation de Storybook sur TypeScript (section "TypeScript 7"), au moment de la rédaction (décembre 2026), la prise en charge pour React arrive avec TypeScript 7.1, encore en version préliminaire ; les `argTypes` écrits à la main restent valables ensuite aussi. Au démarrage de `npm run storybook`, un avertissement le signale (*Storybook found TypeScript 7.0.2 as the `typescript` package*), et sans `argTypes` le panneau n'afficherait que les arguments écrits dans `args`, ou le message "This story has no controls".

Il y a deux façons d'avancer. La première, suggérée par l'avertissement lui-même, est d'installer TypeScript 6 à côté de 7, uniquement pour Storybook : c'est une dépendance de plus. La seconde, choisie ici, est de déclarer à la main dans `argTypes` les contrôles utiles. Cela prend quelques lignes par composant, et cela a un avantage : le panneau ne montre que les propriétés qu'il est utile de changer, pas les centaines qu'un `button` hérite du navigateur.

### Des stories pour les cas difficiles

Les meilleures stories ne sont pas celles où tout va bien. Chaque composant a au moins une story avec un cas difficile :

- **Texte long** : `Button/LongText` et `Card/LongTitle` vérifient que la mise en page ne casse pas.
- **Aucune donnée** : `Table/NoData` montre le tableau vide. Aujourd'hui, on ne voit que les en-têtes, sans message indiquant qu'il n'y a pas de commandes. La story rend visible une limite du composant : un état vide est une nouvelle propriété, et on demande avant de l'ajouter (règle 10). C'est l'exercice de ce chapitre.
- **Beaucoup de lignes** : `Table/ManyRows` a quarante lignes. Elle sert à vérifier le défilement et le tri avec plus de données.
- **Contenus différents** : `Grid/DifferentHeights` place sur la même ligne des cartes avec des textes de longueurs différentes. Les cellules de la grille prennent toutes la hauteur de la plus haute, mais chaque carte reste aussi haute que son texte : les bordures du bas ne s'alignent pas. La story ne le cache pas : si le design veut des cartes de même hauteur, c'est une modification du composant, à demander.
- **Erreur** : `Input/WithError` et `ComboBox/SingleError` montrent le message et `aria-invalid`.
- **Liste ouverte** : `ComboBox/OpenList` ouvre la liste avec la flèche bas. Sans cette story, la vérification d'accessibilité ne verrait jamais les options (nous y reviendrons plus loin).

Les stories avec état utilisent un petit composant d'appui. `ComboBox` est contrôlé : la valeur vit hors du composant, donc une story qui se contente de passer `value` est inutilisable. Le composant d'appui garde l'état :

```tsx
function SingleCombo(args: FieldArgs) {
  const [value, setValue] = useState<string | null>(null);
  return <ComboBox {...args} name="country" options={countries} value={value} onChange={setValue} />;
}
```

Ainsi, la story fonctionne comme l'application : choisir un pays dans le catalogue change vraiment la valeur. Dans `meta`, le `component` est `SingleCombo`, pas `ComboBox`, et `argTypes` déclare les propriétés du composant d'appui (libellé, texte d'aide, erreur, obligatoire) : ce sont celles qu'il est utile de changer depuis le panneau. `value` et `onChange` restent dans la story.

### Conventions

Trois règles rendent le catalogue facile à lire.

1. **Noms.** Le `title` suit la forme `Groupe/Composant`. Ici le groupe est `Components`, mais dans un design system plus grand, ce peut être `Basic`, `Advanced`, `Layout`. Le nom de la story est une courte description de l'état (`WithError`, `IconOnly`), pas un numéro.
2. **Ordre.** D'abord la story par défaut, puis les états, puis les cas difficiles. Qui ouvre le catalogue voit tout de suite l'usage normal.
3. **Dossiers.** Une story se trouve à côté de son composant. Il n'y a pas de dossier `stories/` séparé : quand le composant se déplace, la story se déplace avec lui.

## Documentation générée

Storybook peut créer une page de documentation pour chaque composant, en lisant les types TypeScript et les commentaires. Le type `ButtonProps` dit quelles propriétés existent, lesquelles sont obligatoires et quelles valeurs sont admises : la page les montre sans que personne ne les réécrive. Il faut un paquet de plus, et la lecture des types a la même limite que les contrôles : avec TypeScript 7.0, le tableau des propriétés resterait vide.

Ce chapitre n'active pas la page de documentation : le catalogue montre les stories et le panneau des contrôles. La raison principale n'est pas technique : la documentation générée dit **ce qu'**accepte un composant, pas **quand** l'utiliser. Le quand demande des phrases écrites à la main, et elles restent dans le fichier `docs/usage-rules.md`. Le `README.md` de chaque composant reste comme explication pour qui lit le dépôt, et il a à la fin une section "Stories" qui renvoie au fichier des stories et au groupe dans le catalogue.

Les tokens suivent le même principe. Les couleurs, les espacements et les polices viennent de `tokens.json` et sont déjà dans `tokens.css`. Un catalogue des tokens (une page avec toutes les couleurs et tous les espacements) est utile et peut s'obtenir avec une story qui lit les tokens, mais il n'est pas construit ici : le chapitre 6 a déjà montré d'où viennent les valeurs.

## Tests dans Storybook

Un catalogue n'est utile que si ses stories restent vraies : quand un composant change, une story doit vous dire s'il s'est cassé. Storybook permet de vérifier à quatre niveaux, du plus automatique au plus humain. Ce chapitre en utilise trois.

| Niveau | Ce qu'il vérifie | Où on le voit | Dans ce chapitre |
|---|---|---|---|
| Types | Que les stories passent des propriétés valides | `npm run typecheck` | oui, et il bloque `check` |
| Accessibilité | Que la story n'a pas de violations connues | panneau Accessibility | oui, sur toutes les stories |
| Interaction | Qu'une séquence de touches donne le résultat attendu | panneau Interactions | oui, deux stories |
| Visuel | Que l'aspect n'a pas changé par rapport à avant | hors du catalogue | non, chapitre 17 |

*Tableau 9.1 : les quatre niveaux de vérification des stories.*

![Les quatre niveaux de vérification, du plus automatique au plus humain : les types, l'accessibilité et l'interaction sont dans ce chapitre, le visuel est renvoyé au chapitre 17](images/09-03-four-test-levels.svg)

*Figure 9.3 : les quatre niveaux de vérification, du plus automatique au plus humain.*

### Premier niveau : les types

Le `satisfies Meta<typeof Button>` et les arguments des stories sont vérifiés par le compilateur. Une story avec `variant: 'tertiary'` ne compile pas ; un `iconOnly` sans `aria-label` ne compile pas. `npm run typecheck` vérifie tous les fichiers `*.stories.tsx`, et c'est pourquoi `check` échoue si une story ne respecte pas le contrat du composant. Le type est déjà le test du contrat : inutile de l'écrire une seconde fois.

### Deuxième niveau : l'accessibilité automatique

`@storybook/addon-a11y` exécute axe, un moteur de règles d'accessibilité, sur l'aperçu chaque fois qu'une story est affichée. Le panneau Accessibility répartit le résultat en trois groupes :

- **Violations** : les problèmes qu'axe considère comme certains, par exemple un bouton sans nom accessible ou un champ sans libellé ;
- **Passes** : les règles vérifiées et respectées ;
- **Inconclusive** : les vérifications qu'axe ne peut pas trancher tout seul, à vérifier à la main.

Dans le catalogue du dépôt, toutes les stories affichent zéro violation. Le nombre de règles respectées change d'une story à l'autre, et aussi avec la version d'axe : ce qui compte, c'est zéro violation.

Axe s'exécute sur chaque story quand vous l'ouvrez, pas sur toutes ensemble. Pour les vérifier toutes automatiquement, il faut un exécuteur de tests (runner), comme l'addon Vitest décrit plus loin : c'est une décision du chapitre 17. Avec le runner, `parameters.a11y.test` indique pour chaque story quoi faire des violations : `'error'` fait échouer le test, `'todo'` les signale sans échouer, `'off'` saute la vérification.

Axe ne vérifie que ce qui est sur la page à ce moment-là. Dans les stories de ComboBox, la liste est fermée, et donc cachée : les rôles `listbox` et `option`, et leur lien avec le champ, ne sont pas vérifiés. C'est pourquoi la story `OpenList` existe : sa fonction `play` (décrite plus loin) ouvre la liste, et la vérification d'accessibilité s'exécute après la fonction `play`, sur la liste visible. En général, un état qui n'apparaît qu'après une action a besoin d'une story qui effectue cette action.

Axe ne voit pas tout. Il ne sait pas si le texte d'un bouton est clair, si l'ordre de tabulation a du sens, ni si l'annonce pour le lecteur d'écran est la bonne. La vérification automatique contrôle les règles ; le jugement reste aux personnes : le chapitre 3 vous apprend à tester le clavier à la main, et le chapitre 17 rassemble les vérifications manuelles dans une liste de contrôle.

### Troisième niveau : tests d'interaction avec la fonction `play`

Une story peut contenir une fonction `play` : une séquence d'actions, comme si un utilisateur se servait du composant, suivie de vérifications. Quand vous ouvrez la story, Storybook l'exécute et le panneau Interactions montre chaque étape, avec PASS ou FAIL.

C'est le test de la section "Tester au clavier" du chapitre 3, écrit une fois et réexécuté chaque fois que le composant change. Voici la story `KeyboardChoice` de ComboBox :

```tsx
export const KeyboardChoice: Story = {
  play: async ({ canvasElement }) => {
    const canvas = within(canvasElement);
    const field = canvas.getByRole('combobox', { name: 'Country' });
    // type clicks the field and types letter by letter, like a person
    await userEvent.type(field, 'fr');
    await waitFor(() => expect(field).toHaveAttribute('aria-expanded', 'true'));
    await userEvent.keyboard('{Enter}');
    await waitFor(() => expect(field).toHaveValue('France'));
    // The real value, the one that goes into the form, is the hidden field with the code
    await expect(canvasElement.querySelector('input[name="country"]')).toHaveValue('fr');
  },
};
```

Lisez le code comme une séquence :

- `within(canvasElement)` limite la recherche à l'aperçu de la story, et non à toute la page du catalogue ;
- `getByRole('combobox', { name: 'Country' })` trouve le champ comme le trouverait un lecteur d'écran : par rôle et par nom, pas par classe CSS. Si le nom change, la story s'en aperçoit ;
- `userEvent` simule l'action : `type` clique sur le champ et tape les lettres une à une, `keyboard` appuie sur une touche. Les actions sont asynchrones, donc chaque `await` est obligatoire ;
- `expect` vérifie l'état. `toHaveValue` lit le champ de texte ; la dernière ligne lit le champ caché `country`, c'est-à-dire la valeur que le formulaire enverrait ;
- `waitFor` attend que React mette la page à jour avant de vérifier. Sans lui, l'assertion peut lire l'état précédent.

Quand une vérification échoue, le panneau montre l'étape, la valeur attendue et celle reçue. Si le champ n'ouvre pas la liste, par exemple, le message est `Expected the element to have attribute: aria-expanded="true" Received: aria-expanded="false"` : un indice précis sur l'étape qui ne va pas.

#### Quand la saisie simulée n'atteint pas React

`userEvent.type` simule le clavier dans la page de l'aperçu, et il a besoin que cette page ait le focus du navigateur. Si la fenêtre n'est pas au premier plan, par exemple parce que l'onglet du catalogue est en arrière-plan ou que le navigateur est recouvert par une autre fenêtre, les lettres apparaissent dans le champ mais React ne reçoit pas la modification : la liste ne s'ouvre pas, et le panneau Interactions affiche `Received: aria-expanded="false"`. Il suffit d'un clic dans l'aperçu, puis du bouton du panneau Interactions qui réexécute la story : avec le focus, la story passe.

La leçon vaut en général. Avant de modifier une story qui échoue, essayez avec le vrai clavier dans le navigateur : si cela fonctionne là, le défaut est dans la simulation ou dans l'environnement, pas dans le composant. Et ne remplacez pas la saisie simulée par des raccourcis qui écrivent la valeur directement dans le champ : la story passerait, mais elle ne simulerait plus une personne qui tape.

#### Quand la fonction `play` s'exécute

Aujourd'hui, `npm run check` n'exécute pas les fonctions `play` : il vérifie les types et construit le catalogue, mais il ne joue pas les scènes. Les scènes s'exécutent quand vous ouvrez la story dans le catalogue. Pour les exécuter toutes ensemble, sans les ouvrir une par une, Storybook utilise l'addon Vitest, qui ouvre les stories dans un navigateur de test et indique PASS ou FAIL pour chacune ; la même exécution peut aussi effectuer la vérification d'accessibilité. Il faut l'addon, Vitest et un navigateur de test : ce sont des dépendances supplémentaires, et ce chapitre ne les installe pas. Une fois qu'elles seront installées, la règle de `CLAUDE.md` deviendra : chaque story avec une fonction `play` passe les tests avant une modification.

### Quatrième niveau : tests visuels (pas dans ce chapitre)

Un test visuel prend une image de chaque story et la compare avec l'image de la version précédente. Si un pixel change, le test signale la différence. Il protège contre les changements involontaires de couleur, d'espacement et de police, et pour les tokens du chapitre 6, c'est la vérification naturelle. Il a cependant un coût : les images dépendent du système d'exploitation et du navigateur, donc il faut un environnement fixe et un service qui compare les images. Le sujet revient au chapitre 17.

### Comment écrire un test dans une story

1. Partez d'un état connu : la story décide de la valeur initiale, avec les `args` ou avec l'état du composant d'appui (dans `SingleCombo`, c'est `null`). Ne tenez pas pour acquis que le champ est vide.
2. Cherchez les éléments par rôle et par nom (`getByRole`), jamais par classe CSS.
3. Chaque action a son propre `await`.
4. Après une action qui met la page à jour, attendez avec `waitFor` avant de vérifier.
5. Vérifiez deux choses : le résultat visible pour la personne qui utilise le composant (le texte dans le champ) et la donnée qui va dans le formulaire (la valeur cachée).
6. Une story, une scène : si la story fait deux choses différentes, elles deviennent deux stories.

## La barre d'outils

La barre en haut de l'aperçu offre quelques outils utiles pour le design system :

- **Viewport** (*Viewport size*) : change la largeur de l'aperçu. Sans configuration, il propose des téléphones et des tablettes génériques ; dans `preview.tsx`, nous avons défini nos propres largeurs : 360 px (sous le premier point de rupture) et les trois points de rupture du chapitre 5, `sm` 30rem, `md` 48rem et `lg` 64rem (480, 768 et 1024 px avec la taille de police par défaut). Avec `Grid/ManyItems`, vous voyez le nombre de colonnes changer.
- **Fond** (*Preview background*) : change la couleur derrière le composant, utile pour vérifier le contraste.
- **Grille, mesures et contours** (*Grid visibility*, *Measure tool*, *Outline tool*) : affichent une grille, les distances en pixels et le contour de chaque élément, pour vérifier que les espacements sont ceux des tokens.
- **Filtre de vision** (*Vision filter*) : simule certains troubles de la vue, par exemple le daltonisme ou la vision floue. Il sert à vérifier qu'un état n'est pas communiqué par la seule couleur, comme l'exige le chapitre 3.
- **Zoom et plein écran** (*Change zoom level*, *Enter full screen*) : agrandissent l'aperçu, utiles pour vérifier les détails ou pour une présentation.
- **Isolation** (*Open in isolation mode*) : ouvre la story seule, sans la barre latérale ni les panneaux.

Au chapitre 10 (traductions) et au chapitre 14 (thèmes et multimarque), la barre aura aussi un sélecteur de langue et un sélecteur de thème. Dans ce chapitre, nous ne les avons pas encore ajoutés : il n'y a ni traductions ni thèmes alternatifs à montrer.

## Publier le catalogue

`npm run build:storybook` produit un dossier statique. Ce dossier est un site web : vous pouvez le publier sur n'importe quel serveur, ou sur un service qui le reconstruit à chaque modification de la branche principale.

Pour le design system, la valeur est dans l'aperçu de chaque modification proposée : qui ouvre une demande de modification voit le catalogue tel qu'il est après la modification, sans télécharger le code. Le designer le regarde, approuve ou demande une correction. Vous pouvez automatiser cette étape avec un service d'hébergement, mais dans ce dépôt elle se fait à la main : le catalogue local (`npm run storybook`) suffit pour apprendre.

## Storybook et l'IA

Les stories sont aussi des exemples d'utilisation. Un assistant d'IA qui lit `src/ui/Button.stories.tsx` voit tout de suite les variantes, les propriétés valides et la bonne façon d'utiliser `iconOnly` avec `aria-label`. C'est plus fiable qu'une documentation en prose seule, parce que les stories sont vérifiées par le compilateur.

Trois choses rendent cela utile :

1. **Une règle dans `CLAUDE.md`** : chaque composant a un fichier de stories, et chaque nouvelle variante a sa story. La règle 11 du fichier dit exactement cela.
2. **Un prompt d'exemple** : demander à l'assistant d'écrire les stories d'un composant existant. Vous vérifiez ensuite le résultat avec `npm run build:storybook` et avec le panneau Accessibility.
3. **Relier l'assistant au catalogue** : il existe des outils qui permettent à l'assistant d'interroger le catalogue au lieu de lire les fichiers, et l'un d'eux est un serveur MCP. Ce chapitre ne l'active pas : le dépôt est petit et les fichiers suffisent. Cela devient utile avec un catalogue plus grand.

## Le dépôt après ce chapitre

Le code de ce chapitre se trouve dans `design-system/chapter-09/`. Par rapport au chapitre 8, voici ce qui change :

- `.storybook/main.ts` et `.storybook/preview.tsx` : la configuration de Storybook. Le second fichier charge `app.css` et `tokens.css`, pour que les stories utilisent les mêmes styles que l'application, et il définit les largeurs du sélecteur Viewport.
- `src/ui/*.stories.tsx` : un fichier de stories pour chacun des six composants, avec les variantes, les états et les cas difficiles.
- `components/*/README.md` : une section "Stories" qui indique où se trouvent les stories du composant.
- `package.json` : les dépendances de Storybook et les scripts `storybook` et `build:storybook`. Le script `check` construit maintenant aussi le catalogue, donc une erreur dans une story bloque la vérification.
- `.gitignore` : exclut `storybook-static/`.
- `CLAUDE.md` : la règle 11 sur les stories.

Le dossier `design-system/chapter-08/` ne change pas : il reste la version historique.

## Essayez

1. Allez dans le dossier du design system et installez les dépendances, si ce n'est pas déjà fait :

   ```bash
   cd design-system/chapter-09
   npm ci
   ```

2. Lancez le catalogue :

   ```bash
   npm run storybook
   ```

   Le terminal affiche l'avertissement sur TypeScript 7 décrit dans la section sur les contrôles : il est attendu, et le catalogue fonctionne. Le même avertissement apparaît aussi dans `npm run build:storybook`, et donc dans `npm run check`.

3. Ouvrez `http://localhost:6006`. Dans la barre latérale, vous trouvez `Components`, avec `Button`, `Card`, `ComboBox`, `Grid`, `Input` et `Table`.

4. Ouvrez `Components / Button / Primary`. Changez `variant` dans le panneau Controls de `primary` à `danger` : la couleur change. Regardez l'adresse de la page : à la fin, il y a `args=variant:danger`.

5. Ouvrez `Components / ComboBox / Single`. Tapez `fr` dans le champ : France apparaît. Choisissez France avec Entrée. La valeur change, et le champ de texte affiche le choix.
   Ouvrez ensuite `Components / ComboBox / Keyboard Choice` : la story tape, choisit et vérifie toute seule. Dans le panneau Interactions, le résultat doit être PASS. S'il est FAIL avec `aria-expanded="false"`, cliquez dans l'aperçu et réexécutez la story : voir la section "Quand la saisie simulée n'atteint pas React".

6. Ouvrez `Components / Table / Many Rows`. Cliquez deux fois sur l'en-tête `Total` : les lignes sont déjà triées par ordre croissant au départ, et au second clic l'ordre s'inverse.

7. Ouvrez `Components / Grid / Many Items` et choisissez les largeurs dans le sélecteur Viewport, de 360 px à `lg` : on passe d'une colonne à plusieurs.

8. Ouvrez le panneau **Accessibility** sur n'importe quelle story, puis sur `Components / ComboBox / Open List`. Le nombre de violations doit être zéro.

9. Arrêtez le catalogue avec Ctrl+C. Créez ensuite la version statique :

   ```bash
   npm run build:storybook
   ```

   Le dossier `storybook-static/` apparaît dans le projet et ne doit pas être commité.

10. Exécutez la vérification complète :

    ```bash
    npm run check
    ```

    La vérification doit se terminer sans erreur, et la dernière étape doit être le build de Storybook. Pendant le build du catalogue, deux avertissements apparaissent : celui sur TypeScript 7, déjà vu, et un autre sur des fichiers de plus de 500 kB. Le catalogue est un site à part et n'entre pas dans l'application, dont le build ne donne pas cet avertissement. Aucun des deux n'est une erreur.

## Questions fréquentes

**Dois-je écrire une story pour chaque composant ?**
Oui, pour les composants de `src/ui/`. C'est une règle du dépôt, écrite dans `CLAUDE.md`. Pour une page entière, il suffit que ses composants aient des stories.

**Les stories remplacent-elles les tests ?**
Non. Une story montre un état. La vérification d'accessibilité contrôle les règles sur cet état. Une fonction `play` vérifie une séquence d'actions, comme dans la story `KeyboardChoice`. Le test visuel, qui compare l'aspect dans le temps, est renvoyé au chapitre 17. Et aucune de ces vérifications ne remplace l'essai au clavier et au lecteur d'écran fait par une personne.

**Pourquoi ne pas utiliser la documentation générée par Storybook ?**
Parce qu'elle ne génère que ce que dit le code. Les personnes qui lisent le design system ont besoin d'indications sur le moment où utiliser un composant, et celles-ci doivent être écrites à la main.

**Puis-je utiliser Storybook avec un autre framework, comme Vue ?**
Oui, Storybook prend en charge plusieurs frameworks. Remplacez le paquet `@storybook/react-vite` par celui de votre framework. Le reste du chapitre, c'est-à-dire les stories et les contrôles, reste identique.

**Pourquoi le catalogue lit-il `app.css` et pas un fichier séparé ?**
Parce que le catalogue doit montrer les mêmes styles que l'application. Un CSS séparé pour le catalogue s'éloignerait de l'application, et le catalogue cesserait d'être une vérification.

## Récapitulatif

Storybook est le catalogue du design system. Il montre chaque composant dans chaque variante et chaque état, hors de l'application. Chaque composant a un fichier de stories à côté de lui, avec une story pour chaque état. Le panneau Controls permet d'essayer les propriétés sans toucher au code. La vérification d'accessibilité contrôle chaque story quand vous l'ouvrez (pour les vérifier toutes automatiquement, il faut un runner, une décision du chapitre 17), et la fonction `play` joue une séquence d'actions et en vérifie le résultat. Le script `check` construit aussi le catalogue, donc une story cassée bloque le travail comme un composant cassé. Les stories sont aussi des exemples pour l'assistant d'IA, et c'est pourquoi la règle 11 de `CLAUDE.md` exige que chaque nouvelle variante ait sa story.

## Erreurs courantes

- **La story n'apparaît pas dans la barre latérale.** Le fichier ne s'appelle pas `*.stories.tsx`, ou il n'est pas dans `src/`. Le chemin dans `.storybook/main.ts` est `../src/**/*.stories.@(ts|tsx)`.
- **Le composant apparaît sans styles.** Le fichier `preview.tsx` doit importer `../styles/app.css` et `../tokens/tokens.css`. Sans eux, le composant est là mais n'a ni couleurs ni espacements.
- **La story `ComboBox` ne change pas de valeur.** `ComboBox` est contrôlé : si la story passe une valeur fixe et ne met pas l'état à jour, le choix semble ne pas fonctionner. Utilisez un composant d'appui avec `useState`, comme dans ce chapitre.
- **`check` échoue sur la story mais pas sur l'application.** La story passe une propriété que le composant n'accepte pas. Le message du compilateur dit laquelle. Ne modifiez pas le composant pour faire passer la story : corrigez la story.
- **La fonction `play` signale FAIL, avec `Received: aria-expanded="false"`.** Les lettres sont dans le champ, mais la liste ne s'est pas ouverte : la saisie simulée n'a pas atteint React, en général parce que la page du catalogue n'avait pas le focus. Cliquez dans l'aperçu et réexécutez la story ; essayez ensuite le vrai clavier dans le navigateur : si cela fonctionne là, le défaut n'est pas dans le composant.
- **Le panneau Controls est vide, ou affiche "This story has no controls".** Avec TypeScript 7.0, Storybook ne lit pas les types du composant. Déclarez les contrôles dans `argTypes`, comme dans les stories de ce chapitre.
- **Le panneau Accessibility signale une violation.** Lisez la description : en général, il manque un libellé, ou un élément a le mauvais rôle. Corrigez le composant, pas la story.

## Questions de révision

Le chapitre est terminé quand :

- `npm run storybook` lance le catalogue sans erreur ;
- chaque composant de `src/ui/`, `Grid` compris, a son fichier de stories ;
- le panneau Accessibility affiche zéro violation sur les stories, y compris `ComboBox/OpenList` ;
- le sélecteur Viewport propose les points de rupture `sm`, `md` et `lg` ;
- la story `KeyboardChoice` affiche PASS dans le panneau Interactions ;
- `npm run check` se termine sans erreur, build de Storybook compris.

## Exercice

Ajoutez à `Button` une story pour l'état de chargement : un bouton qui affiche "Enregistrement en cours…" et ne peut pas être pressé. L'état n'existe pas encore dans le composant, donc vous ne pouvez pas l'ajouter à la story. Demandez d'abord l'ajout, comme le dit la règle 10 de `CLAUDE.md` : si le composant ne fait pas ce qu'il faut, signalez-le. Écrivez ensuite la story.

Comme variante plus petite, partez de la story `Table/NoData` : aujourd'hui, le tableau vide n'affiche que les en-têtes. Écrivez le signalement que vous feriez (règle 10) : ce que devraient voir les personnes qui utilisent le tableau, de quelle propriété le composant aurait besoin (par exemple un texte pour l'état vide) et comment la story changerait. Ne modifiez pas le composant : le signalement est le résultat de l'exercice.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve à l'annexe D.

- *axe-core* (Deque Systems), `https://github.com/dequelabs/axe-core`.
- *TypeScript* (Storybook), `https://storybook.js.org/docs/configure/integration/typescript`.
- *Accessibility tests* (Storybook), `https://storybook.js.org/docs/writing-tests/accessibility-testing`.
- *Vitest addon* (Storybook), `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon`.
