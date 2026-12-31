<!--
Nivel: intermedio
Dependencias: capítulos 2, 6 y 9
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 14: temas y multimarca

**Nivel: intermedio.** Al final del capítulo sabrás añadir un tema oscuro y varias marcas cambiando los valores de los roles semánticos, sin tocar los componentes.

El capítulo 2 separó los tokens primitivos de los tokens semánticos con una promesa: cambiar el aspecto sin tocar los componentes. Hasta aquí la promesa no se ha puesto a prueba. Todos los componentes leen un único conjunto de valores, el claro. Este capítulo la pone a prueba de dos formas: el mismo sistema de diseño muestra un tema oscuro, y da estilo a varias marcas de la misma empresa.

Si la promesa se cumple, el trabajo se nota en pocos sitios. Los componentes de los capítulos 8 y 12 no cambian ni una línea. Cambian los valores de los roles semánticos, y el resto los sigue. Si en cambio algo se rompe, el problema casi siempre es un componente que contenía un color fijo: la sección "Errores comunes" dice cómo reconocerlo.

Versión del sistema de diseño: `design-system/chapter-14/`.

## Qué es un tema

Un tema es un conjunto de valores distintos para los mismos tokens semánticos. El tema claro asigna el blanco a `semantic.color.surface.default`; el tema oscuro le asigna un azul casi negro. El nombre del rol no cambia, y tampoco el componente que lo usa: el botón secundario sigue diciendo `background-color: var(--color-surface-default)`, y el navegador elige el valor según el tema activo.

Tres ejes independientes deciden el aspecto de una pantalla:

- el **tema**, claro u oscuro, que cambia colores y superficies;
- la **marca**, que cambia el color de la acción principal y del foco y, si la marca lo pide, también las fuentes y los radios;
- la **densidad**, cómoda o compacta, que cambia el espaciado.

Cada uno se puede combinar con los demás: una marca en el tema oscuro y en densidad compacta es una combinación válida. El componente no necesita saber qué combinación está usando.

![Tres recuadros, uno por eje (tema, marca, densidad), con flechas que bajan hasta un único componente: el botón, el campo de texto y la tabla siguen siendo los mismos](images/14-01-three-axes-theme-brand-density.svg)

*Figura 14.1: tres ejes independientes, tema, marca y densidad. El componente es el mismo en cada combinación: cambian los tokens que lee.*

En este capítulo, la densidad es el tercer eje solo de palabra. El repositorio no la implementa: la sección sobre la densidad explica por qué necesitaría un token nuevo, y por qué no lo añadimos sin preguntar.

## El tema oscuro

Invertir los colores no basta. Un tema invertido mecánicamente, con el blanco convertido en negro y el negro en blanco, suele quedar mal: las sombras, donde las hay, desaparecen, los bordes quedan demasiado fuertes o demasiado débiles, el estado de error pierde contraste y el color de marca cambia de tono sin motivo. El tema oscuro hay que diseñarlo, valor por valor.

El método es el mismo que en el capítulo 2: cada valor viene de un rol. Para el tema oscuro, lo que importa es la lista de roles que cambian, no de colores que cambian.

### Qué roles cambian

En el repositorio, el tema oscuro cambia ocho de los quince roles de `semantic`. Los demás siguen igual. Dos roles de borde (`border.input` y `border.danger`) tienen el mismo valor en los dos temas, pero también se declaran en el tema oscuro: así su contraste sobre el fondo oscuro queda escrito y comprobado, no se da por supuesto.

| Rol | Tema claro | Tema oscuro |
| --- | --- | --- |
| `surface.default` | blanco | neutral 900 |
| `surface.subtle` | neutral 100 | neutral 800 |
| `text.default` | neutral 900 | neutral 50 |
| `text.secondary` | neutral 700 | neutral 100 |
| `text.muted` | neutral 500 | neutral 300 |
| `text.danger` | danger 700 | danger 400 |
| `border.default` | neutral 300 | neutral 700 |
| `border.input` | neutral 500 | neutral 500 |
| `border.danger` | danger 600 | danger 600 |
| `focus` | brand 700 | neutral 50 |

*Tabla 14.1: los roles semánticos que cambian en el tema oscuro.*

Lo que sigue igual: la acción principal (`action.primary`, `action.danger` y sus estados al pasar el ratón), `text.onAction`, y el espaciado, los radios y las fuentes. El botón primario sobre el tema oscuro es el mismo verde petróleo, con el mismo texto blanco, que da 5,8:1 sobre el verde petróleo.

Hay un límite, y hay que decirlo. La forma del botón primario sobre el fondo oscuro da 3,06:1, justo por encima del umbral de 3:1; al pasar el ratón baja a 2,3:1. El botón sigue siendo reconocible porque tiene un texto legible, y la comprobación automática no lo señala. Un tema oscuro más cuidado tendría un verde más claro para `action.primary`: sería un primitivo nuevo, que habría que proponer.

Un segundo límite, en cambio, se corrigió, y vale la pena contar cómo. La primera versión del tema oscuro asignaba neutral 700 a `surface.subtle`, el mismo valor que `border.default`. El panel Accessibility no señalaba nada, pero un cálculo par por par mostró dos defectos:

- donde un borde quedaba sobre una superficie sutil, el borde desaparecía: en los chips del combo box, en el campo deshabilitado, en el botón secundario al pasar el ratón;
- el campo de solo lectura, que tiene el fondo `surface.subtle` y el borde `border.input`, daba 2,2:1, por debajo del 3:1 que se exige al borde de un campo. Es un campo activo, que recibe el foco; en el tema claro el mismo par da 4,3:1.

La causa era una sola: faltaba un escalón entre neutral 700 y neutral 900. Con los primitivos existentes, la única opción era aclarar todos los bordes, incluso donde ya estaban bien, así que la corrección fue un primitivo nuevo, `color.neutral.800`, propuesto y aprobado como pide `CLAUDE.md`, y asignado a `surface.subtle` en el tema oscuro. Ahora el borde del campo de solo lectura da 3,07:1, y `border.default` se distingue del fondo sutil. El componente `Input` no cambió: es la regla de este capítulo aplicada a nosotros mismos, un rol que no pasa se corrige en el tema.

