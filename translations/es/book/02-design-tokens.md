<!--
Nivel: básico
Dependencias: capítulo 1
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 2: tokens de diseño

**Nivel: básico.** Al final del capítulo sabrás definir tokens en el formato DTCG, distinguir los tokens primitivos de los tokens semánticos, darles un nombre y comprobar el contraste de los pares de colores.

El capítulo 1 dijo que los colores, los espaciados y las fuentes tienen que ser datos, no valores dispersos por el código. Este capítulo los define: cómo se escriben, cómo se llaman y cómo se organizan, para que un cambio de marca se haga en un solo sitio.

## Qué es un token

Un token es un valor de diseño con un nombre. El nombre es lo que leen las personas, los componentes y la IA; el valor es lo que cambia cuando cambia la marca.

En el archivo `design-system/chapter-02/tokens/tokens.json`, cada token tiene un valor y un tipo, escritos según un estándar: el formato del Design Tokens Community Group, descrito en la próxima sección. Este es un color:

```json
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
```

En CSS, el mismo token es una variable:

```css
--color-brand-600: #1f6f78;
```

## El estándar: el formato DTCG

### Qué es

El Design Tokens Community Group (DTCG) es un grupo de trabajo abierto, alojado por el W3C, que reúne a personas de las principales herramientas de diseño y desarrollo. Su tarea es definir un formato común para escribir los tokens en un archivo JSON. La primera versión estable de la especificación es la 2025.10, y es la que usa el libro.

Una aclaración: un Community Group del W3C no produce estándares oficiales del W3C, como lo son HTML y CSS. La especificación DTCG es un acuerdo entre quienes construyen las herramientas. Sin embargo, es el único formato común para los tokens, y es el formato hacia el que convergen las herramientas.

### Qué define

La especificación fija unas pocas reglas, todas visibles en el `tokens.json` del repositorio:

- **Tokens y grupos.** Un token es un objeto con `$value`. Un objeto sin `$value` es un grupo, que sirve para organizar los nombres: `color` → `brand` → `600`.
- **El símbolo `$`.** Las propiedades de la especificación empiezan por `$` (`$value`, `$type`, `$description`), para que no se confundan con los nombres de los tokens.
- **Tipos explícitos.** `$type` dice qué es el valor: `color`, `dimension`, `fontFamily`, `fontWeight`, `number` y otros, como `duration` o `shadow`.
- **Valores estructurados.** Un color es un objeto con el espacio de color (`colorSpace`), los componentes numéricos y, de forma opcional, el `hex`. Una dimensión tiene un número y una unidad: `{ "value": 16, "unit": "px" }`. Una familia de fuentes es una lista de nombres; un peso es un número, como `500`.
- **Referencias.** Un token puede apuntar a otro con su ruta entre llaves: `"{color.brand.600}"`. Así se escriben los tokens semánticos.
- **Descripciones.** `$description` explica para qué sirve un token. Para la IA, como muestra el resto del capítulo, es la parte más útil.

El estándar tiene muchos tipos y reglas que este capítulo usa solo en parte. Para cada uno, con ejemplos y los errores más comunes, consulta el [apéndice A: el estándar DTCG](appendix-a-dtcg.md).

### Por qué usarlo

Podrías inventar un formato propio, más corto. Hay cuatro buenos motivos para no hacerlo.

1. **No tienes que explicar el formato a nadie.** Una herramienta o un compañero que conoce la especificación lee el archivo sin instrucciones. Lo mismo vale para la IA: la especificación es pública y está documentada, así que el modelo conoce su estructura y la respeta cuando añade un token.
2. **Los tipos permiten comprobaciones.** Si un token dice `"$type": "color"`, un script puede verificar que el valor es de verdad un color, y que cada referencia apunta a un token existente. Con un formato libre, cada comprobación hay que escribirla desde cero. El capítulo 6 usa precisamente estos tipos.
3. **Un archivo, varios destinos.** Las herramientas de transformación como Style Dictionary o Terrazzo leen el formato DTCG y generan CSS, código para apps de iOS y Android, o variables para las herramientas de diseño. El archivo de los tokens sigue siendo la fuente de verdad, y las copias se generan en lugar de escribirse a mano.
4. **El formato no caduca.** Cuando cambias de herramienta, los tokens siguen siendo válidos. Un formato inventado para un proyecto hay que migrarlo cada vez.

