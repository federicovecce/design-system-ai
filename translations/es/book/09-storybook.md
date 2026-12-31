<!--
Nivel: intermedio
Dependencias: capítulo 8
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 9: Storybook

**Nivel: intermedio.** Al final del capítulo sabrás documentar los componentes en Storybook con una historia para cada estado, y probar su accesibilidad y sus interacciones.

Un sistema de diseño que nadie puede recorrer no se usa. En los capítulos anteriores veías los componentes de dos formas: en los archivos `.html` de ejemplo y en la aplicación de ejemplo, donde un botón aparece solo en la página en la que alguien lo puso. Para ver todas las variantes y todos los estados había que modificar la página.

Storybook resuelve este problema. Es un catálogo: muestra cada componente en cada variante y estado, fuera de la aplicación, y te permite cambiar las propiedades desde un panel. También se convierte en el lugar donde se verifican los componentes: una comprobación automática puede ejecutarse sobre cada historia (story).

Versión del sistema de diseño: `design-system/chapter-09/`.

## Qué es Storybook

Storybook es un taller para componentes: un programa que muestra cada historia de cada componente en una página separada de la aplicación. Se abre en `http://localhost:6006` y se divide en tres zonas:

- a la izquierda, la **barra lateral** con la lista de historias, agrupadas por el título que declara cada una;
- en el centro, la **vista previa**: el componente, dibujado con los estilos reales del sistema de diseño;
- a la derecha, el **panel** con las pestañas Controls, Actions, Interactions y Accessibility.

![El catálogo de Storybook con la barra lateral a la izquierda, la vista previa del botón en el centro y el panel con Controls e Interactions a la derecha; arriba, la dirección con args=variant:danger](images/09-01-catalog-three-areas.svg)

*Figura 9.1: las tres zonas del catálogo: barra lateral, vista previa y panel.*

Lo usan varias personas:

- **Desarrolladores**, mientras escriben o cambian un componente, sin tener que construir una página entera.
- **Diseñadores**, que comprueban las variantes y los estados sin abrir el código.
- **Quienes hacen las pruebas**, que pueden probar el teclado y el foco en cada estado.
- **El asistente de IA**, que puede leer las historias para entender cómo se usa un componente antes de escribir código.

### Cómo funciona por dentro

Storybook trabaja en dos piezas que se comunican entre sí:

- **la interfaz (manager)**: la página con la barra lateral y los paneles;
- **la vista previa (preview)**: un `iframe` separado, `iframe.html`, donde se dibuja la historia elegida. El componente vive allí, y allí se ejecutan las funciones `play` y la comprobación de accesibilidad.

Cuando eliges una historia, la interfaz dice a la vista previa qué historia cargar y con qué argumentos. La vista previa la dibuja y devuelve los resultados: errores, violaciones, pasos de las pruebas. Por eso una historia rota no rompe la barra lateral: el error se queda en su vista previa.

![El esquema de funcionamiento: los archivos *.stories.tsx, leídos por main.ts, se convierten en la barra lateral; la interfaz envía la historia a la vista previa, un iframe separado, que devuelve errores, violaciones y pasos de las pruebas](images/09-02-manager-preview.svg)

*Figura 9.2: la interfaz de Storybook y la vista previa, un iframe separado, se comunican entre sí.*

El paso que hace posible todo esto es la **indexación**. Al arrancar, Storybook busca los archivos que corresponden al patrón escrito en `.storybook/main.ts`:

```ts
stories: ['../src/**/*.stories.@(ts|tsx)'],
```

De cada archivo lee `meta` (el título, el componente, los argumentos comunes) y las exportaciones, una por historia. Con esta lista construye la barra lateral: el título `Components/ComboBox` crea el grupo `Components` y el elemento `ComboBox`, y cada exportación se convierte en un elemento hijo. El nombre de la exportación se hace legible: `KeyboardChoice` aparece como "Keyboard Choice".

El formato de estos archivos se llama Component Story Format (CSF). No es un lenguaje nuevo: es un módulo TypeScript normal. Una historia es un objeto con los argumentos que hay que pasar al componente, y puede contener una función (`render`, `play`) cuando necesita algo más que pasar propiedades.

Storybook está instalado en el paquete del sistema de diseño, como la build de los tokens y la aplicación de ejemplo. El `package.json` de `design-system/chapter-09/` tiene tres paquetes nuevos en las dependencias de desarrollo:

- `storybook`, el programa;
- `@storybook/react-vite`, que le dice cómo leer los componentes React usando Vite, la misma herramienta que la aplicación;
- `@storybook/addon-a11y`, la comprobación de accesibilidad (se habla de ella más adelante).

Los scripts nuevos son:

```bash
npm run storybook
```

Arranca el catálogo en `http://localhost:6006`.

```bash
npm run build:storybook
```

Produce la versión estática en `storybook-static/`, que puedes publicar como un sitio web. La carpeta queda excluida de Git con `.gitignore`, como `dist/`.

### Argumentos

Los argumentos (`args`) son las propiedades que una historia pasa al componente. Llegan de tres sitios, del más general al más específico:

1. `meta.args`, comunes a todas las historias del archivo (por ejemplo `label: 'Country'` en ComboBox);
2. los `args` de cada historia, que sobrescriben los comunes (por ejemplo `required: true`);
3. el panel Controls, que los cambia mientras miras la historia.

Los cambios hechos desde el panel se quedan en la vista previa hasta que decidas otra cosa. Storybook los escribe en la dirección de la página, al final, como `&args=variant:danger`: sobreviven a una recarga, y puedes enviar el enlace a un compañero para mostrarle un caso concreto. Un enlace, sin embargo, no es una comprobación: nadie lo vuelve a comprobar cuando el componente cambia.

Los cambios en el código de la historia los haces tú, en el archivo: el panel no reescribe el archivo. Después de cada cambio en el archivo, ejecuta `npm run check`, como con cualquier otro cambio.

Cuando un componente necesita un estado que cambia (un valor elegido, un texto escrito), un argumento fijo no basta. Por eso las historias de `ComboBox` usan un pequeño componente auxiliar con `useState`: el valor vive dentro de la historia, como en la aplicación.

### Configuración global

`.storybook/preview.tsx` vale para todas las historias. En el repositorio hace dos cosas:

- importa `styles/app.css` y `tokens/tokens.css`, así cada componente aparece con los mismos estilos que la aplicación. Si ese archivo perdiera un import, el catálogo mostraría componentes sin colores y sin espaciados: el error está en la configuración, no en el componente;
- define los anchos del selector Viewport, uno por cada punto de corte del capítulo 5. Se habla de ello en la sección sobre la barra de herramientas.

### El ciclo de trabajo

Mientras trabajas, mantienes abierto `npm run storybook`. Storybook usa Vite, como la aplicación: cuando guardas un componente o una historia, la vista previa se actualiza sola. `npm run build:storybook` sirve para otra cosa: produce la versión estática del catálogo, una carpeta (`storybook-static/`) de archivos HTML, CSS y JavaScript. Para abrirla no necesitas Node ni las dependencias, pero sí un servidor de archivos estáticos: abierta desde el disco con un doble clic en `index.html`, no funciona. Se publica como un sitio web o se adjunta a una revisión.

## Las historias

Una historia es un componente en un estado concreto. El archivo de la historia está junto al componente, en `src/ui/`, y se llama `*.stories.tsx`:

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

El archivo tiene dos partes. La primera, `meta`, dice qué componente es y cómo se llama en el catálogo. La segunda es una lista de historias: cada historia es una exportación con los argumentos que recibe el componente.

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

El `satisfies Meta<typeof Button>` pone a trabajar a TypeScript: si una historia pasa una propiedad que el componente no acepta, la comprobación `npm run typecheck` la señala. Así las historias se convierten en una verificación del contrato que escribimos en el capítulo 8: el tipo de `Button` decide qué combinaciones son válidas.

### Una historia por variante y por estado

Cada variante y cada estado del capítulo 3 y del capítulo 8 se convierte en una historia. Para `Button` son:

- `Primary`, `Secondary` y `Danger`: las tres variantes;
- `Disabled`: el botón no se puede pulsar;
- `IconOnly`: el caso de solo icono, que requiere `aria-label`;
- `LongText`: el caso en que el texto es más largo que el espacio.

Para `Input` las historias son `Default`, `WithHint`, `WithError`, `Disabled` y `ReadOnly`. Para `ComboBox` están `Single`, `SingleRequired`, `SingleError` y `Multiple`, más dos historias que usan el teclado por sí solas: `OpenList` y `KeyboardChoice`. `Grid` no tiene variantes, porque el ancho mínimo de las columnas es un token: sus historias cambian el contenido (`Default`, `ManyItems`, `DifferentHeights`), y el ancho se prueba con el selector Viewport.

