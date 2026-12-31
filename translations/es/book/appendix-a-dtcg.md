<!--
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Apéndice A: el estándar DTCG

Este apéndice explica el formato de los tokens que usa el repositorio, tipo por tipo. No hace falta leerlo para seguir el libro: los capítulos 2 y 3 introducen los conceptos que aquí se profundizan. Es útil cuando tienes que escribir un token nuevo, revisar un archivo generado por la IA o entender un error de una herramienta de transformación.

La fuente es la especificación del Design Tokens Community Group (DTCG), versión 2025.10. El DTCG la publicó el 28 de octubre de 2025 como *Final Community Group Report*, y la propia especificación se declara estable. La aloja el W3C, pero no es un estándar del W3C, como explica el capítulo 2. La dirección es `https://www.designtokens.org/TR/2025.10/`, dividida en tres módulos: el formato (`/format/`), los colores (`/color/`) y el resolver para temas y modos (`/resolver/`). Si una regla de aquí no coincide con la especificación, vale la especificación.

## Resumen de los tipos

| Tipo | Forma del valor | Ejemplo |
|---|---|---|
| `color` | objeto con `colorSpace`, `components` y, opcionales, `alpha` y `hex` | `{ "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588], "hex": "#1f6f78" }` |
| `dimension` | objeto con `value` y `unit` (`px` o `rem`) | `{ "value": 16, "unit": "px" }` |
| `fontFamily` | una cadena o una lista de cadenas | `["system-ui", "sans-serif"]` |
| `fontWeight` | un número de 1 a 1000 o un nombre fijo | `500` o `"medium"` |
| `duration` | objeto con `value` y `unit` (`ms` o `s`) | `{ "value": 200, "unit": "ms" }` |
| `cubicBezier` | cuatro números | `[0.4, 0, 0.2, 1]` |
| `number` | un número sin unidad | `1.5` |
| `strokeStyle`, `border`, `transition`, `shadow`, `gradient`, `typography` | tipos compuestos: un objeto (o una lista) de valores de los otros tipos de esta tabla | consulta "Tipos compuestos" |

*Tabla A.1: los tipos DTCG, con la forma del valor y un ejemplo.*

## El archivo como árbol

Un archivo de tokens es un objeto JSON. Cada nodo es un **grupo**, es decir, un objeto que contiene otros nodos, o un **token**, es decir, un objeto que tiene `$value`.

```json
{
  "color": {
    "brand": {
      "600": {
        "$value": { "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588], "hex": "#1f6f78" },
        "$type": "color"
      }
    }
  }
}
```

La ruta del token es la cadena de nombres: `color.brand.600`. La ruta es también el nombre que se usa en las referencias y, con las transformaciones descritas en el capítulo 2, en el CSS.

![El archivo como árbol: color y brand son grupos sin valor, 600 es un token con $value y $type; a la derecha, la ruta color.brand.600 y las dos reglas sobre $value y los hijos](images/a-01-dtcg-token-tree.svg)

*Figura A.1: el archivo como árbol. Los grupos no tienen valor; el token tiene `$value` y `$type`, y su ruta es el nombre que se usa en las referencias.*

### Reglas sobre los nombres

- Un nombre no puede empezar por `$`: las claves con `$` están reservadas a la especificación.
- Un nombre no puede contener `.`, `{` ni `}`, porque son los caracteres de las referencias. `1.5` como nombre de un token es un error: escríbelo, por ejemplo, como `1-5`.
- Los nombres distinguen entre mayúsculas y minúsculas: `primaryHover` y `primaryhover` son dos tokens distintos. Es válido, pero es una fuente de errores, y algunas herramientas lo señalan.

Estas reglas son las primeras que hay que comprobar en un archivo generado por la IA.

### Grupos y tokens

Un objeto no puede tener a la vez `$value` e hijos: es un error. Si un grupo necesita un valor propio, la especificación prevé el nombre reservado `$root`:

```json
"accent": {
  "$root": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0.121569, 0.435294, 0.470588] } },
  "light": { "$type": "color", "$value": { "colorSpace": "srgb", "components": [0.4, 0.6, 0.62] } }
}
```

Al token propio del grupo te refieres con `{accent.$root}`. Escribir `{accent}` es un error, porque `accent` es un grupo y no un token.

Un grupo también puede heredar los tokens de otro grupo con `$extends`, y luego añadir o sobrescribir solo lo que cambia. `$extends` solo puede apuntar a un grupo, nunca a un token, y las cadenas circulares están prohibidas. En el repositorio no lo usamos.

