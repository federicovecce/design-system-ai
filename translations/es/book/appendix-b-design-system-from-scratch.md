<!--
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Apéndice B: un sistema de diseño desde cero

Los capítulos construyen el sistema de diseño pieza a pieza, explicando cada decisión. Este apéndice hace el camino inverso: parte de una carpeta vacía, copia de la versión de referencia lo que ya está hecho y llega, paso a paso, a un sistema de diseño que funciona, con un catálogo de Storybook y un paquete instalado en una aplicación nueva.

Nada de explicaciones largas. Cada paso tiene tres cosas: qué hacer, cómo comprobar que está hecho y la referencia al capítulo que explica el porqué.

Referencia: `design-system/chapter-15/`, la versión activa después del capítulo 15. Ya tiene cinco idiomas, los formatos del usuario, las fechas ISO y las zonas horarias, el tema oscuro, una segunda marca y una pantalla de ejemplo. Este apéndice no introduce una versión nueva del sistema de diseño. Los archivos y los comandos de esa carpeta se citan por su nombre. Todo lo que no existe en esa carpeta, y que escribes tú, está marcado como **por añadir**: el código se muestra completo y se ha probado en una copia de la carpeta, pero no está en esa carpeta. El aviso y la configuración de publicación ya están hechos en el paquete del repositorio, en la carpeta `package/`.

![Los siete pasos, de la carpeta vacía al sistema de diseño, con el mantenimiento al final](images/b-01-seven-steps.svg)

*Figura B.1: los siete pasos, de la carpeta vacía al sistema de diseño, con el mantenimiento al final.*

## Antes de empezar

Para quién es: para quien ha leído el libro y quiere su propio sistema, no el del ejemplo.

Qué obtienes al final:

- un repositorio con tokens, componentes React tipados y reglas para la IA;
- un catálogo de Storybook, generado con un comando, para publicar como sitio estático;
- un paquete npm, instalado y usado en una aplicación nueva.

### Las decisiones que hay que tomar antes de escribir código

Estas decisiones cambian los pasos siguientes. Escríbelas en un archivo, por ejemplo `docs/decisions.md`: será lo primero que lea un compañero, o un asistente de IA.

| Decisión | Pregunta | Dónde se necesita |
| --- | --- | --- |
| Nombre | ¿Cómo se llama el paquete? ¿Con un scope de empresa, por ejemplo `@my-company/design-system`? | pasos 1 y 6 |
| Marca | ¿Cuál es el color de la acción principal? ¿Qué fuente? | paso 2 |
| Idiomas | ¿Qué idiomas, y cuál es el de origen? | pasos 3 y 4 |
| Temas | ¿Necesitas el tema oscuro? ¿Hay varias marcas? | paso 4 |
| Aplicaciones | ¿Cuántas aplicaciones lo usarán, y con qué stack? | pasos 3 y 7 |
| Registro | ¿El paquete va a un registro privado o público? | paso 6 |
| Propietario | ¿Quién aprueba un token o un componente nuevo? | mantenimiento |

*Tabla B.1: las decisiones que hay que tomar antes de empezar.*

Sobre el stack: el libro usa React, TypeScript y Tailwind. Los pasos 2 y 5, es decir, tokens, reglas y comprobaciones, valen para cualquier stack. Los demás no: el paso 1 instala React y Storybook para React, el paso 3 escribe componentes React, el paso 6 construye una biblioteca React. Con otro stack, el orden del trabajo se mantiene y cambian las herramientas.

### Herramientas

- **Node.js 22.18 o posterior**: es el mínimo para desarrollar el sistema, y el `package.json` del paso 1 lo declara en `devEngines`;
- **npm**, que viene con Node;
- **Git** y un editor.

Los comandos de los bloques son los mismos en cualquier terminal: PowerShell en Windows, el terminal de macOS o de Linux.

### Qué hay ya y qué añades

La carpeta de referencia cubre los cuatro primeros pasos, salvo el aviso. El resto se añade, y este apéndice dice cómo.

| Qué | En `design-system/chapter-15/` | En este apéndice |
| --- | --- | --- |
| Tokens en formato DTCG, build y comprobaciones | sí, en `tokens/` | paso 2 |
| Comprobación automática del contraste | sí: `tokens/contrast.mjs`, dentro de `check:tokens` (capítulo 17) | script para copiar o adaptar, paso 2 |
| Button, Input, Checkbox, Card, Grid, ComboBox, Table, DateText | sí, con historias, en `src/ui/` | paso 3 |
| Aviso | no: el capítulo 15 lo incluye entre los componentes que faltan | código por añadir, paso 3 |
| Paginación, marcador de carga, error con una acción para reintentar | no: también faltan en el capítulo 15 | no se cubren: hay que proponerlos (paso 3) |
| Patrón de pantalla | sí: `docs/enterprise-screens.md` y `example-app/enterprise.tsx` (capítulo 15) | pasos 3 y 7 |
| Idiomas | sí: inglés, italiano, alemán, español y francés, en `src/i18n/` (capítulo 10) | pasos 3 y 4 |
| Formatos, fechas y zonas horarias | sí: `src/i18n/formats.ts` y `src/date/`, con sus comprobaciones y sus pruebas (capítulos 11, 12 y 13) | paso 4 |
| Tema oscuro y segunda marca | sí: `themes.dark` y `brands.brand-2` en `tokens.json` (capítulo 14) | paso 4 |
| Densidad compacta | no: en el capítulo 14 sigue siendo una propuesta | paso 4 |
| Instrucciones para la IA | sí, `CLAUDE.md` en la raíz de la base de código | plantillas en el paso 5 y en el apéndice C |
| Comprobaciones con un solo comando | sí, `npm run check` | paso 5 |
| Comprobación antes del commit | sí, `.githooks/pre-commit` en la raíz de la base de código (capítulo 17) | paso 5 |
| Pipeline de CI | no está en la carpeta: `.github/workflows/check.yml` en la raíz del repositorio del libro (capítulo 17) | archivo por añadir, paso 5 |
| Paquete publicable | no: `"private": true`, sin `exports` | configuración por añadir, paso 6 |
| Pruebas de interacción ejecutadas automáticamente | no: el addon de Vitest no está instalado (capítulo 9) | paso 5 |
| Pruebas visuales | no: el capítulo 17 las deja como decisión abierta | paso 5 |

*Tabla B.2: qué hay en la carpeta de referencia y qué añades.*

Una nota sobre la licencia. El código del repositorio del libro se distribuye con la licencia GPL v3 (archivo `LICENSE`). Si copias los scripts en tu repositorio y luego lo distribuyes, se aplican los términos de esa licencia. Si tu sistema de diseño tiene que tener otra licencia, usa los scripts como ejemplo y reescríbelos.

## Paso 1: el repositorio

### Crea la carpeta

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

### Instala las dependencias

Son las mismas del `package.json` de referencia, todas de desarrollo, con las versiones con las que se probó el libro:

```bash
npm install --save-dev typescript@7.0.2 vite@8.4.2 react@19.3.1 react-dom@19.3.1 @types/react@19.3.3 @types/react-dom@19.3.0 @vitejs/plugin-react@6.3.1 tailwindcss@4.3.5 @tailwindcss/cli@4.3.5 @tailwindcss/vite@4.3.5 storybook@11.0.5 @storybook/react-vite@11.0.5 @storybook/addon-a11y@11.0.5
```

npm las escribe en `package.json` con el símbolo `^`, como en la referencia: se permiten las versiones compatibles posteriores, y `package-lock.json` registra las instaladas. Sin los números, el comando instalaría las últimas versiones del día, que pueden tener una versión principal distinta de la probada en el libro.

### Completa `package.json`

Abre `package.json`. Pon el nombre decidido al principio, añade `"type": "module"` y `"private": true` (se quita en el paso 6), y luego el bloque `devEngines` y los scripts. Son los scripts de la carpeta de referencia, copiados sin cambios:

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

`devEngines` vale solo para quien desarrolla el sistema, es decir, para quien ejecuta `npm install` en esta carpeta: con `"onFail": "error"` la instalación se detiene (`EBADDEVENGINES`) en lugar de seguir con un aviso. La carpeta de referencia usa en cambio `engines`, que vale también para quien instala el paquete: npm avisa a cada aplicación con un Node más antiguo. El paquete del repositorio, en la carpeta `package/`, declara solo `devEngines`: los componentes se ejecutan en el navegador, y la versión de Node de la aplicación afecta a sus herramientas de build. Si quieres avisar también a las aplicaciones, añade `engines` junto a `devEngines`.

