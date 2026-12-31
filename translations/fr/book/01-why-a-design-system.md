<!--
Niveau : débutant
Dépendances : aucune
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Chapitre 1 : pourquoi un design system aide l'IA

**Niveau : débutant.** À la fin de ce chapitre, vous saurez expliquer pourquoi un assistant IA produit des interfaces génériques, et quelles trois parties d'un design system lui donnent le contexte qui lui manque.

Demandez à un assistant IA : "Créez-moi une page de connexion." Vous obtiendrez presque certainement une page qui fonctionne, avec un champ e-mail, un champ mot de passe, un bouton et un lien "Mot de passe oublié ?". Mais le bleu du bouton est celui du framework le plus répandu, pas celui de votre produit. Le rayon des angles diffère de celui des autres boutons, la police est celle que le modèle préfère et non la vôtre, et le contour du focus clavier a peut-être été supprimé avec `outline: none` parce que c'est "plus propre".

Ce n'est pas un défaut de l'assistant. C'est le résultat attendu quand vous ne lui donnez aucune information sur votre produit. Il a fait un choix moyen, c'est-à-dire générique.

Ce chapitre montre le problème, et pourquoi un design system en est la solution.

## Avant de commencer

Pour suivre le livre, il vous faut :

- un éditeur de texte, par exemple Visual Studio Code ;
- un navigateur récent, pour ouvrir les pages d'exemple ;
- Node.js 22.18 ou une version ultérieure (une version LTS convient), nécessaire à partir du chapitre 6 pour le build des tokens, puis pour l'application d'exemple ;
- des connaissances de base en HTML et CSS. JavaScript et TypeScript servent à partir du chapitre 6, React à partir du chapitre 8, et le livre explique ce qu'il faut savoir.

Pour ce chapitre, vous n'avez rien à installer. Le navigateur suffit.

Les navigateurs, les standards et les outils changent plus vite qu'un livre. Quand une affirmation dépend d'une version (la prise en charge d'une fonction par les navigateurs, le comportement d'un outil), vous la trouvez sous la forme "(vérifié en décembre 2026 sur …)", avec la source ou la version testée. Cela veut dire qu'à cette date, l'affirmation était vraie telle quelle : si vous lisez beaucoup plus tard, revérifiez la source avant de vous y fier.

## Le problème : code générique, interfaces incohérentes

Quand vous travaillez avec un assistant IA sur plusieurs écrans, voici ce qui arrive souvent :

- chaque page utilise un bleu légèrement différent ;
- l'espace entre les éléments change d'un écran à l'autre ;
- il existe trois façons différentes d'écrire un bouton "Enregistrer" ;
- certains boutons ont un focus visible, d'autres non.

Chaque modification, prise seule, semble raisonnable. Le résultat d'ensemble ne l'est pas. Le produit semble construit par des personnes qui ne se sont jamais parlé, parce que c'est en pratique ce qui s'est passé : chaque demande a été traitée comme une page blanche.

Le problème grandit avec le temps. Plus vous générez de code, plus vous trouvez de valeurs dispersées dans le projet, et plus il coûte cher de les corriger une par une.

![Comparaison entre quatre boutons sans règles, aux couleurs, formes et polices différentes, et quatre boutons cohérents qui utilisent les mêmes tokens](images/01-01-without-vs-with-rules.svg)

*Figure 1.1 : à gauche, des boutons générés sans consignes. À droite, des boutons qui utilisent les mêmes tokens et composants.*

## Pourquoi l'IA ne devine pas votre style

Un modèle de langage a appris à partir d'énormes quantités de code public. Ce code est varié : sites d'entreprise, templates, tutoriels, exemples écrits à la hâte. Quand il ne reçoit aucune consigne, le modèle produit la combinaison la plus probable, pas celle qui vous convient.

Cela ne veut pas dire que l'IA est inutile pour les interfaces. Cela veut dire que les informations sur votre style doivent se trouver quelque part où l'IA peut les lire. Si vous ne les écrivez pas, elle ne peut pas les utiliser.

## Qu'est-ce qu'un design system

Un design system est l'ensemble des règles et des composants qui définissent comment on construit une interface. Ce livre en considère trois parties :