El estado de foco no aparece en una historia como estado fijo: el foco depende del teclado. Se prueba en el catálogo pulsando Tab sobre la historia. El estado de error, en cambio, es una propiedad (`error`), y por eso tiene una historia.

### Los controles

Los argumentos de una historia aparecen en el panel **Controls**. Puedes cambiar el texto de un botón, pasar de una variante a otra o activar `disabled` sin tocar el código. Qué controles aparecen, y de qué tipo, se decide en `argTypes`:

```tsx
argTypes: {
  variant: { control: 'inline-radio', options: ['primary', 'secondary', 'danger'] },
  children: { control: 'text' },
  disabled: { control: 'boolean' },
},
```

Con `inline-radio` las tres variantes aparecen como opciones visibles, en lugar de como un menú desplegable. `text` da un cuadro de texto, `boolean` un interruptor.

Normalmente Storybook deduce los controles por sí mismo, leyendo los tipos del componente. En este proyecto no puede: el repositorio usa TypeScript 7.0, que no ofrece la interfaz con la que Storybook lee los tipos. Según la página de la documentación de Storybook sobre TypeScript (sección "TypeScript 7"), en el momento de escribir esto (diciembre de 2026) el soporte para React llega con TypeScript 7.1, todavía en versión preliminar; los `argTypes` escritos a mano siguen siendo válidos también después. Al arrancar `npm run storybook` aparece un aviso que lo dice (*Storybook found TypeScript 7.0.2 as the `typescript` package*), y sin `argTypes` el panel mostraría solo los argumentos escritos en `args`, o el mensaje "This story has no controls".

Hay dos caminos. El primero, sugerido por el propio aviso, es instalar TypeScript 6 junto al 7, solo para Storybook: es una dependencia más. El segundo, el elegido aquí, es declarar a mano en `argTypes` los controles útiles. Son pocas líneas por componente, y tienen una ventaja: el panel muestra solo las propiedades que tiene sentido cambiar, no los cientos que un `button` hereda del navegador.

### Historias para los casos difíciles

Las mejores historias no son las del caso ideal. Cada componente tiene al menos una historia con un caso difícil:

- **Texto largo**: `Button/LongText` y `Card/LongTitle` comprueban que el layout no se rompe.
- **Sin datos**: `Table/NoData` muestra la tabla vacía. Hoy se ven solo los encabezados, sin un mensaje que diga que no hay pedidos. La historia hace visible un límite del componente: un estado vacío es una propiedad nueva, y se pregunta antes de añadirla (regla 10). Es el ejercicio de este capítulo.
- **Muchas filas**: `Table/ManyRows` tiene cuarenta filas. Sirve para comprobar el desplazamiento y la ordenación con más datos.
- **Contenidos distintos**: `Grid/DifferentHeights` pone en la misma fila tarjetas con textos de longitudes distintas. Las celdas de la cuadrícula toman todas la altura de la más alta, pero cada tarjeta es tan alta como su texto: los bordes inferiores no se alinean. La historia no lo esconde: si el diseño quiere tarjetas de la misma altura, es un cambio en el componente, que hay que pedir.
- **Error**: `Input/WithError` y `ComboBox/SingleError` muestran el mensaje y `aria-invalid`.
- **Lista abierta**: `ComboBox/OpenList` abre la lista con la flecha abajo. Sin esta historia, la comprobación de accesibilidad no vería nunca las opciones (se habla de ello más adelante).

Las historias con estado usan un pequeño componente auxiliar. `ComboBox` es controlado: el valor vive fuera del componente, así que no sirve una historia que se limite a pasar `value`. El componente auxiliar guarda el estado:

```tsx
function SingleCombo(args: FieldArgs) {
  const [value, setValue] = useState<string | null>(null);
  return <ComboBox {...args} name="country" options={countries} value={value} onChange={setValue} />;
}
```

Así la historia funciona como la aplicación: elegir un país en el catálogo cambia el valor de verdad. En `meta`, el `component` es `SingleCombo`, no `ComboBox`, y `argTypes` declara las propiedades del componente auxiliar (etiqueta, ayuda, error, obligatorio): son las que tiene sentido cambiar desde el panel. `value` y `onChange` se quedan dentro de la historia.

### Convenciones

Tres reglas hacen que el catálogo sea fácil de leer.