## Propiedades reservadas

| Propiedad | Dónde | Para qué sirve |
|---|---|---|
| `$value` | token | El valor. Obligatorio. |
| `$type` | token o grupo | El tipo del valor. En un grupo vale para todos los hijos que no lo sobrescriben. |
| `$description` | token o grupo | Texto legible sobre qué es y para qué sirve. |
| `$deprecated` | token o grupo | Marca un token que ya no se debe usar: `true`, o una cadena que explica qué usar en su lugar. `false` dice que no es obsoleto y, en un token, anula el valor heredado del grupo. El valor se mantiene, así las referencias no se rompen. |
| `$extensions` | token o grupo | Datos propios de una herramienta. Las herramientas que no los conocen los ignoran. |
| `$root` | dentro de un grupo | El token propio del grupo. |
| `$extends` | grupo | Hereda los tokens de otro grupo. |
| `$ref` | en lugar de `$value`, o de una parte del valor | Referencia en formato JSON Pointer (consulta "Referencias"). |

*Tabla A.2: las propiedades reservadas del formato DTCG.*

En el repositorio usamos `$value`, `$type` y `$description` y, desde el capítulo 14, `$extensions` para declarar si un tema es claro u oscuro. `$deprecated` está permitido y, desde el capítulo 18, lo leen dos comprobaciones: `tokens/validate.mjs` verifica que valga `true`, `false` o una cadena, que el sustituto indicado exista y que, durante la migración, cada tema y cada marca sustituyan también el nombre antiguo; `tokens/usage.mjs` avisa cuando un componente lo usa. Hoy ningún token está obsoleto. `$root`, `$extends` y `$ref` forman parte del estándar, pero la build del repositorio no los gestiona: `validate.mjs` los rechaza con un mensaje que lo dice, en lugar de saltárselos en silencio.

### Cómo se determina el tipo

El tipo de un token se determina en este orden:

1. si el valor es una referencia, el tipo es el del token al que apunta;
2. si no, vale el `$type` del token, o el del grupo más cercano que lo declara;
3. si no, el token **no es válido**.

La especificación prohíbe a las herramientas adivinar el tipo mirando el valor: `{ "value": 16, "unit": "px" }` sin `$type` no se convierte en una dimensión por deducción.

![El tipo de un token en tres pasos: si el valor es una referencia, el tipo es el del token al que apunta; si no, el $type del token o del grupo; si no, el token no es válido. Debajo, una dimensión sin $type que no se convierte en dimensión](images/a-02-token-type.svg)

*Figura A.2: cómo se determina el tipo de un token, en tres pasos. El tipo nunca se deduce del valor.*

## Referencias

Un valor puede ser una referencia a otro token, escrita como una ruta entre llaves:

```json
"semantic": {
  "color": {
    "action": {
      "primary": {
        "$value": "{color.brand.600}",
        "$type": "color"
      }
    }
  }
}
```

La referencia es un valor a todos los efectos: si cambia `color.brand.600`, cambia también `semantic.color.action.primary`. Una referencia que apunta a un token que no existe es un error, y también lo es una referencia circular. Una herramienta de validación señala ambas.

Las llaves tienen dos límites:

- **Solo apuntan a tokens completos.** `{color.brand.600}` da el color entero; con las llaves no hay forma de tomar solo uno de sus componentes.
- **Ocupan todo el valor.** `"{color.brand.600}"` es válido. La especificación no prevé cadenas que mezclen una referencia con otro texto, como `"rgba({color.brand.600}, 0.5)"` o `"{space.md} + 4px"`: no son referencias, y las herramientas no están obligadas a resolverlas.

Para apuntar a una parte de un valor, la especificación usa un segundo formato, `$ref`, con una ruta JSON Pointer. Aquí un color toma los canales rojo y verde de `color.brand.600`, y cambia solo el azul:

```json
"brand-variant": {
  "$type": "color",
  "$value": {
    "colorSpace": "srgb",
    "components": [
      { "$ref": "#/color/brand/600/$value/components/0" },
      { "$ref": "#/color/brand/600/$value/components/1" },
      0.7
    ]
  }
}
```

El mismo formato puede sustituir también un token completo: `"$ref": "#/color/brand/600/$value"`, escrito en lugar de `$value`, equivale a `"$value": "{color.brand.600}"`.

La figura siguiente compara los dos formatos: las llaves ocupan todo el valor, `$ref` puede apuntar a una parte de él.