1. **Les tokens de design** : les valeurs de base, comme les couleurs, les espacements, les polices et les rayons. Ce sont des données, pas du code. Le chapitre 2 les présente.
2. **Les composants** : des éléments réutilisables comme les boutons, les champs et les cartes (cards), avec des variantes et des états documentés. Le chapitre 3 les présente.
3. **Les règles d'usage** : ce qu'il faut faire, ce qu'il faut éviter, et comment utiliser tokens et composants. Elles grandissent de chapitre en chapitre dans `CLAUDE.md` ; le chapitre 16 les réorganise et explique comment les écrire sous une forme que l'IA peut lire.

![Trois blocs reliés : tokens, composants et règles d'usage, avec le chapitre qui traite chacun d'eux](images/01-02-three-parts-design-system.svg)

*Figure 1.2 : les trois parties d'un design system et les chapitres qui les traitent.*

Le design system n'a pas besoin d'être complet pour commencer. Un système petit et clair, tenu à jour, fonctionne mieux qu'un système grand et ambigu, et il grandit avec le produit.

Le livre suit un seul principe du début à la fin : le design system doit être lisible à la fois par une personne et par un assistant IA. C'est pourquoi :

- les valeurs sont dans des fichiers simples (JSON, Markdown, CSS), pas dans une base de données ni dans un outil propriétaire ;
- chaque règle a une raison et un exemple ;
- les composants ont une documentation à côté du code.

Si un fichier est clair pour un collègue, il est probablement clair aussi pour l'IA.

## Ce qui change avec les règles

Comparez deux demandes.

**Sans règles :**

> Créez-moi une page de connexion.

**Avec règles :**

> Créez-moi une page de connexion. Utilisez le composant `button` de `design-system/chapter-01/components/button` avec la variante `primary` pour l'envoi. N'utilisez pas de couleurs ni de polices en dehors des tokens de `design-system/chapter-01/tokens/`. Le focus clavier doit rester visible.

Dans la seconde demande, l'IA a trois références précises : un composant à réutiliser, une variante à utiliser et un ensemble de valeurs à respecter. Le résultat est plus proche de votre produit, et les différences avec les autres écrans deviennent plus rares et plus faciles à remarquer.

Réécrire ces consignes à chaque demande est cependant fastidieux, et tôt ou tard vous en oubliez une. C'est pourquoi on les écrit une seule fois, dans un fichier que l'assistant lit avant de travailler : dans ce livre, c'est `CLAUDE.md`, à la racine de la base de code.

**Claude Code ou Codex.** Les exemples du livre utilisent Claude Code, l'assistant d'Anthropic, qui lit `CLAUDE.md`. Si vous travaillez avec Codex, l'assistant de programmation d'OpenAI que l'on peut aussi utiliser depuis ChatGPT, la méthode est la même : seuls les noms de fichiers changent. Codex lit `AGENTS.md` là où Claude Code lit `CLAUDE.md`, avec le même contenu, au même emplacement. Chaque fois que le livre dit `CLAUDE.md`, lisez `AGENTS.md` si vous utilisez Codex. Le tableau complet des correspondances se trouve au chapitre 16, dans la section "Si vous utilisez Codex". D'autres outils ont des fichiers équivalents, comme les règles de projet de l'éditeur : le contenu et le raisonnement ne changent pas.

