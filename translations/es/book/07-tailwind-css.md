<!--
Nivel: intermedio
Dependencias: capítulos 5 y 6
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 7: Tailwind CSS

**Nivel: intermedio.** Al final del capítulo sabrás conectar Tailwind con los tokens mediante un tema generado, y decidir cuándo usar las utilidades y cuándo los componentes.

Tailwind CSS es la biblioteca de clases de utilidad (utility classes) más difundida, y los asistentes de IA la conocen muy bien. Precisamente por eso hay que guiarla. Sin un tema, un asistente que escribe `bg-blue-500` y `p-4` produce interfaces con los colores y los espaciados predeterminados de Tailwind, no con los del sistema. Es el problema del capítulo 1, otra vez, en una forma más rápida.

Este capítulo conecta Tailwind con los tokens. El tema no se escribe a mano: lo genera la build del capítulo 6, y Tailwind lee los nombres de los tokens como nombres de utilidades.

Versión del sistema de diseño: `design-system/chapter-07/`.

## Qué es Tailwind

Tailwind no ofrece componentes. Ofrece clases de utilidad, una por propiedad CSS:

```html
<p class="mt-md text-sm text-text-secondary">Supporting text.</p>
```

Cada clase hace una sola cosa: `mt-md` fija un margen, `text-sm` un tamaño de fuente, `text-text-secondary` un color. En los capítulos 3 y 4 usamos clases de componente, `button button--primary`, que esconden el estilo detrás de un nombre. Las utilidades lo muestran directamente en el marcado (markup).

Una utilidad se lee así:

- la primera parte indica la propiedad: `m` significa margen, `p` padding, `gap` el espacio entre los hijos, `rounded` las esquinas, `bg` el fondo, `text` el color o el tamaño del texto;
- la segunda parte indica el valor, y el tema decide qué valores existen: `mt-md` usa `--spacing-md`, `mt-lg` usa `--spacing-lg`, `mt-7` no existe en el sistema;
- el signo menos niega el valor: `-mt-xs` sube el elemento 4 px;
- los prefijos de variante cambian cuándo se aplica la clase: `hover:`, `md:`, `@md:`, `focus-visible:`.

Una página es, por tanto, una lista de clases, cada una con una única responsabilidad. Para cambiar el aspecto de un elemento cambias sus clases, en el marcado, sin abrir un archivo CSS. Es la ventaja para quien escribe el código, y también para la IA: el marcado dice todo lo que hace el elemento.

El coste es la longitud del marcado. Un elemento con diez utilidades tiene diez nombres que leer. Por eso el capítulo indica cuándo usar un componente en lugar de una larga cadena de utilidades.

Los dos enfoques no se excluyen, y el capítulo los compara al final. Aquí la cuestión es otra: por qué a la IA le encantan las utilidades, y por qué sin un tema se convierten en un problema. Las utilidades de Tailwind se escriben de forma sencilla y repetitiva, así que un modelo las produce bien. Pero los nombres predeterminados (`blue-500`, `gray-200`, `p-4`) no son los del sistema. Una interfaz construida con esos nombres funciona, y no se parece al sistema de diseño.

## Cómo funciona Tailwind

Tailwind no es una biblioteca de estilos listos para incluir. Es un compilador: lee tus archivos, encuentra las clases que usas y escribe un archivo CSS que contiene solo esas. Para entenderlo hay que mirar cuatro aspectos: el escaneo, la generación, el tema como variables y las capas.

![Cuatro pasos en fila: páginas y componentes, escaneo, generación y dist/app.css. theme.css, generado a partir de los tokens, alimenta la generación desde abajo](images/07-01-tailwind-pipeline.svg)

*Figura 7.1: de las clases escritas en el marcado a `dist/app.css`, con el tema generado a partir de los tokens.*

### 1. El escaneo

Tailwind busca en los archivos indicados con `@source` (y, por defecto, en el proyecto) cada cadena que parece una clase. No ejecuta el HTML ni el JavaScript: es una búsqueda de texto. De ahí se siguen dos consecuencias:

- una clase construida en tiempo de ejecución, como `'text-' + color`, no se encuentra: Tailwind ve `text-` y no sabe qué color será. Las clases deben escribirse completas, también en un archivo JavaScript o TypeScript;
- un comentario o una cadena que contiene `p-4` se encuentra igualmente. El escaneo no distingue el marcado del texto.

Cuando la clase depende de un dato, la forma segura es un mapa con las clases completas, que el escaneo encuentra:

```ts
const textColor = {
  shipped: 'text-text-default',
  late: 'text-text-danger',
} as const;

<span className={textColor[status]}>…</span>
```

Tailwind también tiene la directiva `@source inline()`, que enumera en el CSS clases que se generan en cualquier caso: con el mapa no hace falta, porque las clases ya están escritas en el código. La comprobación de las clases que se describe más adelante, sin embargo, lee solo los atributos `class` y `className`: los valores de un mapa los verifica la revisión, no el script.

