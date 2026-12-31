<!--
Dépendances : annexe B ; chapitres 8, 10, 11, 12, 13, 14, 15, 16, 17 et 18
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Annexe C : une application avec le design system et l'IA

L'annexe B se termine par un paquet publié et une page de test avec un bouton. Cette annexe raconte la suite : comment on construit une application entière sur ce paquet, en faisant écrire le code par un assistant d'IA.

L'application est une petite application de gestion des commandes pour l'entreprise fictive Acme Inc. Elle a une barre supérieure avec la marque et la connexion, une barre latérale, la liste des commandes, le détail, la création et la modification, des données venant d'un serveur, cinq langues, des préférences et le thème sombre. Elle se trouve dans le dossier `app/` de la base de code. La copie publiée sur GitHub Pages est l'application de l'édition italienne ; vous pouvez construire celle de la base de code de la même façon, avec `npm run build:pages`. Les demandes que vous trouvez ici sont celles qui l'ont construite : copiez-les dans l'ordre et vous obtiendrez la même application.

Chaque étape a la même forme :

- **Objectif** : ce qui doit exister à la fin de l'étape.
- **La demande** : le texte à donner à l'assistant, prêt à coller.
- **Ce qui a été créé** : les fichiers, avec un extrait du code.
- **Vérification** : comment on contrôle que l'étape est terminée.
- **Pourquoi ainsi** : les choix de l'étape, et les limites qui restent.

![Les dix-sept étapes, regroupées en cinq phases : fondations, données et structure, écrans, IA et vérification, mise en production](images/c-01-step-path.svg)

*Figure C.1 : les dix-sept étapes, regroupées en cinq phases.*

## Avant de commencer

### L'application

- **Commandes.** Une commande a :
  - un numéro (`O-1001`) ;
  - un client ;
  - un état ;
  - un total ;
  - une échéance (`IsoDate`, la date calendaire) ;
  - le moment de la création (`IsoInstant`) ;
  - la date d'expédition, si elle a été expédiée.
- **États.** En attente, en préparation, expédiée. Le paquet a déjà les textes de ces états (`status.pending`, `status.processing`, `status.shipped`) : l'application les utilise au lieu d'en inventer d'autres.
- **Structure.** Sur chaque page :
  - une barre supérieure avec la marque Acme et l'utilisateur connecté, avec "Sign out" ;
  - à gauche, une barre avec les sections Commandes et Préférences ;
  - à droite, le contenu.
- **Écrans.**
  - Connexion.
  - Liste avec filtres et actions groupées.
  - Détail de la commande.
  - Nouvelle commande et modification.
  - Préférences.
  - Page introuvable.
- **Hors du périmètre.**
  - Une vraie authentification : la connexion existe, mais un nom suffit.
  - Un vrai serveur.
  - Des permissions par rôle.
  - Les paiements.

Le choix n'est pas dû au hasard : la liste des commandes est le modèle du chapitre 15. Le design system sait déjà comment cet écran doit être construit, et l'application le met à l'épreuve.

### Ce qui appartient au design system et ce qui appartient à l'application

Tout le reste part de cette distinction. Quand l'assistant a un doute, c'est ici qu'il faut chercher la réponse.

| Design system (le paquet) | Application |
| --- | --- |
| Tokens, thème clair et sombre, classes utilitaires Tailwind | Pages, routes, connexion |
| Composants : `Button`, `Input`, `Table`, `Card`, `Pagination`, `Notice`, `Sidebar`, `TopBar`… | Règles métier : états admis, validation de la commande |
| Textes communs de l'interface (`action.save`, `session.signOut`) | Textes du domaine (titres, erreurs du formulaire) |
| Formats des nombres, des dates et des fuseaux horaires (`useFormatters`, `DateText`) | Données, serveur factice, frontière avec le serveur |
| Modèles d'écran (`docs/enterprise-screens.md`) | Marque et logo Acme, préférences enregistrées dans le navigateur |

*Tableau C.1 : ce qui se trouve dans le design system et ce qui se trouve dans l'application.*

![Les couches de l'application : les pages utilisent le paquet pour l'apparence et la couche des données pour le contenu ; elles ne parlent jamais au serveur](images/c-02-application-layers.svg)

*Figure C.2 : les couches de l'application ; les pages ne parlent jamais au serveur.*

### Comment on travaille avec l'assistant

À chaque étape, le cycle est le même.

1. **Une demande par étape.** Elle contient l'objectif, les fichiers à toucher et le critère de vérification. Une étape qu'on ne peut pas vérifier ne se demande pas.
2. **L'assistant lit les instructions avant d'écrire.** Il y a deux fichiers :
   - le `CLAUDE.md` de la racine, avec les règles 1–17 du design system ;
   - le `CLAUDE.md` de l'application, créé à l'étape C2.
3. **Les confirmations appartiennent à l'utilisateur.** Pour une nouvelle dépendance, une nouvelle variante ou propriété d'un composant, ou un nouveau composant, l'assistant s'arrête et demande (règles 3, 7 et 10). Dans cette application, il y a eu cinq confirmations :
   - le router ;
   - le schéma de validation ;
   - les composants de la version 1.1.0 ;
   - le workflow de publication ;
   - `axe-core`.
4. **`npm run check` avant de dire "terminé".** L'assistant rapporte le résultat, même quand il est vert.
5. **La revue est faite par une personne.** Les vérifications trouvent les couleurs écrites à la main et les clés manquantes. Le focus qui se perd, ou une sélection qui reste sur des lignes cachées, c'est celui qui essaie l'écran qui les trouve.
6. **Un commit par étape.** Il ne se fait que quand la personne qui travaille le demande.

![Le cycle de chaque étape : demande, lecture des instructions, code, vérifications, revue, commit ; les confirmations arrêtent le cycle jusqu'à ce que l'utilisateur réponde](images/c-03-request-cycle.svg)

*Figure C.3 : le cycle de chaque étape, de la demande au commit.*

### Les décisions prises avant d'écrire du code

| Décision | Choix | Pourquoi |
| --- | --- | --- |
| Nom du paquet | `@federicovecce/design-system` | Le scope `@my-company` de l'annexe B était provisoire |
| Version | `1.0.0` au départ, `1.1.0` avec les composants manquants (étape C4) | Le numéro du dossier `chapter-15` (0.15.0) n'est pas le numéro du paquet |
| Comment le paquet arrive | Un fichier `.tgz` dans le dépôt, installé avec `file:` | Un livre ne doit pas configurer un registre. Avec un registre, la commande d'installation change, rien d'autre |
| Router | `react-router` | Pages avec une adresse, pages protégées, blocage de la sortie d'un formulaire modifié |
| Serveur | Un serveur factice écrit à la main, dans `src/data/server.ts` | Aucune dépendance pour quatre scénarios (normal, lent, erreur, erreur sur les seules actions) |
| Validation | `zod` | Un seul schéma, pour le formulaire et pour les tests |
| Connexion | Simulée : un nom, mémorisé dans le navigateur | Montre la barre supérieure et les pages protégées sans serveur d'authentification |
| Publication | GitHub Pages, avec GitHub Actions | Le dépôt est déjà sur GitHub |

*Tableau C.2 : les décisions prises avant d'écrire du code.*

Chaque choix du tableau a été fait par l'utilisateur, sur proposition de l'assistant. Aucune dépendance n'est entrée sans confirmation.

---

## Phase 1 : les fondations

### C1. Le projet

**Objectif.** Un projet Vite avec React, TypeScript et Tailwind qui installe le paquet et utilise son thème.

La base de code anglaise contient les deux paquets, 1.0.0 et 1.1.0, dans le dossier `package/`. L'application utilise le paquet 1.1.0 ; les étapes en 1.0.0 peuvent être refaites avec la première archive, et l'étape C16 passe au paquet 1.1.0.

**La demande.**

```text
Créez l'application dans le dossier app/, à côté de package/.
Pile : Vite, React, TypeScript, Tailwind 4. Installez le paquet
@federicovecce/design-system à partir du fichier package/federicovecce-design-system-1.0.0.tgz.
Importez les feuilles de style des tokens et des composants, et le thème Tailwind du paquet.
Ne copiez pas les tokens ou le CSS du paquet : utilisez-les depuis le paquet.
Dans src/app.css : fond et texte du body avec les rôles surface.default et text.default,
pour que le thème sombre colore toute la page ; taille et graisse de h1 et h2 à partir des tokens,
parce que le reset de Tailwind les remet à zéro. Une page de test avec un Button primaire.
Vérifiez avec npm run build.
```

**Ce qui a été créé.** Les fichiers de base du projet :

- `package.json` ;
- `vite.config.ts` ;
- `tsconfig.json` ;
- `index.html` ;
- `src/app.css` ;
- `src/main.tsx`.

Le plus important est `src/app.css` : le thème vient du paquet, et les seules règles propres à la page utilisent les rôles et les tokens.