1. **Nombres.** El `title` sigue la forma `Grupo/Componente`. Aquí el grupo es `Components`, pero en un sistema de diseño más grande puede ser `Basic`, `Advanced`, `Layout`. El nombre de la historia es una descripción breve del estado (`WithError`, `IconOnly`), no un número.
2. **Orden.** Primero la historia predeterminada, después los estados, después los casos difíciles. Quien abre el catálogo ve enseguida el uso normal.
3. **Carpetas.** Una historia está junto a su componente. No hay una carpeta `stories/` separada: cuando el componente se mueve, la historia se mueve con él.

## Documentación generada

Storybook puede crear una página de documentación para cada componente, leyendo los tipos TypeScript y los comentarios. El tipo `ButtonProps` dice qué propiedades existen, cuáles son obligatorias y qué valores se admiten: la página los muestra sin que nadie vuelva a escribirlos. Necesita un paquete más, y la lectura de los tipos tiene el mismo límite que los controles: con TypeScript 7.0 la tabla de propiedades se quedaría vacía.

Este capítulo no activa la página de documentación: el catálogo muestra las historias y el panel de controles. La razón principal no es técnica: la documentación generada dice **qué** acepta un componente, no **cuándo** usarlo. El cuándo necesita frases escritas a mano, y se quedan en el archivo `docs/usage-rules.md`. El `README.md` de cada componente se mantiene como explicación para quien lee el repositorio, y al final tiene una sección "Stories" que indica el archivo de las historias y el grupo del catálogo.

Los tokens siguen el mismo principio. Los colores, los espaciados y las fuentes vienen de `tokens.json` y ya están en `tokens.css`. Un catálogo de los tokens (una página con todos los colores y todos los espaciados) es útil y se puede obtener con una historia que lea los tokens, pero aquí no se construye: el capítulo 6 ya mostró de dónde vienen los valores.

## Pruebas dentro de Storybook

Un catálogo es útil solo si sus historias siguen siendo ciertas: cuando un componente cambia, una historia debe decirte si se ha roto. Storybook permite verificar en cuatro niveles, del más automático al más humano. Este capítulo usa tres.

| Nivel | Qué verifica | Dónde se ve | En este capítulo |
|---|---|---|---|
| Tipos | Que las historias pasan propiedades válidas | `npm run typecheck` | sí, y bloquea `check` |
| Accesibilidad | Que la historia no tiene violaciones conocidas | panel Accessibility | sí, en todas las historias |
| Interacción | Que una secuencia de teclas da el resultado esperado | panel Interactions | sí, dos historias |
| Visual | Que el aspecto no ha cambiado respecto a antes | fuera del catálogo | no, capítulo 17 |

*Tabla 9.1: los cuatro niveles de verificación de las historias.*

![Los cuatro niveles de verificación, del más automático al más humano: tipos, accesibilidad e interacción están en este capítulo, el visual se aplaza al capítulo 17](images/09-03-four-test-levels.svg)

*Figura 9.3: los cuatro niveles de verificación, del más automático al más humano.*

### Primer nivel: los tipos

El `satisfies Meta<typeof Button>` y los argumentos de las historias los comprueba el compilador. Una historia con `variant: 'tertiary'` no compila; un `iconOnly` sin `aria-label` no compila. `npm run typecheck` comprueba todos los archivos `*.stories.tsx`, y por eso `check` falla si una historia no respeta el contrato del componente. El tipo ya es la prueba del contrato: no hace falta volver a escribirla.

### Segundo nivel: la accesibilidad automática

`@storybook/addon-a11y` ejecuta axe, un motor de reglas de accesibilidad, sobre la vista previa cada vez que se muestra una historia. El panel Accessibility divide el resultado en tres grupos:

- **Violations**: problemas que axe considera seguros, por ejemplo un botón sin nombre accesible o un campo sin etiqueta;
- **Passes**: las reglas comprobadas y superadas;
- **Inconclusive**: comprobaciones que axe no puede decidir por sí solo, que hay que verificar a mano.

En el catálogo del repositorio, todas las historias muestran cero violaciones. El número de reglas superadas cambia de una historia a otra, y también con la versión de axe: lo que cuenta es el cero en las violaciones.

Axe se ejecuta sobre cada historia cuando la abres, no sobre todas a la vez. Para comprobarlas todas automáticamente hace falta un runner, como el addon de Vitest que se describe más adelante: es una decisión del capítulo 17. Con el runner, `parameters.a11y.test` dice para cada historia qué hacer con las violaciones: `'error'` hace fallar la prueba, `'todo'` las señala sin fallar, `'off'` se salta la comprobación.

