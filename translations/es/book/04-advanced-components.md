<!--
Nivel: intermedio
Dependencias: capítulos 2 y 3
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 4: componentes avanzados

**Nivel: intermedio.** Al final del capítulo sabrás construir una cuadrícula, un combo box y una tabla de datos, con su comportamiento de teclado y sus mensajes de estado.

En el capítulo 3 construimos el botón, el campo y la tarjeta. Son componentes sencillos: hacen una cosa, y su comportamiento se entiende de un vistazo. Este capítulo añade tres que tienen más partes, más estados y un comportamiento de teclado que va más allá del clic:

- la **cuadrícula (grid)**, que coloca elementos iguales en columnas;
- el **combo box**, un campo que sugiere valores mientras escribes, con sus mensajes de error y su modo de selección múltiple;
- la **tabla de datos**, para comparar valores fila por fila.

El código está en `design-system/chapter-04/components/`. Los componentes del capítulo 3 no cambian: los nuevos los reutilizan.

## Cuándo un componente se vuelve avanzado

Un componente es avanzado cuando tiene uno de estos rasgos:

- **varias partes que deben mantenerse sincronizadas**, como la lista y el campo del combo box, o el encabezado y las celdas de una tabla;
- **un comportamiento de teclado** más allá del clic, como las flechas para recorrer una lista;
- **una forma que depende del espacio disponible**, como una cuadrícula que cambia su número de columnas, o una tabla más ancha que la pantalla.

Aquí el riesgo es mayor que con los componentes básicos. Un combo box escrito a medias puede parecer que funciona con el ratón y fallar con el teclado, y quien usa un lector de pantalla no lo nota hasta que lo prueba. Una tabla sin título o sin `scope` parece correcta a la vista y resulta confusa para quien la lee con un lector de pantalla. Por eso el capítulo no se limita a mostrar el código: explica el comportamiento que el código debe tener, y cómo comprobarlo. Para patrones complejos como el combo box y la tabla, la referencia para la accesibilidad con teclado y para los roles que lee el lector de pantalla es la W3C WAI-ARIA Authoring Practices Guide (APG), `https://www.w3.org/WAI/ARIA/apg/`; las especificaciones son WAI-ARIA 1.2 (`https://www.w3.org/TR/wai-aria-1.2/`) y ARIA in HTML (`https://www.w3.org/TR/html-aria/`).

## La cuadrícula

Una cuadrícula coloca elementos iguales en columnas. El caso típico es una lista de tarjetas: pedidos, productos, los recuadros de un panel.

```html
<ul class="grid">
  <li class="grid__item">
    <article class="card">
      <h3 class="card__title">Order no. 1042</h3>
      <p class="card__body">Delivery expected on Thursday.</p>
    </article>
  </li>
  <li class="grid__item">
    <article class="card">
      <h3 class="card__title">Order no. 1043</h3>
      <p class="card__body">In preparation.</p>
    </article>
  </li>
</ul>
```

La cuadrícula es una lista (`ul`), y cada tarjeta está en un elemento de la lista (`li`). A la vista no cambia nada, porque la cuadrícula anula los estilos de la lista. Para el lector de pantalla cambia mucho: anuncia "lista, 2 elementos", y el usuario sabe enseguida cuántos pedidos hay y puede saltar de uno a otro. Si los elementos no son una serie del mismo tipo, por ejemplo los recuadros heterogéneos de un panel, también sirve un `div`.

Hay una excepción que conviene conocer: Safari con VoiceOver quita la semántica de lista a un `ul` sin marcadores, es decir, con `list-style: none`, justo como la cuadrícula del sistema. Para conservarla se escribe el rol de forma explícita, `<ul class="grid" role="list">`. La versión activa y el paquete lo hacen, y su componente React `Grid` lo añade por sí solo; el ejemplo de este capítulo se queda sin él, para mostrar la forma más sencilla, como el componente del capítulo 8. No pudimos probarlo en VoiceOver: el comportamiento está documentado, pero comprobarlo requiere un Mac.

![La misma cuadrícula de tarjetas en una pantalla ancha, con tres columnas una al lado de otra, y en una pantalla estrecha, con una sola columna](images/04-01-grid-columns.svg)

*Figura 4.1: la cuadrícula cambia su número de columnas según el espacio, sin puntos de corte.*

### Cómo se adapta

La cuadrícula no tiene puntos de corte (breakpoints) escritos a mano. Las columnas tienen un ancho mínimo, `--layout-column-min` (16 rem), y se reparten el espacio libre:

```css
grid-template-columns: repeat(auto-fit, minmax(min(var(--layout-column-min), 100%), 1fr));
```

Cuando no hay espacio suficiente para dos columnas, la cuadrícula pasa sola a una columna. La función `min(..., 100%)` cubre el último caso: un contenedor más estrecho que 16 rem. Sin ella, la columna seguiría midiendo 16 rem y se saldría de los bordes; con `min`, se estrecha junto con el contenedor. En `grid.html` hay un ejemplo de cuadrícula en un contenedor estrecho.