La corrección tiene un precio. Neutral 800 está más cerca del fondo que 700: la superficie sutil se distingue menos de la página, 1,2:1 frente a 1,7. El hover del botón secundario y la opción activa del combo box son por tanto menos evidentes; la opción activa sigue siendo reconocible gracias a la barra lateral en el color del foco. Y 3,07 es un margen estrecho, como el del botón primario.

Por último, está el botón de peligro al pasar el ratón: 2,8:1 frente al fondo oscuro. Como el primario, se apoya en su texto.

La jerarquía de los textos también se aplana. En el tema claro los tres textos dan 18, 10 y 4,8:1 sobre el fondo; en el tema oscuro 17, 16 y 12. Todos pasan, pero el texto secundario y el texto principal ya casi no se distinguen: otra señal de que la escala neutral se diseñó para el tema claro.

No hizo falta ningún rol nuevo. Los quince roles existentes bastan también para el tema oscuro: lo que hizo falta fueron dos primitivos más, `color.danger.400` y `color.neutral.800`.

El componente `Input` muestra bien la diferencia: el código es el mismo, cambian los valores que lee.

![Dos paneles uno al lado del otro con el mismo botón primario y el mismo campo de texto: a la izquierda el tema claro, a la derecha el tema oscuro. Debajo, tres roles con sus valores en los dos temas: superficie, texto principal y foco](images/14-02-same-component-two-themes.svg)

*Figura 14.2: el mismo botón y el mismo campo en los dos temas. El código no cambia; cambian los valores de superficie, texto y foco.*

### El contraste se comprueba por tema

El contraste del capítulo 2 es una propiedad de un par de colores, no de un color. El mismo rojo que pasa sobre un fondo blanco puede no pasar sobre uno oscuro. Por eso la comprobación se repite para cada tema, y para cada par que usa el componente.

El caso más instructivo es el texto de error. El rojo `danger 600`, usado para el borde, da 3,7:1 sobre el fondo oscuro: suficiente para un borde, que debe llegar a 3:1, pero no para un texto, que debe llegar a 4,5:1. El rojo más claro `danger 400` da 6,5:1. Por eso el texto de error y el borde de error son dos roles distintos, `text.danger` y `border.danger`: en el tema oscuro el primero toma `danger 400`, el segundo se queda en `danger 600`.

![Tabla de siete pares en el tema oscuro, cada uno con su relación de contraste y el umbral de las WCAG: el texto principal pasa con 17,1:1, el rojo del borde no pasa como texto con 3,7:1, el rojo más claro pasa con 6,5:1](images/14-03-dark-theme-contrast.svg)

*Figura 14.3: siete pares del tema oscuro con su contraste. El rojo del borde no basta para el texto: por eso el texto de error y el borde de error son dos roles.*

La regla práctica cabe en una frase: un rol que no pasa se corrige en el tema, no en el componente. Si `text.danger` no pasa sobre el fondo oscuro, cambias el valor de `text.danger` en el tema oscuro, y el componente `Input` se queda como está.

### Imágenes, figuras e iconos

Un icono cambia con el tema solo si está dibujado con `currentColor` o con un rol: con el color fijo `#0f172a` se vuelve invisible sobre el fondo oscuro. El repositorio no tiene iconos; la regla vale para cuando añadas alguno.

Para fotografías e ilustraciones no hay una regla automática. Una figura con fondo transparente y texto oscuro solo se lee sobre una página clara: o tiene su propio fondo, o existe en dos versiones. Las figuras de este libro tienen un fondo blanco dibujado dentro del archivo, así que siguen siendo legibles aunque la página que las muestra sea oscura.

## Los temas en los tokens

Un tema es una sustitución: dice qué valor toma un rol cuando un tema determinado está activo. El repositorio la escribe en `tokens/tokens.json`, en el grupo `themes`, con la misma forma que los roles de `semantic`:

```json
"themes": {
  "dark": {
    "semantic": {
      "color": {
        "surface": {
          "default": { "$type": "color", "$value": "{color.neutral.900}" }
        }
      }
    }
  }
}
```

El valor es una referencia a un primitivo, como en el capítulo 2: un tema nunca escribe `#0f172a` directamente. Así la regla del capítulo 2 sigue siendo cierta también en el tema oscuro: cambiar un primitivo cambia todos los roles que lo usan, en todos los temas.

Los grupos `themes` y `brands` son una convención de este proyecto, no del estándar DTCG. Una herramienta genérica los leería como tokens normales, con la ruta `themes.dark.semantic.color.surface.default`; solo la build del repositorio sabe que son sustituciones. La vía del estándar es el módulo Resolver, presentado en el apéndice A: primitivos comunes en un archivo, un archivo de roles por tema y un documento que dice cómo combinarlos. Compensa cuando hay muchos temas y marcas y los archivos se multiplican. Aquí hay un tema y una marca, y un único archivo se lee mejor. El precio está declarado: quien lleve estos tokens a otra herramienta tiene que traducir los dos grupos.

### Del archivo a la variable CSS

La build del capítulo 6 se amplió, sin cambiar cómo funciona para los tokens base. Para cada tema y cada marca escribe un bloque CSS con un selector de atributo:

```css
[data-theme="dark"] {
  color-scheme: dark;
  --color-surface-default: var(--color-neutral-900);
  --color-text-default: var(--color-neutral-50);
  /* ... */
}
```

El selector es un atributo, no `:root`. Un tema, por tanto, se aplica a toda la página, pero también a un solo contenedor:

```html
<html data-theme="dark">
  <body class="bg-surface-default text-text-default">...</body>
</html>
```

Las historias usan la segunda opción: cada una está en un contenedor con su propio tema.

