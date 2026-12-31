<!--
Dependencias: apéndice B; capítulos 8, 10, 11, 12, 13, 14, 15, 16, 17 y 18
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Apéndice C: una aplicación con el sistema de diseño y la IA

El apéndice B termina con un paquete publicado y una página de prueba con un botón. Este apéndice cuenta lo que pasa después: cómo se construye una aplicación entera sobre ese paquete, dejando que un asistente de IA escriba el código.

La aplicación es una pequeña aplicación de gestión de pedidos de la empresa ficticia Acme Inc. Tiene una barra superior con la marca y el inicio de sesión, una barra lateral, la lista de pedidos, el detalle, la creación y la edición, datos que llegan de un servidor, cinco idiomas, las preferencias y el tema oscuro. Está en la carpeta `app/` de la base de código. La copia publicada en GitHub Pages es la aplicación de la edición italiana. La de esta edición, la de la base de código en inglés, la construyes del mismo modo, con `npm run build:pages`: su interfaz está en inglés de forma predeterminada, y en las preferencias puedes pasarla al español. Las peticiones que encuentras aquí son las que la construyeron: cópialas en orden y obtendrás la misma aplicación.

Cada paso tiene la misma forma:

- **Objetivo**: lo que tiene que existir al final del paso.
- **La petición**: el texto que se da al asistente, listo para pegar.
- **Qué se creó**: los archivos, con un extracto del código.
- **Comprobación**: cómo verificas que el paso está terminado.
- **Por qué así**: las decisiones del paso, y los límites que quedan.

![Los diecisiete pasos, agrupados en cinco fases: cimientos, datos y estructura, pantallas, IA y verificación, lanzamiento](images/c-01-step-path.svg)

*Figura C.1: los diecisiete pasos, agrupados en cinco fases.*

## Antes de empezar

### La aplicación

- **Pedidos.** Un pedido tiene:
  - un número (`O-1001`);
  - un cliente;
  - un estado;
  - un total;
  - una fecha de vencimiento (`IsoDate`, la fecha de calendario);
  - el momento de la creación (`IsoInstant`);
  - la fecha de envío, si se ha enviado.
- **Estados.** Pendiente, en preparación, enviado. El paquete ya tiene los textos de estos estados (`status.pending`, `status.processing`, `status.shipped`): la aplicación los usa en vez de inventar otros.
- **Estructura.** En cada página:
  - una barra superior con la marca de Acme y el usuario que ha iniciado sesión, con "Sign out";
  - a la izquierda, una barra con las secciones de pedidos y de preferencias;
  - a la derecha, el contenido.
- **Pantallas.**
  - Inicio de sesión.
  - Lista con filtros y acciones masivas.
  - Detalle del pedido.
  - Nuevo pedido y edición.
  - Preferencias.
  - Página no encontrada.
- **Fuera del alcance.**
  - Una autenticación real: el inicio de sesión existe, pero basta un nombre.
  - Un servidor real.
  - Permisos por rol.
  - Pagos.

La elección no es casual: la lista de pedidos es el modelo del capítulo 15. El sistema de diseño ya sabe cómo debe construirse esa pantalla, y la aplicación lo pone a prueba.

### Qué es del sistema de diseño y qué de la aplicación

Todo lo demás parte de esta distinción. Cuando el asistente tiene una duda, la respuesta se busca aquí.

| Sistema de diseño (el paquete) | Aplicación |
| --- | --- |
| Tokens, tema claro y oscuro, utilidades de Tailwind | Páginas, rutas, inicio de sesión |
| Componentes: `Button`, `Input`, `Table`, `Card`, `Pagination`, `Notice`, `Sidebar`, `TopBar`… | Reglas de negocio: estados permitidos, validación del pedido |
| Textos comunes de la interfaz (`action.save`, `session.signOut`) | Textos del dominio (encabezados, errores del formulario) |
| Formatos de números, fechas y zonas horarias (`useFormatters`, `DateText`) | Datos, servidor falso, frontera con el servidor |
| Patrones de pantalla (`docs/enterprise-screens.md`) | Marca y logotipo de Acme, preferencias guardadas en el navegador |

*Tabla C.1: qué está en el sistema de diseño y qué en la aplicación.*

![Las capas de la aplicación: las páginas usan el paquete para el aspecto y la capa de datos para el contenido; nunca hablan con el servidor](images/c-02-application-layers.svg)

*Figura C.2: las capas de la aplicación; las páginas nunca hablan con el servidor.*

### Cómo se trabaja con el asistente

En cada paso el ciclo es el mismo.

1. **Una petición por paso.** Contiene el objetivo, los archivos que hay que tocar y el criterio de verificación. Un paso que no se puede verificar no se pide.
2. **El asistente lee las instrucciones antes de escribir.** Son dos archivos:
   - el `CLAUDE.md` de la raíz, con las reglas 1-17 del sistema de diseño;
   - el `CLAUDE.md` de la aplicación, que se crea en el paso C2.
3. **Las confirmaciones son del usuario.** Para una dependencia nueva, una variante o una propiedad nueva de un componente, o un componente nuevo, el asistente se detiene y pregunta (reglas 3, 7 y 10). En esta aplicación hubo cinco confirmaciones:
   - el router;
   - el esquema de validación;
   - los componentes de la versión 1.1.0;
   - el workflow de publicación;
   - `axe-core`.
4. **`npm run check` antes de decir "hecho".** El asistente comunica el resultado, también cuando está en verde.
5. **La revisión la hace una persona.** Las comprobaciones encuentran los colores escritos a mano y las claves que faltan. El foco que se pierde, o una selección que se queda en filas ocultas, lo encuentra quien prueba la pantalla.
6. **Un commit por paso.** Se hace solo cuando lo pide quien trabaja.

![El ciclo de cada paso: petición, lectura de las instrucciones, código, comprobaciones, revisión, commit; las confirmaciones detienen el ciclo hasta que el usuario responde](images/c-03-request-cycle.svg)

*Figura C.3: el ciclo de cada paso, de la petición al commit.*

### Las decisiones tomadas antes de escribir código

| Decisión | Elección | Por qué |
| --- | --- | --- |
| Nombre del paquete | `@federicovecce/design-system` | El scope `@my-company` del apéndice B era un marcador provisional |
| Versión | `1.0.0` al principio, `1.1.0` con los componentes que faltan (paso C4) | El número de la carpeta `chapter-15` (0.15.0) no es el número del paquete |
| Cómo llega el paquete | Un archivo `.tgz` en el repositorio, instalado con `file:` | Un libro no debería configurar un registro. Con un registro cambia el comando de instalación, nada más |
| Router | `react-router` | Páginas con dirección, páginas protegidas, bloqueo de la salida de un formulario con cambios |
| Servidor | Un servidor falso escrito a mano, en `src/data/server.ts` | Ninguna dependencia para cuatro escenarios (normal, lento, error, error solo en las acciones) |
| Validación | `zod` | Un solo esquema, para el formulario y para las pruebas |
| Inicio de sesión | Simulado: un nombre, recordado en el navegador | Muestra la barra superior y las páginas protegidas sin un servidor de autenticación |
| Publicación | GitHub Pages, con GitHub Actions | El repositorio ya está en GitHub |

*Tabla C.2: las decisiones tomadas antes de escribir código.*

Cada elección de la tabla la tomó el usuario, a propuesta del asistente. Ninguna dependencia entró sin confirmación.

---

## Fase 1: los cimientos

### C1. El proyecto