El token está en `rem`, a diferencia de los tokens de espaciado en `px`. Es intencionado: si el usuario agranda el texto del navegador, el ancho mínimo de las columnas también crece, y las tarjetas pasan a una columna antes de que el texto se vuelva ilegible.

Esto es mejor que un punto de corte fijo por dos motivos. El primero: funciona con cualquier ancho del contenedor, no solo con el ancho de la pantalla. Una cuadrícula dentro de una columna lateral estrecha se comporta bien aunque la pantalla sea ancha. El segundo: la regla está en un token, así que cambiar el ancho mínimo se hace en un solo sitio.

El espacio entre las columnas es `--space-md`, el mismo en horizontal y en vertical. No hay un espacio distinto para filas y columnas: si hace falta, es una variante que hay que documentar.

### Cuándo no usarla

- **Para un formulario.** Los campos de un formulario se quedan en una columna, como en el capítulo 3. Una cuadrícula los coloca en varias columnas: el orden en el código sigue siendo el mismo, pero la vista tiene que ir en zigzag de una columna a otra, y es fácil saltarse un campo.
- **Para datos que comparar.** Si el usuario tiene que comparar valores fila por fila, hace falta una tabla: una cuadrícula de tarjetas no alinea los valores por categoría. La tabla llega más adelante en este capítulo.

### Reglas de la cuadrícula

- **El orden en el código es el orden de lectura.** La cuadrícula es un contenedor visual: si el CSS reordena los elementos de forma distinta al código, el lector de pantalla lee un orden y la pantalla muestra otro. No reordenes con `order`.
- **`min-width: 0` en los elementos.** Sin esta regla, un texto largo que no se parte ensancha la columna y rompe la cuadrícula. La clase `grid__item` la incluye.
- **Nada de alturas fijas.** Una tarjeta de 120 píxeles de alto corta el texto en cuanto crece la fuente. Deja que el elemento se expanda con su contenido.
- **Un título por sección.** Una cuadrícula está dentro de una sección con su título. Quien navega por títulos debe encontrarla.
- **Un elemento que ocupe toda la fila, si hace falta.** `grid__item--full` abarca todas las columnas: útil para un mensaje como "No orders found" dentro de la cuadrícula.

## El combo box

Un combo box es un campo de texto que sugiere valores. El usuario escribe las primeras letras, una lista se filtra, y elige el elemento correcto. Sirve cuando las opciones son muchas y conocidas: países, ciudades, los productos de un catálogo.

```html
<div class="field">
  <label class="field__label" for="country">Country of residence</label>
  <div class="combo-box">
    <input class="input combo-box__input" id="country" type="text" role="combobox"
           autocomplete="off" aria-autocomplete="list"
           aria-expanded="false" aria-controls="country-list">
    <ul class="combo-box__list" id="country-list" role="listbox"
        aria-label="Suggested countries" hidden>
      <li class="combo-box__option" id="country-it" role="option" aria-selected="false">Italy</li>
      <li class="combo-box__option" id="country-fr" role="option" aria-selected="false">France</li>
    </ul>
  </div>
</div>
```

El campo es un `combobox`, la lista es un `listbox`, y cada sugerencia es un `option`. Son tres roles distintos, y cada uno tiene una tarea precisa para quien usa un lector de pantalla. El campo tiene `aria-expanded` para decir si la lista está abierta, y `aria-controls` para decir qué lista controla. La lista tiene su propio nombre, con `aria-label`, porque algunos lectores de pantalla lo anuncian cuando se abre.

### Antes de construirlo: ¿basta con un `select`?

Un combo box hecho a mano es el componente más delicado del sistema. El patrón ARIA que sigue es estándar, pero los lectores de pantalla lo interpretan de maneras distintas: un comportamiento perfecto con NVDA puede resultar confuso con VoiceOver. Cada cambio debe probarse con al menos dos lectores de pantalla.

Por eso la primera pregunta es siempre si de verdad lo necesitas. Para elegir entre pocas opciones, hasta siete u ocho, el `select` nativo es la mejor solución: funciona en todas partes, con el teclado y con todos los lectores de pantalla, sin una línea de JavaScript. El sistema lo documenta en el README del input, como `<select class="input">`: es la "forma mínima" de la que hablaba el capítulo 3. El combo box sirve cuando las opciones son tantas que hay que filtrarlas escribiendo.

![Un combo box con "I" escrito en el campo y tres sugerencias filtradas, con Italy resaltada. A la derecha, las teclas: flecha abajo, Intro y Esc](images/04-02-combo-box-keyboard.svg)

*Figura 4.2: el combo box con el foco en el campo y la opción resaltada con las flechas.*

### El foco se queda en el campo

El punto más importante del combo box es este: cuando el usuario mueve el resaltado con las flechas, el foco no se mueve. Se queda en el campo, donde el usuario escribe. La opción resaltada se comunica con `aria-activedescendant`, que indica al lector de pantalla qué opción está activa.