### 2. La generación

Para cada cadena encontrada, Tailwind verifica si corresponde a una utilidad y a un valor existente. Si es así, escribe la regla CSS. Si no, no escribe nada. En el `dist/app.css` del repositorio aparecen `.bg-action-primary` y `.bg-surface-subtle`, porque esos valores existen en el tema. No aparece `.bg-blue-500`: el valor no existe, y la clase no genera nada. Una errata no rompe la build: la regla simplemente falta, y el elemento no tiene estilo.

### 3. El tema como variables

El bloque `@theme` no solo genera utilidades: también escribe variables CSS en la capa `theme`, dentro de `:root`:

```css
@layer theme {
  :root, :host {
    --color-action-primary: #1f6f78;
  }
}
```

`:host` es la raíz de un componente con Shadow DOM: Tailwind la añade para que las variables valgan también allí.

La utilidad `bg-action-primary` se convierte en una regla que lee esa variable:

```css
.bg-action-primary {
  background-color: var(--color-action-primary);
}
```

El valor no se copia dentro de la regla: la regla apunta a la variable. Por eso el tema puede cambiarse en un contexto, por ejemplo en un bloque `[data-theme="dark"]`, sin recompilar el CSS. El tema y las utilidades siguen siendo un único sistema.

### 4. Las capas

Tailwind 4 declara el orden de las capas (layers) al principio del CSS compilado:

```css
@layer properties;
@layer theme, base, components, utilities;
```

La capa `properties` contiene solo valores de reserva para algunas variables internas de Tailwind, y aquí no nos interesa. Las otras cuatro son las que cuentan:

- `theme` contiene las variables;
- `base` contiene el reset (preflight): elimina márgenes y padding, fija `box-sizing: border-box`, y es la razón por la que un `<h1>` ya no tiene su margen predeterminado;
- `components` está disponible para el CSS de componente que quieras mantener en una capa;
- `utilities` contiene clases como `.p-md`.

![Cinco franjas de prioridad: arriba el CSS fuera de cualquier capa, como tokens.css y button.css, que gana a todas las capas; debajo utilities, components, base y theme](images/07-02-layer-cascade.svg)

*Figura 7.2: las franjas de prioridad de la cascada, desde el CSS fuera de cualquier capa, que gana a todas, hasta la capa `theme`.*

Cuando dos reglas compiten sobre el mismo elemento, gana la de la capa que viene más tarde en el orden. Por eso `utilities` gana a `base`: `p-md` se impone al reset.

Atención a un caso que ya existe en el sistema del libro. El CSS que no está en ninguna capa, como `components/button/button.css` y `tokens/tokens.css`, gana a **todas** las capas, por la regla de la especificación CSS. Si `.button` tiene un padding y añades `p-md` al botón, gana el padding del componente, no la utilidad. No es un defecto que haya que corregir en Tailwind: es la consecuencia de tener dos sistemas de estilo. Por eso el capítulo recomienda usar las utilidades para el layout alrededor del componente, y no sobrescribir el padding del componente con una utilidad.

### Las variantes

Un prefijo como `hover:` o `md:` no cambia la clase: cambia la regla que escribe Tailwind. Estos son algunos casos, tomados del CSS compilado:

```css
/* hover:bg-action-primary-hover, only where a pointer exists */
@media (hover: hover) {
  .hover\:bg-action-primary-hover:hover {
    background-color: var(--color-action-primary-hover);
  }
}

/* md:p-xl */
@media (width >= 48rem) {
  .md\:p-xl {
    padding: var(--spacing-xl);
  }
}

/* @md:text-md, inside a container with @container */
@container (width >= 48rem) {
  .\@md\:text-md {
    font-size: var(--text-md);
  }
}
```

La variante `hover:` va envuelta en `@media (hover: hover)`: en un teléfono, donde no hay puntero, el efecto no se aplica, y no se queda "atascado" después de un toque. El componente `button` del capítulo 3 no lo hace; es una diferencia que conviene conocer.

Las variantes son, por tanto, de tres tipos: un estado (`hover:`, `focus-visible:`, `disabled:`), un atributo ARIA (`aria-invalid:`, que lee el atributo `aria-invalid="true"`) o un punto de corte, con `md:` para la ventana y `@md:` para el contenedor. Tailwind las combina, y su orden en el CSS es fijo: un `hover:` se impone a una utilidad base.

### El orden en el marcado no cuenta

Si un elemento tiene dos clases que fijan la misma propiedad, como `p-md p-lg`, gana la que Tailwind escribe más adelante en el CSS. No gana la escrita en último lugar en el atributo `class`. El orden en el CSS depende de la propiedad y del valor, no del marcado. Es un error común: quien escribe `p-lg p-md` piensa que se aplica `p-md`, y en realidad el resultado depende del CSS compilado. La regla es sencilla: no pongas dos utilidades sobre la misma propiedad. Si necesitas las dos, usa una sola clase con la variante adecuada.