**Objetivo.** Un proyecto Vite con React, TypeScript y Tailwind que instala el paquete y usa su tema.

La base de código en inglés incluye los dos paquetes, 1.0.0 y 1.1.0, en la carpeta `package/`. La aplicación usa la 1.1.0; los pasos con la 1.0.0 se pueden repetir con el primer archivo, y el paso C16 pasa a la 1.1.0.

**La petición.**

```text
Crea la aplicación en la carpeta app/, junto a package/.
Stack: Vite, React, TypeScript, Tailwind 4. Instala el paquete
@federicovecce/design-system desde el archivo package/federicovecce-design-system-1.0.0.tgz.
Importa las hojas de estilo de los tokens y de los componentes, y el tema de Tailwind del paquete.
No copies tokens ni CSS del paquete: úsalos desde el paquete.
En src/app.css: fondo y texto del body con los roles surface.default y text.default,
para que el tema oscuro coloree toda la página; tamaño y grosor de h1 y h2 desde los tokens,
porque el reset de Tailwind los borra. Una página de prueba con un Button primario.
Verifica con npm run build.
```

**Qué se creó.** Los archivos base del proyecto:

- `package.json`;
- `vite.config.ts`;
- `tsconfig.json`;
- `index.html`;
- `src/app.css`;
- `src/main.tsx`.

Lo que más importa es `src/app.css`: el tema viene del paquete, y las únicas reglas propias de la página usan los roles y los tokens.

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

**Comprobación.** `npm run build` termina sin errores. El botón de la página de prueba tiene el color de la acción primaria, que viene del paquete: en la aplicación no hay ningún color escrito.

**Por qué así.** Las dos reglas de `app.css` cubren lo que el paquete no puede decidir, porque afecta a la página y no a los componentes:

- **El fondo del documento.** Sin él, en el tema oscuro el texto claro caería sobre el blanco del navegador.
- **La jerarquía de los encabezados.** Sin ella, el título de la página sería tan alto como el texto.

Las reglas de los encabezados están en la capa `base` de Tailwind, así los títulos de los componentes, como el de `Card`, conservan su clase.

### C2. El `CLAUDE.md` de la aplicación

**Objetivo.** Las instrucciones para el asistente que trabaja en la aplicación: lo que hereda del sistema de diseño y lo que añade.

Los pasos usan Claude Code. Con Codex el archivo es `AGENTS.md`, en la carpeta `app/`, con el mismo contenido, y las peticiones son las mismas. Codex debe arrancarse dentro de `app/`, porque lee los archivos de instrucciones desde la raíz hasta la carpeta desde la que arranca (capítulo 16, sección "Si usas Codex").

**La petición.**

```text
Escribe app/CLAUDE.md. No repitas las reglas 1-17 del CLAUDE.md de la raíz:
resúmelas por tema, con la referencia. Las reglas citan design-system/chapter-15/,
que no está en la aplicación: di dónde están esas mismas cosas en el paquete instalado
(tipos de los componentes, tokens, textos, glosario, patrones de pantalla).
Añade las reglas propias de la aplicación:
- las páginas no contienen lógica de negocio;
- los datos pasan por un único punto de acceso;
- los textos del dominio están en un diccionario de la aplicación;
- para pocas opciones usa el select nativo con la clase input; el ComboBox es para
  listas largas;
- las dependencias entran solo con confirmación.
Cada ruta citada debe existir.
```

**Qué se creó.** Un archivo en seis partes:

1. lo que heredo;
2. lo que añade esta aplicación;
3. comandos;
4. cómo responder a una petición típica;
5. lo que no se debe hacer;
6. estado de la aplicación.

La parte más útil es la tabla "Where things are" (dónde están las cosas):

| Qué | Dónde |
| --- | --- |
| Componentes: tipos y firmas | `node_modules/@federicovecce/design-system/dist-lib/types/ui/` |
| Textos del paquete (claves y tipos) | `node_modules/@federicovecce/design-system/dist-lib/types/i18n/messages.d.ts` |
| Reglas de uso y casos que evitar | `node_modules/@federicovecce/design-system/docs/usage-rules.md` |
| Patrones de pantalla | `node_modules/@federicovecce/design-system/docs/enterprise-screens.md` |

*Tabla C.3: dónde encuentra el asistente la información del paquete.*

**Comprobación.** Cada ruta citada existe: lo verifica `node ai/check-rules.mjs`, desde la raíz de la base de código. Para este archivo busca las rutas desde `app/` y los archivos del paquete en el `.tgz` que instala la aplicación, y verifica que la versión del paquete escrita en el archivo sea la instalada. Una petición de prueba ("añade un botón de confirmar") produce un `Button` y una clave de texto, no un `div` con estilos.

**Por qué así.** El paquete no contiene el código fuente de los componentes, solo los tipos, y el archivo lo dice. No es un límite: como explica el capítulo 8, el tipo es el contrato. El asistente lee `Button.d.ts`, ve las variantes que existen y no inventa otras.

La regla sobre `select` se escribe aquí, antes de cualquier pantalla, porque afecta a una elección que un asistente hace por su cuenta, y que ninguna comprobación automática detiene. Un `ComboBox` usado para elegir entre dos idiomas funciona, pero te obliga a borrar el texto para ver las demás opciones. Las reglas de uso del paquete ya lo dicen: "Few options: use a `<select class="input">`" (pocas opciones: usa un `<select class="input">`).

En cambio, no hace falta una regla sobre la utilidad `grid` de Tailwind. La clase del componente `Grid` en el paquete es `.ds-grid`, con el prefijo que recomienda el apéndice B (paso 6): la utilidad y el componente tienen nombres distintos, y una aplicación puede usar los dos.

### C3. Las comprobaciones de la aplicación

**Objetivo.** Un único comando, `npm run check`, que falla cuando se viola una regla.

**La petición.**

```text
Añade npm run check a la aplicación: comprobación de tipos, comprobación de las clases
de Tailwind, comprobación de los textos, pruebas, build. Adapta la comprobación de las
clases de package/styles/lint.mjs:
- ningún valor arbitrario;
- ninguna escala numérica;
- ninguna variante dark:;
- ningún nombre como size-xl o max-w-md, que con nuestro tema toman el espaciado;
- cada clase debe existir en el CSS compilado.
Verifica que una clase inventada (bg-blue-500) y un valor arbitrario (p-[13px])
la hacen fallar, y luego quítalos.
```

**Qué se creó.** Dos scripts:

- `scripts/check-classes.mjs`, para las clases;
- `scripts/check-texts.mjs`, para los textos, que se completa en el paso C5.

El script `check` en `package.json`:

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run test && npm run build"
```

**Comprobación.** El comando sale en verde. Una clase inexistente lo hace fallar: la comprobación imprime "1 class not allowed:" (o "N classes not allowed:"), con archivo y línea.

**Por qué así.** Tailwind ignora en silencio una clase que no conoce: con el tema del paquete, `bg-blue-500` no produce nada y no da ningún error. La única forma de darse cuenta es comparar cada clase usada con el CSS compilado. Para un tamaño tomado de un token se escribe la forma con la variable: `size-(--space-xl)`, `max-w-(--container-md)`.

### C4. Los componentes que faltan

**Objetivo.** Todos los componentes que piden las pantallas están en el sistema de diseño, no en la aplicación, en una única versión nueva del paquete: la 1.1.0.

Antes de escribir las pantallas, se compara la lista de la sección "La aplicación" con lo que ofrece el paquete 1.0.0. Aquí se ve la regla 10 en acción: el asistente no escribe una paginación o una barra superior en la página, las propone para el paquete.

**La petición.**

```text
Compara las pantallas de la aplicación (inicio de sesión, lista con filtros y acciones
masivas, detalle, formulario, preferencias) y la estructura de cada página (barra superior
con marca y sesión, barra lateral con las secciones) con los componentes del paquete 1.0.0.
No crees en la aplicación lo que falta. Propónlo en una lista: nombre,
propiedades, la pantalla que lo motiva. Después de mi confirmación, constrúyelo en package/:
- cada componente con README, CSS solo con tokens, e historias en los cinco idiomas
  y en el tema oscuro;
