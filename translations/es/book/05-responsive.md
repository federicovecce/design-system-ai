<!--
Nivel: intermedio
Dependencias: capítulos 2, 3 y 4
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 5: sistema de diseño responsive

**Nivel: intermedio.** Al final del capítulo sabrás elegir entre una container query, un punto de corte de página y ninguno de los dos, y hacer que los textos y los controles funcionen con el zoom y el tacto.

En el capítulo 4 la cuadrícula se adaptaba sola: las columnas tienen un ancho mínimo, y cuando no hay espacio suficiente pasan a una columna. Sin un solo punto de corte escrito a mano. Es un buen comienzo, pero no lo cubre todo. Una pantalla nunca es un solo tipo de pantalla: un teléfono en vertical, una tableta, un portátil con la ventana a media pantalla, un monitor con el texto ampliado al 200 %. Y no todo lo que cambia con el ancho se resuelve con una cuadrícula.

Este capítulo añade el comportamiento responsive al sistema. No como una lista de media queries, sino como un conjunto de decisiones: dónde vive el punto de corte, qué tokens cambian, cuándo hay que cambiar la estructura y cómo comprobar el resultado. Las reglas que se derivan están al final del capítulo; el capítulo 16 las retoma junto con las demás reglas para la IA.

El código está en `design-system/chapter-05/`. Respecto al capítulo 4, cambian los tokens de tipografía (de `px` a `rem`), y el capítulo añade el token `target.min`, los tres puntos de corte `layout.breakpoint.sm`, `md` y `lg`, y el archivo `docs/breakpoint.md`. Los componentes siguen siendo los del capítulo 4, con un solo cambio: el botón tiene una altura mínima de 44 px en lugar de una altura que depende solo del texto.

## El mismo componente, en sitios distintos

![La misma tarjeta en dos contenedores: en un área ancha tiene imagen y texto uno al lado del otro, en una columna lateral estrecha están apilados](images/05-01-card-in-two-places.svg)

*Figura 5.1: la misma tarjeta en un área ancha y en una columna lateral. Reacciona al espacio de su contenedor, no a la pantalla.*

Una tarjeta puede ocupar toda la página en un portátil, o estar en una columna lateral de 280 px de ancho. En el primer caso tiene sentido colocar imagen y texto uno al lado del otro. En el segundo, no. La pantalla es la misma, pero el espacio disponible para la tarjeta es distinto.

Las media queries miran el ancho de la ventana (el `viewport`). Las **container queries** miran el ancho del contenedor en el que está el componente. Para un componente reutilizable son la elección correcta: el componente decide cómo cambiar según el espacio que tiene, no según la pantalla que lo muestra.

```css
.card-slot {
  container-type: inline-size;
}

.card {
  display: grid;
  gap: var(--space-md);
}

@container (min-width: 28rem) {
  .card {
    grid-template-columns: 8rem 1fr;
  }
}
```

El contenedor (`.card-slot`) declara `container-type: inline-size`: el navegador mide su ancho. La regla `@container` está en el hijo y se aplica cuando el ancho del contenedor supera el punto de corte. La tarjeta no sabe qué pantalla la muestra, y puede ir en cualquier sitio sin reescribirla.

Las container queries están en todos los navegadores principales desde 2023: Chrome 105, Firefox 110, Safari 16 (verificado en diciembre de 2026 con los datos de MDN). Para un sistema que tiene que durar años, conviene de todos modos comprobar la compatibilidad entre tu público real, y mantener una versión sencilla como alternativa: una sola columna funciona siempre.

## Un punto de corte no cabe en una media query

Aquí el libro se topa con un límite concreto. El capítulo 2 dijo que los valores deben estar en los tokens. Prueba a escribir un punto de corte como token:

```css
:root {
  --bp-md: 48rem;
}

@media (min-width: var(--bp-md)) {
  /* this rule is not applied */
}
```

No funciona. Las variables CSS no se pueden usar dentro de `@media`: el navegador evalúa la condición antes de sustituir los valores. Es un límite del lenguaje, no un error en cómo lo escribiste, y el asistente de IA se lo encuentra a menudo porque parece lógico.