## Instalación

Este libro usa Tailwind 4 con su CLI. No hace falta un bundler: basta un archivo de entrada y un comando.

```bash
npm install -D tailwindcss @tailwindcss/cli
```

El archivo de entrada es `styles/app.css`:

```css
@import "tailwindcss";
@import "../tokens/theme.css";

@source "../examples";
@source "../components";
```

Cuatro líneas, con dos diferencias respecto a Tailwind 3.

La primera línea, `@import "tailwindcss"`, trae tres cosas: el tema predeterminado (variables para colores, espaciados, fuentes, sombras y mucho más), el reset y las utilidades. El tema predeterminado se vacía en el paso siguiente; el reset se queda, porque todos los elementos lo necesitan.

La segunda línea, `@import "../tokens/theme.css"`, añade el tema del sistema. Llega después del tema predeterminado: su primera instrucción lo vacía, y el resto lo sustituye por los tokens.

Las líneas `@source` dicen dónde buscar las clases. Tailwind genera solo las utilidades que encuentra en esos archivos: todo lo demás se queda fuera del CSS final. Es el segundo punto de la sección "Cómo funciona Tailwind".

Las dos diferencias con Tailwind 3 son estas. La configuración no está en un archivo JavaScript, `tailwind.config.js`, sino en el CSS, dentro de `@theme`. Y el archivo de entrada es un archivo CSS normal, que puede importar otros archivos CSS.

El comando de build es:

```bash
npm run build:css
```

Produce `dist/app.css`. La carpeta `dist/` no se guarda en el repositorio: se genera.

> El libro podría haber usado Vite, que es la forma más común de integrar Tailwind en un proyecto con un framework. Para un capítulo sobre el tema, la CLI basta y tiene menos cosas que aprender. Vite entra cuando el proyecto tiene un bundler, por ejemplo con los componentes React.

## El tema generado a partir de los tokens

Dentro de `@theme`, Tailwind lee variables con un nombre especial. El prefijo decide qué utilidad la usa:

| Variable del tema | Utilidad |
|---|---|
| `--color-*` | `bg-*`, `text-*`, `border-*` |
| `--spacing-*` | `p-*`, `m-*`, `gap-*`, `min-h-*` |
| `--radius-*` | `rounded-*` |
| `--text-*` | `text-*` (tamaño de fuente) |
| `--font-*` | `font-*` (familia) |
| `--font-weight-*` | `font-*` (peso) |
| `--leading-*` | `leading-*` |
| `--breakpoint-*` | `md:`, `lg:` (media query) |
| `--container-*` | `max-w-*`, `min-w-*`, `@md:` (contenedores) |

*Tabla 7.1: prefijos de las variables del tema y utilidades correspondientes.*

El archivo `tokens/theme.css` es una tercera salida de la build del capítulo 6, junto a `tokens.css` y `tokens.ts`. Cada token se convierte en una variable del tema con el nombre adecuado, según la tabla de correspondencias que aplica el script:

| Token en `tokens.json` | Variable del tema | Utilidad |
|---|---|---|
| `semantic.color.action.primary` | `--color-action-primary` | `bg-action-primary` |
| `space.md` | `--spacing-md` | `p-md` |
| `radius.md` | `--radius-md` | `rounded-md` |
| `typography.fontSize.md` | `--text-md` | `text-md` |
| `typography.fontFamily.sans` | `--font-sans` | `font-sans` |
| `typography.fontWeight.medium` | `--font-weight-medium` | `font-medium` |
| `typography.lineHeight.body` | `--leading-body` | `leading-body` |
| `layout.breakpoint.md` | `--breakpoint-md` y `--container-md` | `md:`, `@md:` |
| `layout.column.min` | `--container-column-min` | `min-w-column-min` |
| `target.min` | `--spacing-target-min` | `min-h-target-min` |

*Tabla 7.2: de los tokens a las variables del tema y a las utilidades.*

![Tres ejemplos de correspondencia: el token semantic.color.action.primary se convierte en la variable --color-action-primary y en la utilidad bg-action-primary; space.md se convierte en --spacing-md y p-md; layout.breakpoint.md se convierte en --breakpoint-md y --container-md, que usan md: y @md:](images/07-03-token-theme-utility.svg)

*Figura 7.3: del token a la variable del tema y a la utilidad, en tres ejemplos.*

Dos decisiones de la tabla merecen una explicación.

**Solo los tokens semánticos.** El tema contiene `color.action.primary` (el token semántico), no `color.brand.600` (el token primitivo). El script excluye los tokens primitivos: una utilidad `bg-brand-600` no existe, porque el nombre del primitivo no está en el tema. Es la regla del capítulo 2, ahora impuesta por la build.