![Comparación entre llaves y $ref: "{color.brand.600}" es válido porque ocupa todo el valor, la cadena rgba con llaves dentro no lo es; $ref llega al primer componente del color con una ruta JSON Pointer](images/a-03-braces-vs-ref.svg)

*Figura A.3: las llaves apuntan a un token completo y ocupan todo el valor; `$ref` puede llegar a una parte del valor.*

Las herramientas tienen que admitir ambos formatos. En el repositorio usamos solo las llaves, que son más legibles y bastan para nuestras referencias a tokens completos.

Dentro de un tipo compuesto, cada campo puede ser un valor o una referencia con llaves: una sombra puede tomar el color de `{color.neutral.900}` y el desplazamiento de `{space.xs}`.

## Tipos simples

### `color`

Un color es un objeto con estos campos:

- `colorSpace` (obligatorio): el espacio de color. Además de `"srgb"`, la especificación admite, entre otros, `"display-p3"`, `"oklch"`, `"oklab"`, `"hsl"`, `"lab"` y `"lch"`.
- `components` (obligatorio): una lista de números, uno por canal. En el espacio `srgb` son tres valores entre 0 y 1. Un canal también puede valer `"none"`, como en CSS, cuando no tiene sentido (por ejemplo, el tono de un gris en `oklch`).
- `alpha` (opcional): la transparencia, entre 0 y 1. Si falta, vale 1, es decir, un color opaco.
- `hex` (opcional): la representación hexadecimal de seis cifras. La usamos porque hace legible el archivo, pero tiene que coincidir con los `components`.

Para convertir un hexadecimal en componentes, divide cada par de cifras entre 255:

```js
"1f6f78".match(/../g).map(c => +(parseInt(c, 16) / 255).toFixed(6))
// [0.121569, 0.435294, 0.470588]
```

Un error frecuente: escribir el color como cadena, `"#1f6f78"`. Muchas herramientas lo aceptan por costumbre, pero la especificación define el color solo como objeto.

### `dimension`

Una dimensión es un número con una unidad, que siempre es obligatoria, incluso cuando el número es cero:

```json
"$value": { "value": 16, "unit": "px" }
```

Las únicas unidades permitidas son `px` y `rem`. Nuestro repositorio usa `px` para el espaciado y los radios. Hasta el capítulo 4 los usa también para las fuentes, con un coste: un usuario que aumenta el tamaño de letra predeterminado del navegador no ve crecer los textos fijados en `px`. Por eso el capítulo 5 convierte los tamaños de fuente a `rem` (16 px = 1 rem).

Desde el capítulo 4, en cambio, los tokens de layout (`layout.column.min`, `layout.list.max`) están en `rem`. Ahí el motivo es justo el que acabamos de dar: si el usuario amplía el texto, las columnas y la lista también tienen que ensancharse; si no, el texto más grande no cabe.

Un error frecuente: escribir `"16px"` como cadena. Es el formato de CSS, no el de la especificación.

### `fontFamily`

Una familia de fuentes es una cadena con un solo nombre, o una lista de nombres por orden de preferencia:

```json
"$value": ["Inter", "system-ui", "sans-serif"]
```

Un nombre con espacios se escribe tal cual, sin las comillas de CSS: `"Helvetica Neue"` es un solo elemento de la lista.

### `fontWeight`

Un peso es un número de 1 a 1000, o uno de estos nombres:

| Número | Nombres permitidos |
|---|---|
| 100 | `thin`, `hairline` |
| 200 | `extra-light`, `ultra-light` |
| 300 | `light` |
| 400 | `normal`, `regular`, `book` |
| 500 | `medium` |
| 600 | `semi-bold`, `demi-bold` |
| 700 | `bold` |
| 800 | `extra-bold`, `ultra-bold` |
| 900 | `black`, `heavy` |
| 950 | `extra-black`, `ultra-black` |

*Tabla A.3: nombres permitidos para los pesos de las fuentes.*

Un nombre equivale exactamente a su número. Cualquier otra cadena no es válida, aunque solo cambie una mayúscula (`"Bold"`), y las herramientas tienen que rechazarla. En el repositorio usamos solo números, que se copian al CSS tal cual.

### `number`

Un número sin más, sin unidad. Lo usamos para valores que no son dimensiones, como la altura de línea: `"$value": 1.5`.

### `duration`

Una duración es un número con una unidad, `ms` o `s`:

```json
"$value": { "value": 200, "unit": "ms" }
```

### `cubicBezier`