### Qué cuesta

El estándar también tiene un precio, y es justo mirarlo.

- **Es largo.** Un color ocupa unas diez líneas en lugar de una. A simple vista, el archivo es menos cómodo de leer que una lista de variables CSS.
- **No se escribe de memoria.** Los `components` de un color son los valores de rojo, verde y azul divididos entre 255. Nadie los calcula de cabeza: más adelante en esta sección encuentras cómo obtenerlos.
- **El `hex` es una segunda copia.** Se queda porque es legible y casi todas las herramientas lo entienden, pero tiene que coincidir con los `components`. La comprobación del capítulo 6 también verificará esto.
- **El soporte todavía está en curso.** Las herramientas adoptan las novedades de la versión 2025.10, como los colores como objetos, de versión en versión. Antes de elegir una herramienta de transformación, comprueba qué versión de la especificación lee.

Entonces, ¿por qué aceptarlo en un libro que en el capítulo 1 pedía archivos sencillos? Porque "sencillo" no quiere decir "corto". Un formato conocido, con tipos explícitos y descripciones, es más fácil de entender para una persona nueva y para la IA que un formato breve que solo conoces tú. La longitud es un coste de escritura; un formato inventado es un coste de comprensión, que se paga cada vez que alguien lee el archivo.

### Cómo se escribe un color

Para añadir un color, conviene partir del hex y obtener los `components`. Abre la consola del navegador (F12, pestaña Console) y pega esta línea, con tu color en lugar de `16a34a`:

```js
"16a34a".match(/../g).map(c => +(parseInt(c, 16) / 255).toFixed(6))
```

El resultado, `[0.086275, 0.639216, 0.290196]`, va en el campo `components`, y el hex en el campo `hex`. Si trabajas con un asistente de IA, también puedes pedirle que añada el token: conoce la especificación y hace el cálculo. Comprueba, eso sí, que el hex es el que has pedido.

## Dos niveles de tokens: primitivos y semánticos

Para los colores, el sistema tiene dos niveles de tokens.

| Nivel | Ejemplo | Pregunta a la que responde | Quién lo usa |
|---|---|---|---|
| **Primitivo** | `color.brand.600` = `#1f6f78` | ¿Qué color es? | Solo los tokens semánticos |
| **Semántico** | `semantic.color.action.primary` → `color.brand.600` | ¿Para qué sirve? | Componentes y páginas |

*Tabla 2.1: los dos niveles de los tokens de color.*

El token semántico apunta a un token primitivo. El componente `button` no sabe que `action.primary` es verde petróleo: solo sabe que es el color de la acción principal.

Esto separa dos cosas que cambian por motivos distintos:

- Si la marca cambia de color, cambias el token primitivo. Todos los roles que apuntan a ese valor cambian a la vez, y los componentes no se tocan.
- Si cambia el rol de un color (por ejemplo, la acción principal pasa del color de la marca a un color más oscuro), cambias el token semántico. El token primitivo se queda como está.

El mismo mecanismo hace posible un tema oscuro: lo tratan las preguntas frecuentes.

### ¿Y los espaciados, los radios y las fuentes?

Los espaciados, los radios y la tipografía tienen un solo nivel: el componente usa directamente `--space-md`, `--radius-md` o `--font-size-md`. Es una elección deliberada. Para un color, la pregunta "¿para qué sirve?" tiene respuestas muy distintas (acción, texto, borde, error), y el valor cambia a menudo con la marca. Un espaciado `md`, en cambio, ya quiere decir "el espacio medio", y un cambio de marca rara vez lo toca.

Un nivel semántico también para los espaciados (por ejemplo `space.inset.button`) se vuelve útil cuando el sistema crece y varios componentes tienen que cambiar a la vez. Por ahora añadiría nombres sin añadir significado. La regla del sistema es, por tanto: **para los colores, los componentes usan solo tokens semánticos; para todo lo demás, usan los tokens de escala.**

En el repositorio, `tokens.json` tiene dos partes: los tokens primitivos, en `color`, `space`, `radius` y `typography`, y los tokens semánticos de color, en `semantic.color`. Los tokens semánticos son todos referencias, por ejemplo `"{color.brand.600}"`, y cada uno tiene una `$description` que dice dónde se usa.