**Los puntos de corte también son contenedores.** El capítulo 5 definió `sm`, `md` y `lg` para la página. Tailwind los usa para `md:` (la ventana) y para `@md:` (el contenedor). El script escribe el mismo valor en los dos espacios de nombres: así el sistema tiene una sola escala de anchos, y una interfaz que cambia a 48rem cambia en el mismo punto tanto en la página como en un contenedor. La escala única está pensada para la página. Para un contenedor, 48rem es mucho: una tarjeta en una columna lateral nunca llega, y el punto de corte útil suele ser `@sm:`. Un componente que necesita un punto de corte propio lo escribe en su propio CSS, como dice el capítulo 5.

La decisión tiene un precio, y hay que decírselo a la IA. En el Tailwind estándar `@md:` salta a 28rem; aquí a 48rem.

Con los anchos la sorpresa es mayor. `max-w-md` no vale ni 28rem ni 48rem, sino 16px: para las utilidades de tamaño, Tailwind busca el nombre primero en la escala de espaciado, y ahí `md` ya existe (`--spacing-md`). Lo mismo vale para `max-w-sm`, `w-lg`, `min-w-xs`. Un asistente que escribe `max-w-md` para un formulario estrecho obtiene una columna de un dedo de ancho, sin ningún error. Para usar un ancho de la escala de los contenedores se escribe la variable: `max-w-(--container-md)`. El lint señala las utilidades de tamaño con nombres del espaciado, y la regla está en `CLAUDE.md` y en `docs/breakpoint.md`. Los puntos de corte escritos en el CSS de un componente, como dice el capítulo 5, se quedan donde están: `@md:` sirve a las páginas que componen los componentes con utilidades.

**No todos los tokens entran.** `layout.list.max` es la altura máxima de la lista del combo box. En el espacio de nombres `--container-*` se convertiría en un ancho, `max-w-list-max`: el script lo excluye. `layout.column.min` entra, como `min-w-column-min`, porque de verdad es un ancho.

### Quitar el tema predeterminado

Tailwind llega con un tema completo: colores, espaciados, radios, sombras, anchos, pero también pesos de fuente, espaciado entre letras, desenfoques, animaciones. Si se queda, `bg-blue-500` compila, y la IA lo usará. El tema generado lo vacía por completo antes de añadir los tokens del sistema:

```css
@theme {
  --*: initial;

  --color-action-primary: #1f6f78;
  /* ...the rest of the tokens... */
}
```

La primera línea vacía todo el tema predeterminado, y la segunda parte lo llena solo con los tokens.

Vaciar los espacios de nombres uno a uno (`--color-*: initial`, `--font-*: initial`, etcétera) parece equivalente, pero no lo es: con nueve espacios de nombres vaciados, `font-bold`, `tracking-wide`, `drop-shadow-md`, `blur-sm` y `animate-spin` seguían compilando. `--font-*` no cubre `--font-weight-*`, y las sombras interiores, los desenfoques y las animaciones tienen espacios de nombres propios. La lista es larga y cambia de una versión de Tailwind a otra: `--*: initial` no depende de la lista.

El resultado se verifica en el CSS compilado: no hay colores en formato `oklch`, que es el formato de la paleta predeterminada de Tailwind 4, y `shadow-sm` o `font-bold` no generan nada. (`oklab` aparece una vez: es el color de los placeholders en el reset, no la paleta.)

Quedan las utilidades que no leen el tema: `flex`, `items-center`, `rounded-full`, `cursor-pointer`, `outline-offset-2`. No tienen valores que elegir, así que no pueden llevar fuera del sistema.

Un detalle sobre los puntos de corte. El valor predeterminado de `sm` es 40rem; el del sistema es 30rem. `md` y `lg` coinciden con los predeterminados (48rem y 64rem). Se escriben igualmente, porque el sistema debe declarar por sí mismo todos sus puntos de corte.

### El tema no contiene referencias

`tokens.css` usa `var(--color-brand-600)` para las referencias, porque el navegador las resuelve. El tema podría hacer lo mismo, porque `@theme` acepta `var()`. Pero los tokens primitivos no están en el tema: `var(--color-brand-600)` funcionaría solo en las páginas que cargan también `tokens.css`, y en las demás el color desaparecería. Por eso `theme.css` contiene valores finales, como `#1f6f78`, calculados por la misma función de lectura que `tokens.ts`. Las versiones no pueden divergir, porque `npm run check:tokens` compara `tokens.css`, `tokens.ts` y `theme.css` con `tokens.json`.