### Crea la estructura

![Las carpetas del repositorio de referencia: CLAUDE.md, tokens, components, src con ui, i18n y date, docs, example-app, styles y .storybook](images/b-02-repository-structure.svg)

*Figura B.2: las carpetas del repositorio de referencia.*

| Carpeta o archivo | Contenido | De dónde parte |
| --- | --- | --- |
| `tokens/` | `tokens.json`, los scripts `lib.mjs`, `validate.mjs`, `build.mjs`, `usage.mjs`, `fixed-colors.mjs`, `contrast.mjs`, y `example.ts`, la prueba de tipos de `tokens.ts` | los scripts y `example.ts` se copian; `tokens.json` se escribe en el paso 2 |
| `components/` | para cada componente: `README.md`, CSS, HTML de ejemplo | vacía, se llena en el paso 3 |
| `src/ui/` | los componentes React y las historias | vacía, se llena en el paso 3 |
| `src/i18n/` | `index.tsx` (contextos del idioma y del formato), `translator.ts` (el traductor y el tipo `Language`), `check.mjs`, `messages.ts`, `glossary.md`; `formats.ts` con `check-formats.mjs`, `formats.test.mjs` y la historia `Formats.stories.tsx` | el código y las comprobaciones se copian; diccionarios y glosario parten de los de referencia y se completan en los pasos 3 y 4 |
| `src/date/` | `iso.ts` (fechas ISO) y `timezones.ts` (instantes y zonas horarias), con `check-dates.mjs`, `iso.test.mjs` y `timezones.test.mjs` | se copian |
| `src/index.ts` | el único punto desde el que importan las aplicaciones | se escribe en el paso 3 |
| `docs/` | `usage-rules.md`, `breakpoint.md`, `enterprise-screens.md`; `debts.md` con su comprobación, `check-debts.mjs` (capítulo 18) | se copian y se adaptan; `debts.md` conserva las deudas que copias junto con el código |
| `example-app/` | dos páginas de prueba: `index.html` con `main.tsx`, y `enterprise.html` con `enterprise.tsx`; `error-examples.tsx`, las líneas que el compilador tiene que rechazar | las páginas se escriben en el paso 3; `error-examples.tsx` se copia |
| `styles/` | `app.css` (punto de entrada de Tailwind) y `lint.mjs` (comprobación de las clases) | se copian |
| `.storybook/` | `main.ts` y `preview.tsx`, con los selectores Language, Time zone, Format, Theme y Brand | se copian |
| `tsconfig.json`, `vite.config.ts` | TypeScript y Vite; `vite.config.ts` enumera las páginas que hay que construir | se copian |
| `.gitignore`, `.gitattributes` | archivos excluidos y archivos generados | se copian |

*Tabla B.3: carpetas y archivos del repositorio de referencia.*

El `.gitignore` de referencia excluye `node_modules/`, `dist/`, `dist-app/` y `storybook-static/`. El `.gitattributes` marca los tres archivos generados a partir de los tokens, para que aparezcan contraídos en las comparaciones (diffs).

El `package.json` de referencia no configura un linter ni un formateador para el código TypeScript: la comprobación del código es `tsc`, y la de las clases, `styles/lint.mjs`. Si quieres uno, es una dependencia más: hay que decidirla y escribirla entre las reglas, no añadirla de pasada (regla 7 de `CLAUDE.md`).

### Escribe el primer `CLAUDE.md`

Con Codex el archivo se llama `AGENTS.md`, en la misma ubicación y con el mismo contenido. Las correspondencias están en el capítulo 16, en la sección "Si usas Codex".

Al principio es corto. Dice dónde están las cosas y fija las tres reglas que valen desde el primer día:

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

### Comprueba

En este paso todavía no hay nada que comprobar: `tsc` se detiene si no encuentra archivos, y `check:tokens` lee la carpeta `components/`, que está vacía. Las primeras comprobaciones llegan en el paso 2. Haz el primer commit.

Referencias: [capítulo 1](01-why-a-design-system.md) para el papel del archivo de instrucciones; [capítulo 6](06-from-tokens-to-code.md) para los scripts de los tokens; [capítulo 7](07-tailwind-css.md) para `styles/`; [capítulo 8](08-react-components.md) para TypeScript, Vite y la carpeta `src/`; [capítulo 10](10-translations.md) para `src/i18n/`.

## Paso 2: los tokens

### Elige los valores

El primer trabajo no es código. Necesitas tres listas:

1. **Los tokens primitivos**: los colores de la marca y una escala de grises, la escala de espaciado, los radios, la fuente con tamaños, pesos y altura de línea. El archivo de referencia tiene quince colores (siete grises, dos de la marca, el blanco, tres rojos y dos de la segunda marca), cinco espaciados (de `xs` a `xl`), dos radios (`sm`, `md`) y cuatro tamaños de fuente.
2. **Los roles semánticos**: para qué sirve cada color. No "azul", sino `action.primary`. El archivo de referencia tiene quince, en cuatro grupos: `action`, `text`, `surface`, `border`, más `focus`.
3. **Los pares**: qué texto va sobre qué fondo. Los necesitas enseguida para el contraste.

Parte de los roles de referencia y cambia los tokens primitivos a los que apuntan: es la forma más rápida de tener un sistema completo con tu marca.

El archivo de referencia tiene también los grupos `themes` y `brands`, con el tema oscuro y la segunda marca: los adaptas en el paso 4. Si no los necesitas, puedes quitarlos, junto con los tokens primitivos que solo usan ellos: la validación pasa también sin ellos.

### Escribe `tokens.json`

El archivo sigue el estándar DTCG. Cada token tiene un `$value` y un `$type`. Un color es un objeto con `colorSpace`, `components` y `hex`, y los dos valores tienen que coincidir: la comprobación señala la diferencia.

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

Los tokens primitivos están en los grupos `color`, `space`, `radius` y `typography`. Los roles están en `semantic` y apuntan a un token primitivo con una referencia entre llaves:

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

Cada rol semántico tiene que tener su `$description`: la comprobación la exige, y es el texto que la IA lee para elegir el rol adecuado. El archivo de referencia tiene también el grupo `layout` (ancho mínimo de las columnas, altura máxima de las listas, puntos de corte de página) y el grupo `target` (altura mínima de los objetivos táctiles: 2,75 rem, es decir, 44 px).

### Valida y genera

```bash
npm run validate:tokens
```

```bash
npm run build:tokens
```

- `validate:tokens` comprueba el archivo antes de la build: tipos permitidos, referencias que existen, colores coherentes, una `$description` para cada rol, ningún nombre CSS duplicado. Para temas y marcas, comprueba que cada sustitución afecte a un rol existente y apunte a un token primitivo.
- `build:tokens` valida y luego escribe `tokens/tokens.css`, `tokens/tokens.ts` y `tokens/theme.css`.

El tercer comando, `npm run check:tokens`, verifica además que los archivos generados estén al día, que los componentes usen solo variables existentes, que ningún color esté escrito a mano y que los pares de roles pasen el contraste. Lee la carpeta `components/`: funciona por completo desde el paso 3, cuando existe el primer componente.

![La cadena de los tokens: el archivo validado, construido y comprobado; debajo, las comprobaciones que se ejecutan dentro de npm run check](images/b-03-token-pipeline-and-checks.svg)

*Figura B.3: la cadena de los tokens y las comprobaciones que se ejecutan dentro de `npm run check`.*

Los archivos generados no se modifican a mano. Si una comprobación falla, corrige `tokens.json` o el componente.

### Comprueba el contraste

En los capítulos 2 y 14 el contraste se calcula a mano. El capítulo 17 lo convirtió en una comprobación: `tokens/contrast.mjs`, dentro de `check:tokens`, sin dependencias. Cópialo con los demás scripts de `tokens/`. Para cada combinación de tema y marca calcula la relación de contraste WCAG 2.2 de una lista de pares de roles y la compara con el umbral: 4,5:1 para el texto, 3:1 para los bordes de los campos, el foco y las formas de los botones.

Hay dos listas, al principio del archivo, que tienes que adaptar a tus componentes:

- **`PAIRS`**: primer plano, fondo, umbral y dónde aparece el par. Cada vez que un componente pone juntos dos roles nuevos, el par entra en la lista. Un tema o una marca nuevos entran solos en la comprobación.
- **`KNOWN_LIMITS`**: los pares que se quedan por debajo del umbral por una decisión declarada. Cada entrada nombra el par exacto (tema, marca, primer plano, fondo), el motivo y un `minimum`, la relación de hoy. El script las imprime en cada ejecución, con la relación, y falla en tres casos: un par por debajo del umbral no está en la lista; un par de la lista baja de su mínimo, con un margen de 0,01 por el redondeo; una entrada ya no hace falta, porque el par ha vuelto a superar el umbral.