![Tres bloques unidos por flechas: tokens primitivos, tokens semánticos y componentes. Los tokens primitivos dicen qué color es, los semánticos para qué sirve, y los componentes usan los tokens semánticos para los colores](images/02-01-two-token-levels.svg)

*Figura 2.1: los dos niveles de tokens y quién los usa. Las flechas siguen el recorrido del valor: del token primitivo al token semántico, del token semántico al componente.*

### Del archivo al botón: el recorrido de un color

Un color pasa por cuatro pasos antes de aparecer en una página. Síguelo para la acción principal del botón.

1. **`tokens.json`**: `color.brand.600` contiene el color `#1f6f78`, escrito como objeto según la especificación. `semantic.color.action.primary` contiene la referencia `{color.brand.600}`.
2. **`tokens.css`**: `--color-brand-600: #1f6f78;` y `--color-action-primary: var(--color-brand-600);`.
3. **`button.css`**: `.button--primary { background-color: var(--color-action-primary); }`.
4. **El navegador** aplica el color al elemento `<button class="button button--primary">`.

Si un día cambia la marca, el recorrido sigue siendo el mismo. Cambias el paso 1, el valor cambia al final de la cadena, y el botón no se toca.

El nombre cambia ligeramente del JSON al CSS. Esta tabla muestra las correspondencias del sistema:

| En el JSON | En el CSS |
|---|---|
| `color.brand.600` | `--color-brand-600` |
| `semantic.color.action.primary` | `--color-action-primary` |
| `semantic.color.action.primaryHover` | `--color-action-primary-hover` |
| `space.md` | `--space-md` |
| `radius.md` | `--radius-md` |
| `typography.fontSize.md` | `--font-size-md` |
| `typography.fontWeight.medium` | `--font-weight-medium` |
| `typography.lineHeight.body` | `--line-height-body` |

*Tabla 2.2: cómo pasan los nombres de los tokens del JSON al CSS.*

Las reglas son tres: los grupos `semantic` y `typography` desaparecen, los puntos se convierten en guiones, y los nombres en *camel case* (`primaryHover`, `fontSize`) pasan a *kebab case* (`primary-hover`, `font-size`). En esta versión la correspondencia se aplica a mano: desde el capítulo 6, la aplicará un script.

## Cómo se nombra un token

El nombre es la parte más importante, y la más infravalorada. Cuatro reglas:

1. **Nombra por rol o por escala, nunca por aspecto.** `action.primary` (rol) y `brand.600` (escala) están bien. `dark-blue` no: el azul puede volverse verde, y el nombre seguiría siendo incorrecto.
2. **Usa una estructura regular:** categoría, rol y, si lo hay, estado. Por ejemplo, la categoría `color`, el rol `action.primary` y el estado *hover* dan `semantic.color.action.primaryHover`. El estado (*hover*, *focus*, *deshabilitado*) no es una variante: la variante es una versión del componente, como `primary` o `danger`.
3. **Usa una numeración regular.** Los números 50, 100, 300, 500, 700, 900 indican la luminosidad: cuanto más alto es el número, más oscuro es el color. No tienen que existir todos los escalones: la numeración deja sitio para añadir un escalón intermedio, cuando haga falta, sin renombrar los demás.
4. **Mantén pocos tokens.** Si dos tokens tienen el mismo rol y el mismo valor, quédate con uno. Cientos de tokens que nadie usa son peores que veinte usados por todos.

| Evitar | Mejor | Por qué |
|---|---|---|
| `dark-blue` | `action.primaryHover` | El nombre dice para qué sirve, no qué aspecto tiene |
| `gray2` | `text.muted` | El nombre dice cuándo usarlo |
| `color1` | `brand.600` | Una escala tiene un significado en orden |
| `button-bg` | `action.primary` | En un sistema pequeño, un rol compartido vale para todos los componentes y no solo para el botón. Cuando hace falta un tercer nivel, el de los tokens de componente, lo trata el capítulo 14 |

*Tabla 2.3: nombres de tokens que evitar y alternativas mejores.*

## Las escalas del sistema

Cada familia de tokens tiene una escala pequeña y clara.

