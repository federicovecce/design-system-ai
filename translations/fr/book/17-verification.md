<!--
Niveau : avancé
Dépendances : chapitres 6-16, annexe B
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 17 : vérification

**Niveau : avancé.** À la fin de ce chapitre, vous saurez ce que vérifient vraiment les vérifications automatiques, comment les éprouver en les cassant, et comment faire à la main la revue de ce qu'elles ne couvrent pas.

Les règles réduisent les erreurs ; elles ne les éliminent pas. Un assistant qui a lu `CLAUDE.md` écrit encore, de temps en temps, une couleur fixe ou un texte dans le code. Beaucoup de vérifications sont déjà arrivées avec les chapitres : les tokens, les classes, les traductions, les formats, les dates, les fuseaux horaires, les types. Ce chapitre les met en ordre, dit avec précision ce qu'elles vérifient vraiment, ajoute les deux vérifications que l'on pouvait écrire sans nouvelles dépendances, et dit ce qui reste à regarder de vos propres yeux.

Le code de ce chapitre se trouve dans la version active, `design-system/chapter-15/` : deux scripts dans `tokens/`, l'un pour les couleurs écrites à la main et l'autre pour le contraste. D'autres fichiers sont à la racine de la base de code : les deux hooks Git, `.githooks/pre-commit` et `.githooks/commit-msg`, et le script `ai/check-guards.mjs` que le second exécute. Le pipeline, `.github/workflows/check.yml`, est à la racine du dépôt. Il n'y a pas de dossier `chapter-17/` dans `design-system/` : les deux scripts entrent dans la version utilisée, et `design-system/README.md` le dit.

Une règle de méthode vaut pour tout le chapitre : chaque vérification décrite est une commande que vous avez exécutée vous-même. Là où une vérification manque, le texte le dit. Un test visuel qui n'existe pas dans le dépôt est un test visuel *à faire*, pas un test qui existe.

![Dix étapes en ligne dans un cadre intitulé npm run check : tokens, dettes, traductions, formats, dates, fuseaux, classes, types, application, catalogue ; l'étape des tokens couvre aussi les couleurs écrites à la main et le contraste, et celle des dettes vérifie les échéances et les plafonds des dettes déclarées. En dessous, un cadre en pointillés liste ce que la commande ne regarde pas, ou ne regarde qu'en partie : fonctions play, accessibilité, tests visuels, tailles fixes dans le CSS (comptées par check:debts mais pas transformées en tokens), et les références de CLAUDE.md, qui ont une vérification à part](images/17-01-npm-run-check-steps.svg)

*Figure 17.1 : les dix étapes de `npm run check`, dans l'ordre où elles s'exécutent, et en dessous ce que la commande ne vérifie pas ou ne vérifie qu'en partie.*

## Promesses à tenir

D'autres chapitres ont renvoyé à celui-ci. Le tableau dit ce qui a été livré et ce qui ne l'a pas été.

| Renvoi | Où c'était promis | État |
|---|---|---|
| Vérifications des valeurs écrites hors des tokens | Chapitre 1 | Partiel : les tokens, les variables CSS et les couleurs sont vérifiés ; les tailles fixes dans le CSS des composants ne le sont pas |
| Vérification automatique du contraste | Chapitre 2, annexe B | Fait : `tokens/contrast.mjs`, dans `check:tokens` |
| Test au clavier, transformé en checklist | Chapitre 3 | Fait : c'est la checklist de ce chapitre |
| Points de rupture écrits à la main dans les media queries | Chapitre 5 | N'existe pas. Le CSS des composants n'a pas de media queries avec des points de rupture d'écran (seulement `forced-colors`), donc aujourd'hui il n'y a rien à vérifier |
| Tests visuels et tests d'interaction automatiques | Chapitre 9 | N'existent pas. Les fonctions `play` ne s'exécutent que lorsque vous ouvrez la story |
| Contraste par thème | Chapitre 14 | Fait : le même script répète le calcul pour chaque thème et chaque marque |
| Tests visuels par thème et par marque | Chapitre 14 | N'existent pas |
| Pipeline de CI | Annexe B | Fait : `.github/workflows/check.yml`, à chaque pull request et à chaque push sur `main`. Pour bloquer vraiment la fusion, il faut une règle sur la branche, à définir sur GitHub |

*Tableau 17.1 : vérifications promises dans les chapitres précédents et leur état.*

Les entrées "n'existe pas" ne sont pas des oublis du chapitre, et elles n'ont pas toutes la même raison. Les tests visuels et les tests d'interaction demandent une nouvelle dépendance, et le dépôt n'en ajoute pas sans confirmation. Les tailles fixes demandent une décision de projet. Les décisions ouvertes sont rassemblées dans un tableau à la fin du chapitre. Le pipeline, en revanche, existe, et la section "Quand les vérifications s'exécutent" le décrit.

## Ce que le système vérifie déjà

La commande unique est `npm run check`, depuis le dossier `design-system/chapter-15/`. Elle exécute dix étapes dans l'ordre. La première correspond en réalité à cinq commandes, et les étapes sur les formats et les dates en comptent deux chacune, une recherche dans le code et les tests :

1. **`check:tokens`** :
   - `tokens/validate.mjs` vérifie que chaque token est valide, que les références pointent vers des tokens existants, et que la valeur `hex` correspond aux `components`.
   - `tokens/build.mjs --check` vérifie que `tokens.css`, `tokens.ts` et `theme.css` sont identiques à ceux que l'on obtiendrait à partir du JSON.
   - `tokens/usage.mjs` vérifie que chaque `var(--...)` utilisée dans `components/` est un token ou une variable déclarée dans le même fichier.
   - `tokens/fixed-colors.mjs`, nouveau, cherche les couleurs écrites à la main dans `components/`, `src/` et `example-app/`.
   - `tokens/contrast.mjs`, nouveau, calcule le contraste des paires de rôles dans chaque thème et chaque marque.
2. **`check:debts`** : `docs/check-debts.mjs` lit les dettes déclarées dans `docs/debts.md` et vérifie que les échéances ne sont pas dépassées et que les valeurs en pixels dans le CSS des composants ne dépassent pas le plafond. Une dette sans date ne fait pas échouer la vérification : le script vous la rappelle par un avertissement. L'étape arrive avec le chapitre 18 ; elle est listée ici parce qu'elle fait déjà partie de l'ordre dans lequel `npm run check` s'exécute.
3. **`check:i18n`** : `src/i18n/check.mjs` compare les dictionnaires des autres langues avec celui de la langue source, l'anglais. Chaque clé anglaise doit exister dans les autres langues, les variables comme `{n}` doivent correspondre, et une clé en trop est une erreur.
4. **`check:formats`** : `src/i18n/check-formats.mjs` cherche `Intl`, les méthodes `toLocaleString`, `toLocaleDateString` et `toLocaleTimeString`, et les codes de langue écrits à la main (`'it-IT'`) hors des quelques fichiers autorisés à les utiliser, le module des formats en premier ; puis `formats.test.mjs` vérifie les formateurs et la lecture des nombres et des dates saisis.
5. **`check:dates`** : `src/date/check-dates.mjs` cherche les formes qui déplacent le jour ou le fuseau : `new Date` et `Date.parse` avec une date écrite entre guillemets, `toISOString()` utilisé pour obtenir un jour, `valueAsDate`, `getTimezoneOffset`, un décalage comme `+01:00` écrit à la main, un jour en millisecondes. Puis `iso.test.mjs` vérifie les conversions et les calculs sur le calendrier.
6. **`check:timezones`** : uniquement des tests, `timezones.test.mjs` : conversions entre fuseaux horaires, changements d'heure, noms des fuseaux, récurrences. Les formes à éviter dans le code sont déjà trouvées par `check:dates`.
7. **`lint:css`** : d'abord il construit le CSS avec Tailwind, puis `styles/lint.mjs` vérifie les classes utilisées dans `examples/`, `components/`, `src/` et `example-app/`. Il refuse les valeurs arbitraires (`bg-[#1f6f78]`), l'échelle numérique (`p-4`), les tailles prises dans l'espacement (`max-w-md`), la variante `dark:` et les classes qui n'existent pas.
8. **`typecheck`** : `tsc` vérifie les types des composants, des stories et de l'application. Les stories sont incluses parce qu'elles sont dans `src/`.
9. **`build:app`** : `vite build` construit l'application d'exemple.
10. **`build:storybook`** : construit le catalogue. Une erreur dans une story bloque la vérification, même si l'application va bien.