La razón es práctica. Si el foco pasara a la opción, el usuario ya no podría escribir para acotar la lista, y el campo perdería su texto con cada pulsación de flecha. El modelo con el foco en el campo es el que los lectores de pantalla esperan para los combobox.

### El teclado

| Tecla | Qué hace |
|---|---|
| Flecha abajo | abre la lista si está cerrada, después mueve el resaltado hacia abajo |
| Flecha arriba | abre la lista si está cerrada, resaltando la última opción; después mueve el resaltado hacia arriba |
| Intro | elige la opción resaltada (o la quita, en la selección múltiple). Sin resaltado no hace nada, y en un formulario deja pasar el envío normal |
| Esc | cierra la lista sin elegir; el texto escrito se queda en el campo |
| Retroceso | con el campo vacío, en la selección múltiple, quita el último chip |
| Tab | sale del campo y cierra la lista, sin elegir |

*Tabla 4.1: comandos de teclado del combo box.*

El comportamiento está en `combo-box.js`: unas 260 líneas, comentarios incluidos, sin dependencias. El archivo sigue las reglas de la tabla, y una más que las resume: ninguna tecla cambia el valor sin una elección explícita.

El patrón ARIA de referencia también incluye teclas opcionales que el componente no gestiona: Inicio y Fin para ir a la primera y a la última opción, Alt + flecha abajo para abrir la lista sin mover el resaltado. Están listadas al principio del script como límites conocidos: si algún día hacen falta, se añaden ahí, no en una página.

El ratón tiene un comportamiento propio. Pasar el puntero sobre una opción la resalta, como las flechas. El clic usa `mousedown` y no `click`: así el campo no pierde el foco antes de que se registre la elección, y la lista no se cierra a mitad del gesto.

### Los estados

| Estado | Cómo se obtiene | Qué se ve |
|---|---|---|
| Cerrado | sin escribir, o Esc | solo el campo, `aria-expanded="false"` |
| Abierto | escribiendo o con flecha abajo | la lista bajo el campo, `aria-expanded="true"` |
| Opción resaltada | flechas o ratón | fondo `surface.subtle`, texto en negrita, una barra a la izquierda en el color `focus` |
| Elegido | Intro o clic | el campo toma el valor, `aria-selected="true"` |
| Sin resultados | el texto no coincide con ninguna opción | mensaje de estado, consulta la sección siguiente |
| Error | valor no válido al enviar | borde `border.danger` y mensaje vinculado, consulta la sección siguiente |

*Tabla 4.2: estados del combo box.*

El resaltado merece una nota. El fondo `surface.subtle` sobre blanco tiene un contraste de alrededor de 1,1:1: por sí solo apenas se ve. Por eso la opción resaltada también tiene el texto en negrita y una barra vertical en el color del foco, que sobre blanco ronda 7,8:1. Quien percibe poco el contraste, o usa una pantalla al sol, entiende igualmente dónde está.

### Sin resultados y error: dos mensajes distintos

Un combo box puede mostrar dos mensajes, y confundirlos es un error frecuente.

**Sin resultados** significa que la lista no contiene lo que el usuario busca. No dice que el valor sea incorrecto, dice que la búsqueda no encuentra nada. El mensaje es un párrafo con `role="status"`, así el lector de pantalla lo anuncia mientras el usuario escribe, sin mover el foco:

```html
<p class="combo-box__empty" role="status"
   data-message="No country found. Try the first letters."></p>
```

El párrafo está siempre en la página, pero vacío. El texto está en `data-message`: el script lo inserta cuando la lista está abierta y ninguna opción coincide, y lo quita cuando vuelve al menos una sugerencia. Vacío, el párrafo no ocupa espacio.

¿Por qué no ocultarlo con `hidden` y mostrarlo cuando haga falta, como parecería natural? Porque una región `role="status"` funciona así: el lector de pantalla la vigila, y anuncia los *cambios de su texto*. Si la región misma aparece de repente, muchos lectores de pantalla no la estaban observando y se quedan callados. La regla general: una región de estado debe existir antes del mensaje que anuncia.

**Error** significa que el valor enviado no es válido. Aquí hace falta el patrón del capítulo 3: `aria-invalid="true"` en el campo, un mensaje de texto que dice qué hacer, y `aria-describedby` que vincula los dos:

```html
<div class="field">
  <label class="field__label" for="country">Country of residence</label>
  <div class="combo-box" data-required>
    <input class="input combo-box__input" id="country" role="combobox" ...>
    ...
  </div>
  <p class="field__message field__message--error" id="country-error" hidden>
    Choose a country from the list.
  </p>
</div>
```

El mensaje de error aparece cuando el usuario envía el formulario, no mientras escribe. Un valor es válido si coincide con una opción de la lista: escribir un texto libre que no está en la lista es un error, no una elección. `data-required` en el contenedor hace obligatoria la elección.