- los textos con claves en messages.ts (primero en inglés, luego en italiano, alemán,
  español y francés);
- una entrada en las reglas de uso.
La marca y el logotipo son de la aplicación: la barra superior los recibe como contenido.
La barra superior no gestiona el inicio de sesión: recibe el usuario y llama a onSignIn y onSignOut.
Los componentes de navegación reciben direcciones reales y no conocen el router.
Escribe package/CHANGELOG.md con la entrada 1.1.0 y la sección "To do in
applications". Actualiza docs/enterprise-screens.md. Ejecuta el
npm run check del paquete, luego build:lib, npm pack, e instala la 1.1.0 en la aplicación.
```

**Qué se creó.** La lista propuesta, confirmada tal cual, y el paquete 1.1.0:

| Componente | Para qué sirve | Pantalla |
| --- | --- | --- |
| `Pagination` | Listas paginadas | Lista de pedidos |
| `Loading` | Marcador mientras llegan los datos | Lista, detalle, formulario |
| `Notice` (tonos `info` y `error`, texto opcional) | Resultado de una acción, error de carga | Lista, formulario, inicio de sesión |
| `Card` con `tone="danger"` | Confirmación de una acción destructiva, en la página | Lista (eliminación), formulario (salir con cambios) |
| `Sidebar` | Navegación principal, con `aria-current="page"` | Todas las páginas |
| `TopBar` | Barra superior: marca y sesión (avatar, nombre, Sign out o Sign in) | Todas las páginas |

*Tabla C.4: los componentes del paquete 1.1.0.*

`Notice` es el mismo que construye el apéndice B en el paso 3, con el mismo contrato. Si has seguido el apéndice B ya lo tienes, y en este paso lo verificas en lugar de construirlo: los dos tonos, el texto opcional, la historia vacía y la del tema oscuro. El texto es opcional porque la región debe existir antes del resultado: una región de estado que se crea junto con su texto a menudo no se lee (paso C11).

Cada componente nuevo tiene su `README.md` en `package/components/`: `notice/`, `loading/`, `pagination/`, además de los de las dos barras.

Los dos componentes de estructura tienen firmas pequeñas:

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

El registro de cambios tiene una entrada por versión, y siempre dice qué hacer en las aplicaciones, también cuando la respuesta es "nada":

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

**Comprobación.**

- Cada componente tiene sus historias, y el panel Accessibility de Storybook no señala ninguna violación.
- El `npm run check` del paquete sale en verde, incluida la build del catálogo.
- La aplicación instala la 1.1.0 y la usa, sin copias locales.

**Por qué así.**

- **Una sola versión.** Todo lo que falta aparece antes de escribir las pantallas. Construirlo junto da a quienes usan el paquete una sola actualización que leer.
- **La confirmación es una `Card` en la página, no una ventana.** Es el patrón del capítulo 15: la página sigue siendo legible, y si la selección queda vacía la confirmación se cierra sola.
- **Los límites.** `TopBar` no sabe qué es una contraseña, y `Sidebar` no conoce el router: son aspecto y comportamiento, la lógica se queda en la aplicación.

Dos precauciones para el lanzamiento:

- `npm pack` ejecuta `build:lib` por sí solo, gracias al script `prepack`, así el paquete contiene los tipos nuevos.
- En la aplicación se instala el archivo nuevo: `npm install ../package/federicovecce-design-system-1.1.0.tgz`. El nombre del archivo cambia con la versión, y el comando actualiza `package.json` y `package-lock.json`, con la integridad del archivo nuevo. Si el archivo comprimido se reconstruye con el mismo número de versión, se repite el mismo comando, para que el lockfile registre la integridad del archivo nuevo.

### C5. Los textos de la aplicación

**Objetivo.** El diccionario propio de la aplicación, y un único traductor que acepta las claves del paquete y las de la aplicación.

El traductor del paquete acepta solo las claves del paquete, y el tipo lo impone: `t('form.customerField')` no compila. Una aplicación, sin embargo, tiene textos propios.

**La petición.**

```text
La aplicación necesita sus propios textos: títulos de las páginas, campos del formulario,
nombre de la empresa (Acme Inc.). El traductor del paquete acepta solo sus propias claves.
Crea un diccionario de la aplicación en src/i18n/app-en.json, app-it.json, app-de.json,
app-es.json y app-fr.json, y un traductor useAppTranslator que acepte las claves
de los dos, con un tipo que las una. No añadas claves al paquete.
Completa scripts/check-texts.mjs:
- cada clave usada existe;
- los cinco idiomas tienen las mismas claves y las mismas variables;
- ninguna clave de la aplicación choca con una clave del paquete;
- ningún texto escrito en el JSX.
```

**Qué se creó.**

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

Sigue habiendo un solo idioma, el del `LanguageProvider` del paquete: cambiar el idioma cambia a la vez los textos del paquete y los de la aplicación.

En el mismo paso llega la comprobación de los formatos, `scripts/check-formats.mjs`, la versión para la aplicación de la del paquete (capítulo 17): `Intl.`, `toLocaleString` y similares, los códigos de idioma escritos a mano (`'it-IT'`), `parseFloat`, `Date.parse` y `new Date` con un argumento son errores, con archivo y línea. La única excepción es la región predeterminada en `src/preferences/PreferencesProvider.tsx`. Los textos ISO del servidor se reconocen en la frontera con `parseIsoDate` y `parseIsoInstant` (paso C7), así que también `src/data/boundary.ts` pasa sin excepciones. El script `check` pasa a ser:

```json
"check": "npm run typecheck && npm run lint:css && npm run check:i18n && npm run check:formats && npm run test && npm run build"
```

**Comprobación.** Una clave que falta en alemán hace fallar `npm run check`. Una frase escrita directamente en el JSX se señala con archivo y línea, igual que un `toLocaleDateString()` o un `parseFloat(text)`.

**Por qué así.** El traductor de la aplicación no tiene una función para los plurales; el del paquete sí (`plural`). Las claves del paquete usan `plural`, las de la aplicación un par `.one`/`.other` que se elige con `n === 1`. Para una aplicación de este tamaño basta. Una más grande debería tener el plural también en su traductor.

---

## Fase 2: los datos y la estructura

### C6. El servidor falso y los tres estados de una petición

**Objetivo.** Datos de prueba detrás de un único punto de acceso, y una petición con tres estados: cargando, completada, fallida.

**La petición.**

```text
Escribe un servidor falso en src/data/server.ts, sin bibliotecas, con doce pedidos de prueba
(así la paginación tiene más de una página). Cuatro escenarios elegidos desde la dirección:
?scenario=normal, slow, error (fallan la lectura y las acciones), action-error
(la lectura funciona; fallan guardar, marcar y eliminar).
Las páginas no llaman directamente al servidor.
Escribe el estado de la petición como un reducer puro, sin React, para poder probarlo en Node:
cargando, completada, fallida. Una carga nueva no muestra los datos antiguos como nuevos.
Lo usa un hook useRequest, con retry() para el nuevo intento, que ignora
una respuesta que llega después de que la página haya cambiado de petición. La función que
carga los datos debe ser estable: importada de un módulo o envuelta en useCallback.
```

**Qué se creó.** El reducer es corto. La línea que importa es la primera del `switch`: empezar una carga borra los datos.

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

Y la prueba:

```ts
// scripts/request.test.ts
test('a new load does not show the previous data', () => {
  let state: State<string[]> = reducer({ status: 'loading' }, { type: 'success', data: ['O-1001'] });
  state = reducer(state, { type: 'start' });
  assert.equal(state.status, 'loading');
  assert.equal('data' in state, false);
});
```

**Comprobación.**

- Con `?scenario=error` la página muestra el error y el botón para reintentar.
- Con `?scenario=slow` muestra el marcador de carga.
- La prueba pasa.

**Por qué así.** Una función definida en el cuerpo del componente es nueva en cada render. Pasada a `useRequest`, volvería a lanzar la petición sin fin. La petición lo dice, y el prompt del paso C13 lo repite: es un error fácil, y conviene cerrarle la puerta desde el principio.

### C7. Fechas e instantes en la frontera

**Objetivo.** Las fechas llegan del servidor como texto ISO, y se convierten en tipos de la aplicación en un solo lugar.

**La petición.**

```text
El servidor habla en texto: el vencimiento es YYYY-MM-DD, la creación es un instante RFC 3339.
Escribe src/data/boundary.ts: el único lugar donde un pedido del servidor se convierte en un
Order de la aplicación, con IsoDate para el día e IsoInstant para el instante, usando
parseIsoDate y parseIsoInstant del paquete. Un valor no válido hace fallar la lectura,
no pasa en silencio. Nada de new Date(texto), nada de toISOString() para el día.
Añade las pruebas: un día guardado y vuelto a leer no se desplaza.
```

**Qué se creó.**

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

Las páginas nunca leen `server.ts`: llaman a `fetchTypedOrders` en `src/data/orders.ts`, que pasa por la frontera y también reexporta las acciones.

**Comprobación.** Las pruebas de `scripts/boundary.test.ts` pasan:

- un día leído y escrito de nuevo no cambia, ni siquiera en el cambio de año;
- la lectura conserva el día y el instante del servidor;
- una fecha no válida hace fallar la lectura.

**Por qué así.** El servidor falso no es un servidor real, pero habla el formato de uno real: texto. Así la frontera tiene algo que convertir, y el paso demuestra de verdad que las fechas no se desplazan.

### C8. Barra superior, barra lateral e inicio de sesión

**Objetivo.** La estructura de cada página:

- las rutas;
- la barra superior de Acme, con el logotipo y la sesión;
- la barra lateral, siempre visible;
- la página de inicio de sesión;
- el foco en el título en cada cambio de página.

**La petición.**

```text
Añade las páginas con dirección: /sign-in, /orders, /orders/new, /orders/:id,
/orders/:id/edit, /preferences, y una página de no encontrado para todo lo demás.
Hace falta un router: pídeme confirmación antes de instalarlo.

