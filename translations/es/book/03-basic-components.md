<!--
Nivel: básico
Dependencias: capítulos 1 y 2
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 3: componentes básicos

**Nivel: básico.** Al final del capítulo sabrás construir y documentar un botón, un campo de texto y una tarjeta, con variantes, estados y accesibilidad.

El capítulo 2 definió los tokens: los colores tienen un nombre, y los componentes los usan a través de los roles semánticos. Este capítulo construye los componentes que una interfaz usa todos los días: el botón, el campo de texto y la tarjeta. Para cada uno encontrarás las reglas de uso, los estados y las decisiones de accesibilidad, porque un componente solo es útil si quien lo usa, persona o IA, sabe cómo comportarse.

El código está en `design-system/chapter-03/components/`. El botón es el mismo del capítulo 2, con la documentación ampliada. Los componentes nuevos son `input` y `card`.

## Qué es un componente

Un componente es una pieza de interfaz reutilizable con un comportamiento definido: un botón, un campo, una tarjeta. Tiene tres partes que tienen que ir juntas:

1. **Código**: el CSS y el HTML de ejemplo, que usan solo tokens.
2. **Estados y variantes**: la lista de cómo se ve y cómo reacciona, por ejemplo con el foco o con un error.
3. **Documentación**: el `README.md` que dice cuándo usarlo y cuándo no.

Las tres partes sirven a personas distintas. El código sirve al navegador. Los estados sirven a quien diseña y a quien verifica. La documentación sirve a quien tiene que *elegir*: un compañero nuevo, o un asistente de IA. `CLAUDE.md` pide al asistente que lea el `README.md` de un componente antes de usarlo o modificarlo, y ahí encuentra las reglas que el CSS no puede expresar, como "un solo botón primario por pantalla". Un componente sin documentación se reinventa cada vez, con colores y clases distintos.

### Variantes y estados

Dos palabras que aparecen a menudo, y que es fácil confundir:

- una **variante** es una versión del componente elegida por quien escribe la página, y no cambia mientras el usuario la usa: `button--primary`, `button--danger`;
- un **estado** es una condición que cambia durante el uso: *hover*, foco, error, deshabilitado.

La diferencia también cuenta en el código. Una variante es una clase que eliges tú. Un estado, donde es posible, viene de un atributo o de una pseudoclase del navegador (`:focus-visible`, `disabled`, `aria-invalid`), no de una clase añadida a mano. Así el aspecto no puede decir algo distinto de lo que saben el navegador y el lector de pantalla.

## Cómo se llaman las clases

Todos los componentes siguen la misma convención de nombres, llamada BEM (*Block, Element, Modifier*):

| Parte | Forma | Ejemplo | Significado |
|---|---|---|---|
| Bloque | `name` | `card` | El componente |
| Elemento | `name__part` | `card__title` | Una parte del componente, que solo existe dentro de él |
| Modificador | `name--variant` | `button--primary` | Una variante del bloque o del elemento |

*Tabla 3.1: las partes de la convención BEM para los nombres de las clases.*

La convención no es elegante de leer, pero tiene una ventaja decisiva: por el nombre de una clase sabes a qué componente pertenece, y si puedes usarla sola. `card__title` fuera de una `.card` es un error que se ve a simple vista. Lo mismo vale para la IA: un patrón regular es más fácil de seguir que nombres elegidos caso por caso, y deja claro cuándo la IA inventa una clase que no existe.

Las clases no tienen prefijo: `button`, no `ds-button`. Funciona mientras el sistema sirva a una sola aplicación, que no tiene otras clases con los mismos nombres. Con varias aplicaciones, o junto a una biblioteca de utilidades, un prefijo evita las colisiones: Tailwind, que llega en el capítulo 7, tiene una utilidad `grid` y una utilidad `table`, con los mismos nombres que dos bloques del sistema. Por eso el paquete npm del apéndice B llama a esos dos bloques `ds-grid` y `ds-table`.

## El componente button, revisado

El botón existe desde el capítulo 1, pero hasta ahora el libro solo ha hablado de sus colores. Antes de añadir componentes nuevos, conviene completar sus reglas: son las mismas que vuelven en los campos y en las tarjetas.

### ¿Botón o enlace?

La primera pregunta es qué elemento HTML usar.

- Un **botón** (`<button>`) *hace* algo en la página: guarda, envía, abre una ventana, elimina.
- Un **enlace** (`<a href>`) *lleva* a otro sitio: otra página, otra sección.

La diferencia no es estética. El lector de pantalla anuncia "botón" o "enlace", y el usuario espera comportamientos distintos: un enlace se abre en una pestaña nueva con el botón central del ratón, un botón no. La tecla Espacio activa un botón, pero no un enlace.

A veces un enlace tiene que parecer un botón, como "Ver detalles" en una tarjeta. Está bien: el elemento sigue siendo un `<a>`, y la clase `button` solo cambia su aspecto.