El atributo tiene dos límites. El primero: cambia las variables, no pinta nada. El contenedor que lo recibe debe usar `surface.default` como fondo y `text.default` como color del texto, como el `<body>` del ejemplo; sin ellos, los componentes se vuelven oscuros en una página que sigue blanca. El segundo: el tema claro es el valor de partida, y no tiene un bloque que vuelva a poner sus valores; `:root` solo declara `color-scheme: light`, como se verá más adelante. Dentro de un contenedor oscuro no se puede volver al claro. No es un descuido. Una isla clara dentro de un contenedor oscuro rompería el bloque de combinación de tema y marca que se describe más adelante, `[data-theme="dark"] [data-brand]`: ese bloque se aplica a cada marca dentro del contenedor oscuro, también dentro de la isla, y allí pondría un foco casi blanco sobre un fondo blanco. Si un producto pide una isla clara, el camino es un bloque claro explícito y una regla por la que gane el tema del elemento más cercano, con `@scope`: un cambio en la build, que hay que proponer.

El tercer límite afecta al contenido que se muestra por encima de la página. Un portal de React (`createPortal`) monta el contenido al final de `<body>`, fuera del contenedor que lleva `data-theme`: una ventana abierta desde una sección oscura aparecería clara. Por eso la aplicación pone el tema en `<html>`, que lo contiene todo. Un `<dialog>` abierto con `showModal()`, o un elemento con el atributo `popover`, se muestra por encima de la página sin moverse en el DOM: el navegador lo dibuja en la *top layer* como si fuera hermano de la raíz del documento, pero el elemento se queda donde está, y sigue heredando las variables del tema de su contenedor (verificado en diciembre de 2026 en la especificación CSS Positioned Layout 4 y en Chromium). Si de verdad hace falta un portal, hay que montarlo dentro del contenedor del tema, o tiene que copiar sus atributos.

La build también escribe los mismos bloques en `tokens/theme.css`, con los valores finales en lugar de las referencias. Una página que carga solo el CSS de Tailwind, sin `tokens.css`, tiene así el tema oscuro para utilidades como `bg-surface-default`.

La build comprueba los temas igual que comprueba los tokens base. `tokens/validate.mjs` verifica que cada sustitución:

- afecte a un rol que existe en `semantic`;
- tenga el mismo tipo que el rol;
- apunte a un primitivo existente, y no a un valor fijo ni a otro rol;
- si es un tema, declare si es claro u oscuro (la sección sobre `color-scheme` explica por qué).

Un tema que escribe `#0f172a` en lugar de `{color.neutral.900}` no pasa la validación: el valor fijo escaparía a la regla de los primitivos, y ninguna comprobación de contraste lo vería.

Tampoco pasa un tema que apunta a otro rol, por ejemplo `surface.default` con el valor `{semantic.color.text.default}`. La referencia existe y tiene el tipo correcto, pero el rol al que apunta puede a su vez cambiar con el tema o la marca, y el valor final dependería del orden de los bloques. Un tema elige primitivos, que nunca cambian.

![Cuatro pasos de izquierda a derecha: los primitivos con los valores fijos, los roles semánticos, el bloque del tema que sustituye solo los roles que cambian, y el componente que lee el rol sin saber qué tema está activo](images/14-04-cascade-primitives-roles-theme.svg)

*Figura 14.4: del primitivo al componente. El bloque del tema sustituye solo los roles que cambian; el componente lee el rol y no sabe qué tema está activo.*

## Los temas en CSS

Un tema hay que elegirlo de alguna manera. Hay tres formas, y el repositorio usa solo una.

**`prefers-color-scheme`** sigue la preferencia del sistema operativo. Es el punto de partida correcto, pero por sí solo no permite elegir: quien tiene el sistema en claro pero quiere la aplicación oscura no tiene forma de decirlo.

**`light-dark()`** es una función CSS que elige entre dos valores según la propiedad `color-scheme` del elemento. La build podría escribir cada rol como `light-dark(light, dark)`, en un único bloque. Funciona para dos temas y solo para los colores: un tercer tema, como el de alto contraste, o una marca no caben.

**El atributo `data-theme`** es la vía del repositorio. El tema es un valor que la aplicación establece, y el CSS lo lee con un selector. Esto permite la elección del usuario, y permite a las historias fijar un tema para cada una.

### `color-scheme` y los controles nativos

La propiedad `color-scheme: dark` en el bloque del tema no cambia los colores del sistema de diseño: le dice al navegador que los controles nativos, como las barras de desplazamiento y los campos que el sistema no dibuja, deben usar la versión oscura. Sin esta línea, aparece una barra de desplazamiento blanca en una página negra.

El valor no es el nombre del tema. `color-scheme` solo acepta `light` y `dark`, y un tema puede llamarse `high-contrast` o `night`. Por eso cada tema lo declara en el archivo de tokens, con la propiedad `$extensions`, que el estándar DTCG reserva para los datos propios de una herramienta:

```json
"dark": {
  "$extensions": { "design-system-ai.color-scheme": "dark" },
  "semantic": { "...": "..." }
}
```

La build copia ese valor en el bloque CSS, y la validación rechaza un tema que no lo declara. Sin esta regla, un tema `high-contrast` produciría `color-scheme: high-contrast`, una línea que el navegador ignora sin decir nada.

El tema de partida también declara el suyo: la build escribe `color-scheme: light` en `:root`, antes de los bloques de los temas, que lo sustituyen porque vienen después en el archivo. La línea importa cuando la página le dice al navegador que admite dos temas, como en el script de la sección siguiente. Sin ella, con un sistema operativo oscuro y la elección "claro" guardada, la página tendría los colores claros del sistema de diseño y barras de desplazamiento y controles nativos oscuros.

El nombre de la clave sigue una recomendación del estándar DTCG: las claves de `$extensions` deberían usar la notación de dominio inverso, como los nombres de los paquetes de Java, para no chocar con las de otras herramientas. Un sistema de empresa usaría su propio dominio, por ejemplo `com.company.color-scheme`; este proyecto, que no lo tiene, usa su nombre como prefijo.