- **Colores neutros**: 50, 100, 300, 500, 700, 900. Sirven para el texto, los bordes y las superficies. Faltan 200, 400, 600 y 800 porque por ahora ningún rol los usa: un escalón se añade cuando hace falta, no para completar la serie.
- **Colores de marca**: 600 y 700. El 600 es el color base. El 700, más oscuro, sirve para el estado *hover* y el contorno del foco.
- **Colores de estado**: `danger` con 600 y 700, para las acciones destructivas. Para los mensajes de éxito o de aviso se añadirá una escala análoga: es el ejercicio de este capítulo.
- **Espaciados**: xs 4px, sm 8px, md 16px, lg 24px, xl 32px. El paso base es 4 px: todos los valores son múltiplos suyos, y son fáciles de recordar.
- **Radios**: sm 4px y md 8px. Dos valores bastan para un sistema coherente.
- **Tipografía**: fuente del sistema, cuatro tamaños (de 14 a 24 px), tres pesos y un interlineado de 1,5. La fuente del sistema evita descargas y dependencias externas.

El número de valores es bajo a propósito. Cada valor de más es una elección más que la IA puede hacer al azar.

## El token que falta

A veces una pantalla necesita un color que el sistema no tiene. La tentación es escribirlo directamente en el componente. El procedimiento correcto es otro:

1. Pregúntate si ya existe un rol adecuado. Casi siempre existe. Si el caso afecta a una sola pantalla, pregúntate también si esa pantalla tiene que ser de verdad distinta de las demás.
2. Si de verdad necesitas un rol nuevo, añade primero el token primitivo, si hace falta un valor nuevo.
3. Después añade el token semántico que lo usa, con su `$description`, y copia ambos en `tokens.css`.
4. Solo entonces úsalo en el componente.

Así el color nuevo se queda en el sistema, y la próxima pantalla lo encuentra.

Si trabajas con un asistente de IA, el procedimiento cambia en un punto: el asistente no añade tokens por su cuenta. `CLAUDE.md` le pide que señale el caso y proponga la adición, y la decides tú. Así evitas que cada petición deje un token nuevo en el sistema.

## El contraste es una propiedad de los tokens

Un color no se evalúa solo: se evalúa junto al color sobre el que está. El criterio más usado es el nivel AA de las WCAG, las pautas internacionales para la accesibilidad del contenido web. Exige al menos:

- **4,5:1** para el texto normal;
- **3:1** para el texto grande (desde 24 px, o desde 18,7 px en negrita);
- **3:1** para los elementos no textuales necesarios para entender la interfaz, como el contorno del foco o el borde de un campo.

Para los colores del sistema:

| Par | Relación | Umbral | Resultado |
|---|---|---|---|
| Texto blanco sobre `action.primary` | 5,83:1 | 4,5:1 | Pasa |
| Texto blanco sobre `action.danger` | 4,83:1 | 4,5:1 | Pasa |
| Texto `text.secondary` sobre blanco | 10,35:1 | 4,5:1 | Pasa |
| Texto `text.muted` sobre blanco | 4,76:1 | 4,5:1 | Pasa |
| Texto `text.muted` sobre `surface.subtle` | 4,34:1 | 4,5:1 | No pasa |
| Contorno `focus` sobre blanco | 7,84:1 | 3:1 | Pasa |
| Borde `border.default` sobre blanco | 1,48:1 | 3:1 | Depende del uso |

*Tabla 2.4: relaciones de contraste de los pares de colores del sistema.*

El quinto par es un caso instructivo. El color `text.muted` sobre `surface.subtle` se usa en el componente solo para el estado deshabilitado, que las WCAG eximen del requisito. Pero si la misma combinación apareciera en un texto normal, la página no sería accesible. Por eso la `$description` de `text.muted` lo dice explícitamente.

El último par muestra otro matiz. El borde del botón secundario no llega a 3:1, pero no es lo que hace reconocible el botón: eso ya lo hace el texto, que tiene un contraste alto. El requisito vale para los elementos *necesarios* para entender la interfaz. Si el mismo borde fuera la única señal de un campo de texto, no bastaría.

La lección: elige los roles pensando en dónde se usarán juntos, y escribe en la descripción las combinaciones que evitar. El capítulo 17 muestra cómo comprobar estas relaciones de forma automática. La comprobación parte de una lista de pares: quien añade un rol añade también los pares en los que aparece, porque un rol sin pares no se comprueba.

