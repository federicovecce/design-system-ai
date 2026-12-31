<!--
Statut : traduit de la première édition italienne (tag it-1.0)
-->
# Annexe D : sources et références

Les règles du livre se trouvent dans le dépôt. Les sources externes que le texte cite sont réunies ici, avec l'adresse et les chapitres qui les utilisent ; les adresses ont été vérifiées en décembre 2026. Si une source change après cette date, c'est ce que dit la source qui fait foi, pas le résumé qu'en donne le livre.

## Accessibilité

- **Directive (UE) 2019/882 du Parlement européen et du Conseil du 17 avril 2019 relative aux exigences en matière d'accessibilité applicables aux produits et services** (European Accessibility Act) : `https://eur-lex.europa.eu/eli/dir/2019/882/oj`. Elle s'applique depuis le 28 juin 2025, avec certains délais plus longs, aux produits et services énumérés dans son annexe (chapitre 1).
- **Web Content Accessibility Guidelines (WCAG) 2.2**, recommandation du W3C : `https://www.w3.org/TR/WCAG22/`. Le livre l'utilise pour les critères sur le contraste, la taille des cibles et le zoom (chapitres 1, 2, 3, 5 et 17, annexe B).
- **Web Content Accessibility Guidelines (WCAG) 2.1** : la version à laquelle renvoie la norme EN 301 549 V3.2.1 : `https://www.w3.org/TR/WCAG21/` (chapitre 1).
- **EN 301 549** : la norme européenne pour l'accessibilité des produits et services TIC (ETSI, CEN et CENELEC). La version V3.2.1, qui renvoie aux WCAG 2.1, est celle qui est harmonisée pour le secteur public : `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf`. La V4.1.1, publiée en septembre 2026, passe aux WCAG 2.2 et rattache la norme à l'European Accessibility Act : `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf`. C'est la citation au Journal officiel de l'UE qui décide laquelle des deux s'applique juridiquement (chapitre 1).
- **WAI-ARIA 1.2** : Accessible Rich Internet Applications, recommandation du W3C : `https://www.w3.org/TR/wai-aria-1.2/` (chapitre 4).
- **ARIA in HTML** : W3C : `https://www.w3.org/TR/html-aria/` (chapitre 4).
- **WAI-ARIA Authoring Practices Guide (APG)** : le guide du W3C WAI consacré aux modèles accessibles, comme les combo box et les tableaux : `https://www.w3.org/WAI/ARIA/apg/` (chapitre 4).
- **axe-core** : le moteur de vérification utilisé par le panneau Accessibility de Storybook : `https://github.com/dequelabs/axe-core` (chapitres 9 et 17).

## Bibliothèques de comportement

- **React Aria Components, ComboBox** (Adobe) : `https://react-aria.adobe.com/ComboBox` (chapitre 8, annexe F).
- **React Aria, PortalProvider** (Adobe) : `https://react-aria.adobe.com/PortalProvider` (annexe F).
- **React Aria 1.16.0** (Adobe), combo box à sélection multiple : `https://react-aria.adobe.com/releases/v1-16-0` (annexe F).
- **Base UI, Combobox** : `https://base-ui.com/react/components/combobox` (chapitre 8, annexe F).
- **Radix UI** : `https://www.npmjs.com/package/radix-ui` (chapitre 8, annexe F).

## Dates, heures et formats

