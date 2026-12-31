<!--
Nivel: intermedio
Dependencias: capítulos 3, 4, 6 y 7
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 8: componentes en React

**Nivel: intermedio.** Al final del capítulo sabrás escribir componentes en React y TypeScript, con variantes y reglas de accesibilidad comprobadas por los tipos, y usarlos en una aplicación.

Hasta ahora un componente era un trozo de HTML que copiar, con sus clases. Funciona mientras las copias sean pocas. En una aplicación empresarial se convierte en código: se importa, se configura con propiedades, y el compilador señala los usos incorrectos. Una variante inventada, un botón sin texto que no tiene `aria-label`, un campo que no recibe su mensaje de error: en el capítulo 3 encontrabas estos errores a mano, y aquí los encuentras antes de abrir la página.

Este capítulo reescribe los componentes de los capítulos 3 y 4 en React y TypeScript, y construye la aplicación de ejemplo que los usa.

Versión del sistema de diseño: `design-system/chapter-08/`. Componentes React: `design-system/chapter-08/src/ui/`. Aplicación de ejemplo: `design-system/chapter-08/example-app/`.

## Del marcado al componente

En el capítulo 3 el botón es un elemento con dos clases: `button button--primary`. Quien lo usa debe recordar las clases, el `type`, el estado deshabilitado. Cada página que lo copia puede hacerlo de forma distinta, y las copias divergen: un `<button>` sin `type` dentro de un formulario envía el formulario, y nadie se da cuenta hasta que ocurre.

Un componente React encierra todo esto en una función. Quien lo usa escribe `<Button variant="primary">Save</Button>`. El `type` predeterminado ya está en el componente, el componente añade las clases por sí mismo, y la variante es un valor que el compilador comprueba.

```tsx
import { Button } from '../src';

<Button variant="primary" type="submit">Save</Button>
```

¿Por qué React? No es la única forma: un sistema de diseño puede escribirse para Vue, para Angular o solo como web components. React es el más difundido, y el código que los asistentes de IA producen para React es el más fiable, porque los ejemplos en los datos de entrenamiento son innumerables. El contrato, sin embargo, no cambia: las variantes, los estados y las reglas de accesibilidad de los capítulos 3 y 4 valen en cualquier tecnología. Solo cambia quién los hace cumplir.

Un componente React, en resumen, es una función que recibe propiedades y devuelve el elemento que hay que mostrar. Las propiedades son datos; el estado es lo que el componente recuerda entre una acción y la siguiente, como el texto escrito en un campo. Este capítulo no enseña React: usa solo funciones, propiedades y estado, con los hooks `useState` y `useId`; el combo box usa también `useRef` y `useEffect`, para llegar al campo y a su formulario.

## Las variantes se convierten en tipos

El botón del capítulo 3 tiene tres variantes. En HTML, `button--tertiary` es una clase cualquiera: el navegador la acepta, no pasa nada, y el botón se queda gris. En React, la variante es un tipo:

```tsx
export type ButtonVariant = 'primary' | 'secondary' | 'danger';
```

![Dos pruebas sobre la variante: variant tertiary no compila, porque no está en el tipo ButtonVariant; variant primary compila y produce el botón del sistema](images/08-01-variants-as-types.svg)

*Figura 8.1: la variante es un tipo: `tertiary` no compila, `primary` sí.*

Si quien escribe el código pasa `variant="tertiary"`, el compilador señala el error antes de que la página se ejecute. La prueba está en el archivo `example-app/error-examples.tsx`, que contiene el error marcado con `@ts-expect-error`: si el compilador dejara de señalarlo, la comprobación fallaría.

### El botón con solo icono

La regla del capítulo 3 dice que un botón sin texto visible necesita `aria-label`. ¿Cómo se hace cumplir? Con dos formas posibles del tipo:

```tsx
type CommonProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'children'> & {
  variant?: ButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
};

export type ButtonProps =
  | (CommonProps & { iconOnly?: false; 'aria-label'?: string })
  | (CommonProps & { iconOnly: true; 'aria-label': string });
```

El botón normal no necesita nada. El botón con `iconOnly` debe tener `aria-label`; si no, no compila. No es una convención que se pueda olvidar: es una regla del tipo.

```tsx
<Button iconOnly aria-label="Close">×</Button>   // compiles
<Button iconOnly>×</Button>                       // error: aria-label is missing
```

El segundo caso está en el archivo de prueba, con su error esperado. Cuando el compilador lo señala, la regla funciona.

### Las propiedades del elemento HTML