Axe comprueba solo lo que está en la página en ese momento. En las historias de ComboBox la lista está cerrada, y por tanto oculta: los roles `listbox` y `option`, y su enlace con el campo, no se comprueban. Por eso existe la historia `OpenList`: su función `play` (descrita más adelante) abre la lista, y la comprobación de accesibilidad se ejecuta después de la función `play`, sobre la lista visible. En general, un estado que aparece solo después de una acción necesita una historia que realice esa acción.

Axe no lo ve todo. No sabe si el texto de un botón es claro, si el orden de tabulación tiene sentido o si el anuncio para el lector de pantalla es el correcto. La comprobación automática verifica las reglas; el juicio sigue siendo de las personas: el capítulo 3 te enseña a probar el teclado a mano, y el capítulo 17 reúne las comprobaciones manuales en una lista de verificación.

### Tercer nivel: pruebas de interacción con la función `play`

Una historia puede contener una función `play`: una secuencia de acciones, como si una persona usara el componente, seguida de comprobaciones. Cuando abres la historia, Storybook la ejecuta y el panel Interactions muestra cada paso, con PASS o FAIL.

Es la "Prueba con el teclado" del capítulo 3, escrita una vez y repetida cada vez que el componente cambia. Esta es la historia `KeyboardChoice` de ComboBox:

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

Lee el código como una secuencia:

- `within(canvasElement)` limita la búsqueda a la vista previa de la historia, no a toda la página del catálogo;
- `getByRole('combobox', { name: 'Country' })` encuentra el campo como lo encontraría un lector de pantalla: por rol y por nombre, no por clase CSS. Si el nombre cambia, la historia se da cuenta;
- `userEvent` simula la acción: `type` hace clic en el campo y escribe las letras de una en una, `keyboard` pulsa una tecla. Las acciones son asíncronas, así que cada `await` es obligatorio;
- `expect` comprueba el estado. `toHaveValue` lee el campo de texto; la última línea lee el campo oculto `country`, es decir, el valor que enviaría el formulario;
- `waitFor` espera a que React actualice la página antes de comprobar. Sin él, la aserción puede leer el estado anterior.

Cuando una comprobación falla, el panel muestra el paso, el valor esperado y el recibido. Si el campo no abre la lista, por ejemplo, el mensaje es `Expected the element to have attribute: aria-expanded="true" Received: aria-expanded="false"`: una pista precisa sobre el paso equivocado.

#### Cuando la escritura simulada no llega a React

`userEvent.type` simula el teclado dentro de la página de la vista previa, y necesita que esa página tenga el foco del navegador. Si la ventana no está en primer plano, por ejemplo porque la pestaña del catálogo está en segundo plano o el navegador está tapado por otra ventana, las letras aparecen en el campo pero React no recibe el cambio: la lista no se abre, y el panel Interactions muestra `Received: aria-expanded="false"`. Basta un clic en la vista previa y después en el botón del panel Interactions que vuelve a ejecutar la historia: con el foco, la historia pasa.

La lección vale en general. Antes de cambiar una historia que falla, prueba con el teclado de verdad en el navegador: si ahí funciona, el defecto está en la simulación o en el entorno, no en el componente. Y no sustituyas la escritura simulada por atajos que escriben el valor directamente en el campo: la historia pasaría, pero ya no simularía a una persona que escribe.

#### Cuándo se ejecuta la función `play`

Hoy `npm run check` no ejecuta las funciones `play`: comprueba los tipos y construye el catálogo, pero no representa las escenas. Las escenas se ejecutan cuando abres la historia en el catálogo. Para ejecutarlas todas a la vez, sin abrirlas una a una, Storybook usa el addon de Vitest, que abre las historias en un navegador de pruebas e informa de PASS o FAIL para cada una; la misma ejecución puede hacer también la comprobación de accesibilidad. Hacen falta el addon, Vitest y un navegador de pruebas: son dependencias adicionales, y este capítulo no las instala. Cuando estén instaladas, la regla de `CLAUDE.md` pasará a ser: cada historia con una función `play` pasa las pruebas antes de un cambio.

### Cuarto nivel: pruebas visuales (no en este capítulo)