- **ISO 8601-1:2019** : Date and time - Representations for information interchange - Part 1: Basic rules, avec l'amendement Amd 1:2022. Le texte est payant ; la fiche se trouve dans le catalogue ISO, `https://www.iso.org/standard/70907.html`, et sur le site du comité technique qui la tient à jour, ISO/TC 154 : `https://www.isotc154.org/standards/iso-8601-1-2019/`. La RFC 3339, dans l'entrée suivante, en est un profil public et gratuit (chapitres 12 et 13).
- **RFC 3339, Date and Time on the Internet: Timestamps** : `https://www.rfc-editor.org/rfc/rfc3339` (chapitres 12 et 13).
- **RFC 9557, Date and Time on the Internet: Timestamps with Additional Information**, qui ajoute le fuseau horaire entre crochets : `https://www.rfc-editor.org/rfc/rfc9557` (chapitre 13).
- **Time Zones** (IANA) : la page de la base tz : `https://www.iana.org/time-zones` (chapitre 13).
- **CLDR, Common Locale Data Repository** : les données de locale utilisées par `Intl` : `https://cldr.unicode.org/` (chapitres 10-13).
- **ECMAScript® 2027 Internationalization API Specification** (ECMA-402) : la spécification d'`Intl` : `https://tc39.es/ecma402/` (chapitres 10-13).
- **Temporal documentation** : la proposition du TC39 pour les dates et les heures, avec sa documentation : `https://tc39.es/proposal-temporal/docs/` ; la prise en charge dans les navigateurs et dans Node se trouve sur MDN : `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal` (chapitres 12 et 13).

## Tokens et outils du web

- **Design Tokens Technical Reports 2025.10** (Design Tokens Community Group) : format, couleurs et resolver : `https://www.designtokens.org/TR/2025.10/` (chapitres 2, 5, 6, 14 et 18, annexes A et B).
- **Container queries** (MDN Web Docs) : `https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries` (chapitre 5).

## Storybook

- **TypeScript** (Storybook) : y compris la section sur TypeScript 7, qui explique pourquoi les contrôles ne lisent pas les types : `https://storybook.js.org/docs/configure/integration/typescript` (chapitre 9).
- **Accessibility tests** (Storybook) : `https://storybook.js.org/docs/writing-tests/accessibility-testing` (chapitres 9 et 17).
- **Vitest addon** (Storybook) : l'exécuteur qui lance les fonctions `play` en dehors du catalogue : `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon` (chapitres 9 et 17, annexe B).

## Versions, Git et GitHub

- **Semantic Versioning** : les trois parties du numéro de version : `https://semver.org/` (chapitre 18, annexe B).
- **node-semver** : les plages de versions de npm, et la façon dont `^1.4.2` traite les versions avec un suffixe : `https://github.com/npm/node-semver` (chapitre 18).
- **npm publish** et **npm dist-tag** : la publication avec un tag comme `next` : `https://docs.npmjs.com/cli/commands/npm-publish/` et `https://docs.npmjs.com/cli/commands/npm-dist-tag/` (chapitre 18).
- **Changesets** : `https://github.com/changesets/changesets` (chapitre 18).
- **Conventional Commits** : `https://www.conventionalcommits.org/` (chapitre 18).
- **githooks** (Git) : `pre-commit`, `commit-msg` et `core.hooksPath` : `https://git-scm.com/docs/githooks` (chapitres 16 et 17, annexe B).
- **Actions GitHub utilisées par les workflows** (GitHub) : les pages des actions, avec leurs dernières versions majeures : `https://github.com/actions/checkout`, `https://github.com/actions/setup-node` (annexes B et C), `https://github.com/actions/upload-pages-artifact` et `https://github.com/actions/deploy-pages` (annexe C).
- **About code owners** (GitHub) : `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners` (chapitre 18).
- **About rulesets** et **About protected branches** (GitHub) : les règles qui rendent les vérifications obligatoires avant la fusion : `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` et `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches` (chapitres 17 et 18).

## Assistants d'IA

- **How Claude remembers your project** (Anthropic) : la mémoire et `CLAUDE.md` dans Claude Code : `https://code.claude.com/docs/en/memory` (chapitre 16).
- **Hooks reference** (Anthropic) : les hooks dans Claude Code : `https://code.claude.com/docs/en/hooks` (chapitre 16).
- **OpenAI Codex, `AGENTS.md`**, y compris la limite par défaut de 32 Kio pour les instructions : `https://learn.chatgpt.com/docs/agent-configuration/agents-md` (chapitres 1 et 16).