Hay una consecuencia que conviene saber. Una página que carga tanto el CSS de Tailwind como `tokens.css`, como la página de inicio de sesión, tiene dos definiciones de `--color-action-primary`: la del tema, en la capa `theme`, y la de `tokens.css`, fuera de las capas. Gana la segunda, por la regla vista en la sección sobre las capas. Las dos dan siempre el mismo color: la build las escribe a partir del mismo `tokens.json`, y `npm run check:tokens` falla si divergen. Es una razón más para no modificar ninguna de las dos a mano.

### Dos nombres para el mismo token

Algunos tokens tienen dos nombres de variable: uno en `tokens.css` y otro en el tema.

| Token | En `tokens.css` (componentes) | En el tema (utilidades) |
|---|---|---|
| `space.md` | `--space-md` | `--spacing-md` |
| `typography.fontSize.md` | `--font-size-md` | `--text-md` |
| `typography.lineHeight.body` | `--line-height-body` | `--leading-body` |

*Tabla 7.3: tokens con un nombre distinto en `tokens.css` y en el tema.*

Los nombres del tema los impone Tailwind: el prefijo decide qué utilidad los usa. El CSS de los componentes usa siempre los nombres de `tokens.css`, porque los componentes también funcionan sin Tailwind. Un componente que escribe `var(--spacing-md)` funciona solo en las páginas que cargan Tailwind; `npm run check:tokens` lo señala, porque `--spacing-md` no es una variable de `tokens.css`. La regla también está en `CLAUDE.md`.

## Responsive

El capítulo 5 puso los puntos de corte de página en `docs/breakpoint.md`. Con el tema, las clases responsive usan esos puntos de corte:

```html
<main class="mx-auto flex min-h-screen max-w-(--container-sm) flex-col justify-center p-lg md:p-xl">
```

`md:p-xl` se aplica a partir de 48rem, como el punto de corte `md` del capítulo 5. `max-w-(--container-sm)` limita la página a 30rem, el punto de corte `sm`. Los paréntesis pasan a Tailwind el nombre de una variable del tema: el valor sigue siendo el token, y el lint lo acepta. Los corchetes, en cambio, contienen un valor escrito a mano. El límite del capítulo 5 era que una variable CSS no funciona dentro de `@media`. Tailwind resuelve el problema en la build: `md:` se transforma en una media query con el valor numérico.

Para los componentes, Tailwind 4 usa las container queries. La variante `@md:` mira el ancho del contenedor, no el de la ventana:

```html
<div class="@container rounded-md border border-border-default p-md">
  <p class="text-sm text-text-secondary @md:text-md">Text that changes with the width of the container.</p>
</div>
```

El contenedor debe declarar `@container`. El texto cambia cuando el contenedor supera 48rem, aunque la ventana sea más estrecha. Es la decisión del capítulo 5: el componente decide según el espacio que tiene, la página según la ventana.

## ¿Utilidades o clases de componente?

Hay tres enfoques:

1. **Solo utilidades**: cada elemento lleva sus propias clases, en el marcado.
2. **Clases de componente con `@apply`**: el CSS del componente llama a las utilidades, así el marcado sigue siendo sencillo.
3. **Uso mixto**: utilidades para el layout y la composición de la página, componentes para todo lo que tiene estados y variantes.

El libro elige el tercero. Las utilidades sirven para colocar los elementos: márgenes, columnas, alineación. Los componentes sirven para lo que tiene estados y variantes: un botón tiene `primary`, `danger`, `hover`, `focus-visible`, `disabled`. Escribirlos solo con utilidades significa repetir la misma lista de clases en cada botón de la página, y cambiar el botón se convierte en una modificación en cien sitios.

El segundo enfoque, `@apply`, se descarta por una razón precisa: los componentes también deben funcionar sin Tailwind, solo con `tokens.css`, como en la página de inicio de sesión. Un CSS de componente escrito con `@apply` existe solo después de que Tailwind lo compile. Los componentes React del capítulo 8 usan las mismas clases, así que la decisión vale también allí.

Este es el botón del capítulo 3, con Tailwind. El mismo aspecto, con las utilidades del tema:

```html
<button type="button"
  class="inline-flex min-h-target-min items-center justify-center gap-sm
         rounded-md border border-transparent bg-action-primary px-md py-sm
         font-sans text-md leading-body font-medium text-text-on-action cursor-pointer
         hover:bg-action-primary-hover
         focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus
         disabled:cursor-not-allowed disabled:border-border-default
         disabled:bg-surface-subtle disabled:text-text-muted">
  Save
</button>
```

![Botón antes y después: a la izquierda dos clases de componente, a la derecha veinticinco utilidades repartidas en doce líneas, con el mismo botón Save](images/07-04-button-before-after.svg)

*Figura 7.4: el mismo botón con dos clases de componente y con veinticinco utilidades.*