## El repositorio después de este capítulo

Este capítulo tiene su propia versión del sistema de diseño, en `design-system/chapter-02/`. Es una copia completa de la versión del capítulo 1, con algunos cambios. La carpeta `chapter-01/` sigue como estaba, así que puedes comparar las dos versiones.

Estos son los cambios:

- `tokens/tokens.json`: los tokens primitivos son los del capítulo 1, ya escritos según la especificación DTCG (colores como objetos `colorSpace`/`components`, dimensiones como `value`/`unit`). La novedad es la sección `semantic`, con una `$description` para cada rol. El color del foco, que en el capítulo 1 era un valor aparte, ahora es el token semántico `focus` y apunta a `brand.700`.
- `tokens/tokens.css`: contiene las mismas variables, con los tokens semánticos definidos como referencias a los tokens primitivos.
- `components/button/button.css`: para los colores ahora usa solo tokens semánticos, por ejemplo `var(--color-action-primary)`.
- `docs/usage-rules.md`: la tabla de los casos que evitar tiene una fila que prohíbe los tokens primitivos de color en los componentes.
- `CLAUDE.md`, en la raíz de la base de código: ahora indica `chapter-02/` como versión activa, y explica al asistente la diferencia entre tokens primitivos y semánticos.

El componente `button` no ha cambiado de aspecto. Solo cambia la forma en que pide los colores: antes decía "usa el brand 600"; ahora dice "usa el color de la acción principal".

Esto también explica la prueba del capítulo 1. Un color de marca está hecho de varios tokens primitivos: `brand.600` para el color base y `brand.700` para el estado *hover* y el foco. Para cambiar de verdad la marca, tienes que cambiar los dos tokens primitivos, a la vez. Los tokens semánticos no se tocan.

El archivo `tokens.css` sigue siendo una copia de `tokens.json`, actualizada a mano. Desde el capítulo 6 se generará automáticamente, y las dos versiones ya no podrán divergir.

## Pruébalo: añade un color de éxito

Ahora añade un rol que el sistema todavía no tiene: el éxito, por ejemplo la confirmación de un pedido. No modifiques `chapter-02/`: cópiala en una carpeta tuya (por ejemplo `exercise-02/`, a su lado en `design-system/`) y trabaja allí, así la versión del capítulo queda intacta.

1. En `tokens.json`, en la sección `color`, añade una escala `green` con el valor 600 `#16a34a`. Obtén los `components` con la línea de consola que has visto antes en este capítulo.
2. En la sección `semantic.color`, añade `feedback.success` con la referencia `{color.green.600}` y una `$description`.
3. Copia las dos variables en `tokens.css`: `--color-green-600: #16a34a;` entre los tokens primitivos y `--color-feedback-success: var(--color-green-600);` entre los tokens semánticos.
4. Crea una clase `.button--success` en `button.css` que use `var(--color-feedback-success)` como fondo y `var(--color-text-on-action)` como color del texto.
5. Comprueba el contraste del texto blanco sobre ese color con una calculadora en línea. La relación tiene que ser al menos 4,5:1.

Si has hecho el paso 5, has encontrado 3,3:1: el verde elegido no pasa. Es a propósito. Un verde tan brillante parece la elección obvia, y parece perfecto hasta que lo mides. Corrígelo donde hay que corregirlo, es decir, en el token primitivo: añade a la escala un `green.700` más oscuro, `#15803d` (5,02:1), y haz que `feedback.success` apunte a `{color.green.700}`. El componente no cambia.

Al final, comprueba que todo sea coherente: el valor en el JSON y en el CSS tiene que ser el mismo, y ningún componente puede contener un hex.

## Preguntas frecuentes

**¿Puedo usar un token primitivo de color directamente en una página?**
Técnicamente sí, pero no es recomendable. Una página que usa `--color-brand-600` dice "esta es la marca", no "esta es la acción principal". Cuando cambia el rol, hay que buscar la página y corregirla. Con el token semántico, basta con cambiar el mapa.

**¿Cuántos tokens necesito?**
Tantos como uses de verdad. El sistema del libro tiene unas pocas decenas de valores, y cada uno tiene un rol. Un sistema de diseño con cientos de tokens es casi siempre un sistema en el que ya nadie sabe cuál elegir. Añade un token cuando aparece un rol nuevo, no para la excepción de una sola pantalla.