Una prueba visual hace una foto de cada historia y la compara con la foto de la versión anterior. Si cambia un píxel, la prueba señala la diferencia. Protege de cambios involuntarios de color, espaciado y fuente, y para los tokens del capítulo 6 es la comprobación natural. Tiene un coste, sin embargo: las fotos dependen del sistema operativo y del navegador, así que hacen falta un entorno fijo y un servicio que compare las imágenes. El tema vuelve en el capítulo 17.

### Cómo escribir una prueba en una historia

1. Parte de un estado conocido: el valor inicial lo decide la historia, con los `args` o con el estado del componente auxiliar (en `SingleCombo` es `null`). No des por hecho que el campo está vacío.
2. Busca los elementos por rol y nombre (`getByRole`), nunca por clase CSS.
3. Cada acción tiene su `await`.
4. Después de una acción que actualiza la página, espera con `waitFor` antes de comprobar.
5. Comprueba dos cosas: el resultado visible para quien usa el componente (el texto en el campo) y el dato que va al formulario (el valor oculto).
6. Una historia, una escena: si la historia hace dos cosas distintas, se convierten en dos historias.

## La barra de herramientas

La barra en la parte superior de la vista previa ofrece algunas herramientas útiles para el sistema de diseño:

- **Viewport** (*Viewport size*): cambia el ancho de la vista previa. Sin configuración ofrece teléfonos y tabletas genéricos; en `preview.tsx` pusimos nuestros propios anchos: 360 px (por debajo del primer punto de corte) y los tres puntos de corte del capítulo 5, `sm` 30rem, `md` 48rem y `lg` 64rem (480, 768 y 1024 px con el tamaño de letra predeterminado). Con `Grid/ManyItems` ves cambiar el número de columnas.
- **Fondo** (*Preview background*): cambia el color detrás del componente, útil para comprobar el contraste.
- **Cuadrícula, medidas y contornos** (*Grid visibility*, *Measure tool*, *Outline tool*): muestran una cuadrícula, las distancias en píxeles y el contorno de cada elemento, para verificar que los espaciados son los de los tokens.
- **Filtro de visión** (*Vision filter*): simula algunas deficiencias visuales, por ejemplo el daltonismo o la visión borrosa. Sirve para comprobar que un estado no se comunica solo con el color, como pide el capítulo 3.
- **Zoom y pantalla completa** (*Change zoom level*, *Enter full screen*): amplían la vista previa, útiles para comprobar los detalles o para una presentación.
- **Aislamiento** (*Open in isolation mode*): abre la historia sola, sin la barra lateral ni los paneles.

En el capítulo 10 (traducciones) y en el capítulo 14 (temas multimarca) la barra tendrá también un selector de idioma y uno de tema. En este capítulo todavía no los hemos añadido: no hay traducciones ni temas alternativos que mostrar.

## Publicar el catálogo

`npm run build:storybook` produce una carpeta estática. Esa carpeta es un sitio web: puedes publicarla en cualquier servidor, o en un servicio que la reconstruya con cada cambio en la rama principal.

Para el sistema de diseño, el valor está en la vista previa de cada cambio propuesto: quien abre una pull request ve el catálogo tal como queda después del cambio, sin descargar el código. El diseñador lo mira, lo aprueba o pide una corrección. Puedes automatizar este paso con un servicio de hosting, pero en este repositorio se hace a mano: el catálogo local (`npm run storybook`) basta para aprender.

## Storybook y la IA

Las historias también son ejemplos de uso. Un asistente de IA que lee `src/ui/Button.stories.tsx` ve enseguida las variantes, las propiedades válidas y la forma correcta de usar `iconOnly` con `aria-label`. Es más fiable que la documentación en prosa por sí sola, porque las historias las comprueba el compilador.

Tres cosas hacen que esto sea útil:

1. **Una regla en `CLAUDE.md`**: cada componente tiene un archivo de historias, y cada variante nueva tiene su historia. La regla 11 del archivo dice exactamente esto.
2. **Un prompt de ejemplo**: pide al asistente que escriba las historias de un componente existente. Después verificas el resultado con `npm run build:storybook` y con el panel Accessibility.
3. **Conectar el asistente con el catálogo**: hay herramientas que permiten al asistente consultar el catálogo en lugar de leer los archivos, y una de ellas es un servidor MCP. Este capítulo no lo activa: el repositorio es pequeño y los archivos bastan. Se vuelve útil con un catálogo más grande.

## El repositorio después de este capítulo

El código de este capítulo está en `design-system/chapter-09/`. Respecto al capítulo 8, cambian:

- `.storybook/main.ts` y `.storybook/preview.tsx`: la configuración de Storybook. El segundo archivo carga `app.css` y `tokens.css`, así las historias usan los mismos estilos que la aplicación, y define los anchos del selector Viewport.
- `src/ui/*.stories.tsx`: un archivo de historias para cada uno de los seis componentes, con las variantes, los estados y los casos difíciles.
- `components/*/README.md`: una sección "Stories" que dice dónde están las historias del componente.
- `package.json`: las dependencias de Storybook y los scripts `storybook` y `build:storybook`. El script `check` ahora también construye el catálogo, así que un error en una historia bloquea la comprobación.
- `.gitignore`: excluye `storybook-static/`.
- `CLAUDE.md`: la regla 11 sobre las historias.

La carpeta `design-system/chapter-08/` no cambia: se queda como versión histórica.

## Pruébalo

1. Entra en la carpeta del sistema de diseño e instala las dependencias, si todavía no lo has hecho:

   ```bash
   cd design-system/chapter-09
   npm ci
   ```

2. Arranca el catálogo:

   ```bash
   npm run storybook
   ```

   El terminal muestra el aviso de TypeScript 7 descrito en la sección sobre los controles: es esperado, y el catálogo funciona. El mismo aviso aparece también en `npm run build:storybook`, y por tanto en `npm run check`.

3. Abre `http://localhost:6006`. En la barra lateral encuentras `Components`, con `Button`, `Card`, `ComboBox`, `Grid`, `Input` y `Table`.

4. Abre `Components / Button / Primary`. Cambia `variant` en el panel Controls de `primary` a `danger`: el color cambia. Mira la dirección de la página: al final está `args=variant:danger`.

5. Abre `Components / ComboBox / Single`. Escribe `fr` en el campo: aparece France. Elige France con Intro. El valor cambia, y el campo de texto muestra la elección.
   Después abre `Components / ComboBox / Keyboard Choice`: la historia escribe, elige y comprueba por sí sola. En el panel Interactions el resultado debe ser PASS. Si es FAIL con `aria-expanded="false"`, haz clic en la vista previa y vuelve a ejecutar la historia: mira la sección "Cuando la escritura simulada no llega a React".

6. Abre `Components / Table / Many Rows`. Haz clic dos veces en el encabezado `Total`: las filas ya empiezan en orden ascendente, y con el segundo clic el orden se invierte.

7. Abre `Components / Grid / Many Items` y elige los anchos en el selector Viewport, de 360 px a `lg`: las columnas pasan de una a más de una.

8. Abre el panel **Accessibility** en cualquier historia, y después en `Components / ComboBox / Open List`. El recuento de violaciones debe ser cero.

9. Detén el catálogo con Ctrl+C. Después crea la versión estática:

   ```bash
   npm run build:storybook
   ```

   La carpeta `storybook-static/` aparece en el proyecto y no debe incluirse en un commit.

10. Ejecuta la comprobación completa:

    ```bash
    npm run check
    ```

    La comprobación debe terminar sin errores, y el último paso debe ser la build de Storybook. Durante la build del catálogo aparecen dos avisos: el de TypeScript 7, ya visto, y otro sobre algunos archivos de más de 500 kB. El catálogo es un sitio aparte y no entra en la aplicación, cuya build no da este aviso. Ninguno de los dos es un error.

## Preguntas frecuentes

**¿Tengo que escribir una historia para cada componente?**
Sí, para los componentes de `src/ui/`. Es una regla del repositorio, escrita en `CLAUDE.md`. Para una página entera, basta con que sus componentes tengan historias.

**¿Las historias sustituyen a las pruebas?**
No. Una historia muestra un estado. La comprobación de accesibilidad verifica las reglas sobre ese estado. Una función `play` verifica una secuencia de acciones, como en la historia `KeyboardChoice`. La prueba visual, que compara el aspecto a lo largo del tiempo, se aplaza al capítulo 17. Y ninguna de estas comprobaciones sustituye la prueba con el teclado y con el lector de pantalla hecha por una persona.

**¿Por qué no usar la documentación generada por Storybook?**
Porque genera solo lo que dice el código. Quien lee el sistema de diseño necesita indicaciones sobre cuándo usar un componente, y eso hay que escribirlo a mano.

