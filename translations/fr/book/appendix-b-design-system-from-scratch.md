<!--
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Annexe B : un design system à partir de zéro

Les chapitres construisent le design system une pièce à la fois, en expliquant chaque choix. Cette annexe fait le chemin inverse : elle part d'un dossier vide, copie depuis la version de référence ce qui est déjà prêt, et arrive, étape par étape, à un design system qui fonctionne, avec un catalogue Storybook et un paquet installé dans une nouvelle application.

Pas de longues explications. Chaque étape comporte trois choses : ce qu'il faut faire, comment vérifier que c'est fait, et le renvoi au chapitre qui explique pourquoi.

Référence : `design-system/chapter-15/`, la version active après le chapitre 15. Elle a déjà cinq langues, les formats de l'utilisateur, les dates ISO et les fuseaux horaires, le thème sombre, une deuxième marque et un écran d'exemple. Cette annexe n'introduit pas de nouvelle version du design system. Les fichiers et les commandes de ce dossier sont cités par leur nom. Tout ce qui n'existe pas dans ce dossier, et que vous écrivez vous-même, est signalé par la mention **à ajouter** : le code est donné en entier et a été testé sur une copie du dossier, mais il ne se trouve pas dans ce dossier. L'avis et la configuration de publication sont déjà prêts dans le paquet du dépôt, dans le dossier `package/`.

![Les sept étapes, du dossier vide au design system, avec la maintenance à la fin](images/b-01-seven-steps.svg)

*Figure B.1 : les sept étapes, du dossier vide au design system, avec la maintenance à la fin.*

## Avant de commencer

À qui elle s'adresse : à ceux qui ont lu le livre et veulent leur propre système, pas celui de l'exemple.

Ce que vous obtenez à la fin :

- un dépôt avec des tokens, des composants React typés et des règles pour l'IA ;
- un catalogue Storybook, généré avec une commande, à publier comme site statique ;
- un paquet npm, installé et utilisé dans une nouvelle application.

### Les décisions à prendre avant d'écrire du code

Ces choix modifient les étapes suivantes. Écrivez-les dans un fichier, par exemple `docs/decisions.md` : ce sera la première chose qu'un collègue, ou un assistant d'IA, lira.

| Décision | Question | Où elle sert |
| --- | --- | --- |
| Nom | Comment s'appelle le paquet ? Avec un scope d'entreprise, par exemple `@my-company/design-system` ? | étapes 1 et 6 |
| Marque | Quelle est la couleur de l'action principale ? Quelle police ? | étape 2 |
| Langues | Quelles langues, et quelle est la langue source ? | étapes 3 et 4 |
| Thèmes | Faut-il le thème sombre ? Y a-t-il plusieurs marques ? | étape 4 |
| Applications | Combien d'applications l'utiliseront, et avec quelle pile technique ? | étapes 3 et 7 |
| Registre | Le paquet va-t-il sur un registre privé ou public ? | étape 6 |
| Responsable | Qui approuve un nouveau token ou un nouveau composant ? | maintenance |

*Tableau B.1 : les décisions à prendre avant de commencer.*

À propos de la pile technique (stack) : le livre utilise React, TypeScript et Tailwind. Les étapes 2 et 5, c'est-à-dire tokens, règles et vérifications, valent pour n'importe quelle pile. Les autres non : l'étape 1 installe React et Storybook pour React, l'étape 3 écrit des composants React, l'étape 6 construit une bibliothèque React. Avec une autre pile, l'ordre du travail reste, et les outils changent.

### Outils

- **Node.js 22.18 ou une version ultérieure** : c'est le minimum pour développer le système, et le `package.json` de l'étape 1 le déclare dans `devEngines` ;
- **npm**, fourni avec Node ;
- **Git** et un éditeur.

Les commandes des blocs sont les mêmes dans tous les terminaux : PowerShell sous Windows, le terminal de macOS ou de Linux.

### Ce qui existe déjà et ce que vous ajoutez

Le dossier de référence couvre les quatre premières étapes, sauf l'avis. Le reste s'ajoute, et cette annexe explique comment.

| Quoi | Dans `design-system/chapter-15/` | Dans cette annexe |
| --- | --- | --- |
| Tokens au format DTCG, build et vérifications | oui, dans `tokens/` | étape 2 |
| Vérification automatique du contraste | oui : `tokens/contrast.mjs`, dans `check:tokens` (chapitre 17) | script à copier ou à adapter, étape 2 |
| Button, Input, Checkbox, Card, Grid, ComboBox, Table, DateText | oui, avec stories, dans `src/ui/` | étape 3 |
| Avis | non : le chapitre 15 le range parmi les composants manquants | code à ajouter, étape 3 |
| Pagination, indicateur de chargement, erreur avec une action pour réessayer | non : manquants aussi au chapitre 15 | non couverts : à proposer (étape 3) |
| Modèle d'écran | oui : `docs/enterprise-screens.md` et `example-app/enterprise.tsx` (chapitre 15) | étapes 3 et 7 |
| Langues | oui : anglais, italien, allemand, espagnol et français, dans `src/i18n/` (chapitre 10) | étapes 3 et 4 |
| Formats, dates et fuseaux horaires | oui : `src/i18n/formats.ts` et `src/date/`, avec leurs vérifications et leurs tests (chapitres 11, 12 et 13) | étape 4 |
| Thème sombre et deuxième marque | oui : `themes.dark` et `brands.brand-2` dans `tokens.json` (chapitre 14) | étape 4 |
| Densité compacte | non : au chapitre 14, elle reste une proposition | étape 4 |
| Instructions pour l'IA | oui, `CLAUDE.md` à la racine de la base de code | modèles à l'étape 5 et dans l'annexe C |
| Vérifications avec une seule commande | oui, `npm run check` | étape 5 |
| Vérification avant le commit | oui, `.githooks/pre-commit` à la racine de la base de code (chapitre 17) | étape 5 |
| Pipeline de CI | pas dans le dossier : `.github/workflows/check.yml` à la racine du dépôt du livre (chapitre 17) | fichier à ajouter, étape 5 |
| Paquet publiable | non : `"private": true`, pas d'`exports` | configuration à ajouter, étape 6 |
| Tests d'interaction exécutés automatiquement | non : l'addon Vitest n'est pas installé (chapitre 9) | étape 5 |
| Tests visuels | non : le chapitre 17 les laisse comme décision ouverte | étape 5 |

*Tableau B.2 : ce qui se trouve dans le dossier de référence et ce que vous ajoutez.*

Une note sur la licence. Le code du dépôt du livre est distribué sous licence GPL v3 (fichier `LICENSE`). Si vous copiez les scripts dans votre dépôt puis le distribuez, les conditions de cette licence s'appliquent. Si votre design system doit avoir une licence différente, utilisez les scripts comme exemple et réécrivez-les.

## Étape 1 : le dépôt

### Créez le dossier

```bash
mkdir my-design-system
```

```bash
cd my-design-system
```

```bash
git init
```

```bash
npm init -y
```

### Installez les dépendances

Ce sont les mêmes que dans le `package.json` de référence, toutes de développement, avec les versions sur lesquelles le livre a été testé :

```bash
npm install --save-dev typescript@7.0.2 vite@8.4.2 react@19.3.1 react-dom@19.3.1 @types/react@19.3.3 @types/react-dom@19.3.0 @vitejs/plugin-react@6.3.1 tailwindcss@4.3.5 @tailwindcss/cli@4.3.5 @tailwindcss/vite@4.3.5 storybook@11.0.5 @storybook/react-vite@11.0.5 @storybook/addon-a11y@11.0.5
```

npm les écrit dans `package.json` avec le symbole `^`, comme dans la référence : les versions compatibles ultérieures sont autorisées, et `package-lock.json` enregistre celles qui sont installées. Sans les numéros, la commande installerait les dernières versions du jour, dont la version majeure peut différer de celle testée dans le livre.

### Complétez `package.json`

