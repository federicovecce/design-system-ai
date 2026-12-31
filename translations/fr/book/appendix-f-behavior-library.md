<!--
Niveau : avancé
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Annexe F : adopter une bibliothèque de comportement

**Niveau : avancé.** À la fin, vous saurez décider s'il faut placer une bibliothèque sous un composant du design system, et ce qu'il faut vérifier avant de le faire.

Le chapitre 8 écrit la combo box à la main pour montrer le contrat, et dit que dans un vrai projet le bon choix est souvent une bibliothèque de comportement. Ici, ce choix est mis à l'épreuve : la combo box de la version du chapitre 15 a été réécrite, dans une copie de travail, sur React Aria. Le dépôt du livre n'utilise pas la bibliothèque.

## Ce que fait une bibliothèque de comportement

Une **bibliothèque de comportement** (behavior library) donne aux composants la gestion du clavier, la gestion du focus, les attributs ARIA et le positionnement des listes, sans imposer de style. Les couleurs, les espacements et les classes restent ceux du design system.

Elle est rentable quand le composant est difficile : combo box, sélecteur de date, menu, boîte de dialogue. Pour un bouton ou une carte, elle n'est pas nécessaire.

## Quelle bibliothèque

| Bibliothèque | Combo box | Remarque |
| --- | --- | --- |
| React Aria Components | oui, multiple aussi | utilisée dans l'essai, version 1.23.0 |
| Base UI | oui | pas essayée |
| Radix Primitives | non | `radix-ui` 1.9.1 n'en a pas |

*Tableau F.1 : trois bibliothèques sans style, du point de vue de la combo box (décembre 2026).*

Le tableau répond à une seule question. Avant de choisir, listez les composants dont vous aurez besoin dans les prochains mois et vérifiez lesquels chaque bibliothèque propose. Une seule suffit : deux bibliothèques de comportement, ce sont deux façons différentes de gérer le focus et le clavier dans la même application.

Ajouter une dépendance est une décision à prendre avec l'équipe (règle 7 de `CLAUDE.md`).

## L'essai : la combo box sur React Aria

La condition était de ne pas changer les propriétés du composant, pour que le code des pages reste tel quel : `<ComboBox value={...} onChange={...} />`. La condition a tenu, même si le comportement n'est pas identique, comme le montre la section suivante. Le fichier est passé de 282 à 218 lignes, et `npm run check` passe.

Le gain en lignes est modeste, parce qu'une partie du contrat reste à écrire : les pastilles, les champs cachés avec les codes, le message "No results.", la réinitialisation du formulaire. La bibliothèque prend en charge le clavier, les attributs de la liste et le positionnement.

Dans le navigateur, le choix multiple, les pastilles, Retour arrière dans un champ vide, les valeurs envoyées par le formulaire et la réinitialisation sont restés les mêmes. Pour garder dans le champ un texte qui ne correspond à aucun élément, il a fallu la propriété `allowsCustomValue`.

## Ce qui change

Les différences comptent plus que les ressemblances, parce que les types ne les signalent pas.

**Entrée après la saisie.** Dans le composant du livre, le premier élément est déjà en surbrillance, et Entrée le choisit. Dans l'essai, taper `fr` puis appuyer sur Entrée ne choisit rien : il faut d'abord la flèche bas. La story `KeyboardChoice`, exécutée dans Storybook, le montre : `fr` reste dans le champ et la valeur est vide. `npm run check` est vert quand même, parce qu'il compile les stories mais ne les exécute pas.

**Le reste de la page.** Quand la liste est ouverte, la bibliothèque met `aria-hidden` sur le reste de la page, y compris le libellé et le texte d'aide du composant. Le composant écrit à la main ne le fait pas. L'effet avec un lecteur d'écran n'a pas été testé.

**Le poids.** Dans l'application d'exemple, le fichier JavaScript partagé passe de 75,98 à 135,33 ko compressés (gzip). Le premier composant paie aussi le cœur de la bibliothèque.

## Thèmes et marques : le portail

Un **portail** (portal) est un élément que React affiche à un autre endroit du document que celui du composant. Si vous ne lui dites rien d'autre, la bibliothèque place la liste à la fin de `<body>` : hors du conteneur qui porte `data-theme` et `data-brand`. Dans l'essai, à l'intérieur d'un cadre avec le thème sombre, la liste apparaissait blanche.

C'est le cas de la règle 13 : un portail ne s'ajoute qu'après avoir demandé. La solution testée ramène la liste à l'intérieur du composant :

```tsx
const container = useRef<HTMLDivElement | null>(null);

<div className="combo-box" ref={container}>
  <UNSAFE_PortalProvider getContainer={() => container.current}>
    <Popover
      containerPadding={0}
      offset={4}
      shouldFlip={false}
      style={{ width: 'var(--trigger-width)' }}
    >
      {/* list */}
    </Popover>
  </UNSAFE_PortalProvider>
</div>
```

`containerPadding={0}` empêche la liste de se décaler par rapport au champ. `shouldFlip={false}` la garde toujours en dessous, comme au chapitre 4. Le préfixe `UNSAFE_` fait partie du nom que la bibliothèque donne à la fonction : vérifiez la documentation à chaque mise à jour.

La largeur se trouve dans `style` et non dans le CSS du composant. `--trigger-width` est une variable de la bibliothèque, pas un token, et dans le CSS elle ferait échouer `npm run check:tokens`.

## Dates et formats

Les composants de date de React Aria formatent selon la langue ou la région de leur `I18nProvider`. Le design system garde séparés la langue des textes et le format choisi par l'utilisateur (règle 17). La combinaison n'a pas été testée : avant d'adopter un sélecteur de date, vérifiez qu'il respecte les préférences de l'utilisateur.

## Avant de l'adopter

- [ ] Vous avez la liste des composants dont vous avez besoin, et la bibliothèque les couvre.
- [ ] La dépendance a été approuvée et la version est écrite dans `package.json`.
- [ ] Les propriétés publiques du composant ne changent pas.
- [ ] Les stories avec la fonction `play` ont été exécutées, pas seulement compilées.
- [ ] Vous avez essayé le thème sombre et les marques avec la liste ouverte.
- [ ] Vous avez essayé le composant avec un lecteur d'écran.
- [ ] Le README du composant décrit les différences de comportement.

## Ce que l'essai ne dit pas

C'est un seul essai, sur un seul composant et un seul navigateur. Les lecteurs d'écran, les appareils tactiles, le choix à la souris et les marques imbriquées n'ont pas été testés. Parmi les stories, une seule a été exécutée : `KeyboardChoice`.

## Sources

- **React Aria Components, ComboBox** (Adobe) : `https://react-aria.adobe.com/ComboBox`.
- **React Aria, PortalProvider** (Adobe) : `https://react-aria.adobe.com/PortalProvider`.
- **React Aria 1.16.0**, combo box à sélection multiple : `https://react-aria.adobe.com/releases/v1-16-0`.
- **Radix UI**, paquet et composants inclus : `https://www.npmjs.com/package/radix-ui`.
- **Base UI, Combobox** : `https://base-ui.com/react/components/combobox`.