Con los tokens de referencia, el script comprueba 76 pares en cuatro combinaciones e imprime cinco límites conocidos: la forma de los botones primario y de peligro sobre el fondo oscuro, que se apoya en el texto blanco (capítulos 14 y 17). Las relaciones son las de los capítulos 2 y 14: 5,83:1 para el texto blanco sobre `action.primary`, 6,45:1 para `text.danger` sobre el fondo oscuro, 3,07:1 para el borde del campo de solo lectura en el tema oscuro.

Dos casos se quedan fuera de la lista, por decisión:

- el texto de los controles deshabilitados, que las WCAG eximen (capítulo 2);
- el borde `border.default`, que no hace falta para reconocer un elemento (capítulo 2).

Si tu tema oscuro tiene un verde más claro para la acción principal, los pares vuelven a superar el umbral y el script te lo dice: se detiene y te pide que quites las entradas. Una lista que se vacía es la señal de que el tema ha mejorado, y la comprobación impide que la lista se quede más amplia de lo necesario. Un límite que mejora sin superar el umbral sube su mínimo, en el mismo commit: la lista de límites conocidos es una deuda que solo puede bajar (capítulo 18).

### Comprueba

- `npm run validate:tokens` imprime el número de tokens válidos;
- `npm run build:tokens` escribe los tres archivos generados;
- `npm run check:tokens` imprime `Contrast:` sin pares por debajo del umbral fuera de los límites conocidos. Antes del paso 3, cuando `components/` está vacía, ejecuta `node tokens/contrast.mjs` por separado.

Referencias: [capítulo 2](02-design-tokens.md) para tokens primitivos, roles, nombres y contraste; [capítulo 14](14-themes-multi-brand.md) para el contraste en el tema oscuro; [apéndice A](appendix-a-dtcg.md) para el formato, tipo por tipo; [capítulo 5](05-responsive.md) para las unidades y los puntos de corte; [capítulo 6](06-from-tokens-to-code.md) para la build y los archivos generados; [capítulo 7](07-tailwind-css.md) para el tema de Tailwind.

## Paso 3: los componentes

### El orden

Construye los componentes de uno en uno, en este orden: los últimos usan los primeros. Los siete primeros están en la carpeta de referencia: para cada uno, copia el archivo en `src/ui/`, sus historias y su carpeta en `components/`, y luego adáptalo a tus tokens. Copia también `src/ui/DateText.tsx` con su historia (no tiene carpeta en `components/`): la pantalla del patrón lo importa. El último lo escribes con el código de este apéndice.

![Los ocho componentes en orden. En verde: presentes en la carpeta de referencia, con el capítulo que los explica. Con borde discontinuo: el aviso, con el código en este apéndice](images/b-04-component-order.svg)

*Figura B.4: los ocho componentes en orden; el aviso, por añadir, tiene el borde discontinuo.*

| Componente | Nombre en React | Dónde se explica |
| --- | --- | --- |
| Botón | `Button` | capítulos 3 y 8 |
| Campo | `Input` | capítulos 3 y 8 |
| Casilla de verificación | `Checkbox` | capítulo 15 |
| Tarjeta | `Card` | capítulos 3 y 8 |
| Cuadrícula | `Grid` | capítulos 4 y 8 |
| Combo box | `ComboBox` | capítulos 4 y 8 |
| Tabla | `Table` | capítulos 4, 8 y 15 |
| Aviso | `Notice` | este apéndice |

*Tabla B.4: componentes, nombres en React y capítulos que los explican.*

### Las cuatro partes de un componente

1. **CSS y README** en `components/<name>/`, más una página HTML de ejemplo donde basta un ejemplo estático. El `README.md` dice cuándo usar el componente, qué variantes y estados tiene, y las reglas. El CSS usa solo variables de `tokens.css`. El HTML muestra las variantes sin React: en la referencia lo tienen los componentes de los capítulos 3 y 4, no `Checkbox`, que tiene un estado que solo se puede fijar desde el código. El aviso tampoco lo tiene: solo tiene sentido cuando el texto cambia. Su ejemplo son las historias.
2. **El componente React** en `src/ui/<Name>.tsx`. Las variantes son tipos: una cadena no prevista no compila. Donde la accesibilidad exige un atributo, el tipo lo hace obligatorio: en `Button`, `iconOnly` sin `aria-label` no compila.
3. **Las historias** en `src/ui/<Name>.stories.tsx`: una por variante y por estado, más los casos difíciles (texto largo, sin datos, error) y al menos una en el tema oscuro. Una variante sin historia no está terminada. Los textos de las historias son claves de `src/i18n/messages.ts`, no frases escritas en el archivo: así cada historia se puede ver en cada idioma.
4. **La exportación** en `src/index.ts`, el único punto desde el que importan las aplicaciones.

Para cada componente, el trabajo se cierra con esta lista:

- [ ] el README enumera variantes y estados;
- [ ] el CSS no contiene valores fijos de color, espaciado ni fuente;
- [ ] se puede usar con el teclado, y el foco es visible;
- [ ] hay una historia para cada variante y estado, y al menos una en el tema oscuro;
- [ ] los textos de las historias son claves, presentes en todos los idiomas;
- [ ] el panel Accessibility de Storybook no señala violaciones;
- [ ] `npm run check:tokens`, `npm run check:i18n`, `npm run lint:css` y `npm run typecheck` pasan.

### El token que falta

Tarde o temprano un componente necesita un valor que los tokens no tienen: por ejemplo, un aviso de éxito, que pide un color verde que los roles no tienen. El procedimiento es siempre el mismo: no escribas el valor en el CSS, propón el token y, tras la confirmación, añádelo a `tokens.json` con su descripción. Luego regenera con `npm run build:tokens` y comprueba el contraste en cada tema.

Si el valor es un color, casi siempre es un rol nuevo en `semantic`, que apunta a un token primitivo. No se toma prestado un rol existente porque hoy tenga el color adecuado: un rol se elige por lo que significa, no por el color que tiene hoy, y en el tema oscuro los dos podrían separarse. Es el ejercicio "añade un color de éxito" del [capítulo 2](02-design-tokens.md), visto desde el lado del componente.

### El aviso (por añadir)

El aviso dice qué ha pasado y no pide nada. Se queda en la página: no es un recuadro que aparece y desaparece al cabo de unos segundos. Un mensaje con tiempo limitado no es accesible por sí solo, porque quien usa un lector de pantalla puede no llegar a tiempo.

Es la región de estado del capítulo 15, `<p role="status">`, convertida en componente: el mismo comportamiento, con un aspecto y un tono para los errores. El lector de pantalla lo anuncia cuando el texto cambia. Por eso existe siempre en la página, aunque esté vacío: una región creada junto con su texto a menudo no se anuncia.

También hereda su límite. Dos resultados iguales seguidos producen el mismo texto, y el segundo no se lee. No es la notificación temporal que el capítulo 15 incluye entre los componentes que faltan, y no la sustituye.

El aviso no pide decisiones. La confirmación de una acción destructiva sigue siendo la del capítulo 15: una `Card` en la página, con el botón `danger` y "Cancel". El aviso llega después, para decir cómo ha ido.

El código que sigue tiene el mismo contrato que el `Notice` que el paquete del repositorio, en la carpeta `package/`, exporta desde la versión 1.1.0: el mismo nombre, los mismos tonos, las mismas clases, y las mismas historias y el mismo README. Quien sigue este apéndice y luego el apéndice C ya lo tiene, y en el paso C4 lo comprueba en lugar de construirlo.

![El aviso en sus dos tonos, info y error, y vacío: se queda en la página y lo anuncia el lector de pantalla](images/b-05-notice.svg)

*Figura B.5: el aviso en sus dos tonos y vacío.*

`components/notice/notice.css`:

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

`src/ui/Notice.tsx`:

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

El estado vacío es una clase, `notice--empty`, que depende del valor que llega al componente: lo ves en el código, en el README y en las historias, en lugar de depender de cómo trata el navegador un elemento sin texto.