![Flux en quatre étapes : la demande, la lecture de CLAUDE.md, l'utilisation des tokens et des composants, un code cohérent avec le produit](images/01-03-ai-request-flow.svg)

*Figure 1.3 : avec les règles, la demande passe par CLAUDE.md et par les tokens avant d'arriver au code.*

Notez que le design system ne rend pas l'IA plus intelligente. Il lui donne du contexte. C'est la différence entre un nouveau collègue qui n'a jamais vu le projet et un collègue qui le connaît.

### Le code avant et après

Voici comment change un même bouton. D'abord, tel qu'un assistant le génère souvent sans consignes :

```html
<button style="background:#3b82f6;color:white;padding:10px 20px;border-radius:9999px;font-family:Inter,sans-serif;outline:none" onclick="save()">Save</button>
```

C'est un `button`, il fonctionne donc au clavier. Mais la couleur, la forme et la police sont des choix du modèle, et `outline: none` supprime l'indicateur de focus : les personnes qui utilisent le clavier ne voient plus où elles se trouvent. Avec un framework comme Tailwind, le problème est le même, simplement écrit avec des classes comme `bg-blue-500 rounded-full`.

Après, avec le composant et les tokens :

```html
<button class="button button--primary" type="button" onclick="save()">Save</button>
```

Dans le second exemple, aucune couleur, police ou espacement n'est écrit à la main : ces valeurs viennent du composant, qui utilise lui-même les tokens. Le focus visible est lui aussi défini dans le composant, une fois pour toutes, et aucun écran ne peut l'oublier. Le design system ne concerne pas seulement l'apparence : il apporte aussi l'accessibilité de base. En Europe, l'accessibilité n'est pas seulement une bonne pratique : la directive (UE) 2019/882, l'European Accessibility Act, s'applique depuis le 28 juin 2025, avec certains délais plus longs, aux produits et services énumérés dans son annexe. Pour les contenus numériques, la référence technique est la norme européenne EN 301 549. La version citée au Journal officiel, et donc la référence juridique, est la V3.2.1, qui renvoie aux WCAG 2.1 niveau AA et qui est harmonisée pour la directive (UE) 2016/2102 sur les sites web et les applications du secteur public. L'ETSI a publié le 2 septembre 2026 la V4.1.1, alignée sur les WCAG 2.2, mais sa citation au Journal officiel est encore attendue (vérifié en décembre 2026 ; les adresses sont dans l'annexe D). Avant de vous y fier, vérifiez quelle version est en vigueur. D'autres juridictions ont leurs propres règles d'accessibilité : si votre produit est vendu hors de l'Union européenne, vérifiez celles qui s'y appliquent.

## Le coût de l'incohérence

Imaginez que la couleur de votre marque change. Si les couleurs sont écrites à la main, vous devez trouver chaque occurrence de `#1f6f78` dans des dizaines de fichiers, la modifier, et espérer n'en avoir oublié aucune. En général, il en manque quelques-unes, et la page finit avec deux couleurs que personne ne se souvient d'avoir choisies.

Avec les tokens, chaque couleur vit à un seul endroit. Vous changez les tokens de la marque, et tous les écrans qui utilisent `var(--color-brand-600)` changent ensemble, sans toucher ni aux composants ni aux pages.

C'est l'avantage concret d'un design system : il ne s'agit pas d'écrire plus vite, mais de pouvoir changer une décision à un seul endroit. C'est vrai pour les personnes, et encore plus pour l'IA, qui génère du code en grande quantité et ne se souvient pas des choix faits sur les écrans précédents.

## Ce que le design system ne fait pas

Un design system donne à l'IA le bon contexte, mais il ne garantit pas qu'elle le respecte. L'assistant peut encore écrire une couleur à la main, inventer une variante ou ignorer une règle, surtout dans les demandes longues.

C'est pourquoi les règles doivent toujours s'accompagner d'une vérification : relire le résultat avec une checklist et, au chapitre 17, ajouter des vérifications automatiques qui signalent les valeurs écrites en dehors des tokens. Le design system réduit les erreurs et les rend faciles à reconnaître. Il ne les élimine pas à lui seul.

## Par où commencer

Ce livre s'adresse à toute personne qui veut construire des interfaces avec l'IA : celles qui ont commencé depuis peu à écrire du code, celles qui développent des logiciels tous les jours, et celles qui conçoivent des systèmes et doivent faire respecter leurs choix par une équipe. Elles partent de points très différents, mais elles arrivent au même problème.

**Si vous débutez**, et que vous construisez peut-être surtout en demandant le code à l'IA et en essayant le résultat (ce qu'on appelle le *vibe coding*), vous obtenez quelque chose de visible en quelques minutes. Mais chaque nouvelle demande peut changer l'apparence de ce qui fonctionne déjà, et sans référence vous ne savez pas dire si un écran est "juste" ou seulement différent. Le design system est cette référence : il vous permet de juger le résultat et de demander des corrections précises.