### La elección del usuario

El sistema de diseño no guarda la elección, y la aplicación de ejemplo no tiene un selector de tema: el tema se prueba en el catálogo. Una aplicación real parte de la preferencia del sistema, guarda la elección del usuario, por ejemplo en `localStorage`, y la vuelve a poner como atributo al cargar. Esto requiere JavaScript: el CSS no puede escribir un atributo.

El riesgo es un destello: la página aparece clara durante una fracción de segundo y luego se vuelve oscura. Se evita poniendo el atributo antes de que se dibuje el cuerpo de la página, con un pequeño script en el `<head>`:

```html
<meta name="color-scheme" content="light dark">
<script>
  (function () {
    var allowed = ['light', 'dark'];
    var theme = matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
    try {
      var saved = localStorage.getItem('theme');
      if (allowed.indexOf(saved) !== -1) theme = saved;
    } catch (e) {
      // Blocked storage (private mode, company policies): the system theme stays.
    }
    document.documentElement.setAttribute('data-theme', theme);
  })();
</script>
```

Cada línea tiene un motivo. El `meta` le dice al navegador, incluso antes del CSS, que la página tiene dos temas: el fondo inicial sigue al sistema en lugar de quedarse blanco. En cuanto están el atributo y el CSS, decide la línea `color-scheme` del tema elegido, también la del tema claro en `:root`: así las barras de desplazamiento y los controles nativos siguen la elección del usuario, no la del sistema. La función que se ejecuta de inmediato no deja nombres globales. `localStorage` puede lanzar un error, y sin `try` el script se pararía, dejando la página clara. La lista de valores permitidos descarta un valor antiguo o escrito a mano. Y la preferencia del sistema es el valor de reserva cuando no hay una elección guardada. La aplicación del apéndice C usa este patrón, con la clave y el JSON de sus preferencias (paso C12).

Tres casos quedan fuera de este patrón. Con varias pestañas abiertas, una elección hecha en una no llega a las otras hasta que se recargan: les llega el evento `storage`. Con el renderizado en el servidor, el tema se lee de una cookie, y el servidor escribe el atributo directamente en el HTML. Con una Content Security Policy estricta, un script en línea no se ejecuta sin un `nonce` o su hash en la política.

### Las preferencias del sistema

El tema oscuro no es la única preferencia que el sistema operativo pasa a la página. Tres media queries importan para un sistema de diseño:

- **`forced-colors: active`**: el contraste alto de Windows sustituye los colores de la página por los del usuario. No es un tema que diseñar: es una comprobación que superar, con señales hechas de bordes y no de fondos (capítulo 3, recuadro "Límites conocidos").
- **`prefers-contrast: more`**: el usuario pide más contraste. Es la puerta de entrada natural a un tema de alto contraste, que el sistema no tiene (las preguntas frecuentes lo tratan): el tema se activaría con esta preferencia como el tema oscuro con `prefers-color-scheme`.
- **`prefers-reduced-motion: reduce`**: el usuario pide menos movimiento. Hoy ningún componente está animado: no hay `transition`, `animation` ni `@keyframes` en el CSS de los componentes. Por eso `CLAUDE.md` tiene una regla para el futuro: una animación o una transición nueva respeta `prefers-reduced-motion`.

### Tailwind y la variante `dark:`

Si los tokens cambian solos, ¿sigue haciendo falta `dark:`? No, y por eso el tema se escribe en los tokens y no en las clases. Una utilidad como `bg-surface-default` lee `--color-surface-default` en el momento de dibujar, así que cambia con el tema sin una segunda clase.

La variante `dark:` volvería a llevar la elección del tema a cada página, clase por clase: cada elemento tendría que repetir dos valores, y un tercer tema necesitaría una tercera variante. Hay además un riesgo técnico. Por defecto, en Tailwind `dark:` sigue la preferencia del sistema operativo, no el atributo `data-theme`: una página podría tener la mitad de sus colores elegidos por el usuario y la mitad por el sistema. Se puede atar `dark:` al atributo, con `@custom-variant`, pero el primer problema sigue ahí. La comprobación `npm run lint:css` tiene por tanto una regla más: una clase con la variante `dark:` es un error, aunque la utilidad exista.

## Más marcas

Una marca es una identidad distinta para un producto de la misma empresa, o para un cliente que usa el sistema de diseño como marca blanca. Lo que cambia entre dos marcas depende del contrato que la empresa tiene con sus productos. Normalmente cambian:

- los colores de la marca, en particular la acción principal;
- la fuente, si la marca tiene su propia tipografía;
- los radios, si la marca es más suave o más angulosa.

Lo que no cambia:

- el espaciado, que es una cuestión de legibilidad y de objetivos táctiles (capítulo 5);
- el comportamiento de los componentes: teclado, foco, mensajes de error;
- las comprobaciones de contraste, que siguen siendo las del tema.

El repositorio muestra la forma más sencilla: una marca, `brand-2`, que sustituye tres roles: la acción principal, su hover y el contorno del foco. Los colores de la marca están en dos primitivos nuevos, `color.brand2.600` y `color.brand2.700`, y el grupo `brands` los vincula a los roles. En un proyecto real el grupo tiene el nombre de la marca, no un número.

```json
"brands": {
  "brand-2": {
    "semantic": {
      "color": {
        "action": {
          "primary": { "$type": "color", "$value": "{color.brand2.600}" },
          "primaryHover": { "$type": "color", "$value": "{color.brand2.700}" }
        },
        "focus": { "$type": "color", "$value": "{color.brand2.700}" }
      }
    }
  }
}
```

La build escribe la marca como un bloque `[data-brand="brand-2"]`. El selector es un atributo, como para el tema: un contenedor puede tener una marca distinta del resto de la página.