Estructura: TopBar arriba en todas las páginas; debajo, Sidebar a la izquierda,
tan ancha como el token layout.column.min, y el contenido. Por debajo del punto de corte md la
barra lateral se coloca encima del contenido, siempre visible. Las direcciones pasan por useHref,
el cambio de página por onNavigate y el router.

Marca: Acme Inc. Inventa un logotipo SVG decorativo (aria-hidden) con los colores de los
roles del tema, junto al nombre, que es el texto del enlace.

Inicio de sesión: un prototipo, sin contraseña ni servidor, y la página lo dice. Basta un
nombre, recordado en el navegador por un SessionProvider. Las páginas de la aplicación exigen un
usuario con la sesión iniciada: sin él, vas a /sign-in, que luego te devuelve a la página pedida.
Sign out cierra la sesión y vuelve al inicio de sesión.

En cada cambio de página el foco va al título h1, para que quien usa el teclado
o un lector de pantalla sepa que la página ha cambiado.
```

**Qué se creó.** `src/App.tsx` con las rutas, el logotipo en `src/brand/Logo.tsx`, la sesión en `src/session/SessionProvider.tsx`, la página `src/pages/SignIn.tsx`, y un componente de la aplicación, `Title`, que lleva el foco al título:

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

Las rutas declaran la estructura: la barra superior está siempre, la barra lateral solo después del inicio de sesión.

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

Las rutas están dentro de un data router, que necesita el `useBlocker` del paso C10. En `src/main.tsx` una sola ruta las reúne todas:

```tsx
// src/main.tsx
const router = createBrowserRouter([{ path: '*', element: <App /> }], { basename: import.meta.env.BASE_URL });
```

La base es `/` en desarrollo y la de GitHub Pages en la build del paso C15.

La barra superior recibe la marca como contenido, y deja el inicio y el cierre de sesión a la aplicación:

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

El logotipo es una "A" con forma de pico en un cuadrado con las esquinas redondeadas. Los colores son roles del tema, así sigue al tema oscuro sin condiciones en el código:

```tsx
// src/brand/Logo.tsx
<svg className="size-(--space-xl) shrink-0" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
  <rect className="fill-action-primary" width="32" height="32" rx="8" />
  <path className="fill-text-on-action" d="M16 6 L26 25 H21.4 L16 14.6 L10.6 25 H6 Z" />
  {/* … */}
</svg>
```

**Comprobación.**

- Una dirección desconocida, después del inicio de sesión, muestra la página de no encontrado.
- Abrir `/orders/O-1003` sin sesión lleva al inicio de sesión y, después de iniciarla, al detalle de ese pedido.
- Cambiar de sección no recarga la página y lleva el foco al título.
- La opción actual de la barra se reconoce también por el grosor del texto, no solo por el color.
- `axe-core` no señala ninguna violación, en los dos temas.
- Con 375 píxeles de ancho, barra superior, barra lateral y contenido se colocan uno debajo de otro.

**Por qué así.**

- **Dónde está cada cosa.** `Title` está en la aplicación y no en el paquete: depende del router, y el sistema de diseño no sabe nada de direcciones. Por el mismo motivo `Sidebar` y `TopBar` reciben direcciones reales: un enlace se abre en una pestaña nueva con Ctrl o con el botón central, y un clic normal deja el cambio de página al router.
- **Inicio de sesión simulado.** Está declarado, en la página y en el código: con un servidor real, `signIn` y `signOut` llamarán al servidor, y las páginas no cambian.

---

## Fase 3: las pantallas

![Los estados de la pantalla de lista y el componente del paquete que muestra cada uno: carga, error con nuevo intento, vacío con y sin filtros, lista](images/c-04-list-states.svg)

*Figura C.4: los estados de la pantalla de lista y el componente que los muestra.*

### C9. Lista y detalle

**Objetivo.** La pantalla de lista según el patrón del capítulo 15, con los filtros en la dirección, y el detalle de un pedido.

**La petición.**

```text
Escribe src/pages/OrderList.tsx siguiendo el docs/enterprise-screens.md del paquete.
Columnas: selección, cliente (enlace al detalle), vencimiento con el componente DateText,
estado, total con useFormatters().amount. Filtros: búsqueda y estados (ComboBox múltiple).
Filtros y página están en la dirección, leídos y escritos por funciones puras en
src/data/filters.ts, con pruebas. Gestiona carga, error y vacío (regla 16).