Lors de l'exécution faite pour ce chapitre, `npm run check` est passé. Les réponses ont été :

- `52 valid tokens` ;
- `Components: all the CSS variables used are tokens` ;
- `Colors: no color written by hand in components and pages` ;
- `Contrast: 76 pairs in 4 theme and brand combinations, none below the threshold outside the known limits`, précédé de la liste des cinq limites connues ;
- `Debts: 3 declared in docs/debts.md; px: 24 out of a cap of 24.`, précédé de trois avertissements, un pour chaque dette sans date ;
- `Translations: 60 keys, 5 languages, no problems` ;
- `Formats: no use of Intl or of language codes outside the formats module` ;
- `Dates: no direct use that shifts the day and no hand-written offset` ;
- `Utilities: all classes exist, no arbitrary values or numeric scale`.

Les tests ont donné 17 sur 17 pour les formats, 20 sur 20 pour les dates et 25 sur 25 pour les fuseaux horaires. Le catalogue a été construit sans erreur.

Le tableau dit quelle vérification trouve quelle erreur. Les sept dernières lignes sont celles que `check` ne couvre pas, ou ne couvre qu'en partie.

| Erreur | Vérification qui la trouve | Chapitre |
|---|---|---|
| Un token avec une valeur non valide ou une référence cassée | `check:tokens`, `validate.mjs` | 6 |
| `tokens.css` pas mis à jour après une modification de `tokens.json` | `check:tokens`, `build.mjs --check` | 6 |
| `var(--color-action-primay)`, une faute de frappe que le navigateur ignore | `check:tokens`, `usage.mjs` | 6 |
| Une couleur fixe dans le CSS d'un composant, comme `#1f6f78` ou `rgb(…)` | `check:tokens`, `fixed-colors.mjs` | 1 et 17 |
| Un rôle qui descend sous 4,5 à 1 dans le thème sombre | `check:tokens`, `contrast.mjs` | 2, 14 et 17 |
| `bg-[#1f6f78]`, `p-4`, `max-w-md`, `dark:` | `lint:css`, `styles/lint.mjs` | 7 et 14 |
| `bg-blue-500`, une classe que Tailwind ignore en silence | `lint:css`, `styles/lint.mjs` | 7 |
| Une clé traduite manquante, ou `{n}` dans une seule langue | `check:i18n` | 10 |
| `new Intl.NumberFormat('it-IT', …)` dans une page | `check:formats` | 11 |
| `total.toLocaleString()`, qui utilise Intl en coulisses | `check:formats` | 11 et 17 |
| `new Date('2026-03-29')`, `toISOString().slice(0, 10)`, `valueAsDate` | `check:dates` | 12 |
| `getTimezoneOffset()`, `'+01:00'` écrit à la main, `86_400_000` | `check:dates` | 13 |
| Un changement d'heure mal géré dans `timezones.ts` | `check:timezones`, les tests | 13 |
| Une story qui passe une propriété que le composant n'accepte pas | `typecheck` et `build:storybook` | 8 et 9 |
| Une taille fixe dans le CSS d'un composant, comme `2px` | en partie : `check:debts` compte les `px` par rapport à un plafond (chapitre 18), mais ne dit pas si chacun devrait être un token | 17 et 18 |
| Une violation d'accessibilité dans une story | aucune dans `check` : le panneau ne voit que la story ouverte | 9 |
| Une séquence au clavier qui ne fonctionne plus | aucune dans `check` : la fonction `play` ne s'exécute que dans le catalogue | 9 |
| Un bouton déplacé de deux pixels | aucune | — |
| Un texte dans la langue source écrit dans un composant | aucune : `check:i18n` ne regarde que les dictionnaires | 10 |
| `new Date(order.date)`, avec une variable | aucune : `check:dates` ne voit que les dates écrites entre guillemets ; les types aident, parce qu'un `IsoDate` n'est pas un `Date` | 12 |
| `a.name.localeCompare(b.name)` dans une page, au lieu de `compare` | aucune : c'est une méthode des chaînes, et la chercher donnerait de fausses alertes | 11 |

*Tableau 17.2 : quelle vérification trouve quelle erreur.*

`new Date(year, month, day)` n'est pas dans le tableau pour une autre raison : c'est légitime dans les tests, dans les stories et dans `formats.ts`, où cela construit un jour sans passer par un texte, et les vérifications ne le cherchent pas.

### Hors de `check` : les références de `CLAUDE.md`

Le chapitre 16 a ajouté une vérification qui n'est pas dans `npm run check` : `node ai/check-rules.mjs`, à exécuter depuis la racine de la base de code. Elle vérifie que chaque chemin et chaque `npm run` cités dans `CLAUDE.md`, dans les fichiers de `ai/` et, depuis l'annexe C, dans `app/CLAUDE.md` et dans les fichiers de `app/ai/` existent, et que la version active n'est écrite en entier qu'à un seul endroit. Elle ne fait pas partie de `check` parce que `CLAUDE.md` est hors du dossier de la version. Vous l'exécutez quand `CLAUDE.md` change ou quand vous déplacez un fichier qu'il cite : un fichier déplacé ne casse pas le build, mais il laisse une règle qui ne renvoie à rien. La vérification avant le commit, décrite plus loin, l'exécute avec `check`.

## Cassez et regardez

Une vérification verte dit qu'elle n'a rien trouvé. Elle ne dit pas qu'elle sait trouver quelque chose. Pour le savoir, vous cassez une seule chose, vous exécutez la vérification et vous regardez le message. Le tableau liste la modification minimale pour chaque vérification et le message qui est vraiment sorti lors de l'exécution faite pour ce chapitre. Annulez chaque modification juste après.