![Dos filas de botones: en la marca predeterminada el botón primario es verde petróleo, en la marca 2 es morado; el secundario y el de peligro siguen igual. A la derecha, los tres roles que sustituye la marca y la lista de lo que no cambia](images/14-05-brand-two-action-and-focus.svg)

*Figura 14.5: la marca 2 sustituye tres roles, acción principal, su hover y foco. Espaciado, fuentes, radios y las demás variantes siguen siendo los del sistema.*

El foco forma parte de la marca porque en el tema claro es un color de marca: sin la sustitución, el producto morado tendría el contorno verde de la primera marca.

La marca también pasa por la comprobación de contraste. El blanco sobre el morado `color.brand2.600` da 7,4:1, así que `text.onAction` no cambia. El morado `color.brand2.700` sobre blanco da 9,6:1, más del 3:1 que se exige al foco.

### Marca y tema juntos

Marca y tema sustituyen los dos `focus`. En el mismo elemento los dos selectores tienen la misma especificidad, y gana el bloque escrito más tarde en el archivo. La build escribe primero las marcas y luego los temas: gana el tema. En el tema oscuro, el foco de la marca 2 sigue siendo, por tanto, casi blanco, porque un morado oscuro no se vería sobre el fondo oscuro. La regla general: una marca propone, el tema tiene la última palabra sobre los roles cuyo contraste ha comprobado.

Sin embargo, el orden en el archivo no basta. En una aplicación el caso más frecuente es otro: el tema en `<html>`, la marca en una sección de la página. Una variable CSS se aplica desde el punto en que se define hacia abajo, y gana el elemento más cercano: dentro de esa sección el foco volvería a ser morado, con 1,9:1 sobre el fondo oscuro, es decir, invisible. Por eso la build escribe un tercer bloque, solo con los roles que sustituyen tanto el tema como la marca:

```css
[data-theme="dark"] [data-brand] {
  --color-focus: var(--color-neutral-50);
}
```

El selector dice "un elemento con una marca, dentro de un tema oscuro": redefine `focus` justo en el elemento de la marca, y tiene dos atributos contra uno, así que gana. Así "gana el tema" es cierto en los tres casos: mismo elemento, marca dentro del tema, tema dentro de la marca. El bloque es generado: si mañana una marca sustituye otro rol que también toca el tema, aparece solo.

El límite del mecanismo es que una marca no puede tener valores distintos por tema. El morado es el mismo en claro y en oscuro, y sobre el fondo oscuro la forma del botón da 2,4:1, y 1,85:1 al pasar el ratón: se apoya en su texto, como el verde. Estos pares por debajo del umbral no se esconden: son la lista de límites conocidos de `tokens/contrast.mjs` (capítulo 17), cada uno con su mínimo, y una deuda declarada del sistema (capítulo 18). Una marca con colores oscuros propios necesita una entrada para cada par de marca y tema. Con muchas marcas, este es el punto en el que el Resolver compensa.

### Cuando una marca pide una excepción

Tarde o temprano una marca pedirá un componente que no existe en el sistema de diseño, o un color que no es un rol. La respuesta no es añadir una excepción para esa marca. Hay tres preguntas que hacerse:

1. ¿La necesidad existe también para las demás marcas? Si es así, es un rol nuevo, y se añade a todas.
2. ¿La necesidad cambia el comportamiento, o solo el aspecto? Si cambia el comportamiento, es un componente nuevo o una variante nueva, que se discute con quien mantiene el sistema de diseño, no una excepción.
3. ¿El valor es un primitivo nuevo? Entonces se propone como token, como dice `CLAUDE.md`, antes de que entre en el archivo.

Un no razonado es una respuesta válida. Un sí se da cuando la necesidad es del mismo tipo que las demás, y la excepción se convierte en un rol.

> **Cuando hace falta un tercer nivel.** El sistema tiene dos niveles de tokens, primitivos y semánticos (capítulo 2). Muchos sistemas grandes tienen un tercero, los tokens de componente, como `button.primary.background`. Hace falta cuando aparecen estas señales:
>
> - una marca quiere cambiar un componente sin cambiar el rol compartido: el botón morado, pero los enlaces en el color anterior;
> - dos equipos sobrescriben el mismo componente de formas distintas;
> - un rol lo usa un solo componente, y por tanto ya es un token de componente con otro nombre.
>
> La decisión la toma quien es propietario del sistema, como en el capítulo 18, no quien tiene el problema. Y la regla es la misma que para los temas: un token de componente apunta siempre a un token semántico, nunca a un primitivo ni a un valor fijo, así el tema y el contraste siguen funcionando.

## La densidad

La densidad es el tercer eje, y en este capítulo se queda en propuesta. Una aplicación empresarial muestra muchos datos, y una tabla cómoda muestra demasiado pocas filas para quien tiene que leer cientos. Un modo compacto reduce el espaciado, y con él la altura de filas y campos.

La restricción es la altura mínima de los objetivos táctiles, fijada en el capítulo 5. El token `target.min` (2,75 rem, es decir, 44 px) no se reduce en el modo compacto: un botón más pequeño ya no se podría pulsar en una pantalla táctil. Así que la densidad cambia el espaciado, pero no la altura mínima de los controles.

Para añadirla haría falta el mismo mecanismo que el tema, aplicado al espaciado: un grupo `densities` en el archivo de tokens y un bloque `[data-density="compact"]` que asigne valores más pequeños a las variables que los componentes ya leen, como `--space-md`. El componente sigue escribiendo `var(--space-md)` y no sabe en qué densidad está. Los valores compactos serían primitivos nuevos, por ejemplo `space.compact.sm` y `space.compact.md`, usados solo por el bloque de densidad, como `color.brand2.600` lo usa solo la marca. Un componente que leyera `--space-compact-md` directamente tendría que conocer la densidad: ese es el error que hay que evitar.

No los añadimos: son tokens nuevos, y `CLAUDE.md` pide que se propongan primero. También habría que ampliar la validación, porque hoy acepta sustituciones solo dentro de `semantic`, mientras que los valores de espaciado son primitivos. La propuesta es el resultado de esta sección; el ejercicio te pide escribirla.