Son veinticinco clases, frente a las dos del componente. Es fácil escribir menos y creer que tienes el mismo botón. Con diecisiete clases parece igual, pero solo en el estado normal: faltan la fuente y el interlineado, el cursor (el reset de Tailwind lo devuelve al predeterminado), el espacio entre el contorno de foco y el borde, y el estado deshabilitado. Y el atajo más común para el estado deshabilitado, `disabled:opacity-50`, no es el del componente: vuelve semitransparente el blanco sobre verde petróleo, en lugar de usar los tres colores del sistema. Cada detalle que el componente ya ha decidido hay que repetirlo con las utilidades, y olvidar uno no da ningún error.

El archivo `examples/button-tailwind.html` muestra el botón normal y el deshabilitado. Para un botón aislado es aceptable. Para un sistema con cientos de botones, el componente gana: es un solo sitio que cambiar, y ningún detalle que recordar.

### Estados y variantes

Las variantes de Tailwind cubren los estados del capítulo 3:

- `hover:` para el puntero sobre el elemento;
- `focus-visible:` para el foco de teclado, como en el componente;
- `disabled:` para los controles deshabilitados;
- `aria-invalid:` para los campos con error, ligado al atributo `aria-invalid="true"` del capítulo 3.

Las cuatro aparecen en el CSS compilado. El foco visible no debe quitarse nunca: `focus-visible:outline-2 focus-visible:outline-focus` usa el color de foco del sistema, así que sigue siendo reconocible en todos los temas.

## Los valores arbitrarios

Tailwind permite escribir un valor directamente en la clase, entre corchetes:

```html
<button class="bg-[#1f6f78] p-[13px]">Save</button>
```

Es cómodo, y es el primer error que comete un asistente de IA. El valor `#1f6f78` es el color del token, pero no está conectado con el token: si el token cambia, el botón se queda como está. `p-[13px]` ni siquiera está en la escala del sistema.

Lo mismo vale para los espaciados numéricos: `p-4` y `gap-2` son valores de la escala predeterminada de Tailwind, no los del sistema. Con el tema, `p-4` no aparece en el CSS compilado: la escala numérica pasa por los espacios de nombres de espaciado, que hemos vaciado. La comprobación se mantiene como segunda línea de defensa: si alguien restaura la escala, la regla sobre el texto de las clases sigue valiendo. El sistema usa los nombres de los tokens, `p-md` y `gap-sm`.

La comprobación está en `styles/lint.mjs`. Lee las clases de los archivos HTML y JavaScript en `examples/` y `components/`, escritas como `class="…"`, `class='…'` o `className`, y señala cuatro cosas:

- toda clase con un corchete, es decir, un valor arbitrario;
- todo valor de la escala numérica (`p-4`, `gap-2`, `w-8`, `top-2`);
- todo tamaño con un nombre de espaciado (`max-w-md`, `w-sm`), que vale pocos píxeles;
- toda clase que no existe: no es una utilidad generada en `dist/app.css` ni una clase de un componente.

La cuarta regla es la más importante. Tailwind ignora en silencio una clase que no conoce: `bg-blue-500`, `shadow-sm` o una errata como `bg-action-primay` no dan ningún error, y el elemento se queda sin estilo. La comprobación compara cada clase con el CSS compilado, así que las encuentra todas. Por eso `npm run lint:css` ejecuta antes `build:css`.

La comprobación da un mensaje por cada problema, con el archivo y la línea:

```text
examples/login-page.html:16: "shadow-sm" — class that exists neither in the theme nor in the components
```

`shadow-sm` es el error más fácil de pasar por alto: aparece en casi todos los ejemplos de Tailwind, así que un asistente lo escribe a menudo, y en la página no da ninguna señal. Una comprobación que mirase solo corchetes y números lo dejaría pasar.