| Vérification | Modification | Message |
|---|---|---|
| `validate.mjs` | dans `tokens.json`, `{color.brand.600}` devient `{color.brand.650}` | `semantic.color.action.primary: reference {color.brand.650}, which does not exist` |
| `build.mjs --check` | dans `tokens.css`, `#1f6f78` devient `#1f6f79` | `Generated files out of date (run npm run build:tokens):` et le chemin de `tokens.css` |
| `usage.mjs` | dans `button.css`, `--color-action-primary` devient `--color-action-primay` | `components/button/button.css:28: --color-action-primay is not a token` |
| `fixed-colors.mjs` | dans `button.css`, `var(--color-action-primary)` devient `#1f6f78` | `components/button/button.css:28: hexadecimal color "#1f6f78" — use a semantic variable, e.g. var(--color-action-primary)` |
| `contrast.mjs` | dans le thème sombre, `text.danger` revient à `{color.danger.600}` | `dark + default: text.danger on surface.default gives 3.70 to 1, threshold 4.50 (field error message)` |
| `check:i18n` | dans `messages.ts`, retirez la ligne italienne de `action.save` | `it: missing key "action.save"` |
| `check:i18n` | en allemand, `'Speichern'` devient `'Speichern {n}'` | `de: different variables in "action.save" (en: {}, de: {n})` |
| `check:formats` | dans `enterprise.tsx`, une ligne avec `new Intl.NumberFormat('it-IT')` | `example-app/enterprise.tsx:1: Intl outside the formats module` et `fixed language code (for example "it-IT")` |
| `check:formats` | dans `enterprise.tsx`, une ligne avec `(5).toLocaleString()` | `example-app/enterprise.tsx:1: toLocaleString, toLocaleDateString or toLocaleTimeString outside the formats module` |
| `check:dates` | dans `enterprise.tsx`, une ligne avec `new Date('2026-03-29')` | `example-app/enterprise.tsx:1: new Date with a hand-written ISO date: use dateFromIsoDate` |
| `lint:css` | dans `examples/button-tailwind.html`, `bg-action-primary` devient `bg-blue-500` | `examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components` |
| `typecheck` | dans `enterprise.tsx`, `variant="primary"` devient `variant="main"` | `error TS2322: Type '"main"' is not assignable to type 'ButtonVariant \| undefined'` |

*Tableau 17.3 : modifications pour éprouver chaque vérification et messages attendus.*

Les tests des formats, des dates et des fuseaux horaires ne sont pas dans le tableau : un test qui échoue affiche `not ok` avec le nom du cas, et à la fin `fail 1`. Vous les éprouvez en cassant la fonction, pas le test.

Le tableau est aussi une façon de lire les messages. Chaque ligne dit où regarder : un chemin avec le numéro de ligne, une clé, une paire de rôles. La section suivante lit en entier le message du dernier essai du chapitre.

### Une erreur lue ligne par ligne

L'assistant a écrit, dans un exemple, un bouton avec la classe `bg-blue-500`. `npm run check` s'arrête à l'étape sept :

```text
Done in 88ms
1 class not allowed:
  examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components
```

- `Done in 88ms`, c'est Tailwind : la construction du CSS s'est bien passée. L'erreur n'est pas dans le CSS construit, mais dans le fichier qui l'utilise.
- `1 class not allowed` est le décompte. Avec dix erreurs, corrigez-les toutes avant de relancer.
- `examples/button-tailwind.html:15` est le fichier et la ligne, relatifs au dossier de la version.
- `"bg-blue-500"` est la valeur trouvée.
- `class that exists neither in the theme nor in the components` est la raison. Elle ne dit pas quelle classe utiliser : vous la cherchez dans le thème (`styles/app.css`, `@theme`) en partant du rôle, ici `action.primary`, donc `bg-action-primary`.

Une mauvaise correction consiste à ajouter `blue-500` au thème, ce qui rend l'erreur valide. Une autre consiste à écrire `bg-[#2563eb]` : la vérification la refuse comme valeur arbitraire.

## Ce qui manque

Quatre choses que vérifie la personne qui fait la revue, et que le système ne vérifie pas :

- **Les tailles fixes dans le CSS des composants.** Les couleurs ont maintenant une vérification ; les tailles non. Depuis le chapitre 18, `check:debts` compte les `px` par rapport à un plafond, mais aucune commande ne vérifie que chacun passe par un token ou par une exception écrite.
- **Les tests d'interaction dans `check`.** Le fichier `ComboBox.stories.tsx` contient trois stories avec une fonction `play`. Le dépôt n'a pas d'exécuteur de tests (test runner) : `check` ne les exécute pas, et les scènes ne s'exécutent que lorsque quelqu'un ouvre la story dans le catalogue.
- **L'accessibilité de toutes les stories ensemble.** Le panneau Accessibility vérifie la story ouverte. Aucune commande ne les ouvre toutes.
- **Les tests visuels.** Ils n'existent pas. Le dépôt n'a pas de comparaison d'images, et aucune commande ne photographie les stories.

### Quand passer à ESLint