**¿Y el tema oscuro?**
Con los tokens semánticos es una cuestión de mapa, pero hay que cambiar todo el mapa a la vez. En un tema oscuro, `surface.default` apuntaría a `neutral.900` y `text.default` a `neutral.50`: cambiar solo el texto daría texto claro sobre fondo blanco. También harían falta escalones nuevos en la escala de los neutros, y una nueva comprobación del contraste. Los componentes, en cambio, no cambian. El capítulo 14 lo implementa: la estructura lo hace posible sin reescribir ningún componente.

**¿Tengo que renombrar los tokens existentes cuando cambio de idea?**
Con cuidado. Renombrar un token es un cambio que rompe todas las pantallas que lo usan. Si el nombre ya no encaja, añade el nombre nuevo, migra las pantallas y elimina el antiguo solo al final. El capítulo 18 explicará cómo gestionar estos pasos.

**¿Tengo que usar el formato DTCG?**
No. El resto del capítulo también funciona con un JSON más sencillo, o solo con variables CSS. El formato estándar compensa cuando quieres comprobaciones automáticas, varios destinos (web, apps, herramientas de diseño) o un archivo que las herramientas y la IA entienden sin explicaciones. En este libro necesitamos las tres cosas.

## Resumen

- Un token es un valor de diseño con un nombre. El nombre describe el rol o el escalón de una escala, nunca el aspecto.
- Los tokens siguen el formato DTCG: tipos explícitos, referencias y descripciones, en un archivo que las herramientas y la IA saben leer. Cuesta líneas de más, y las vale.
- Para los colores hay dos niveles: los tokens primitivos dicen qué color es, los semánticos para qué sirve. Los espaciados, los radios y las fuentes tienen un solo nivel.
- Los componentes usan solo tokens semánticos de color: así un cambio de marca no toca los componentes.
- El contraste es una propiedad del par de colores, no del color aislado.

El próximo capítulo construye los componentes básicos: botones, campos y tarjetas, con variantes y estados.

## Errores comunes

- **Un token para cada excepción.** Si cada pantalla tiene su propio color, el sistema deja de existir. Busca primero un rol existente.
- **Nombres ligados al aspecto.** `dark-blue` se vuelve incorrecto en el primer cambio de marca.
- **El componente que usa el token primitivo de color.** `var(--color-brand-600)` dentro de un botón ata el botón a la marca: si cambia el rol, tienes que buscar todos los sitios.
- **Una copia desalineada.** Si `tokens.css` y `tokens.json` divergen, el asistente sigue el archivo equivocado. Lo mismo vale para `hex` y `components` dentro del JSON. Comprueba siempre los dos.
- **El color como único significado.** Usar solo el rojo para señalar un error no basta: quien no distingue los colores no lo ve. El rol `action.danger` tiene que ir acompañado de un texto o de un icono. El token dice *qué* color, no *cómo* hacer llegar el mensaje.
- **Tokens sin descripción.** Un token que nadie sabe usar es un token inútil. Cada token semántico tiene una `$description` que dice dónde se usa y dónde no. Por ejemplo, `action.primary` se usa para un solo botón por pantalla, no para los enlaces. Es también la información que lee la IA para elegir el token adecuado.
- **Tokens semánticos que apuntan a tokens semánticos.** Un rol que apunta a otro rol, que a su vez apunta a un token primitivo, es difícil de seguir. Un token semántico apunta a un token primitivo, directamente.

## Preguntas de repaso

- ¿Qué es el DTCG, y por qué conviene usar su formato en lugar de uno inventado?
- ¿Cuál es la diferencia entre un token primitivo y un token semántico?
- ¿Por qué el componente `button` usa `action.primary` para el color, pero `space.md` directamente para el espaciado?
- ¿Por qué `dark-blue` es un mal nombre para un token?
- ¿Cuál es la relación de contraste mínima para el texto normal, y cuál para el contorno del foco, según el nivel AA de las WCAG?

## Ejercicio

Elige una pantalla que ya hayas generado y haz una lista de todos los colores que usa. Para cada uno, indica el rol: acción, texto, superficie, borde o estado. Si no consigues dar un rol a un color, probablemente es un color que al sistema le falta o que no necesita.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