El componente no reinventa las propiedades del botón. Hereda las del elemento con `ComponentPropsWithRef<'button'>`: `disabled`, `onClick`, `form`, `aria-*`, todas las que conoce el navegador, más `ref`, que permite a la página llegar al elemento, por ejemplo para llevarle el foco. Lo único que cambia es el `type`, que tiene un valor predeterminado, y los `children`, que son obligatorios: un botón sin contenido no tiene sentido.

El componente pasa las propiedades al `<button>` y añade sus clases. Las clases no se escriben a mano: se componen a partir de la variante y de la clase que quien usa el componente pueda añadir.

```tsx
const classes = ['button', `button--${variant}`, className].filter(Boolean).join(' ');
return <button {...rest} type={type} className={classes} />;
```

El estado deshabilitado usa el atributo nativo `disabled`, como en el capítulo 3: un botón deshabilitado no recibe el foco de teclado y no se puede pulsar. El componente no introduce otra convención.

## Los componentes básicos

### Button

El botón ya está descrito: variantes como tipo, `type="button"` como valor predeterminado, solo icono con `aria-label` obligatorio, y las propiedades del elemento HTML.

### Input

El campo del capítulo 3 tiene tres partes: etiqueta, texto de ayuda, mensaje de error. En el capítulo 3 había que enlazarlas a mano, con `id`, `aria-describedby` y `aria-invalid`. El componente React las enlaza por sí mismo:

```tsx
const inputId = id ?? generated;          // generated comes from useId()
const hintId = `${inputId}-hint`;
const errorId = `${inputId}-error`;

const describedBy =
  [rest['aria-describedby'], hint ? hintId : null, error ? errorId : null]
    .filter(Boolean).join(' ') || undefined;
```

![El componente Input con un mensaje de error: etiqueta, campo con aria-invalid, texto de ayuda y mensaje de error enlazados por los id generados con useId](images/08-02-react-field.svg)

*Figura 8.2: el componente `Input` enlaza por sí mismo la etiqueta, la ayuda y el error con el campo.*

Quien usa el componente escribe `<Input label="Email" hint="We only write to you about your order." error={error} />`. No tiene que recordar los id, ni qué campo tiene un error: el atributo `aria-invalid` aparece cuando hay un `error`, y el mensaje queda enlazado con el campo.

`useId` genera un id único para cada campo, incluso cuando el mismo componente aparece varias veces en la página. Por eso no se usan id escritos a mano: se repetirían.

Las propiedades del campo vienen de `ComponentPropsWithRef<'input'>`, que incluye `ref`. Sin ella, la página no podría llevar el foco al primer campo con error, como pide el capítulo 3. En React 19 `ref` es una propiedad como las demás, y el componente la pasa al `input`. `forwardRef` ya no hace falta; todavía lo encuentras en el código al estilo de React 18, y es lo que la IA propone a menudo.

### Card

La tarjeta tiene una estructura fija: un título, un cuerpo y acciones al final. El título es un encabezado, y su nivel depende de dónde esté la tarjeta en la página: un `h2` en la sección principal, un `h3` dentro de una sección. Por eso el componente tiene la propiedad `level`, con los valores admitidos 2, 3 y 4:

```tsx
<Card title="Personal details" level={2}>...</Card>
```

Un título con el nivel equivocado no da ningún error en el navegador, pero rompe la estructura que los lectores de pantalla usan para navegar. El tipo admite solo los niveles que prevé el sistema.

## Los componentes avanzados

### Grid

La cuadrícula del capítulo 4 usa `repeat(auto-fit, minmax(min(var(--layout-column-min), 100%), 1fr))`. El componente React no repite la fórmula: usa el CSS del capítulo 4, que lee el token.

```tsx
<Grid>
  <Card title="Open orders">...</Card>
  <Card title="Deletion">...</Card>
</Grid>
```

El componente no tiene ninguna propiedad para cambiar el ancho mínimo. Una propiedad como `minColumn="12rem"` aceptaría cualquier cadena: sería un valor escrito a mano, el mismo problema que `p-[13px]` en el capítulo 7. Si una cuadrícula necesita de verdad columnas más estrechas, ese ancho se convierte en un token nuevo, propuesto y documentado. Entonces el tipo puede aceptar solo nombres de tokens, no un valor cualquiera.

Cada hijo se convierte en un elemento de lista, así que la cuadrícula sigue siendo una lista para quien usa un lector de pantalla (con la excepción de Safari con VoiceOver, vista en el capítulo 4).

### Table

La tabla del capítulo 4 tiene columnas con encabezados, ordenación y alineación de los números. El componente es genérico: el tipo de los datos determina las columnas, y el compilador comprueba que existen.