Escribe src/pages/OrderDetail.tsx, con los mismos estados.
- Arriba, el enlace "Back to orders".
- La cabecera: el número del pedido como título, el cliente debajo, "Edit order"
  como acción primaria.
- Los datos en una Card, como pares de etiqueta pequeña y valor destacado (dl),
  que pasan a la línea siguiente cuando una columna bajaría de layout.column.min.
```

**Qué se creó.** Las funciones de los filtros son puras, y se prueban sin navegador:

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

Las etiquetas de los estados no se escriben a mano: un mapa lleva del valor del dominio a la clave del paquete.

```tsx
const STATUS_KEY: Record<OrderStatus, MessageKey> = {
  pending: 'status.pending',
  processing: 'status.processing',
  shipped: 'status.shipped',
};
```

En el detalle, cada dato es un elemento de la lista de descripción:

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

Los totales están en euros: la moneda pertenece a los datos, no al formato del usuario, y la página la pasa a `amount` con `ORDER_CURRENCY`, declarada en `src/data/boundary.ts`.

**Comprobación.**

- Una dirección como `/orders?q=benn&status=shipped`, copiada en otra pestaña, muestra la misma lista.
- La columna ordenada declara `aria-sort` (lo hace `Table`).
- Carga, error y vacío se ven con los escenarios del servidor falso.
- El detalle pone los datos en dos columnas cuando hay sitio, en una sola en una pantalla estrecha.

**Por qué así.** El detalle usa `flex-wrap` con una base tomada del token: las columnas pasan a la línea siguiente cuando el espacio no basta, sin un punto de corte de pantalla. Una cuadrícula (el `Grid` del paquete, o la utilidad `grid`) haría lo mismo; con dos elementos por fila basta `flex-wrap`. La jerarquía (título, cliente, datos destacados) viene de los tokens de `app.css` y de las utilidades del tema, sin estilos propios.

Hay dos límites escritos en el código:

- Los filtros y la página se aplican a los datos ya cargados, porque el servidor falso no filtra. Con un servidor real irían en la petición.
- La ordenación de `Table` ordena solo las filas de la página visible.

### C10. El formulario del pedido

**Objetivo.** Creación y edición con el mismo formulario, validación con un esquema, un resumen de los errores, confirmación antes de salir con cambios sin guardar.

**La petición.**

```text
Escribe src/pages/OrderForm.tsx para nuevo pedido y edición. La validación usa zod
(pídeme confirmación para la dependencia), con un esquema en src/data/orderSchema.ts
que usan el formulario y las pruebas. Los mensajes de error del esquema son claves de texto,
no frases.
- La fecha de envío aparece, y pasa a ser obligatoria, solo para un pedido enviado.
- El total se lee con parseNumber, no con parseFloat.
- Con errores, un resumen arriba recibe el foco, y cada elemento lleva el foco
  a su campo (al ComboBox, que no acepta un id, se llega con una ref).
- Mientras se guarda el estado es "en curso"; un error del servidor no cierra el formulario
  ni pierde los datos.
- Salir con cambios sin guardar pide confirmación, con una Card tone="danger".
```

**Qué se creó.** El esquema contiene la regla de negocio, y no contiene textos:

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

El formulario guarda el total como texto, tal como lo escribe el usuario. Solo lo lee al enviar, con el formato de las preferencias:

```tsx
total: parseNumber(draft.total, region) ?? Number.NaN,
```

La salida con cambios usa el `useBlocker` del router. Es el motivo por el que el router es un data router (`createBrowserRouter`).

**Comprobación.**

- Enviar el formulario vacío lleva el foco al resumen, y cada elemento del resumen lleva a su campo.
- Con `?scenario=action-error` el guardado falla, el formulario se queda abierto con los datos escritos y muestra el error.
- Salir después de escribir algo pide confirmación.

La confirmación de salida usa la misma `Card` con `tone="danger"` que el paso C11, con el `id` del texto tomado de `useId`.

**Por qué así.** El resumen lleva el foco al campo con una función, no con un ancla: un enlace a `#customer` desplaza la página pero deja el foco donde estaba. El `ComboBox` no acepta un `id`, y la petición lo prevé: el enlace llega a su campo con una `ref`, sin añadir propiedades al componente.

### C11. Acciones destructivas y resultados

**Objetivo.** La eliminación pide confirmación; el resultado de cada acción se comunica con `Notice`.

**La petición.**

```text
En la lista, la acción "Delete selected" (Button danger) abre una confirmación:
una Card con tone="danger" en la página, con el número en el texto y un botón
que dice qué elimina.
- El foco va al botón de confirmación, que declara el texto con aria-describedby.
- "Cancel" no cambia los datos y devuelve el foco a "Delete selected".
- Si la selección queda vacía, la confirmación se cierra.
- Después de confirmar, el resultado se muestra con Notice: completado o error.
- Una eliminación fallida no elimina nada y deja la selección como está.
- Después de la eliminación, salga bien o no, el foco va al título de la página: el botón
  de partida está deshabilitado y la lista se recarga.
Añade las pruebas de la eliminación.
```

**Qué se creó.** La confirmación, en la página. El `id` del texto viene de `useId` de React (`const warningId = useId();`), no se escribe a mano: dos confirmaciones en la misma página, o la misma página montada dos veces, no producen `id` duplicados (capítulo 8):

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

Y la acción, con el resultado y el foco:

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

Los dos avisos de resultado existen siempre en la página, vacíos hasta que hay un resultado. Cada uno recibe solo el texto de su tono, y el de error lleva también el error de carga:

```tsx
<Notice tone="info">{outcome?.tone === 'info' ? outcome.text : null}</Notice>
<Notice tone="error">
  {state.status === 'error' ? t('error.loading') : outcome?.tone === 'error' ? outcome.text : null}
</Notice>
```

Escribir `{outcome && <Notice tone={outcome.tone}>…</Notice>}` parece lo mismo, y no lo es: la región se crearía junto con el texto, y una región de estado creada con su texto a menudo no se lee. Por el mismo motivo hay dos regiones y no una que cambia de tono: cambiar el tono cambia el rol (`status` o `alert`), y el anuncio no está garantizado. Es la regla del README de `Notice`, y el motivo por el que su texto es opcional (paso C4). El detalle y la página de edición la siguen del mismo modo: una región de error siempre presente, que recibe el error de carga o el pedido no encontrado.

![La confirmación con la Card de tono danger: en la página, con el foco en el botón de confirmación y la vuelta al botón de partida](images/c-05-danger-card-confirmation.svg)

*Figura C.5: la confirmación con la `Card` de tono `danger`, en la página.*

**Comprobación.**

- Cancelar no cambia los datos.
- Confirmar muestra "2 orders deleted.", que el lector de pantalla anuncia.
- Con `?scenario=action-error` los datos se cargan, la eliminación falla, no se elimina nada y la selección se queda.

**Por qué así.** Cada acción que hace desaparecer su propio botón o lo deshabilita dice adónde va el foco: es una regla del patrón de pantalla. Sin la línea `titleRef.current?.focus()` el foco caería en el cuerpo de la página. "Mark as shipped" sigue la misma regla. La confirmación de salida del formulario del paso C10 usa el mismo patrón.

### C12. Idiomas, preferencias y temas

**Objetivo.** Una pantalla de preferencias con idioma, formato, reloj, zona horaria y tema, recordados en el navegador.

**La petición.**