La comprobación la hace `combo-box.js`. Al enviar el formulario, si el valor no es válido, el script muestra el mensaje, pone `aria-invalid="true"`, añade el mensaje a `aria-describedby` y lleva el foco al campo: es el patrón del capítulo 3, aplicado automáticamente. En cuanto el usuario elige una opción válida, el error desaparece, sin esperar un nuevo envío. En la página solo tienes que escribir el mensaje, oculto, dentro del `.field`.

El motivo por el que el mensaje de sin resultados no es un error es práctico. Un error vinculado al campo se lee cuando el usuario entra en él. Un mensaje de estado se anuncia enseguida, mientras escribe. Si los intercambias, el usuario oye "no válido" cuando todavía está buscando.

### La selección múltiple

Algunos combo box deben aceptar varios valores: los idiomas que se hablan, los departamentos a los que se asigna una persona, las categorías de un artículo. Para eso el componente tiene un modo múltiple, que se activa con el atributo `data-multiple` en el contenedor `.combo-box`:

```html
<div class="combo-box" data-multiple>
  <input class="input combo-box__input" id="languages" role="combobox" ...>
  <ul class="combo-box__list" id="languages-list" role="listbox"
      aria-multiselectable="true" hidden>
    <li class="combo-box__option" id="language-it" role="option" aria-selected="true">Italian</li>
    <li class="combo-box__option" id="language-en" role="option" aria-selected="false">English</li>
  </ul>
  <p class="combo-box__empty" role="status" data-message="No language found."></p>
  <ul class="combo-box__chips" aria-label="Selected languages"></ul>
</div>
```

![Selección múltiple: un campo con dos chips, Italian y English, cada uno con una X para quitarlo, y una lista con las dos elecciones marcadas con una marca de verificación](images/04-03-multi-select.svg)

*Figura 4.3: en el modo múltiple las elecciones son chips bajo el campo, y la lista se queda abierta.*

Hay cuatro diferencias respecto al modo simple:

- **La lista se queda abierta después de Intro.** Quien elige varios valores no debería tener que reabrir la lista para cada elemento. Intro añade la elección, o la quita si ya estaba, y el resaltado se queda en el elemento: un segundo Intro deshace la elección recién hecha.
- **La lista declara `aria-multiselectable="true"`.** El lector de pantalla anuncia que se pueden elegir varios elementos, y cada opción elegida tiene `aria-selected="true"`.
- **Las elecciones aparecen como chips.** Cada chip es un elemento de la lista `.combo-box__chips`, con el nombre de la elección y un botón para quitarla.
- **El formulario envía las elecciones.** El campo de texto solo sirve para filtrar, y su contenido no es una elección. Por eso el script traslada el `name` del campo a un campo oculto por cada chip: un formulario con tres idiomas elegidos envía `languages=Italian`, `languages=English`, `languages=French`. Sin este paso, el servidor recibiría solo el texto del filtro, normalmente vacío.

### El botón para quitar una elección

El botón para quitar un chip es un `button` de verdad, con un nombre:

```html
<button class="combo-box__chip-remove" type="button" aria-label="Remove Italian">×</button>
```

El `×` no se lee, porque el nombre está en `aria-label`. Sin el nombre, el lector de pantalla anuncia "botón, ×", y el usuario no sabe qué elección va a quitar. El botón se alcanza con Tab, y después del clic el foco vuelve al campo, así el usuario puede seguir escribiendo.

El símbolo es pequeño, pero el botón no: mide al menos 24 × 24 px, el tamaño de los objetivos táctiles visto en el capítulo 3. El CSS lo consigue con `min-width` y `min-height` iguales a `--space-lg`, sin agrandar la X.

Las elecciones están siempre visibles, también cuando la lista se cierra. No las escondas detrás de un recuento como "3 idiomas": el usuario debe poder ver cuáles son, y quitar una sin abrir nada.

### Errores comunes

**Un `datalist` en lugar del combo box.** Un campo con un `datalist` parece un combo box gratis, pero se comporta de forma distinta en cada navegador y en cada sistema, y su aspecto no se puede adaptar a los tokens. Para pocas opciones usa un `select`; para una lista larga que filtrar, el combo box.

**La lista que se queda abierta.** Un combo box que solo se cierra con un clic fuera deja la lista abierta cuando el usuario sale con Tab, encima del contenido que intenta leer. La lista también se cierra cuando el foco abandona el componente.

**Elecciones múltiples que nunca llegan al servidor.** Los chips son texto, no campos. Sin un campo oculto por cada elección, el formulario envía solo el texto del filtro.

**El foco que salta a la opción.** Es la peor elección: el usuario ya no puede escribir, y el lector de pantalla cambia de contexto con cada pulsación de flecha. Usa `aria-activedescendant`.

**El clic sin el teclado.** Un combo box que solo funciona con el ratón no es accesible. Comprueba siempre con las flechas, Intro y Esc.

**Una lista sin `role="listbox"`.** Un `ul` de elementos `li` clicables es una lista para el lector de pantalla, no una lista para elegir. Los roles deben declararse.