```tsx
type Order = { id: string; customer: string; status: string; total: number };

const columns: Column<Order>[] = [
  { key: 'id', header: 'Order' },
  { key: 'total', header: 'Total', align: 'end' },
];
```

La clave de una columna es un campo de `Order`: si escribes `key: 'totle'`, el compilador responde que `"totle"` no está entre `"customer" | "id" | "status" | "total"`, y sugiere `"total"`.

La ordenación compara los números como números, y el texto en inglés con la opción `numeric: true`:

```tsx
function compare(a: unknown, b: unknown): number {
  if (typeof a === 'number' && typeof b === 'number') return a - b;
  return String(a).localeCompare(String(b), 'en', { numeric: true });
}
```

Sin `numeric: true`, el texto "1100" iría antes que "999", porque la comparación se detiene en la primera cifra distinta. El caso es habitual: los números de pedido son cadenas, no números. El encabezado ordenado recibe `aria-sort` con `ascending` o `descending`, y los demás no tienen el atributo, como en el capítulo 4: ARIA lo quiere en una sola columna a la vez.

El título de la tabla da su nombre a la región que se desplaza (`aria-labelledby`). Su `id` nace de `useId`, como en los campos: dos tablas en la misma página no se roban el nombre.

### ComboBox

El combo box es el componente más difícil del libro. En el capítulo 4 era un script de unas 260 líneas, con el teclado, el estado del campo y los chips gestionados a mano. En React el estado se declara, y el comportamiento se deriva del estado:

```tsx
const [query, setQuery] = useState(() => labelOf(options, singleValue));
const [open, setOpen] = useState(false);
const [active, setActive] = useState(-1);
```

Las opciones visibles son las que contienen el texto escrito. No hace falta actualizar la lista a mano: es un cálculo sobre el estado. En el modo múltiple los elementos ya elegidos se quedan en la lista con `aria-selected="true"` y la marca de verificación, como en el capítulo 4: Intro sobre un elemento elegido lo quita, y el resaltado se queda donde está.

![Los dos modos del combo box: en la selección única el valor es una cadena o null, en la selección múltiple es una lista de cadenas con los chips](images/08-03-combo-modes.svg)

*Figura 8.3: los dos modos del combo box, separados por el tipo del valor.*

El combo box tiene dos modos, y el tipo los separa. En el modo único el valor es una cadena o `null`; en el múltiple es una lista:

```tsx
type SingleProps = {
  multiple?: false;
  value: string | null;
  onChange: (value: string | null) => void;
};

type MultipleProps = {
  multiple: true;
  value: string[];
  onChange: (values: string[]) => void;
};
```

Pasar una lista a un combo box único no compila, y lo mismo vale para el modo contrario. El archivo de prueba lo verifica con un error esperado.

El compilador, sin embargo, no comprueba la relación entre el texto y el valor, que son dos cosas distintas. El texto es lo que el usuario ve y escribe, "France"; el valor es lo que envía el formulario, `fr`. El componente los mantiene alineados en tres puntos:

- **Cuando el usuario escribe.** Si el texto ya no es la etiqueta de la elección, por ejemplo `Francex`, el valor vuelve a `null`. Si no, el formulario enviaría `fr` mientras el usuario ve un texto distinto.
- **Cuando el valor cambia desde fuera.** Si la página pasa un valor inicial, o lo borra con Cancel, el texto lo sigue: muestra "Italy" para `it`, y se vacía para `null`. El reset del formulario se gestiona aparte, porque el valor puede ser ya `null` cuando el texto ha dejado de corresponder a la elección: mira "Reset del formulario" más adelante en este capítulo.
- **Cuando el formulario se envía.** El nombre del campo (`name="country"`) no está en el campo de texto, sino en un campo oculto con el valor. El formulario recibe `country=fr`, no `country=France`.

En el modo múltiple las elecciones se convierten en chips, y cada chip tiene un botón para quitarlo con `aria-label="Remove Italian"`. Un campo oculto por cada elección lleva el valor al formulario, con el mismo nombre de campo. Retroceso en un campo vacío quita el último chip.

La lista se abre con las flechas o escribiendo, no cuando el campo recibe el foco: quien recorre el formulario con Tab no ve listas que se abren y se cierran a cada paso. Las teclas son las del capítulo 4, con dos diferencias: mientras escribes, el primer elemento ya está resaltado, así que Intro lo elige sin usar las flechas, y en el modo múltiple el texto del filtro se queda después de la elección. El ratón también hace lo que hacía: pasar sobre una opción la resalta, hacer clic la elige.