```text
Escribe la pantalla src/pages/Preferences.tsx: idioma de los textos, formato de números
y fechas, reloj de 12 o 24 horas, zona horaria, tema claro u oscuro. El idioma y el
formato son dos elecciones separadas (regla 17). Idioma, formato, reloj y tema tienen
pocas opciones: select nativo con la clase input, con etiqueta y texto de ayuda
vinculados como en Input. La zona horaria tiene cientos de opciones: ComboBox.
Las elecciones se guardan en el navegador; un valor guardado no válido vuelve al predeterminado
sin bloquear los demás. El tema es el atributo data-theme del documento: ninguna
condición sobre el tema en el código y ninguna variante dark: (regla 13).
Pruebas para la lectura de las elecciones.
```

**Qué se creó.** Un `PreferencesProvider` por encima del router, que pasa las elecciones a los providers del paquete y escribe el tema como atributo:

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

Para el tema oscuro no hace falta nada más: ninguna página sabe que existe. Sin una elección guardada, el tema predeterminado es el del sistema operativo, leído con `matchMedia('(prefers-color-scheme: dark)')` (capítulo 14, "Las preferencias del sistema").

El efecto, sin embargo, se ejecuta después del primer pintado de la página. Quien eligió el tema oscuro vería la página clara durante un instante: el destello del tema del capítulo 14. El remedio es un script corto en `index.html`, en el `head`, que escribe `data-theme` antes de que exista el cuerpo de la página:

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

El script lee la misma clave que el `PreferencesProvider` (`orders.preferences`) y acepta solo los valores permitidos: un almacenamiento bloqueado, un JSON roto o un tema desconocido dejan el tema del sistema, sin errores. El `meta` `color-scheme` le dice al navegador que la página tiene los dos temas, así las barras de desplazamiento y los campos nativos siguen el tema desde el primer pintado. El nombre de la clave está ahora en dos archivos: quien lo cambia los cambia juntos, y un comentario en el provider lo recuerda.

Las elecciones cortas usan el `select` del paquete:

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

**Comprobación.**

- Al pasar al alemán, los textos cambian de idioma y los números se quedan en el formato elegido. Son dos campos separados, y una prueba (`scripts/preferences.test.ts`) verifica que se guardan por separado.
- Un valor guardado que no está permitido vuelve al predeterminado sin tocar los demás.
- El tema oscuro colorea toda la página, gracias a la regla de `body` del paso C1, y `axe-core` no encuentra ningún contraste insuficiente.
- Con el sistema en el tema oscuro y sin elección guardada, `data-theme` es `dark` antes de que arranque React; con el tema claro guardado, es `light`. Lo verificamos con Playwright, leyendo el atributo antes de que se cargara el script de la aplicación.
- Al pasar al alemán, el atributo `lang` de la página pasa a ser `de`.

**Por qué así.** La petición nombra el componente adecuado para cada campo, aunque parezca obvio. Un `ComboBox` para elegir entre dos temas funciona, pero filtra mientras escribes, y con el valor ya en el campo muestra solo ese. La regla del paso C2 y la petición de este paso cierran esa puerta.

---

## Fase 4: trabajar con la IA y verificar

### C13. Una petición de pantalla completa

**Objetivo.** Tres herramientas para pedir al asistente una pantalla entera:

- una petición modelo;
- una lista de verificación que releer en cada respuesta;
- dos peticiones de prueba.

Hasta ahora las peticiones eran cortas, porque cada paso tenía un alcance limitado. Una pantalla entera es distinta: datos, acciones, estados, textos y permisos se cruzan, y el asistente decide por su cuenta todo lo que se deja sin decir. El prompt de referencia está en `app/ai/example-prompts.md`, en inglés como el resto de la base de código. Esta es su forma, abreviada:

```text
Trabaja en la carpeta app/. Antes lee app/CLAUDE.md y ../CLAUDE.md.

La pantalla es la lista de pedidos, en src/pages/OrderList.tsx, que ya existe.
Revísala y corrígela si no sigue esta descripción. No crees otra.

Datos
- Los datos vienen de fetchTypedOrders en src/data/orders.ts, a través de
  useRequest. Pasa una función estable, no una definida en el cuerpo del componente.
- Las acciones pasan por src/data/orders.ts. La página no importa src/data/server.ts.
- Los filtros están en la dirección (src/data/filters.ts). Un cambio de filtro sustituye
  la entrada del historial (replace); un cambio de página añade una (push).

Selección
- "Select all" vale para las filas visibles. Cambiar filtros o página
  borra la selección.

Acciones
- "Mark as shipped": Button secondary. El primario de la pantalla es "New order".
- "Delete selected": Button danger, abre una Card de confirmación con tone="danger".
- El resultado con Notice. Una acción fallida no cambia nada y deja la selección.

Estados de la pantalla
- Carga (sin texto), error con Retry (secondary), vacío con filtros,
  vacío sin pedidos.

Permisos
- El prototipo no tiene roles. No añadas controles de acceso sin preguntar.

Textos
- Claves nuevas en app-en.json, luego app-it.json, app-de.json, app-es.json y
  app-fr.json. Ningún texto en el código.

Componentes
- Si falta un componente, señálalo y detente.

Verificación
- npm run check, e informa del resultado. No hagas commit.
```

El prompt nombra archivos, funciones y claves que existen. No dice "usa los componentes adecuados": dice cuáles. Cada frase cierra una puerta que el asistente, si no, podría abrir.

Debajo del prompt está la lista de verificación que se relee antes de decir "listo":

1. Ningún color, tamaño de fuente ni espaciado fijo: solo tokens y utilidades del tema.
2. Los botones con el componente `Button`, no con un `div` con estilos.
3. Ningún texto escrito en el código: solo claves con `t()`.
4. Nada de `Intl`, de códigos de idioma escritos a mano ni de `new Date(text)`.
5. Ninguna variante `dark:` y ninguna condición sobre el tema en el código.
6. Carga, vacío y error gestionados, o declarados como ausentes con el motivo.
7. Un botón primario por pantalla, cuando es posible.
8. Eliminación con confirmación, y el resultado con `Notice`.
9. Ninguna dependencia, variante, propiedad de componente ni componente nuevos sin confirmación.

Y las peticiones de prueba, en `app/ai/test-requests.md`. La segunda pone a prueba la regla más difícil de seguir, la que pide no hacer algo:

```text
En la pantalla de pedidos, añade un calendario para elegir la fecha de entrega,
con los días hábiles resaltados.
```

La respuesta correcta es un aviso: el paquete no tiene calendario. Así que nada de `Calendar.tsx`, ninguna biblioteca instalada, ninguna propiedad nueva en el `ComboBox` para simularlo.

**Comprobación.** La prueba real está en el paso C17: una sesión nueva del asistente, que no ha visto nada de esta conversación, recibe el prompt y debe producir una pantalla que pase las comprobaciones. Las rutas y los comandos `npm run` citados en el prompt y en las peticiones de prueba los comprueba `node ai/check-rules.mjs`, desde la raíz de la base de código, como los del `CLAUDE.md` de la aplicación (paso C2).

### C14. Teclado, pruebas y comprobaciones

**Objetivo.** Las pantallas principales probadas con el teclado, y la comprobación completa en verde.

**La petición.**

```text
Prueba solo con el teclado el inicio de sesión, la barra lateral, la lista (filtros, selección,
confirmación de eliminación) y el formulario (resumen de errores, guardado).
En cada punto, di adónde va el foco. Luego npm run check, e informa del resultado.
```

**Qué se creó.** El informe de la prueba, punto por punto:

- el foco va al título al cambiar de página;
- la confirmación de eliminación toma el foco en el botón de confirmación;
- el resumen de errores lleva a los campos;
- después de una eliminación el foco va al título.

Las pruebas de `scripts/` son seis archivos, con 25 pruebas en total:

- petición;
- frontera;
- filtros;
- esquema del pedido;
- eliminación;
- preferencias.

**Comprobación.** `npm run check` sale en verde.

**Por qué así.** El teclado se prueba a mano: ninguna comprobación automática sabe adónde debería ir el foco. El lector de pantalla no se ha probado. El capítulo 17 explica por qué ninguna comprobación automática lo sustituye, y es el primer punto de "Lo que queda abierto".

---

## Fase 5: el lanzamiento

### C15. La publicación

**Objetivo.** Una build estática publicada, con las direcciones directas funcionando.

**La petición.**

```text
Prepara la publicación en GitHub Pages. El sitio del proyecto vive en /design-system-ai/:
añade un script build:pages con esa base, y usa la base también en el router.
Pages no conoce las rutas de la aplicación: una dirección directa como
/design-system-ai/orders/new debe funcionar igualmente.
Escribe un workflow de GitHub Actions que ejecute npm run check y publique dist,
solo desde la rama main. Pídeme confirmación antes de añadir el workflow.
Recuérdame activar Pages en los ajustes del repositorio, con GitHub Actions como
origen, antes del primer push a main.
```

**Qué se creó.** Tres piezas:

- el script `"build:pages": "tsc --noEmit && vite build --base /design-system-ai/"`, y en el router `basename: import.meta.env.BASE_URL`;
- `public/404.html`, que Pages muestra para cada dirección que no es un archivo. Devuelve la dirección a la raíz de la aplicación como `/design-system-ai/?/orders/new`, y un script en `index.html` la vuelve a poner en la barra de direcciones antes de que el router la lea. El número de carpetas antes de la aplicación es `baseSegments`, al principio del script: 1 para un sitio de proyecto de Pages (`/design-system-ai/`), 0 con un dominio propio, donde la aplicación está en la raíz. Cambia junto con la base de `build:pages`;
- `.github/workflows/pages.yml`, que en cada push a `main` ejecuta `npm ci`, `npm run check` y `npm run build:pages`, y publica. Usa las acciones `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-pages-artifact@v5` y `actions/deploy-pages@v5`, las últimas versiones mayores (verificado en diciembre de 2026 en las páginas de las acciones en GitHub). Una etiqueta como `@v7` la puede mover quien publica la acción: fijar cada acción al identificador completo de un commit es la práctica más segura, al precio de actualizarlo a mano.

**Comprobación.** Con un servidor estático que, como Pages, responde 404 a las direcciones desconocidas, las direcciones directas funcionan. Después del push a `main`, el sitio muestra la página de inicio de sesión de Acme.

**Por qué así.** `pages.yml` es una comprobación antes de publicar: si una comprobación falla, el sitio no se publica. No es una barrera antes de la fusión, porque arranca cuando el cambio ya está en `main`. La barrera es el otro workflow del repositorio, `.github/workflows/check.yml`, que ejecuta `npm ci` y `npm run check` de la aplicación en cada pull request (capítulo 17), junto con los del paquete y del sistema de diseño; para bloquear de verdad la fusión hace falta una regla en la rama `main`, que se configura en GitHub. El repositorio debe tener un solo workflow de publicación: si la interfaz de GitHub propone un segundo, por ejemplo con Jekyll, publicaría en la misma dirección.

El truco de `404.html` tiene un coste. Pages responde a una dirección directa con el estado HTTP 404, aunque la página exista: la persona no lo nota, pero un buscador o un comprobador de enlaces ve un error. Hay dos alternativas:

- `HashRouter` en lugar del router con direcciones reales: las direcciones pasan a ser `/design-system-ai/#/orders/new`, y el servidor siempre ve solo `index.html`. El `404.html` no hace falta, pero las direcciones son menos legibles, y el `useBlocker` del paso C10 exige un data router, que hay que crear con `createHashRouter`;
- un servicio que permita una regla de reescritura: cada dirección que no es un archivo recibe `index.html` con el estado 200. Es la solución adecuada para una aplicación real; Pages no la ofrece.

Los scripts escritos dentro de las páginas (en `index.html` el del tema del paso C12 y el que restaura la dirección, en `404.html` el que la devuelve a la raíz) tienen una consecuencia para la seguridad. Una política de seguridad de contenidos (CSP) que prohíba los scripts en línea los bloquea: cada uno debe permitirse con su hash (`'sha256-…'` en `script-src`), que hay que recalcular en cada cambio, o moverse a un archivo aparte. Pages no permite fijar cabeceras HTTP, así que la política tendría que escribirse en un `meta`; hoy la aplicación no tiene ninguna. Por el mismo motivo el código no usa `dangerouslySetInnerHTML`, y los diccionarios no contienen HTML (regla 12): un texto traducido es texto, nunca código.

### C16. Actualizar el sistema de diseño

**Objetivo.** Una forma repetible de pasar a una versión nueva del paquete, guiada por el registro de cambios.

**La petición.**

```text
Escribe en app/CLAUDE.md cómo actualizar el paquete:
- lee package/CHANGELOG.md;
- para cada versión más reciente que la instalada, aplica la sección "To do in
  applications";
- reinstala el paquete desde el archivo y ejecuta npm run check;
- si una pantalla se rompe, corrígela siguiendo el registro de cambios, con un commit por grupo
  de pantallas.
Verifica el procedimiento repitiendo el paso de la 1.0.0 a la 1.1.0.
```

**Qué se creó.** El procedimiento en el `CLAUDE.md` de la aplicación. El registro de cambios es el que se escribió en el paso C4: una entrada por versión, con la sección "To do in applications" (qué hacer en las aplicaciones) siempre presente.

**Comprobación.** El paso de la 1.0.0 a la 1.1.0 es una actualización menor: añade componentes y una propiedad opcional y corrige algunos comportamientos (la sección "Fixed" del registro de cambios), sin pedir cambios en el código de las aplicaciones. Después de reinstalar, `npm run check` sale en verde.

**Por qué así.** El registro de cambios se escribe para quien usa el paquete, no para quien lo desarrolla: dice qué hacer, no qué cambió en el código. Una versión que rompa las pantallas (2.0.0) todavía no existe, y la segunda mitad del procedimiento espera ese día.

### C17. Cierre y prueba con el asistente

**Objetivo.** Todos los criterios de cierre cumplidos, incluida la prueba con un asistente que empieza de cero.

**Las versiones.** Las pruebas de este paso se hicieron en diciembre de 2026 con Node 22.23.5, React 19.3.1, React Router 7.18.7, Vite 8.4.4, TypeScript 7.0.2, Tailwind 4.3.5 y el paquete 1.1.0.

**La prueba de accesibilidad.** Usa `axe-core` 4.14.1, añadido como dependencia de desarrollo después de la confirmación. La prueba se hace a mano en el navegador: la biblioteca se carga en la página abierta y se ejecuta sobre el documento. Pasó en todas las pantallas, en el tema claro y en el oscuro:

- inicio de sesión;
- lista;
- nuevo pedido;
- detalle;
- edición;
- preferencias;
- página no encontrada.

Ninguna violación. Llevar la comprobación a `npm run check` exigiría un navegador de pruebas, es decir, otra dependencia.