Una curva de animación es una lista de cuatro números: las coordenadas x e y de los dos puntos de control, `[P1x, P1y, P2x, P2y]`. Los dos valores de x tienen que estar entre 0 y 1; los valores de y pueden ser cualesquiera, incluso fuera de ese intervalo, para obtener un efecto de rebote.

```json
"$value": [0.4, 0, 0.2, 1]
```

Todavía no usamos duraciones ni curvas, porque el repositorio no tiene animaciones. El formato ya está listo para cuando haga falta.

## Tipos compuestos

La especificación define también tipos que agrupan varios valores en un solo token. Cada campo es un valor del tipo indicado o una referencia a un token de ese tipo.

| Tipo | Campos |
|---|---|
| `strokeStyle` | una palabra (`solid`, `dashed`, `dotted`, `double`, `groove`, `ridge`, `outset`, `inset`), o un objeto con `dashArray` (lista de dimensiones) y `lineCap` (`round`, `butt` o `square`) |
| `border` | `color`, `width` (dimensión), `style` (estilo de trazo) |
| `transition` | `duration`, `delay` (duraciones), `timingFunction` (Bézier cúbica) |
| `shadow` | `color`, `offsetX`, `offsetY`, `blur`, `spread` (dimensiones) y, opcional, `inset`. El valor también puede ser una lista de sombras superpuestas. |
| `gradient` | una lista de paradas, cada una con `color` y `position` (un número entre 0 y 1) |
| `typography` | `fontFamily`, `fontSize` (dimensión), `fontWeight`, `letterSpacing` (dimensión), `lineHeight` (número, multiplicador de `fontSize`) |

*Tabla A.4: los tipos compuestos y sus campos.*

Un ejemplo de sombra que usa referencias:

```json
"shadow": {
  "card": {
    "$type": "shadow",
    "$value": {
      "color": "{color.neutral.900}",
      "offsetX": { "value": 0, "unit": "px" },
      "offsetY": "{space.xs}",
      "blur": "{space.sm}",
      "spread": { "value": 0, "unit": "px" }
    }
  }
}
```

El repositorio no usa tipos compuestos: mantenemos cada propiedad como un token aparte. El motivo es práctico: un token simple se reutiliza en varios sitios y se cambia en uno solo. Un token compuesto solo se puede reutilizar entero. Cuando un grupo de valores se usa siempre junto, como los niveles de un título, un token `typography` resulta cómodo.

Cuando escribas un token compuesto, consulta la sección de la especificación de ese tipo antes de escribir los campos: los nombres son precisos, y un campo equivocado puede hacer fallar la transformación sin un mensaje claro.

## Temas y modos: el módulo Resolver

El capítulo 2 explica que un tema oscuro se obtiene cambiando el mapa entre tokens semánticos y tokens primitivos. La especificación 2025.10 tiene un módulo dedicado a describir este mapa: el **Resolver**.

Un archivo resolver, con la extensión `.resolver.json`, no es un archivo de tokens. Dice qué conjuntos de tokens combinar y en qué orden, según uno o varios *modificadores*, como un tema claro u oscuro, o una densidad normal o compacta. Una herramienta lee el resolver, elige los conjuntos adecuados para la combinación pedida y produce los tokens completos para ese contexto.

En el repositorio no lo usamos. El capítulo 14 añade un tema oscuro y una segunda marca con una convención más sencilla, dentro del mismo `tokens.json`: los grupos `themes` y `brands`. Cuando los temas y las marcas son muchos, el Resolver es el formato que conviene usar en lugar de inventarse uno.

## Nombres y tipos de archivo

La especificación recomienda la extensión `.tokens.json` (o `.tokens`) y el tipo de medio `application/design-tokens+json`. Las herramientas tienen que aceptar también el `application/json` normal. El repositorio usa `tokens.json`, que funciona pero no sigue la convención: un nombre como `design.tokens.json` ayudaría a algunas herramientas a reconocer el archivo por sí solas.

## Cómo usa el estándar el repositorio

A partir de la versión `chapter-02/`, el archivo `tokens/tokens.json` sigue estas reglas:

- los colores primitivos son objetos con `colorSpace`, `components` y `hex`;
- las dimensiones son objetos con `value` y `unit`: el espaciado y los radios en `px`, los tokens de layout (desde el capítulo 4) y los tamaños de fuente (desde el capítulo 5) en `rem`;
- los pesos de las fuentes son números;
- los roles semánticos son referencias con llaves, como `"{color.neutral.500}"`;
- cada rol tiene una `$description` que dice dónde se usa.