**Si vous développez déjà** (front-end, back-end ou full stack), vous savez que la cohérence est une exigence de qualité, au même titre que la performance et la sécurité. Avec l'IA, le risque est différent : le modèle génère vite et localement. Chaque fichier peut être correct pris seul, alors que le système dans son ensemble devient incohérent. Le design system est la contrainte que l'IA doit respecter, avec une frontière nette entre ce qui est réutilisable et ce qui doit être inventé au cas par cas.

**Si vous concevez le système** (architecte, tech lead, product builder), vous avez une responsabilité de plus : décider des règles que l'équipe et l'IA doivent suivre. L'encadré à la fin de cette section énumère les premières décisions à prendre.

Dans les trois cas, la séquence est la même :

1. **Définissez les tokens** : couleurs, espacements, polices. Ce sont les fondations visuelles du produit.
2. **Créez les composants de base** : au moins les boutons et les champs, avec leurs variantes.
3. **Écrivez les règles pour l'IA** : un fichier comme `CLAUDE.md` qui dit quoi réutiliser et quoi éviter.
4. **Ensuite seulement, demandez les fonctionnalités** : chaque nouvel écran part de ces références.

Sauter les trois premières étapes pour arriver tout de suite aux fonctionnalités, c'est construire sur des fondations qui changent. Corriger l'incohérence après coup, écran par écran, coûte beaucoup plus cher que de tout définir au début.

> **Pour celles et ceux qui conçoivent le système : les premières décisions**
>
> - **Qui est propriétaire du design system.** Une personne ou une petite équipe est responsable des tokens et des composants ; sinon, chaque développeur ou assistant ajoute sa propre variante.
> - **Comment il est versionné.** Ajouter un token ou une variante ne casse rien. Le renommer ou le supprimer casse les écrans qui l'utilisent, et doit être traité comme tel.
> - **Quand un motif devient un composant.** Une règle simple : quand la même structure apparaît sur trois écrans avec le même comportement.
> - **Ce qui reste en dehors.** Le design system couvre l'apparence et le comportement de l'interface. La logique métier reste dans le code de l'application.
>
> Les chapitres 16 (les règles) et 18 (qui décide, comment arrive une demande) reviennent sur ces décisions.

## Ce que vous trouvez dans le dépôt