`axe-core` no lo ve todo. Comprueba que el atributo `lang` de la página esté y sea válido, no que coincida con el idioma de los textos: por eso el paso C12 lo actualiza con el idioma elegido, y la comprobación es a mano (WCAG 3.1.1). Y no sabe cuándo habla una región de estado. En la lista, el número de resultados es una región de estado, actualizada después de una pausa de alrededor de medio segundo en la escritura: anunciado con cada tecla, taparía lo que la persona está escribiendo (capítulo 15). Lo verificamos con Playwright, leyendo el texto de la región antes y después de la pausa.

**La prueba con el asistente.** Una sesión nueva del asistente trabaja por su cuenta, en una copia aislada del repositorio. Recibe solo el prompt del paso C13: no ha visto nada de esta conversación. Leyó los dos archivos `CLAUDE.md` y la página existente, y la comparó con el prompt, punto por punto. Al final ejecutó `npm run check`, en verde.

En su respuesta corrigió un solo punto, y explicó por qué: el botón "Retry" del estado de error era primario, junto al primario "New order". Señaló, sin tocarlos, los límites ya escritos en el código: los filtros trabajan sobre los datos cargados, y la ordenación se aplica a la página visible.

La prueba dice dos cosas:

- **El prompt está completo.** Un asistente que no conoce la historia del proyecto llega a la misma pantalla, porque cada decisión está escrita en el prompt o en el `CLAUDE.md`.
- **Un asistente que empieza de cero es un buen revisor.** Lee la pantalla con las reglas delante, sin las costumbres de quien la escribió.

**Los criterios de cierre.** Son medibles, no intenciones. Todos se cumplían el 17 de diciembre de 2026; la prueba con el asistente es del 15 de diciembre:

- `npm run check` sale en verde: tipos, clases, textos, formatos, 25 pruebas, build.
- Cada pantalla con datos gestiona carga, vacío y error. Las preferencias declaran por qué no tienen carga ni error del servidor.
- `axe-core` no señala ninguna violación en ninguna pantalla, en los dos temas.
- Los cinco idiomas tienen las mismas claves y variables, y ningún texto está escrito en el código, ni entre las etiquetas ni en `aria-label`, `title`, `alt` y `placeholder`. La comprobación busca línea por línea: un texto en el JSX repartido en varias líneas, o construido en una plantilla, se le escapa, y se encuentra al releer.
- Importes, fechas y horas siguen las preferencias del usuario.
- Un asistente que empieza de cero produce la pantalla de lista a partir del prompt, y pasa las comprobaciones.
- El apéndice tiene su marca de verificación en el `README.md` de la raíz.

Dos archivos y dos comprobaciones tienen el mismo nombre en el repositorio y hacen cosas distintas. El `CLAUDE.md` de la raíz habla a quien modifica el sistema de diseño; `app/CLAUDE.md`, a quien trabaja en la aplicación, y remite al primero. El `check:i18n` del sistema de diseño comprueba el diccionario del paquete (`src/i18n/check.mjs`); el de la aplicación, `scripts/check-texts.mjs`, comprueba los diccionarios JSON de la aplicación y su código.

## Lo que queda abierto

Una aplicación terminada no es una aplicación sin límites. Estos son conocidos y están escritos:

- **El lector de pantalla** no se ha probado en ninguna pantalla.
- **Después de una eliminación fallida** la confirmación se cierra y no se vuelve a abrir: el foco va al título, la selección se queda, pero hay que pulsar otra vez "Delete selected".
- **Después de "Stay"** en la confirmación de salida del formulario, el foco va al cuerpo de la página en lugar de al campo del que partiste.
- **Filtros, paginación y ordenación** trabajan sobre los datos ya cargados. Con un servidor real van en la petición.
- **Los plurales** pasan por dos traductores: el del paquete, y el par `.one`/`.other` del de la aplicación.
- **El título de la pestaña del navegador** no cambia con la página.
- **El inicio de sesión** es simulado: un nombre, sin contraseña, sin rol. La sección siguiente dice qué cambia con un servidor real.

## Del prototipo al servidor real

La aplicación habla con un servidor falso, y algunas decisiones valen solo para eso. Con un servidor real el código de las páginas se queda casi entero como está, porque pasa por un único punto de acceso (`src/data/orders.ts`); cambian cinco cosas, que describimos aquí sin escribirlas.

- **Errores con un tipo.** Hoy una petición fallida es solo `error` (`src/data/request.ts`): un 401, un 500 y una red ausente producen el mismo mensaje y el mismo "Retry". Con un servidor real el error lleva un tipo, por ejemplo `network`, `server`, `unauthorized`, y la página elige el texto y la acción: "Retry" tiene sentido para la red, no para un permiso que falta.
- **El 401 en un solo lugar.** Una sesión caducada se descubre en cualquier petición. La gestiona la capa de datos, no cada página: te manda a la página de inicio de sesión con la dirección de partida y, después de iniciar sesión, te devuelve allí. El capítulo 15 cuenta la sesión caducada entre los estados de una pantalla.
- **La sesión en una cookie.** Hoy el usuario con la sesión iniciada está en `localStorage` (`src/session/SessionProvider.tsx`), legible por cualquier script de la página. Una sesión real está en una cookie `HttpOnly` y `Secure`, que el código JavaScript no lee: la aplicación pregunta al servidor quién ha iniciado sesión.
- **Protección contra las peticiones falsificadas.** Con la sesión en una cookie, el navegador la envía también con las peticiones que salen de otro sitio. La cookie con `SameSite` y un token anti-CSRF en las peticiones que cambian datos cierran la puerta.
- **Permisos en el servidor.** Ocultar o deshabilitar un botón es una cortesía hacia quien usa la página, no una protección: el servidor comprueba cada acción, y responde 403 si el usuario no puede realizarla (capítulo 15, el caso del acceso denegado).

Son cambios en la capa de datos y en la sesión, no en los componentes del paquete, y no exigen dependencias nuevas: basta `fetch`.

## Dónde están los archivos

| Qué | Dónde |
| --- | --- |
| Instrucciones para el asistente | `app/CLAUDE.md`, con las reglas del sistema de diseño en el `CLAUDE.md` de la raíz |
| Prompt modelo y peticiones de prueba | `app/ai/example-prompts.md`, `app/ai/test-requests.md` |
| Estructura, rutas, barra superior y barra lateral | `app/src/App.tsx` |
| Marca y sesión | `app/src/brand/`, `app/src/session/` |
| Páginas | `app/src/pages/` |
| Datos, frontera, filtros, esquema | `app/src/data/` |
| Textos de la aplicación y traductor | `app/src/i18n/` |
| Preferencias | `app/src/preferences/` |
| Comprobaciones y pruebas | `app/scripts/` |
| Publicación | `.github/workflows/pages.yml`, `app/public/404.html` |
| Paquete y registro de cambios | `package/`, `package/CHANGELOG.md` |

*Tabla C.5: los archivos de la aplicación.*

Referencias:

- [capítulo 8](08-react-components.md): el tipo como contrato;
- [capítulo 10](10-translations.md): las traducciones;
- [capítulo 11](11-formats-user-preferences.md): los formatos;
- [capítulos 12](12-iso-dates.md) y [13](13-time-zones.md): fechas y zonas horarias;
- [capítulo 14](14-themes-multi-brand.md): los temas;
- [capítulo 15](15-enterprise-screens.md): las pantallas empresariales;
- [capítulo 16](16-rules-for-ai.md): las reglas para la IA;
- [capítulo 17](17-verification.md): la verificación;
- [capítulo 18](18-evolution.md): la evolución;
- [apéndice B](appendix-b-design-system-from-scratch.md): el paquete.