El componente acepta también `hint`, el texto de ayuda, enlazado con `aria-describedby` como en `Input`, y una `ref` que llega al campo de texto.

### Quién comprueba los errores

En el capítulo 4 el combo box comprobaba por sí mismo el valor obligatorio, al enviar el formulario. En React la comprobación pasa a la página: `required` pone `aria-required`, pero el mensaje lo decide quien usa el componente, y lo pasa con `error`. La razón es que en React el formulario es uno solo. Si cada componente validara por su cuenta, la página tendría varios puntos que deciden si el formulario se puede enviar, y ninguno que sepa qué campo es el primero con error. La página, en cambio, los conoce todos: comprueba, muestra los mensajes y lleva el foco al primer campo incorrecto, gracias a la `ref`.

![Tres estados del combo box: cerrado con el valor elegido, abierto con un elemento resaltado enlazado desde el campo, y sin resultados anunciado como mensaje de estado](images/08-04-combo-states.svg)

*Figura 8.4: tres estados del combo box: cerrado, abierto con un elemento resaltado, sin resultados.*

El mensaje para la lista vacía se pasa con la propiedad `emptyMessage` (el predeterminado es "No results."; la página de ejemplo usa "No country found. Try the first few letters."). Está en una región `role="status"` siempre presente en la página, cuyo texto cambia. El lector de pantalla lo anuncia cuando cambia, mientras que un elemento que aparece de la nada a menudo no se lee.

### ¿Construir o reutilizar?

El combo box es difícil de escribir bien: teclado, anuncios a los lectores de pantalla, posicionamiento de la lista, gestión del foco. Hay bibliotecas que hacen este trabajo sin imponer un estilo, por ejemplo React Aria y Base UI (Radix, popular para otros componentes, no tiene combo box). El libro no las usa: el combo box está escrito a mano porque el libro quiere mostrar el contrato. Para un proyecto real, la elección correcta suele ser una biblioteca de comportamiento debajo de tus propios componentes. El estilo sigue siendo del sistema de diseño; el comportamiento difícil lo hace la biblioteca. Esta elección debe hacerse con el equipo y escribirse en el README del componente. El apéndice F la pone a prueba con el combo box.

## La aplicación de ejemplo

La aplicación de ejemplo es la página "Customer area". Sirve para dos cosas: mostrar cómo se usan los componentes de `src/ui/` en una página real, y ofrecer un banco de pruebas en el navegador para lo que el compilador no ve, como el teclado y el lector de pantalla.

### Cómo está hecha

La componen cuatro archivos, todos en `design-system/chapter-08/`:

- `example-app/index.html`: una página vacía con un `div` `root` y el script `main.tsx`. El idioma es `en`.
- `example-app/main.tsx`: toda la lógica de la página, de los datos a los componentes, más el formulario.
- `vite.config.ts`: dice a Vite que la raíz es `example-app/`, activa React y Tailwind, usa el puerto 5173 y escribe la build en `dist-app/`.
- `example-app/error-examples.tsx`: no forma parte de la página. Es el archivo de prueba para el compilador, descrito más adelante en este capítulo.

El sistema de diseño entra con un solo import, `import { Button, Card, ComboBox, Grid, Input, Table } from '../src'`. El punto de entrada `src/index.ts` exporta los componentes, así que la página no conoce los archivos internos.

Los estilos llegan de dos sitios. `styles/app.css` carga Tailwind para el layout (`mx-auto`, `flex`, `gap-md`, `max-w-(--container-md)`), y `tokens/tokens.css` trae las variables de colores y espaciados. Cada componente importa su propio CSS de `components/`, así que la página no tiene que hacerlo.

### Cómo se arranca

Desde la carpeta `design-system/chapter-08/`:

```bash
npm install
npm run dev
```

Vite imprime la dirección, normalmente `http://localhost:5173/`. El puerto es fijo (`strictPort`): si está ocupado, el comando falla en lugar de cambiar de puerto. Para la build de producción está `npm run build:app`, que escribe en `dist-app/`.

### La página, de arriba abajo

Los textos de la página están en inglés, el idioma de la base de código, y aquí se citan tal como aparecen.