El borde de `1px` es una dimensión fija, como las de los demás componentes, y `npm run check:debts` lo detecta: los valores en píxeles pasan de 24 a 25, por encima del tope de `docs/debts.md`, y la comprobación se detiene. No hay un token para el grosor de los bordes: la elección es entre proponer uno o aceptar la deuda junto con los demás bordes. En la copia de prueba la aceptamos, y el tope pasó a 25 en el mismo commit. Es la regla de las deudas: una deuda puede crecer, pero solo por una decisión escrita.

Los textos de las historias son claves. El resultado correcto ya existe en `src/i18n/messages.ts`: es la clave `list.deleted` de la pantalla del capítulo 15, con el plural para el recuento. Solo hace falta una clave nueva, para el mensaje de error. Su nombre es distinto de `list.error.delete`, la clave que la aplicación del apéndice C guarda en su propio diccionario: la comprobación de textos de la aplicación rechaza una clave que existe también en el paquete. En inglés, el idioma de origen, con el comentario que da el contexto:

```ts
  // Error message in the notice of the list: it says what did not happen and what to do.
  'list.deleteFailed': 'The deletion failed. Check your connection and try again.',
```

En italiano y en español, que usan el tratamiento informal (*tu*, *tú*):

```ts
  // it
  'list.deleteFailed': "L'eliminazione non è riuscita. Controlla la connessione e riprova.",
  // es
  'list.deleteFailed': 'No se ha podido eliminar. Comprueba la conexión y vuelve a intentarlo.',
```

En alemán y en francés, que usan el tratamiento formal (*Sie*, *vous*) que exige el glosario:

```ts
  // de
  'list.deleteFailed': 'Das Löschen ist fehlgeschlagen. Prüfen Sie die Verbindung und versuchen Sie es erneut.',
  // fr
  'list.deleteFailed': 'La suppression a échoué. Vérifiez votre connexion et réessayez.',
```

Las traducciones al alemán, al español y al francés pasan `npm run check:i18n`, pero ningún hablante nativo las ha revisado: es el paso que el capítulo 10 deja a quien habla el idioma.

Las historias usan un wrapper, como las de `Button` y `Checkbox`: elige la clave según el tono y pasa el texto traducido. El componente `Notice` no cambia. `src/ui/Notice.stories.tsx`:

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

El archivo `components/notice/README.md`, completo:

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

Hay dos tonos porque los tokens de referencia tienen dos roles adecuados: el texto normal y `text.danger`. Un tono de éxito pide un color que no existe: es el ejercicio "añade un color de éxito" del capítulo 2, y sigue el procedimiento del token que falta.

Luego, la línea en `src/index.ts`, junto a los demás componentes:

```ts
export { Notice, type NoticeProps } from './ui/Notice';
```

Por último, la documentación, que forma parte del componente. `docs/enterprise-screens.md` sigue diciendo que los mensajes son un `<p role="status">`. Con el componente nuevo hay que actualizar la fila "Messages" (mensajes) de la tabla de componentes, que pasa a ser `Notice`. La lista de componentes que faltan se queda como está. La fila "Confirmation" (confirmación) sigue siendo una `Card`, y la notificación temporal y el diálogo siguen en la lista de los que faltan.

También hay que actualizar la regla 16 de `CLAUDE.md`. Hoy nombra "the notification message" (el mensaje de notificación) entre los componentes que faltan, y pide señalarlo y no crearlo: un asistente que la lea se negaría a usar `Notice`. Después del cambio nombra solo la paginación, el marcador de carga y la notificación temporal, y dice que los resultados usan `Notice` y que las confirmaciones siguen siendo una `Card` en la página. Una regla que se ha quedado atrás respecto al código es peor que una regla que falta.

### Cuándo parar

El conjunto mínimo depende de la primera aplicación:

- **un sitio con un formulario**: botón, campo, tarjeta;
- **una aplicación con datos**: añade cuadrícula, combo box, tabla y casilla de verificación, que selecciona las filas;
- **una aplicación que modifica o elimina datos**: añade el aviso; la confirmación es una tarjeta.

La paginación, el marcador de carga y un mensaje de error con una acción para reintentar no están ni en este apéndice ni en la carpeta de referencia. Los necesitas en cuanto los datos vienen de un servidor. Se añaden con el mismo procedimiento: propuesta, tokens, las cuatro partes, historias. Hasta entonces, la regla 16 de `CLAUDE.md` pide que cada pantalla declare qué estados no gestiona.

Cada componente adicional es código que hay que mantener en cada idioma y en cada tema. Añade uno cuando aparezca en tres pantallas con el mismo comportamiento, como pide `CLAUDE.md`, no antes.

### La aplicación de prueba

Escribe dos páginas. La primera, `example-app/index.html` con `main.tsx`, usa todos los componentes, como la de referencia. La segunda es una pantalla real: en la referencia es `example-app/enterprise.html` con `enterprise.tsx`, la lista de pedidos del capítulo 15, con filtros, selección, acciones masivas y panel de detalle. Sirven para dos cosas: muestran los componentes juntos, y `npm run build:app` falla si un componente no compila en una página real.

Cada página HTML tiene que figurar en `vite.config.ts`, en `rollupOptions.input`: una página sin su entrada funciona en desarrollo y falta en la build.

La pantalla es también un patrón: `docs/enterprise-screens.md` dice qué componentes usa, en qué orden, con qué estados, y los casos que hay que evitar. Es el texto que el asistente lee antes de escribir la pantalla siguiente.

### Comprueba

```bash
npm run check
```

```bash
npm run storybook
```

El primer comando ejecuta todas las comprobaciones. El segundo abre el catálogo en `http://localhost:6006`: en cada historia, prueba el teclado a mano y mira el panel Accessibility.

En la copia de prueba, con el aviso añadido:

- `npm run check` pasa, con 52 tokens y 61 claves en cinco idiomas, y con el tope de `px` en 25;
- las cuatro historias nuevas no tienen violaciones en el panel Accessibility, incluida la del tema oscuro;
- la región vacía está en la página y no ocupa espacio; cuando recibe el texto, el lector de pantalla lo anuncia: de inmediato para el tono `error`, sin interrumpir para el tono info.

Referencias: [capítulo 3](03-basic-components.md) para botón, campo y tarjeta; [capítulo 4](04-advanced-components.md) para cuadrícula, combo box y tabla; [capítulo 8](08-react-components.md) para los tipos y la aplicación de ejemplo; [capítulo 9](09-storybook.md) para las historias; [capítulo 10](10-translations.md) para las claves y el wrapper de las historias; [capítulo 14](14-themes-multi-brand.md) para las historias en el tema oscuro; [capítulo 15](15-enterprise-screens.md) para la casilla de verificación, el patrón de confirmación, la región de estado y los componentes que faltan.

## Paso 4: idiomas y temas

Los idiomas y los temas afectan a todos los componentes. Por eso el mecanismo está ahí desde el primer día: la carpeta de referencia ya lo contiene, y en el paso 3 las historias lo usan. En este paso lo adaptas a tus decisiones: tus idiomas, tu tema oscuro, tus marcas. El código se explica en los capítulos 10 y 14; aquí tienes el orden del trabajo.

![Cinco idiomas por dos temas: tres celdas que hay que abrir siempre en el catálogo, las demás solo cuando cambia un rol o un texto](images/b-06-languages-and-themes-in-storybook.svg)

*Figura B.6: cinco idiomas por dos temas; las celdas que hay que abrir siempre y las que hay que abrir cuando cambia un rol o un texto.*

### Los idiomas