Les vérifications du dépôt sont des recherches dans le texte, sans dépendances : une expression régulière pour `Intl`, une pour `new Date('…')`, une pour les classes. Elles fonctionnent, mais elles ont deux défauts. On les contourne facilement (`const I = Intl; new I.NumberFormat()` n'est pas trouvé), et elles donnent de fausses alertes sur un commentaire ou une chaîne. Un linter comme ESLint lit le code comme un arbre syntaxique : il sait ce qu'est un appel, ce qu'est un commentaire, d'où vient un nom. Les mêmes règles, écrites comme règles ESLint, sont beaucoup plus difficiles à contourner et ne se déclenchent pas sur les commentaires.

Le coût est une dépendance, avec ses plugins, une configuration à maintenir et des règles personnalisées à écrire sous une autre forme. Le signal pour décider est pratique : quand les contournements ou les fausses alertes apparaissent vraiment dans le tableau de la section "Mesurer", pas avant. Aujourd'hui ce n'est pas arrivé, et le dépôt ne l'adopte pas.

## Valeurs hors des tokens

La vérification des couleurs est `tokens/fixed-colors.mjs`. Elle cherche trois formes :

- une couleur hexadécimale, comme `#1f6f78` ;
- une fonction de couleur, comme `rgb(…)`, `hsl(…)` ou `oklch(…)` ;
- dans le CSS, un nom de couleur comme valeur d'une propriété, comme `color: white`.

`transparent` et `currentColor` sont autorisés : ce ne sont pas des couleurs de marque, et `button.css` utilise `border: 1px solid transparent` pour garder la même hauteur dans les variantes avec et sans bordure. La vérification n'a pas de liste d'exceptions, parce qu'aujourd'hui il n'en faut aucune : dans les fichiers de `components/`, `src/` et `example-app/`, il n'y a pas une seule couleur écrite à la main. Un nom de couleur dans un style en ligne d'un fichier `.tsx` n'est pas recherché : c'est une limite déclarée dans le commentaire du script.

Les tailles sont une autre histoire. Le CSS des composants contient 24 valeurs en `px`, dans six fichiers, et presque toutes sont des épaisseurs :

- 8 sont des bordures de `1px` : champs, cartes, tableaux, combo box, boutons et le carré de la case à cocher ;
- 10 sont le contour du focus et sa distance à l'élément, `2px` et `2px`, dans cinq composants ;
- 1 est la barre de `3px` de l'option active du `ComboBox` ;
- 5 sont dans la case à cocher : la coche, dessinée avec deux bordures de `2px`, le tiret de l'état indéterminé, haut de `2px`, et le champ caché pour les lecteurs d'écran, large et haut de `1px`.

Aucune n'est un espacement ou une taille de texte, qui passent déjà par les tokens. Le décompte montre quelle est la décision : soit vous ajoutez des tokens d'épaisseur (par exemple `border.width.default` et `focus.width`), et la vérification refuse tout `px`, soit vous écrivez dans le dépôt une liste d'exceptions, avec la raison de chacune. La première voie ajoute des tokens, qui se proposent d'abord, comme tout token. La seconde garde une vérification plus faible. Nous n'avons pas pris cette décision nous-mêmes : elle est dans le tableau des décisions.

## Le contraste

Le contraste du chapitre 2 est une propriété d'une paire de couleurs, et le chapitre 14 l'a vérifié à la main pour le thème sombre. Désormais, `tokens/contrast.mjs` le calcule, sans dépendances, avec la formule des WCAG 2.2. Le script fait trois choses :

- **Il calcule les paires que les composants utilisent vraiment.** Il y en a dix-neuf, écrites dans une liste en tête du fichier, chacune avec l'endroit où elle apparaît. Les textes doivent atteindre 4,5 à 1 : texte principal, secondaire et atténué, texte d'erreur, texte blanc sur les quatre couleurs des boutons. Les bordures des champs, le focus et la forme du bouton doivent atteindre 3 à 1.
- **Il répète le calcul pour chaque thème et chaque marque.** Il y a quatre combinaisons : clair et sombre, marque par défaut et marque 2. Si un thème et une marque remplacent le même rôle, le thème l'emporte, comme dans le build.
- **Il déclare les limites connues au lieu de les cacher.** La forme des boutons primaire et danger sur le fond sombre est sous 3 à 1 dans cinq cas, et elle repose sur le texte : la règle 15 de `CLAUDE.md` le dit. Les cinq cas forment une liste exacte, `KNOWN_LIMITS` : pour chacun, le thème, la marque, les deux couleurs de la paire, la raison et un minimum, le rapport d'aujourd'hui. Le script les affiche à chaque exécution et échoue dans trois cas : une paire sous le seuil qui n'est pas dans la liste ; une paire de la liste qui descend sous son minimum, avec une marge de 0,01 pour l'arrondi ; une entrée qui ne sert plus, parce que la paire est repassée au-dessus du seuil, et alors le message demande de retirer l'entrée. La liste a un plancher : une limite ne peut que s'améliorer, et quand elle s'améliore complètement, elle sort de la liste.

Les nombres correspondent, arrondis, à ceux calculés à la main au chapitre 14 : 2,28 à 1 pour le primaire au survol de la souris, 2,76 pour danger au survol de la souris, 2,42 pour le violet de la marque 2. Si un token change, le tableau du chapitre 14 peut devenir obsolète ; le script, non.

La liste des paires est la partie à tenir à jour : un composant qui place deux nouveaux rôles côte à côte ajoute une paire. L'annexe B a une version du même script pour qui construit un design system à partir de zéro, avec moins de paires et sans les formes des boutons. Celle-ci est la version du dépôt.

## Les tests d'interaction

Une fonction `play` est une séquence d'actions, comme un utilisateur qui ouvre la liste au clavier, suivie de vérifications. Le chapitre 9 a montré comment lire le panneau Interactions. L'étape suivante est d'exécuter toutes les fonctions `play` avec une seule commande, dans un navigateur de test. Pour cela, il faut un exécuteur, comme l'addon Vitest, que le dépôt n'a pas aujourd'hui.

Le chapitre 9 a montré une limite de cette façon de tester : la story de la combo box utilise `userEvent.type`, et la saisie simulée n'atteint React que si la page d'aperçu a le focus. Le problème de fond demeure : la story passe quand quelqu'un l'ouvre dans le catalogue, et aucune commande ne l'exécute seule.

## Les tests visuels

Un test visuel prend une image de chaque story et la compare avec l'image de la version précédente. Si un pixel change, le test signale la différence. Il protège contre les changements involontaires de couleur, d'espacement et de police : exactement le genre d'erreur qu'un assistant d'IA peut faire sans s'en apercevoir.

Rien de tout cela n'est dans le dépôt. Les choix à faire, avant de l'écrire, sont :

- **L'environnement fixe.** Système d'exploitation, navigateur et polices doivent toujours être les mêmes, sinon les différences de pixels sont du bruit. Travailler sur votre propre ordinateur ne suffit pas.
- **Combien de combinaisons.** Le chapitre 14 compte huit combinaisons de thème, de marque et de densité pour chaque story, et avec les cinq langues elles deviennent quarante. Le catalogue a 61 stories. Mieux vaut choisir quelques combinaisons et en donner la raison : clair et sombre, marque par défaut et marque 2, l'anglais, langue source, et l'allemand pour la longueur des textes.
- **Approuver une différence voulue.** Un changement de couleur intentionnel fait échouer le test. Il faut une étape explicite pour accepter la nouvelle image, et la personne qui la franchit doit pouvoir dire pourquoi.
- **Coûts et alternatives.** Un service externe a un coût récurrent et envoie les images hors du dépôt. Un outil à vous a un coût de maintenance. Les deux voies ajoutent des dépendances.

## L'accessibilité

Le panneau Accessibility de Storybook utilise axe, via l'addon `@storybook/addon-a11y` déclaré dans `.storybook/main.ts`. La vérification s'exécute sur chaque story ouverte. Elle n'a aucun réglage qui fasse échouer quoi que ce soit : elle signale, c'est tout. Aucune commande ne l'exécute sur toutes les stories ensemble : `npm run check` construit le catalogue, mais n'ouvre pas les pages.

La règle 11 de `CLAUDE.md` dit que le panneau doit rester sans violations. Pour ce chapitre, nous l'avons vérifié une fois, avec un script provisoire qui n'est pas dans le dépôt : il ouvre les 61 stories du catalogue construit dans un navigateur de test et y exécute axe 4.14.1, la version que l'addon avait déjà installée. Le résultat a été 61 stories et aucune violation. C'est un instantané, pas une vérification : pour en devenir une, il faut un navigateur de test dans le dépôt, c'est-à-dire une nouvelle dépendance, la même que l'exécuteur des fonctions `play`. Mieux vaut prendre les deux décisions ensemble.

Axe voit les règles : un champ sans libellé, un contraste insuffisant sur un texte, une icône sans nom accessible. Il ne voit pas le reste. Il ne sait pas si le texte d'un bouton est clair, si l'ordre avec Tab a un sens, si l'annonce pour le lecteur d'écran dit la bonne chose. C'est pourquoi il y a trois essais manuels, à faire sur chaque nouvel écran :

- **Clavier.** Utilisez seulement Tab, Maj+Tab, Entrée, Espace et les flèches. Chaque élément interactif doit recevoir le focus, le focus doit être visible, et l'ordre doit suivre l'ordre de lecture.
- **Lecteur d'écran.** Écoutez le nom de chaque bouton et de chaque champ. Un bouton avec une seule icône doit dire son action.
- **Zoom à 200 %.** Le contenu ne doit être ni coupé ni superposé, et les actions doivent rester atteignables.

## La checklist de revue

Aucun outil ne vérifie certaines choses : des textes clairs, l'ordre du focus, le choix du bon composant. Pour celles-ci, il faut une personne, avec une liste sous les yeux. La checklist est divisée en deux parties, pour un composant et pour un écran. La seconde suit les modèles de `design-system/chapter-15/docs/enterprise-screens.md`. Chaque élément nomme, entre parenthèses, la règle de `CLAUDE.md` qu'il vérifie.

**Pour un composant**

- [ ] Chaque couleur, espacement et police est une variable sémantique (`var(--color-...)`, `var(--space-...)`), pas une valeur fixe, et aucune taille en `px` n'est nouvelle (règles 1 et 9).
- [ ] Le composant est celui du système : les boutons sont `Button` avec une variante, les champs sont `Input`, les sélections sont `ComboBox` ou `Checkbox` (règles 2 et 10).
- [ ] Aucune propriété et aucune variante n'a été ajoutée sans demander (règles 3 et 10).
- [ ] Le focus est visible au clavier, et il n'a pas été supprimé (règle 5).
- [ ] Chaque bouton avec une seule icône a un `aria-label`, traduit comme le texte (règles 5 et 12).
- [ ] Chaque variante et chaque état ont une story (règle 11).
- [ ] Le nouveau texte est dans une clé de `messages.ts`, dans les cinq langues (règle 12).
- [ ] Il n'y a pas de condition sur le thème ou la marque, ni la variante `dark:` (règle 13).
- [ ] Il n'y a ni `Intl`, ni code de langue écrit à la main, ni `new Date(text)` (règle 17 et section Dates).
- [ ] Il n'y a pas de point de rupture d'écran : si le composant change avec l'espace, il utilise une container query (section Responsive).
- [ ] Un nouveau rôle placé à côté d'un autre a sa paire dans `tokens/contrast.mjs` (règle 15).
- [ ] Le panneau Accessibility ne signale aucune violation (règle 11).
- [ ] `npm run check` est passé, et le résultat a été rapporté ("How to work").

**Pour un écran**

- [ ] L'écran gère le chargement, le vide et l'erreur, ou déclare lesquels il ne gère pas et pourquoi (règle 16).
- [ ] Il n'utilise que des composants de `src/` : si un composant manque (pagination, indicateur de chargement, message de notification), il a été signalé et non créé (règle 16).
- [ ] Un seul bouton primaire, quand c'est possible (règle 4).
- [ ] L'ordre de tabulation suit l'ordre de lecture, et les actions groupées sont accessibles au clavier (règle 5).
- [ ] Les dates et les nombres sont au format de l'utilisateur (`useFormatters()`, le composant `DateText`), et les dates enregistrées sont en ISO, avec le type déclaré (`IsoDate`, `IsoInstant`, `LocalDateTime`) (règle 17 et section Dates).
- [ ] Une heure d'un autre lieu affiche le nom du fuseau ; une heure dans le fuseau de l'utilisateur le déclare dans le libellé (section Time zones).
- [ ] La page rétrécie dans le navigateur ne casse pas, et les media queries écrites à la main utilisent les points de rupture des tokens (section Responsive).
- [ ] Un lecteur d'écran annonce le résultat d'une action qui modifie la liste.

### La revue du travail de l'assistant

Vous n'avez pas besoin de tout revoir avec la même attention. Commencez là où l'assistant se trompe le plus souvent, dans cet ordre. Les commandes s'exécutent depuis le dossier `design-system/chapter-15/`.

1. **Les tailles.** `check` trouve les couleurs ; il ne trouve pas les tailles. Cette commande liste chaque valeur en `px` ou en `rem` dans le CSS et dans les fichiers `.tsx` :

   ```bash
   grep -rnE "[0-9.]+(px|rem)\b" components src example-app --include=*.css --include=*.tsx
   ```

   Aujourd'hui, elle affiche seulement 23 lignes, avec les 24 épaisseurs de la section "Valeurs hors des tokens" (une ligne de la case à cocher en contient deux). Une ligne de plus est à examiner.
2. **Les textes.** `check:i18n` ne voit pas les chaînes écrites dans les composants. Cette commande cherche le texte entre deux balises et dans les attributs qui sont lus :

   ```bash
   grep -rnE ">[^<>{}]*[A-Za-zÀ-ù]{3,}[^<>{}]*<|(placeholder|title|aria-label|alt)=\"[^\"]+\"" src/ui example-app --include=*.tsx | grep -v "\.stories\.tsx"
   ```

   Aujourd'hui, elle trouve `example-app/main.tsx`, qui fait partie des fichiers pas encore convertis de la dette `texts` de `docs/debts.md` (règle 12), et `example-app/error-examples.tsx`, qui contient des erreurs volontaires pour le compilateur. Tout autre fichier de la liste est un texte à déplacer dans `messages.ts`.
3. **Le composant.** Un `div` avec `onClick` au lieu d'un `button` passe les types, le build et les styles : vous ne le reconnaissez qu'en lisant. Une aide consiste à lister les gestionnaires de clic, `grep -rn "onClick" src/ui example-app --include=*.tsx`, et à regarder l'élément qui porte chacun d'eux. Chercher `<div` sur la même ligne ne suffit pas : un élément écrit sur plusieurs lignes passe entre les mailles. Tous ne sont pas des erreurs : dans le `ComboBox`, un `li` avec `role="option"` et `onClick` suit le modèle de la liste d'options, et c'est le champ qui gère le clavier.
4. **Les stories.** Une nouvelle variante sans story n'est pas terminée, et la vérification ne le dit pas.

Les deux commandes de recherche ne sont pas des vérifications : elles trouvent des candidats, et la décision reste à la personne.

### Une seconde revue confiée à un autre assistant

Une seconde revue peut être faite par un autre assistant, avec la checklist comme instruction. Cet assistant travaille dans une nouvelle session, sans la conversation de celui qui a écrit le code : sinon il hérite de ses justifications et tend à lui donner raison. Si les deux ne sont pas d'accord sur un élément, une personne décide ; et la fréquence de leur accord dit quelque chose de la checklist, parce qu'un élément sur lequel deux revues ne s'accordent jamais est mal écrit. Le prompt de `ai/example-prompts.md` demande une réponse élément par élément avec oui, non ou non vérifiable, avec la ligne de code. Un assistant qui lit ne corrige pas : la liste doit ensuite être lue par une personne. Le prompt n'a pas accès à votre navigateur, donc les éléments sur le clavier restent non vérifiables jusqu'à ce que quelqu'un les essaie.

## Quand les vérifications s'exécutent

Les vérifications s'exécutent à trois moments, et chacun a une tâche différente.

- **Pendant que vous travaillez.** Vous exécutez la vérification qui concerne le fichier touché : `check:tokens` après un token, `check:i18n` après un texte, `lint:css` après une classe. Cela évite que les erreurs s'accumulent.
- **Avant le commit.** Le `npm run check` complet, y compris le build du catalogue, et la vérification des références de `CLAUDE.md`. Le fichier `.githooks/pre-commit`, décrit plus loin dans ce chapitre, le fait tout seul.
- **Dans le pipeline.** `.github/workflows/check.yml` exécute les vérifications sur GitHub, à chaque pull request et à chaque push sur `main`, avec six jobs en parallèle : la vérification des références de `CLAUDE.md` ; `npm ci` et `npm run check` dans la version active, dans le paquet (annexe B), à nouveau dans le paquet mais sous Windows, où npm et le shell se comportent différemment, et dans l'application (annexe C) ; et, sur les pull requests, la vérification des commits qui touchent aux vérifications, décrite plus loin dans ce chapitre. Le fichier est petit, ne demande pas de dépendances et s'exécute sur sa propre machine, donc personne ne peut le sauter. Les jobs utilisent Node 22, la version minimale déclarée dans `package.json` : ainsi, le pipeline teste le cas le plus strict. À lui seul, pourtant, il ne bloque rien : il marque la pull request comme échouée. Pour empêcher la fusion, il faut une règle sur la branche `main` (un *ruleset* ou une *branch protection* de GitHub) qui exige les jobs de `check.yml`, et c'est le propriétaire du dépôt qui la définit à la main, dans les paramètres.

### Combien elles coûtent

Lors de l'exécution faite pour ce chapitre, nous avons mesuré chaque étape, une fois, sur un ordinateur de développement :

| Étape | Temps |
|---|---|
| `check:tokens` (cinq commandes) | 0,3 s |
| `check:debts` | 0,2 s |
| `check:i18n` | 0,2 s |
| `check:formats` | 0,4 s |
| `check:dates` | 0,3 s |
| `check:timezones` | 0,3 s |
| `lint:css` | 0,5 s |
| `typecheck` | 0,6 s |
| `build:app` | 0,6 s |
| `build:storybook` | 2,1 s |

*Tableau 17.4 : temps mesurés des étapes de `npm run check`.*

L'ensemble de `npm run check`, avec la vérification des références (0,2 s), a pris environ 5,7 secondes. Les nombres changent d'un ordinateur à l'autre, mais la proportion reste : le catalogue est l'étape la plus lente, environ deux cinquièmes du total. Aujourd'hui, il n'y a aucune raison de sauter une étape. Quand le catalogue grandira, la tentation viendra, et la réponse restera la même : les vérifications lentes restent dans `check`. Si vous les retirez pour gagner du temps, le premier à les sauter sera celui qui est pressé, c'est-à-dire celui qui en a le plus besoin.

### La vérification avant le commit

Git peut exécuter un script avant chaque commit, et arrêter le commit si le script échoue. Le fichier est `.githooks/pre-commit`, à la racine de la base de code, et il n'utilise aucun paquet :

```sh
#!/bin/sh
set -e
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
node ai/check-rules.mjs
cd design-system/chapter-15
npm run check --silent
```

Le fichier est dans le dépôt, mais Git ne l'utilise pas tant que vous ne le lui dites pas. Vous l'activez une fois pour chaque copie du dépôt, depuis la racine de la base de code :

```bash
git config core.hooksPath .githooks
```

Dans le dépôt de ce livre, où la base de code anglaise se trouve dans `translations/code/`, exécutez plutôt cette commande depuis la racine du dépôt : les hooks qui s'y trouvent exécutent aussi les vérifications anglaises.

Trois limites doivent être dites. La première : celui qui n'exécute pas la commande d'activation n'a pas la vérification. La deuxième : `git commit --no-verify` la saute. La troisième : la vérification lit les fichiers tels qu'ils sont dans le dossier, pas seulement les modifications ajoutées au commit, donc une correction laissée hors du commit la fait passer quand même. C'est pourquoi la vérification avant le commit aide celui qui travaille, mais ne remplace pas le pipeline, qui vérifie exactement les commits envoyés.

### Qui touche aux vérifications

Une vérification affaiblie est la panne la plus difficile à voir : `npm run check` reste vert, et personne ne remarque qu'il regarde moins qu'avant. `CLAUDE.md` dit de ne pas modifier un script de vérification, un seuil ou une liste d'exceptions sans demander, mais c'est une règle, pas une contrainte. Pour la rendre visible, le même dossier `.githooks/` a un second fichier, `commit-msg`, que Git exécute après l'écriture du message. Il lance `ai/check-guards.mjs` : si le commit touche l'un des scripts de la liste de `CLAUDE.md` (les scripts de `tokens/`, `styles/lint.mjs`, les vérifications des textes, des formats, des dates et des dettes, les tests, les scripts `check-*.mjs` de `ai/` et ceux du paquet et de l'application, les hooks et le workflow des vérifications), le message doit avoir une ligne comme celle-ci :

```text
Check-modified: the known limit of action.primary improves to 2.61, the minimum goes up
```

Sans cette ligne, le commit s'arrête. Le même script s'exécute dans le pipeline, sur les commits de chaque pull request, donc même celui qui a sauté le hook est vu. La ligne n'empêche rien : un assistant peut l'écrire aussi. Et une pull request peut modifier le script lui-même ou le workflow qui l'exécute : c'est pourquoi les fichiers des vérifications doivent être confiés à un responsable qui approuve. La ligne rend la modification visible pour celui qui relit, et c'est tout l'intérêt : la décision reste à une personne, et le chapitre 18 dit laquelle, avec `CODEOWNERS`.

**L'assistant exécute les vérifications de lui-même, avant de dire qu'il a terminé.** Il rapporte le résultat, même s'il est vert. C'est la règle à ajouter à `CLAUDE.md`, et elle se trouve dans la section "Règles pour l'IA", plus loin. L'assistant n'utilise pas `--no-verify` : sauter une vérification revient à l'éteindre.

## Quand une vérification échoue

Avant de toucher à quoi que ce soit, lisez tout le message. Toutes les vérifications ne disent pas les mêmes choses :

| Vérification | Ce que dit le message |
|---|---|
| `validate.mjs` | le chemin du token et le problème |
| `build.mjs --check` | quel fichier généré ne correspond pas, et la commande à exécuter |
| `usage.mjs`, `fixed-colors.mjs`, `lint:css` | le fichier, la ligne et la valeur trouvée ; `fixed-colors.mjs` et `lint:css` aussi la raison |
| `contrast.mjs` | la combinaison de thème et de marque, la paire, le rapport, le seuil et l'endroit où la paire apparaît |
| `check:i18n` | la langue et la clé, sans la ligne |
| `check:formats`, `check:dates` | le fichier, la ligne et le nom de la règle, avec une suggestion générale à la fin |
| les tests `*.test.mjs` | le nom du cas, la valeur attendue et celle obtenue |
| `typecheck` | le fichier, la ligne, la colonne, le type attendu et celui trouvé |

*Tableau 17.5 : ce que dit le message de chaque vérification.*

La vérification qui échoue a presque toujours raison. La correction se fait dans la source, jamais dans le fichier généré :

- `tokens.css` ne correspond pas à `tokens.json` : vous ne modifiez pas `tokens.css`. Vous exécutez `npm run build:tokens` après avoir corrigé le JSON, puis `npm run check`.
- `contrast.mjs` signale une paire : vous corrigez le rôle dans le thème ou la marque, pas le composant. Si aucun primitif ne convient, vous en proposez un nouveau.
- `lint:css` signale `dist/app.css is missing` : vous exécutez `npm run build:css`, parce que la vérification lit le CSS construit.
- Une classe Tailwind n'existe pas : vous cherchez le bon nom dans le thème, ou vous signalez que le thème ne l'a pas.
- `check:formats` signale `Intl` dans une page : vous n'ajoutez pas la page aux fichiers autorisés. Vous utilisez `useFormatters()`, et si la fonction dont vous avez besoin n'existe pas, vous le signalez.

Il y a des cas où la vérification se trompe : une règle qui signale un cas légitime, ou un fichier qui ne devrait pas être lu. Dans ce cas, la modification touche la vérification, et c'est une personne qui la décide, pas l'assistant. `CLAUDE.md` le dit : une vérification, l'un de ses seuils ou l'une de ses listes d'exceptions ne se modifient pas sans demander. Pour `contrast.mjs`, cela vaut aussi pour la liste des limites connues. On n'éteint pas une vérification pour laisser passer une modification, pas même une fois.

## Mesurer

Combien d'erreurs chaque vérification trouve-t-elle, au fil du temps ? La commande écrit le résultat à l'écran, et c'est tout. Pour le mesurer, il faut un endroit où noter les résultats. Le format le plus simple est un tableau dans un fichier, une ligne pour chaque erreur trouvée :

| Date | Demande | Erreur | Trouvée par | Règle ou vérification manquante |
|---|---|---|---|---|
| 2026-12-14 | "ajoutez un bouton pour confirmer la commande" | `bg-blue-500` dans un exemple | `lint:css` | — |
| 2026-12-14 | idem | texte "Confirmer" écrit dans le composant | revue | vérification des textes dans les fichiers `.tsx` |

*Tableau 17.6 : format d'un registre des erreurs trouvées.*

Les deux lignes sont un exemple du format, pas des erreurs enregistrées. Les demandes de `ai/test-requests.md`, du chapitre 16, sont un bon point de départ : il y en a dix, toujours les mêmes, et on peut les répéter après chaque changement de règles ou de vérifications. Les conditions écrites dans le fichier s'appliquent : au moins cinq répétitions par demande, modèle et version notés, critères décidés à l'avance, et un seuil au-delà duquel une dégradation est une régression.

Deux choses valent la peine d'être mesurées. La première : quelles erreurs arrivent jusqu'à la revue, c'est-à-dire les lignes avec "revue" dans la quatrième colonne. Une erreur qui échappe à `check` et qu'une personne trouve est la preuve qu'il manque une règle ou une vérification, et la cinquième colonne dit laquelle. La seconde : quelles vérifications ne se déclenchent jamais. Une vérification qui ne trouve rien pendant des mois peut être bien faite, ou peut ne pas regarder au bon endroit. Le tableau "Cassez et regardez" aide à distinguer les deux cas.

## Les décisions ouvertes

Trois choses manquent parce qu'elles attendent une décision, pas parce que personne ne les a écrites. Aucune des trois ne se prend sans une personne.

| Décision | Ce que vous gagnez | Ce que cela coûte | Dépendance | Alternative |
|---|---|---|---|---|
| Tailles fixes dans le CSS | chaque `px` passe par un token ou par une exception écrite | des tokens d'épaisseur à proposer, ou une liste d'exceptions à maintenir | aucune | continuer avec la commande de recherche et la revue |
| Exécuteur pour les fonctions `play` et pour axe sur toutes les stories | les trois stories du `ComboBox` et l'accessibilité de toutes les stories entrent dans `check` | un navigateur de test à installer ; un `check` plus lent | oui, par exemple l'addon Vitest avec son navigateur | ouvrir les stories à la main, comme aujourd'hui |
| Tests visuels | les changements d'apparence involontaires deviennent visibles | environnement fixe, images de référence à approuver, maintenance | oui : un outil de comparaison ou un service externe | la checklist et le catalogue ouvert à la main |

*Tableau 17.7 : décisions ouvertes sur les vérifications, avec avantages et coûts.*

Le pipeline de CI n'est pas dans le tableau parce qu'il existe : `.github/workflows/check.yml` exécute les vérifications à chaque pull request, comme le décrit la section "Quand les vérifications s'exécutent". Il ne reste qu'une action, et elle n'est pas dans le dépôt : la règle sur la branche `main` qui rend les jobs obligatoires, à définir sur GitHub.

## Règles pour l'IA

Trois modifications aux fichiers pour l'assistant.

**Dans `CLAUDE.md`**, dans la section "How to work", il y a l'élément de ce chapitre : avant de clore un travail qui touche au code, exécuter `npm run check` depuis le dossier `design-system/chapter-15/`, rapporter le résultat même s'il est vert, corriger la source si une vérification échoue, et ne pas modifier un script de vérification, l'un de ses seuils ou l'une de ses listes d'exceptions sans demander. Les nouveaux scripts sont dans `tokens/`, déjà dans la liste. L'élément dit aussi de ne pas sauter la vérification avant le commit avec `--no-verify`.

**Toujours dans `CLAUDE.md`**, les règles 1 et 15 nomment leur vérification : `tokens/fixed-colors.mjs` pour les couleurs, `tokens/contrast.mjs` pour le contraste, avec la liste des limites connues qui ne se modifie pas sans demander.

**Dans `ai/example-prompts.md`**, il y a le prompt de revue : il suit la checklist et demande une liste sans modifications, avec une ligne par élément.

## Le dépôt après ce chapitre

Ces fichiers changent :

- `design-system/chapter-15/tokens/fixed-colors.mjs` et `tokens/contrast.mjs`, nouveaux ;
- `design-system/chapter-15/package.json` : `check:tokens` exécute les deux scripts après `usage.mjs` (l'étape `check:debts`, qui complète les dix étapes de `check`, appartient au chapitre 18) ;
- `.githooks/pre-commit` et `.githooks/commit-msg`, nouveaux, à la racine, avec `ai/check-guards.mjs` ;
- `.github/workflows/check.yml`, nouveau : les vérifications à chaque pull request et sur `main` ;
- `CLAUDE.md` : l'élément sur l'exécution de `check` et sur `--no-verify`, et le nom de la vérification dans les règles 1 et 15 ;
- `design-system/README.md` : il dit que le chapitre n'a pas de dossier propre et que ses deux scripts sont dans la version 15 ;
- le texte de l'annexe B : il dit que le dossier de référence a maintenant le script du contraste.

Les composants, les tokens et les stories ne changent pas. Toutes les vérifications listées, y compris celles des chapitres 11–13, sont dans `design-system/chapter-15/` ; la vérification des références est dans `ai/`.

## Essayez

Depuis le dossier `design-system/chapter-15/`, exécutez `npm run check`. Le résultat attendu est celui-ci :

- `tokens.json` : `52 valid tokens`, avec les fichiers générés à jour ;
- `Colors: no color written by hand in components and pages` ;
- les cinq limites connues du contraste, toutes dans le thème sombre, puis `Contrast: 76 pairs in 4 theme and brand combinations, none below the threshold outside the known limits` ;
- `check:debts` n'échoue pas et affiche trois avertissements, un pour chacune des dettes `texts`, `contrast` et `px` : `warning: texts: no date in "Due": the system owner decides it`, et la même chose pour les deux autres, puis `Debts: 3 declared in docs/debts.md; px: 24 out of a cap of 24.`. Aucune des trois n'a encore de date ; le chapitre 18 explique pourquoi l'avertissement est attendu ;
- `Translations: 60 keys, 5 languages, no problems` ;
- `Formats: no use of Intl or of language codes outside the formats module`, et les tests des formats avec `fail 0` ;
- `Dates: no direct use that shifts the day and no hand-written offset`, et les tests des dates et des fuseaux horaires avec `fail 0` ;
- `Utilities: all classes exist, no arbitrary values or numeric scale` ;
- `tsc` sans messages ;
- le build de l'application se termine par `✓ built in` et le temps, celui du catalogue par `Storybook build completed successfully`. Entre les deux apparaît l'avertissement de Storybook sur TypeScript 7, décrit au chapitre 9 : il est attendu, et ce n'est pas une erreur.

Ensuite, essayez de casser une vérification, pour voir qu'elle se déclenche. Dans `examples/button-tailwind.html`, remplacez `bg-action-primary` par `bg-blue-500`, exécutez `npm run lint:css`, et attendez-vous à cette erreur :

```text
examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components
```

Remettez la classe telle qu'elle était. Puis choisissez une autre ligne du tableau "Cassez et regardez" et recommencez.

Depuis la racine de la base de code, exécutez `node ai/check-rules.mjs` : elle doit dire que toutes les références de `CLAUDE.md` existent. Enfin, exécutez `sh .githooks/pre-commit` (sous Windows, depuis Git Bash) : il doit faire les mêmes choses et se terminer sans erreur.

## Questions fréquentes

**Si `check` passe, le travail est-il terminé ?**
Non. `check` ne voit pas l'accessibilité à l'exécution, les fonctions `play`, l'apparence, ni les textes écrits dans les composants ; des tailles fixes, il compte les `px` par rapport à un plafond (chapitre 18), mais il ne vérifie pas que chacun passe par un token. Il passe, et la checklist reste nécessaire.

**Pourquoi le contraste passe-t-il si cinq paires sont sous le seuil ?**
Parce que ces cinq-là sont des limites déclarées : la forme du bouton sur le fond sombre, qui repose sur le texte blanc. Le script les affiche à chaque exécution, pour que personne ne les oublie, et échoue si l'une descend sous son minimum ou ne sert plus. Les corriger veut dire choisir des couleurs plus claires pour le thème sombre : un vert pour le primaire, un rouge pour danger et un violet pour la marque 2. Ce sont de nouveaux primitifs, à proposer.

**Pourquoi ne pas ajouter le test visuel tout de suite ?**
Parce qu'il demande une nouvelle dépendance, et le dépôt n'en ajoute pas sans confirmation. Il demande aussi un environnement fixe et une décision sur le nombre de combinaisons à photographier.

**Pourquoi une vérification échoue-t-elle si le code semble juste ?**
Parce que la vérification regarde la forme, pas l'intention. `dark:bg-surface-subtle` semble correct, mais la règle le refuse parce que le thème change déjà les rôles.

**Qui décide quand changer une vérification ?**
Une personne. La vérification est une règle du projet, et la changer change la qualité de tout ce qui vient après.

## Récapitulatif

La vérification a trois niveaux. Le premier, ce sont les vérifications automatiques de `npm run check` : tokens, couleurs écrites à la main, contraste par thème et par marque, dettes déclarées, traductions, formats, dates, fuseaux horaires, classes, types et builds, en environ cinq secondes. La vérification avant le commit les exécute toute seule, mais on peut la sauter ; le pipeline sur GitHub les répète à chaque pull request, et celui-là ne se saute pas. Le deuxième, ce sont les outils qui existent mais ne font pas partie de `check`, comme le panneau d'accessibilité, les fonctions `play` et la vérification des références de `CLAUDE.md`. Le troisième, c'est la personne qui lit avec la checklist, aidée par deux commandes de recherche. Vous éprouvez une vérification en la cassant, et vous lisez ses messages en entier. Ce qui manque, c'est-à-dire les tailles fixes, les tests visuels et l'exécution automatique des fonctions `play` et d'axe, est déclaré comme travail ouvert, avec la décision qu'il attend.

## Erreurs courantes

- **La vérification des tokens échoue après une modification de `tokens.json`.** Le fichier généré n'est pas à jour. Exécutez `npm run build:tokens`, puis `npm run check`.
- **Le contraste échoue après une nouvelle marque.** La couleur de la marque ne passe pas dans l'une des quatre combinaisons, souvent dans le thème sombre. Vous choisissez un autre primitif pour la marque ; vous n'ajoutez pas la paire aux limites connues sans demander.
- **`lint:css` ne trouve pas les classes que vous venez d'ajouter.** La vérification lit `dist/app.css`. Exécutez `npm run build:css` ou la commande complète.
- **Le catalogue ne se construit pas, mais l'application si.** Une story passe une propriété que le composant n'accepte pas. Corrigez la story, pas le composant.
- **Un test d'interaction affiche FAIL seulement dans le catalogue.** La fonction `play` ne s'exécute pas dans `check`. Le problème est dans la story ou dans le composant, pas dans la commande.
- **Le commit passe sans vérifications.** La vérification avant le commit n'est pas active dans cette copie du dépôt. Exécutez `git config core.hooksPath .githooks`.
- **Le commit s'arrête avec "the commit modifies 1 check files".** Le commit touche un script de vérification, et le message n'a pas la ligne `Check-modified:`. Si la modification a été demandée, ajoutez au message la ligne avec la raison ; sinon, retirez-la du commit et demandez.
- **La pull request est rouge mais peut quand même être fusionnée.** Il manque la règle sur la branche `main` qui exige les jobs de `check.yml` : vous la définissez dans les paramètres du dépôt sur GitHub.
- **La vérification dit que tout va bien, mais un bouton est faux.** La vérification ne voit pas l'apparence. Il faut la checklist.

## Questions de révision

- [ ] `npm run check` se termine sans erreur depuis le dossier `design-system/chapter-15/`.
- [ ] `fixed-colors.mjs` et `contrast.mjs` sont passés dans `check:tokens`, et les limites connues affichées sont au nombre de cinq.
- [ ] Chaque vérification listée dans le tableau a été exécutée, ou la ligne dit qu'elle n'existe pas.
- [ ] Au moins une ligne du tableau "Cassez et regardez" a été essayée, et le message était celui attendu.
- [ ] `node ai/check-rules.mjs` passe depuis la racine de la base de code.
- [ ] `sh .githooks/pre-commit` se termine sans erreur.
- [ ] Sur GitHub, la dernière exécution de `check.yml` est verte, et une règle sur la branche `main` l'exige.
- [ ] La checklist a été appliquée à un écran, et chaque élément a un oui, un non ou un non vérifiable.

## Exercice

Choisissez un écran de la version active, par exemple l'écran de liste de `example-app/enterprise.tsx`. Appliquez la checklist de revue élément par élément. Pour chaque élément "non", écrivez la ligne de code et la vérification qui aurait dû le trouver. Si aucune vérification ne le trouve, vous avez trouvé une lacune : notez-la dans le tableau de la section "Mesurer", sans corriger la vérification.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, est dans l'annexe D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *axe-core* (Deque Systems), `https://github.com/dequelabs/axe-core`.
- *Accessibility tests* (Storybook), `https://storybook.js.org/docs/writing-tests/accessibility-testing`.
- *Vitest addon* (Storybook), `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon`.
- *githooks*, avec `pre-commit`, `commit-msg` et `core.hooksPath` (Git), `https://git-scm.com/docs/githooks`.
- *About rulesets* et *About protected branches* (GitHub), `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` et `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`.