## Los temas en el catálogo

El tema se comprueba en dos niveles: la build de los tokens, que valida las sustituciones, y el catálogo de Storybook, que las muestra.

Junto a los selectores Language, Format y Time zone de los capítulos 10, 11 y 13, Storybook tiene dos selectores nuevos en la barra de herramientas: **Theme** (Light o Dark) y **Brand** (Default o Brand 2). Son dos `globalTypes` en `.storybook/preview.tsx`, y un decorador los convierte en atributos sobre el contenedor de cada historia:

```tsx
const themeDecorator: Decorator = (Story, context) => {
  const theme = context.parameters.theme ?? context.globals.theme;
  const brand = context.parameters.brand ?? context.globals.brand;
  return (
    <div
      data-theme={theme === 'dark' ? 'dark' : undefined}
      data-brand={brand === 'brand-2' ? 'brand-2' : undefined}
      className="bg-surface-default text-text-default p-md"
    >
      <Story />
    </div>
  );
};
```

El contenedor hace las dos cosas descritas antes: lleva los atributos y pinta el fondo con `surface.default`. No hay ningún `if` que elija un color: el decorador escribe un atributo, y el CSS hace el resto.

El selector de la barra de herramientas se aplica a todas las historias. Una historia puede fijar su propio tema con `parameters`, que gana sobre la barra de herramientas:

```tsx
export const DarkTheme: Story = { parameters: { theme: 'dark' } };
```

Así una historia oscura sigue siendo oscura aunque la barra de herramientas esté en Light, y la comprobación de accesibilidad siempre la verifica en su propio tema.

El decorador del tema trabaja junto con el decorador del idioma: uno envuelve al otro, y ninguno sabe del otro. Las historias de tema de `Button` y de `Input` toman sus textos de las claves, como pide la regla 12, así que cada tema se puede ver en cada idioma. Las historias de `Card`, `Grid`, `Table` y `ComboBox` todavía tienen sus textos escritos en inglés en el código, como sus historias del capítulo 10: se quedan en inglés sea cual sea el idioma que elijas.

Cada componente tiene al menos una historia en el tema oscuro:

- `Button/VariantsLightTheme` y `Button/VariantsDarkTheme`: las tres variantes y el estado deshabilitado;
- `Button/PrimaryBrandTwo` y `Button/VariantsBrandTwoDarkTheme`: la segunda marca, sola y junto con el tema oscuro;
- `Input/StatesLightTheme` e `Input/StatesDarkTheme`: predeterminado, con texto de ayuda, con error, deshabilitado y de solo lectura;
- `Card/DarkTheme`, `Grid/DarkTheme` y `Table/DarkTheme`;
- `ComboBox/OpenListDarkTheme`, `ComboBox/SingleErrorDarkTheme` y `ComboBox/MultipleDarkTheme`: la lista abierta es el estado más arriesgado, porque la lista queda por encima del fondo y tiene una opción activa;
- `DateText/InstantDarkTheme`: `DateText` no tiene colores propios y hereda el color del texto de su contenedor. La historia verifica justo esto: la fecha y el nombre de la zona horaria son claros sobre el fondo oscuro sin una línea de CSS.

Ninguno de los siete componentes se modificó para estas historias. Todas las historias del catálogo, antiguas y nuevas, pasan la comprobación de accesibilidad sin violaciones.

La comprobación automática tiene límites, y en el tema oscuro pesan más. No mide el contraste de los estados que la historia no muestra, como el hover y el foco, y no juzga la forma de un botón frente al fondo. Las cifras de este capítulo para esos casos vienen de un cálculo aparte, no del panel.

### Cuántas combinaciones

Dos temas, dos marcas y dos densidades dan ocho combinaciones para cada historia. Con los cinco idiomas del capítulo 10 se convierten en cuarenta, y con las seis regiones de formato del capítulo 11 en doscientas cuarenta, sin contar las zonas horarias. El catálogo tiene unas cincuenta historias: unas doce mil pantallas, y cada eje nuevo multiplica la cuenta. No hace falta probarlas todas. El criterio: compruebas una combinación cuando cambia un rol que usa el componente.

- El tema oscuro cambia superficies, textos y bordes, que usan todos los componentes: una historia oscura por componente, en los estados más arriesgados.
- La marca 2 cambia `action.primary` y `focus`: basta el botón primario, más una historia con marca y tema juntos para comprobar cuál gana.

La prueba visual, que compara el aspecto a lo largo del tiempo, queda para el capítulo 17.

## Reglas para la IA

`CLAUDE.md` tiene tres reglas nuevas:

- **Regla 13, temas y marcas en los componentes.** En los componentes no aparece ningún color ligado a un tema o a una marca, y no hay condiciones como `if (theme === 'dark')` en el código: el tema es un atributo que lee el CSS. Con Tailwind no se usa la variante `dark:`.
- **Regla 14, temas y marcas en los tokens.** Un tema o una marca sustituye solo roles ya presentes en `semantic`, con referencias a primitivos, y un tema declara si es claro u oscuro. Una marca nueva es una entrada en `brands`, no una copia de los componentes. Si tema y marca sustituyen el mismo rol, gana el tema, también cuando están en elementos distintos.
- **Regla 15, contraste por tema.** Un color cambiado en el tema oscuro se comprueba sobre el fondo oscuro: 4,5:1 para el texto, 3:1 para los bordes de los campos y el foco. Un rol que no pasa se corrige en el tema. La regla también pide calcular los pares que el panel no ve, como un borde sobre `surface.subtle`.

Las dos primeras tienen una comprobación automática: `lint:css` rechaza `dark:`, y `validate.mjs` rechaza un tema con un valor fijo, con una referencia a otro rol, con un rol que no existe o sin un `color-scheme` declarado. La tercera, en este capítulo, no: el contraste de los temas se calcula a mano. El capítulo 17 lo automatiza con `tokens/contrast.mjs`, y la regla 15 del `CLAUDE.md` del final del libro nombra esa comprobación.