Le livre et le design system se trouvent dans le même dépôt, `design-system-ai`, à l'adresse `github.com/federicovecce/design-system-ai`. Vous n'avez pas besoin d'un dépôt séparé : le design system est un dossier du projet, et l'application d'exemple l'utilise. Le code italien est à la racine du dépôt. La base de code de cette édition est le dossier `translations/code/` : elle a la même structure, avec des noms en anglais. Le code du dépôt et ses exemples (les pages, les stories, l'application) sont en anglais par défaut, et l'interface peut passer au français : la base de code a un dictionnaire `fr` et la région `fr-FR`. C'est pourquoi les blocs de code et les descriptions d'écrans montrent des textes en anglais, alors que les exemples généraux du livre sont en français. Chaque chemin de ce livre est relatif à ce dossier, que le livre appelle la racine de la base de code.

> **Le dépôt est celui de la fin du livre.** Quand vous le téléchargez, le dépôt contient déjà tous les chapitres, toutes les versions du design system (de `chapter-01/` à `chapter-15/`), le paquet et l'application de l'annexe C. `CLAUDE.md` est lui aussi la version finale : il indique `design-system/chapter-15/` comme version active et contient des règles que le livre explique plus loin. Quand un chapitre dit que `CLAUDE.md` "indique maintenant" sa version, ou montre à quoi ressemble le dépôt "après ce chapitre", il décrit l'état à ce stade du livre. Pour voir cet état, ouvrez le dossier `design-system/chapter-NN/` du chapitre : les versions précédentes restent telles qu'elles étaient.

Voici la partie de la base de code dont ce chapitre a besoin.

### La partie du dépôt pour ce chapitre

```text
translations/code/
├── README.md
├── CLAUDE.md                 # règles que l'assistant lit avant d'écrire du code
├── design-system/
│   ├── README.md             # versions du design system, une par chapitre
│   └── chapter-01/           # version complète à la fin du chapitre 1
│       ├── tokens/
│       │   ├── tokens.json   # source de vérité : couleurs, espacements, typographie, rayons
│       │   └── tokens.css    # copie des mêmes valeurs en variables CSS
│       ├── components/
│       │   └── button/       # premier composant : CSS, exemple HTML, documentation
│       └── docs/
│           └── usage-rules.md  # règles d'usage et cas à éviter
└── ai/
    └── example-prompts.md    # prompts d'exemple pour l'assistant
```

L'arborescence montre seulement ce dont vous avez besoin maintenant : la version du design system avec le premier composant, les règles et les prompts d'exemple. Les chapitres de cette édition française ne sont pas dans ce dossier : ils se trouvent dans le dossier `translations/fr/book/` du même dépôt, en Markdown, avec leurs figures dans `images/`. Le renvoi vers l'application d'exemple du dépôt italien n'est pas non plus dans ce dossier. Les autres dossiers de la base de code (les versions suivantes du design system, `package/`, `app/` et les autres) sont présentés par les chapitres qui les utilisent.

Chaque dossier a un rôle précis :

- `design-system/chapter-01/tokens/` : les valeurs de base. La source de vérité est `tokens.json` ; `tokens.css` en est une copie que le navigateur peut utiliser directement. Pour l'instant, la copie est tenue à la main, et les deux versions doivent être modifiées ensemble. À partir du chapitre 6, la seconde est générée à partir de la première par un script, et elles ne peuvent plus diverger.
- `design-system/chapter-01/components/` : les composants réutilisables, chacun dans son dossier, avec la documentation à côté du code.
- `design-system/chapter-01/docs/` : les règles d'usage, que le chapitre 16 reprend sous une forme que l'IA peut lire.
- `design-system/README.md` : le design system évolue avec le livre. Chaque chapitre a sa version complète dans un dossier `chapter-NN`, ce qui vous permet de comparer deux chapitres et de voir ce qui a changé. Les versions suivantes arrivent avec les chapitres qui les introduisent.
- `ai/` : des prompts d'exemple à utiliser avec l'assistant.
- `CLAUDE.md` : les règles que l'assistant lit avant de travailler sur cette base de code.
- `design-system/chapter-NN/example-app/` : l'application d'exemple. À partir du chapitre 8, elle se trouve dans chaque version du design system.

## Glossaire

Quelques termes reviendront tout au long du livre :

- **Token** : une valeur de design désignée par un nom, comme `color-brand-600`, `color-focus` ou `space-md`. Le nom peut indiquer un échelon d'une échelle (`brand-600`, `space-md`) ou un rôle (`focus`) ; le chapitre 2 explique pourquoi il vaut la peine de distinguer les deux types.
- **Composant** : un élément d'interface réutilisable, comme un bouton, avec son apparence et son comportement.
- **Variante** : une version d'un composant avec une apparence ou un but différent, comme `primary` ou `danger` pour le bouton.
- **État** : la condition d'un élément à un moment donné, comme *hover*, *focus* ou *désactivé*.
- **Source de vérité** : le fichier dans lequel une valeur est définie et qui fait foi. Tout le reste la copie ou l'utilise.
- **Focus visible** : l'indication visuelle qui montre quel élément est sélectionné au clavier. Il ne faut jamais la supprimer.
- **Règle d'usage** : une consigne sur la façon d'utiliser le design system, avec une raison et un exemple.
- **CLAUDE.md** : le fichier d'instructions que Claude Code lit avant de travailler sur un dépôt. D'autres outils utilisent des fichiers équivalents, sous d'autres noms.
- **AGENTS.md** : le fichier d'instructions de Codex, l'équivalent de `CLAUDE.md`. Même contenu, même emplacement.

## Essayez tout de suite

Vous pouvez voir le design system en action sans rien installer.

1. Ouvrez `design-system/chapter-01/components/button/button.html` dans le navigateur. Vous verrez toutes les variantes du bouton et leurs états.
2. Ouvrez `design-system/chapter-01/tokens/tokens.css` dans l'éditeur et changez `--color-brand-600` de `#1f6f78` en `#7c3aed` (un violet). Vous modifiez le CSS et non le JSON uniquement parce que c'est le fichier que lit le navigateur : c'est un essai, et vous l'annulerez à la fin.
3. Rechargez la page. Le bouton `primary` devient violet, sans que vous touchiez au composant.
4. Passez la souris sur le bouton : le survol garde la couleur d'origine, parce qu'il utilise un token distinct, `--color-brand-700`. Voilà ce que voulait dire "vous changez les tokens de la marque" : une couleur de marque est faite de plusieurs tokens, et il faut les modifier ensemble. Le chapitre 2 montre comment les organiser pour que ce soit facile.
5. Remettez la valeur d'origine avant de continuer, afin que `tokens.css` corresponde de nouveau à `tokens.json`.

## Récapitulatif

- Sans informations sur votre style, l'IA produit du code générique.
- Le problème grandit avec chaque écran généré, et sans tokens, changer une décision coûte de plus en plus cher.
- Un design system fournit à l'IA des tokens, des composants et des règles à réutiliser.
- Le design system vient avant les fonctionnalités : tokens, composants, règles, puis tout le reste.
- Les règles doivent être écrites dans des fichiers que l'IA peut lire, pas seulement dans un chat.
- Les règles réduisent les erreurs, mais le résultat doit toujours être vérifié.

Le chapitre suivant définit les tokens de design : couleurs, espacements et typographie sous forme de données.

## Erreurs courantes

Les personnes qui travaillent pour la première fois avec un assistant IA ont tendance à répéter certaines erreurs. Les voici, avec la correction.

- **Accepter la première version sans la relire.** Le résultat semble terminé parce qu'il fonctionne. Vérifiez au moins les couleurs, les polices, les états et le focus avec la checklist du chapitre 17.
- **Demander de "rendre ça plus joli" sans références.** Sans règles, "plus joli" veut dire autre chose à chaque demande. Indiquez le composant et la variante à utiliser.
- **Garder le style seulement dans le chat.** Les règles expliquées dans une conversation n'arrivent pas dans la suivante : une nouvelle session repart de zéro. Écrivez-les dans `CLAUDE.md`, où elles restent pour chaque session.
- **Recréer un composant au lieu de le réutiliser.** Chaque copie est un endroit où le style peut diverger. Si le composant existe, utilisez-le.
- **Changer un token en milieu de projet sans vérifier où il est utilisé.** La modification se propage à toute l'interface. Vérifiez d'abord l'impact, puis modifiez.

## Questions de révision

Avant de passer au chapitre 2, savez-vous répondre à ces questions ?

- Pourquoi un design system aide-t-il une IA qui ne connaît pas votre produit ?
- Quelle est la différence entre un token et un composant ?
- Quel fichier est la source de vérité des couleurs dans ce dépôt, et lequel en est une copie ?
- Pourquoi les règles vont-elles dans un fichier et pas dans un chat ?
- Que ne peut pas garantir un design system à lui seul ?

## Exercice

Prenez un écran que vous avez généré récemment avec un assistant IA. Notez :

1. combien de couleurs différentes il utilise ;
2. combien de tailles de police différentes ;
3. si les boutons ont tous la même apparence ;
4. si le focus clavier est visible.

Vous n'avez encore rien à corriger. Vos réponses sont la mesure du problème, et les chapitres suivants la réduisent.

## Sources du chapitre

Adresses vérifiées en décembre 2026. La liste complète, avec les chapitres qui utilisent chaque source, se trouve dans l'annexe D.

- *Directive (UE) 2019/882 du Parlement européen et du Conseil du 17 avril 2019 relative aux exigences en matière d'accessibilité applicables aux produits et services* (European Accessibility Act) (Union européenne, 2019), `https://eur-lex.europa.eu/eli/dir/2019/882/oj`.
- *Web Content Accessibility Guidelines (WCAG) 2.1* (W3C, 2018), `https://www.w3.org/TR/WCAG21/`.
- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *EN 301 549 V3.2.1* (ETSI, CEN et CENELEC, 2021), `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf`.
- *EN 301 549 V4.1.1* (ETSI, CEN et CENELEC, 2026), `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf`.
- *OpenAI Codex, `AGENTS.md`* (OpenAI), `https://learn.chatgpt.com/docs/agent-configuration/agents-md`.