```css
/* src/app.css */
@import "tailwindcss";
@import "@federicovecce/design-system/theme.css";

body {
  background: var(--color-surface-default);
  color: var(--color-text-default);
}

@layer base {
  h1 { font-size: var(--font-size-xl); font-weight: var(--font-weight-semibold); color: var(--color-text-default); }
  h2 { font-size: var(--font-size-lg); font-weight: var(--font-weight-semibold); color: var(--color-text-default); }
}
```

**Vérification.** `npm run build` se termine sans erreur. Le bouton de la page de test a la couleur de l'action principale, qui vient du paquet : il n'y a aucune couleur écrite dans l'application.

**Pourquoi ainsi.** Les deux règles de `app.css` couvrent ce que le paquet ne peut pas décider, parce que cela concerne la page et non les composants :

- **Le fond du document.** Sans lui, dans le thème sombre, le texte clair tomberait sur le blanc du navigateur.
- **La hiérarchie des titres.** Sans elle, le titre de la page serait aussi haut que le texte.

Les règles des titres se trouvent dans la couche `base` de Tailwind, pour que les titres des composants, comme celui de `Card`, gardent leur classe.

### C2. Le `CLAUDE.md` de l'application

**Objectif.** Les instructions pour l'assistant qui travaille sur l'application : ce qu'il hérite du design system et ce qu'il ajoute.

Les étapes utilisent Claude Code. Avec Codex, le fichier est `AGENTS.md`, dans le dossier `app/`, avec le même contenu, et les demandes sont les mêmes. Codex doit être lancé dans `app/`, parce qu'il lit les fichiers d'instructions depuis la racine jusqu'au dossier à partir duquel il démarre (chapitre 16, section "Si vous utilisez Codex").

**La demande.**

```text
Écrivez app/CLAUDE.md. Ne répétez pas les règles 1-17 du CLAUDE.md de la racine :
résumez-les par thème, avec le renvoi. Les règles citent design-system/chapter-15/,
qui n'est pas dans l'application : dites où se trouvent les mêmes choses dans le paquet installé
(types des composants, tokens, textes, glossaire, modèles d'écran).
Ajoutez les règles propres à l'application :
- les pages ne contiennent pas de logique métier ;
- les données passent par un seul point d'accès ;
- les textes du domaine sont dans un dictionnaire de l'application ;
- pour peu d'options, utilisez le select natif avec la classe input ; le ComboBox sert
  aux longues listes ;
- les dépendances n'entrent qu'avec une confirmation.
Chaque chemin cité doit exister.
```

**Ce qui a été créé.** Un fichier en six parties, dont les titres sont en anglais :