**Un `div` en lugar del campo.** Un `div` contenteditable no es un campo de texto ni para el lector de pantalla ni para los formularios. Usa un `input`.

**Mensajes de sin resultados o de error sin rol.** Un párrafo que aparece bajo el campo, sin `role="status"` o sin `aria-describedby`, no se anuncia. Quien usa un lector de pantalla no sabe que la búsqueda está vacía. Y una región de estado ocultada con `hidden` y mostrada después a menudo tampoco se anuncia: debe estar ya ahí, vacía.

**Chips sin un botón con nombre.** Un chip con una X que no tiene `aria-label` es un botón sin nombre.

## La tabla de datos

Una tabla sirve para comparar valores del mismo tipo, fila por fila: pedidos, movimientos, productos con precio y disponibilidad. En la forma que usa este capítulo, el único control es la ordenación de las columnas: las demás interacciones, como la selección de filas, llegan más adelante.

```html
<div class="table-wrap" tabindex="0" role="region" aria-labelledby="orders-caption">
  <table class="table">
    <caption id="orders-caption" class="table__caption">Orders this month</caption>
    <thead>
      <tr>
        <th scope="col" aria-sort="ascending">
          <button class="table__sort" type="button">Order <span class="table__sort-mark" aria-hidden="true">▲</span></button>
        </th>
        <th scope="col">Customer</th>
        <th scope="col" class="table__cell--num">Total</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <th scope="row">1042</th>
        <td>Northwind Ltd</td>
        <td class="table__cell--num">249,00 €</td>
      </tr>
    </tbody>
  </table>
</div>
```

![Anatomía de una tabla: título arriba, encabezados con una flecha de ordenación, columna Total alineada a la derecha](images/04-04-data-table.svg)

*Figura 4.4: las partes de una tabla de datos, del título a la columna numérica.*

### Las partes

1. **Contenedor** (`.table-wrap`): desplaza la tabla en horizontal en pantallas estrechas, en lugar de empujar fuera todo el layout. Puede recibir el foco (`tabindex="0"`) y tiene un nombre (`aria-labelledby`), así el teclado puede desplazarlo y el lector de pantalla lo anuncia con su título.
2. **Título** (`caption`): dice qué contiene la tabla. Debe estar siempre: quien usa un lector de pantalla lo encuentra en la lista de tablas y sabe de qué trata.
3. **Encabezados de columna** (`th scope="col"`): uno por columna. El `scope` dice al lector de pantalla a qué columna pertenece cada celda, también cuando el usuario pasa de una celda a otra.
4. **Encabezado de fila** (`th scope="row"`): solo en la primera columna, cuando identifica la fila, como el número de pedido.
5. **Columna numérica** (`.table__cell--num`): alineada a la derecha, con cifras de igual ancho (`tabular-nums`), así las cifras se comparan de un vistazo.

### Ordenación

Una columna ordenable tiene un botón dentro de su encabezado (`.table__sort`). El `th` declara el estado con `aria-sort`:

| Valor | Significado |
|---|---|
| `ascending` | ordenada de forma ascendente |
| `descending` | ordenada de forma descendente |
| `none`, o sin atributo | sin ordenar en este momento |

*Tabla 4.3: valores de `aria-sort` en una columna ordenable.*

Solo se ordena una columna a la vez: cuando el usuario elige otra, `aria-sort` se quita de la anterior. El signo ▲ o ▼ es decorativo: el estado está en `aria-sort`, no en el símbolo.

El componente no contiene la lógica de ordenación: eso es código de la página, porque depende de los datos. Ordenar textos, números en formato italiano como "1.120,00 €" o fechas requiere reglas distintas, y con muchos datos la ordenación la hace el servidor. En `table.html` encuentras un ejemplo de este código, unas cuarenta líneas dentro de la página: ordena las filas, actualiza `aria-sort` y el símbolo. Es un ejemplo para adaptar, no una parte del componente.

No ordenes cambiando solo el aspecto, sin `aria-sort`: el lector de pantalla no sabría cómo están ordenadas las filas, y el usuario no tendría forma de averiguarlo.

### Cuándo no usarla

- **Para colocar tarjetas o recuadros.** Son elementos con una estructura propia: necesitan la cuadrícula.
- **Para maquetar una página.** Una tabla sirve para leer datos. Usarla para alinear elementos de layout confunde al lector de pantalla, que la anuncia como una tabla de datos.
- **Para un formulario.** Un formulario con etiquetas y campos no es una tabla, aunque se le parezca.

### Cuando la tabla no basta

La tabla de este capítulo sirve para leer y ordenar. Las necesidades que van más allá, una por línea:

- **selección de filas**, con una casilla por fila y una para todas: capítulo 15;
- **encabezado fijo** al desplazarse: un `position: sticky` en los encabezados, que el componente no tiene;
- **densidad**, es decir, filas más bajas para ver más datos: el capítulo 14 explica por qué el sistema todavía no la tiene;
- **paginación**: capítulo 15 y apéndice C; con miles de filas cargadas unas pocas cada vez (virtualización), la tabla declara el total con `aria-rowcount` y la posición de cada fila con `aria-rowindex`;
- **navegación con las flechas** de una celda a otra: requiere otro rol, como explica el párrafo siguiente;
- **estados vacío y carga**: capítulo 15 y apéndice C.

El criterio para elegir: `table` para leer datos, incluso con un botón o una casilla en alguna celda. El rol `grid` (que no hay que confundir con la cuadrícula de tarjetas del sistema) es solo para cuando las celdas son interactivas y te mueves entre ellas con las flechas, como en una hoja de cálculo. Entonces es un componente nuevo, con su propio teclado y su propio README: se propone, no se obtiene añadiendo un atributo a la tabla.

### Reglas de la tabla

- **Cada tabla tiene un título** (`caption`), y el contenedor tiene un nombre.
- **Los encabezados son `th`**, con `scope`. Un `td` en negrita no es un encabezado para el lector de pantalla.
- **Los números se alinean a la derecha** con `.table__cell--num`, y en la misma unidad: no mezcles euros y porcentajes en la misma columna.
- **Nada de celdas combinadas** (`colspan`, `rowspan`) en las tablas de datos. Hacen difícil seguir una columna con el lector de pantalla. Si las necesitas, probablemente hay que dividir la tabla.
- **Las filas no cambian de color al pasar el ratón.** Es una elección del sistema, como la ausencia de hover en el campo del capítulo 3: menos estados, menos combinaciones que comprobar. En tablas muy anchas, resaltar la fila ayuda a seguirla con la vista; si hace falta, se convierte en una variante documentada, no en una regla añadida en una página.

### Errores comunes

**La tabla sin título.** Una tabla con solo columnas y valores parece clara, pero el lector de pantalla no sabe de qué trata. Añade siempre el `caption`.

**Encabezados que son `td`.** A la vista el resultado es idéntico, pero el lector de pantalla no asocia los valores con las columnas.

**La flecha como única señal de ordenación.** Un símbolo sin `aria-sort` dice a quien ve qué está ordenado, pero no a quien usa un lector de pantalla.

**La tabla que empuja la página hacia fuera.** Sin un `.table-wrap` con desplazamiento, una tabla ancha ensancha toda la página en un teléfono.

## Juntos: componentes dentro de una cuadrícula

Un componente rara vez está solo. Una cuadrícula puede contener varias tarjetas, y cada tarjeta puede tener un campo o una tabla. Hay dos cosas que comprobar.

La primera: la lista del combo box no debe quedar recortada por la tarjeta. Por eso la lista tiene posición absoluta y el contenedor del campo tiene `position: relative`: la lista se superpone a las demás tarjetas, en lugar de empujar el contenido.

La segunda: una tabla dentro de una tarjeta debe desplazarse dentro de su contenedor. El `.table-wrap` tiene `overflow-x: auto`, así una tabla ancha se desplaza dentro de la tarjeta sin ensancharla.

Las dos reglas juntas tienen una consecuencia: un combo box no debe ir dentro de una tabla. Un contenedor con desplazamiento recorta todo lo que sale de sus bordes, incluida la lista de sugerencias, que quedaría medio oculta. Si una fila debe ser editable, la edición ocurre fuera de la tabla, por ejemplo en un formulario debajo, o en una página de detalle.

Es un límite de este componente, no una regla de la web. Una lista mostrada con el atributo `popover` sube a la *top layer*, un nivel por encima de la página que ningún contenedor recorta, y el *anchor positioning* de CSS la ancla al campo (`anchor-name`). Los navegadores principales lo admiten: `popover` desde Chrome 114, Firefox 125 y Safari 17; `anchor-name` desde Chrome 125, Firefox 147 y Safari 26 (verificado en diciembre de 2026 con los datos de MDN). El combo box del sistema no lo usa: mientras no lo haga, la regla se mantiene.

## El repositorio después de este capítulo

```text
design-system/chapter-04/
├── tokens/
│   ├── tokens.json     # added layout.column.min and layout.list.max
│   └── tokens.css      # --layout-column-min and --layout-list-max
├── components/
│   ├── button/         # unchanged
│   ├── input/          # code unchanged, README with the native select
│   ├── card/           # unchanged
│   ├── grid/           # responsive columns, no breakpoints, also as a list
│   ├── combo-box/      # field with a filterable list, messages, validation, multi-select
│   └── table/          # data table, with sortable headers
└── docs/
    └── usage-rules.md  # one line for each advanced component
```

Los dos tokens nuevos son los primeros en `rem`. El espaciado sigue en `px`, porque es la distancia entre elementos ya conocidos; las medidas de layout, en cambio, deben crecer cuando el usuario agranda el texto del navegador. El apéndice A trata la diferencia.

El `CLAUDE.md` apunta a `chapter-04`. Las versiones de los capítulos anteriores se quedan como están.

## Pruébalo: el teclado sin ratón