![Dos caminos para un punto de corte: en los componentes, una container query con el punto de corte en su CSS; en las páginas, una media query con el punto de corte copiado de docs/breakpoint.md](images/05-02-breakpoints-components-pages.svg)

*Figura 5.2: los dos caminos para un punto de corte. En los componentes, una container query; en las páginas, una media query con el valor copiado de `docs/breakpoint.md`.*

Así que el sistema tiene dos caminos, y usa los dos, cada uno en su caso.

1. **Container queries, en los componentes.** Los puntos de corte de los componentes no son media queries: son puntos de corte de contenedor, escritos en el CSS del componente junto a su README. El componente sigue siendo autónomo. El punto de corte de un componente es local: se escribe en `rem` en su CSS, con un comentario que dice por qué ese valor, y no se convierte en token. Aquí tampoco las variables CSS pueden ir en la condición: `@container (min-width: var(--x))` no funciona, por la misma razón que `@media`.
2. **Media queries, en las páginas y en el layout.** Para la estructura de la página (por ejemplo, la navegación) hacen falta media queries. Los puntos de corte son tokens en `tokens.json`; la referencia para quien escribe una media query es un único archivo, `docs/breakpoint.md`, y en el CSS el valor se copia con un comentario que remite a ese archivo.

```css
/* breakpoint: layout.breakpoint.md, see docs/breakpoint.md */
@media (min-width: 48rem) {
  .site-nav__toggle {
    display: none;
  }
}
```

El archivo `docs/breakpoint.md` tiene una tabla con los puntos de corte del sistema. Así, quien cambia un punto de corte sabe dónde encontrarlos todos, y la IA lee un único punto de referencia:

| Nombre | Valor | Uso |
|---|---|---|
| `layout.breakpoint.sm` | 30rem (480 px) | Del teléfono al teléfono ancho: solo cambia el orden de algunos elementos |
| `layout.breakpoint.md` | 48rem (768 px) | Navegación, columnas laterales |
| `layout.breakpoint.lg` | 64rem (1024 px) | Layout de página en varias columnas |

*Tabla 5.1: los puntos de corte de página del sistema y su uso.*

Los puntos de corte siguen siendo tokens: están en `tokens.json` como `layout.breakpoint.sm`, `md` y `lg`, cada uno con una `$description`, y se convierten en variables en `tokens.css`. Así que el nombre y el valor tienen una sola fuente, `tokens.json`; `docs/breakpoint.md` repite la tabla y explica cómo usarlos. Lo que el token no puede hacer es entrar en una `@media`: ahí el valor se copia a mano en el CSS, como los colores en `tokens.css` hasta el capítulo 6. Desde el capítulo 7, las páginas escritas con Tailwind toman los puntos de corte de los tokens. No hay ninguna comprobación para las media queries escritas a mano: el capítulo 17 constata que el CSS de los componentes no tiene ninguna con puntos de corte de pantalla, y la regla se verifica en revisión. No es una solución elegante, pero es honesta: el lenguaje no permite nada mejor.

## El límite del estándar: nada de valores fluidos

La tipografía fluida, que crece con el ancho de la ventana, se escribe en CSS con `clamp()`:

```css
font-size: clamp(1rem, 0.9rem + 0.5vw, 1.25rem);
```

El estándar DTCG (apéndice A) no tiene ningún tipo para esto. Una `dimension` tiene un número y una unidad, `px` o `rem`, y nada más. Una función como `clamp()` no es un valor del formato.

![Gráfico: el tamaño del texto crece siguiendo una curva continua, trazada con línea discontinua, o en escalones fijos que solo cambian en un punto de corte](images/05-03-font-steps-vs-clamp.svg)

*Figura 5.3: texto fluido con `clamp()` frente a escalones fijos en un punto de corte. Solo los escalones se quedan dentro del formato DTCG.*

Hay tres caminos, y ninguno es perfecto:

- **Una escala con escalones fijos.** El token tiene un valor por pantalla: por ejemplo, `typography.fontSize.md` valdría 1 rem en el teléfono y 1,125 rem en el escritorio, con el cambio en un punto de corte, en un bloque del archivo CSS de los tokens. Es el camino que este libro recomienda cuando hace falta: el archivo JSON sigue siendo válido, y el comportamiento se puede leer.
- **Una extensión.** `$extensions` puede contener los datos de la herramienta, pero el valor fluido quedaría fuera del formato, y ninguna herramienta lo leería de forma estándar.
- **`clamp()` escrito a mano.** Rompe la regla "usa solo tokens", y cada página puede inventarse su propia curva.

Si algún día hace falta texto fluido, la forma accesible combina un valor en `rem` con otro en `cqi` o `vw`, como en el ejemplo del principio de esta sección: con `vw` solo, el texto sigue a la ventana y no al zoom, y quien agranda el texto no ve cambiar nada (WCAG 1.4.4). Por ahora, el sistema no lo necesita: hay una sola escala de fuentes para todos los anchos, y quien quiere un texto más grande lo consigue con el tamaño de fuente del navegador o con el zoom, porque las fuentes están en `rem` (de esto se habla en breve). El día que haga falta, los escalones fijos tendrán un coste: cambian a saltos, y la escala hay que pensarla con cuidado. Pero mantienen la regla del sistema, y el archivo de tokens sigue siendo la fuente de verdad.

## De px a rem

En el capítulo 2 usamos `px` para todos los tamaños, y el apéndice A señalaba el límite: un usuario que aumenta el tamaño de fuente predeterminado del navegador no ve crecer el texto fijado en `px`. Este capítulo resuelve la cuestión.

Los tamaños de fuente pasan a `rem`, con 16 px igual a 1 rem. Un token como `typography.fontSize.md` se convierte en:

```json
"fontSize": {
  "md": {
    "$type": "dimension",
    "$value": { "value": 1, "unit": "rem" },
    "$description": "Body text. Do not use px: text must grow with the user's preferences."
  }
}
```

El espaciado sigue en `px`. Es una escala de medidas de la página, no texto, y hacer que crezca no ayuda a leer. El interlineado (`lineHeight`) es un número, así que no cambia.

El paso es un cambio de token: antes de hacerlo, hay que buscar dónde se usa `--font-size-*` y comprobar que ningún componente tenga un tamaño fijo en `px`. Si un componente tiene `font-size: 14px` escrito a mano, eso ya es un error en el capítulo 3, que hay que corregir primero.

## Texto que crece

Dos criterios de las WCAG protegen a quien agranda el texto o usa el zoom:

- **1.4.4 Cambio de tamaño del texto (Resize Text, AA)**: el texto debe poder ampliarse hasta el 200 % sin pérdida de contenido ni de funcionalidad.
- **1.4.10 Reajuste (Reflow, AA)**: con un ancho de 320 px (equivalente a un zoom del 400 % en un portátil de 1280 px) el contenido debe reorganizarse en una columna, sin desplazamiento horizontal. Las tablas, los mapas y los contenidos que necesitan dos dimensiones son excepciones.

El primero se cumple incluso con el zoom del navegador, que también amplía los `px`; las fuentes en `rem` permiten además al usuario agrandar solo el texto, desde los ajustes del navegador, sin perder nada. El segundo depende de los componentes: la cuadrícula del capítulo 4 lo cumple, porque pasa a una columna. La tabla lo cumple solo porque está en `.table-wrap`: es una excepción admitida, pero debe declararse en su README. El campo, la tarjeta y el botón deben poder partirse en varias líneas sin cortar el texto.

Un botón con un texto largo, por ejemplo "Guardar los cambios del perfil", puede ocupar dos líneas a 320 px. El componente no debe tener un ancho fijo, ni una altura fija que corte el texto. El relleno y la altura mínima están, pero la altura crece con el contenido.

## Cuando la estructura cambia

La cuadrícula cambia el número de columnas. Pero algunas cosas no son columnas: son estructuras. El menú de navegación es el caso clásico. En un portátil, sus elementos están uno al lado del otro en una barra. En un teléfono no caben, y la página debe mostrar un botón "Menu" que abre la lista.

Aquí la cuadrícula no basta, y hace falta una media query, con el punto de corte del sistema:

```html
<header class="site-header">
  <a class="site-header__brand" href="/">Orders</a>
  <button class="button button--secondary site-nav__toggle" type="button"
          aria-expanded="false" aria-controls="site-nav">
    Menu
  </button>
  <nav class="site-nav" id="site-nav" aria-label="Main">
    <a href="/orders">Orders</a>
    <a href="/customers">Customers</a>
  </nav>
</header>
```

El botón `Menu` solo es visible por debajo del punto de corte `layout.breakpoint.md`. Por encima, la navegación está siempre visible y el botón está oculto. El botón usa `aria-expanded` y `aria-controls`: el lector de pantalla sabe si el menú está abierto. El comportamiento de apertura es código de la página, no código del componente `button`.

El mismo razonamiento vale para una tabla de datos que en un teléfono se convierte en una lista de tarjetas. El capítulo 4 eligió el desplazamiento en `.table-wrap`. Es la solución más sencilla y la preferible, porque la tabla sigue siendo una tabla para el lector de pantalla. Convertirla en tarjetas es posible, pero se convierte en un componente nuevo, y debe proponerse con la forma vista en el capítulo 3.

![Decisión: si cambia cuántos elementos, una cuadrícula sin puntos de corte; si cambia dónde está un elemento, un punto de corte de layout; si cambia qué es, un componente nuevo](images/05-04-decision-grid-breakpoint-component.svg)

*Figura 5.4: qué elegir según lo que cambia con el espacio: cuántos elementos, dónde están o qué son.*

Un criterio práctico para decidir:

- si cambia **cuántos** elementos hay uno al lado del otro (columnas, tarjetas, chips): la cuadrícula o `flex-wrap`, sin puntos de corte;
- si cambia **dónde** está un elemento (menú, columna lateral, barra): un punto de corte de layout, de `docs/breakpoint.md`;
- si cambia **qué** es el elemento (una tabla que se convierte en tarjetas): un componente nuevo, con su README.

## Objetivos táctiles

El capítulo 3 introdujo el tamaño mínimo de los controles que se tocan. El botón mide 42 px de alto. Las WCAG 2.2 en el nivel AA (criterio 2.5.8) exigen al menos 24 × 24 px. El criterio AAA (2.5.5) exige 44 × 44 px, y muchas plataformas móviles lo recomiendan como tamaño de referencia.

El sistema no está obligado a usar 44 px, pero conviene elegir de forma explícita. Este capítulo propone añadir un token para el tamaño mínimo de los objetivos táctiles:

```json
"target": {
  "min": {
    "$type": "dimension",
    "$value": { "value": 2.75, "unit": "rem" },
    "$description": "Minimum height of touch targets (44 px). Use it as the min-height of buttons and controls, not as a fixed height."
  }
}
```

El botón recibe `min-height: var(--target-min)`. El valor pasa a 44 px, el texto sigue centrado, y el botón crece solo si el contenido lo requiere. El cambio afecta a todos los botones, así que hay que comprobarlo como cualquier cambio de token: buscar dónde se usa el componente, y revisar las pantallas con un botón primario.

El token no vale para todo, y conviene saberlo. En esta versión solo lo usa el botón. No lo usan el campo y el `select` con la clase del campo, que miden 42 px de alto; ni el botón que quita un chip en el combo box, de 24 px, el mínimo AA, por elección, porque está dentro del campo; ni el botón de ordenación de la tabla, que ocupa el encabezado. En capítulos posteriores también lo usa la casilla de verificación (capítulo 15).

Llevar también los demás a 44 px es una decisión que hay que tomar caso por caso, no un error que corregir en silencio.

## Las reglas que se derivan

Estas reglas entran en `CLAUDE.md` en el capítulo 16. Se anticipan aquí porque explican las decisiones del capítulo:

- Un componente no escribe puntos de corte de pantalla. Si necesita cambiar, usa una container query, con el punto de corte en su CSS.
- Una página usa los puntos de corte de `docs/breakpoint.md`, nunca números elegidos al azar.
- Antes de una media query, comprueba si basta con una cuadrícula o con `flex-wrap`.
- Los tamaños de texto son tokens en `rem`. Ningún `font-size` en `px` en los componentes.
- Un botón no tiene ancho ni altura fijos, y su texto puede partirse en varias líneas.