![Comprobación de las utilidades: a la izquierda tres clases rechazadas, bg-[#1f6f78], p-4 y gap-2; a la derecha las equivalentes admitidas, bg-action-primary, p-md y gap-sm](images/07-05-utility-lint.svg)

*Figura 7.5: tres clases que la comprobación rechaza y sus equivalentes con los nombres de los tokens.*

La comprobación no sustituye a la revisión. No sabe si una clase es correcta en su contexto: `p-md` pasa, pero puede ser el espaciado equivocado para esa fila. Solo garantiza que la clase pertenece al sistema.

## Reglas para la IA

Las reglas van en `CLAUDE.md`, porque el asistente debe seguirlas siempre:

- usa solo las utilidades del tema: `bg-action-primary`, `text-text-danger`, `p-md`, `text-md`;
- no escribas valores arbitrarios (`bg-[...]`, `p-[...]`) ni espaciados numéricos (`p-4`, `gap-2`);
- después de modificar una página, ejecuta `npm run lint:css`, que compila el CSS y comprueba las clases;
- para los botones y los campos usa los componentes, no las utilidades;
- `@md:` usa el punto de corte del sistema, 48rem; para un ancho de contenedor escribe `max-w-(--container-md)`, nunca `max-w-md`, que vale 16px;
- en el CSS de los componentes usa los nombres de `tokens.css` (`--space-md`), no los del tema (`--spacing-md`).

El prompt de ejemplo cambia en consecuencia:

> Crea una página de inicio de sesión. Usa el componente `button` (variante `primary`) para el envío. Para todo lo demás usa solo las utilidades del tema de `design-system/chapter-07/` (p. ej., `p-md`, `bg-surface-subtle`, `text-text-secondary`). No escribas valores arbitrarios, espaciados numéricos ni clases de la paleta predeterminada.

El prompt no pide "que quede bonita": pide usar los nombres del sistema. Es la diferencia entre una interfaz que se parece al sistema de diseño y una que lo es.

## El repositorio después de este capítulo

```text
design-system/chapter-07/
├── package.json        # scripts: build:tokens, check:tokens, build:css, lint:css, typecheck, check
├── tsconfig.json
├── styles/
│   ├── app.css         # Tailwind entry point: @import and @source
│   └── lint.mjs        # class check: they exist, no arbitrary values
├── tokens/
│   ├── tokens.json     # source of truth, values unchanged from chapter 6
│   ├── build.mjs       # generates tokens.css, tokens.ts, and theme.css
│   ├── theme.css       # new, generated for @theme
│   └── ...
├── examples/
│   ├── login-page.html        # layout with utilities, fields and button as components
│   └── button-tailwind.html   # button, container, and field with utilities only
├── components/         # unchanged from chapter 6
├── dist/               # generated by build:css, not in the repository
└── docs/               # usage rules and breakpoints updated for Tailwind
```

Los componentes no cambian. Siguen usando `tokens.css` con las mismas variables, y también funcionan sin Tailwind. Una página que usa Tailwind y los componentes a la vez carga `dist/app.css`, después `tokens.css` y los archivos CSS de los componentes, como la página de inicio de sesión.

## Pruébalo

Abre un terminal en la carpeta `design-system/chapter-07/`.

1. Ejecuta `npm install` y después `npm run build:css`. Debe aparecer `dist/app.css`.
2. Busca `.bg-action-primary` en `dist/app.css`. La regla debe usar `var(--color-action-primary)`.
3. Busca `oklch`: no debe aparecer. Si aparece, la paleta predeterminada sigue en el tema. Busca también `@layer`: entre las primeras líneas del archivo debes encontrar `@layer theme, base, components, utilities;`.
4. Ejecuta `npm run lint:css`. Debe decir que todas las clases existen.
5. En `examples/login-page.html`, sustituye `p-lg` por `p-4` y vuelve a ejecutar `npm run lint:css`. Debe señalar la línea.
6. Ahora sustituye `p-4` por `shadow-sm p-lg`. La comprobación señala `shadow-sm`: no es un valor arbitrario ni un número, pero no existe en el tema.
7. Restaura la clase y vuelve a ejecutar la comprobación: debe pasar.
8. Abre `examples/button-tailwind.html` en el navegador y pulsa Tab para recorrer los dos botones: el primero muestra el contorno de foco separado del borde, el segundo está deshabilitado y no recibe el foco.

Después cambia un token. En `tokens/tokens.json`, pon `semantic.color.action.primary` a `{color.brand.700}`, regenera con `npm run build:tokens`, vuelve a ejecutar `npm run build:css` y comprueba que en `dist/app.css` la variable `--color-action-primary` tiene el nuevo valor (la regla `.bg-action-primary` no cambia). Restaura el valor original.

## Preguntas frecuentes

**¿Por qué no dejar la paleta predeterminada y usar solo los nombres del sistema?** Porque la IA la usaría. Un modelo que ve `blue-500` en todos sus ejemplos lo escribe, aunque no exista en el proyecto. Quitarla hace que el error sea imposible.

**¿El tema tiene que contener todos los tokens?** No. Solo entran los tokens que se convierten en utilidades: colores semánticos, espaciados, radios, fuentes, puntos de corte. `layout.column.min` está en `--container-*`, porque es un ancho. `layout.list.max` se queda fuera: es una altura, y el espacio de nombres de los contenedores la convertiría en un ancho. Los tokens primitivos se quedan fuera por decisión. Todos siguen en `tokens.css`.

**¿Puedo añadir una utilidad que el sistema no tiene?** No en el código de un componente o de una página. El token debe añadirse a `tokens.json`, con su `$description`, después de la confirmación que piden el capítulo 2 y `CLAUDE.md`.

**¿Qué cambia si paso a Vite?** El tema no cambia: `theme.css` sigue igual, y a `app.css` solo se le añaden líneas `@source` para las carpetas nuevas que leer. Junto a la build desde la línea de comandos se añade el plugin de Vite: lo hace el capítulo 8. Es el paso natural cuando el proyecto tiene un bundler.

## Resumen

- Tailwind 4 se configura en el CSS, con `@theme`: no hace falta ningún archivo JavaScript.
- `tokens/theme.css` lo genera la build del capítulo 6: cada token se convierte en una variable del tema con el nombre que usa la utilidad.
- El tema vacía por completo el tema predeterminado con `--*: initial`: solo queda el sistema. Vaciar los espacios de nombres uno a uno deja fuera muchos.
- Los puntos de corte de página se convierten también en puntos de corte de contenedor, así que `md:` y `@md:` usan los mismos valores, distintos de los predeterminados de Tailwind. `max-w-md`, en cambio, es un espaciado: para los anchos se escribe `max-w-(--container-md)`.
- Algunos tokens tienen dos nombres: los de `tokens.css` para los componentes, los del tema para las utilidades.
- Los valores arbitrarios, la escala numérica y las clases que no existen están prohibidos, y `npm run lint:css` lo comprueba sobre el CSS compilado.
- Las utilidades sirven para el layout; botones y campos siguen siendo componentes, porque tienen estados y variantes que las utilidades deben repetir uno a uno.

En el próximo capítulo los componentes se convierten en componentes React, y el tema de este capítulo entra en la aplicación.

## Errores comunes

**Usar la paleta predeterminada.** `bg-blue-500` ya no existe en el tema. Si el asistente lo escribe, la regla no aparece en el CSS y el botón no tiene color. `npm run lint:css` lo señala como una clase que no existe. Lo mismo vale para `shadow-sm` y `font-bold`, que parecen inofensivos porque están en todos los ejemplos de Tailwind.

**Vaciar el tema espacio de nombres a espacio de nombres.** `--color-*: initial` y similares dejan dentro todo lo que no enumeran: pesos de fuente, sombras interiores, desenfoques, animaciones. `--*: initial` lo vacía todo.

**Escribir `max-w-md` para un ancho.** Vale 16px, no 28rem: mira la sección sobre los anchos. El lint lo señala.

**Copiar el valor en la clase.** `bg-[#1f6f78]` parece funcionar, pero no sigue al token. La comprobación lo prohíbe.

**Olvidar `build:css`.** Después de un cambio en el tema, el CSS compilado está desactualizado. El síntoma es un color que no cambia. Ejecuta siempre la build antes de mirar la página.

**Escribir `md:` pensando en el contenedor.** `md:` mira la ventana, `@md:` mira el contenedor. El contenedor debe tener `@container`; si no, `@md:` no hace nada.

**Dos utilidades sobre la misma propiedad.** Gana la escrita más adelante en el CSS, no la que está más a la derecha en el marcado: mira la sección sobre el orden.

**Sobrescribir un componente con una utilidad.** El CSS del componente gana a las utilidades, por la regla de las capas. Cambia el componente, no el botón.

**Clases construidas en tiempo de ejecución.** El escaneo no encuentra `'text-' + color`: la clase no aparece en el CSS. Escribe la clase completa.

**Descomponer el componente en utilidades.** El botón con veinticinco clases copiado en cuarenta sitios es el síntoma: había que usar el componente. Y si hay menos de veinticinco clases, falta algo, normalmente el estado deshabilitado.

**Usar los nombres del tema en el CSS de los componentes.** Mira la sección sobre los dos nombres para el mismo token.

## Preguntas de repaso

- [ ] `theme.css` lo genera la build y contiene solo tokens, sin tokens primitivos.
- [ ] `theme.css` empieza con `--*: initial`, y `dist/app.css` no contiene `oklch`.
- [ ] `font-bold`, `shadow-sm` y `bg-blue-500` no generan nada, y `npm run lint:css` los señala.
- [ ] Las páginas usan componentes para botones y campos, y utilidades para el layout.
- [ ] El CSS de los componentes no usa los nombres del tema (`--spacing-*`, `--text-*`, `--leading-*`).
- [ ] `.bg-action-primary` usa `var(--color-action-primary)`.
- [ ] `md:` y `@md:` usan los puntos de corte del capítulo 5.
- [ ] `npm run lint:css` pasa en las páginas de ejemplo: todas las clases existen.
- [ ] `npm run check` pasa: tokens, componentes, utilidades y TypeScript.

## Ejercicio

Escribe una página con un título, un párrafo y dos botones: "Guardar" (primario) y "Cancelar" (secundario). Usa solo utilidades del tema para el layout, y el componente `button` para los botones. Después:

1. ejecuta `npm run build:css` y `npm run lint:css`;
2. añade una clase `p-[13px]` a un elemento y comprueba que el lint la señala;
3. añade una variante `md:` que cambie el espaciado y comprueba en `dist/app.css` que está dentro de una media query de 48rem;
4. añade `font-bold` al título, que a un asistente le parecería la opción obvia: comprueba que el lint la señala, y sustitúyela por el peso del sistema, `font-semibold`.