Abre `design-system/chapter-04/components/combo-box/combo-box.html` en el navegador. No toques el ratón. La página de ejemplo está en inglés, como todo el código del libro: los textos entre comillas son los que ves en pantalla.

1. Pulsa Tab hasta llegar al campo "Country of residence". El contorno del foco debe ser visible.
2. Sin escribir nada, pulsa Tab hasta llegar al botón "Save" (antes pasas por el campo "Languages spoken", que es válido y no bloquea el envío, y por el botón × de "Italian") y pulsa Intro. El formulario no se envía: el foco vuelve al campo, el borde se vuelve rojo y aparece "Choose a country from the list.".
3. Pulsa flecha abajo: la lista se abre e Italy queda resaltada, con la barra a la izquierda.
4. Pulsa flecha abajo otra vez: queda resaltada France. Flecha arriba te devuelve a Italy.
5. Pulsa Intro: el campo toma "Italy", la lista se cierra y el error desaparece.
6. Vuelve a abrir con flecha abajo y pulsa Esc: la lista se cierra y el campo sigue con "Italy".
7. Borra el texto y escribe "fra": la lista muestra solo France.
8. Borra otra vez y escribe "xyz": aparece el mensaje "No country found".
9. Pulsa Tab: el foco pasa al campo siguiente, y la lista se cierra.

Ahora estás en el campo "Languages spoken", que está en modo múltiple. Italian ya está elegido, y aparece como chip.

10. Pulsa flecha abajo dos veces, hasta "English", y después Intro: el elemento se añade como chip, la lista se queda abierta y "English" sigue resaltado.
11. Pulsa Intro de nuevo: el chip "English" desaparece.
12. Con el campo vacío, pulsa Retroceso: se quita el último chip, Italian.
13. Añade dos idiomas y pulsa Tab: el foco pasa a los botones × de los chips. En cada uno el lector de pantalla dice "Remove" y el nombre del idioma.

Si un paso no funciona, comprueba que `combo-box.js` esté cargado (la última línea de `combo-box.html`) y que la lista tenga `role="listbox"`.

Para la tabla, abre `table.html` y pulsa Tab: el contenedor recibe el foco, y puedes desplazarlo con las flechas si es más ancho que la pantalla. Pulsa Tab otra vez hasta llegar al botón "Total" y pulsa Intro: las filas se ordenan por total ascendente, el símbolo ▲ pasa a la columna Total, y `aria-sort` se mueve con él. Un segundo Intro invierte el orden. Con un lector de pantalla, al entrar en el encabezado oyes "orden ascendente" o "descendente".

## Preguntas frecuentes

**¿La cuadrícula no debería usar puntos de corte, como se suele hacer?** Los puntos de corte funcionan, pero exigen saber de antemano dónde cambia el layout, y a menudo cada página define los suyos. Con `auto-fit` la cuadrícula reacciona al ancho de su contenedor, que es lo que de verdad importa.

**¿Por qué el combo box no usa el elemento `select` nativo?** El `select` va perfectamente para pocas opciones, y es lo que el sistema recomienda en ese caso, como `<select class="input">`. Para listas largas, el `select` nativo no permite escribir para filtrar: el usuario tiene que recorrer doscientos países. Ahí es donde el combo box es útil, y el precio es un componente que hay que comprobar con varios lectores de pantalla.

**¿Un combo box de selección múltiple es otro componente?** No: es el mismo combo box con `data-multiple`. Cambian el comportamiento de Intro, el cierre de la lista y la presencia de los chips, pero el campo, el filtro y el teclado siguen siendo los mismos. Para solo dos opciones, en cambio, hacen falta casillas de verificación, que el sistema todavía no tiene.

**¿Por qué la tabla no tiene ordenación automática?** Porque la ordenación depende de los datos: fechas, números, texto y, a veces, el servidor. El componente aporta el contrato (`aria-sort`, el botón en el encabezado), y la página aporta la lógica. Así el mismo componente funciona con datos locales y con datos del servidor. El ejemplo de `table.html` muestra la lógica para datos locales.

**¿Por qué el combo box tiene su validación en el script y la tabla no?** Porque la regla del combo box no depende de los datos: un valor es válido si es uno de los de la lista, siempre. Es la misma regla en todas las páginas, así que pertenece al componente. La ordenación de la tabla cambia de una página a otra, así que pertenece a la página.

**¿Puede ir un mensaje de error en un tooltip?** No, por las mismas razones que en el capítulo 3: el tooltip no se alcanza con el teclado y el lector de pantalla no lo lee de forma fiable.

## Resumen