```html
<a class="button button--secondary" href="/orders/1042">View details</a>
```

Lo contrario no está bien: un `<button>` que cambia de página con JavaScript, o peor, un `<div>` con `onclick`, le dice al lector de pantalla algo falso.

### Escribe siempre `type`

Para el navegador, un `<button>` dentro de un `<form>` sin el atributo `type` es un botón de envío. Un botón "Cancelar" escrito así envía el formulario en lugar de cancelar. Es uno de los errores más comunes en el código generado, y sigue invisible hasta que alguien lo pulsa.

```html
<button class="button button--secondary" type="button">Cancel</button>
<button class="button button--primary" type="submit">Submit request</button>
```

La regla del sistema es sencilla: cada `<button>` tiene un `type` escrito.

### Botones con solo un icono

Un botón con solo un icono, como una X para cerrar, no tiene un texto que el lector de pantalla pueda leer. Necesita un nombre, con `aria-label`:

```html
<button class="button button--secondary" type="button" aria-label="Close">
  <svg aria-hidden="true" focusable="false"><!-- icon --></svg>
</button>
```

`aria-hidden="true"` en el icono evita que se lea dos veces, o que se lea como "imagen sin etiqueta".

### Deshabilitado: ¿`disabled` o `aria-disabled`?

El componente admite dos formas de deshabilitar un botón, con efectos distintos.

| | `disabled` | `aria-disabled="true"` |
|---|---|---|
| ¿Se puede pulsar? | No, el navegador lo impide | Sí: la acción hay que bloquearla en el código |
| ¿Se llega con Tab? | No | Sí |
| ¿Lo encuentra el lector de pantalla? | A menudo no, si el usuario navega con Tab | Sí, y lo anuncia como no disponible |

*Tabla 3.2: diferencias entre `disabled` y `aria-disabled`.*

`aria-disabled` sirve cuando el usuario tiene que poder encontrar el botón y entender que existe, por ejemplo para leer un mensaje que explica por qué no está disponible. Pero el atributo solo no bloquea nada: sin una línea de JavaScript que ignore el clic, el botón funciona como antes, solo que con un aspecto apagado.

Hay una pregunta que va antes que esta: ¿de verdad tiene que estar deshabilitado el botón? Un botón "Enviar" que sigue apagado hasta que el formulario está completo no le dice al usuario qué falta. A menudo es mejor dejarlo activo y, cuando se pulsa, mostrar los errores junto a los campos.

### El tamaño de los objetivos táctiles

Un botón tiene que ser lo bastante grande para pulsarlo con un dedo sin tocar el de al lado. Las WCAG 2.2 piden un área de al menos 24 × 24 px, o suficiente espacio alrededor. El botón del sistema mide 42 px de alto: una línea de texto de 24 px de alto (una fuente de 16 px con un interlineado de 1,5), 8 px de padding arriba y abajo, y 1 px de borde por cada lado. El requisito se cumple sin pensarlo, y es otra ventaja de construir el tamaño con tokens en lugar de caso por caso. Los 24 px son el mínimo del nivel AA (criterio 2.5.8). Para el uso táctil, el nivel AAA (criterio 2.5.5) y las guías de Apple piden 44 px, las de Android 48 dp: en el capítulo 5 el botón pasa de 42 a 44 px, con el token `--target-min`.

## El componente input

Un campo de texto parece sencillo, y es el componente en el que más cosas salen mal. Las reglas se ven mejor en el código.

```html
<div class="field">
  <label class="field__label" for="email">Email</label>
  <input class="input" id="email" name="email" type="email"
         autocomplete="email" aria-describedby="email-hint">
  <p class="field__message" id="email-hint">We only write to you about the order.</p>
</div>
```

![Anatomía de un campo de texto: la etiqueta arriba, el campo en el centro, el mensaje debajo. Junto a cada parte, una nota dice para qué sirve](images/03-01-field-anatomy.svg)

*Figura 3.1: las tres partes de un campo, siempre en el mismo orden.*

El componente tiene dos bloques: `field` es el contenedor que mantiene unidas las partes, `input` es el campo propiamente dicho. Están separados porque el campo también se puede usar fuera de un `field`, por ejemplo en una barra de búsqueda, mientras que la etiqueta y el mensaje solo tienen sentido junto al campo.

El campo se compone de tres partes, siempre en el mismo orden: la etiqueta, el campo y un mensaje opcional.

- La **etiqueta** está vinculada al campo con `for` e `id`. Este vínculo hace dos cosas: un clic en la etiqueta lleva el cursor al campo, y un lector de pantalla lee el nombre del campo cuando el usuario entra en él.
- El **mensaje**, también el texto de ayuda, está vinculado al campo con `aria-describedby`. Sin este vínculo, quien usa un lector de pantalla pasa de la etiqueta al campo y nunca oye el mensaje, que está más abajo en la página.

### Tipo y `autocomplete`

Dos atributos que la IA olvida a menudo, y que cambian mucho la experiencia:

- **`type`** dice qué contiene el campo. `type="email"` y `type="tel"` muestran en el móvil el teclado adecuado, con la arroba o con los números. `type="password"` oculta los caracteres.
- **`autocomplete`** le dice al navegador qué dato personal va en el campo: `email`, `tel`, `given-name`, `postal-code`, `new-password`. El navegador puede rellenarlo solo, y quien tiene dificultades motoras o de memoria no tiene que escribir cada vez los mismos datos. Para los campos que piden datos del usuario, las WCAG lo exigen.

El tamaño del texto también tiene un motivo: el campo usa `font-size-md`, es decir, 16 px. En un iPhone, un campo con un texto más pequeño de 16 px hace que la página se amplíe cuando el usuario lo toca.

### El placeholder no es una etiqueta

El placeholder es el texto gris dentro del campo vacío. Es tentador usarlo en lugar de la etiqueta, porque ahorra espacio. Hay tres problemas:

- desaparece en cuanto el usuario escribe, así que ya no le recuerda qué tiene que introducir;
- muchos lectores de pantalla no lo leen como nombre del campo;
- a menudo tiene un contraste demasiado bajo. El placeholder del sistema usa `text.muted`, que llega a 4,76:1 sobre blanco y pasa, pero muchos estilos predeterminados no.

Por eso el componente exige la etiqueta visible. El placeholder queda como ejemplo del formato, por ejemplo `name@example.com`.

### Los estados

![Cuatro estados del campo: predeterminado con borde gris, foco con contorno verde petróleo, error con borde rojo y mensaje, deshabilitado con fondo gris](images/03-02-field-states.svg)

*Figura 3.2: cuatro estados del campo; el de solo lectura se describe en la tabla. El error usa tres señales a la vez, no solo el color.*

| Estado | Cómo se obtiene | Aspecto |
|---|---|---|
| Predeterminado | ningún atributo | borde `border.input` |
| Foco | teclado o clic, `:focus-visible` | contorno `focus`, siempre visible |
| Error | `aria-invalid="true"` | borde `border.danger`, mensaje en `text.danger` |
| Solo lectura | `readonly` | fondo `surface.subtle`, texto y borde con contraste pleno |
| Deshabilitado | `disabled` | fondo `surface.subtle`, texto atenuado |

*Tabla 3.3: estados del campo de texto, cómo se obtienen y qué aspecto tienen.*

Fíjate en que ningún estado viene de una clase. El error, en particular, está ligado al atributo `aria-invalid`: el borde rojo solo aparece si el lector de pantalla sabe que el campo no es válido. No puedes tener lo uno sin lo otro, y esa es precisamente la idea.

### ¿Solo lectura o deshabilitado?

Los dos estados se parecen, pero sirven para cosas distintas.

- **`readonly`** es para un valor que el usuario tiene que ver pero no cambiar: un código de cliente, un número de pedido. El campo sigue siendo accesible con Tab, el texto se puede seleccionar y copiar, y el valor se envía con el formulario. El texto tiene el contraste pleno, porque hay que leerlo.
- **`disabled`** es para un campo que ahora mismo no se puede usar. No se llega a él con Tab, el valor no se envía, y el texto está atenuado. El motivo por el que el campo no está disponible hay que escribirlo en el mensaje; si no, el usuario no sabe qué hacer.

En `input.html` encontrarás un ejemplo de cada uno: "Customer code" en solo lectura y "Discount code" deshabilitado, con el motivo debajo.

### El estado de error

El estado de error no se limita al color. El borde rojo solo no basta: quien no ve el color, o quien usa un lector de pantalla, tiene que saber que el campo no es válido. Por eso un error tiene tres elementos a la vez:

```html
<input class="input" id="password" name="password" type="password"
       autocomplete="new-password"
       aria-invalid="true" aria-describedby="password-error">
<p class="field__message field__message--error" id="password-error">
  The password must have at least 8 characters.
</p>
```

`aria-invalid` le dice al lector de pantalla que el valor no es válido. `aria-describedby` vincula el mensaje al campo, así que se lee junto con él. El mensaje de texto dice qué corregir.

Si el campo ya tenía un texto de ayuda, el error no tiene por qué sustituirlo: `aria-describedby` acepta varios `id` separados por un espacio, y el lector de pantalla los lee todos.

### Cuándo mostrar el error

Un error mostrado demasiado pronto molesta tanto como uno mostrado demasiado tarde. Si el campo de correo electrónico se vuelve rojo con la primera letra, se riñe al usuario mientras todavía está escribiendo. La regla más sencilla y segura:

1. **no compruebes mientras el usuario escribe**;
2. **comprueba cuando envía el formulario** y, si quieres, cuando sale del campo;
3. **quita el error en cuanto el valor sea válido**, sin esperar a un nuevo envío.