Ouvrez `package.json`. Mettez le nom décidé au départ, ajoutez `"type": "module"` et `"private": true` (retiré à l'étape 6), puis le bloc `devEngines` et les scripts. Ce sont les scripts du dossier de référence, copiés sans modification :

```json
{
  "type": "module",
  "private": true,
  "devEngines": {
    "runtime": { "name": "node", "version": ">=22.18", "onFail": "error" }
  },
  "scripts": {
    "validate:tokens": "node tokens/validate.mjs",
    "build:tokens": "node tokens/validate.mjs && node tokens/build.mjs",
    "check:tokens": "node tokens/validate.mjs && node tokens/build.mjs --check && node tokens/usage.mjs && node tokens/fixed-colors.mjs && node tokens/contrast.mjs",
    "build:css": "tailwindcss -i styles/app.css -o dist/app.css",
    "lint:css": "npm run build:css && node styles/lint.mjs",
    "dev": "vite",
    "build:app": "vite build",
    "storybook": "storybook dev -p 6006",
    "build:storybook": "storybook build -o storybook-static",
    "typecheck": "tsc",
    "check": "npm run check:tokens && npm run check:debts && npm run check:i18n && npm run check:formats && npm run check:dates && npm run check:timezones && npm run lint:css && npm run typecheck && npm run build:app && npm run build:storybook",
    "check:debts": "node docs/check-debts.mjs",
    "check:i18n": "node src/i18n/check.mjs",
    "check:formats": "node src/i18n/check-formats.mjs && node --test src/i18n/formats.test.mjs",
    "check:dates": "node src/date/check-dates.mjs && node --test src/date/iso.test.mjs",
    "check:timezones": "node --test src/date/timezones.test.mjs"
  }
}
```

`devEngines` ne s'applique qu'à ceux qui développent le système, c'est-à-dire à ceux qui exécutent `npm install` dans ce dossier : avec `"onFail": "error"`, l'installation s'arrête (`EBADDEVENGINES`) au lieu de continuer avec un avertissement. Le dossier de référence utilise plutôt `engines`, qui s'applique aussi à ceux qui installent le paquet : npm avertit chaque application dont le Node est plus ancien. Le paquet du dépôt, dans le dossier `package/`, ne déclare que `devEngines` : les composants s'exécutent dans le navigateur, et la version de Node de l'application concerne ses outils de build. Si vous voulez aussi avertir les applications, ajoutez `engines` à côté de `devEngines`.

### Créez la structure

![Les dossiers du dépôt de référence : CLAUDE.md, tokens, components, src avec ui, i18n et date, docs, example-app, styles et .storybook](images/b-02-repository-structure.svg)

*Figure B.2 : les dossiers du dépôt de référence.*

| Dossier ou fichier | Contenu | Point de départ |
| --- | --- | --- |
| `tokens/` | `tokens.json`, les scripts `lib.mjs`, `validate.mjs`, `build.mjs`, `usage.mjs`, `fixed-colors.mjs`, `contrast.mjs`, et `example.ts`, le test des types de `tokens.ts` | les scripts et `example.ts` se copient ; `tokens.json` s'écrit à l'étape 2 |
| `components/` | pour chaque composant : `README.md`, CSS, HTML d'exemple | vide, rempli à l'étape 3 |
| `src/ui/` | les composants React et les stories | vide, rempli à l'étape 3 |
| `src/i18n/` | `index.tsx` (contextes de la langue et du format), `translator.ts` (le traducteur et le type `Language`), `check.mjs`, `messages.ts`, `glossary.md` ; `formats.ts` avec `check-formats.mjs`, `formats.test.mjs` et la story `Formats.stories.tsx` | le code et les vérifications se copient ; dictionnaires et glossaire partent de ceux de référence et se complètent aux étapes 3 et 4 |
| `src/date/` | `iso.ts` (dates ISO) et `timezones.ts` (instants et fuseaux horaires), avec `check-dates.mjs`, `iso.test.mjs` et `timezones.test.mjs` | se copient |
| `src/index.ts` | le seul point depuis lequel les applications importent | s'écrit à l'étape 3 |
| `docs/` | `usage-rules.md`, `breakpoint.md`, `enterprise-screens.md` ; `debts.md` avec sa vérification, `check-debts.mjs` (chapitre 18) | se copient et s'adaptent ; `debts.md` garde les dettes que vous copiez avec le code |
| `example-app/` | deux pages de test : `index.html` avec `main.tsx`, et `enterprise.html` avec `enterprise.tsx` ; `error-examples.tsx`, les lignes que le compilateur doit rejeter | les pages s'écrivent à l'étape 3 ; `error-examples.tsx` se copie |
| `styles/` | `app.css` (point d'entrée de Tailwind) et `lint.mjs` (vérification des classes) | se copient |
| `.storybook/` | `main.ts` et `preview.tsx`, avec les sélecteurs Language, Time zone, Format, Theme et Brand | se copient |
| `tsconfig.json`, `vite.config.ts` | TypeScript et Vite ; `vite.config.ts` liste les pages à construire | se copient |
| `.gitignore`, `.gitattributes` | fichiers exclus et fichiers générés | se copient |

*Tableau B.3 : dossiers et fichiers du dépôt de référence.*

Le `.gitignore` de référence exclut `node_modules/`, `dist/`, `dist-app/` et `storybook-static/`. Le `.gitattributes` marque les trois fichiers générés à partir des tokens, pour qu'ils apparaissent repliés dans les diffs.

Le `package.json` de référence ne configure ni linter ni formateur pour le code TypeScript : la vérification du code est `tsc`, celle des classes est `styles/lint.mjs`. Si vous en voulez un, c'est une dépendance de plus : elle doit être décidée et écrite dans les règles, pas ajoutée en passant (règle 7 de `CLAUDE.md`).

### Écrivez le premier `CLAUDE.md`

Avec Codex, le fichier s'appelle `AGENTS.md`, au même emplacement et avec le même contenu. Les correspondances se trouvent au chapitre 16, dans la section "Si vous utilisez Codex".

Au début, il est court. Il dit où se trouvent les choses et fixe les trois règles qui s'appliquent dès le premier jour :

```markdown
# Instructions for the AI assistant

## Sources of truth

- Tokens: `tokens/tokens.json`. The files `tokens/tokens.css`, `tokens/tokens.ts`, and `tokens/theme.css`
  are generated: they are not edited by hand.
- Components: `src/ui/`. Before creating a new element, check whether it already exists.
- Interface texts: `src/i18n/messages.ts`.

## Rules

1. Use only tokens: no fixed color, spacing, or font values.
2. No text in the code: every text is a key of `messages.ts`.
3. No new dependencies without confirmation.

## How to work

- After a change to `tokens.json`, run `npm run build:tokens`.
- Do not commit or publish without an explicit request.
```

### Vérifiez

À cette étape, il n'y a encore rien à vérifier : `tsc` s'arrête s'il ne trouve aucun fichier, et `check:tokens` lit le dossier `components/`, qui est vide. Les premières vérifications arrivent à l'étape 2. Faites le premier commit.

Renvois : [chapitre 1](01-why-a-design-system.md) pour le rôle du fichier d'instructions ; [chapitre 6](06-from-tokens-to-code.md) pour les scripts des tokens ; [chapitre 7](07-tailwind-css.md) pour `styles/` ; [chapitre 8](08-react-components.md) pour TypeScript, Vite et le dossier `src/` ; [chapitre 10](10-translations.md) pour `src/i18n/`.

## Étape 2 : les tokens

### Choisissez les valeurs

Le premier travail n'est pas du code. Il vous faut trois listes :

1. **Les tokens primitifs** : les couleurs de la marque et une échelle de gris, l'échelle des espacements, les rayons, la police avec ses tailles, ses graisses et sa hauteur de ligne. Le fichier de référence compte quinze couleurs (sept gris, deux pour la marque, le blanc, trois rouges et deux pour la deuxième marque), cinq espacements (de `xs` à `xl`), deux rayons (`sm`, `md`) et quatre tailles de police.
2. **Les rôles sémantiques** : à quoi sert chaque couleur. Pas "bleu", mais `action.primary`. Le fichier de référence en compte quinze, en quatre groupes : `action`, `text`, `surface`, `border`, plus `focus`.
3. **Les paires** : quel texte va sur quel fond. Vous en avez besoin tout de suite pour le contraste.

Partez des rôles de référence et changez les tokens primitifs vers lesquels ils pointent : c'est le moyen le plus rapide d'avoir un système complet avec votre marque.

Le fichier de référence a aussi les groupes `themes` et `brands`, avec le thème sombre et la deuxième marque : vous les adaptez à l'étape 4. Si vous n'en avez pas besoin, vous pouvez les supprimer, avec les tokens primitifs qu'ils sont seuls à utiliser : la validation passe aussi sans eux.

### Écrivez `tokens.json`

Le fichier suit le standard DTCG. Chaque token a une `$value` et un `$type`. Une couleur est un objet avec `colorSpace`, `components` et `hex`, et les deux valeurs doivent correspondre : la vérification signale la différence.

```json
{
  "color": {
    "brand": {
      "600": {
        "$value": {
          "colorSpace": "srgb",
          "components": [0.121569, 0.435294, 0.470588],
          "hex": "#1f6f78"
        },
        "$type": "color"
      }
    }
  }
}
```

Les tokens primitifs se trouvent dans les groupes `color`, `space`, `radius` et `typography`. Les rôles se trouvent dans `semantic` et pointent vers un token primitif avec une référence entre accolades :

```json
"semantic": {
  "color": {
    "action": {
      "primary": {
        "$value": "{color.brand.600}",
        "$type": "color",
        "$description": "Background of the screen's primary action. One per screen."
      }
    }
  }
}
```

Chaque rôle sémantique doit avoir sa `$description` : la vérification l'exige, et c'est le texte que l'IA lit pour choisir le bon rôle. Le fichier de référence a aussi le groupe `layout` (largeur minimale des colonnes, hauteur maximale des listes, points de rupture de page) et le groupe `target` (hauteur minimale des contrôles tactiles : 2,75 rem, soit 44 px).

### Validez et générez

```bash
npm run validate:tokens
```

```bash
npm run build:tokens
```

- `validate:tokens` vérifie le fichier avant le build : types admis, références existantes, couleurs cohérentes, une `$description` pour chaque rôle, pas de noms CSS en double. Pour les thèmes et les marques, il vérifie que chaque remplacement concerne un rôle existant et pointe vers un token primitif.
- `build:tokens` valide, puis écrit `tokens/tokens.css`, `tokens/tokens.ts` et `tokens/theme.css`.

La troisième commande, `npm run check:tokens`, vérifie aussi que les fichiers générés sont à jour, que les composants n'utilisent que des variables existantes, qu'aucune couleur n'est écrite à la main et que les paires de rôles passent le contraste. Elle lit le dossier `components/` : elle fonctionne pleinement à partir de l'étape 3, quand le premier composant est là.

![La chaîne des tokens : le fichier validé, construit et vérifié ; en dessous, les vérifications qui s'exécutent dans npm run check](images/b-03-token-pipeline-and-checks.svg)

*Figure B.3 : la chaîne des tokens et les vérifications qui s'exécutent dans `npm run check`.*

Les fichiers générés ne se modifient pas à la main. Si une vérification échoue, corrigez `tokens.json` ou le composant.

### Vérifiez le contraste

Aux chapitres 2 et 14, le contraste est calculé à la main. Le chapitre 17 en a fait une vérification : `tokens/contrast.mjs`, dans `check:tokens`, sans dépendances. Copiez-le avec les autres scripts de `tokens/`. Pour chaque combinaison de thème et de marque, il calcule le rapport WCAG 2.2 d'une liste de paires de rôles, et le compare au seuil : 4,5:1 pour le texte, 3:1 pour les bordures des champs, le focus et les formes des boutons.

Deux listes, en haut du fichier, sont à adapter à vos composants :

- **`PAIRS`** : premier plan, fond, seuil et endroit où la paire apparaît. Chaque fois qu'un composant place côte à côte deux nouveaux rôles, la paire entre dans la liste. Un nouveau thème ou une nouvelle marque entre de lui-même dans la vérification.
- **`KNOWN_LIMITS`** : les paires qui restent sous le seuil par un choix déclaré. Chaque entrée nomme la paire exacte (thème, marque, premier plan, fond), la raison, et un `minimum`, le rapport d'aujourd'hui. Le script les affiche à chaque exécution, avec le rapport, et échoue dans trois cas : une paire sous le seuil n'est pas dans la liste ; une paire de la liste descend sous son minimum, avec une marge de 0,01 pour l'arrondi ; une entrée n'est plus nécessaire, parce que la paire est repassée au-dessus du seuil.

Sur les tokens de référence, le script vérifie 76 paires dans quatre combinaisons et affiche cinq limites connues : la forme des boutons primaire et de danger sur le fond sombre, qui repose sur le texte blanc (chapitres 14 et 17). Les rapports sont ceux des chapitres 2 et 14 : 5,83:1 pour le texte blanc sur `action.primary`, 6,45:1 pour `text.danger` sur le fond sombre, 3,07:1 pour la bordure du champ en lecture seule dans le thème sombre.

Deux cas restent hors de la liste, par choix :

- le texte des contrôles désactivés, dont les WCAG dispensent (chapitre 2) ;
- la bordure `border.default`, qui n'est pas nécessaire pour reconnaître un élément (chapitre 2).

Si votre thème sombre a un vert plus clair pour l'action principale, les paires repassent au-dessus du seuil et le script vous le dit : il s'arrête et vous demande de supprimer les entrées. Une liste qui se vide est le signe que le thème s'est amélioré, et la vérification empêche la liste de rester plus large que nécessaire. Une limite qui s'améliore sans passer le seuil relève son minimum, dans le même commit : la liste des limites connues est une dette qui ne peut que diminuer (chapitre 18).

### Vérifiez

- `npm run validate:tokens` affiche le nombre de tokens valides ;
- `npm run build:tokens` écrit les trois fichiers générés ;
- `npm run check:tokens` affiche `Contrast:` sans paires sous le seuil en dehors des limites connues. Avant l'étape 3, quand `components/` est vide, exécutez `node tokens/contrast.mjs` seul.

Renvois : [chapitre 2](02-design-tokens.md) pour les tokens primitifs, les rôles, les noms et le contraste ; [chapitre 14](14-themes-multi-brand.md) pour le contraste dans le thème sombre ; [annexe A](appendix-a-dtcg.md) pour le format, type par type ; [chapitre 5](05-responsive.md) pour les unités et les points de rupture ; [chapitre 6](06-from-tokens-to-code.md) pour le build et les fichiers générés ; [chapitre 7](07-tailwind-css.md) pour le thème Tailwind.

## Étape 3 : les composants

### L'ordre

Construisez un composant à la fois, dans cet ordre : les derniers utilisent les premiers. Les sept premiers sont dans le dossier de référence : pour chacun, copiez le fichier dans `src/ui/`, ses stories et son dossier dans `components/`, puis adaptez-le à vos tokens. Copiez aussi `src/ui/DateText.tsx` avec sa story (il n'a pas de dossier dans `components/`) : l'écran modèle l'importe. Le dernier, vous l'écrivez avec le code de cette annexe.

![Les huit composants dans l'ordre. En vert : présents dans le dossier de référence, avec le chapitre qui les explique. En pointillés : l'avis, avec le code dans cette annexe](images/b-04-component-order.svg)

*Figure B.4 : les huit composants dans l'ordre ; l'avis, à ajouter, est en pointillés.*

| Composant | Nom React | Où il est expliqué |
| --- | --- | --- |
| Bouton | `Button` | chapitres 3 et 8 |
| Champ | `Input` | chapitres 3 et 8 |
| Case à cocher | `Checkbox` | chapitre 15 |
| Carte | `Card` | chapitres 3 et 8 |
| Grille | `Grid` | chapitres 4 et 8 |
| Combo box | `ComboBox` | chapitres 4 et 8 |
| Tableau | `Table` | chapitres 4, 8 et 15 |
| Avis | `Notice` | cette annexe |

*Tableau B.4 : composants, noms en React et chapitres qui les expliquent.*

### Les quatre parties d'un composant

1. **CSS et README** dans `components/<name>/`, plus une page HTML d'exemple quand un exemple statique suffit. Le `README.md` dit quand utiliser le composant, quelles variantes et quels états il a, et les règles. Le CSS n'utilise que des variables de `tokens.css`. Le HTML montre les variantes sans React : dans la référence, les composants des chapitres 3 et 4 en ont un, pas `Checkbox`, qui a un état réglable uniquement depuis le code. L'avis s'en passe aussi : il n'a de sens que quand le texte change. Son exemple, ce sont les stories.
2. **Le composant React** dans `src/ui/<Name>.tsx`. Les variantes sont des types : une chaîne non prévue ne compile pas. Là où l'accessibilité exige un attribut, le type le rend obligatoire : dans `Button`, `iconOnly` sans `aria-label` ne compile pas.
3. **Les stories** dans `src/ui/<Name>.stories.tsx` : une par variante et par état, plus les cas difficiles (texte long, aucune donnée, erreur) et au moins une dans le thème sombre. Une variante sans story n'est pas terminée. Les textes des stories sont des clés de `src/i18n/messages.ts`, pas des phrases écrites dans le fichier : ainsi, chaque story peut être vue dans chaque langue.
4. **L'export** dans `src/index.ts`, le seul point depuis lequel les applications importent.

Pour chaque composant, le travail se termine avec cette liste :

- [ ] le README liste les variantes et les états ;
- [ ] le CSS ne contient aucune valeur fixe de couleur, d'espacement ou de police ;
- [ ] il s'utilise au clavier, et le focus est visible ;
- [ ] il y a une story pour chaque variante et chaque état, et au moins une dans le thème sombre ;
- [ ] les textes des stories sont des clés, présentes dans chaque langue ;
- [ ] le panneau Accessibility de Storybook ne signale aucune violation ;
- [ ] `npm run check:tokens`, `npm run check:i18n`, `npm run lint:css` et `npm run typecheck` passent.

### Le token qui n'existe pas

Tôt ou tard, un composant a besoin d'une valeur que les tokens n'ont pas : par exemple un avis de succès, qui demande une couleur verte que les rôles n'ont pas. La procédure est toujours la même : n'écrivez pas la valeur dans le CSS, proposez le token, et après confirmation ajoutez-le à `tokens.json` avec sa description. Puis régénérez avec `npm run build:tokens`, et vérifiez le contraste dans chaque thème.

Si la valeur est une couleur, c'est presque toujours un nouveau rôle dans `semantic`, qui pointe vers un token primitif. On n'emprunte pas un rôle existant parce qu'il a aujourd'hui la bonne couleur : un rôle se choisit pour ce qu'il signifie, pas pour la couleur qu'il a aujourd'hui, et dans le thème sombre les deux pourraient se séparer. C'est l'exercice "ajoutez une couleur de succès" du [chapitre 2](02-design-tokens.md), vu du côté du composant.

### L'avis (à ajouter)

L'avis dit ce qui s'est passé et ne demande rien. Il reste dans la page : ce n'est pas un cadre qui apparaît et disparaît après quelques secondes. Un message temporisé n'est pas accessible en soi, car une personne qui utilise un lecteur d'écran peut ne pas l'atteindre à temps.

C'est la région d'état du chapitre 15, `<p role="status">`, devenue composant : même comportement, avec un aspect et un ton pour les erreurs. Le lecteur d'écran l'annonce quand le texte change. C'est pourquoi il existe toujours dans la page, même vide : une région créée en même temps que son texte n'est souvent pas annoncée.

Il hérite aussi de sa limite. Deux résultats identiques à la suite produisent le même texte, et le second n'est pas lu. Ce n'est pas la notification temporaire que le chapitre 15 range parmi les composants manquants, et il ne la remplace pas.

L'avis ne demande pas de décisions. La confirmation d'une action destructive reste celle du chapitre 15 : une `Card` dans la page, avec le bouton `danger` et "Cancel". L'avis vient ensuite, pour dire comment cela s'est passé.

Le code qui suit a le même contrat que le `Notice` que le paquet du dépôt, dans le dossier `package/`, exporte depuis la version 1.1.0 : même nom, mêmes tons, mêmes classes, et les mêmes stories et le même README. Ceux qui suivent cette annexe puis l'annexe C l'ont déjà, et à l'étape C4 ils le vérifient au lieu de le construire.

![L'avis dans ses deux tons, info et erreur, et vide : il reste dans la page et le lecteur d'écran l'annonce](images/b-05-notice.svg)

*Figure B.5 : l'avis dans ses deux tons et vide.*

`components/notice/notice.css` :

```css
/*
 * Component: Notice. Colors: only semantic tokens.
 * The "error" tone also stands out by its text and border, not only by its color.
 */
.notice {
  padding: var(--space-sm) var(--space-md);
  border: 1px solid var(--color-border-default);
  border-radius: var(--radius-md);
  background-color: var(--color-surface-subtle);
  color: var(--color-text-default);
  font-size: var(--font-size-md);
}

.notice--error {
  border-color: var(--color-border-danger);
  color: var(--color-text-danger);
}

/* Empty: the region stays in the page, and in the accessibility tree, but takes up no space.
   display: none is not used, because it would also remove it from the screen reader. */
.notice--empty {
  padding: 0;
  border: 0;
}
```

`src/ui/Notice.tsx` :

```tsx
import type { ReactNode } from 'react';
import '../../components/notice/notice.css';

// Notice: communicates the outcome of an action. The text arrives already translated, as for Button.
// "error" uses role="alert" (read immediately); "info" uses role="status" (read when appropriate).
// The text is optional: a status region is read only if it already exists when the text
// changes. The page keeps it always present, empty, and gives it the text when the outcome arrives.
export type NoticeProps = {
  tone: 'info' | 'error';
  children?: ReactNode;
};

export function Notice({ tone, children }: NoticeProps) {
  const empty = children === undefined || children === null || children === false || children === '';
  return (
    <div
      className={`notice notice--${tone}${empty ? ' notice--empty' : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
```

L'état vide est une classe, `notice--empty`, décidée par la valeur qui arrive au composant : on la voit dans le code, dans le README et dans les stories, au lieu de dépendre de la façon dont le navigateur traite un élément sans texte.

La bordure de `1px` est une dimension fixe, comme celles des autres composants, et `npm run check:debts` le remarque : les valeurs en pixels passent de 24 à 25, au-dessus du plafond de `docs/debts.md`, et la vérification s'arrête. Il n'existe pas de token pour l'épaisseur des bordures : le choix est entre en proposer un et accepter la dette avec les autres bordures. Dans la copie de test, nous l'avons acceptée, et le plafond est passé à 25 dans le même commit. C'est la règle des dettes : une dette peut augmenter, mais seulement par une décision écrite.

Les textes des stories sont des clés. Le résultat réussi existe déjà dans `src/i18n/messages.ts` : c'est la clé `list.deleted` de l'écran du chapitre 15, avec le pluriel pour le nombre. Une seule nouvelle clé est nécessaire, pour le message d'erreur. Son nom diffère de `list.error.delete`, la clé que l'application de l'annexe C garde dans son propre dictionnaire : la vérification des textes de l'application rejette une clé qui existe aussi dans le paquet. En anglais, la langue source, avec le commentaire qui donne le contexte :

```ts
  // Error message in the notice of the list: it says what did not happen and what to do.
  'list.deleteFailed': 'The deletion failed. Check your connection and try again.',
```

En italien et en espagnol, qui utilisent le tutoiement (*tu*, *tú*) :

```ts
  // it
  'list.deleteFailed': "L'eliminazione non è riuscita. Controlla la connessione e riprova.",
  // es
  'list.deleteFailed': 'No se ha podido eliminar. Comprueba la conexión y vuelve a intentarlo.',
```

En allemand et en français, qui utilisent le vouvoiement (*Sie*, *vous*) exigé par le glossaire :

```ts
  // de
  'list.deleteFailed': 'Das Löschen ist fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
  // fr
  'list.deleteFailed': 'La suppression a échoué. Vérifiez votre connexion et réessayez.',
```

Les traductions allemande, espagnole et française passent `npm run check:i18n`, mais aucune personne de langue maternelle ne les a relues : c'est l'étape que le chapitre 10 laisse à ceux qui parlent la langue.

Les stories utilisent un wrapper, comme celles de `Button` et de `Checkbox` : il choisit la clé selon le ton et transmet le texte traduit. Le composant `Notice` ne change pas. `src/ui/Notice.stories.tsx` :

```tsx
import type { Meta, StoryObj } from '@storybook/react-vite';
import { Notice, type NoticeProps } from './Notice';
import { useTranslator } from '../i18n';

type Args = {
  tone: NoticeProps['tone'];
  // How many orders the action affected. With zero the region stays empty.
  n: number;
};

// Story wrapper: picks the key from the tone and passes the text to the Notice component, which does not change.
function TranslatedNotice({ tone, n }: Args) {
  const { t, plural } = useTranslator();
  if (n === 0) return <Notice tone={tone} />;
  return <Notice tone={tone}>{tone === 'error' ? t('list.deleteFailed') : plural('list.deleted', n)}</Notice>;
}

const meta = {
  title: 'Components/Notice',
  component: TranslatedNotice,
  args: { tone: 'info', n: 3 },
  argTypes: {
    tone: { control: 'inline-radio', options: ['info', 'error'] },
    n: { control: 'number' },
  },
} satisfies Meta<typeof TranslatedNotice>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Info: Story = {};

// The error text is the longest: it wraps inside the box, in every language.
export const ErrorTone: Story = { args: { tone: 'error' } };

// Without text the region exists but is not visible.
export const Empty: Story = { args: { n: 0 } };

// Dark theme: the two tones together. The red of the text comes from the theme.
export const DarkTheme: Story = {
  parameters: { theme: 'dark' },
  render: (args) => (
    <div className="flex flex-col gap-sm">
      <TranslatedNotice tone="info" n={args.n} />
      <TranslatedNotice tone="error" n={args.n} />
    </div>
  ),
};
```

Le fichier `components/notice/README.md`, en entier :

```markdown
# Notice

Message that stays in the page and says what happened. The screen reader announces it when the text changes.

## When to use it

- For the outcome of an action: "3 orders deleted."
- For an error that concerns the page, not a field: "The deletion failed."

Do not use it to ask for a decision: the confirmation is a `Card` in the page, as in chapter 15. Do not use it for the error of a field: `Input` shows that. It is not a temporary notification (toast): it does not disappear by itself.

## Tones

| Tone | Appearance | Role |
|---|---|---|
| `info` | normal border and text | `role="status"`: announced without interrupting |
| `error` | danger border and text | `role="alert"`: announced immediately |

## States

- **With text**: the visible message.
- **Empty** (`notice--empty`): the region stays in the page and takes up no space.

## Rules

- **The region always exists**, even empty: put it in the page from the start and change only the text. Do not write `{outcome && <Notice …>}`.
- **One region per tone.** Do not change the `tone` of a region that already has a text: the role changes too, and the announcement is not guaranteed.
- **The text arrives already translated**, with the right plural. The component has no texts of its own.
- **An error says what did not happen and what to do.**
- **Do not move the focus to the notice**: the region gets itself read.
- **Known limit.** Two identical texts in a row are not announced again.

## Stories

`src/ui/Notice.stories.tsx`: info, error, empty, dark theme. The texts are keys of `src/i18n/messages.ts`.
```

Il y a deux tons parce que les tokens de référence ont deux rôles adaptés : le texte normal et `text.danger`. Un ton de succès demande une couleur qui n'existe pas : c'est l'exercice "ajoutez une couleur de succès" du chapitre 2, et il suit la procédure du token qui n'existe pas.

Ensuite, la ligne dans `src/index.ts`, à côté des autres composants :

```ts
export { Notice, type NoticeProps } from './ui/Notice';
```

Enfin, la documentation, qui fait partie du composant. `docs/enterprise-screens.md` dit encore que les messages sont un `<p role="status">`. Avec le nouveau composant, la ligne "Messages" du tableau des composants doit être mise à jour, et devient `Notice`. La liste des composants manquants reste telle quelle. La ligne "Confirmation" reste une `Card`, et la notification temporaire et la boîte de dialogue restent dans la liste des manquants.

La règle 16 de `CLAUDE.md` doit elle aussi être mise à jour. Aujourd'hui, elle nomme "the notification message" (le message de notification) parmi les composants manquants, et demande de le signaler et de ne pas le créer : un assistant qui la lit refuserait d'utiliser `Notice`. Après la modification, elle ne nomme plus que la pagination, l'indicateur de chargement et la notification temporaire, et elle dit que les résultats utilisent `Notice` et que les confirmations restent une `Card` dans la page. Une règle en retard sur le code est pire qu'une règle absente.

### Quand s'arrêter

L'ensemble minimal dépend de la première application :

- **un site avec un formulaire** : bouton, champ, carte ;
- **une application avec des données** : ajoutez grille, combo box, tableau et case à cocher, qui sélectionne les lignes ;
- **une application qui modifie ou supprime des données** : ajoutez l'avis ; la confirmation est une carte.

La pagination, l'indicateur de chargement et un message d'erreur avec une action pour réessayer ne sont ni dans cette annexe ni dans le dossier de référence. Vous en avez besoin dès que les données viennent d'un serveur. Ils s'ajoutent avec la même procédure : proposition, tokens, les quatre parties, stories. En attendant, la règle 16 de `CLAUDE.md` demande à chaque écran de déclarer quels états il ne gère pas.

Chaque composant supplémentaire est du code à maintenir dans chaque langue et chaque thème. Ajoutez-en un quand il apparaît dans trois écrans avec le même comportement, comme le demande `CLAUDE.md`, pas avant.

### L'application de test

Écrivez deux pages. La première, `example-app/index.html` avec `main.tsx`, utilise tous les composants, comme celle de référence. La seconde est un vrai écran : dans la référence, c'est `example-app/enterprise.html` avec `enterprise.tsx`, la liste des commandes du chapitre 15, avec filtres, sélection, actions groupées et panneau de détail. Elles servent à deux choses : elles montrent les composants ensemble, et `npm run build:app` échoue si un composant ne compile pas dans une vraie page.

Chaque page HTML doit être listée dans `vite.config.ts`, sous `rollupOptions.input` : une page sans entrée fonctionne en développement et manque dans le build.

L'écran est aussi un modèle : `docs/enterprise-screens.md` dit quels composants il utilise, dans quel ordre, avec quels états, et les cas à éviter. C'est le texte que l'assistant lit avant d'écrire l'écran suivant.

### Vérifiez

```bash
npm run check
```

```bash
npm run storybook
```

La première commande exécute toutes les vérifications. La seconde ouvre le catalogue à l'adresse `http://localhost:6006` : pour chaque story, essayez le clavier à la main et regardez le panneau Accessibility.

Sur la copie de test, avec l'avis ajouté :

- `npm run check` passe, avec 52 tokens et 61 clés en cinq langues, et avec le plafond des `px` à 25 ;
- les quatre nouvelles stories n'ont aucune violation dans le panneau Accessibility, y compris celle du thème sombre ;
- la région vide est dans la page et n'occupe pas d'espace ; quand elle reçoit le texte, le lecteur d'écran l'annonce : immédiatement pour le ton `error`, sans interrompre pour le ton info.

Renvois : [chapitre 3](03-basic-components.md) pour le bouton, le champ et la carte ; [chapitre 4](04-advanced-components.md) pour la grille, la combo box et le tableau ; [chapitre 8](08-react-components.md) pour les types et l'application d'exemple ; [chapitre 9](09-storybook.md) pour les stories ; [chapitre 10](10-translations.md) pour les clés et le wrapper des stories ; [chapitre 14](14-themes-multi-brand.md) pour les stories dans le thème sombre ; [chapitre 15](15-enterprise-screens.md) pour la case à cocher, le modèle de confirmation, la région d'état et les composants manquants.

## Étape 4 : langues et thèmes

Les langues et les thèmes touchent tous les composants. C'est pourquoi le mécanisme est là dès le premier jour : le dossier de référence le contient déjà, et à l'étape 3 les stories l'utilisent. À cette étape, vous l'adaptez à vos choix : vos langues, votre thème sombre, vos marques. Le code est expliqué aux chapitres 10 et 14 ; vous trouvez ici l'ordre du travail.

![Cinq langues par deux thèmes : trois cases à ouvrir toujours dans le catalogue, les autres seulement quand un rôle ou un texte change](images/b-06-languages-and-themes-in-storybook.svg)

*Figure B.6 : cinq langues par deux thèmes ; les cases à ouvrir toujours et celles à ouvrir quand un rôle ou un texte change.*

### Les langues

1. **Choisissez la langue source.** C'est la seule qu'une personne écrit à la main. Dans la référence, c'est l'anglais : le dictionnaire `en` de `src/i18n/messages.ts`. Les autres langues ont les mêmes clés, et le type `Dictionary` ne compile pas s'il en manque une.
2. **Déclarez vos langues.** Dans `src/i18n/translator.ts`, il y a trois endroits : le type `Language`, la liste `languages` et l'objet `dictionaries`. Le sélecteur de Storybook lit la liste, et la vérification trouve les dictionnaires d'elle-même. Pour supprimer une langue, on supprime les trois mêmes entrées et son dictionnaire.
3. **Écrivez le glossaire avant de traduire.** C'est `src/i18n/glossary.md` : les termes du produit avec une traduction fixe, et le ton de chaque langue.
4. **Donnez un contexte à chaque clé.** Le commentaire au-dessus de la clé, dans le dictionnaire source, dit où le texte apparaît, qui le lit et quelle longueur il peut avoir. Le nom de la clé dit le rôle (`action.save`), pas le contenu.
5. **Traduisez avec l'IA, relisez à la main.** N'écrivez que la langue source ; `npm run check:i18n` liste les clés qui manquent dans les autres ; l'assistant les traduit avec le glossaire et les commentaires ; une personne relit les textes juridiques, les erreurs critiques et le ton. Le prompt se trouve au chapitre 10.
6. **Ne concaténez pas.** Une phrase avec un nombre est une clé avec une variable, et le pluriel passe par `plural()`. Les dates, les nombres et les devises se formatent avec `useFormatters()`, jamais avec `Intl` dans la page (règle 17). Un statut dans les données est un code (`'shipped'`), et le texte vient d'une clé (`status.shipped`) : ainsi, les filtres et les actions ne dépendent pas de la langue.
7. **Cherchez les textes restés dans le code.** Les composants qui reçoivent le texte comme propriété sont en règle : `Button`, `Input` et l'avis de cette annexe. Dans la référence, certains textes restent en anglais, la langue source, quelle que soit la langue choisie : les textes internes de `ComboBox` ("No results." et les libellés des pastilles), les stories de `Card`, `Grid`, `Table` et `ComboBox`, et `example-app/main.tsx`. L'écran `example-app/enterprise.tsx` est déjà converti : c'est le modèle à suivre. C'est la dette `texts` de `docs/debts.md`, vers laquelle renvoie la règle 12 de `CLAUDE.md`. Dans un système qui naît maintenant, mieux vaut la solder avant la deuxième langue. `ComboBox` a besoin de nouvelles propriétés : c'est ce que signale l'exercice du chapitre 10.

Avec une seule langue, gardez quand même les clés, et laissez un seul dictionnaire. La deuxième langue sera un fichier de plus, pas une recherche dans chaque écran.

Les bibliothèques de traduction (le chapitre 10 présente i18next et FormatJS) sont de nouvelles dépendances : elles se décident, elles ne s'ajoutent pas en passant. Le chapitre liste les signaux qui indiquent quand vous en avez besoin.

### Formats, dates et fuseaux horaires

Le dossier de référence sépare la langue des textes du format de l'utilisateur (chapitre 11), enregistre les dates en ISO (chapitre 12) et les instants en UTC (chapitre 13). Le code se copie sans modification ; il y a trois choix à adapter :

1. **Les régions de format.** La liste `regions` de `src/i18n/formats.ts` dit quels formats l'utilisateur peut choisir. Le sélecteur Format de Storybook la lit.
2. **Les fuseaux horaires de test.** La liste `demoTimeZones` de `.storybook/preview.tsx` dit quels fuseaux horaires le catalogue teste. Mettez-y ceux de vos utilisateurs, plus un fuseau lointain.
3. **Les jours fériés.** Les calculs sur les jours ouvrés reçoivent les jours fériés sous forme de liste : la liste appartient à l'application, pas au design system.

Les vérifications sont `check:formats`, `check:dates` et `check:timezones`, déjà incluses dans `check`. La règle 17 et les sections "Dates" et "Time zones" de `CLAUDE.md` se copient telles quelles.

### Les thèmes

1. **Listez les rôles qui changent**, pas les couleurs. Dans la référence, le thème sombre déclare dix rôles : surfaces, textes, bordures et focus. Huit changent de valeur ; deux bordures restent identiques, mais elles sont déclarées pour que leur contraste sur le fond sombre soit écrit. Les actions ne changent pas.
2. **Écrivez le thème dans `tokens.json`**, dans le groupe `themes`. Chaque entrée remplace un rôle qui existe déjà dans `semantic`, avec une référence à un token primitif : jamais une valeur fixe, jamais un autre rôle. Le thème déclare dans `$extensions` s'il est clair ou sombre. La validation vérifie chacun de ces points.
3. **Régénérez** avec `npm run build:tokens`. Le build de référence écrit déjà un bloc `[data-theme="dark"]` dans `tokens/tokens.css` et dans `tokens/theme.css` : il n'a pas besoin d'être étendu.
4. **Vérifiez le contraste dans chaque thème** avec `npm run check:tokens`, qui exécute le script de l'étape 2. Un rôle qui ne passe pas se corrige dans le thème, pas dans le composant. Si aucun token primitif ne convient, vous en proposez un nouveau : au chapitre 14, c'est l'histoire de `color.neutral.800`.
5. **Ne touchez pas aux composants.** Si un composant ne change de couleur qu'après une modification de son CSS, il contenait une valeur fixe ou un token primitif. Il n'y a pas de conditions sur le thème dans le code, et avec Tailwind on n'utilise pas la variante `dark:` : `npm run lint:css` la rejette.
6. **Ajoutez une story sombre par composant**, sur les états les plus à risque. Vous la fixez avec `parameters: { theme: 'dark' }`, comme dans les stories de l'étape 3.
7. **Activez le thème dans l'application.** Le thème est l'attribut `data-theme="dark"` sur `<html>` ou sur un conteneur. L'attribut change les variables, il ne peint rien : le conteneur doit avoir `surface.default` comme fond et `text.default` comme couleur du texte. Sans cela, dans le thème sombre, la page prend le fond sombre par défaut du navigateur : cela semble fonctionner, mais les cartes ont une couleur différente de la page (chapitre 15). Le script qui mémorise le choix de l'utilisateur est décrit au chapitre 14, et ne se trouve pas dans le dépôt.

### Les marques

Une marque supplémentaire est une entrée dans `brands`, pas une copie des composants. Elle remplace quelques rôles par des tokens primitifs qui lui sont propres : dans la référence, `brand-2` change `action.primary`, `action.primaryHover` et `focus`. Le build l'écrit comme un bloc `[data-brand="brand-2"]`.

Trois choses à savoir avant d'en ajouter une :

- **Donnez-lui son vrai nom.** `brand-2` est un nom d'exemple.
- **Si le thème et la marque remplacent le même rôle, le thème l'emporte**, même quand ils sont sur des éléments différents. Un bloc généré par le build le garantit.
- **Une marque a les mêmes valeurs dans chaque thème.** Si une marque demande des couleurs différentes dans le thème sombre, ce mécanisme ne suffit pas : le chapitre 14 explique la limite et la voie du Resolver.

Avec une seule marque, supprimez `brands` et les tokens primitifs `brand2` : la validation passe aussi sans eux.

### La densité

Au chapitre 14, la densité compacte est une proposition, pas du code : elle demanderait de nouveaux tokens et une validation étendue. Il n'y a rien à copier dans le dossier de référence. Si vous en avez besoin, la proposition du chapitre est le point de départ.

### Vérifiez

- `npm run check:i18n` affiche le nombre de clés et de langues, sans erreurs ;
- `npm run check:tokens` valide les thèmes et les marques et vérifie les fichiers générés ;
- `npm run check:tokens` ne trouve aucune paire sous le seuil en dehors des limites connues, dans aucune combinaison ;
- `npm run check:formats`, `npm run check:dates` et `npm run check:timezones` passent ;
- dans le catalogue, les sélecteurs Language, Format, Time zone, Theme et Brand changent les stories sans changer les composants.

Vous n'avez pas besoin d'ouvrir toutes les combinaisons. Le critère du chapitre 14 : on vérifie une combinaison quand un rôle que le composant utilise change. Pour les langues, regardez les stories `LongText` dans la langue aux mots les plus longs : dans la référence, c'est l'allemand.

Sur la copie de test : en supprimant l'allemand des trois endroits et du fichier des dictionnaires, `tsc` et `check:i18n` passent avec quatre langues, écran compris ; en supprimant `brands` et les tokens primitifs `brand2`, ou aussi `themes`, `tokens/validate.mjs` passe.

Renvois : [chapitre 10](10-translations.md) pour les clés, les pluriels, les formats, les langues de droite à gauche, les bibliothèques et la traduction avec l'IA ; [chapitre 14](14-themes-multi-brand.md) pour le thème sombre, les marques et la densité ; [chapitre 15](15-enterprise-screens.md) pour les textes et les thèmes dans un écran entier.

## Étape 5 : règles et vérifications

### Le `CLAUDE.md` complet

Le fichier de l'étape 1 grandit avec le système : chaque chapitre du livre se termine par les règles qu'il ajoute. À la fin, il a ces sections, comme celui qui se trouve à la racine de la base de code :

| Section | Ce qu'elle contient |
| --- | --- |
| "Index by topic" (index par sujet) | les règles regroupées par sujet, et les actions qui exigent de demander d'abord |
| "Sources of truth" (sources de vérité) | où se trouvent les tokens, les composants, les règles d'usage, les textes et le glossaire ; quels fichiers sont générés ; quelle version est active |
| "Rules" (règles) | les règles numérotées : tokens, réutilisation, variantes, accessibilité, textes, dépendances, Tailwind, React, stories, traductions, thèmes, marques, contraste par thème, écrans et formats |
| Sections par sujet | dates, fuseaux horaires, responsive, ce qui entre dans le design system |
| "How to work" (comment travailler) | ce qu'il faut lire avant une modification ; comment proposer un token ; ce qu'il ne faut pas faire sans demande |
| "Example" (exemple) | une demande, avec le code à écrire et le code à ne pas écrire |

*Tableau B.5 : les sections du fichier d'instructions.*

Quatre critères pour l'écrire :

- **Chaque règle a une vérification ou un exemple.** "Utiliser uniquement des tokens" est vérifiée par `check:tokens` ; "des textes clairs" a l'exemple "Enregistrer", pas "OK". Une règle qui n'a ni l'un ni l'autre est ignorée. Dans la référence, la règle 15, sur le contraste par thème, a sa vérification depuis le chapitre 17 : le script de l'étape 2. Les règles responsive, en revanche, n'en ont pas, et elles le disent.
- **Il dit aussi ce qui n'est pas terminé.** La règle 12 renvoie à la dette `texts` de `docs/debts.md`, qui liste les fichiers dont les textes ne sont pas encore des clés : ainsi, l'assistant ne les prend pas pour un modèle à copier. La règle 16 nomme les composants manquants, et demande de les signaler au lieu de les créer.
- **Les chemins sont réels.** Si le fichier dit `src/ui/`, le dossier existe. Un chemin erroné fait perdre confiance dans tout le reste.
- **Court.** Le détail se trouve dans `docs/usage-rules.md` et dans les README des composants ; `CLAUDE.md` y renvoie.

La méthode complète, avec des exemples de ce qu'il faut faire et ne pas faire, est le sujet du chapitre 16.

### Les vérifications

| Commande | Ce qu'elle vérifie | Dans le dossier de référence |
| --- | --- | --- |
| `npm run check:tokens` | tokens valides, fichiers générés à jour, variables existantes, aucune couleur écrite à la main, contraste des paires de rôles dans chaque thème et chaque marque | oui |
| `npm run check:i18n` | mêmes clés et mêmes variables dans chaque langue | oui |
| `npm run check:formats` | aucun `Intl` ni code de langue hors du module des formats ; tests des formateurs | oui |
| `npm run check:dates` | aucune forme qui décale le jour ; tests des dates ISO | oui |
| `npm run check:timezones` | tests des fuseaux horaires, des changements d'heure et des récurrences | oui |
| `npm run lint:css` | les classes existent dans le thème, aucune valeur arbitraire, aucune variante `dark:` | oui |
| `npm run typecheck` | types des composants, des stories et de l'application de test | oui |
| `npm run build:app` | les pages de l'application de test compilent, écran compris | oui |
| `npm run build:storybook` | le catalogue se construit | oui |

*Tableau B.6 : les commandes de vérification et ce qu'elles vérifient.*

`npm run check` les exécute à la suite et s'arrête à la première qui échoue. Utilisez-le avant chaque commit et avant chaque publication.

Deux choses que `check` ne fait pas :

- **Il n'exécute pas les fonctions `play` des stories.** Elles s'exécutent quand vous ouvrez la story dans le catalogue. Pour les exécuter toutes ensemble, il faut l'addon Storybook pour Vitest, avec Vitest et un navigateur de test : ce sont de nouvelles dépendances, décrites au chapitre 9.
- **Il ne compare pas l'apparence.** Un test visuel enregistre une image de chaque story et la compare à la précédente. Le chapitre 17 liste les choix à faire avant de l'ajouter, et le laisse comme décision ouverte.

### Le pipeline de CI

Le dossier de référence n'a pas de pipeline. Ce fichier est **à ajouter**, et c'est un exemple pour GitHub Actions : enregistrez-le sous `.github/workflows/check.yml`. Il n'a pas été exécuté pour cette annexe ; les deux commandes qu'il lance, si. Les numéros après l'arobase (`@v7`) sont les versions majeures des deux actions (vérifié en décembre 2026 sur les pages des actions sur GitHub) : avant de l'enregistrer, vérifiez quelle est la dernière. Un tag comme `@v7` peut être déplacé par celui qui publie l'action ; fixer l'action à l'identifiant complet d'un commit est la pratique la plus sûre. Le dépôt du livre a un exemple plus large, `.github/workflows/check.yml`, avec un job pour chaque dossier.

```yaml
name: check
on:
  pull_request:
  push:
    branches: [main]
jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 22
          cache: npm
      - run: npm ci
      - run: npm run check
```

Avec un autre service, c'est le fichier qui change, pas les commandes : `npm ci` dans un environnement propre, puis `npm run check`. Il y a une seule règle à configurer dans le service : une modification n'entre pas dans la branche principale si `check` échoue.

Tant que le pipeline n'existe pas, la vérification avant le commit du chapitre 17 couvre le travail quotidien : copiez `.githooks/pre-commit`, supprimez la ligne `node ai/check-rules.mjs` (votre dépôt n'a pas ce script), adaptez le dossier dans lequel il exécute `npm run check`, et activez-la avec `git config core.hooksPath .githooks`. On peut la contourner avec `--no-verify`, et c'est pourquoi elle ne remplace pas le pipeline.

Renvois : [chapitre 6](06-from-tokens-to-code.md) pour les vérifications des tokens ; [chapitre 7](07-tailwind-css.md) pour `lint:css` ; [chapitre 9](09-storybook.md) pour les quatre niveaux de test ; [chapitre 10](10-translations.md) pour `check:i18n` ; [chapitre 14](14-themes-multi-brand.md) pour les règles 13, 14 et 15 ; [chapitre 15](15-enterprise-screens.md) pour la règle 16 ; [chapitre 16](16-rules-for-ai.md) pour les règles ; [chapitre 17](17-verification.md) pour les tests visuels et la liste de vérification.

## Étape 6 : publier

Toute cette étape est **à ajouter** : le `package.json` de référence a `"private": true` et ne déclare pas ce qu'il faut exposer. La configuration qui suit a été testée sur une copie du dossier : le paquet se construit, s'empaquette et s'installe dans une nouvelle application.

![Des sources au paquet, et du code au catalogue Storybook](images/b-07-package-and-catalog.svg)

*Figure B.7 : des sources au paquet, et du code au catalogue Storybook.*

### Ce qui entre dans le paquet

| Contenu | Fichier | À qui il sert |
| --- | --- | --- |
| Composants compilés, traducteur et dictionnaires | `dist-lib/index.js` | à l'application |
| Types | `dist-lib/types/` | à TypeScript et à l'IA, qui y lit les propriétés |
| Styles des composants | `dist-lib/components.css` | à l'application |
| Variables des tokens, avec les blocs des thèmes et des marques | `tokens/tokens.css` | aux composants |
| Thème Tailwind, avec les mêmes blocs | `tokens/theme.css` | aux classes utilitaires de l'application |
| Tokens source | `tokens/tokens.json` | à l'IA, qui y lit les descriptions |
| Règles d'usage, points de rupture de page et modèle d'écran | `docs/usage-rules.md`, `docs/breakpoint.md`, `docs/enterprise-screens.md` | aux personnes et à l'IA |
| Glossaire | `src/i18n/glossary.md` | à ceux qui traduisent les textes de l'application |

*Tableau B.7 : le contenu du paquet publié.*

Les stories, l'application de test et les scripts restent dehors, y compris ceux de `docs/` : c'est pourquoi `files` liste les documents un par un, au lieu du dossier.

Les dictionnaires entrent dans le paquet parce que `src/index.ts` exporte `LanguageProvider` et `useTranslator`. C'est le mécanisme du chapitre 10, avec une limite qui apparaît ici : il n'y a qu'un seul dictionnaire, dans le design system. Les textes produit d'une application vivent dans l'application, avec les mêmes règles. Mais le `t()` du paquet n'accepte que les clés du design system : une application ne peut pas en ajouter. Il lui faut un dictionnaire à elle, avec un traducteur à elle. Il y a deux voies : copier `src/i18n/index.tsx` et `check.mjs` dans l'application, avec un fichier `messages.ts` pour les textes produit, ou utiliser une bibliothèque. Le chapitre 10 liste les signaux qui indiquent quand la seconde en vaut la peine.

`src/i18n/glossary.md` entre aussi dans le paquet : ceux qui traduisent les textes de l'application utilisent les mêmes termes que le design system.

### Le build de la bibliothèque

Vite fait déjà partie des dépendances et a un mode pour les bibliothèques : vous n'avez pas besoin d'un nouvel outil. Créez `vite.lib.config.ts` :

```ts
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Library build: one JavaScript file and one CSS file with the styles of the components.
// React does not go into the package: it is brought by the application that installs the design system.
export default defineConfig({
  plugins: [react()],
  build: {
    outDir: 'dist-lib',
    emptyOutDir: true,
    lib: { entry: 'src/index.ts', formats: ['es'], fileName: 'index', cssFileName: 'components' },
    rollupOptions: { external: ['react', 'react-dom', 'react/jsx-runtime'] },
  },
});
```

`tsc` écrit les types, avec une configuration séparée qui exclut les stories. Créez `tsconfig.lib.json` :

```json
{
  "extends": "./tsconfig.json",
  "compilerOptions": {
    "noEmit": false,
    "declaration": true,
    "emitDeclarationOnly": true,
    "rootDir": "src",
    "outDir": "dist-lib/types"
  },
  "include": ["src/**/*.ts", "src/**/*.tsx"],
  "exclude": ["src/**/*.stories.tsx"]
}
```

Ajoutez `dist-lib/` au `.gitignore`.

### Le `package.json`

Supprimez `"private": true` et ajoutez ces champs. Le nom est celui décidé au départ : `@federicovecce/design-system` est le nom choisi pour le paquet.

```json
{
  "name": "@federicovecce/design-system",
  "version": "1.0.0",
  "files": ["dist-lib", "tokens/tokens.css", "tokens/theme.css", "tokens/tokens.json", "docs/usage-rules.md", "docs/breakpoint.md", "docs/enterprise-screens.md", "src/i18n/glossary.md"],
  "types": "./dist-lib/types/index.d.ts",
  "exports": {
    ".": { "types": "./dist-lib/types/index.d.ts", "import": "./dist-lib/index.js", "default": "./dist-lib/index.js" },
    "./components.css": "./dist-lib/components.css",
    "./tokens.css": "./tokens/tokens.css",
    "./theme.css": "./tokens/theme.css"
  },
  "sideEffects": ["*.css"],
  "peerDependencies": { "react": "^19.0.0", "react-dom": "^19.0.0", "tailwindcss": "^4.0.0" },
  "peerDependenciesMeta": { "tailwindcss": { "optional": true } }
}
```

- `files` dit ce qui entre dans le paquet. Sans lui, tout le dépôt y entrerait.
- `exports` dit ce qui peut être importé et sous quel nom. Tout le reste est privé : une application ne peut pas importer un fichier interne, et vous pouvez le déplacer sans casser personne.
- `types`, à côté de celui qui se trouve dans `exports`, sert aux outils qui ne lisent pas `exports`.
- `peerDependencies` dit que c'est l'application qui apporte React. Ainsi, il n'en existe pas deux copies. Tailwind est une dépendance facultative (`peerDependenciesMeta`) : seule l'application qui importe `theme.css` en a besoin, et celles qui l'utilisent doivent avoir la version 4.

Le paquet est **uniquement ESM** : `dist-lib/index.js` utilise `import` et `export`, et il n'y a pas de version CommonJS. Cela convient aux applications avec un bundler, comme celle avec Vite de l'annexe C. La condition `"default"` à côté de `"import"` aide les outils qui ne demandent pas la condition `import`, mais elle ne transforme pas le fichier : un environnement CommonJS, comme Jest dans sa configuration par défaut, ne le charge pas.

Le paquet est aussi **destiné aux applications client**. Les composants utilisent l'état et les effets de React, et dans un framework avec des composants serveur, comme Next.js, le fichier doit être marqué avec la directive `"use client"` en tête : elle s'ajoute avec une option du build Vite, et le paquet du dépôt ne le fait pas.

Deux choix concernant le CSS doivent être faits maintenant, car les changer après la première version casse des choses :

- **La couche.** Le CSS des composants n'est pas dans une `@layer`, il l'emporte donc sur les classes utilitaires de Tailwind, qui sont dans la couche `utilities`. C'est un choix : un composant ne change pas d'aspect à cause d'une classe ajoutée de l'extérieur. `className` sert à le positionner dans la page (marges, alignement dans une grille), pas à changer ses couleurs ou ses espacements : un aspect différent demande une variante. Écrivez-le dans les README des composants qui acceptent `className`, comme le font ceux de `Button` et de `Checkbox`.
- **Le préfixe.** Les classes du dossier de référence n'ont pas de préfixe, et deux entrent en collision avec des classes utilitaires de Tailwind : `.grid` (`display: grid`) et `.table` (`display: table`). Dans une application avec Tailwind, la classe du composant et la classe utilitaire deviennent une seule règle, décidée par l'ordre des fichiers. Le paquet du dépôt les a renommées en `.ds-grid` et `.ds-table`, avec tout leur bloc (`ds-grid__item`, `ds-table-wrap`, `ds-table__caption` et les autres) : CSS, HTML d'exemple, README et les composants `Grid` et `Table`. Si votre système doit servir plusieurs applications, préfixez toutes les classes ; sinon, au moins celles qui entrent en collision.

Et deux scripts :

```json
"build:lib": "vite build -c vite.lib.config.ts && tsc -p tsconfig.lib.json",
"prepack": "npm run build:lib",
"prepublishOnly": "npm run check"
```

`prepack` s'exécute de lui-même avant chaque `npm pack` et chaque `npm publish` : l'archive contient toujours un build récent, même si vous avez oublié de le lancer. `prepublishOnly` ne s'exécute qu'avant `npm publish` : un paquet qui ne passe pas les vérifications ne sort pas.

### Les instructions pour les applications

Le `CLAUDE.md` à la racine du dépôt s'adresse à ceux qui modifient le design system : il n'entre pas dans le paquet, et d'ailleurs il n'est pas dans le champ `files`. Ceux qui utilisent le système ont besoin d'un fichier différent, avec des chemins différents : chaque application l'écrit, à sa propre racine, et renvoie aux fichiers du paquet installé. La façon de l'écrire est l'étape C2 de l'[annexe C](appendix-c-application.md).

### Vérifiez avant de publier

```bash
npm run build:lib
```

```bash
npm pack --dry-run
```

La seconde commande liste les fichiers qui entreraient dans le paquet, sans rien publier. Sur la copie de test, il y a 26 fichiers, 30 ko compressés : les composants, les types (y compris ceux des modules des formats, des dates et des fuseaux horaires), les trois fichiers de tokens, les documents de `docs/`, le glossaire et `package.json`. Si les stories, `example-app/` ou un script apparaissent dans la liste, corrigez `files`.

Lire la liste à l'œil trouve les fichiers en trop, mais pas ceux qui manquent. Le paquet du dépôt a une vérification pour cela, `scripts/check-package.mjs`, dans son `npm run check` (`check:package`) : il exécute le build, demande à `npm pack --dry-run --json` la liste des fichiers, et vérifie que chaque fichier promis par `types` et `exports` est présent. Un fichier sorti de `files`, ou renommé par le build, ne donne aucune erreur à ceux qui développent le paquet : il casse l'import dans l'application. Copiez le script dans le dossier `scripts/` et ajoutez-le à `check`. Le script fonctionne aussi sous Windows, où `npm` est un fichier `.cmd` : c'est pour cette raison que, dans le pipeline du dépôt, le paquet a aussi un job sous Windows. Pour des vérifications plus larges, il existe `publint`, qui lit le `package.json`, et `@arethetypeswrong/cli`, qui teste les types dans les différentes façons de résoudre les modules : ce sont de nouvelles dépendances, à décider. Le vrai test d'installation reste une application : dans le dépôt du livre, c'est le job du pipeline qui installe le paquet dans l'application de l'annexe C et exécute son `npm run check`.

### Le registre

- **Registre public.** N'importe qui peut installer le paquet. Un paquet avec scope se publie avec `npm publish --access public`.
- **Registre privé.** Seuls ceux qui y ont accès peuvent l'installer. L'adresse du registre s'écrit dans le fichier `.npmrc` du dépôt et des applications, pour le scope choisi. L'adresse et les identifiants sont fournis par celui qui gère le registre : les identifiants ne vont jamais dans le dépôt.

La publication est une action qu'on ne peut pas entièrement annuler : une version publiée ne peut pas être écrasée. C'est pourquoi elle se fait à la main, ou par un pipeline qui ne démarre qu'à partir d'un tag de version, et jamais par un assistant d'IA sans demande explicite.

### Versions et journal des modifications

Le numéro de version est une promesse faite à ceux qui utilisent le paquet. Il a trois parties, et chaque modification en fait monter une.

![Trois questions à la suite décident du numéro : est-ce que cela casse le code de ceux qui l'utilisent, est-ce que cela ajoute quelque chose, ou est-ce que cela corrige](images/b-08-which-version-number.svg)

*Figure B.8 : trois questions à la suite décident quelle partie du numéro de version monte.*

| Modification | Exemple | Monte |
| --- | --- | --- |
| Casse le code de ceux qui l'utilisent | un composant, une propriété ou un token supprimé ou renommé ; une valeur par défaut modifiée | la première partie : 1.4.2 devient 2.0.0 |
| Ajoute sans casser | un nouveau composant, une nouvelle variante ou un nouveau token | la deuxième : 1.4.2 devient 1.5.0 |
| Corrige sans changer le contrat | une erreur de focus, une faute de frappe dans une description | la troisième : 1.4.2 devient 1.4.3 |

*Tableau B.8 : quelle partie du numéro de version monte.*

Un cas typique des design systems : changer la valeur d'un token, par exemple un vert plus foncé pour `action.primary`. Le code des applications ne casse pas, mais l'apparence change partout. Traitez-le comme un ajout (deuxième partie) et mettez-le en évidence dans le journal des modifications.

La commande qui met à jour le numéro et crée le tag Git :

```bash
npm version minor
```

Le journal des modifications est le fichier `CHANGELOG.md`, à la racine. Une entrée par version, écrite pour ceux qui utilisent le système :

```markdown
## 1.5.0

### Added
- `Notice` component, with the `info` and `error` tones.

### Changed
- `action.primary` now points to `brand.700`: primary buttons are darker.

### To do in applications
- Nothing. If you have visual tests, the images of the primary buttons change.
```

La dernière section est la plus utile : elle dit à ceux qui mettent à jour ce qu'ils doivent faire, même quand la réponse est "rien".

### Le catalogue

```bash
npm run build:storybook
```

Le résultat est le dossier `storybook-static/` : un site statique, à publier sur n'importe quel service qui héberge des fichiers. Publiez-le à chaque version, à la même adresse : c'est l'endroit où designers, développeurs et testeurs regardent les composants sans rien installer. Quiconque a l'adresse voit le catalogue : si les composants sont confidentiels, il faut un service à accès contrôlé.

Renvois : [chapitre 9](09-storybook.md) pour le catalogue ; [chapitre 10](10-translations.md) pour la frontière entre les textes du design system et ceux de l'application ; [chapitre 18](18-evolution.md) pour l'évolution du système.

## Étape 7 : l'installer dans une nouvelle application

Cette étape a été testée avec le paquet de l'étape 6, installé à partir du fichier produit par `npm pack` dans une nouvelle application Vite : `tsc` et le build passent.

L'étape montre deux choses : que le paquet s'installe, et que le thème arrive. Une application entière, avec plusieurs pages, des données, des formulaires, des langues et des préférences, c'est l'annexe C.

### Installez

Dans l'application, avec React, Vite et Tailwind déjà installés :

```bash
npm install @federicovecce/design-system
```

La commande fonctionne si le paquet est sur un registre. Le dépôt du livre garde en revanche le fichier produit par `npm pack`, dans le dossier `package/`, et l'annexe C l'installe à partir de là (`npm install ../package/federicovecce-design-system-1.1.0.tgz`) : cela sert au livre, qui doit fonctionner sans registre. Avec plusieurs applications, le paquet se publie sur un registre, privé (npm avec une organisation, GitHub Packages) ou public, et c'est le pipeline qui le publie, pas une personne depuis son ordinateur. Sur le registre public de npm, depuis un dépôt public et depuis GitHub Actions ou GitLab, le paquet peut aussi porter la preuve du workflow et du commit qui l'ont construit (*provenance*) : `npm publish --provenance` l'ajoute, tout comme la publication de confiance (*trusted publishing*), qui ne demande pas d'enregistrer un token dans le pipeline. Avec un registre privé, ou depuis un dépôt privé, cette preuve n'existe pas.

### Importez le thème et les styles

Dans le CSS d'entrée de l'application, par exemple `src/app.css` :

```css
/* Tailwind with the design system theme: the utilities come from the tokens. */
@import "tailwindcss";
@import "@federicovecce/design-system/theme.css";
```

Dans le fichier de démarrage, par exemple `src/main.tsx`, avant les composants :

```tsx
import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';
```

Les trois fichiers font des choses différentes : `theme.css` donne à Tailwind les noms des classes utilitaires (`p-md`, `bg-action-primary`), `tokens.css` définit les variables que les composants lisent, `components.css` contient les styles des composants. Si un composant apparaît sans style, il manque l'un des deux derniers. Les blocs du thème sombre et des marques se trouvent dans les deux premiers : il n'y a pas de fichier supplémentaire à importer.

### Une page de test

Le reste de `src/main.tsx`, sous les imports de styles : un bouton primaire dont le texte est pris dans le dictionnaire du design system.

```tsx
import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { Button, LanguageProvider, useTranslator } from '@federicovecce/design-system';

function TestPage() {
  const { t } = useTranslator();
  return (
    <main className="p-lg">
      <Button variant="primary">{t('action.save')}</Button>
    </main>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <LanguageProvider language="en">
      <TestPage />
    </LanguageProvider>
  </StrictMode>,
);
```

L'étape est terminée quand le bouton apparaît avec la couleur de l'action principale du thème, et non avec le style par défaut du navigateur, et que l'espace autour correspond à `p-lg`. Si le bouton a le bon style mais que l'espace manque, c'est `theme.css` qui manque dans `app.css`. Le build ne le signale pas : Tailwind ignore en silence les classes qu'il ne connaît pas. Pour s'en apercevoir, il faut une vérification des classes, comme le `lint:css` du design system, que l'annexe C apporte dans l'application (étape C3).

### Ce qui reste dehors

Les pages, les données, les formulaires, les textes propres à l'application, les préférences, les thèmes du produit et le fichier d'instructions pour l'assistant de l'application ne font pas partie de cette étape. Ils sont dans l'annexe C, étape par étape.

## Le maintenir dans le temps

### Mettre à jour les applications

Chaque application déclare la version qu'elle utilise. La plage par défaut de npm (`^1.4.2`) autorise les corrections et les ajouts, et jamais une version qui casse. Autoriser n'est pas recevoir : la version installée est celle écrite dans `package-lock.json`, et elle le reste jusqu'à ce que quelqu'un exécute `npm update @federicovecce/design-system`. Une application que personne ne met à jour reste figée, même avec la bonne plage.

Pour une version qui casse, la séquence est la suivante :

1. **Annoncez avant de supprimer.** Dans la version précédente, marquez comme déprécié ce qui va disparaître : dans le README du composant, dans le journal des modifications et, pour un token, dans sa `$description`.
2. **Gardez l'ancien et le nouveau ensemble** pendant au moins une version, quand c'est possible.
3. **Écrivez les étapes de migration** dans le journal des modifications : ce qu'il faut chercher dans le code et par quoi le remplacer. Ce sont des instructions que vous pouvez donner telles quelles à un assistant d'IA.
4. **Supprimez**, et faites monter la première partie du numéro.

Avant de modifier un token existant, cherchez où il est utilisé : dans le design system avec une recherche du nom de la variable, dans les applications en le demandant à ceux qui les maintiennent.

### Qui décide de ce qui entre

Une demande passe par trois questions, dans cet ordre :

1. **Quelque chose le fait-il déjà ?** Souvent oui, sous un autre nom. La réponse est un renvoi à la documentation, et peut-être une description à améliorer.
2. **Plus d'un écran en a-t-il besoin ?** S'il ne sert qu'une fois, il reste dans l'application, construit avec les tokens. Un composant entre quand il apparaît dans trois écrans avec le même comportement, comme le dit `CLAUDE.md` ; un token ou une variante coûte moins, et peut entrer plus tôt.
3. **Est-ce un token, une variante ou un composant ?** Le token est la plus petite modification ; le nouveau composant, la plus grande.

Une proposition tient en quatre lignes : le problème, avec l'écran où il apparaît ; ce qui est ajouté ; pourquoi l'existant ne suffit pas ; ce qui change pour ceux qui utilisent déjà le système. Le dossier de référence décrit la procédure dans `docs/usage-rules.md`, dans la section "How to change the design system".

Une exception, c'est-à-dire un écran qui, pour une bonne raison, ne suit pas le système, ne se cache pas : elle s'écrit dans le code avec un commentaire qui dit pourquoi et jusqu'à quand. Une exception sans date d'expiration est une variante non documentée.

### Les signaux que le système n'est pas utilisé

| Signal | Cause probable | Que faire |
| --- | --- | --- |
| Couleurs et tailles fixes dans les applications | il manque un token, ou la vérification ne s'exécute pas dans l'application | ajoutez le token ; apportez `lint:css` dans l'application |
| Boutons et champs recréés dans les pages | le composant ne couvre pas un cas, ou on ne le trouve pas | examinez le cas : c'est une variante à ajouter ou une page à corriger |
| L'IA ignore les composants | l'application n'a pas de fichier d'instructions, ou les chemins sont faux | vérifiez `CLAUDE.md` et les chemins qu'il cite |
| Applications bloquées sur une ancienne version | la mise à jour coûte trop cher | écrivez de meilleures étapes de migration ; cassez moins souvent |
| Les demandes cessent d'arriver | les développeurs ont cessé de demander et se débrouillent seuls | parlez avec les développeurs ; regardez ce qu'ils ont construit sans le système |

*Tableau B.9 : signaux que le système n'est pas utilisé, causes et remèdes.*

Le dernier est le plus grave, et c'est le seul qu'aucun script ne trouve.

Renvois : [chapitre 18](18-evolution.md) pour faire évoluer le système sans casser l'existant.

## Liste de vérification finale

Avant de commencer :

- [ ] Décisions écrites : nom, marque, langues, thèmes, applications, registre, responsable.

Étape 1, le dépôt :

- [ ] Dépendances installées, scripts dans `package.json`, structure créée.
- [ ] Premier `CLAUDE.md` à la racine.

Étape 2, les tokens :

- [ ] `tokens.json` au format DTCG, avec une `$description` pour chaque rôle.
- [ ] `npm run validate:tokens` et `npm run build:tokens` passent.
- [ ] `tokens/contrast.mjs` ne trouve aucune paire sous le seuil en dehors des limites connues, dans aucun thème et avec aucune marque.

Étape 3, les composants :

- [ ] Chaque composant a son README, son CSS, ses types et une story par variante et par état, plus une dans le thème sombre.
- [ ] Les textes des stories sont des clés, présentes dans chaque langue.
- [ ] Chaque composant s'utilise au clavier, avec un focus visible.
- [ ] Le panneau Accessibility ne signale aucune violation.
- [ ] L'application de test utilise tous les composants, et a au moins un vrai écran avec son modèle dans `docs/`.
- [ ] Les documents disent quels composants manquent.

Étape 4, langues et thèmes :

- [ ] Langues déclarées, glossaire écrit, un commentaire pour chaque clé.
- [ ] `npm run check:i18n` passe ; les textes encore dans le code sont une dette de `docs/debts.md`, vers laquelle renvoie `CLAUDE.md`.
- [ ] Chaque thème et chaque marque sont dans les tokens, avec des références à des tokens primitifs.
- [ ] Le contraste est vérifié pour chaque thème et chaque marque.
- [ ] Aucun composant n'a été modifié pour un thème.

Étape 5, règles et vérifications :

- [ ] `CLAUDE.md` complet, avec des chemins réels.
- [ ] `npm run check` passe.
- [ ] Le pipeline exécute `npm ci` et `npm run check` à chaque modification ; tant qu'il n'existe pas, la vérification avant le commit est active.

Étape 6, publier :

- [ ] `npm run build:lib` passe, `npm pack --dry-run` ne liste que les fichiers prévus, et chaque fichier promis par `exports` est dans l'archive.
- [ ] Les classes qui entrent en collision avec les classes utilitaires de Tailwind ont un préfixe ; `className` est documenté comme positionnement.
- [ ] Version et `CHANGELOG.md` mis à jour.
- [ ] Paquet publié sur le registre choisi ; catalogue publié.

Étape 7, le test d'installation :

- [ ] Le paquet est installé ; le thème, les tokens et les styles sont importés.
- [ ] La page de test montre le bouton avec la couleur de l'action principale du thème.

Maintenance :

- [ ] Il y a un responsable, et un endroit où arrivent les demandes.
- [ ] Chaque version qui casse a ses étapes de migration.