1. **Elige el idioma de origen.** Es el único que una persona escribe a mano. En la referencia es el inglés: el diccionario `en` de `src/i18n/messages.ts`. Los demás idiomas tienen las mismas claves, y el tipo `Dictionary` no compila si falta una.
2. **Declara tus idiomas.** En `src/i18n/translator.ts` hay tres sitios: el tipo `Language`, la lista `languages` y el objeto `dictionaries`. El selector de Storybook lee la lista, y la comprobación encuentra los diccionarios por sí sola. Para quitar un idioma, quitas las mismas tres entradas y su diccionario.
3. **Escribe el glosario antes de traducir.** Es `src/i18n/glossary.md`: los términos del producto con una traducción fija, y el tono de cada idioma.
4. **Da un contexto a cada clave.** El comentario encima de la clave, en el diccionario de origen, dice dónde aparece el texto, quién lo lee y qué longitud puede tener. El nombre de la clave dice el rol (`action.save`), no el contenido.
5. **Traduce con la IA, revisa a mano.** Escribe solo el idioma de origen; `npm run check:i18n` enumera las claves que faltan en los demás; el asistente las traduce con el glosario y los comentarios; una persona revisa los textos legales, los errores críticos y el tono. El prompt está en el capítulo 10.
6. **No concatenes.** Una frase con un número es una clave con una variable, y el plural pasa por `plural()`. Las fechas, los números y las monedas se formatean con `useFormatters()`, nunca con `Intl` en la página (regla 17). Un estado en los datos es un código (`'shipped'`), y el texto viene de una clave (`status.shipped`): así los filtros y las acciones no dependen del idioma.
7. **Busca los textos que se han quedado en el código.** Los componentes que reciben el texto como propiedad están bien: `Button`, `Input` y el aviso de este apéndice. En la referencia, algunos textos se quedan en inglés, el idioma de origen, sea cual sea el idioma seleccionado: los textos internos de `ComboBox` ("No results." y las etiquetas de los chips), las historias de `Card`, `Grid`, `Table` y `ComboBox`, y `example-app/main.tsx`. La pantalla `example-app/enterprise.tsx` ya está convertida: es el modelo que hay que seguir. Son la deuda `texts` de `docs/debts.md`, a la que remite la regla 12 de `CLAUDE.md`. En un sistema que nace ahora, conviene cerrarlos antes del segundo idioma. `ComboBox` necesita propiedades nuevas: es lo que señala el ejercicio del capítulo 10.

Con un solo idioma, mantén las claves de todos modos y deja un único diccionario. El segundo idioma será un archivo más, no una búsqueda por todas las pantallas.

Las bibliotecas de traducción (el capítulo 10 presenta i18next y FormatJS) son dependencias nuevas: se deciden, no se añaden de pasada. El capítulo enumera las señales que indican cuándo hacen falta.

### Formatos, fechas y zonas horarias

La carpeta de referencia separa el idioma de los textos del formato del usuario (capítulo 11), guarda las fechas en ISO (capítulo 12) y los instantes en UTC (capítulo 13). El código se copia sin cambios; hay tres decisiones que adaptar:

1. **Las regiones de formato.** La lista `regions` de `src/i18n/formats.ts` dice qué formatos puede elegir el usuario. El selector Format de Storybook la lee.
2. **Las zonas horarias de prueba.** La lista `demoTimeZones` de `.storybook/preview.tsx` dice qué zonas horarias prueba el catálogo. Pon las de tus usuarios, más una lejana.
3. **Los días festivos.** Los cálculos de días hábiles reciben los días festivos como lista: la lista pertenece a la aplicación, no al sistema de diseño.

Las comprobaciones son `check:formats`, `check:dates` y `check:timezones`, ya dentro de `check`. La regla 17 y las secciones "Dates" (fechas) y "Time zones" (zonas horarias) de `CLAUDE.md` se copian tal cual.

### Los temas

1. **Enumera los roles que cambian**, no los colores. En la referencia, el tema oscuro declara diez roles: superficies, textos, bordes y foco. Ocho cambian de valor; dos bordes se quedan igual, pero se declaran para que su contraste sobre el fondo oscuro quede escrito. Las acciones no cambian.
2. **Escribe el tema en `tokens.json`**, en el grupo `themes`. Cada entrada sustituye un rol que ya existe en `semantic`, con una referencia a un token primitivo: nunca un valor fijo, nunca otro rol. El tema declara en `$extensions` si es claro u oscuro. La validación comprueba cada una de estas cosas.
3. **Regenera** con `npm run build:tokens`. La build de referencia ya escribe un bloque `[data-theme="dark"]` en `tokens/tokens.css` y en `tokens/theme.css`: no hace falta ampliarla.
4. **Comprueba el contraste en cada tema** con `npm run check:tokens`, que ejecuta el script del paso 2. Un rol que no pasa se corrige en el tema, no en el componente. Si ningún token primitivo sirve, propones uno nuevo: en el capítulo 14 es la historia de `color.neutral.800`.
5. **No toques los componentes.** Si un componente cambia de color solo después de modificar su CSS, contenía un valor fijo o un token primitivo. En el código no hay condiciones sobre el tema, y con Tailwind no se usa la variante `dark:`: `npm run lint:css` la rechaza.
6. **Añade una historia oscura por componente**, sobre los estados de más riesgo. Se fija con `parameters: { theme: 'dark' }`, como en las historias del paso 3.
7. **Activa el tema en la aplicación.** El tema es el atributo `data-theme="dark"` en `<html>` o en un contenedor. El atributo cambia las variables, no pinta nada: el contenedor tiene que tener `surface.default` como fondo y `text.default` como color del texto. Sin eso, en el tema oscuro la página toma el fondo oscuro predeterminado del navegador: parece que funciona, pero las tarjetas tienen un color distinto del de la página (capítulo 15). El script que recuerda la elección del usuario se describe en el capítulo 14, y no está en el repositorio.

### Las marcas

Una marca adicional es una entrada en `brands`, no una copia de los componentes. Sustituye unos pocos roles con tokens primitivos propios: en la referencia, `brand-2` cambia `action.primary`, `action.primaryHover` y `focus`. La build la escribe como un bloque `[data-brand="brand-2"]`.

Tres cosas que hay que saber antes de añadir una:

- **Dale su nombre real.** `brand-2` es un nombre de ejemplo.
- **Si tema y marca sustituyen el mismo rol, gana el tema**, aunque estén en elementos distintos. Lo garantiza un bloque generado por la build.
- **Una marca tiene los mismos valores en todos los temas.** Si una marca pide colores distintos en el tema oscuro, este mecanismo no basta: el capítulo 14 explica el límite y el camino del Resolver.

Con una sola marca, quita `brands` y los tokens primitivos `brand2`: la validación pasa también sin ellos.

### La densidad

En el capítulo 14 la densidad compacta es una propuesta, no código: necesitaría tokens nuevos y una validación ampliada. En la carpeta de referencia no hay nada que copiar. Si la necesitas, la propuesta del capítulo es el punto de partida.

### Comprueba

- `npm run check:i18n` imprime el número de claves y de idiomas, sin errores;
- `npm run check:tokens` valida temas y marcas y comprueba los archivos generados;
- `npm run check:tokens` no encuentra pares por debajo del umbral fuera de los límites conocidos, en ninguna combinación;
- `npm run check:formats`, `npm run check:dates` y `npm run check:timezones` pasan;
- en el catálogo, los selectores Language, Format, Time zone, Theme y Brand cambian las historias sin cambiar los componentes.

No hace falta abrir todas las combinaciones. El criterio del capítulo 14: compruebas una combinación cuando cambia un rol que el componente usa. Para los idiomas, mira las historias `LongText` en el idioma con las palabras más largas: en la referencia es el alemán.

En la copia de prueba: quitando el alemán de los tres sitios y del archivo de los diccionarios, `tsc` y `check:i18n` pasan con cuatro idiomas, pantalla incluida; quitando `brands` y los tokens primitivos `brand2`, o también `themes`, `tokens/validate.mjs` pasa.

Referencias: [capítulo 10](10-translations.md) para claves, plurales, formatos, idiomas de derecha a izquierda, bibliotecas y traducción con la IA; [capítulo 14](14-themes-multi-brand.md) para tema oscuro, marcas y densidad; [capítulo 15](15-enterprise-screens.md) para textos y temas en una pantalla entera.

## Paso 5: reglas y comprobaciones

### El `CLAUDE.md` completo

El archivo del paso 1 crece junto con el sistema: cada capítulo del libro se cierra con las reglas que añade. Al final tiene estas secciones, como el de la raíz de la base de código:

| Sección | Qué contiene |
| --- | --- |
| "Index by topic" (índice por tema) | las reglas agrupadas por tema, y qué acciones exigen preguntar antes |
| "Sources of truth" (fuentes de verdad) | dónde están tokens, componentes, reglas de uso, textos y glosario; qué archivos se generan; qué versión está activa |
| "Rules" (reglas) | las reglas numeradas: tokens, reutilización, variantes, accesibilidad, textos, dependencias, Tailwind, React, historias, traducciones, temas, marcas, contraste por tema, pantallas y formatos |
| Secciones por tema | fechas, zonas horarias, responsive, qué entra en el sistema de diseño |
| "How to work" (cómo trabajar) | qué leer antes de un cambio; cómo se propone un token; qué no hacer sin una petición |
| "Example" (ejemplo) | una petición, con el código que hay que escribir y el que no |

*Tabla B.5: las secciones del archivo de instrucciones.*

Cuatro criterios para escribirlo:

- **Cada regla tiene una comprobación o un ejemplo.** "Usa solo tokens" se verifica con `check:tokens`; "textos claros" tiene el ejemplo "Guardar", no "OK". Una regla sin ninguna de las dos se ignora. En la referencia, la regla 15, sobre el contraste por tema, tiene su comprobación desde el capítulo 17: el script del paso 2. Las reglas de responsive, en cambio, no tienen ninguna, y lo dicen.
- **Dice también lo que no está terminado.** La regla 12 remite a la deuda `texts` de `docs/debts.md`, que enumera los archivos cuyos textos todavía no son claves: así el asistente no los toma como modelo que copiar. La regla 16 nombra los componentes que faltan, y pide señalarlos en lugar de crearlos.
- **Las rutas son reales.** Si el archivo dice `src/ui/`, la carpeta existe. Una ruta equivocada hace perder la confianza en todo lo demás.
- **Corto.** El detalle está en `docs/usage-rules.md` y en los README de los componentes; `CLAUDE.md` remite a ellos.

El método completo, con ejemplos de qué hacer y qué no hacer, es el tema del capítulo 16.

### Las comprobaciones

| Comando | Qué comprueba | En la carpeta de referencia |
| --- | --- | --- |
| `npm run check:tokens` | tokens válidos, archivos generados al día, variables existentes, ningún color escrito a mano, contraste de los pares de roles en cada tema y marca | sí |
| `npm run check:i18n` | las mismas claves y las mismas variables en todos los idiomas | sí |
| `npm run check:formats` | ningún `Intl` ni código de idioma fuera del módulo de formatos; pruebas de los formateadores | sí |
| `npm run check:dates` | ninguna forma que desplace el día; pruebas de las fechas ISO | sí |
| `npm run check:timezones` | pruebas de zonas horarias, cambios de hora y recurrencias | sí |
| `npm run lint:css` | las clases existen en el tema, sin valores arbitrarios, sin la variante `dark:` | sí |
| `npm run typecheck` | tipos de componentes, historias y aplicación de prueba | sí |
| `npm run build:app` | las páginas de la aplicación de prueba compilan, pantalla incluida | sí |
| `npm run build:storybook` | el catálogo se construye | sí |

*Tabla B.6: los comandos de comprobación y qué verifican.*

`npm run check` los ejecuta en secuencia y se detiene en el primero que falla. Úsalo antes de cada commit y antes de cada publicación.

Dos cosas que `check` no hace:

- **No ejecuta las funciones `play` de las historias.** Se ejecutan cuando abres la historia en el catálogo. Para ejecutarlas todas juntas necesitas el addon de Storybook para Vitest, con Vitest y un navegador de prueba: son dependencias nuevas, descritas en el capítulo 9.
- **No compara el aspecto.** Una prueba visual guarda una imagen de cada historia y la compara con la anterior. El capítulo 17 enumera las decisiones que hay que tomar antes de añadirla, y la deja como decisión abierta.

### La pipeline de CI

La carpeta de referencia no tiene pipeline. Este archivo está **por añadir**, y es un ejemplo para GitHub Actions: guárdalo como `.github/workflows/check.yml`. No se ejecutó para este apéndice; los dos comandos que lanza, sí. Los números después de la arroba (`@v7`) son las versiones principales de las dos acciones (verificado en diciembre de 2026 en las páginas de las acciones en GitHub): antes de guardarlo, comprueba cuál es la más reciente. Una etiqueta como `@v7` la puede mover quien publica la acción; fijar la acción al identificador completo de un commit es la práctica más segura. El repositorio del libro tiene un ejemplo más amplio, `.github/workflows/check.yml`, con un job para cada carpeta.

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

Con otro servicio cambia el archivo, no los comandos: `npm ci` en un entorno limpio, y luego `npm run check`. Hay una regla que configurar en el servicio: un cambio no entra en la rama principal si `check` falla.

Hasta que exista la pipeline, la comprobación antes del commit del capítulo 17 cubre el trabajo diario: copia `.githooks/pre-commit`, quita la línea `node ai/check-rules.mjs` (tu repositorio no tiene ese script), adapta la carpeta en la que ejecuta `npm run check` y actívala con `git config core.hooksPath .githooks`. Se puede saltar con `--no-verify`, y por eso no sustituye a la pipeline.

Referencias: [capítulo 6](06-from-tokens-to-code.md) para las comprobaciones de los tokens; [capítulo 7](07-tailwind-css.md) para `lint:css`; [capítulo 9](09-storybook.md) para los cuatro niveles de prueba; [capítulo 10](10-translations.md) para `check:i18n`; [capítulo 14](14-themes-multi-brand.md) para las reglas 13, 14 y 15; [capítulo 15](15-enterprise-screens.md) para la regla 16; [capítulo 16](16-rules-for-ai.md) para las reglas; [capítulo 17](17-verification.md) para las pruebas visuales y la lista de verificación.

## Paso 6: la publicación

Todo este paso está **por añadir**: el `package.json` de referencia tiene `"private": true` y no declara qué exponer. La configuración que sigue se probó en una copia de la carpeta: el paquete se construye, se empaqueta y se instala en una aplicación nueva.

![De las fuentes al paquete, y del código al catálogo de Storybook](images/b-07-package-and-catalog.svg)

*Figura B.7: de las fuentes al paquete, y del código al catálogo de Storybook.*

### Qué entra en el paquete

| Contenido | Archivo | Quién lo necesita |
| --- | --- | --- |
| Componentes compilados, traductor y diccionarios | `dist-lib/index.js` | la aplicación |
| Tipos | `dist-lib/types/` | TypeScript y la IA, que lee ahí las propiedades |
| Estilos de los componentes | `dist-lib/components.css` | la aplicación |
| Variables de los tokens, con los bloques de tema y de marca | `tokens/tokens.css` | los componentes |
| Tema de Tailwind, con los mismos bloques | `tokens/theme.css` | las utilidades de la aplicación |
| Tokens de origen | `tokens/tokens.json` | la IA, que lee ahí las descripciones |
| Reglas de uso, puntos de corte de página y patrón de pantalla | `docs/usage-rules.md`, `docs/breakpoint.md`, `docs/enterprise-screens.md` | las personas y la IA |
| Glosario | `src/i18n/glossary.md` | quien traduce los textos de la aplicación |

*Tabla B.7: el contenido del paquete publicado.*

Las historias, la aplicación de prueba y los scripts se quedan fuera, también los de `docs/`: por eso `files` enumera los documentos uno a uno, en lugar de la carpeta.

Los diccionarios entran en el paquete porque `src/index.ts` exporta `LanguageProvider` y `useTranslator`. Es el mecanismo del capítulo 10, con un límite que aquí se ve: hay un solo diccionario, dentro del sistema de diseño. Los textos de producto de una aplicación viven en la aplicación, con las mismas reglas. Pero el `t()` del paquete acepta solo las claves del sistema de diseño: una aplicación no puede añadir ninguna. Necesita un diccionario propio, con un traductor propio. Hay dos caminos: copiar `src/i18n/index.tsx` y `check.mjs` en la aplicación, con un archivo `messages.ts` para los textos de producto, o usar una biblioteca. El capítulo 10 enumera las señales que indican cuándo compensa la segunda.

`src/i18n/glossary.md` también entra en el paquete: quien traduce los textos de la aplicación usa los mismos términos que el sistema de diseño.

### La build de la biblioteca

Vite ya está entre las dependencias y tiene un modo para bibliotecas: no necesitas una herramienta nueva. Crea `vite.lib.config.ts`:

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

`tsc` escribe los tipos, con una configuración aparte que excluye las historias. Crea `tsconfig.lib.json`:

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

Añade `dist-lib/` a `.gitignore`.

### El `package.json`

Quita `"private": true` y añade estos campos. El nombre es el decidido al principio: `@federicovecce/design-system` es el nombre elegido para el paquete.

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

- `files` dice qué entra en el paquete. Sin él, entraría el repositorio entero.
- `exports` dice qué se puede importar y con qué nombre. Todo lo demás es privado: una aplicación no puede importar un archivo interno, y tú puedes moverlo sin romper nada a nadie.
- `types`, junto al que está dentro de `exports`, es para las herramientas que no leen `exports`.
- `peerDependencies` dice que React lo aporta la aplicación. Así no hay dos copias. Tailwind es una dependencia opcional (`peerDependenciesMeta`): solo la necesita la aplicación que importa `theme.css`, y quien lo usa tiene que tener la versión 4.