## El repositorio después de este capítulo

```text
design-system/chapter-05/
├── tokens/
│   ├── tokens.json     # fonts in rem, added target.min and layout.breakpoint.sm, md, lg
│   └── tokens.css      # --font-size-* in rem, --target-min, --layout-breakpoint-*
├── components/
│   ├── button/         # min-height: var(--target-min)
│   ├── input/          # unchanged
│   ├── card/           # unchanged
│   ├── grid/           # unchanged: already without breakpoints
│   ├── combo-box/      # behavior unchanged, one comment corrected
│   └── table/          # README with reflow on narrow screens, declared exception
└── docs/
    ├── breakpoint.md   # new: the page breakpoints and how to change them
    └── usage-rules.md
```

Dos ejemplos del capítulo no están en el repositorio: la tarjeta con la container query y el menú con el botón "Menu". Son ejemplos de página, y el repositorio no tendrá una página hasta el capítulo 8. El código está en el texto, para que lo pruebes en un archivo tuyo.

El espaciado sigue en `px`, como se explica en la sección "De px a rem". Las versiones de los capítulos anteriores se quedan como están.

## Pruébalo: texto que crece

Abre `design-system/chapter-05/components/button/button.html` en el navegador.

1. En los ajustes del navegador, en la opción del tamaño de fuente, elige "Muy grande" (o fija 24 px). El texto de los botones crece, y los botones con él: la altura mínima es un mínimo, no un límite.
2. Devuelve la fuente a su valor predeterminado y usa el zoom al 200 % (`Ctrl +`). Los botones crecen junto con el texto, y ninguna etiqueta queda cortada.
3. Ahora rompe el sistema. En `tokens/tokens.css`, cambia `--font-size-md: 1rem` por `--font-size-md: 16px`, recarga y repite el paso 1. El texto de los botones ya no crece: quien ha elegido una fuente grande no lo ve.

Al final, vuelve a poner `1rem` como estaba.

Después abre `components/grid/grid.html` y estrecha la ventana a 320 px, o usa la vista de dispositivos del navegador. Las tarjetas pasan a una columna y no hay desplazamiento horizontal. Abre `components/table/table.html` con el mismo ancho: la tabla se desplaza dentro de su contenedor, que recibe el foco con Tab. Es la excepción declarada en el README.

## Preguntas frecuentes

**¿Por qué los puntos de corte usan `min-width`?** Porque la versión estrecha es el punto de partida, y los puntos de corte añaden estructura a medida que crece el espacio. Es más fácil añadir columnas a una página que funciona en una columna que quitarlas de una página pensada en ancho.

**¿Por qué 44 px y no 48?** Circulan los dos tamaños: 44 viene del criterio 2.5.5 de las WCAG y de las directrices de muchas plataformas, 48 de otras. El sistema elige uno y lo declara en un token, con su descripción. Cambiarlo significa cambiar un solo valor.

**¿Las container queries también funcionan con Tailwind?** Sí: desde el capítulo 7, las variantes `@sm:`, `@md:` y `@lg:` usan los puntos de corte del sistema, como `sm:`, `md:` y `lg:` para las media queries.

**¿Hace falta una tabla que se convierta en tarjetas en los teléfonos?** Solo si los usuarios la usan de verdad desde un teléfono, y entonces es un componente nuevo, que hay que proponer. El desplazamiento dentro de `.table-wrap` sigue siendo la opción predeterminada, porque la tabla sigue siendo una tabla para el lector de pantalla.

## Resumen

- Un componente reacciona al espacio que tiene, no a la pantalla: por eso usa container queries.
- Las media queries no leen variables CSS. Los puntos de corte de página están en `docs/breakpoint.md` y se copian a mano, como los colores.
- El estándar DTCG no tiene valores fluidos. Hoy hay una sola escala de fuentes; si algún día hace falta una escala por pantalla, serán escalones fijos en un punto de corte, en un solo sitio.
- Los tamaños de texto están en `rem`, para respetar las preferencias del usuario y el zoom.
- Cuando cambia la estructura (menú, columna lateral) hace falta un punto de corte. Cuando solo cambia el número de elementos, basta con la cuadrícula.
- Los objetivos táctiles tienen un tamaño mínimo declarado como token.