Hay un problema que solo se nota con un lector de pantalla. El mensaje vinculado con `aria-describedby` se lee cuando el usuario *entra* en el campo. Si el error aparece mientras el usuario está en otro sitio, nadie se lo dice. Por eso, cuando el envío falla, el código tiene que mover el foco al primer campo con error: el lector de pantalla lee la etiqueta, el estado "no válido" y el mensaje, todo junto. Con muchos campos, también puedes mostrar un resumen de los errores al principio del formulario, con un enlace a cada campo.

El mismo problema hace costosa la comprobación al salir del campo: el error aparece cuando el foco ya está en el campo siguiente, y el lector de pantalla no lo anuncia. Si la usas, pon también el mensaje en una región de estado (`role="status"`, que equivale a `aria-live="polite"`), que hace que se lea sin mover el foco: el capítulo 4 usa una con el combo box, y también el capítulo 15. Si no, deja la comprobación para el envío.

### Los campos obligatorios

El componente no tiene un estado visual de "obligatorio", pero tiene una regla:

- si casi todos los campos son obligatorios, marca los opcionales con "(opcional)" en la etiqueta;
- si casi todos son opcionales, marca los obligatorios con "(obligatorio)".

Un asterisco solo no basta: no todo el mundo sabe qué significa, y el lector de pantalla lo lee como "asterisco". En el código, el atributo `required` les dice al navegador y al lector de pantalla que el campo es obligatorio. Si usas los mensajes del componente en lugar de los del navegador, añade `novalidate` al formulario: si no, el navegador muestra sus propios globos, que no siguen el sistema de diseño y desaparecen a los pocos segundos.

### Cómo escribir un mensaje de error

El mensaje es la parte que la IA escribe más a menudo de forma genérica, y la que el usuario lee con más atención. Un buen mensaje dice qué está mal y cómo corregirlo.

| No está bien | Está bien | Por qué |
|---|---|---|
| "Error" | "Escribe una dirección de correo electrónico válida, como name@example.com." | Dice qué corregir y muestra un ejemplo. |
| "Campo no válido" | "La contraseña tiene que tener al menos 8 caracteres." | Da el criterio, no solo el veredicto. |
| "Formato incorrecto" | "El código postal tiene cinco cifras, por ejemplo 20121." | Muestra el formato esperado. |
| "Campo obligatorio" | "Escribe tu nombre." | Dice qué hacer, no qué regla se ha incumplido. |

*Tabla 3.4: mensajes de error genéricos y versiones que dicen cómo corregir.*

Tres reglas prácticas:

- **Usa el tú o el usted de forma coherente** con el resto del producto, y no cambies de tono de un campo a otro.
- **No culpes al usuario.** "Escribe un correo electrónico" es mejor que "Te has equivocado de correo".
- **Escribe el mensaje cerca del campo**, nunca solo al principio de la página o en un aviso que desaparece.

### El borde tiene que verse

El borde de los campos usa `border.input`, que es `neutral.500` (`#64748b`) y llega a 4,76:1 sobre blanco. Añadimos este token semántico a propósito. El borde más claro de los componentes, `border.default` (`#cbd5e1`), tiene una relación de 1,48:1: sirve para separar una tarjeta del fondo, pero un campo con ese borde parece apagado, y quien tiene baja visión no lo distingue.

El capítulo 2 mostró que los elementos no textuales necesarios para entender la interfaz exigen al menos 3:1, y que el borde del botón secundario puede quedarse corto porque el botón se reconoce por su texto. El campo es el caso contrario: un campo vacío no tiene texto, y el borde es la única señal de que ahí se puede escribir. Por eso `border.input` tiene que superar 3:1, y su `$description` lo dice.

El borde de error también cumple el umbral: `border.danger` es `danger.600`, con 4,83:1 sobre blanco. El texto del error usa en cambio `text.danger`, es decir, `danger.700`, más oscuro, que llega a 6,47:1: para el texto el umbral es 4,5:1, y un margen de más mantiene el mensaje legible incluso en pantallas con poco contraste.

> **Límites conocidos: los colores forzados.** Con el contraste alto de Windows (en CSS, `forced-colors: active`), el navegador sustituye los colores de la página por los que ha elegido el usuario. Los bordes, los contornos y el texto se quedan, con los colores del sistema; los fondos y las sombras desaparecen. Una señal hecha solo de un fondo o de un `box-shadow` desaparece con ellos. En el sistema esto les pasaba a dos componentes de los próximos capítulos: la barra del estado indeterminado de la casilla de verificación (capítulo 15), que es un fondo, y la opción activa del combo box (capítulo 4), marcada con una sombra interior. Los corrige un bloque `@media (forced-colors: active)` con los colores del sistema (`CanvasText`, `Highlight`, `HighlightText`), en la versión activa y en el paquete. La prueba se hizo con la emulación de Chromium (en Playwright, `forcedColors: 'active'`), que es una aproximación: la prueba real se hace en Windows, con un tema de contraste alto.

## El componente card

Una tarjeta agrupa información que va junta: un pedido, un envío, un perfil.