La versión que hay que usar para el trabajo nuevo es la que indica `CLAUDE.md`.

Hasta el capítulo 5, el archivo `tokens.css` es una copia escrita a mano que hay que mantener sincronizada: si añades un token al JSON, lo añades también al CSS. Desde el capítulo 6 se genera a partir del JSON y ya no se modifica a mano.

## Cómo validar un archivo

Una comprobación mínima, hecha con un script, busca estas cosas:

1. El archivo es JSON válido.
2. Ningún nombre empieza por `$` (salvo las propiedades de la especificación) ni contiene `.`, `{` o `}`.
3. Ningún objeto tiene a la vez `$value` e hijos.
4. Cada token tiene un tipo: propio, heredado del grupo o tomado del token al que apunta.
5. Cada valor tiene la forma de su tipo: un `color` tiene `colorSpace` y `components`, una `dimension` tiene `value` y una `unit` permitida, etcétera.
6. Cada referencia `{...}` apunta a un token que existe, sin ciclos.
7. Donde hay un `hex`, coincide con los `components`.

![Las siete comprobaciones sobre un archivo de tokens, cada una con una casilla para marcar: JSON válido, nombres, estructura de tokens y grupos, tipos, forma de los valores, referencias y hex](images/a-04-seven-token-checks.svg)

*Figura A.4: las siete comprobaciones mínimas sobre un archivo de tokens.*

No necesitas una herramienta compleja: es un script corto, `tokens/validate.mjs`, presentado en el capítulo 6. En el punto 2 el script es más estricto que la especificación: solo acepta las claves `$value`, `$type`, `$description`, `$extensions`, `$deprecated` y `$schema`. Una clave inventada, como `$color`, es una "unknown property"; para `$root`, `$extends` y `$ref` el mensaje dice que la clave "is defined by the standard, but is not supported by this repository". El script comprueba también las reglas del repositorio que el estándar no tiene: los temas y las marcas del capítulo 14, y `$deprecated` como se describe en "Propiedades reservadas".

## Errores comunes

**El valor como cadena.** `"$value": "#1f6f78"` en lugar del objeto color, o `"16px"` en lugar del objeto dimensión. A veces las transformaciones funcionan igualmente, pero el archivo no cumple la especificación y una comprobación lo rechaza.

**El `$type` olvidado.** Si el valor no es una referencia y ningún grupo declara el tipo, el token no es válido. Las herramientas no deben adivinarlo.

**El punto en el nombre.** Un token llamado `1.5` dentro de `space` parece inofensivo, pero el punto rompe la ruta: `{space.1.5}` no apunta a ese token. Usa un guion.

**La referencia a un grupo.** `{color.brand}` no es una referencia válida, porque `brand` es un grupo. Si el grupo necesita un valor propio, usa `$root`.

**La referencia a un token renombrado.** Si renombras `color.brand.600` sin actualizar las referencias, los tokens semánticos no apuntan a nada. Antes de renombrar, busca dónde se usa el token, o marca el nombre antiguo con `$deprecated` hasta que termine la migración.

**Una clave `$` inventada.** `$color` o `$note` no son propiedades de la especificación. Para una nota usa `$description`; para los datos de una herramienta, `$extensions`. En el repositorio, `validate.mjs` la rechaza como propiedad desconocida.

**La referencia dentro de una cadena.** `"rgba({color.brand.600}, 0.5)"` no es una referencia: las llaves tienen que ocupar todo el valor. Si necesitas un color transparente, define un token aparte con el campo `alpha`.

**`hex` y `components` que no coinciden.** Si corriges el hex a mano y olvidas los `components`, herramientas distintas mostrarán colores distintos según el campo que lean. Recalcula siempre los `components` a partir del hex.

## Resumen

- Un token es un objeto con `$value` y un tipo, declarado, heredado o tomado de la referencia. Un grupo es un objeto sin `$value`; si necesita un valor, usa `$root`.
- Los nombres no contienen `.`, `{` ni `}` y no empiezan por `$`.
- Las referencias con llaves apuntan a tokens completos y ocupan todo el valor; para las partes de un valor existe `$ref`.
- Cada tipo tiene una forma precisa: los colores y las dimensiones son objetos, no cadenas CSS.
- Los temas y los modos tienen un módulo propio, el Resolver.
- El formato está pensado para que lo lean herramientas distintas: la especificación, no las costumbres de un proyecto, decide la forma de los datos.