En el capítulo siguiente empieza la segunda parte del libro: el sistema de diseño se convierte en código, y `tokens.css` deja de ser una copia hecha a mano. El capítulo 16 retoma las reglas para la IA, con estas decisiones ya tomadas: el asistente sabe cuándo usar una container query, cuándo un punto de corte de página y cuándo no hace falta ninguno de los dos.

## Errores comunes

**Una variable dentro de `@media`.** `@media (min-width: var(--bp-md))` parece la elección coherente, pero el navegador ignora la regla sin dar ningún error. El punto de corte se copia, con el comentario que nombra el token.

**Una media query en un componente.** El componente funciona en la página donde nació y se rompe cuando lo mueves a una columna estrecha. Los componentes usan container queries.

**Una container query sin contenedor.** Una regla `@container` no se aplica nunca si ningún antepasado declara `container-type: inline-size`. El componente parece no reaccionar, y el error no aparece en ningún sitio.

**El contenedor que se colapsa.** `container-type: inline-size` hace que el navegador ignore el contenido al calcular el ancho del contenedor. En un elemento que toma su ancho de su contenido, como un hijo flex sin ancho o un `inline-block`, el contenedor se reduce a cero y el contenido se desborda. El contenedor debe tener un ancho que venga de fuera: un bloque normal, o un elemento flex con `flex: 1`.

**Un punto de corte elegido a ojo.** `@media (max-width: 767px)` funciona, pero es un punto de corte que no está en `docs/breakpoint.md`. Cuando los puntos de corte cambien, nadie lo encontrará.

**Texto en `px`.** Un `font-size: 14px` escrito en un componente no crece con el tamaño de fuente que elige el usuario. En las pruebas con zoom todo parece correcto, porque el zoom también amplía los `px`: para ver el error hace falta el paso 1 de la sección "Pruébalo".

**Una altura fija del botón.** `height: 44px` corta el texto cuando se parte en dos líneas. El botón tiene `min-height`, y crece.

**Desplazamiento oculto.** `overflow-x: hidden` en la página quita la barra de desplazamiento, no el problema: el contenido que pasa del borde se vuelve inalcanzable.

## Preguntas de repaso

Comprueba el resultado con esta lista, en tres anchos: 320 px, 768 px y 1280 px.

- [ ] A 320 px no hay desplazamiento horizontal, salvo en la tabla dentro de `.table-wrap`.
- [ ] El texto con el zoom del navegador al 200 % no trunca ni superpone elementos.
- [ ] El menú se alcanza con el teclado en todos los anchos, y el botón `Menu` anuncia si está abierto.
- [ ] El foco visible se mantiene en botones, campos y enlaces en todos los anchos.
- [ ] Ningún componente tiene un `font-size` en `px`, ni un punto de corte escrito fuera de `docs/breakpoint.md`.
- [ ] Los objetivos táctiles miden al menos 24 px, y los botones principales 44 px.
- [ ] La cuadrícula de tarjetas tiene una sola columna a 320 px, y más columnas a 1280 px.

Para la prueba del zoom basta el navegador: `Ctrl +` hasta el 200 % o el 400 %, o la ventana estrechada a 320 px. Para la prueba del menú, intenta usarlo solo con Tab e Intro.

## Ejercicio

Toma la tarjeta del capítulo 3 y ponla en dos contenedores: una columna lateral de 16 rem y un área de 40 rem. Escribe la container query que la hace pasar de una columna a dos. Después intenta hacerlo con una media query y anota la diferencia: ¿cuál de los dos fragmentos de código funciona si la tarjeta se mueve a otra página?

Después pon el formulario del capítulo 3 (la sección "Juntar los componentes: un formulario") y la tarjeta en un archivo tuyo, y compruébalos con el zoom al 200 %. Anota cada punto en el que el texto se corta o se superpone.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *Container queries* (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/CSS/Guides/Containment/Container_queries`.
- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
