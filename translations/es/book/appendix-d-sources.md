<!--
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Apéndice D: fuentes y referencias

Las reglas del libro están en el repositorio. Las fuentes externas que cita el texto se recogen aquí, con la dirección y los capítulos que las usan; las direcciones se comprobaron en diciembre de 2026. Si una fuente cambia después de esta fecha, vale lo que dice la fuente, no el resumen que hace de ella el libro.

## Accesibilidad

- **Directiva (UE) 2019/882 sobre los requisitos de accesibilidad de los productos y servicios (European Accessibility Act)**, de 17 de abril de 2019: `https://eur-lex.europa.eu/eli/dir/2019/882/oj`. Se aplica desde el 28 de junio de 2025, con algunos plazos más largos, a los productos y servicios enumerados en su anexo (capítulo 1).
- **Web Content Accessibility Guidelines (WCAG) 2.2**: W3C Recommendation: `https://www.w3.org/TR/WCAG22/`. El libro la usa para los criterios de contraste, tamaño de los objetivos y zoom (capítulos 1, 2, 3, 5 y 17, apéndice B).
- **Web Content Accessibility Guidelines (WCAG) 2.1**: la versión a la que remite la EN 301 549 V3.2.1: `https://www.w3.org/TR/WCAG21/` (capítulo 1).
- **EN 301 549**: la norma europea para la accesibilidad de los productos y servicios TIC (ETSI, CEN y CENELEC). La versión V3.2.1, que remite a las WCAG 2.1, es la armonizada para el sector público: `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf`. La V4.1.1, publicada en septiembre de 2026, pasa a las WCAG 2.2 y vincula la norma a la European Accessibility Act: `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf`. Cuál de las dos vale por ley lo dice la cita en el Diario Oficial de la UE (capítulo 1).
- **WAI-ARIA 1.2**: Accessible Rich Internet Applications, W3C Recommendation: `https://www.w3.org/TR/wai-aria-1.2/` (capítulo 4).
- **ARIA in HTML**: W3C: `https://www.w3.org/TR/html-aria/` (capítulo 4).
- **WAI-ARIA Authoring Practices Guide (APG)**: la guía del W3C WAI sobre los patrones accesibles, como combo box y tablas: `https://www.w3.org/WAI/ARIA/apg/` (capítulo 4).
- **axe-core**: el motor de comprobación que usa el panel Accessibility de Storybook: `https://github.com/dequelabs/axe-core` (capítulos 9 y 17).

## Bibliotecas de comportamiento

- **React Aria Components, ComboBox** (Adobe): `https://react-aria.adobe.com/ComboBox` (capítulo 8, apéndice F).
- **React Aria, PortalProvider** (Adobe): `https://react-aria.adobe.com/PortalProvider` (apéndice F).
- **React Aria 1.16.0** (Adobe), combo box de selección múltiple: `https://react-aria.adobe.com/releases/v1-16-0` (apéndice F).
- **Base UI, Combobox**: `https://base-ui.com/react/components/combobox` (capítulo 8, apéndice F).
- **Radix UI**: `https://www.npmjs.com/package/radix-ui` (capítulo 8, apéndice F).

## Fechas, horas y formatos

- **ISO 8601-1:2019**: Date and time - Representations for information interchange - Part 1: Basic rules, con la modificación Amd 1:2022. El texto es de pago; la ficha está en el catálogo de ISO, `https://www.iso.org/standard/70907.html`, y en el sitio del comité técnico que la mantiene, ISO/TC 154: `https://www.isotc154.org/standards/iso-8601-1-2019/`. RFC 3339, en la entrada siguiente, es un perfil público y gratuito de ella (capítulos 12 y 13).
- **RFC 3339, Date and Time on the Internet: Timestamps**: `https://www.rfc-editor.org/rfc/rfc3339` (capítulos 12 y 13).
- **RFC 9557, Date and Time on the Internet: Timestamps with Additional Information**, que añade la zona horaria entre corchetes: `https://www.rfc-editor.org/rfc/rfc9557` (capítulo 13).
- **Time Zones** (IANA): la página de la base de datos tz: `https://www.iana.org/time-zones` (capítulo 13).
- **CLDR, Common Locale Data Repository**: los datos locales que usa `Intl`: `https://cldr.unicode.org/` (capítulos 10-13).
- **ECMAScript® 2027 Internationalization API Specification** (ECMA-402): la especificación de `Intl`: `https://tc39.es/ecma402/` (capítulos 10-13).
- **Temporal documentation**: la propuesta del TC39 para fechas y horas, con su documentación: `https://tc39.es/proposal-temporal/docs/`; el soporte en los navegadores y en Node está en MDN: `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal` (capítulos 12 y 13).

## Tokens y herramientas web

- **Design Tokens Technical Reports 2025.10** (Design Tokens Community Group): formato, colores y resolver: `https://www.designtokens.org/TR/2025.10/` (capítulos 2, 5, 6, 14 y 18, apéndices A y B).
- **Container queries** (MDN Web Docs): `https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries` (capítulo 5).

## Storybook

- **TypeScript** (Storybook): incluida la sección sobre TypeScript 7, que explica por qué los controles no leen los tipos: `https://storybook.js.org/docs/configure/integration/typescript` (capítulo 9).
- **Accessibility tests** (Storybook): `https://storybook.js.org/docs/writing-tests/accessibility-testing` (capítulos 9 y 17).
- **Vitest addon** (Storybook): el runner que ejecuta las funciones `play` fuera del catálogo: `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon` (capítulos 9 y 17, apéndice B).

## Versiones, Git y GitHub

- **Semantic Versioning**: las tres partes del número de versión: `https://semver.org/` (capítulo 18, apéndice B).
- **node-semver**: los rangos de versión de npm, y cómo trata `^1.4.2` las versiones con sufijo: `https://github.com/npm/node-semver` (capítulo 18).
- **npm publish** y **npm dist-tag**: la publicación con una etiqueta como `next`: `https://docs.npmjs.com/cli/commands/npm-publish/` y `https://docs.npmjs.com/cli/commands/npm-dist-tag/` (capítulo 18).
- **Changesets**: `https://github.com/changesets/changesets` (capítulo 18).
- **Conventional Commits**: `https://www.conventionalcommits.org/` (capítulo 18).
- **githooks** (Git): `pre-commit`, `commit-msg` y `core.hooksPath`: `https://git-scm.com/docs/githooks` (capítulos 16 y 17, apéndice B).
- **Acciones de GitHub que usan los workflows** (GitHub): las páginas de las acciones, con sus últimas versiones mayores: `https://github.com/actions/checkout`, `https://github.com/actions/setup-node` (apéndices B y C), `https://github.com/actions/upload-pages-artifact` y `https://github.com/actions/deploy-pages` (apéndice C).
- **About code owners** (GitHub): `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners` (capítulo 18).
- **About rulesets** y **About protected branches** (GitHub): las reglas que hacen obligatorias las comprobaciones antes de la fusión: `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` y `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches` (capítulos 17 y 18).

## Asistentes de IA

- **How Claude remembers your project** (Anthropic): la memoria y `CLAUDE.md` en Claude Code: `https://code.claude.com/docs/en/memory` (capítulo 16).
- **Hooks reference** (Anthropic): los hooks en Claude Code: `https://code.claude.com/docs/en/hooks` (capítulo 16).
- **OpenAI Codex, `AGENTS.md`**, incluido el límite predeterminado de 32 KiB para las instrucciones: `https://learn.chatgpt.com/docs/agent-configuration/agents-md` (capítulos 1 y 16).