```html
<article class="card">
  <h2 class="card__title">Order no. 1042</h2>
  <p class="card__body">Delivery expected on Thursday.</p>
  <div class="card__actions">
    <a class="button button--secondary" href="/orders/1042">View details</a>
  </div>
</article>
```

![Comparación entre una tarjeta que evitar, con todo el recuadro clicable y no accesible con el teclado, y una tarjeta bien hecha, con un botón dentro accesible con Tab](images/03-03-card-right-wrong.svg)

*Figura 3.3: a la izquierda, la tarjeta clicable que hay que evitar. A la derecha, la tarjeta con la acción dentro.*

### La tarjeta no es un botón

La tarjeta no tiene estados interactivos. No cambia de aspecto al pasar el ratón, y no es clicable en su conjunto. Este es el punto más importante del componente.

El motivo es práctico. Si pones un `onclick` en un `div` que representa una tarjeta, quien usa el teclado no llega a él con Tab, y el lector de pantalla no lo anuncia como una acción. Una acción va dentro de la tarjeta, como botón o enlace, y tiene sus propios estados.

Hay una forma accesible de hacer clicable toda la tarjeta: un enlace de verdad en el título, cuyo pseudoelemento `::after` se extiende hasta cubrir la tarjeta. Funciona con el teclado y con el lector de pantalla, pero tiene límites: el texto de la tarjeta ya no se puede seleccionar, y si la tarjeta también contiene otro botón, los dos objetivos se solapan. Por ahora el sistema no lo prevé. Si algún día hace falta, será una variante documentada, `card--link`, no un `onclick` añadido a una página: es exactamente el caso descrito más adelante en "Cuando un componente no basta".

### Títulos, jerarquía y acciones

El título es un `h2` o un `h3`, no un `div` con la clase grande. Así quien navega con un lector de pantalla encuentra las tarjetas en la lista de encabezados de la página. Cuál de los dos depende de la página: si las tarjetas están bajo un encabezado `h2`, sus títulos son `h3`. La clase `card__title` da el aspecto, la etiqueta da la posición en la jerarquía; las dos cosas son independientes, y por eso el componente no impone la etiqueta.

El elemento exterior es `article` cuando la tarjeta tiene sentido por sí sola, como un pedido o un artículo. Para un simple grupo de información dentro de una página, como "Envío" en un resumen, también sirve un `section` o un `div`.

Por último, las acciones. La regla "un solo botón primario por pantalla" también vale dentro de las tarjetas. Una tarjeta que es el contenido principal de la página puede tener una acción `primary`. En una lista de diez tarjetas, en cambio, diez botones primarios significan que ninguno es el principal: ahí las acciones son `secondary` o simples enlaces.

## Juntar los componentes: un formulario

Un componente rara vez está solo. El caso más común es un formulario: varios campos y un botón de envío. Aquí ves las reglas del formulario en su conjunto, que no afectan a ningún componente en particular.

```html
<form novalidate>
  <div class="field">
    <label class="field__label" for="name">Name</label>
    <input class="input" id="name" name="name" type="text"
           autocomplete="given-name" required>
  </div>
  <div class="field">
    <label class="field__label" for="email">Email</label>
    <input class="input" id="email" name="email" type="email"
           autocomplete="email" required>
  </div>
  <div class="field">
    <label class="field__label" for="notes">Notes (optional)</label>
    <input class="input" id="notes" name="notes" type="text">
  </div>
  <button class="button button--primary" type="submit">Submit request</button>
</form>
```

**Una sola columna.** Los campos van uno debajo de otro. En pantallas pequeñas es también la única disposición que funciona sin desplazamiento horizontal. Dos campos uno al lado del otro solo cuando son de verdad una pareja, como código postal y ciudad.

**El espacio viene de los tokens.** Entre un campo y el siguiente va un espaciado de la escala, por ejemplo `space-lg`, no un margen escrito a mano. El sistema no tiene un componente que fije el espacio entre campos: lo elige la página. La cuadrícula del capítulo 4 coloca elementos iguales, no los campos de un formulario.

**El botón al final.** La acción principal va después del último campo, alineada a la izquierda como los campos. Un solo botón primario por pantalla, como escribimos en `CLAUDE.md`.

**El texto del botón dice la acción.** "Enviar solicitud" o "Guardar", no "OK" o "Continuar": quien lee el botón por sí solo, por ejemplo con el lector de pantalla, tiene que entender qué pasa.

**El orden de tabulación sigue el orden visual.** La tecla Tab pasa de un campo al siguiente siguiendo el orden del código, no la posición en la pantalla. Si la disposición es en columna y el código sigue la columna, el problema no se plantea. Evita usar `tabindex` con valores positivos para cambiar el orden: hace la navegación imprevisible.

**Intro envía.** Pulsar Intro en un campo de texto envía el formulario: es el comportamiento estándar, y muchos usuarios cuentan con él. Solo funciona si el formulario tiene un botón `type="submit"`. No lo bloquees, y no dejes el envío a un botón `type="button"` con JavaScript.