- **Título.** Un `h1` "Customer area", el único encabezado de primer nivel.
- **Tarjeta "Personal details" (nivel 2).** Contiene el formulario del perfil. Nivel 2 porque es una sección principal bajo el título.
- **El formulario.** Cuatro controles:
  1. **Email** (`Input`): un campo `type="email"`, con el texto de ayuda "We only write to you about your order." y un mensaje de error que aparece solo después de un intento de envío.
  2. **Country of residence** (`ComboBox` de selección única, obligatorio): Italy, France, Germany, Spain. Al escribir se filtra la lista; Intro o un clic eligen; Esc cierra.
  3. **Languages spoken** (`ComboBox` múltiple): las elecciones se convierten en chips con el botón "×" para quitarlas. Retroceso en un campo vacío quita la última.
  4. **Save** (`Button` primario, `type="submit"`) y **Cancel** (`Button` secundario, `type="reset"`), que devuelve el formulario a su estado inicial.
  5. Debajo de los botones, la región `role="status"` que dice "Details saved." después de un envío correcto.
- **Tarjetas "Open orders" y "Deletion" (nivel 3)**, dentro de un `Grid` que las dispone en columnas adaptables. La segunda tiene entre sus acciones un botón `danger` "Delete", que aquí no hace nada.
- **Tabla "Orders this month".** Tres filas (1042, 1043, 1044) con las columnas Order, Customer, Status y Total. Un clic en un encabezado ordena, el segundo clic invierte el orden. La columna Total está alineada a la derecha y muestra `249,00 €`, formateado con `Intl.NumberFormat('it-IT', { style: 'currency', currency: 'EUR' })`, es decir, en el formato italiano. En italiano, los miles se separan a partir de 10 000: `1120,00 €`, pero `12.500,00 €`. No merece la pena escribir el formato a mano.
- **Botón "×"** al final, con `iconOnly` y `aria-label="Close"`. No hace nada: muestra la regla del tipo.

### Cómo funciona el estado del formulario

El formulario guarda cinco valores en React: `email`, `country`, `selectedLanguages`, `errors` y `saved`. Todos los campos son controlados: el valor vive en React y el componente lo recibe como propiedad. No se lee ningún `FormData`.

Al pulsar Save, la función `submit` comprueba que el correo electrónico contiene `@` y que el país no es `null`. Los errores van a `errors`, y el foco va al primer campo incorrecto, con la `ref` del componente:

```tsx
if (newErrors.email) emailRef.current?.focus();
else if (newErrors.country) countryRef.current?.focus();
```

Si no hay errores, `saved` pasa a `true`. La región de estado está siempre en la página, vacía, y solo cambia el texto:

```tsx
<p role="status">{saved ? 'Details saved.' : ''}</p>
```

Escribir `{saved && <p role="status">Details saved.</p>}` sería más corto, pero el elemento aparecería de la nada, y muchos lectores de pantalla no lo leen. Es la misma regla que la del mensaje "No country found". Cada cambio posterior en los campos borra el mensaje, que, si no, hablaría de datos que ya han cambiado.

Cancel es un `type="reset"`. El reset nativo, sin embargo, no basta: los campos controlados viven en React, y el navegador no sabe cómo devolverlos al principio. El formulario escucha el evento `reset` y devuelve todos los valores al estado inicial, errores incluidos.

La comprobación se hace a mano. El formulario tiene `noValidate`, así que el navegador no muestra sus propios mensajes: los que ves son del sistema de diseño, con `aria-invalid` y `aria-describedby` enlazados con el campo.

### Reset del formulario

La página restablece sus valores, pero una parte del estado no pertenece a la página: el texto escrito en el combo box vive dentro del componente, y ni el navegador ni la página llegan a él. Por eso el componente también escucha el evento `reset` de su formulario. Cuando llega, vacía el texto, cierra la lista y, si hay una elección, la quita: `null` en el modo único, una lista vacía en el múltiple.

```tsx
// The listener is attached again on every render, so it always reads the current values.
useEffect(() => {
  const form = inputRef.current?.form;
  if (!form) return;
  function onReset() {
    setQuery('');
    close();
    if (props.multiple === true) {
      if (props.value.length > 0) props.onChange([]);
    } else if (props.value !== null) {
      props.onChange(null);
    }
  }
  form.addEventListener('reset', onReset);
  return () => form.removeEventListener('reset', onReset);
});
```

El efecto no tiene lista de dependencias, y es una excepción deliberada, no un patrón que copiar: se vuelve a enganchar en cada renderizado para que `onReset` lea siempre el valor y el `onChange` actuales. React 19.2 tiene `useEffectEvent` para el mismo fin; el sistema no lo usa porque exigiría a quien usa el sistema tener al menos esa versión. El listener está en el formulario, no en el botón, porque el reset llega del formulario. El campo tiene dos refs: la de la página, que llega con `ref`, y la interna, que sirve para llegar al formulario. El componente las une en una sola función, `setInputRef`.