En `ai/example-prompts.md` hay un prompt de ejemplo para añadir una marca. Pide al asistente que añada los primitivos y la entrada en `brands`, y que no toque ningún componente. También pide tres contrastes: el blanco sobre el color del botón, el foco sobre blanco y el color del botón sobre el fondo oscuro, que para la marca 2 es el punto débil. La regla de no inventar tokens es la de siempre: el prompt pide que los primitivos se propongan antes de escribirlos.

## El repositorio después de este capítulo

La versión activa del sistema de diseño es `design-system/chapter-14/`. Parte de la versión del capítulo 13: ya tiene los textos por clave del capítulo 10, los formatos del usuario del capítulo 11, las fechas del capítulo 12 y las zonas horarias del capítulo 13, con sus comprobaciones.

Respecto al capítulo 13, cambian:

- `tokens/tokens.json`: cuatro primitivos nuevos (`color.danger.400`, `color.neutral.800`, `color.brand2.600` y `color.brand2.700`), los grupos `themes` y `brands`, la `$description` que los explica y el `color-scheme` declarado por el tema;
- `tokens/lib.mjs`, `tokens/build.mjs`, `tokens/validate.mjs`: lectura, generación y validación de temas y marcas;
- `tokens/tokens.css` y `tokens/theme.css`: `color-scheme: light` en `:root` para el tema de partida, luego los bloques `[data-brand="brand-2"]`, `[data-theme="dark"]` y `[data-theme="dark"] [data-brand]`, en este orden, generados y no editados a mano; también se regenera `tokens/tokens.ts`, con los primitivos nuevos;
- `.storybook/preview.tsx`: los selectores Theme y Brand en la barra de herramientas, junto a Language, Format y Time zone, y el decorador que aplica los atributos;
- `styles/app.css`: también lee `.storybook/`, para que se generen las clases del contenedor;
- `styles/lint.mjs`: la regla que rechaza la variante `dark:`;
- `src/ui/*.stories.tsx`: las historias del tema oscuro para los siete componentes, `DateText` incluido, y las historias de la marca 2 para `Button`;
- `docs/usage-rules.md` y los archivos `README.md` de `button` e `input`: la sección sobre temas y marcas;
- `package.json`: el nombre y la versión del capítulo.

Fuera de la carpeta cambian: `CLAUDE.md` (versión activa y reglas 13, 14 y 15), `ai/example-prompts.md` (el prompt para una marca nueva, y el prompt de traducción, que ahora apunta al glosario) y los índices de los dos `README.md`.

El CSS de `components/` y los componentes React de `src/ui/` no cambian. Esta es la comprobación más importante del capítulo: si un componente tiene que cambiar por el tema, el problema está en el componente, no en el tema.

La carpeta `design-system/chapter-13/` no cambia: sigue siendo la versión histórica.

## Pruébalo

1. Entra en la carpeta del sistema de diseño e instala las dependencias, si no lo has hecho ya:

   ```bash
   cd design-system/chapter-14
   npm ci
   ```

2. Comprueba los tokens y los archivos generados:

   ```bash
   npm run check:tokens
   ```

   El comando debe decir que los tokens son válidos y que los archivos generados están al día. Si editas `tokens.json` sin regenerar, `check:tokens` lo señala.

3. Arranca el catálogo:

   ```bash
   npm run storybook
   ```

4. Abre `Components/Input` y elige la historia **States Dark Theme**. El campo con error muestra el mensaje en rojo claro. En el panel Accessibility, la pestaña Violations debe indicar cero violaciones.

5. En la barra de herramientas, elige **Theme: Dark** y abre una historia que no fije el tema, por ejemplo `Components/Button` > **Primary**. El botón sigue siendo verde petróleo y el fondo se vuelve oscuro. Después elige **Brand: Brand 2**: el botón se vuelve morado.

6. Abre `Components/ComboBox` > **Open List Dark Theme**: la lista se abre sola, y la opción activa se distingue de las demás.

7. Ejecuta la comprobación completa:

   ```bash
   npm run check
   ```

   La comprobación debe terminar sin errores, build de Storybook incluida.

## Preguntas frecuentes

**¿Necesito un tema oscuro para cada marca?**
No, siempre que la marca acepte los mismos colores en los dos temas: la marca 2 usa el tema oscuro del sistema de diseño tal cual. Si una marca pide colores distintos en el tema oscuro, el mecanismo de este capítulo no basta, porque una entrada de `brands` se aplica a todos los temas. Hace falta una entrada para cada par de marca y tema, o el Resolver.

**¿El tema oscuro se escribe a mano, o lo genera el sistema de diseño?**
Se escribe a mano: un tema decide qué roles cambian y con qué primitivos, y la elección es de quien diseña. La build genera el CSS a partir de esa elección, y la comprobación de contraste dice si es buena.

**¿Por qué el tema es un atributo y no una clase `.dark-theme`?**
Por la misma razón por la que el componente no conoce el tema: un atributo en un contenedor se aplica a todo lo que hay dentro, y el mismo selector funciona para la página entera y para una historia.

**¿Puedo usar `prefers-color-scheme` junto con los temas?**
Sí, y es el comportamiento recomendado: la preferencia del sistema es el valor de partida, y la elección del usuario la sustituye. Hace falta un script que lea las dos y escriba `data-theme`, como el de la sección "La elección del usuario". El sistema de diseño no lo incluye; la aplicación del apéndice C, sí.

**¿Necesito un tema de alto contraste?**
Es un tema como los demás: un conjunto de sustituciones de los roles. Declara en `$extensions` si parte del claro o del oscuro, y hay que comprobarlo como el tema oscuro, con el contraste más alto que exija el caso de uso. No se incluye en este capítulo.

## Resumen