## Prueba con el teclado

Puedes comprobar un componente con el ratón, pero la prueba más útil se hace sin él. Esta es una comprobación de diez minutos, para hacer en cada formulario.

1. Abre la página y pulsa Tab desde el principio. El foco tiene que llegar a cada campo y al botón, en orden, y saltarse los campos deshabilitados.
2. Comprueba que el contorno del foco siempre es visible, también en el botón y en los enlaces de las tarjetas.
3. Escribe en un campo y pulsa Intro: el formulario tiene que enviarse. Pulsa Espacio en un botón: tiene que activarse.
4. Deja vacío un campo obligatorio y envía. El mensaje de error tiene que aparecer debajo del campo, y el foco tiene que moverse al primer campo con error.
5. Corrige el campo: el error tiene que desaparecer sin un nuevo envío.
6. Activa un lector de pantalla, si tienes uno, y escucha cada campo: tienes que oír la etiqueta (no el placeholder), el estado "no válido" cuando lo hay, y el mensaje.

En Windows está NVDA, que es gratuito; en Mac y en iPhone está VoiceOver, ya incluido en el sistema. Bastan unos minutos para aprender los comandos básicos.

Esta prueba no sustituye una auditoría completa, pero detecta la mayoría de los problemas que encuentras en el trabajo diario. El capítulo 17 la convierte en una lista de verificación.

## Cómo se documenta un componente

Todos los `README.md` de los componentes tienen la misma estructura. No es casualidad: una estructura fija es fácil de escribir para ti, y fácil de leer para la IA, porque sabe dónde buscar cada información.

| Sección | Qué contiene | Por qué la necesita la IA |
|---|---|---|
| **Título y descripción** | Una frase sobre qué es el componente | Para entender si es el adecuado |
| **Cuándo usarlo** | Los casos de uso, y aquellos que necesitan otra cosa | Para no usarlo en el sitio equivocado |
| **Anatomía** | Las partes y sus clases | Para escribir el HTML completo, sin olvidar piezas |
| **Variantes y estados** | Cada variante y estado, con cómo se obtiene | Para no inventar clases para un estado |
| **Reglas** | Lo que el CSS no puede imponer | Para respetar las decisiones que no se ven en el código |
| **Ejemplo** | Un fragmento de HTML correcto, para copiar | Para partir de un modelo correcto |

*Tabla 3.5: secciones del `README.md` de un componente.*

La sección más importante es "Cuándo usarlo", y en particular su segunda mitad: cuándo *no* usarlo. Un asistente que solo sabe que el botón existe lo usará también para navegar. Uno que lee "para navegar, usa un enlace" elige el elemento correcto.

Las reglas conviene escribirlas como instrucciones, con el motivo: "La tarjeta no es clicable en su conjunto: quien usa el teclado no llega a ella". Una regla sin motivo se sigue al pie de la letra, pero no se aplica a casos parecidos; una regla con el motivo se generaliza.

### Pedir un componente a la IA

Con los README en su sitio, una petición puede ser breve:

> Añade a la página del pedido un formulario para cambiar la dirección de correo electrónico. Usa los componentes `input` y `button` de la versión activa del sistema de diseño, siguiendo sus README.

Y comprobar el resultado se convierte en una lista, no en una impresión:

- ¿cada campo tiene `label`, `type` y `autocomplete`?
- ¿los mensajes están vinculados con `aria-describedby`?
- ¿cada `<button>` tiene un `type`?
- ¿hay un solo botón `primary`?
- ¿hay clases que no existen en los componentes?

La última pregunta es la más reveladora. Una clase inventada, como `input--large` o `card__footer`, es la señal de que el asistente ha encontrado un caso que nadie había previsto y lo ha resuelto por su cuenta. Es el momento de decidir si ese caso merece una variante, no de aceptarla en silencio.

## Cuando un componente no basta

El sistema tiene tres componentes básicos, y no existe todo lo que necesitas. El campo que sugiere valores de una lista larga llega en el capítulo 4, con el combo box. El menú desplegable llega en el capítulo 4, como un `select` nativo con la clase del campo, y la casilla de verificación en el capítulo 15. Los botones de opción y el área de texto de varias líneas no forman parte del libro: si hacen falta, se proponen, como cualquier componente que falta. La sombra de la tarjeta no existe, porque todavía no hace falta.

Lo que cuenta aquí es la regla que escribimos en `CLAUDE.md`: si hace falta un elemento que no está previsto, la IA no lo inventa. Lo señala y propone la adición, con los tokens y la documentación en el mismo paso. Un componente añadido con prisas, sin documentación, es la forma más rápida de hacer crecer las incoherencias que el sistema tenía que evitar.

Una propuesta útil siempre tiene la misma forma:

1. **el caso**: qué pantalla lo necesita, y por qué no bastan los componentes existentes;
2. **la forma mínima**: una variante de un componente existente, si basta, antes que un componente nuevo;
3. **los tokens**: los existentes que usaría, y los nuevos que harían falta;
4. **la documentación**: el borrador del README, con cuándo usarlo y cuándo no.

El punto 2 a menudo lo resuelve todo. Un área de texto, por ejemplo, es casi un `input`: misma etiqueta, mismos mensajes, mismos estados. Puede convertirse en un elemento `<textarea class="input">` documentado en el README del input, en lugar de un componente nuevo.

Otras veces hace falta de verdad un componente nuevo, porque el comportamiento es distinto: es el caso del combo box, que tiene sus propias reglas de teclado, y de la cuadrícula, que no es un elemento sino una forma de colocar elementos. Los trata el capítulo 4.

## El repositorio después de este capítulo

```text
design-system/chapter-03/
├── tokens/
│   ├── tokens.json     # añadidos text.danger, border.input, border.danger
│   └── tokens.css      # las mismas variables en CSS
├── components/
│   ├── button/         # mismo CSS del capítulo 2, README con type, enlace y deshabilitado
│   ├── input/          # campo de texto con etiqueta, estados y mensajes
│   └── card/           # contenedor de información, sin estados interactivos
└── docs/
    └── usage-rules.md
```

Los tres tokens nuevos son semánticos y apuntan a primitivos que ya existían: no ha hecho falta ningún color nuevo. Es el caso más común, y es la señal de que la escala del capítulo 2 era lo bastante rica.

Las versiones de los capítulos 1 y 2 se quedan como están.

## Pruébalo: un error contado a medias

Abre `design-system/chapter-03/components/input/input.html` en el navegador. El primer campo es normal, el segundo tiene un error, el tercero es de solo lectura y el cuarto está deshabilitado.

Ahora intenta "romper" el campo con error de dos formas distintas, y observa qué cambia.

**1. Quita el mensaje, deja el atributo.** Borra el párrafo `password-error` y deja `aria-invalid="true"` en el campo. El borde sigue rojo, pero nadie dice qué está mal. Es el error que la IA comete más a menudo cuando le pides que "resalte los campos incorrectos": color, pero ninguna explicación.

**2. Deja el mensaje, quita el vínculo.** Vuelve a poner el párrafo y quita `aria-describedby` del campo. A simple vista todo parece correcto. Pero si activas un lector de pantalla y llevas el foco al campo, oyes "Password, no válido" y nada más: el mensaje está en la página, pero no está vinculado al campo.

El segundo caso es el más traicionero, porque supera la comprobación visual. Es el motivo por el que la prueba con el lector de pantalla forma parte de la verificación.

Al final, deja el archivo como estaba.

## Preguntas frecuentes

**¿Por qué el hover no cambia el campo?** Es una elección del sistema, no una regla universal. Al pasar el ratón, un botón indica que algo pasa cuando lo pulsas; un campo no tiene nada nuevo que decir, porque el borde ya muestra que ahí se escribe. Menos estados significan también menos combinaciones que comprobar. Muchos sistemas oscurecen el borde con el hover, y no es un error; si lo añades, tiene que convertirse en un estado documentado en el README.

**¿Puede ir el mensaje de error en un tooltip?** No. Un tooltip solo aparece al pasar el ratón, y ni se llega a él con el teclado ni el lector de pantalla lo lee con seguridad. El mensaje se queda debajo del campo, siempre visible.

**¿Por qué la tarjeta no tiene sombra?** El borde basta para separarla del fondo, y una sombra exigiría un token nuevo, de tipo `shadow` (véase el apéndice A). Hoy el sistema no admite ese tipo: añadirlo significaría ampliar el validador, que acepta cinco tipos (capítulo 6), la build, y el tema de Tailwind, que bloquea `shadow-sm` (capítulo 7). Se hará cuando una página lo necesite de verdad.

**¿Tiene que cumplir un campo deshabilitado los requisitos de contraste?** Los componentes deshabilitados están exentos de los requisitos de contraste de las WCAG, porque no están activos. El texto deshabilitado usa `text.muted` sobre `surface.subtle`, con una relación de 4,34:1, por debajo del 4,5:1 del texto normal. Eso está bien para un campo deshabilitado, pero `text.muted` no se debe usar para un texto que el usuario tiene que leer o corregir. Un campo de solo lectura, que hay que leer, usa de hecho `text.default`.

**¿Por qué `input` tiene `width: 100%`?** Porque un campo se adapta a su contenedor: la anchura la decide la disposición de la página, no el componente. El CSS también usa `box-sizing: border-box`, así que la anchura incluye el padding y el borde, y el campo no se sale de su contenedor.

**¿Puedo usar un componente de una biblioteca externa?** El sistema no lo prohíbe, pero `CLAUDE.md` pide no añadir dependencias sin confirmación. Una biblioteca trae sus propios colores, estados y clases: habría que adaptarla a los tokens, y documentarla como un componente del sistema.

## Resumen