Para probarlo en el navegador, cierra primero la lista con Esc. Mientras está abierta, la lista queda encima de la parte de la página que hay bajo el campo (capítulo 4), botones incluidos: en el modo múltiple se queda abierta después de cada elección, y un clic donde está Cancel cae en la opción que lo tapa, que se elige o se quita. No es un defecto del reset, pero es un efecto de la lista superpuesta que conviene conocer.

### Qué muestra cada componente

- **Input.** El `id` nace de `useId`. La ayuda y el error están enlazados con el campo mediante `aria-describedby`, y con un error aparece `aria-invalid="true"`.
- **ComboBox.** El tipo decide el modo. Con `multiple` el valor es una lista, y el componente escribe un campo oculto `name="languages"` por cada elección. En el modo único el valor es una cadena o `null`, y un único campo oculto `name="country"` lleva el valor. En los dos casos el formulario recibe los valores, no las etiquetas.
- **Table.** Las columnas tienen tipo (`key: keyof Order`): `key: 'totle'` no compila. La comparación es numérica para los números y en inglés para el texto, con las cifras leídas como números.

### El archivo de errores esperados

`example-app/error-examples.tsx` contiene tres usos incorrectos, cada uno precedido por `@ts-expect-error`:

- `variant="tertiary"` en el botón;
- `<Button iconOnly>` sin `aria-label`;
- un `ComboBox` de selección única con `value={['it']}`.

`npm run typecheck` pasa solo si cada uno da un error. Si uno dejara de darlo, el `@ts-expect-error` quedaría sin uso y la comprobación fallaría. El archivo no se ejecuta nunca.

### Qué verificar en el navegador

Con el servidor en marcha, prueba estos comportamientos:

- el foco en "Country of residence" no abre la lista; la flecha abajo sí;
- combo box de selección única: escribir "fr", Intro, texto "France", lista cerrada, y `country=fr` en el formulario;
- cambiar el texto después de la elección borra el valor, y Save señala "Choose a country from the list.", con el foco en el campo;
- al escribir "zz" aparece "No country found";
- modo múltiple: Intro sobre "Italian" crea el chip y el campo oculto `languages=it`, el elemento se queda en la lista con `aria-selected="true"`, un segundo Intro lo quita; Retroceso en un campo vacío quita el último chip;
- correo electrónico vacío: "Enter a valid email address." con `aria-invalid="true"`, y el foco en el campo del correo electrónico;
- Cancel vacía correo electrónico, país, idiomas y errores, incluso cuando el país se había escrito sin elegirlo;
- ordenación por Total: 38,50 €, 249,00 €, 1120,00 €, con `aria-sort="ascending"`.

Delete y Close no hacen nada: están ahí para mostrar la variante `danger` y la regla del botón con solo icono.

## Documentación

Cada componente sigue teniendo su `README.md`, como en los capítulos anteriores. ¿Qué queda escrito a mano, y qué dicen ya los tipos?

- **En el README:** cuándo usar el componente, qué no hacer, cómo se comporta con el teclado, las reglas de uso que el tipo no puede expresar (por ejemplo "una sola acción primaria por pantalla").
- **En los tipos:** qué variantes existen, qué propiedades son obligatorias, qué combinaciones no compilan. Un README que enumera las variantes puede desincronizarse del código; el tipo no, porque el compilador lo comprueba.

Por eso el README describe el uso del componente, es decir, lo que el tipo no dice, y deja la lista de propiedades admitidas al tipo `ButtonProps`.

## Reglas para la IA

Las reglas van en `CLAUDE.md`:

- importa los componentes de `src/`, no los reescribas en el código de una página;
- no añadas una propiedad a un componente sin preguntar: es un cambio en el contrato del sistema;
- para una interfaz nueva, usa los componentes existentes y señala lo que falta;
- el tipo es la fuente: si el asistente quiere pasar una variante que el tipo no admite, no debe añadirla al tipo: debe preguntar.

El prompt de ejemplo cambia en consecuencia:

> Crea una pantalla de registro en `example-app/`. Usa los componentes de `src/` (`Input`, `ComboBox`, `Button`). No reescribas los componentes ni añadas propiedades: si falta algo, dímelo.

La cuestión es la misma que en el capítulo 7: no "que quede bonita", sino "usa lo que tenemos". Un asistente que reescribe el combo box obtiene un combo box que parece correcto, y que no pasa las pruebas de teclado.

## El repositorio después de este capítulo