**¿Puedo usar Storybook con otro framework, como Vue?**
Sí, Storybook admite varios frameworks. Sustituye el paquete `@storybook/react-vite` por el de tu framework. El resto del capítulo, es decir, las historias y los controles, sigue igual.

**¿Por qué el catálogo lee `app.css` y no un archivo separado?**
Porque el catálogo debe mostrar los mismos estilos que la aplicación. Un CSS separado para el catálogo se alejaría de la aplicación, y el catálogo dejaría de ser una comprobación.

## Resumen

Storybook es el catálogo del sistema de diseño. Muestra cada componente en cada variante y estado, fuera de la aplicación. Cada componente tiene un archivo de historias a su lado, con una historia para cada estado. El panel Controls te permite probar las propiedades sin tocar el código. La comprobación de accesibilidad verifica cada historia cuando la abres (para verificarlas todas automáticamente hace falta un runner, una decisión del capítulo 17), y la función `play` representa una secuencia de acciones y comprueba el resultado. El script `check` también construye el catálogo, así que una historia rota bloquea el trabajo igual que un componente roto. Las historias también son ejemplos para el asistente de IA, y por eso la regla 11 de `CLAUDE.md` exige que cada variante nueva tenga su historia.

## Errores comunes

- **La historia no aparece en la barra lateral.** El archivo no se llama `*.stories.tsx`, o no está dentro de `src/`. La ruta en `.storybook/main.ts` es `../src/**/*.stories.@(ts|tsx)`.
- **El componente aparece sin estilos.** El archivo `preview.tsx` debe importar `../styles/app.css` y `../tokens/tokens.css`. Sin ellos, el componente está ahí pero no tiene colores ni espaciados.
- **La historia de `ComboBox` no cambia de valor.** `ComboBox` es controlado: si la historia pasa un valor fijo y no actualiza el estado, la elección parece no funcionar. Usa un componente auxiliar con `useState`, como en este capítulo.
- **`check` falla en la historia pero no en la aplicación.** La historia pasa una propiedad que el componente no acepta. El mensaje del compilador dice cuál. No cambies el componente para que pase la historia: corrige la historia.
- **La función `play` informa de FAIL, con `Received: aria-expanded="false"`.** Las letras están en el campo, pero la lista no se ha abierto: la escritura simulada no ha llegado a React, normalmente porque la página del catálogo no tenía el foco. Haz clic en la vista previa y vuelve a ejecutar la historia; después prueba el teclado de verdad en el navegador: si ahí funciona, el defecto no está en el componente.
- **El panel Controls está vacío, o muestra "This story has no controls".** Con TypeScript 7.0 Storybook no lee los tipos del componente. Declara los controles en `argTypes`, como en las historias de este capítulo.
- **El panel Accessibility señala una violación.** Lee la descripción: normalmente falta una etiqueta, o un elemento tiene el rol equivocado. Corrige el componente, no la historia.

## Preguntas de repaso

El capítulo está completo cuando:

- `npm run storybook` arranca el catálogo sin errores;
- cada componente de `src/ui/`, `Grid` incluido, tiene su archivo de historias;
- el panel Accessibility muestra cero violaciones en las historias, incluida `ComboBox/OpenList`;
- el selector Viewport ofrece los puntos de corte `sm`, `md` y `lg`;
- la historia `KeyboardChoice` muestra PASS en el panel Interactions;
- `npm run check` termina sin errores, incluida la build de Storybook.

## Ejercicio

Añade a `Button` una historia para el estado de carga: un botón que muestra "Guardando…" y no se puede pulsar. El estado todavía no existe en el componente, así que no puedes añadirlo a la historia. Primero pide que se añada, como dice la regla 10 de `CLAUDE.md`: si el componente no hace lo que hace falta, señálalo. Después escribe la historia.

Como variante más pequeña, parte de la historia `Table/NoData`: hoy la tabla vacía muestra solo los encabezados. Escribe el informe que harías (regla 10): qué deberían ver quienes usan la tabla, qué propiedad necesitaría el componente (por ejemplo un texto para el estado vacío) y cómo cambiaría la historia. No modifiques el componente: el informe es el resultado del ejercicio.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *axe-core* (Deque Systems), `https://github.com/dequelabs/axe-core`.
- *TypeScript* (Storybook), `https://storybook.js.org/docs/configure/integration/typescript`.
- *Accessibility tests* (Storybook), `https://storybook.js.org/docs/writing-tests/accessibility-testing`.
- *Vitest addon* (Storybook), `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon`.