Un tema es un conjunto de valores para los mismos roles semánticos. El tema oscuro cambia ocho roles, y cada uno se elige con un propósito, no por inversión. El contraste se comprueba por tema y por par, y un rol que no pasa se corrige en el tema. Temas y marcas son sustituciones de los roles escritas en el archivo de tokens, con referencias a primitivos, y la build las convierte en bloques CSS con un selector de atributo. Es una convención del proyecto, no del estándar. Cuando tema y marca tocan el mismo rol, gana el tema, en el mismo elemento o anidados. El componente no sabe qué tema o qué marca está activo: lee un rol, como en los capítulos anteriores, y ninguno de los siete componentes se modificó. Las historias oscuras y los selectores de la barra de herramientas de Storybook hacen visible el resultado, y la comprobación de accesibilidad lo verifica, dentro de sus límites. La densidad se queda en propuesta, porque introduce tokens nuevos, y por eso se propone primero.

## Errores comunes

- **En el tema oscuro, una parte de un componente se queda clara, o desaparece.** Esa parte tiene un color fijo, como `#0f172a`, o usa un primitivo como `--color-neutral-900`: no pasa por un rol, así que el tema no le llega. Busca en el CSS del componente valores que empiecen por `#` y variables que no sean roles, y sustitúyelos por el rol semántico.
- **Los componentes se vuelven oscuros, pero la página sigue blanca.** El atributo cambia las variables, no pinta el fondo. El contenedor con `data-theme` debe tener `surface.default` como fondo y `text.default` como color del texto.
- **Una ventana o un menú aparece claro en una página oscura.** El contenido se monta con un portal al final de `<body>`, fuera del contenedor con `data-theme`. Usa `<dialog>` o `popover`, que se quedan en su sitio en el DOM, o pon el tema en `<html>`.
- **El tema oscuro no se aplica a un contenedor.** El selector es `[data-theme="dark"]`, no `:root`: el atributo va en el contenedor o en uno de sus ancestros, y se aplica a todo lo que hay dentro.
- **En el tema oscuro, el foco de la marca 2 no es morado.** Es intencionado: tema y marca sustituyen los dos `focus`, y gana el tema, aunque la marca esté en un elemento dentro del elemento del tema.
- **`lint:css` rechaza una clase que empieza por `dark:`.** La variante no se usa: escribe la utilidad del rol, como `bg-surface-subtle`, que ya cambia con el tema.
- **El texto de error es ilegible en el tema oscuro.** El rol `text.danger` está usando un rojo demasiado oscuro. El valor correcto es `danger.400`; la comprobación de contraste de la tabla explica por qué.
- **`check:tokens` señala un rol que no existe.** Una entrada de `themes` o de `brands` sustituye un rol que no está en `semantic`, por ejemplo `surface.defualt`. El mensaje da la ruta exacta.
- **La barra de herramientas muestra Dark pero la historia sigue clara.** La historia fija el tema con `parameters.theme`, y el parámetro gana sobre la barra de herramientas. Es intencionado: esa historia documenta un tema concreto. Para probar el selector, abre una historia sin el parámetro.
- **La build dice "the value must be a reference to a primitive".** Un tema escribió un color fijo en lugar de un primitivo. Escribe `{color.neutral.900}`, no `#0f172a`.
- **La validación dice "reference to another role".** Un tema apuntó a un rol de `semantic` en lugar de a un primitivo. Elige el primitivo que ese rol usa en el tema que estás escribiendo.
- **La validación dice que falta `$extensions`.** Un tema nuevo no ha declarado si es claro u oscuro. Añade `"$extensions": { "design-system-ai.color-scheme": "dark" }`, o `"light"`.
- **En el tema oscuro, un borde desaparece sobre una superficie sutil.** Dos roles tomaron el mismo primitivo, como pasaría con `border.default` y `surface.subtle` si los dos usaran `neutral.700`. No lo corrijas en el componente: cambia el valor de uno de los dos roles en el tema, y si ningún primitivo encaja, propón uno nuevo.

## Preguntas de repaso

El capítulo está completo cuando:

- `npm run check:tokens` termina sin errores, con los archivos generados al día;
- `tokens/tokens.json` contiene `themes.dark` y `brands.brand-2`, y cada sustitución apunta a un primitivo;
- `tokens/tokens.css` declara `color-scheme: light` en `:root`, y contiene el bloque `[data-brand="brand-2"]` y, después, los bloques `[data-theme="dark"]` y `[data-theme="dark"] [data-brand]`;
- el selector Theme y el selector Brand aparecen en la barra de herramientas de Storybook;
- cada uno de los siete componentes tiene al menos una historia en el tema oscuro, y ningún archivo CSS de `components/` ni ningún componente de `src/ui/*.tsx` (historias excluidas) ha cambiado respecto al capítulo 13;
- todas las historias muestran cero violaciones en el panel Accessibility;
- una clase con `dark:` hace fallar `npm run lint:css`;
- `npm run check` termina sin errores, build de Storybook incluida.

## Ejercicio

Escribe la propuesta de densidad compacta como si la presentaras a quien mantiene el sistema de diseño, sin añadir tokens. Enumera los primitivos nuevos que harían falta (por ejemplo `space.compact.sm` y `space.compact.md`), qué variables sustituirían en el bloque `[data-density="compact"]` y por qué `target.min` no cambia. Explica también por qué ningún componente debería leer esos primitivos directamente. Después pide la aprobación, como dice la regla de los tokens de `CLAUDE.md`.

Como ejercicio de código, añade la historia `Table/ManyRowsDarkTheme` siguiendo el modelo de `Table/DarkTheme`: fija el tema con `parameters.theme`, usa las cuarenta filas de `ManyRows` y comprueba que el panel Accessibility no indica violaciones. Después intenta romper el tema: en `components/table/table.css` sustituye un rol por un color fijo, mira la historia oscura y vuelve a poner el rol. Por último, escribe una segunda propuesta, sobre el modelo de neutral 800: un verde más claro para `action.primary` en el tema oscuro, con los contrastes que cambiarían para la forma del botón y para el texto blanco.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