El paquete es **solo ESM**: `dist-lib/index.js` usa `import` y `export`, y no hay una versión CommonJS. Eso está bien para las aplicaciones con un bundler, como la de Vite del apéndice C. La condición `"default"` junto a `"import"` ayuda a las herramientas que no piden la condición `import`, pero no transforma el archivo: un entorno CommonJS, como Jest en su configuración predeterminada, no lo carga.

El paquete es además **para aplicaciones cliente**. Los componentes usan estado y efectos de React, y en un framework con componentes de servidor, como Next.js, el archivo tiene que llevar la directiva `"use client"` al principio: se añade con una opción de la build de Vite, y el paquete del repositorio no lo hace.

Hay dos decisiones sobre el CSS que hay que tomar ahora, porque cambiarlas después de la primera versión rompe cosas:

- **La capa.** El CSS de los componentes no está en una `@layer`, así que gana a las utilidades de Tailwind, que están en la capa `utilities`. Es una decisión: un componente no cambia de aspecto por una clase añadida desde fuera. `className` sirve para colocarlo en la página (márgenes, alineación en una cuadrícula), no para cambiar sus colores ni su espaciado: un aspecto distinto necesita una variante. Escríbelo en los README de los componentes que aceptan `className`, como hacen los de `Button` y `Checkbox`.
- **El prefijo.** Las clases de la carpeta de referencia no tienen prefijo, y dos chocan con utilidades de Tailwind: `.grid` (`display: grid`) y `.table` (`display: table`). En una aplicación con Tailwind, la clase del componente y la utilidad se convierten en una sola regla, decidida por el orden de los archivos. El paquete del repositorio las renombró a `.ds-grid` y `.ds-table`, con todo su bloque (`ds-grid__item`, `ds-table-wrap`, `ds-table__caption` y las demás): CSS, HTML de ejemplo, README y los componentes `Grid` y `Table`. Si tu sistema va a servir a varias aplicaciones, pon prefijo a todas las clases; si no, al menos a las que chocan.

Y dos scripts:

```json
"build:lib": "vite build -c vite.lib.config.ts && tsc -p tsconfig.lib.json",
"prepack": "npm run build:lib",
"prepublishOnly": "npm run check"
```

`prepack` se ejecuta automáticamente antes de cada `npm pack` y de cada `npm publish`: el archivo empaquetado siempre contiene una build reciente, aunque te hayas olvidado de lanzarla. `prepublishOnly` se ejecuta solo antes de `npm publish`: un paquete que no pasa las comprobaciones no sale.

### Las instrucciones para las aplicaciones

El `CLAUDE.md` de la raíz del repositorio habla a quien modifica el sistema de diseño: no entra en el paquete, y de hecho no está en el campo `files`. Quien usa el sistema necesita otro archivo, con otras rutas: lo escribe cada aplicación, en su propia raíz, y remite a los archivos del paquete instalado. Cómo escribirlo es el paso C2 del [apéndice C](appendix-c-application.md).

### Comprobación antes de publicar

```bash
npm run build:lib
```

```bash
npm pack --dry-run
```

El segundo comando enumera los archivos que entrarían en el paquete, sin publicar nada. En la copia de prueba son 26 archivos, 30 kB comprimidos: los componentes, los tipos (incluidos los de los módulos de formatos, fechas y zonas horarias), los tres archivos de tokens, los documentos de `docs/`, el glosario y `package.json`. Si en la lista aparecen las historias, `example-app/` o un script, corrige `files`.

Leer la lista a ojo encuentra los archivos de más, pero no los que faltan. El paquete del repositorio tiene una comprobación para esto, `scripts/check-package.mjs`, dentro de su `npm run check` (`check:package`): ejecuta la build, pide a `npm pack --dry-run --json` la lista de archivos y verifica que esté cada archivo prometido por `types` y `exports`. Un archivo que se ha caído de `files`, o que la build ha renombrado, no da ningún error a quien desarrolla el paquete: rompe la importación en la aplicación. Copia el script en la carpeta `scripts/` y añádelo a `check`. El script funciona también en Windows, donde `npm` es un archivo `.cmd`: por eso, en la pipeline del repositorio, el paquete tiene también un job en Windows. Para comprobaciones más amplias existen `publint`, que lee el `package.json`, y `@arethetypeswrong/cli`, que prueba los tipos en las distintas formas de resolver los módulos: son dependencias nuevas, que hay que decidir. La prueba real de instalación sigue siendo una aplicación: en el repositorio del libro, es el job de la pipeline que instala el paquete en la aplicación del apéndice C y ejecuta su `npm run check`.

### El registro

- **Registro público.** Cualquiera puede instalar el paquete. Un paquete con scope se publica con `npm publish --access public`.
- **Registro privado.** Solo quien tiene acceso puede instalarlo. La dirección del registro se escribe en el archivo `.npmrc` del repositorio y de las aplicaciones, para el scope elegido. La dirección y las credenciales las proporciona quien gestiona el registro: las credenciales nunca entran en el repositorio.

Publicar es una acción que no se puede deshacer del todo: una versión publicada no se puede sobrescribir. Por eso se hace a mano, o con una pipeline que solo arranca a partir de una etiqueta de versión, y nunca la hace un asistente de IA sin una petición explícita.

### Versiones y registro de cambios

El número de versión es una promesa a quien usa el paquete. Tiene tres partes, y cada cambio hace subir una de ellas.

![Tres preguntas seguidas deciden el número: rompe el código de quien lo usa, añade algo o corrige](images/b-08-which-version-number.svg)

*Figura B.8: tres preguntas seguidas deciden qué parte del número de versión sube.*

| Cambio | Ejemplo | Sube |
| --- | --- | --- |
| Rompe el código de quien lo usa | un componente, una propiedad o un token eliminados o renombrados; un valor predeterminado cambiado | la primera parte: 1.4.2 pasa a 2.0.0 |
| Añade sin romper | un componente, una variante o un token nuevos | la segunda: 1.4.2 pasa a 1.5.0 |
| Corrige sin cambiar el contrato | un error de foco, una errata en una descripción | la tercera: 1.4.2 pasa a 1.4.3 |

*Tabla B.8: qué parte del número de versión sube.*

Un caso típico de los sistemas de diseño: cambiar el valor de un token, por ejemplo un verde más oscuro para `action.primary`. El código de las aplicaciones no se rompe, pero el aspecto cambia en todas partes. Trátalo como una adición (segunda parte) y destácalo en el registro de cambios.

El comando que actualiza el número y crea la etiqueta de Git:

```bash
npm version minor
```

El registro de cambios es el archivo `CHANGELOG.md`, en la raíz. Una entrada por versión, escrita para quien usa el sistema:

```markdown
## 1.5.0

### Added
- `Notice` component, with the `info` and `error` tones.

### Changed
- `action.primary` now points to `brand.700`: primary buttons are darker.

### To do in applications
- Nothing. If you have visual tests, the images of the primary buttons change.
```

La última sección es la más útil: le dice a quien actualiza qué tiene que hacer, aunque la respuesta sea "nada".

### El catálogo

```bash
npm run build:storybook
```

El resultado es la carpeta `storybook-static/`: un sitio estático, para publicar en cualquier servicio que aloje archivos. Publícalo con cada versión, en la misma dirección: es el sitio donde diseñadores, desarrolladores y testers miran los componentes sin instalar nada. Quien tenga la dirección ve el catálogo: si los componentes son confidenciales, necesitas un servicio con acceso controlado.

Referencias: [capítulo 9](09-storybook.md) para el catálogo; [capítulo 10](10-translations.md) para la frontera entre los textos del sistema de diseño y los de la aplicación; [capítulo 18](18-evolution.md) para la evolución del sistema.

## Paso 7: instalarlo en una aplicación nueva

Este paso se probó con el paquete del paso 6, instalado desde el archivo producido por `npm pack` en una aplicación Vite nueva: `tsc` y la build pasan.

El paso muestra dos cosas: que el paquete se instala y que el tema llega. Una aplicación entera, con varias páginas, datos, formularios, idiomas y preferencias, es el apéndice C.

### Instala

En la aplicación, con React, Vite y Tailwind ya instalados:

```bash
npm install @federicovecce/design-system
```

El comando funciona si el paquete está en un registro. El repositorio del libro, en cambio, guarda el archivo producido por `npm pack`, en la carpeta `package/`, y el apéndice C lo instala desde ahí (`npm install ../package/federicovecce-design-system-1.1.0.tgz`): esto es para el libro, que tiene que funcionar sin registro. Con varias aplicaciones, el paquete se publica en un registro, privado (npm con una organización, GitHub Packages) o público, y lo publica la pipeline, no una persona desde su equipo. En el registro público de npm, desde un repositorio público y desde GitHub Actions o GitLab, el paquete puede llevar además la prueba de qué workflow y qué commit lo construyeron (*provenance*): la añade `npm publish --provenance`, o la publicación de confianza (trusted publishing), que no exige guardar un token en la pipeline. Con un registro privado, o desde un repositorio privado, esa prueba no existe.