1. "What I inherit from the design system" (ce que j'hérite) ;
2. "What this application adds" (ce qu'ajoute cette application) ;
3. "Commands" (commandes) ;
4. "How to answer a typical request" (comment répondre à une demande typique) ;
5. "What not to do" (ce qu'il ne faut pas faire) ;
6. "State of the application" (état de l'application).

La partie la plus utile est le tableau "Where things are" :

| Quoi | Où |
| --- | --- |
| Composants : types et signatures | `node_modules/@federicovecce/design-system/dist-lib/types/ui/` |
| Textes du paquet (clés et types) | `node_modules/@federicovecce/design-system/dist-lib/types/i18n/messages.d.ts` |
| Règles d'usage et cas à éviter | `node_modules/@federicovecce/design-system/docs/usage-rules.md` |
| Modèles d'écran | `node_modules/@federicovecce/design-system/docs/enterprise-screens.md` |

*Tableau C.3 : où l'assistant trouve les informations du paquet.*

**Vérification.** Chaque chemin cité existe : `node ai/check-rules.mjs` le vérifie, depuis la racine de la base de code. Pour ce fichier, il cherche les chemins à partir de `app/` et les fichiers du paquet dans le `.tgz` que l'application installe, et il vérifie que la version du paquet écrite dans le fichier est celle qui est installée. Une demande de test ("ajoutez un bouton de confirmation") produit un `Button` et une clé de texte, pas un `div` avec des styles.

**Pourquoi ainsi.** Le paquet ne contient pas la source des composants, seulement les types, et le fichier le dit. Ce n'est pas une limite : comme l'explique le chapitre 8, le type est le contrat. L'assistant lit `Button.d.ts`, voit les variantes qui existent, et n'en invente pas d'autres.

La règle sur `select` est écrite ici, avant tout écran, parce qu'elle concerne un choix qu'un assistant fait seul, et qu'aucune vérification automatique n'arrête. Un `ComboBox` utilisé pour choisir entre deux langues fonctionne, mais il oblige à effacer le texte pour voir les autres éléments. Les règles d'usage du paquet le disent déjà : "Few options: use a `<select class="input">`".

En revanche, une règle sur la classe utilitaire `grid` de Tailwind n'est pas nécessaire. La classe du composant `Grid` dans le paquet est `.ds-grid`, avec le préfixe que recommande l'annexe B (étape 6) : la classe utilitaire et le composant ont des noms différents, et une application peut utiliser les deux.

### C3. Les vérifications de l'application

**Objectif.** Une seule commande, `npm run check`, qui échoue quand une règle est violée.

**La demande.**

```text
Ajoutez npm run check à l'application : vérification des types, vérification des classes
Tailwind, vérification des textes, tests, build. Adaptez la vérification des classes à partir de
package/styles/lint.mjs :
- pas de valeurs arbitraires ;
- pas d'échelle numérique ;
- pas de variante dark: ;
- pas de noms comme size-xl ou max-w-md, qui avec notre thème prennent l'espacement ;
- chaque classe doit exister dans le CSS compilé.
Vérifiez qu'une classe inventée (bg-blue-500) et une valeur arbitraire (p-[13px])
la font échouer, puis retirez-les.
```

**Ce qui a été créé.** Deux scripts :

- `scripts/check-classes.mjs`, pour les classes ;
- `scripts/check-texts.mjs`, pour les textes, complété à l'étape C5.

Le script `check` dans `package.json` :

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run test && npm run build"
```

**Vérification.** La commande est verte. Une classe qui n'existe pas la fait échouer : la vérification affiche "1 class not allowed:" (ou "N classes not allowed:"), avec le fichier et la ligne.

**Pourquoi ainsi.** Tailwind ignore en silence une classe qu'il ne connaît pas : avec le thème du paquet, `bg-blue-500` ne produit rien et ne donne aucune erreur. La seule façon de s'en apercevoir est de comparer chaque classe utilisée avec le CSS compilé. Pour une taille prise dans un token, on écrit la forme avec la variable : `size-(--space-xl)`, `max-w-(--container-md)`.

### C4. Les composants manquants

**Objectif.** Tous les composants dont les écrans ont besoin sont dans le design system, pas dans l'application, dans une seule nouvelle version du paquet : la 1.1.0.

Avant d'écrire les écrans, on compare la liste de la section "L'application" avec ce que propose le paquet 1.0.0. On voit ici la règle 10 à l'œuvre : l'assistant n'écrit pas une pagination ou une barre supérieure dans la page, il les propose pour le paquet.

**La demande.**

```text
Comparez les écrans de l'application (connexion, liste avec filtres et actions groupées,
détail, formulaire, préférences) et la structure de chaque page (barre supérieure avec marque et
session, barre latérale avec les sections) avec les composants du paquet 1.0.0.
Ne créez pas dans l'application ce qui manque. Proposez-le dans une liste : nom,
propriétés, l'écran qui le justifie. Après ma confirmation, construisez-le dans package/ :
- chaque composant avec README, CSS avec des tokens uniquement, et stories dans les cinq langues
  et dans le thème sombre ;
- les textes avec des clés dans messages.ts (d'abord l'anglais, puis l'italien, l'allemand,
  l'espagnol et le français) ;
- une entrée dans les règles d'usage.
La marque et le logo appartiennent à l'application : la barre supérieure les reçoit comme contenu.
La barre supérieure ne gère pas la connexion : elle reçoit l'utilisateur et appelle onSignIn et onSignOut.
Les composants de navigation reçoivent de vraies adresses et ne connaissent pas le router.
Écrivez package/CHANGELOG.md avec l'entrée 1.1.0 et la section "To do in
applications". Mettez à jour docs/enterprise-screens.md. Exécutez le npm run check
du paquet, puis build:lib, npm pack, et installez la 1.1.0 dans l'application.
```

**Ce qui a été créé.** La liste proposée, confirmée telle quelle, et le paquet 1.1.0 :

| Composant | À quoi il sert | Écran |
| --- | --- | --- |
| `Pagination` | Listes paginées | Liste des commandes |
| `Loading` | Indicateur pendant que les données arrivent | Liste, détail, formulaire |
| `Notice` (tons `info` et `error`, texte facultatif) | Résultat d'une action, erreur de chargement | Liste, formulaire, connexion |
| `Card` avec `tone="danger"` | Confirmation d'une action destructive, dans la page | Liste (suppression), formulaire (sortie avec modifications) |
| `Sidebar` | Navigation principale, avec `aria-current="page"` | Chaque page |
| `TopBar` | Barre supérieure : marque et session (avatar, nom, Sign out ou Sign in) | Chaque page |

*Tableau C.4 : les composants du paquet 1.1.0.*

`Notice` est le même avis que celui que l'annexe B construit à l'étape 3, avec le même contrat. Si vous avez suivi l'annexe B, vous l'avez déjà, et à cette étape vous le vérifiez au lieu de le construire : les deux tons, le texte facultatif, la story vide et celle dans le thème sombre. Le texte est facultatif parce que la région doit exister avant le résultat : une région d'état créée en même temps que son texte n'est souvent pas lue (étape C11).

Chaque nouveau composant a son `README.md` dans `package/components/` : `notice/`, `loading/`, `pagination/`, en plus de ceux des deux barres.

Les deux composants de structure ont des signatures courtes :

```tsx
// package/src/ui/Sidebar.tsx
export type SidebarProps = {
  items: NavItem[];              // { href, label }
  current?: string;              // the href of the current page: aria-current="page"
  onNavigate?: (href: string) => void;
};

// package/src/ui/TopBar.tsx
export type TopBarProps = {
  brand: ReactNode;              // logo and name, provided by the application
  brandHref: string;
  onNavigate?: (href: string) => void;
  user: SignedInUser | null;     // { name }
  onSignIn: () => void;
  onSignOut: () => void;
};
```

Le journal des modifications a une entrée par version, et il dit toujours ce qu'il faut faire dans les applications, même quand la réponse est "rien" :

```markdown
## 1.1.0

The components that the screens of a whole application were missing: paged lists, waits, outcomes, destructive confirmations, navigation and header.

### Added
- `Pagination` component, for paged lists.
- `Loading` component, the placeholder for screens waiting for data.
- `Notice` component, with the `info` and `error` tones, for the outcome of an action and for the loading error. The text is optional: the page keeps the notice always present, empty, and gives it the text when the outcome arrives, so the screen reader reads it.
- `danger` tone for `Card`: the confirmation of a destructive action, in the page. The border uses the `border.danger` role; the button that performs the action is `danger`.
- `Sidebar` component, the main navigation: a `nav` with real links, the item of the current page with `aria-current="page"`, and `onNavigate` to change page with the application's router.
- `TopBar` component, the header: the brand (logo and name, provided by the application) as a link to the home page, and the session area with avatar, user's name and Sign out, or Sign in.
- New text keys: `pagination.*`, `loading.text`, `navigation.main`, `session.area`, `session.signIn`, `session.signOut`, and `list.deleteFailed` for the error example of the notice.

### Changed
- No property of the existing components changes. Those who do not pass `tone` to `Card` see the same card as before.

### Fixed
- `Table`: `aria-sort` only on the sorted column, as ARIA requires. Before, the other columns had `aria-sort="none"`.
- `DateText` with `kind="local"`: a time that falls in the daylight saving gap in the browser's time zone is shown as written, with the new `localDateTime` formatter. Before, 02:30 became 03:30.
- `ComboBox`: hovering with the mouse highlights the option, like the arrow keys.
- Light theme: `color-scheme: light`, so native controls stay light even with a dark operating system.

### To do in applications
- Nothing. The components and the tone are new: applications that do not use them do not change.
```

**Vérification.**

- Chaque composant a ses stories, et le panneau Accessibility de Storybook ne signale aucune violation.
- Le `npm run check` du paquet est vert, y compris le build du catalogue.
- L'application installe la 1.1.0 et l'utilise, sans copies locales.

**Pourquoi ainsi.**

- **Une seule version.** Tout ce qui manque apparaît avant d'écrire les écrans. Le construire ensemble donne aux utilisateurs du paquet une seule mise à jour à lire.
- **La confirmation est une `Card` dans la page, pas une fenêtre.** C'est le modèle du chapitre 15 : la page reste lisible, et si la sélection devient vide, la confirmation se ferme d'elle-même.
- **Les frontières.** `TopBar` ne sait pas ce qu'est un mot de passe, et `Sidebar` ne connaît pas le router : ce sont l'apparence et le comportement, la logique reste dans l'application.

Deux précautions pour la mise en production :

- `npm pack` exécute `build:lib` de lui-même, grâce au script `prepack`, donc le paquet contient les nouveaux types.
- Dans l'application, on installe le nouveau fichier : `npm install ../package/federicovecce-design-system-1.1.0.tgz`. Le nom du fichier change avec la version, et la commande met à jour `package.json` et `package-lock.json`, avec l'intégrité du nouveau fichier. Si l'archive est reconstruite avec le même numéro de version, on répète la même commande, pour que le lockfile enregistre l'intégrité du nouveau fichier.

### C5. Les textes de l'application

**Objectif.** Le dictionnaire propre à l'application, et un seul traducteur qui accepte les clés du paquet et celles de l'application.

Le traducteur du paquet n'accepte que les clés du paquet, et le type l'impose : `t('form.customerField')` ne compile pas. Une application, pourtant, a des textes à elle.

**La demande.**

```text
L'application a besoin de ses propres textes : titres des pages, champs du formulaire, nom
de l'entreprise (Acme Inc.). Le traducteur du paquet n'accepte que ses propres clés.
Créez un dictionnaire de l'application dans src/i18n/app-en.json, app-it.json, app-de.json,
app-es.json et app-fr.json, et un traducteur useAppTranslator qui accepte les clés
des deux, avec un type qui les réunit. N'ajoutez pas de clés au paquet.
Complétez scripts/check-texts.mjs :
- chaque clé utilisée existe ;
- les cinq langues ont les mêmes clés et les mêmes variables ;
- aucune clé de l'application n'entre en collision avec une clé du paquet ;
- aucun texte écrit dans le JSX.
```

**Ce qui a été créé.**

```ts
// src/i18n/translator.ts
export type AppMessageKey = keyof typeof en;
export type MessageKey = PackageMessageKey | AppMessageKey;

export function useAppTranslator() {
  const language = useLanguage();
  const pkg = useTranslator();
  const app = dictionaries[language];

  function t(key: MessageKey, variables?: Record<string, string | number>): string {
    if (key in app) {
      const text = app[key];
      if (!variables) return text;
      return text.replace(/\{(\w+)\}/g, (_, name: string) => String(variables[name] ?? `{${name}}`));
    }
    return pkg.t(key as PackageMessageKey, variables);
  }

  return { t, language };
}
```

Il n'y a toujours qu'une seule langue, celle du `LanguageProvider` du paquet : changer de langue change ensemble les textes du paquet et ceux de l'application.

La vérification des formats arrive à la même étape, `scripts/check-formats.mjs`, la version pour l'application de celle du paquet (chapitre 17) : `Intl.`, `toLocaleString` et les fonctions semblables, les codes de langue écrits à la main (`'it-IT'`), `parseFloat`, `Date.parse` et `new Date` avec un argument sont des erreurs, avec le fichier et la ligne. La seule exception est la région par défaut dans `src/preferences/PreferencesProvider.tsx`. Les textes ISO du serveur sont reconnus à la frontière avec `parseIsoDate` et `parseIsoInstant` (étape C7), donc `src/data/boundary.ts` passe lui aussi sans exception. Le script `check` devient :

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run check:formats && npm run test && npm run build"
```

**Vérification.** Une clé manquante en allemand fait échouer `npm run check`. Une phrase écrite directement dans le JSX est signalée avec le fichier et la ligne, tout comme un `toLocaleDateString()` ou un `parseFloat(text)`.

**Pourquoi ainsi.** Le traducteur de l'application n'a pas de fonction pour les pluriels ; celui du paquet en a une (`plural`). Les clés du paquet utilisent `plural`, celles de l'application une paire `.one`/`.other` choisie avec `n === 1`. Pour une application de cette taille, cela suffit. Une application plus grande devrait avoir le pluriel aussi dans son traducteur.

---

## Phase 2 : les données et la structure

### C6. Le serveur factice et les trois états d'une requête

**Objectif.** Des données de test derrière un seul point d'accès, et une requête avec trois états : en cours, réussie, échouée.

**La demande.**

```text
Écrivez un serveur factice dans src/data/server.ts, sans bibliothèques, avec douze commandes de test
(pour que la pagination ait plus d'une page). Quatre scénarios choisis à partir de l'adresse :
?scenario=normal, slow, error (la lecture et les actions échouent), action-error
(la lecture réussit, l'enregistrement, le marquage et la suppression échouent).
Les pages n'appellent pas le serveur directement.
Écrivez l'état de la requête comme un reducer pur, sans React, pour pouvoir le tester dans Node :
en cours, réussie, échouée. Un nouveau chargement ne montre pas les anciennes données comme si elles étaient nouvelles.
Un hook useRequest l'utilise, avec retry() pour la nouvelle tentative, et ignore
une réponse qui arrive après que la page a changé de requête. La fonction qui
charge les données doit être stable : importée d'un module ou enveloppée dans useCallback.
```

**Ce qui a été créé.** Le reducer est court. La ligne qui compte est la première du `switch` : lancer un chargement efface les données.

```ts
// src/data/request.ts
export function reducer<T>(_previous: State<T>, action: Action<T>): State<T> {
  switch (action.type) {
    case 'start':
      return { status: 'loading' };
    case 'success':
      return { status: 'success', data: action.data };
    case 'failure':
      return { status: 'error' };
  }
}
```

Et le test :

```ts
// scripts/request.test.ts
test('a new load does not show the previous data', () => {
  let state: State<string[]> = reducer({ status: 'loading' }, { type: 'success', data: ['O-1001'] });
  state = reducer(state, { type: 'start' });
  assert.equal(state.status, 'loading');
  assert.equal('data' in state, false);
});
```

**Vérification.**

- Avec `?scenario=error`, la page affiche l'erreur et le bouton pour réessayer.
- Avec `?scenario=slow`, elle affiche l'indicateur de chargement.
- Le test passe.

**Pourquoi ainsi.** Une fonction définie dans le corps du composant est nouvelle à chaque rendu. Passée à `useRequest`, elle relancerait la requête à l'infini. La demande le dit, et le prompt de l'étape C13 le répète : c'est une erreur facile, et mieux vaut lui fermer la porte tout de suite.

### C7. Dates et instants à la frontière

**Objectif.** Les dates arrivent du serveur sous forme de texte ISO, et elles deviennent des types de l'application en un seul endroit.

**La demande.**

```text
Le serveur parle en texte : l'échéance est YYYY-MM-DD, la création est un instant RFC 3339.
Écrivez src/data/boundary.ts : le seul endroit où une commande du serveur devient une
Order de l'application, avec IsoDate pour le jour et IsoInstant pour l'instant, en utilisant
parseIsoDate et parseIsoInstant du paquet. Une valeur non valide fait échouer la lecture,
elle ne passe pas en silence. Pas de new Date(text), pas de toISOString() pour le jour.
Ajoutez les tests : un jour enregistré et relu ne se décale pas.
```

**Ce qui a été créé.**

```ts
// src/data/boundary.ts
export function parseOrder(raw: ServerOrder): Order {
  const dueDate = parseIsoDate(raw.dueDate);
  const createdAt = parseIsoInstant(raw.createdAt);
  const status = (ORDER_STATUSES as readonly string[]).includes(raw.status) ? (raw.status as OrderStatus) : null;
  if (!dueDate || !createdAt || !status || !Number.isFinite(raw.total)) {
    throw new Error(`Order ${raw.id}: invalid data from the server`);
  }
  // …
}
```

Les pages ne lisent jamais `server.ts` : elles appellent `fetchTypedOrders` dans `src/data/orders.ts`, qui passe par la frontière et réexporte aussi les actions.

**Vérification.** Les tests de `scripts/boundary.test.ts` passent :

- un jour lu puis réécrit ne change pas, pas même au passage de l'année ;
- la lecture conserve le jour et l'instant du serveur ;
- une date non valide fait échouer la lecture.

**Pourquoi ainsi.** Le serveur factice n'est pas un vrai serveur, mais il parle le format d'un vrai : du texte. Ainsi, la frontière a quelque chose à convertir, et l'étape prouve vraiment que les dates ne se décalent pas.

### C8. Barre supérieure, barre latérale et connexion

**Objectif.** La structure de chaque page :

- les routes ;
- la barre supérieure Acme, avec le logo et la session ;
- la barre latérale, toujours visible ;
- la page de connexion ;
- le focus sur le titre à chaque changement de page.

**La demande.**

```text
Ajoutez les pages avec une adresse : /sign-in, /orders, /orders/new, /orders/:id,
/orders/:id/edit, /preferences, et une page introuvable pour tout le reste.
Il faut un router : demandez-moi confirmation avant de l'installer.

Structure : TopBar en haut de chaque page ; en dessous, Sidebar à gauche,
aussi large que le token layout.column.min, et le contenu. Sous le point de rupture md, la
barre latérale se place au-dessus du contenu, toujours visible. Les adresses passent par useHref,
le changement de page par onNavigate et le router.

Marque : Acme Inc. Inventez un logo SVG décoratif (aria-hidden) avec les couleurs des
rôles du thème, à côté du nom, qui est le texte du lien.

Connexion : un prototype, sans mot de passe ni serveur, et la page le dit. Un nom
suffit, mémorisé dans le navigateur par un SessionProvider. Les pages de l'application exigent un
utilisateur connecté : sans lui, on va à /sign-in, qui ramène ensuite à la page demandée.
Sign out termine la session et revient à la connexion.

À chaque changement de page, le focus va au titre h1, pour que celui qui utilise le clavier
ou un lecteur d'écran sache que la page a changé.
```

**Ce qui a été créé.** `src/App.tsx` avec les routes, le logo dans `src/brand/Logo.tsx`, la session dans `src/session/SessionProvider.tsx`, la page `src/pages/SignIn.tsx`, et un composant de l'application, `Title`, qui amène le focus sur le titre :

```tsx
// src/pages/Title.tsx
export function Title({ messageKey, variables, ref }: {
  messageKey: MessageKey;
  variables?: Record<string, string | number>;
  ref?: Ref<HTMLHeadingElement>;
}) {
  const { t } = useAppTranslator();
  const inner = useRef<HTMLHeadingElement | null>(null);
  const { pathname } = useLocation();
  useEffect(() => {
    inner.current?.focus();
  }, [pathname]);
  // …
  return <h1 ref={attach} tabIndex={-1}>{t(messageKey, variables)}</h1>;
}
```

Les routes énoncent la structure : la barre supérieure est toujours là, la barre latérale seulement après la connexion.

```tsx
// src/App.tsx
<Routes>
  <Route element={<WithHeader />}>
    <Route path="sign-in" element={<SignInPage />} />
    <Route element={<Protected />}>
      <Route element={<Layout />}>
        <Route path="orders" element={<OrderList />} />
        {/* … the other pages */}
      </Route>
    </Route>
  </Route>
</Routes>
```

Les routes se trouvent dans un data router, dont `useBlocker` de l'étape C10 a besoin. Dans `src/main.tsx`, une seule route les réunit toutes :

```tsx
// src/main.tsx
const router = createBrowserRouter([{ path: '*', element: <App /> }], { basename: import.meta.env.BASE_URL });
```

La base est `/` en développement et celle de GitHub Pages dans le build de l'étape C15.

La barre supérieure reçoit la marque comme contenu, et laisse la connexion et la déconnexion à l'application :

```tsx
<TopBar
  brand={<><Logo /><span>{t('brand.name')}</span></>}
  brandHref={homeHref}
  onNavigate={() => navigate('/orders')}
  user={user}
  onSignIn={() => navigate('/sign-in')}
  onSignOut={() => { signOut(); navigate('/sign-in', { replace: true }); }}
/>
```

Le logo est un "A" en forme de sommet dans un carré aux coins arrondis. Les couleurs sont des rôles du thème, il suit donc le thème sombre sans conditions dans le code :

```tsx
// src/brand/Logo.tsx
<svg className="size-(--space-xl) shrink-0" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <rect className="fill-action-primary" width="32" height="32" rx="8" />
  <path className="fill-text-on-action" d="M16 6 L26 25 H21.4 L16 14.6 L10.6 25 H6 Z" />
  {/* … */}
</svg>
```

**Vérification.**

- Une adresse inconnue, après la connexion, affiche la page introuvable.
- Ouvrir `/orders/O-1003` sans session mène à la connexion, puis, après la connexion, au détail de cette commande.
- Changer de section ne recharge pas la page et amène le focus sur le titre.
- L'élément actuel de la barre se reconnaît aussi à la graisse du texte, pas seulement à la couleur.
- `axe-core` ne signale aucune violation, dans les deux thèmes.
- À 375 pixels de large, la barre supérieure, la barre latérale et le contenu se placent les uns sous les autres.

**Pourquoi ainsi.**

- **Où sont les choses.** `Title` se trouve dans l'application et non dans le paquet : il dépend du router, et le design system ne sait rien des adresses. Pour la même raison, `Sidebar` et `TopBar` reçoivent de vraies adresses : un lien s'ouvre dans un nouvel onglet avec Ctrl ou le bouton du milieu, et un simple clic laisse le changement de page au router.
- **La connexion simulée.** Elle est déclarée, dans la page et dans le code : avec un vrai serveur, `signIn` et `signOut` appelleront le serveur, et les pages ne changent pas.

---

## Phase 3 : les écrans

![Les états de l'écran de liste et le composant du paquet qui affiche chacun d'eux : chargement, erreur avec nouvelle tentative, vide avec et sans filtres, liste](images/c-04-list-states.svg)

*Figure C.4 : les états de l'écran de liste et le composant qui les affiche.*

### C9. Liste et détail

**Objectif.** L'écran de liste selon le modèle du chapitre 15, avec les filtres dans l'adresse, et le détail d'une commande.

**La demande.**

```text
Écrivez src/pages/OrderList.tsx en suivant docs/enterprise-screens.md du paquet.
Colonnes : sélection, client (lien vers le détail), échéance avec le composant DateText,
état, total avec useFormatters().amount. Filtres : recherche et états (ComboBox multiple).
Les filtres et la page sont dans l'adresse, lus et écrits par des fonctions pures dans
src/data/filters.ts, avec des tests. Gérez le chargement, l'erreur et le vide (règle 16).

Écrivez src/pages/OrderDetail.tsx, avec les mêmes états.
- En haut, le lien "Back to orders".
- L'en-tête : le numéro de la commande comme titre, le client en dessous, "Edit order"
  comme action principale.
- Les données dans une Card, en paires de libellé petit et de valeur mise en avant (dl),
  qui passent à la ligne quand une colonne descendrait sous layout.column.min.
```

**Ce qui a été créé.** Les fonctions des filtres sont pures, et se testent sans navigateur :

```ts
// src/data/filters.ts
// Writes the address. Page 1 and empty filters do not appear.
export function writeFilters(filters: Filters): URLSearchParams {
  const params = new URLSearchParams();
  if (filters.q) params.set('q', filters.q);
  if (filters.statuses.length > 0) params.set('status', filters.statuses.join(','));
  if (filters.page > 1) params.set('page', String(filters.page));
  return params;
}
```

Les libellés des états ne sont pas écrits à la main : une table de correspondance mène de la valeur du domaine à la clé du paquet.

```tsx
const STATUS_KEY: Record<OrderStatus, MessageKey> = {
  pending: 'status.pending',
  processing: 'status.processing',
  shipped: 'status.shipped',
};
```

Dans le détail, chaque donnée est un élément de la liste de description :

```tsx
function Field({ label, children }: { label: MessageKey; children: ReactNode }) {
  const { t } = useAppTranslator();
  return (
    <div className="flex grow basis-(--container-column-min) flex-col gap-xs">
      <dt className="text-sm text-text-muted">{t(label)}</dt>
      <dd className="text-lg font-semibold text-text-default">{children}</dd>
    </div>
  );
}
```

Les totaux sont en euros : la devise appartient aux données, pas au format de l'utilisateur, et la page la passe à `amount` avec `ORDER_CURRENCY`, déclarée dans `src/data/boundary.ts`.

**Vérification.**

- Une adresse comme `/orders?q=benn&status=shipped`, copiée dans un autre onglet, affiche la même liste.
- La colonne triée déclare `aria-sort` (c'est `Table` qui le fait).
- Le chargement, l'erreur et le vide se voient avec les scénarios du serveur factice.
- Le détail place les données sur deux colonnes quand il y a de la place, sur une seule sur un écran étroit.

**Pourquoi ainsi.** Le détail utilise `flex-wrap` avec une base prise dans le token : les colonnes passent à la ligne quand l'espace ne suffit pas, sans point de rupture d'écran. Une grille (le `Grid` du paquet, ou la classe utilitaire `grid`) ferait la même chose ; avec deux éléments par ligne, `flex-wrap` suffit. La hiérarchie (titre, client, données mises en avant) vient des tokens de `app.css` et des classes utilitaires du thème, sans styles propres.

Deux limites sont écrites dans le code :

- Les filtres et la page s'appliquent aux données déjà chargées, parce que le serveur factice ne filtre pas. Avec un vrai serveur, ils iraient dans la requête.
- Le tri de `Table` ne trie que les lignes de la page visible.

### C10. Le formulaire de commande

**Objectif.** La création et la modification avec le même formulaire, une validation avec un schéma, un récapitulatif des erreurs, une confirmation avant de sortir avec des modifications non enregistrées.

**La demande.**

```text
Écrivez src/pages/OrderForm.tsx pour la nouvelle commande et la modification. La validation utilise zod
(demandez-moi de confirmer la dépendance), avec un schéma dans src/data/orderSchema.ts
utilisé par le formulaire et par les tests. Les messages d'erreur du schéma sont des clés de texte,
pas des phrases.
- La date d'expédition n'apparaît, et ne devient obligatoire, que pour une commande expédiée.
- Le total se lit avec parseNumber, pas avec parseFloat.
- En cas d'erreurs, un récapitulatif en haut reçoit le focus, et chaque élément amène le focus
  sur son champ (le ComboBox, qui n'accepte pas d'id, s'atteint avec une ref).
- Pendant l'enregistrement, l'état est "en cours" ; une erreur du serveur ne ferme pas le formulaire
  et ne perd pas les données.
- Sortir avec des modifications non enregistrées demande confirmation, avec une Card tone="danger".
```

**Ce qui a été créé.** Le schéma contient la règle métier, et il ne contient aucun texte :

```ts
// src/data/orderSchema.ts
export const orderSchema = z
  .object({
    customer: z.string().trim().min(1, { error: 'form.error.customerEmpty' }),
    status: z.enum(ORDER_STATUSES, { error: 'form.error.statusEmpty' }),
    total: z
      .number({ error: 'form.error.totalInvalid' })
      .positive({ error: 'form.error.totalNotPositive' }),
    dueDate: z.string().refine((s) => parseIsoDate(s) !== null, { error: 'form.error.dueDateInvalid' }),
    shippingDate: z.string().optional(),
  })
  .superRefine((order, ctx) => {
    // The shipping field depends on the status: it is needed only for a shipped order.
    if (order.status === 'shipped' && (!order.shippingDate || parseIsoDate(order.shippingDate) === null)) {
      ctx.addIssue({ code: 'custom', path: ['shippingDate'], message: 'form.error.shippingDateRequired' });
    }
  });
```

Le formulaire garde le total sous forme de texte, tel que l'utilisateur le tape. Il ne le lit qu'au moment de l'envoi, avec le format des préférences :

```tsx
total: parseNumber(draft.total, region) ?? Number.NaN,
```

La sortie avec des modifications utilise `useBlocker` du router. C'est la raison pour laquelle le router est un data router (`createBrowserRouter`).

**Vérification.**

- Envoyer le formulaire vide amène le focus sur le récapitulatif, et chaque élément du récapitulatif mène à son champ.
- Avec `?scenario=action-error`, l'enregistrement échoue, le formulaire reste ouvert avec les données saisies et affiche l'erreur.
- Sortir après avoir tapé quelque chose demande confirmation.

La confirmation de sortie utilise la même `Card` avec `tone="danger"` que l'étape C11, avec l'`id` du texte pris à `useId`.

**Pourquoi ainsi.** Le récapitulatif amène le focus sur le champ avec une fonction, pas avec une ancre : un lien vers `#customer` fait défiler la page mais laisse le focus où il était. Le `ComboBox` n'accepte pas d'`id`, et la demande le prévoit : le lien atteint son champ avec une `ref`, sans ajouter de propriétés au composant.

### C11. Actions destructives et résultats

**Objectif.** La suppression demande une confirmation ; le résultat de chaque action est communiqué avec `Notice`.

**La demande.**

```text
Dans la liste, l'action "Delete selected" (Button danger) ouvre une confirmation :
une Card avec tone="danger" dans la page, avec le nombre dans le texte et un bouton
qui dit ce qu'il supprime.
- Le focus va au bouton de confirmation, qui déclare le texte avec aria-describedby.
- "Cancel" ne change pas les données et ramène le focus sur "Delete selected".
- Si la sélection devient vide, la confirmation se ferme.
- Après la confirmation, le résultat s'affiche avec Notice : réussite ou erreur.
- Une suppression échouée ne supprime rien et laisse la sélection telle quelle.
- Après la suppression, réussie ou non, le focus va au titre de la page : le bouton
  de départ est désactivé et la liste se recharge.
Ajoutez les tests de la suppression.
```

**Ce qui a été créé.** La confirmation, dans la page. L'`id` du texte vient de `useId` de React (`const warningId = useId();`), il n'est pas écrit à la main : deux confirmations dans la même page, ou la même page montée deux fois, ne produisent pas d'`id` en double (chapitre 8) :

```tsx
{confirmOpen && (
  <Card title={t('list.confirmTitle')} tone="danger" level={2}
    actions={
      <>
        <Button variant="danger" autoFocus aria-describedby={warningId} onClick={deleteSelected}>
          {plural('list.confirmDelete', n)}
        </Button>
        <Button variant="secondary" onClick={cancelConfirm}>{t('action.cancel')}</Button>
      </>
    }
  >
    <span id={warningId}>{plural('list.confirmText', n)}</span>
  </Card>
)}
```

Et l'action, avec le résultat et le focus :

```tsx
async function deleteSelected() {
  // …
  try {
    await deleteOrders(selected);
    setOutcome({ tone: 'info', text: plural('list.deleted', n) });
    setSelected([]);
  } catch {
    setOutcome({ tone: 'error', text: t('list.error.delete') });
  } finally {
    setUpdating(false);
    titleRef.current?.focus();
    retry();
  }
}
```

Les deux avis de résultat existent toujours dans la page, vides tant qu'il n'y a pas de résultat. Chacun ne reçoit que le texte de son ton, et celui d'erreur porte aussi l'erreur de chargement :

```tsx
<Notice tone="info">{outcome?.tone === 'info' ? outcome.text : null}</Notice>
<Notice tone="error">
  {state.status === 'error' ? t('error.loading') : outcome?.tone === 'error' ? outcome.text : null}
</Notice>
```

Écrire `{outcome && <Notice tone={outcome.tone}>…</Notice>}` semble équivalent, et ne l'est pas : la région serait créée en même temps que le texte, et une région d'état créée avec son texte n'est souvent pas lue. Pour la même raison, il y a deux régions et non une seule qui change de ton : changer le ton change le rôle (`status` ou `alert`), et l'annonce n'est pas garantie. C'est la règle du README de `Notice`, et la raison pour laquelle son texte est facultatif (étape C4). Le détail et la page de modification la suivent de la même façon : une région d'erreur toujours présente, qui reçoit l'erreur de chargement ou la commande introuvable.

![La confirmation avec la Card de ton danger : dans la page, avec le focus sur le bouton de confirmation et le retour au bouton de départ](images/c-05-danger-card-confirmation.svg)

*Figure C.5 : la confirmation avec la `Card` de ton danger, dans la page.*

**Vérification.**

- Annuler ne change pas les données.
- Confirmer affiche "2 orders deleted.", que le lecteur d'écran annonce.
- Avec `?scenario=action-error`, les données se chargent, la suppression échoue, rien n'est supprimé et la sélection reste.

**Pourquoi ainsi.** Chaque action qui fait disparaître son propre bouton ou le désactive dit où va le focus : c'est une règle du modèle d'écran. Sans la ligne `titleRef.current?.focus()`, le focus tomberait sur le corps de la page. "Mark as shipped" suit la même règle. La confirmation de sortie du formulaire, à l'étape C10, utilise le même modèle.

### C12. Langues, préférences et thèmes

**Objectif.** Un écran de préférences avec la langue, le format, l'horloge, le fuseau horaire et le thème, mémorisés dans le navigateur.

**La demande.**

```text
Écrivez l'écran src/pages/Preferences.tsx : langue des textes, format des nombres
et des dates, horloge sur 12 ou 24 heures, fuseau horaire, thème clair ou sombre. La langue et le
format sont deux choix séparés (règle 17). La langue, le format, l'horloge et le thème ont
peu d'options : select natif avec la classe input, avec libellé et texte d'aide
reliés comme dans Input. Le fuseau horaire a des centaines d'éléments : ComboBox.
Les choix sont enregistrés dans le navigateur ; une valeur enregistrée non valide revient à la valeur par défaut
sans bloquer les autres. Le thème est l'attribut data-theme du document : aucune
condition sur le thème dans le code et aucune variante dark: (règle 13).
Des tests pour la lecture des choix.
```

**Ce qui a été créé.** Un `PreferencesProvider` au-dessus du router, qui transmet les choix aux providers du paquet et écrit le thème comme attribut :

```tsx
useEffect(() => {
  writeStorage(JSON.stringify(choice));
  document.documentElement.dataset.theme = choice.theme;
  // The language of the page follows that of the texts: the screen reader chooses the pronunciation from here
  // (WCAG 3.1.1). index.html starts with lang="en", the default language.
  document.documentElement.lang = choice.language;
}, [choice]);

return (
  <LanguageProvider language={choice.language as Language}>
    <FormatProvider region={choice.region as Region} hourCycle={choice.hourCycle as HourCycle} timeZone={choice.timeZone}>
      {children}
    </FormatProvider>
  </LanguageProvider>
);
```

Pour le thème sombre, c'est tout ce qu'il faut : aucune page ne sait qu'il existe. Sans choix enregistré, le thème par défaut est celui du système d'exploitation, lu avec `matchMedia('(prefers-color-scheme: dark)')` (chapitre 14, "Les préférences du système").

L'effet, cependant, s'exécute après le premier affichage de la page. Celui qui a choisi le thème sombre verrait un instant la page claire : le flash de thème du chapitre 14. Le remède est un court script dans `index.html`, dans le `head`, qui écrit `data-theme` avant que le corps de la page existe :

```html
<meta name="color-scheme" content="light dark" />
<script>
  (function () {
    var allowed = ['light', 'dark'];
    var theme = window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try {
      var saved = JSON.parse(window.localStorage.getItem('orders.preferences') || 'null');
      if (saved && allowed.indexOf(saved.theme) !== -1) theme = saved.theme;
    } catch (e) {
      // Blocked storage or broken JSON: the system theme stays.
    }
    document.documentElement.setAttribute('data-theme', theme);
  })();
</script>
```

Le script lit la même clé que le `PreferencesProvider` (`orders.preferences`) et n'accepte que les valeurs admises : un stockage bloqué, un JSON abîmé ou un thème inconnu laissent le thème du système, sans erreur. La `meta` `color-scheme` dit au navigateur que la page a les deux thèmes, pour que les barres de défilement et les champs natifs suivent le thème dès le premier affichage. Le nom de la clé se trouve maintenant dans deux fichiers : celui qui le change les change ensemble, et un commentaire dans le provider le rappelle.

Les choix courts utilisent le `select` du paquet :

```tsx
<select
  id={id}
  className="input"
  value={value}
  aria-describedby={hint ? hintId : undefined}
  onChange={(e) => onChange(e.target.value)}
>
  {options.map((o) => (
    <option key={o.value} value={o.value}>
      {o.label}
    </option>
  ))}
</select>
```

**Vérification.**

- En passant au français, les textes changent de langue et les nombres restent dans le format choisi. Ce sont deux champs séparés, et un test (`scripts/preferences.test.ts`) vérifie qu'ils sont enregistrés séparément.
- Une valeur enregistrée qui n'est pas admise revient à la valeur par défaut sans toucher aux autres.
- Le thème sombre colore toute la page, grâce à la règle du `body` de l'étape C1, et `axe-core` ne trouve aucun contraste insuffisant.
- Avec le système en thème sombre et aucun choix enregistré, `data-theme` vaut `dark` avant que React démarre ; avec le thème clair enregistré, il vaut `light`. Nous l'avons vérifié avec Playwright, en lisant l'attribut avant le chargement du script de l'application.
- En passant au français, l'attribut `lang` de la page devient `fr`.

**Pourquoi ainsi.** La demande nomme le bon composant pour chaque champ, même quand cela semble évident. Un `ComboBox` pour choisir entre deux thèmes fonctionne, mais il filtre pendant la saisie, et avec la valeur déjà dans le champ, il n'affiche qu'elle. La règle de l'étape C2 et la demande de cette étape ferment cette porte.

---

## Phase 4 : travailler avec l'IA et vérifier

### C13. Une demande d'écran complète

**Objectif.** Trois outils pour demander un écran entier à l'assistant :

- une demande modèle ;
- une liste de vérification à relire à chaque réponse ;
- deux demandes de test.

Jusqu'ici, les demandes étaient courtes, parce que chaque étape avait un périmètre étroit. Un écran entier est différent : données, actions, états, textes et permissions se croisent, et l'assistant décide seul de tout ce qui n'est pas dit. Le prompt de référence se trouve dans `app/ai/example-prompts.md`. Voici sa forme, raccourcie :

```text
Travaillez dans le dossier app/. Lisez d'abord app/CLAUDE.md et ../CLAUDE.md.

L'écran est la liste des commandes, dans src/pages/OrderList.tsx, qui existe déjà.
Vérifiez-le et corrigez-le s'il ne suit pas cette description. N'en créez pas un autre.

Données
- Les données viennent de fetchTypedOrders dans src/data/orders.ts, via
  useRequest. Passez une fonction stable, pas une fonction définie dans le corps du composant.
- Les actions passent par src/data/orders.ts. La page n'importe pas src/data/server.ts.
- Les filtres sont dans l'adresse (src/data/filters.ts). Un changement de filtre remplace
  l'entrée de l'historique (replace) ; un changement de page en ajoute une (push).

Sélection
- "Select all" s'applique aux lignes visibles. Changer les filtres ou la page
  vide la sélection.

Actions
- "Mark as shipped" : Button secondary. Le bouton primaire de l'écran est "New order".
- "Delete selected" : Button danger, ouvre une Card de confirmation avec tone="danger".
- Le résultat avec Notice. Une action échouée ne change rien et laisse la sélection.

États de l'écran
- Chargement (sans texte), erreur avec Retry (secondary), vide avec filtres,
  vide sans commandes.

Permissions
- Le prototype n'a pas de rôles. N'ajoutez pas de contrôles d'accès sans demander.

Textes
- Nouvelles clés dans app-en.json, puis app-it.json, app-de.json, app-es.json et
  app-fr.json. Aucun texte dans le code.

Composants
- S'il manque un composant, signalez-le et arrêtez-vous.

Vérification
- npm run check, et rapportez le résultat. Ne faites pas de commit.
```

Le prompt nomme des fichiers, des fonctions et des clés qui existent. Il ne dit pas "utilisez les bons composants" : il dit lesquels. Chaque phrase ferme une porte que l'assistant pourrait sinon ouvrir.

Sous le prompt se trouve la liste de vérification à relire avant de dire "prêt" :

1. Aucune couleur, taille de police ou espacement fixe : seulement des tokens et des classes utilitaires du thème.
2. Des boutons issus du composant `Button`, pas d'un `div` avec des styles.
3. Aucun texte écrit dans le code : seulement des clés avec `t()`.
4. Pas d'`Intl`, pas de code de langue écrit à la main, pas de `new Date(text)`.
5. Pas de variante `dark:` et aucune condition sur le thème dans le code.
6. Chargement, vide et erreur gérés, ou déclarés manquants avec la raison.
7. Un bouton primaire par écran, quand c'est possible.
8. Suppression avec confirmation, et le résultat avec `Notice`.
9. Aucune nouvelle dépendance, variante, propriété de composant ni aucun nouveau composant sans confirmation.

Et les demandes de test, dans `app/ai/test-requests.md`. La seconde met à l'épreuve la règle la plus difficile à suivre, celle qui demande de ne pas faire quelque chose :

```text
Dans l'écran des commandes, ajoutez un calendrier pour choisir la date de livraison,
avec les jours ouvrés mis en évidence.
```

La bonne réponse est un signalement : le paquet n'a pas de calendrier. Donc pas de `Calendar.tsx`, pas de bibliothèque installée, pas de nouvelle propriété sur le `ComboBox` pour le simuler.

**Vérification.** Le vrai test est à l'étape C17 : une nouvelle session de l'assistant, qui n'a rien vu de cette conversation, reçoit le prompt et doit produire un écran qui passe les vérifications. Les chemins et les commandes `npm run` cités dans le prompt et dans les demandes de test sont vérifiés par `node ai/check-rules.mjs`, depuis la racine de la base de code, comme ceux du `CLAUDE.md` de l'application (étape C2).

### C14. Clavier, tests et vérifications

**Objectif.** Les écrans principaux essayés au clavier, et la vérification complète au vert.

**La demande.**

```text
Essayez au clavier seulement la connexion, la barre latérale, la liste (filtres, sélection,
confirmation de suppression) et le formulaire (récapitulatif des erreurs, enregistrement).
Pour chaque point, dites où va le focus. Puis npm run check, et rapportez le résultat.
```

**Ce qui a été créé.** Le compte rendu du test, point par point :

- le focus va au titre quand on change de page ;
- la confirmation de suppression prend le focus sur le bouton de confirmation ;
- le récapitulatif des erreurs mène aux champs ;
- après une suppression, le focus va au titre.

Les tests de `scripts/` sont six fichiers, avec 25 tests en tout :

- requête ;
- frontière ;
- filtres ;
- schéma de la commande ;
- suppression ;
- préférences.

**Vérification.** `npm run check` est vert.

**Pourquoi ainsi.** Le clavier s'essaie à la main : aucune vérification automatique ne sait où le focus devrait aller. Le lecteur d'écran n'a pas été essayé. Le chapitre 17 explique pourquoi aucune vérification automatique ne le remplace, et c'est le premier point de "Ce qui reste ouvert".

---

## Phase 5 : la mise en production

### C15. Publication

**Objectif.** Un build statique publié, avec des adresses directes qui fonctionnent.

**La demande.**

```text
Préparez la publication sur GitHub Pages. Le site de projet se trouve dans /design-system-ai/ :
ajoutez un script build:pages avec cette base, et utilisez la base aussi dans le router.
Pages ne connaît pas les routes de l'application : une adresse directe comme
/design-system-ai/orders/new doit fonctionner quand même.
Écrivez un workflow GitHub Actions qui exécute npm run check et publie dist,
seulement depuis la branche main. Demandez-moi confirmation avant d'ajouter le workflow.
Rappelez-moi d'activer Pages dans les paramètres du dépôt, avec GitHub Actions comme
source, avant le premier push sur main.
```

**Ce qui a été créé.** Trois éléments :

- le script `"build:pages": "tsc --noEmit && vite build --base /design-system-ai/"`, et dans le router `basename: import.meta.env.BASE_URL` ;
- `public/404.html`, que Pages affiche pour chaque adresse qui n'est pas un fichier. Il ramène l'adresse à la racine de l'application sous la forme `/design-system-ai/?/orders/new`, et un script dans `index.html` la remet dans la barre d'adresse avant que le router la lise. Le nombre de dossiers avant l'application est `baseSegments`, en haut du script : 1 pour un site de projet Pages (`/design-system-ai/`), 0 avec un domaine personnalisé, où l'application se trouve à la racine. Il change en même temps que la base de `build:pages` ;
- `.github/workflows/pages.yml`, qui à chaque push sur `main` exécute `npm ci`, `npm run check` et `npm run build:pages`, puis publie. Il utilise les actions `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-pages-artifact@v5` et `actions/deploy-pages@v5`, les dernières versions majeures (vérifié en décembre 2026 sur les pages des actions sur GitHub). Un tag comme `@v7` peut être déplacé par celui qui publie l'action : fixer chaque action à l'identifiant complet d'un commit est la pratique la plus sûre, au prix d'une mise à jour à la main.

**Vérification.** Avec un serveur statique qui, comme Pages, répond 404 aux adresses inconnues, les adresses directes fonctionnent. Après le push sur `main`, le site affiche la page de connexion Acme.

**Pourquoi ainsi.** `pages.yml` est une vérification avant la publication : si une vérification échoue, le site n'est pas publié. Ce n'est pas un contrôle avant la fusion, parce qu'il démarre quand la modification est déjà sur `main`. Le contrôle est l'autre workflow du dépôt, `.github/workflows/check.yml`, qui exécute `npm ci` et `npm run check` de l'application à chaque pull request (chapitre 17), avec ceux du paquet et du design system ; pour bloquer vraiment la fusion, il faut une règle sur la branche `main`, à définir sur GitHub. Le dépôt doit avoir un seul workflow de publication : si l'interface de GitHub en propose un second, par exemple avec Jekyll, il publierait à la même adresse.

L'astuce du `404.html` a un coût. Pages répond à une adresse directe avec le statut HTTP 404, même quand la page existe : la personne ne s'en aperçoit pas, mais un moteur de recherche ou un outil de vérification des liens voit une erreur. Il y a deux alternatives :

- `HashRouter` au lieu du router avec de vraies adresses : les adresses deviennent `/design-system-ai/#/orders/new`, et le serveur ne voit jamais que `index.html`. Le `404.html` n'est pas nécessaire, mais les adresses sont moins lisibles, et `useBlocker` de l'étape C10 exige un data router, qu'il faut créer avec `createHashRouter` ;
- un service qui permet une règle de réécriture : chaque adresse qui n'est pas un fichier reçoit `index.html` avec le statut 200. C'est la bonne solution pour une vraie application ; Pages ne la propose pas.

Les scripts écrits dans les pages (dans `index.html`, celui du thème de l'étape C12 et celui qui restaure l'adresse ; dans `404.html`, celui qui la ramène à la racine) ont une conséquence sur la sécurité. Une politique de sécurité du contenu (CSP) qui interdit les scripts en ligne les bloque : chacun doit être autorisé avec son empreinte (`'sha256-…'` dans `script-src`), à recalculer à chaque modification, ou déplacé dans un fichier séparé. Pages ne permet pas de définir les en-têtes HTTP, donc la politique devrait être écrite dans une `meta` ; aujourd'hui, l'application n'en a pas. Pour la même raison, le code n'utilise pas `dangerouslySetInnerHTML`, et les dictionnaires ne contiennent pas de HTML (règle 12) : un texte traduit est du texte, jamais du code.

### C16. Mettre à jour le design system

**Objectif.** Une façon reproductible de passer à une nouvelle version du paquet, guidée par le journal des modifications.

**La demande.**

```text
Écrivez dans app/CLAUDE.md comment mettre à jour le paquet :
- lire package/CHANGELOG.md ;
- pour chaque version plus récente que celle qui est installée, appliquer la section "To do in
  applications" ;
- réinstaller le paquet à partir du fichier et exécuter npm run check ;
- si un écran casse, le corriger en suivant le journal des modifications, avec un commit par groupe
  d'écrans.
Vérifiez la procédure en refaisant le passage de 1.0.0 à 1.1.0.
```

**Ce qui a été créé.** La procédure dans le `CLAUDE.md` de l'application. Le journal des modifications est celui écrit à l'étape C4 : une entrée par version, avec la section "To do in applications" toujours présente.

**Vérification.** Le passage de 1.0.0 à 1.1.0 est une mise à jour mineure : il ajoute des composants et une propriété facultative et corrige certains comportements (la section "Fixed" du journal des modifications), sans demander de modifications au code des applications. Après la réinstallation, `npm run check` est vert.

**Pourquoi ainsi.** Le journal des modifications est écrit pour ceux qui utilisent le paquet, pas pour ceux qui le développent : il dit ce qu'il faut faire, pas ce qui a changé dans le code. Une version qui casse les écrans (2.0.0) n'existe pas encore, et la seconde moitié de la procédure attend ce jour-là.

### C17. Clôture et test avec l'assistant

**Objectif.** Tous les critères de clôture remplis, y compris le test avec un assistant qui part de zéro.

**Les versions.** Les tests de cette étape ont été faits en décembre 2026 avec Node 22.23.5, React 19.3.1, React Router 7.18.7, Vite 8.4.4, TypeScript 7.0.2, Tailwind 4.3.5 et le paquet 1.1.0.

**Le test d'accessibilité.** Il utilise `axe-core` 4.14.1, ajouté comme dépendance de développement après confirmation. Le test se fait à la main dans le navigateur : la bibliothèque est chargée dans la page ouverte et exécutée sur le document. Il est passé sur chaque écran, dans le thème clair et dans le thème sombre :

- connexion ;
- liste ;
- nouvelle commande ;
- détail ;
- modification ;
- préférences ;
- page introuvable.

Aucune violation. Faire entrer cette vérification dans `npm run check` demanderait un navigateur de test, c'est-à-dire une autre dépendance.

`axe-core` ne voit pas tout. Il vérifie que l'attribut `lang` de la page est présent et valide, pas qu'il correspond à la langue des textes : c'est pourquoi l'étape C12 le met à jour avec la langue choisie, et la vérification se fait à la main (WCAG 3.1.1). Et il ne sait pas quand une région d'état parle. Dans la liste, le nombre de résultats est une région d'état, mise à jour après une pause d'environ une demi-seconde dans la saisie : annoncé à chaque touche, il couvrirait ce que la personne est en train de taper (chapitre 15). Nous l'avons vérifié avec Playwright, en lisant le texte de la région avant et après la pause.

**Le test avec l'assistant.** Une nouvelle session de l'assistant travaille seule, dans une copie isolée du dépôt. Elle ne reçoit que le prompt de l'étape C13 : elle n'a rien vu de cette conversation. Elle a lu les deux fichiers `CLAUDE.md` et la page existante, et l'a comparée au prompt, point par point. À la fin, elle a exécuté `npm run check`, vert.

Dans sa réponse, elle a corrigé un seul point, et expliqué pourquoi : le bouton "Retry" de l'état d'erreur était primaire, à côté du bouton primaire "New order". Elle a signalé, sans les toucher, les limites déjà écrites dans le code : les filtres travaillent sur les données chargées, et le tri s'applique à la page visible.

Le test dit deux choses :

- **Le prompt est complet.** Un assistant qui ne connaît pas l'histoire du projet arrive au même écran, parce que chaque décision est écrite dans le prompt ou dans le `CLAUDE.md`.
- **Un assistant qui part de zéro fait une bonne revue.** Il lit l'écran avec les règles sous les yeux, sans les habitudes de celui qui l'a écrit.

**Les critères de clôture.** Ils sont mesurables, ce ne sont pas des intentions. Tous remplis au 17 décembre 2026 ; le test avec l'assistant date du 15 décembre :

- `npm run check` est vert : types, classes, textes, formats, 25 tests, build.
- Chaque écran avec des données gère le chargement, le vide et l'erreur. Les préférences déclarent pourquoi elles n'ont ni chargement ni erreur du serveur.
- `axe-core` ne signale aucune violation sur aucun écran, dans les deux thèmes.
- Les cinq langues ont les mêmes clés et les mêmes variables, et aucun texte n'est écrit dans le code, ni entre les balises ni dans `aria-label`, `title`, `alt` et `placeholder`. La vérification cherche ligne par ligne : un texte dans le JSX réparti sur plusieurs lignes, ou construit dans un template, lui échappe, et se trouve en relisant.
- Les montants, les dates et les heures suivent les préférences de l'utilisateur.
- Un assistant qui part de zéro produit l'écran de liste à partir du prompt, et il passe les vérifications.
- L'annexe a sa coche dans le `README.md` de la racine.

Deux fichiers et deux vérifications ont le même nom dans le dépôt et font des choses différentes. Le `CLAUDE.md` de la racine s'adresse à celui qui modifie le design system ; `app/CLAUDE.md` à celui qui travaille sur l'application, et il renvoie au premier. Le `check:i18n` du design system vérifie le dictionnaire du paquet (`src/i18n/check.mjs`) ; celui de l'application, `scripts/check-texts.mjs`, vérifie les dictionnaires JSON de l'application et son code.

## Ce qui reste ouvert

Une application terminée n'est pas une application sans limites. Celles-ci sont connues et écrites :

- **Le lecteur d'écran** n'a été essayé sur aucun écran.
- **Après une suppression échouée**, la confirmation se ferme et ne se rouvre pas : le focus va au titre, la sélection reste, mais il faut appuyer de nouveau sur "Delete selected".
- **Après "Stay"** dans la confirmation de sortie du formulaire, le focus va au corps de la page au lieu du champ d'où l'on était parti.
- **Les filtres, la pagination et le tri** travaillent sur les données déjà chargées. Avec un vrai serveur, ils vont dans la requête.
- **Les pluriels** passent par deux traducteurs : celui du paquet, et la paire `.one`/`.other` de celui de l'application.
- **Le titre de l'onglet** du navigateur ne change pas avec la page.
- **La connexion** est simulée : un nom, pas de mot de passe, pas de rôle. La section suivante dit ce qui change avec un vrai serveur.

## Du prototype au vrai serveur

L'application parle à un serveur factice, et certains choix ne valent que pour lui. Avec un vrai serveur, le code des pages reste presque entièrement tel quel, parce qu'il passe par un seul point d'accès (`src/data/orders.ts`) ; cinq choses changent, que nous décrivons ici sans les écrire.

- **Des erreurs avec un type.** Aujourd'hui, une requête échouée n'est que `error` (`src/data/request.ts`) : un 401, un 500 et une absence de réseau produisent le même message et le même "Retry". Avec un vrai serveur, l'erreur porte un type, par exemple `network`, `server`, `unauthorized`, et la page choisit le texte et l'action : "Retry" a un sens pour le réseau, pas pour une permission qui manque.
- **Le 401 en un seul endroit.** Une session expirée se découvre dans n'importe quelle requête. C'est la couche des données qui la gère, pas chaque page : elle envoie à la page de connexion avec l'adresse de départ, et après la connexion elle y ramène. Le chapitre 15 range la session expirée parmi les états d'un écran.
- **La session dans un cookie.** Aujourd'hui, l'utilisateur connecté se trouve dans `localStorage` (`src/session/SessionProvider.tsx`), lisible par n'importe quel script de la page. Une vraie session se trouve dans un cookie `HttpOnly` et `Secure`, que le code JavaScript ne lit pas : l'application demande au serveur qui est connecté.
- **La protection contre les requêtes falsifiées.** Avec la session dans un cookie, le navigateur l'envoie aussi avec les requêtes lancées depuis un autre site. Le cookie avec `SameSite` et un token anti-CSRF dans les requêtes qui modifient les données ferment la porte.
- **Les permissions sur le serveur.** Masquer ou désactiver un bouton est une politesse envers celui qui utilise la page, pas une protection : le serveur vérifie chaque action, et répond 403 si l'utilisateur ne peut pas l'effectuer (chapitre 15, le cas de l'accès refusé).

Ce sont des modifications de la couche des données et de la session, pas des composants du paquet, et elles ne demandent aucune nouvelle dépendance : `fetch` suffit.

## Où sont les fichiers

| Quoi | Où |
| --- | --- |
| Instructions pour l'assistant | `app/CLAUDE.md`, avec les règles du design system dans le `CLAUDE.md` de la racine |
| Prompt modèle et demandes de test | `app/ai/example-prompts.md`, `app/ai/test-requests.md` |
| Structure, routes, barre supérieure et barre latérale | `app/src/App.tsx` |
| Marque et session | `app/src/brand/`, `app/src/session/` |
| Pages | `app/src/pages/` |
| Données, frontière, filtres, schéma | `app/src/data/` |
| Textes de l'application et traducteur | `app/src/i18n/` |
| Préférences | `app/src/preferences/` |
| Vérifications et tests | `app/scripts/` |
| Publication | `.github/workflows/pages.yml`, `app/public/404.html` |
| Paquet et journal des modifications | `package/`, `package/CHANGELOG.md` |

*Tableau C.5 : les fichiers de l'application.*

Renvois :

- [chapitre 8](08-react-components.md) : le type comme contrat ;
- [chapitre 10](10-translations.md) : les traductions ;
- [chapitre 11](11-formats-user-preferences.md) : les formats ;
- [chapitres 12](12-iso-dates.md) et [13](13-time-zones.md) : les dates et les fuseaux horaires ;
- [chapitre 14](14-themes-multi-brand.md) : les thèmes ;
- [chapitre 15](15-enterprise-screens.md) : les écrans enterprise ;
- [chapitre 16](16-rules-for-ai.md) : les règles pour l'IA ;
- [chapitre 17](17-verification.md) : la vérification ;
- [chapitre 18](18-evolution.md) : l'évolution ;
- [annexe B](appendix-b-design-system-from-scratch.md) : le paquet.