```text
design-system/chapter-08/
├── package.json          # scripts: dev, build:app, typecheck, check, plus those of chapters 6 and 7
├── tsconfig.json         # JSX, Vite types, strict checking
├── vite.config.ts        # root example-app/, React and Tailwind plugins
├── src/
│   ├── index.ts          # entry point of the design system
│   └── ui/               # Button, Input, Card, Grid, Table, ComboBox in TSX
├── .gitignore            # excludes node_modules/, dist/, and dist-app/
├── example-app/
│   ├── index.html
│   ├── main.tsx          # example application
│   └── error-examples.tsx # expected compiler errors
├── components/           # CSS and HTML of chapters 3 and 4, unchanged and used by the components
├── examples/             # HTML pages with Tailwind from chapter 7
├── styles/               # Tailwind, as in chapter 7
├── tokens/               # generated tokens, as in chapter 6
├── dist/                 # CSS built by build:css, not in the repository
└── dist-app/             # build of the application, not in the repository
```

Los archivos CSS de los componentes se quedan en `components/`. Los componentes React los importan, así que el comportamiento visual no cambia respecto a los capítulos anteriores: solo cambia la forma de usarlos.

En `package.json`, `react` y `react-dom` son dependencias de desarrollo: aquí sirven solo para ejecutar la aplicación de ejemplo. Cuando el sistema de diseño se convierta en un paquete que instalar en otras aplicaciones, pasarán a las `peerDependencies`. Así la aplicación que lo usa trae su propia copia de React, y no acaban dos copias en la misma página.

La comprobación de las clases del capítulo 7 ahora lee también `src/` y `example-app/`, y `npm run lint:css` compila antes el CSS. Comprueba las clases escritas completas en un atributo, como `className="mx-auto flex gap-md"`: ahí una clase equivocada se señala como en una página HTML. No comprueba las clases compuestas en el código, como el array ``['button', `button--${variant}`, className]`` del botón o los valores de un mapa: para esas quedan el tipo, que limita las variantes, y la revisión.

## Pruébalo

Abre un terminal en la carpeta `design-system/chapter-08/`.

1. Ejecuta `npm install` y después `npm run check`. Debe pasar: tokens, CSS, clases, tipos y la build de la aplicación. Con las versiones recientes de npm, la instalación puede avisar de que el script de instalación de `@parcel/watcher` no está aprobado: es un aviso, y los comandos del libro funcionan igualmente.
2. Ejecuta `npm run dev` y abre la página que indica el terminal.
3. Pulsa "Save" con los campos vacíos: deben aparecer los dos mensajes de error, y el foco debe ir al campo del correo electrónico.
4. En el campo "Country of residence", escribe `fr`, pulsa la flecha abajo e Intro. El campo debe mostrar "France" y la lista debe cerrarse.
5. Escribe una letra más. Pulsa Esc, escribe un correo electrónico válido y pulsa "Save": el formulario debe señalar "Choose a country from the list.", con el foco en el país.
6. En el campo "Languages spoken", pulsa la flecha abajo e Intro: debe aparecer un chip con el idioma, y el elemento debe quedarse en la lista con la marca de verificación. Vuelve a pulsar Intro: el chip debe desaparecer.
7. Pulsa Esc para cerrar la lista de idiomas, y después "Cancel": correo electrónico, país e idiomas deben volver a estar vacíos. Repite la prueba después de escribir "Francex" en el país sin elegir: el texto debe vaciarse igualmente.
8. Haz clic en el encabezado "Total" de la tabla: las filas deben ordenarse de forma ascendente, y el encabezado debe declarar `aria-sort="ascending"`.
9. En `example-app/error-examples.tsx`, quita un `@ts-expect-error` y ejecuta `npm run typecheck`. Debe fallar e indicar la línea, ahora sin el marcador, con su error de tipo.

## Preguntas frecuentes

**¿El sistema de diseño tiene que estar en React?** No. Tiene que ser un contrato: variantes, estados, accesibilidad. El libro usa React por las razones dichas al principio del capítulo, pero el contrato del capítulo 3 también vale en Vue o en web components.

**¿Por qué tipos y no solo pruebas?** Las pruebas comprueban los casos que alguien pensó en escribir. Los tipos comprueban cada uso, incluso los que nadie previó, y lo hacen antes de que el código se ejecute. Las pruebas siguen siendo útiles para el comportamiento; los tipos, para el contrato.