- Un componente es avanzado cuando tiene varias partes, un comportamiento de teclado o una forma que depende del espacio.
- La cuadrícula se adapta sola: las columnas tienen un ancho mínimo, no puntos de corte escritos a mano, y se estrechan en los contenedores estrechos. Una serie de elementos iguales es una lista. No sustituye a un formulario ni a una tabla.
- Antes de un combo box, pregúntate si basta con un `select`. Si necesitas el combo box, mantiene el foco en el campo y comunica la opción resaltada con `aria-activedescendant`.
- El mensaje de sin resultados es un estado, en una región siempre presente, que se anuncia mientras el usuario escribe. El error está vinculado al campo, aparece al enviar y desaparece con una elección válida. No deben confundirse.
- La selección múltiple es el mismo combo box con `data-multiple`: la lista se queda abierta, las elecciones son chips con un botón con nombre, y llegan al servidor como campos ocultos.
- La tabla tiene un título, encabezados `th` con `scope`, números alineados a la derecha y una ordenación declarada con `aria-sort`.
- Cada tecla tiene un efecto preciso, y ninguna cambia el valor sin una elección explícita.

## Errores comunes

Los errores de cada componente están en su sección: el combo box y la tabla tienen los suyos. Aquí están los que afectan a los tres componentes juntos, y que el asistente de IA comete más a menudo cuando le pides "una página con una lista".

**Una cuadrícula con puntos de corte.** El asistente escribe tres media queries para pasar de una a dos y a tres columnas. Funciona en la pantalla donde se probó, y se rompe cuando la cuadrícula acaba en una columna lateral. La cuadrícula del sistema tiene un ancho mínimo por columna y ningún punto de corte.

**Tarjetas para datos que comparar.** Pedidos, importes y fechas en una cuadrícula de tarjetas quedan bonitos y son difíciles de comparar: la vista tiene que buscar el mismo valor en sitios distintos. Si el usuario compara filas, hace falta una tabla.

**Un componente reescrito en la página.** Un combo box "simplificado" escrito en la página pierde el teclado, los mensajes y la validación. Usa el combo box del sistema, con su script, o un `select` si las opciones son pocas.

**Un orden visual distinto del orden del código.** `order` o `grid-row` mueven un elemento en la pantalla pero no en el orden de lectura: el lector de pantalla y Tab siguen el código.

**Una altura fija para alinear las tarjetas.** Las tarjetas de una misma fila parecen más ordenadas, hasta que la fuente crece o una traducción es más larga: entonces el texto se corta. Las reglas de la cuadrícula lo prohíben.

## Preguntas de repaso

- [ ] La cuadrícula usa `--layout-column-min` y no tiene puntos de corte escritos a mano.
- [ ] La cuadrícula no se sale de un contenedor estrecho.
- [ ] Una cuadrícula de elementos del mismo tipo es una lista `ul`.
- [ ] La cuadrícula no reordena los elementos con `order`.
- [ ] Para pocas opciones hay un `select`, no un combo box.
- [ ] El combo box tiene `role="combobox"` en el campo y `role="listbox"` en la lista.
- [ ] Las flechas mueven el resaltado con `aria-activedescendant`, sin mover el foco.
- [ ] Intro elige, Esc cierra sin elegir, Tab sale y cierra la lista.
- [ ] El mensaje de sin resultados es `role="status"`, está siempre presente y no es un error.
- [ ] El error del combo box está vinculado con `aria-invalid` y `aria-describedby`, aparece al enviar y desaparece con una elección válida.
- [ ] En la selección múltiple cada chip tiene un botón para quitarlo con `aria-label`, de al menos 24 × 24 px.
- [ ] En la selección múltiple el formulario envía todas las elecciones.
- [ ] La tabla tiene un `caption`, encabezados `th` con `scope`, y el contenedor puede recibir el foco.
- [ ] La ordenación se declara con `aria-sort`, no solo con un símbolo.
- [ ] La lista se desplaza más allá de `--layout-list-max`.

## Ejercicio

Añade a un formulario un combo box para "Ciudad" con una lista de seis ciudades, en modo simple y obligatorio. El campo debe tener una etiqueta, un mensaje cuando no hay resultados y un mensaje de error si el usuario envía el formulario sin una ciudad válida.

Usa las clases `combo-box` e `input`, `data-required` y `combo-box.js` tal como está: el script ya hace la validación al enviar, y a ti solo te queda escribir el mensaje. Si el comportamiento te parece incompleto, proponlo como un cambio del componente, y no escribas un segundo script.

Después añade una tabla con seis ciudades y tres columnas (nombre, provincia, habitantes). La columna de habitantes debe ser numérica, con un encabezado ordenable. Para la ordenación, parte del código de ejemplo de `table.html`: es código de página, así que aquí puedes adaptarlo. Comprueba que "1.250.000" quede después de "980.000" (el código de ejemplo lee los números en formato italiano).

Por último, pide los mismos dos componentes a un asistente de IA, indicándole los README, y compara el resultado con la lista de repaso.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *WAI-ARIA 1.2* (W3C, 2023), `https://www.w3.org/TR/wai-aria-1.2/`.
- *ARIA in HTML* (W3C), `https://www.w3.org/TR/html-aria/`.
- *WAI-ARIA Authoring Practices Guide (APG)* (W3C WAI), `https://www.w3.org/WAI/ARIA/apg/`.