### Importa el tema y los estilos

En el CSS de entrada de la aplicación, por ejemplo `src/app.css`:

```css
/* Tailwind with the design system theme: the utilities come from the tokens. */
@import "tailwindcss";
@import "@federicovecce/design-system/theme.css";
```

En el archivo de arranque, por ejemplo `src/main.tsx`, antes de los componentes:

```tsx
import './app.css';
import '@federicovecce/design-system/tokens.css';
import '@federicovecce/design-system/components.css';
```

Los tres archivos hacen cosas distintas: `theme.css` da a Tailwind los nombres de las utilidades (`p-md`, `bg-action-primary`), `tokens.css` define las variables que leen los componentes, `components.css` contiene los estilos de los componentes. Si un componente aparece sin estilo, falta uno de los dos últimos. Los bloques del tema oscuro y de las marcas están dentro de los dos primeros: no hay ningún archivo adicional que importar.

### Una página de prueba

El resto de `src/main.tsx`, debajo de las importaciones de estilos: un botón primario con el texto tomado del diccionario del sistema de diseño.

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

El paso está terminado cuando el botón aparece con el color de la acción principal del tema, y no con el estilo predeterminado del navegador, y el espacio a su alrededor corresponde a `p-lg`. Si el botón tiene el estilo correcto pero falta el espacio, falta `theme.css` en `app.css`. La build no lo señala: Tailwind ignora en silencio las clases que no conoce. Para darte cuenta necesitas una comprobación de las clases, como el `lint:css` del sistema de diseño, que el apéndice C lleva a la aplicación (paso C3).

### Qué se queda fuera

Las páginas, los datos, los formularios, los textos propios de la aplicación, las preferencias, los temas de producto y el archivo de instrucciones para el asistente de la aplicación no están en este paso. Están en el apéndice C, paso a paso.

## Mantenerlo en el tiempo

### Actualizar las aplicaciones

Cada aplicación declara la versión que usa. El rango predeterminado de npm (`^1.4.2`) permite correcciones y adiciones, y nunca una versión que rompe. Permitir no es recibir: la versión instalada es la que está escrita en `package-lock.json`, y se queda así hasta que alguien ejecuta `npm update @federicovecce/design-system`. Una aplicación que nadie actualiza se queda quieta aunque tenga el rango correcto.

Para una versión que rompe, la secuencia es esta:

1. **Anuncia antes de quitar.** En la versión anterior, marca como obsoleto lo que va a desaparecer: en el README del componente, en el registro de cambios y, para un token, en su `$description`.
2. **Mantén lo antiguo y lo nuevo juntos** durante al menos una versión, cuando sea posible.
3. **Escribe los pasos de migración** en el registro de cambios: qué buscar en el código y con qué sustituirlo. Son instrucciones que puedes dar tal cual a un asistente de IA.
4. **Quita**, y haz subir la primera parte del número.

Antes de cambiar un token existente, busca dónde se usa: en el sistema de diseño, con una búsqueda del nombre de la variable; en las aplicaciones, preguntando a quien las mantiene.

### Quién decide qué entra

Una petición pasa por tres preguntas, en este orden:

1. **¿Ya hay algo que lo hace?** A menudo sí, con otro nombre. La respuesta es una referencia a la documentación, y quizá una descripción que mejorar.
2. **¿Lo necesita más de una pantalla?** Si se necesita una sola vez, se queda en la aplicación, construido con los tokens. Un componente entra cuando aparece en tres pantallas con el mismo comportamiento, como dice `CLAUDE.md`; un token o una variante cuestan menos, y pueden entrar antes.
3. **¿Es un token, una variante o un componente?** El token es el cambio más pequeño; el componente nuevo, el más grande.

Una propuesta tiene cuatro líneas: el problema, con la pantalla donde aparece; qué se añade; por qué no basta lo que existe; qué cambia para quien ya usa el sistema. La carpeta de referencia tiene el procedimiento en `docs/usage-rules.md`, en la sección "How to change the design system" (cómo cambiar el sistema de diseño).

Una excepción, es decir, una pantalla que por un buen motivo no sigue el sistema, no se esconde: se escribe en el código con un comentario que dice por qué y hasta cuándo. Una excepción sin fecha de caducidad es una variante no documentada.

### Las señales de que el sistema no se usa

| Señal | Causa probable | Qué hacer |
| --- | --- | --- |
| Colores y tamaños fijos en las aplicaciones | falta un token, o la comprobación no se ejecuta en la aplicación | añade el token; lleva `lint:css` a la aplicación |
| Botones y campos recreados en las páginas | el componente no cubre un caso, o no se encuentra | mira el caso: es una variante que añadir o una página que corregir |
| La IA ignora los componentes | la aplicación no tiene archivo de instrucciones, o las rutas están mal | revisa `CLAUDE.md` y las rutas que cita |
| Aplicaciones paradas en una versión antigua | actualizar cuesta demasiado | escribe mejores pasos de migración; rompe con menos frecuencia |
| Dejan de llegar peticiones | los desarrolladores han dejado de preguntar y lo hacen por su cuenta | habla con los desarrolladores; mira lo que han construido sin el sistema |

*Tabla B.9: señales de que el sistema no se usa, causas y remedios.*

La última es la más grave, y es la única que ningún script encuentra.

Referencias: [capítulo 18](18-evolution.md) para hacer evolucionar el sistema sin romper lo que existe.

## Lista de verificación final

Antes de empezar:

- [ ] Decisiones escritas: nombre, marca, idiomas, temas, aplicaciones, registro, propietario.

Paso 1, el repositorio:

- [ ] Dependencias instaladas, scripts en `package.json`, estructura creada.
- [ ] Primer `CLAUDE.md` en la raíz.

Paso 2, los tokens:

- [ ] `tokens.json` en formato DTCG, con una `$description` para cada rol.
- [ ] `npm run validate:tokens` y `npm run build:tokens` pasan.
- [ ] `tokens/contrast.mjs` no encuentra pares por debajo del umbral fuera de los límites conocidos, en ningún tema y con ninguna marca.

Paso 3, los componentes:

- [ ] Cada componente tiene README, CSS, tipos y una historia por variante y estado, más una en el tema oscuro.
- [ ] Los textos de las historias son claves, presentes en todos los idiomas.
- [ ] Cada componente se puede usar con el teclado, con foco visible.
- [ ] El panel Accessibility no señala violaciones.
- [ ] La aplicación de prueba usa todos los componentes, y tiene al menos una pantalla real con su patrón en `docs/`.
- [ ] Los documentos dicen qué componentes faltan.

Paso 4, idiomas y temas:

- [ ] Idiomas declarados, glosario escrito, un comentario para cada clave.
- [ ] `npm run check:i18n` pasa; los textos que siguen en el código son una deuda en `docs/debts.md`, a la que remite `CLAUDE.md`.
- [ ] Cada tema y cada marca están en los tokens, con referencias a tokens primitivos.
- [ ] El contraste está verificado para cada tema y cada marca.
- [ ] Ningún componente se ha modificado por un tema.

Paso 5, reglas y comprobaciones:

- [ ] `CLAUDE.md` completo, con rutas reales.
- [ ] `npm run check` pasa.
- [ ] La pipeline ejecuta `npm ci` y `npm run check` en cada cambio; mientras no exista, la comprobación antes del commit está activada.

Paso 6, la publicación:

- [ ] `npm run build:lib` pasa, `npm pack --dry-run` enumera solo los archivos previstos, y cada archivo prometido por `exports` está en el archivo empaquetado.
- [ ] Las clases que chocan con utilidades de Tailwind tienen prefijo; `className` está documentado como posicionamiento.
- [ ] Versión y `CHANGELOG.md` actualizados.
- [ ] Paquete publicado en el registro elegido; catálogo publicado.

Paso 7, la prueba de instalación:

- [ ] El paquete está instalado; tema, tokens y estilos están importados.
- [ ] La página de prueba muestra el botón con el color de la acción principal del tema.

Mantenimiento:

- [ ] Hay un propietario, y un sitio al que llegan las peticiones.
- [ ] Cada versión que rompe tiene sus pasos de migración.