**¿Puedo usar una biblioteca de componentes en lugar de escribirlos?** Sí, con la misma cautela que en el capítulo 1: una biblioteca impone un estilo, y el estilo debe decidirlo el sistema de diseño. Para el comportamiento difícil, como el combo box, una biblioteca sin estilo suele ser la mejor opción. Hay que decidirlo con el equipo y documentarlo.

**¿Qué pasa si un componente cambia sus propiedades?** Cambia el tipo, y el compilador señala todos los usos que hay que actualizar. Es la principal ventaja de este capítulo: un cambio en el contrato no se propaga en silencio.

## Resumen

- Un componente React es una función con propiedades: el `type` predeterminado, las clases y el enlace entre etiqueta, ayuda y error viven dentro de él, no en la página que lo usa.
- Las variantes son tipos: una variante inventada no compila.
- Las reglas de accesibilidad se convierten en tipos cuando es posible: `aria-label` obligatorio para el botón con solo icono, el valor del combo box único o múltiple.
- El comportamiento difícil, como el del combo box, hay que probarlo en el navegador: el compilador no ve el teclado.
- La aplicación de ejemplo importa los componentes de `src/` y no los copia.

En el próximo capítulo los componentes se documentan y se prueban de forma aislada con Storybook.

## Errores comunes

**Una variante que el tipo no conoce.** `variant="tertiary"` no compila. Si el asistente la añade a la página, el compilador lo señala. No se añade una variante al tipo sin preguntar.

**Un botón con solo icono sin `aria-label`.** Con `iconOnly` no compila. Sin `iconOnly`, el componente no puede saber que falta el texto: quien usa el botón debe declararlo.

**Id escritos a mano en los campos.** `id="email"` repetido en dos sitios de la página rompe `aria-describedby`. El componente usa `useId`.

**Un valor que no corresponde al texto.** En el combo box de selección única, el valor debe borrarse cuando el texto cambia, y el texto debe actualizarse cuando el valor cambia desde fuera. En el componente lo hacen el manejador del campo y la comparación con el valor anterior, pero quien escriba un combo box nuevo debe recordarlo.

**Un mensaje de estado que aparece de la nada.** `{saved && <p role="status">…</p>}` crea la región junto con el mensaje, y el lector de pantalla a menudo no lo lee. La región debe escribirse siempre, y solo cambia el texto.

**Un campo sin `ref`.** Un componente que no acepta `ref` impide a la página llevar el foco al primer error. Por eso `Input` y `ComboBox` la aceptan.

**Una lista de opciones que cambia en cada renderizado.** `options={[...]}` escrita dentro del componente crea un array nuevo en cada renderizado. El componente no sufre por ello, pero para listas largas es mejor definirla fuera de la función.

**Reescribir el componente en la página.** Un combo box copiado en la página se aleja del sistema con la primera corrección. Había que importar el componente.

## Preguntas de repaso

- [ ] `npm run check` pasa: tokens, CSS, clases, tipos y build.
- [ ] `error-examples.tsx` tiene tres `@ts-expect-error`, y si quitas uno el typecheck falla.
- [ ] El combo box de selección única borra el valor cuando el texto cambia, muestra el valor que recibe de la página y envía el valor, no la etiqueta.
- [ ] En el modo múltiple los elementos elegidos tienen `aria-selected="true"`, Intro los quita, y Retroceso en un campo vacío quita el último chip.
- [ ] Después de un envío con errores el foco está en el primer campo incorrecto.
- [ ] "Details saved." aparece en una región `role="status"` ya presente en la página.
- [ ] La tabla ordena los números como números, y `aria-sort` sigue el estado.
- [ ] Ningún componente está copiado en la aplicación de ejemplo: todos vienen de `src/`.

## Ejercicio

Añade a `ComboBox` la navegación con Inicio y Fin, que lleva a la primera y a la última opción visible. Después:

1. escribe el cambio en el manejador del teclado en `src/ui/ComboBox.tsx`;
2. comprueba con `npm run typecheck` que el tipo no cambia;
3. verifica los dos casos en el navegador: con la lista abierta, Inicio y Fin llevan el resaltado a la primera y a la última opción; con la lista cerrada no hacen nada especial, y el cursor se mueve al principio o al final del texto, como en cualquier campo.

El patrón ARIA de referencia deja libre la elección cuando la lista está abierta: Inicio también puede devolver el cursor al principio del texto. Sea cual sea tu elección, escríbela en el README del componente.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *React Aria Components, ComboBox* (Adobe), `https://react-aria.adobe.com/ComboBox`.
- *Base UI, Combobox* (Base UI), `https://base-ui.com/react/components/combobox`.
- *Radix UI* (npm), `https://www.npmjs.com/package/radix-ui`.