- Un componente es código, estados y documentación, y solo vale algo si existen los tres. La documentación sigue siempre la misma estructura.
- Las variantes se eligen con clases; los estados vienen de los atributos y del navegador, así que el aspecto y la accesibilidad no pueden divergir.
- Un botón hace, un enlace lleva a otro sitio. Cada `<button>` tiene un `type`.
- El campo tiene siempre una etiqueta visible: el placeholder no la sustituye. Cada mensaje está vinculado con `aria-describedby`.
- El error se comunica de tres formas: el color, el mensaje de texto y `aria-invalid`. El mensaje dice cómo corregirlo, y aparece cuando el usuario envía, no mientras escribe.
- Un valor que leer es `readonly`; `disabled` es para lo que ahora no se puede usar, con el motivo escrito.
- El borde de los campos usa un token con un contraste de al menos 3:1, no el borde decorativo.
- La tarjeta no es clicable en su conjunto: las acciones van dentro, como botones o enlaces, y siguen la regla del primario único.
- Lo que falta no se inventa: se propone, con el caso, la forma mínima, los tokens y la documentación.

El próximo capítulo pasa a los componentes avanzados: una cuadrícula para colocar los componentes en la página, el combo box, para elegir un valor de una lista larga, con sus reglas de teclado, y la tabla de datos, para comparar valores fila a fila.

## Errores comunes

**El placeholder en lugar de la etiqueta.** Es el error más frecuente, y la IA lo comete a menudo cuando la petición dice "un campo de correo electrónico sencillo". El campo parece limpio, pero quien lo rellena pierde el recordatorio en cuanto escribe.

**El mensaje sin vincular.** El mensaje está debajo del campo, pero falta `aria-describedby`. Quien ve la pantalla lo lee; quien usa un lector de pantalla, no.

**El botón sin `type`.** Un "Cancelar" dentro de un formulario, sin `type="button"`, envía el formulario.

**Faltan `type` y `autocomplete`.** Un `type="text"` para el correo electrónico o el teléfono obliga al usuario a buscar la arroba o los números en el teclado equivocado, y el navegador no puede rellenar el campo.

**Una tarjeta clicable.** Un `div` con `onclick` y el estilo de una tarjeta no es un botón. Usa un botón o un enlace dentro de la tarjeta.

**Un primario por tarjeta.** En una lista de tarjetas, cada una con su propio botón `primary`, ninguna acción es más importante que las demás.

**Deshabilitado en lugar de solo lectura.** Un código de cliente en un campo `disabled` no se puede copiar, no se llega a él con Tab y tiene un contraste reducido. Si hay que leer el valor, el campo es `readonly`.

**Un color fijo para el borde de error.** Escribir `border-color: red` en una página se salta los tokens. El borde de error es `border.danger`, y si cambia la marca, cambia en un solo sitio.

**Un borde de campo demasiado claro.** Usar `border.default` para los campos hace que también los activos parezcan deshabilitados. El borde de los campos es `border.input`.

**Un error genérico.** "Error" o "Campo no válido" no le dice al usuario qué hacer. El mensaje tiene que decir cómo corregirlo.

## Preguntas de repaso

Comprueba los tres componentes con esta lista:

- [ ] Cada campo tiene una etiqueta visible vinculada con `for`.
- [ ] Cada campo tiene el `type` adecuado y, si pide un dato personal, el `autocomplete` adecuado.
- [ ] Cada mensaje, de ayuda o de error, está vinculado al campo con `aria-describedby`.
- [ ] Un campo con error tiene `aria-invalid="true"` y un mensaje que dice cómo corregirlo.
- [ ] Los valores que leer son `readonly`, no `disabled`.
- [ ] Cada `<button>` tiene un `type`.
- [ ] Los enlaces que parecen botones son `<a>`, y los botones no cambian de página.
- [ ] El foco de teclado es visible en el botón, en el campo y en el enlace de la tarjeta.
- [ ] La tarjeta no tiene `onclick` ni estados de hover.
- [ ] Hay un solo botón `primary` por pantalla, contando también los de las tarjetas.
- [ ] Ningún componente contiene un valor de color fijo, y ninguna página usa clases que los componentes no definen.
- [ ] El formulario se recorre con Tab en el orden visual y se envía con Intro.

## Ejercicio

Añade un campo "Número de teléfono" con estos requisitos:

- una etiqueta visible;
- el `type` y el `autocomplete` adecuados para un número de teléfono;
- un texto de ayuda que indique el formato esperado, vinculado al campo;
- un estado de error con un mensaje que diga qué corregir, que se añada al texto de ayuda sin sustituirlo.

Escribe el campo usando solo las clases de `input`. No crees clases nuevas. Si crees que falta algo, escríbelo como propuesta, con la forma vista en "Cuando un componente no basta", y no lo implementes.

Después pide el mismo campo a un asistente de IA, primero sin indicaciones y después indicándole el README de `input`. Compara los tres resultados con la lista de repaso.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
