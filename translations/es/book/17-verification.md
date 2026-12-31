<!--
Nivel: avanzado
Dependencias: capítulos 6-16, apéndice B
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 17: verificación

**Nivel: avanzado.** Al final del capítulo sabrás qué verifican de verdad las comprobaciones automáticas, cómo probarlas rompiéndolas y cómo revisar a mano lo que no cubren.

Las reglas reducen los errores; no los eliminan. Un asistente que ha leído `CLAUDE.md` todavía escribe, de vez en cuando, un color fijo o un texto en el código. Muchas comprobaciones ya han llegado con los capítulos: tokens, clases, traducciones, formatos, fechas, zonas horarias, tipos. Este capítulo las pone en orden, dice con precisión qué comprueban de verdad, añade las dos comprobaciones que se podían escribir sin dependencias nuevas y dice qué queda por mirar con tus propios ojos.

El código de este capítulo está en la versión activa, `design-system/chapter-15/`: dos scripts en `tokens/`, uno para los colores escritos a mano y otro para el contraste. Otros archivos están en la raíz de la base de código: los dos hooks de Git, `.githooks/pre-commit` y `.githooks/commit-msg`, y el script `ai/check-guards.mjs` que ejecuta el segundo. La pipeline, `.github/workflows/check.yml`, está en la raíz del repositorio. No hay una carpeta `chapter-17/` en `design-system/`: los dos scripts entran en la versión que se usa, y `design-system/README.md` lo dice.

Una regla de método vale para todo el capítulo: cada comprobación descrita es un comando que has ejecutado tú. Donde falta una comprobación, el texto lo dice. Una prueba visual que no existe en el repositorio es una prueba visual *por hacer*, no una prueba que existe.

![Diez pasos en fila dentro de un recuadro con la etiqueta npm run check: tokens, deudas, traducciones, formatos, fechas, zonas horarias, clases, tipos, aplicación, catálogo; el paso de los tokens cubre también los colores escritos a mano y el contraste, y el de las deudas comprueba los plazos y los topes de las deudas declaradas. Debajo, un recuadro discontinuo enumera lo que el comando no mira, o mira solo en parte: funciones play, accesibilidad, pruebas visuales, tamaños fijos en el CSS (contados por check:debts pero no convertidos en tokens) y las referencias de CLAUDE.md, que tienen una comprobación aparte](images/17-01-npm-run-check-steps.svg)

*Figura 17.1: los diez pasos de `npm run check`, en el orden en que se ejecutan, y debajo lo que el comando no comprueba o comprueba solo en parte.*

## Promesas que cumplir

Otros capítulos remitían a este. La tabla dice qué se ha entregado y qué no.

| Referencia | Dónde se prometió | Estado |
|---|---|---|
| Comprobaciones de los valores escritos fuera de los tokens | Capítulo 1 | Parcial: se comprueban los tokens, las variables CSS y los colores; los tamaños fijos en el CSS de los componentes, no |
| Comprobación automática del contraste | Capítulo 2, apéndice B | Hecho: `tokens/contrast.mjs`, dentro de `check:tokens` |
| Prueba con el teclado, convertida en lista de verificación | Capítulo 3 | Hecho: es la lista de verificación de este capítulo |
| Puntos de corte escritos a mano en las media queries | Capítulo 5 | No existe. El CSS de los componentes no tiene media queries con puntos de corte de pantalla (solo `forced-colors`), así que hoy no hay nada que comprobar |
| Pruebas visuales y pruebas de interacción automáticas | Capítulo 9 | No existen. Las funciones `play` se ejecutan solo cuando abres la historia |
| Contraste por tema | Capítulo 14 | Hecho: el mismo script repite el cálculo para cada tema y marca |
| Pruebas visuales por tema y marca | Capítulo 14 | No existen |
| Pipeline de CI | Apéndice B | Hecho: `.github/workflows/check.yml`, en cada pull request y en cada push a `main`. Para bloquear de verdad la fusión hace falta una regla en la rama, que se configura en GitHub |

*Tabla 17.1: comprobaciones prometidas en los capítulos anteriores y su estado.*

Las entradas "no existe" no son olvidos del capítulo, y no todas tienen el mismo motivo. Las pruebas visuales y las de interacción necesitan una dependencia nueva, y el repositorio no añade ninguna sin confirmación. Los tamaños fijos necesitan una decisión de proyecto. Las decisiones abiertas están reunidas en una tabla al final del capítulo. La pipeline, en cambio, existe, y la sección "Cuándo se ejecutan las comprobaciones" la describe.

## Qué comprueba ya el sistema

El comando único es `npm run check`, desde la carpeta `design-system/chapter-15/`. Ejecuta diez pasos en orden. El primero son en realidad cinco comandos, y los pasos de formatos y fechas son dos cada uno, una búsqueda en el código y las pruebas:

1. **`check:tokens`**:
   - `tokens/validate.mjs` comprueba que cada token sea válido, que las referencias apunten a tokens existentes y que el valor `hex` coincida con los `components`.
   - `tokens/build.mjs --check` verifica que `tokens.css`, `tokens.ts` y `theme.css` sean idénticos a los que obtendrías a partir del JSON.
   - `tokens/usage.mjs` verifica que cada `var(--...)` usado en `components/` sea un token o una variable declarada en el mismo archivo.
   - `tokens/fixed-colors.mjs`, nuevo, busca colores escritos a mano en `components/`, `src/` y `example-app/`.
   - `tokens/contrast.mjs`, nuevo, calcula el contraste de los pares de roles en cada tema y marca.
2. **`check:debts`**: `docs/check-debts.mjs` lee las deudas declaradas en `docs/debts.md` y comprueba que los plazos no hayan vencido y que los valores en píxeles del CSS de los componentes no superen el tope. Una deuda sin fecha no hace fallar la comprobación: el script te la recuerda con un aviso. El paso llega con el capítulo 18; aparece aquí porque ya está en el orden en que se ejecuta `npm run check`.
3. **`check:i18n`**: `src/i18n/check.mjs` compara los diccionarios de los otros idiomas con el del idioma de partida, el inglés. Cada clave inglesa debe existir en los otros idiomas, las variables como `{n}` deben coincidir, y una clave de más es un error.
4. **`check:formats`**: `src/i18n/check-formats.mjs` busca `Intl`, los métodos `toLocaleString`, `toLocaleDateString` y `toLocaleTimeString`, y los códigos de idioma escritos a mano (`'it-IT'`) fuera de los pocos archivos que pueden usarlos, empezando por el módulo de formatos; después `formats.test.mjs` verifica los formateadores y la lectura de los números y las fechas tecleados.
5. **`check:dates`**: `src/date/check-dates.mjs` busca las formas que desplazan el día o la zona horaria: `new Date` y `Date.parse` con una fecha escrita entre comillas, `toISOString()` usado para obtener un día, `valueAsDate`, `getTimezoneOffset`, un desfase como `+01:00` escrito a mano, un día en milisegundos. Después `iso.test.mjs` verifica las conversiones y los cálculos de calendario.
6. **`check:timezones`**: solo pruebas, `timezones.test.mjs`: conversiones entre zonas horarias, cambios de hora, nombres de zonas horarias, recurrencias. Las formas que hay que evitar en el código ya las busca `check:dates`.
7. **`lint:css`**: primero genera el CSS con Tailwind, después `styles/lint.mjs` comprueba las clases usadas en `examples/`, `components/`, `src/` y `example-app/`. Rechaza los valores arbitrarios (`bg-[#1f6f78]`), la escala numérica (`p-4`), los tamaños tomados del espaciado (`max-w-md`), la variante `dark:` y las clases que no existen.
8. **`typecheck`**: `tsc` comprueba los tipos de los componentes, las historias y la aplicación. Las historias están incluidas porque están en `src/`.
9. **`build:app`**: `vite build` construye la aplicación de ejemplo.
10. **`build:storybook`**: construye el catálogo. Un error en una historia bloquea la comprobación, aunque la aplicación esté bien.

En la ejecución de este capítulo, `npm run check` pasó. Las respuestas fueron:

- `52 valid tokens`;
- `Components: all the CSS variables used are tokens`;
- `Colors: no color written by hand in components and pages`;
- `Contrast: 76 pairs in 4 theme and brand combinations, none below the threshold outside the known limits`, precedido por la lista de los cinco límites conocidos;
- `Debts: 3 declared in docs/debts.md; px: 24 out of a cap of 24.`, precedido por tres avisos, uno por cada deuda sin fecha;
- `Translations: 60 keys, 5 languages, no problems`;
- `Formats: no use of Intl or of language codes outside the formats module`;
- `Dates: no direct use that shifts the day and no hand-written offset`;
- `Utilities: all classes exist, no arbitrary values or numeric scale`.

Las pruebas dieron 17 de 17 en formatos, 20 de 20 en fechas y 25 de 25 en zonas horarias. El catálogo se construyó sin errores.

La tabla dice qué comprobación encuentra qué error. Las siete últimas filas son las que `check` no cubre, o cubre solo en parte.

| Error | Comprobación que lo encuentra | Capítulo |
|---|---|---|
| Un token con un valor no válido o una referencia rota | `check:tokens`, `validate.mjs` | 6 |
| `tokens.css` sin actualizar después de un cambio en `tokens.json` | `check:tokens`, `build.mjs --check` | 6 |
| `var(--color-action-primay)`, una errata que el navegador ignora | `check:tokens`, `usage.mjs` | 6 |
| Un color fijo en el CSS de un componente, como `#1f6f78` o `rgb(…)` | `check:tokens`, `fixed-colors.mjs` | 1 y 17 |
| Un rol que baja de 4,5 a 1 en el tema oscuro | `check:tokens`, `contrast.mjs` | 2, 14 y 17 |
| `bg-[#1f6f78]`, `p-4`, `max-w-md`, `dark:` | `lint:css`, `styles/lint.mjs` | 7 y 14 |
| `bg-blue-500`, una clase que Tailwind ignora en silencio | `lint:css`, `styles/lint.mjs` | 7 |
| Una clave traducida que falta, o `{n}` en un solo idioma | `check:i18n` | 10 |
| `new Intl.NumberFormat('it-IT', …)` en una página | `check:formats` | 11 |
| `total.toLocaleString()`, que usa Intl por debajo | `check:formats` | 11 y 17 |
| `new Date('2026-03-29')`, `toISOString().slice(0, 10)`, `valueAsDate` | `check:dates` | 12 |
| `getTimezoneOffset()`, `'+01:00'` escrito a mano, `86_400_000` | `check:dates` | 13 |
| Un cambio de hora mal gestionado en `timezones.ts` | `check:timezones`, las pruebas | 13 |
| Una historia que pasa una propiedad que el componente no acepta | `typecheck` y `build:storybook` | 8 y 9 |
| Un tamaño fijo en el CSS de un componente, como `2px` | en parte: `check:debts` cuenta los `px` frente a un tope (capítulo 18), pero no dice si cada uno debería ser un token | 17 y 18 |
| Una violación de accesibilidad en una historia | ninguna en `check`: el panel ve solo la historia abierta | 9 |
| Una secuencia de teclado que ya no funciona | ninguna en `check`: la función `play` se ejecuta solo en el catálogo | 9 |
| Un botón desplazado dos píxeles | ninguna | — |
| Un texto en el idioma de partida escrito dentro de un componente | ninguna: `check:i18n` mira solo los diccionarios | 10 |
| `new Date(order.date)`, con una variable | ninguna: `check:dates` ve solo las fechas escritas entre comillas; los tipos ayudan, porque un `IsoDate` no es un `Date` | 12 |
| `a.name.localeCompare(b.name)` en una página, en lugar de `compare` | ninguna: es un método de las cadenas, y buscarlo daría falsas alarmas | 11 |

*Tabla 17.2: qué comprobación encuentra qué error.*

`new Date(year, month, day)` no está en la tabla por otro motivo: es legítimo en las pruebas, en las historias y en `formats.ts`, donde construye un día sin pasar por un texto, y las comprobaciones no lo buscan.

### Fuera de `check`: las referencias de `CLAUDE.md`

El capítulo 16 añadió una comprobación que no está dentro de `npm run check`: `node ai/check-rules.mjs`, que se ejecuta desde la raíz de la base de código. Verifica que existan todas las rutas y todos los `npm run` citados en `CLAUDE.md`, en los archivos de `ai/` y, desde el apéndice C, en `app/CLAUDE.md` y en los archivos de `app/ai/`, y que la versión activa esté escrita completa en un solo lugar. No forma parte de `check` porque `CLAUDE.md` está fuera de la carpeta de la versión. Lo ejecutas cuando cambia `CLAUDE.md` o cuando mueves un archivo que cita: un archivo movido no rompe la build, pero deja una regla que apunta a la nada. La comprobación antes del commit, que se describe más adelante, lo ejecuta junto con `check`.

## Rómpelo y mira

Una comprobación en verde dice que no ha encontrado nada. No dice que sea capaz de encontrar algo. Para saberlo, rompes una sola cosa, ejecutas la comprobación y miras el mensaje. La tabla enumera el cambio mínimo para cada comprobación y el mensaje que salió de verdad en la ejecución de este capítulo. Deshaz cada cambio justo después.

| Comprobación | Cambio | Mensaje |
|---|---|---|
| `validate.mjs` | en `tokens.json`, `{color.brand.600}` pasa a ser `{color.brand.650}` | `semantic.color.action.primary: reference {color.brand.650}, which does not exist` |
| `build.mjs --check` | en `tokens.css`, `#1f6f78` pasa a ser `#1f6f79` | `Generated files out of date (run npm run build:tokens):` y la ruta de `tokens.css` |
| `usage.mjs` | en `button.css`, `--color-action-primary` pasa a ser `--color-action-primay` | `components/button/button.css:28: --color-action-primay is not a token` |
| `fixed-colors.mjs` | en `button.css`, `var(--color-action-primary)` pasa a ser `#1f6f78` | `components/button/button.css:28: hexadecimal color "#1f6f78" — use a semantic variable, e.g. var(--color-action-primary)` |
| `contrast.mjs` | en el tema oscuro, `text.danger` vuelve a `{color.danger.600}` | `dark + default: text.danger on surface.default gives 3.70 to 1, threshold 4.50 (field error message)` |
| `check:i18n` | en `messages.ts`, quita la línea italiana de `action.save` | `it: missing key "action.save"` |
| `check:i18n` | en alemán, `'Speichern'` pasa a ser `'Speichern {n}'` | `de: different variables in "action.save" (en: {}, de: {n})` |
| `check:formats` | en `enterprise.tsx`, una línea con `new Intl.NumberFormat('it-IT')` | `example-app/enterprise.tsx:1: Intl outside the formats module` y `fixed language code (for example "it-IT")` |
| `check:formats` | en `enterprise.tsx`, una línea con `(5).toLocaleString()` | `example-app/enterprise.tsx:1: toLocaleString, toLocaleDateString or toLocaleTimeString outside the formats module` |
| `check:dates` | en `enterprise.tsx`, una línea con `new Date('2026-03-29')` | `example-app/enterprise.tsx:1: new Date with a hand-written ISO date: use dateFromIsoDate` |
| `lint:css` | en `examples/button-tailwind.html`, `bg-action-primary` pasa a ser `bg-blue-500` | `examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components` |
| `typecheck` | en `enterprise.tsx`, `variant="primary"` pasa a ser `variant="main"` | `error TS2322: Type '"main"' is not assignable to type 'ButtonVariant \| undefined'` |

*Tabla 17.3: cambios para probar cada comprobación y los mensajes esperados.*

Las pruebas de formatos, fechas y zonas horarias no están en la tabla: una prueba que falla imprime `not ok` con el nombre del caso, y al final `fail 1`. Se prueban rompiendo la función, no la prueba.

La tabla es también una forma de leer los mensajes. Cada fila dice dónde mirar: una ruta con el número de línea, una clave, un par de roles. La sección siguiente lee completo el mensaje de la última prueba del capítulo.

### Un error leído línea a línea

El asistente escribió, en un ejemplo, un botón con la clase `bg-blue-500`. `npm run check` se detiene en el paso siete:

```text
Done in 88ms
1 class not allowed:
  examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components
```

- `Done in 88ms` es Tailwind: la generación del CSS ha ido bien. El error no está en el CSS generado, sino en el archivo que lo usa.
- `1 class not allowed` es el recuento. Con diez errores, corrígelos todos antes de volver a ejecutar.
- `examples/button-tailwind.html:15` es el archivo y la línea, relativos a la carpeta de la versión.
- `"bg-blue-500"` es el valor encontrado.
- `class that exists neither in the theme nor in the components` es el motivo. No dice qué clase usar: la buscas en el tema (`styles/app.css`, `@theme`) partiendo del rol, aquí `action.primary`, así que `bg-action-primary`.

Una corrección equivocada es añadir `blue-500` al tema, lo que convierte el error en válido. Otra es escribir `bg-[#2563eb]`: la comprobación lo rechaza como valor arbitrario.

## Qué falta

Cuatro cosas que un revisor humano comprueba y que el sistema no comprueba:

- **Los tamaños fijos en el CSS de los componentes.** Los colores ya tienen una comprobación; los tamaños, no. Desde el capítulo 18, `check:debts` cuenta los `px` frente a un tope, pero ningún comando verifica que cada uno pase por un token o por una excepción escrita.
- **Las pruebas de interacción en `check`.** El archivo `ComboBox.stories.tsx` contiene tres historias con una función `play`. El repositorio no tiene un ejecutor de pruebas (test runner): `check` no las ejecuta, y las escenas se ejecutan solo cuando alguien abre la historia en el catálogo.
- **La accesibilidad de todas las historias juntas.** El panel Accessibility comprueba la historia abierta. Ningún comando las abre todas.
- **Las pruebas visuales.** No existen. El repositorio no tiene una comparación de imágenes, y ningún comando hace capturas de las historias.

### Cuándo pasar a ESLint

Las comprobaciones del repositorio son búsquedas en el texto, sin dependencias: una expresión regular para `Intl`, otra para `new Date('…')`, otra para las clases. Funcionan, pero tienen dos defectos. Es fácil esquivarlas (`const I = Intl; new I.NumberFormat()` no se encuentra), y dan falsas alarmas en un comentario o en una cadena. Un linter como ESLint lee el código como un árbol sintáctico: sabe qué es una llamada, qué es un comentario, de dónde viene un nombre. Las mismas reglas, escritas como reglas de ESLint, son mucho más difíciles de esquivar y no saltan con los comentarios.

El coste es una dependencia, con sus plugins, una configuración que mantener y reglas personalizadas que escribir de otra forma. La señal para decidir es práctica: cuando los rodeos o las falsas alarmas aparezcan de verdad en la tabla de la sección "Medir", no antes. Hoy no ha ocurrido, y el repositorio no lo adopta.

## Valores fuera de los tokens

La comprobación de los colores es `tokens/fixed-colors.mjs`. Busca tres formas:

- un color hexadecimal, como `#1f6f78`;
- una función de color, como `rgb(…)`, `hsl(…)` u `oklch(…)`;
- en el CSS, un nombre de color como valor de una propiedad, como `color: white`.

`transparent` y `currentColor` están permitidos: no son colores de la marca, y `button.css` usa `border: 1px solid transparent` para mantener la misma altura en las variantes con borde y sin borde. La comprobación no tiene una lista de excepciones, porque hoy no hace falta ninguna: en los archivos de `components/`, `src/` y `example-app/` no hay ni un solo color escrito a mano. Un nombre de color en un estilo en línea de un archivo `.tsx` no se busca: es un límite declarado en el comentario del script.

Los tamaños son otra historia. El CSS de los componentes tiene 24 valores en `px`, en seis archivos, y casi todos son grosores:

- 8 son bordes de `1px`: campos, tarjetas, tablas, combo boxes, botones y el recuadro de la casilla de verificación;
- 10 son el contorno del foco y su distancia al elemento, `2px` y `2px`, en cinco componentes;
- 1 es la barra de `3px` de la opción activa del `ComboBox`;
- 5 están en la casilla de verificación: la marca, dibujada con dos bordes de `2px`, la raya del estado indeterminado, de `2px` de alto, y el campo oculto para los lectores de pantalla, de `1px` de ancho y de alto.

Ninguno es un espaciado ni un tamaño de texto, que ya pasan por los tokens. El recuento muestra cuál es la decisión: o añades tokens de grosor (por ejemplo `border.width.default` y `focus.width`), y la comprobación rechaza cualquier `px`, o escribes en el repositorio una lista de excepciones, con el motivo de cada una. El primer camino añade tokens, que se proponen antes, como cualquier token. El segundo deja la comprobación más débil. No tomamos esa decisión nosotros: está en la tabla de decisiones.

## El contraste

El contraste del capítulo 2 es una propiedad de un par de colores, y el capítulo 14 lo verificó a mano para el tema oscuro. Ahora lo calcula `tokens/contrast.mjs`, sin dependencias, con la fórmula de las WCAG 2.2. El script hace tres cosas:

- **Calcula los pares que los componentes usan de verdad.** Son diecinueve, escritos en una lista al principio del archivo, cada uno con el lugar donde aparece. Los textos deben llegar a 4,5 a 1: texto principal, secundario y atenuado, texto de error, texto blanco sobre los cuatro colores de los botones. Los bordes de los campos, el foco y la forma de los botones deben llegar a 3 a 1.
- **Repite el cálculo para cada tema y marca.** Hay cuatro combinaciones: claro y oscuro, marca predeterminada y marca 2. Si un tema y una marca sustituyen el mismo rol, gana el tema, como en la build.
- **Declara los límites conocidos en lugar de esconderlos.** La forma de los botones primario y de peligro sobre el fondo oscuro está por debajo de 3 a 1 en cinco casos, y se apoya en el texto: lo dice la regla 15 de `CLAUDE.md`. Los cinco casos son una lista exacta, `KNOWN_LIMITS`: para cada uno, el tema, la marca, los dos colores del par, el motivo y un mínimo, la relación de hoy. El script los imprime en cada ejecución y falla en tres casos: un par por debajo del umbral que no está en la lista; un par de la lista que baja de su mínimo, con un margen de 0,01 por el redondeo; una entrada que ya no hace falta, porque el par ha vuelto por encima del umbral, y entonces el mensaje dice que quites la entrada. La lista tiene un suelo: un límite solo puede mejorar, y cuando mejora del todo sale de la lista.

Los números coinciden, redondeados, con los calculados a mano en el capítulo 14: 2,28 a 1 para el primario al pasar el ratón, 2,76 para el de peligro al pasar el ratón, 2,42 para el morado de la marca 2. Si un token cambia, la tabla del capítulo 14 puede quedarse desactualizada; el script, no.

La lista de pares es la parte que hay que mantener al día: un componente que pone dos roles nuevos uno junto a otro añade un par. El apéndice B tiene una versión del mismo script para quien construye un sistema de diseño desde cero, con menos pares y sin las formas de los botones. Esta es la versión del repositorio.

## Las pruebas de interacción

Una función `play` es una secuencia de acciones, como un usuario que abre la lista con el teclado, seguida de comprobaciones. El capítulo 9 mostró cómo leer el panel Interactions. El paso siguiente es ejecutar todas las funciones `play` con un solo comando, en un navegador de pruebas. Para eso hace falta un ejecutor, como el addon de Vitest, que el repositorio hoy no tiene.

El capítulo 9 mostró un límite de esta forma de probar: la historia del combo box usa `userEvent.type`, y la escritura simulada llega a React solo si la página de la vista previa tiene el foco. El problema de fondo sigue ahí: la historia pasa cuando alguien la abre en el catálogo, y ningún comando la ejecuta por sí solo.

## Las pruebas visuales

Una prueba visual hace una captura de cada historia y la compara con la captura de la versión anterior. Si cambia un píxel, la prueba señala la diferencia. Protege de cambios involuntarios de color, espaciado y fuente: justo el tipo de error que un asistente de IA puede cometer sin darse cuenta.

Nada de esto está en el repositorio. Las decisiones que hay que tomar, antes de escribirlo, son:

- **El entorno fijo.** El sistema operativo, el navegador y las fuentes deben ser siempre los mismos, o las diferencias de píxeles son ruido. Trabajar en tu propio equipo no basta.
- **Cuántas combinaciones.** El capítulo 14 cuenta ocho combinaciones de tema, marca y densidad para cada historia, y con los cinco idiomas pasan a ser cuarenta. El catálogo tiene 61 historias. Es mejor elegir pocas combinaciones y dar el motivo: claro y oscuro, marca predeterminada y marca 2, el inglés, que es el idioma de partida, y el alemán por la longitud de los textos.
- **Aprobar una diferencia buscada.** Un cambio de color intencionado hace fallar la prueba. Hace falta un paso explícito para aceptar la nueva captura, y quien lo da debe poder decir por qué.
- **Costes y alternativas.** Un servicio externo tiene un coste recurrente y envía las imágenes fuera del repositorio. Una herramienta propia tiene un coste de mantenimiento. Los dos caminos añaden dependencias.

## La accesibilidad

El panel Accessibility de Storybook usa axe, a través del addon `@storybook/addon-a11y` declarado en `.storybook/main.ts`. La comprobación se ejecuta en cada historia abierta. No tiene ningún ajuste que haga fallar nada: avisa, y nada más. Ningún comando la ejecuta en todas las historias juntas: `npm run check` construye el catálogo, pero no abre las páginas.

La regla 11 de `CLAUDE.md` dice que el panel debe seguir sin violaciones. Para este capítulo lo verificamos una vez, con un script provisional que no está en el repositorio: abre las 61 historias del catálogo construido en un navegador de pruebas y ejecuta en ellas axe 4.14.1, la versión que el addon ya había instalado. El resultado fue 61 historias y ninguna violación. Es una foto fija, no una comprobación: para convertirse en una necesita un navegador de pruebas en el repositorio, es decir, una dependencia nueva, la misma que el ejecutor de las funciones `play`. Es mejor tomar las dos decisiones juntas.

Axe ve las reglas: un campo sin etiqueta, un contraste insuficiente en el texto, un icono sin nombre accesible. No ve el resto. No sabe si el texto de un botón es claro, si el orden de tabulación tiene sentido, si el anuncio para el lector de pantalla dice lo correcto. Por eso hay tres pruebas manuales, que hay que hacer en cada pantalla nueva:

- **Teclado.** Usa solo Tab, Mayús+Tab, Intro, Espacio y las flechas. Cada elemento interactivo debe recibir el foco, el foco debe ser visible y el orden debe seguir el orden de lectura.
- **Lector de pantalla.** Escucha el nombre de cada botón y de cada campo. Un botón solo con icono debe decir su acción.
- **Zoom al 200 %.** El contenido no debe cortarse ni superponerse, y las acciones deben seguir siendo alcanzables.

## La lista de verificación para la revisión

Algunas cosas no las comprueba ninguna herramienta: textos claros, orden del foco, elección del componente correcto. Para ellas hace falta una persona, con una lista delante. La lista de verificación se divide en dos partes, para un componente y para una pantalla. La segunda sigue los patrones de `design-system/chapter-15/docs/enterprise-screens.md`. Cada punto nombra, entre paréntesis, la regla de `CLAUDE.md` que verifica.

**Para un componente**

- [ ] Cada color, espaciado y fuente es una variable semántica (`var(--color-...)`, `var(--space-...)`), no un valor fijo, y ningún tamaño en `px` es nuevo (reglas 1 y 9).
- [ ] El componente es el del sistema: los botones son `Button` con una variante, los campos son `Input`, las selecciones son `ComboBox` o `Checkbox` (reglas 2 y 10).
- [ ] No se ha añadido ninguna propiedad ni ninguna variante sin preguntar (reglas 3 y 10).
- [ ] El foco es visible con el teclado, y no se ha eliminado (regla 5).
- [ ] Cada botón solo con icono tiene `aria-label`, traducido como el texto (reglas 5 y 12).
- [ ] Cada variante y cada estado tienen una historia (regla 11).
- [ ] El texto nuevo está en una clave de `messages.ts`, en los cinco idiomas (regla 12).
- [ ] No hay ninguna condición sobre el tema o la marca, ni la variante `dark:` (regla 13).
- [ ] No hay `Intl`, ni códigos de idioma escritos a mano, ni `new Date(text)` (regla 17 y sección "Dates").
- [ ] No hay ningún punto de corte de pantalla: si el componente cambia con el espacio, usa una container query (sección "Responsive").
- [ ] Un rol nuevo puesto junto a otro tiene su par en `tokens/contrast.mjs` (regla 15).
- [ ] El panel Accessibility no señala violaciones (regla 11).
- [ ] `npm run check` ha pasado, y se ha comunicado el resultado ("How to work").

**Para una pantalla**

- [ ] La pantalla gestiona carga, vacío y error, o declara cuáles no gestiona y por qué (regla 16).
- [ ] Usa solo componentes de `src/`: si falta un componente (paginación, marcador de carga, mensaje de aviso), se ha señalado y no se ha creado (regla 16).
- [ ] Un solo botón primario, cuando sea posible (regla 4).
- [ ] El orden de tabulación sigue el orden de lectura, y las acciones masivas son alcanzables con el teclado (regla 5).
- [ ] Las fechas y los números están en el formato del usuario (`useFormatters()`, el componente `DateText`), y las fechas guardadas están en ISO, con el tipo declarado (`IsoDate`, `IsoInstant`, `LocalDateTime`) (regla 17 y sección "Dates").
- [ ] Una hora de otro lugar muestra el nombre de la zona horaria; una hora en la zona horaria del usuario la declara en la etiqueta (sección "Time zones").
- [ ] La página estrechada en el navegador no se rompe, y las media queries escritas a mano usan los puntos de corte de los tokens (sección "Responsive").
- [ ] Un lector de pantalla anuncia el resultado de una acción que cambia la lista.

### Revisar el trabajo del asistente

No hace falta revisarlo todo con la misma atención. Empieza por donde el asistente se equivoca más a menudo, en este orden. Los comandos se ejecutan desde la carpeta `design-system/chapter-15/`.

1. **Los tamaños.** `check` encuentra los colores; no encuentra los tamaños. Este comando enumera cada valor en `px` o `rem` en el CSS y en los archivos `.tsx`:

   ```bash
   grep -rnE "[0-9.]+(px|rem)\b" components src example-app --include=*.css --include=*.tsx
   ```

   Hoy imprime solo 23 líneas, con los 24 grosores de la sección "Valores fuera de los tokens" (una línea de la casilla de verificación tiene dos). Una línea más es algo que mirar.
2. **Los textos.** `check:i18n` no ve las cadenas escritas en los componentes. Este comando busca texto entre dos etiquetas y en los atributos que se leen:

   ```bash
   grep -rnE ">[^<>{}]*[A-Za-zÀ-ù]{3,}[^<>{}]*<|(placeholder|title|aria-label|alt)=\"[^\"]+\"" src/ui example-app --include=*.tsx | grep -v "\.stories\.tsx"
   ```

   Hoy encuentra `example-app/main.tsx`, que está entre los archivos aún no convertidos de la deuda `texts` de `docs/debts.md` (regla 12), y `example-app/error-examples.tsx`, que contiene errores deliberados para el compilador. Cualquier otro archivo de la lista es un texto que hay que mover a `messages.ts`.
3. **El componente.** Un `div` con `onClick` en lugar de un `button` pasa los tipos, la build y los estilos: solo lo reconoces leyendo. Una ayuda es enumerar los manejadores de clic, `grep -rn "onClick" src/ui example-app --include=*.tsx`, y mirar el elemento que lleva cada uno. Buscar `<div` en la misma línea no basta: un elemento escrito en varias líneas se escapa. No todos son errores: en el `ComboBox` un `li` con `role="option"` y `onClick` sigue el patrón de la lista de opciones, y el teclado lo gestiona el campo.
4. **Las historias.** Una variante nueva sin historia no está terminada, y la comprobación no lo dice.

Los dos comandos de búsqueda no son comprobaciones: encuentran candidatos, y la decisión sigue siendo de la persona.

### Una segunda revisión encargada a otro asistente

Una segunda revisión la puede hacer otro asistente, con la lista de verificación como instrucción. El revisor trabaja en una sesión nueva, sin la conversación de quien escribió el código: si no, hereda sus justificaciones y tiende a darle la razón. Si los dos no están de acuerdo en un punto, decide una persona; y las veces que coinciden dicen algo de la lista de verificación, porque un punto en el que dos revisiones nunca coinciden está mal escrito. El prompt de `ai/example-prompts.md` pide una respuesta punto por punto con sí, no o no verificable, con la línea de código. Un asistente que lee no corrige: después, la lista la tiene que leer una persona. El prompt no tiene acceso a tu navegador, así que los puntos sobre el teclado siguen siendo no verificables hasta que alguien los pruebe.

## Cuándo se ejecutan las comprobaciones

Las comprobaciones se ejecutan en tres momentos, y cada uno tiene una tarea distinta.

- **Mientras trabajas.** Ejecutas la comprobación que afecta al archivo que has tocado: `check:tokens` después de un token, `check:i18n` después de un texto, `lint:css` después de una clase. Evita que los errores se acumulen.
- **Antes del commit.** El `npm run check` completo, incluida la build del catálogo, y la comprobación de las referencias de `CLAUDE.md`. Lo hace por sí solo el archivo `.githooks/pre-commit`, que se describe más adelante en este capítulo.
- **En la pipeline.** `.github/workflows/check.yml` ejecuta las comprobaciones en GitHub, en cada pull request y en cada push a `main`, con seis trabajos en paralelo: la comprobación de las referencias de `CLAUDE.md`; `npm ci` y `npm run check` en la versión activa, en el paquete (apéndice B), otra vez en el paquete pero en Windows, donde npm y la shell se comportan de otra manera, y en la aplicación (apéndice C); y, en las pull requests, la comprobación de los commits que tocan las comprobaciones, que se describe más adelante en este capítulo. El archivo es pequeño, no necesita dependencias y se ejecuta en una máquina propia, así que nadie puede saltárselo. Los trabajos usan Node 22, la versión mínima declarada en `package.json`: así la pipeline prueba el caso más estricto. Por sí sola, sin embargo, no bloquea nada: marca la pull request como fallida. Para impedir la fusión hace falta una regla en la rama `main` (un *ruleset* o una *branch protection* de GitHub) que exija los trabajos de `check.yml`, y la configura a mano el propietario del repositorio, en los ajustes.

### Cuánto cuestan

En la ejecución de este capítulo medimos cada paso, una vez, en un equipo de desarrollo:

| Paso | Tiempo |
|---|---|
| `check:tokens` (cinco comandos) | 0,3 s |
| `check:debts` | 0,2 s |
| `check:i18n` | 0,2 s |
| `check:formats` | 0,4 s |
| `check:dates` | 0,3 s |
| `check:timezones` | 0,3 s |
| `lint:css` | 0,5 s |
| `typecheck` | 0,6 s |
| `build:app` | 0,6 s |
| `build:storybook` | 2,1 s |

*Tabla 17.4: tiempos medidos de los pasos de `npm run check`.*

Todo `npm run check`, con la comprobación de las referencias (0,2 s), tardó unos 5,7 segundos. Los números cambian de un equipo a otro, pero la proporción se mantiene: el catálogo es el paso más lento, unos dos quintos del total. Hoy no hay ningún motivo para saltarse un paso. Cuando el catálogo crezca, llegará la tentación, y la respuesta sigue siendo la misma: las comprobaciones lentas se quedan en `check`. Si las quitas por velocidad, el primero en saltárselas es quien tiene prisa, es decir, quien más las necesita.

### La comprobación antes del commit

Git puede ejecutar un script antes de cada commit, y detener el commit si el script falla. El archivo es `.githooks/pre-commit`, en la raíz de la base de código, y no usa paquetes:

```sh
#!/bin/sh
set -e
root=$(cd "$(dirname "$0")/.." && pwd)
cd "$root"
node ai/check-rules.mjs
cd design-system/chapter-15
npm run check --silent
```

El archivo está en el repositorio, pero Git no lo usa hasta que se lo dices. Lo activas una vez en cada copia del repositorio, desde la raíz de la base de código:

```bash
git config core.hooksPath .githooks
```

En el repositorio de este libro, donde la base de código en inglés está en `translations/code/`, ejecútalo en cambio desde la raíz del repositorio: allí los hooks ejecutan también las comprobaciones en inglés.

Conviene dejar claros tres límites. El primero: quien no ejecuta el comando de activación no tiene la comprobación. El segundo: `git commit --no-verify` se la salta. El tercero: la comprobación lee los archivos tal como están en la carpeta, no solo los cambios añadidos al commit, así que una corrección que se ha quedado fuera del commit la hace pasar igualmente. Por eso la comprobación antes del commit ayuda a quien trabaja, pero no sustituye a la pipeline, que verifica exactamente los commits que se envían.

### Quién toca las comprobaciones

Una comprobación debilitada es el fallo más difícil de ver: `npm run check` sigue en verde, y nadie se da cuenta de que mira menos que antes. `CLAUDE.md` dice que no se modifique un script de comprobación, un umbral o una lista de excepciones sin preguntar, pero es una regla, no una restricción. Para hacerlo visible, la misma carpeta `.githooks/` tiene un segundo archivo, `commit-msg`, que Git ejecuta después de que se haya escrito el mensaje. Lanza `ai/check-guards.mjs`: si el commit toca uno de los scripts de la lista de `CLAUDE.md` (los scripts de `tokens/`, `styles/lint.mjs`, las comprobaciones de textos, formatos, fechas y deudas, las pruebas, los scripts `check-*.mjs` de `ai/` y los del paquete y de la aplicación, los hooks y el workflow de las comprobaciones), el mensaje debe tener una línea como esta:

```text
Check-modified: the known limit of action.primary improves to 2.61, the minimum goes up
```

Sin esa línea el commit se detiene. El mismo script se ejecuta en la pipeline, sobre los commits de cada pull request, así que también se ve a quien se saltó el hook. La línea no impide nada: también la puede escribir un asistente. Y una pull request puede modificar el propio script o el workflow que lo ejecuta: por eso los archivos de las comprobaciones hay que confiarlos a un responsable que apruebe. Hace visible el cambio para quien revisa, que es lo importante: la decisión sigue siendo de una persona, y el capítulo 18 dice de cuál, con `CODEOWNERS`.

**El asistente ejecuta las comprobaciones por sí solo, antes de decir que ha terminado.** Comunica el resultado, aunque sea verde. Esta es la regla que hay que añadir a `CLAUDE.md`, y está en la sección "Reglas para la IA", más adelante. El asistente no usa `--no-verify`: saltarse una comprobación es como apagarla.

## Cuando una comprobación falla

Antes de tocar nada, lee el mensaje completo. No todas las comprobaciones dicen lo mismo:

| Comprobación | Qué dice el mensaje |
|---|---|
| `validate.mjs` | la ruta del token y el problema |
| `build.mjs --check` | qué archivo generado no coincide, y el comando que hay que ejecutar |
| `usage.mjs`, `fixed-colors.mjs`, `lint:css` | el archivo, la línea y el valor encontrado; `fixed-colors.mjs` y `lint:css` también el motivo |
| `contrast.mjs` | la combinación de tema y marca, el par, la relación, el umbral y dónde aparece el par |
| `check:i18n` | el idioma y la clave, sin la línea |
| `check:formats`, `check:dates` | el archivo, la línea y el nombre de la regla, con una sugerencia general al final |
| las pruebas `*.test.mjs` | el nombre del caso, el valor esperado y el obtenido |
| `typecheck` | el archivo, la línea, la columna, el tipo esperado y el encontrado |

*Tabla 17.5: qué dice el mensaje de cada comprobación.*

La comprobación que falla casi siempre tiene razón. La corrección va en la fuente, nunca en el archivo generado:

- `tokens.css` no coincide con `tokens.json`: no modificas `tokens.css`. Ejecutas `npm run build:tokens` después de corregir el JSON, y luego `npm run check`.
- `contrast.mjs` señala un par: corriges el rol en el tema o en la marca, no el componente. Si ningún primitivo sirve, propones uno nuevo.
- `lint:css` señala `dist/app.css is missing`: ejecutas `npm run build:css`, porque la comprobación lee el CSS generado.
- Una clase de Tailwind no existe: buscas el nombre correcto en el tema, o señalas que el tema no lo tiene.
- `check:formats` señala `Intl` en una página: no añades la página a los archivos permitidos. Usas `useFormatters()`, y si la función que necesitas no está, lo señalas.

Hay casos en los que la comprobación se equivoca: una regla que marca un caso legítimo, o un archivo que no se debería leer. En ese caso el cambio toca la comprobación, y quien lo decide es una persona, no el asistente. `CLAUDE.md` lo dice: una comprobación, uno de sus umbrales o una de sus listas de excepciones no se modifican sin preguntar. Para `contrast.mjs` esto vale también para la lista de límites conocidos. No se apaga una comprobación para dejar pasar un cambio, ni siquiera una vez.

## Medir

¿Cuántos errores encuentra cada comprobación, a lo largo del tiempo? El comando escribe el resultado en pantalla y nada más. Para medirlo hace falta un lugar donde anotar los resultados. El formato más sencillo es una tabla en un archivo, una fila por cada error encontrado:

| Fecha | Petición | Error | Encontrado por | Regla o comprobación que falta |
|---|---|---|---|---|
| 2026-12-14 | "añade un botón para confirmar el pedido" | `bg-blue-500` en un ejemplo | `lint:css` | — |
| 2026-12-14 | la misma | texto "Confirm" escrito en el componente | revisión | comprobación de los textos en los archivos `.tsx` |

*Tabla 17.6: formato de un registro de los errores encontrados.*

Las dos filas son un ejemplo del formato, no errores registrados. Las peticiones de `ai/test-requests.md`, del capítulo 16, son un buen punto de partida: son diez, siempre las mismas, y se pueden repetir después de cada cambio de reglas o de comprobaciones. Valen las condiciones escritas en el archivo: al menos cinco repeticiones por petición, modelo y versión anotados, criterios decididos de antemano y un umbral a partir del cual un empeoramiento es una regresión.

Merece la pena medir dos cosas. La primera: qué errores llegan hasta la revisión, es decir, las filas con "revisión" en la cuarta columna. Un error que se escapa de `check` y que encuentra una persona es la prueba de que falta una regla o una comprobación, y la quinta columna dice cuál. La segunda: qué comprobaciones no saltan nunca. Una comprobación que no encuentra nada durante meses puede estar bien hecha, o puede no estar mirando en el lugar correcto. La tabla "Rómpelo y mira" ayuda a distinguir los dos casos.

## Las decisiones abiertas

Faltan tres cosas porque esperan una decisión, no porque nadie las haya escrito. Ninguna de las tres se toma sin una persona.

| Decisión | Qué se gana | Qué cuesta | Dependencia | Alternativa |
|---|---|---|---|---|
| Tamaños fijos en el CSS | cada `px` pasa por un token o por una excepción escrita | tokens de grosor que proponer, o una lista de excepciones que mantener | ninguna | seguir con el comando de búsqueda y la revisión |
| Ejecutor para las funciones `play` y para axe en todas las historias | las tres historias del `ComboBox` y la accesibilidad de todas las historias entran en `check` | un navegador de pruebas que instalar; un `check` más lento | sí, por ejemplo el addon de Vitest con su navegador | abrir las historias a mano, como hoy |
| Pruebas visuales | los cambios involuntarios de aspecto se vuelven visibles | entorno fijo, imágenes de referencia que aprobar, mantenimiento | sí: una herramienta de comparación o un servicio externo | la lista de verificación y el catálogo abierto a mano |

*Tabla 17.7: decisiones abiertas sobre las comprobaciones, con ventajas y costes.*

La pipeline de CI no está en la tabla porque existe: `.github/workflows/check.yml` ejecuta las comprobaciones en cada pull request, como describe la sección "Cuándo se ejecutan las comprobaciones". Solo queda una acción, y no está en el repositorio: la regla en la rama `main` que hace obligatorios los trabajos, que se configura en GitHub.

## Reglas para la IA

Tres cambios en los archivos para el asistente.

**En `CLAUDE.md`**, en la sección "How to work", está el punto de este capítulo: antes de cerrar un trabajo que toca código, ejecutar `npm run check` desde la carpeta `design-system/chapter-15/`, comunicar el resultado aunque sea verde, corregir la fuente si una comprobación falla y no modificar un script de comprobación, uno de sus umbrales o una de sus listas de excepciones sin preguntar. Los scripts nuevos están en `tokens/`, que ya está en la lista. El punto dice también que no hay que saltarse la comprobación antes del commit con `--no-verify`.

**También en `CLAUDE.md`**, las reglas 1 y 15 nombran su comprobación: `tokens/fixed-colors.mjs` para los colores, `tokens/contrast.mjs` para el contraste, con la lista de límites conocidos que no se cambia sin preguntar.

**En `ai/example-prompts.md`** está el prompt de revisión: sigue la lista de verificación y pide una lista sin cambios, con una línea por punto.

## El repositorio después de este capítulo

Cambian estos archivos:

- `design-system/chapter-15/tokens/fixed-colors.mjs` y `tokens/contrast.mjs`, nuevos;
- `design-system/chapter-15/package.json`: `check:tokens` ejecuta los dos scripts después de `usage.mjs` (el paso `check:debts`, que completa los diez pasos de `check`, es del capítulo 18);
- `.githooks/pre-commit` y `.githooks/commit-msg`, nuevos, en la raíz, con `ai/check-guards.mjs`;
- `.github/workflows/check.yml`, nuevo: las comprobaciones en cada pull request y en `main`;
- `CLAUDE.md`: el punto sobre la ejecución de `check` y sobre `--no-verify`, y el nombre de la comprobación en las reglas 1 y 15;
- `design-system/README.md`: dice que el capítulo no tiene una carpeta propia y que sus dos scripts están en la versión 15;
- el texto del apéndice B: dice que la carpeta de referencia tiene ahora el script del contraste.

Los componentes, los tokens y las historias no cambian. Todas las comprobaciones enumeradas, incluidas las de los capítulos 11–13, están en `design-system/chapter-15/`; la comprobación de las referencias está en `ai/`.

## Pruébalo

Desde la carpeta `design-system/chapter-15/`, ejecuta `npm run check`. El resultado esperado es este:

- `tokens.json`: `52 valid tokens`, con los archivos generados al día;
- `Colors: no color written by hand in components and pages`;
- los cinco límites conocidos del contraste, todos en el tema oscuro, y después `Contrast: 76 pairs in 4 theme and brand combinations, none below the threshold outside the known limits`;
- `check:debts` no falla e imprime tres avisos, uno por cada una de las deudas `texts`, `contrast` y `px`: `warning: texts: no date in "Due": the system owner decides it`, y lo mismo para las otras dos, y después `Debts: 3 declared in docs/debts.md; px: 24 out of a cap of 24.`. Ninguna de las tres tiene fecha todavía; el capítulo 18 explica por qué el aviso es el esperado;
- `Translations: 60 keys, 5 languages, no problems`;
- `Formats: no use of Intl or of language codes outside the formats module`, y las pruebas de formatos con `fail 0`;
- `Dates: no direct use that shifts the day and no hand-written offset`, y las pruebas de fechas y de zonas horarias con `fail 0`;
- `Utilities: all classes exist, no arbitrary values or numeric scale`;
- `tsc` sin mensajes;
- la build de la aplicación termina con `✓ built in` y el tiempo, la del catálogo con `Storybook build completed successfully`. Entre las dos aparece el aviso de Storybook sobre TypeScript 7, descrito en el capítulo 9: es el esperado, y no es un error.

Después intenta romper una comprobación, para ver que salta. En `examples/button-tailwind.html` cambia `bg-action-primary` por `bg-blue-500`, ejecuta `npm run lint:css` y espera este error:

```text
examples/button-tailwind.html:15: "bg-blue-500" — class that exists neither in the theme nor in the components
```

Deja la clase como estaba. Después elige otra fila de la tabla "Rómpelo y mira" y repite.

Desde la raíz de la base de código, ejecuta `node ai/check-rules.mjs`: debe decir que existen todas las referencias de `CLAUDE.md`. Por último ejecuta `sh .githooks/pre-commit` (en Windows, desde Git Bash): debe hacer lo mismo y terminar sin errores.

## Preguntas frecuentes

**Si `check` pasa, ¿está terminado el trabajo?**
No. `check` no ve la accesibilidad en ejecución, las funciones `play`, el aspecto ni los textos escritos dentro de los componentes; de los tamaños fijos cuenta los `px` frente a un tope (capítulo 18), pero no verifica que cada uno pase por un token. Pasa, y la lista de verificación sigue siendo necesaria.

**¿Por qué pasa el contraste si cinco pares están por debajo del umbral?**
Porque esos cinco son límites declarados: la forma del botón sobre el fondo oscuro, que se apoya en el texto blanco. El script los imprime en cada ejecución, para que nadie los olvide, y falla si uno baja de su mínimo o ya no hace falta. Corregirlos significa elegir colores más claros para el tema oscuro: un verde para el primario, un rojo para el de peligro y un morado para la marca 2. Son primitivos nuevos, que hay que proponer.

**¿Por qué no añadir ya la prueba visual?**
Porque necesita una dependencia nueva, y el repositorio no añade ninguna sin confirmación. También necesita un entorno fijo y una decisión sobre cuántas combinaciones capturar.

**¿Por qué falla una comprobación si el código parece correcto?**
Porque la comprobación mira la forma, no la intención. `dark:bg-surface-subtle` parece correcto, pero la regla lo rechaza porque el tema ya cambia los roles.

**¿Quién decide cuándo cambiar una comprobación?**
Una persona. La comprobación es una regla del proyecto, y cambiarla cambia la calidad de todo lo que viene después.

## Resumen

La verificación tiene tres niveles. El primero son las comprobaciones automáticas de `npm run check`: tokens, colores escritos a mano, contraste por tema y marca, deudas declaradas, traducciones, formatos, fechas, zonas horarias, clases, tipos y builds, en unos cinco segundos. La comprobación antes del commit las ejecuta por sí sola, pero se puede saltar; la pipeline en GitHub las repite en cada pull request, y esa no se puede saltar. El segundo son las herramientas que existen pero no forman parte de `check`, como el panel de accesibilidad, las funciones `play` y la comprobación de las referencias de `CLAUDE.md`. El tercero es la persona que lee con la lista de verificación, ayudada por dos comandos de búsqueda. Una comprobación se prueba rompiéndola, y sus mensajes se leen completos. Lo que falta, es decir, los tamaños fijos, las pruebas visuales y la ejecución automática de las funciones `play` y de axe, se declara como trabajo abierto, con la decisión que espera.

## Errores comunes

- **La comprobación de los tokens falla después de un cambio en `tokens.json`.** El archivo generado está desactualizado. Ejecuta `npm run build:tokens` y después `npm run check`.
- **El contraste falla después de una marca nueva.** El color de la marca no pasa en una de las cuatro combinaciones, a menudo en el tema oscuro. Eliges otro primitivo para la marca; no añades el par a los límites conocidos sin preguntar.
- **`lint:css` no encuentra las clases que acabas de añadir.** La comprobación lee `dist/app.css`. Ejecuta `npm run build:css` o el comando completo.
- **El catálogo no se construye, pero la aplicación sí.** Una historia pasa una propiedad que el componente no acepta. Corrige la historia, no el componente.
- **Una prueba de interacción muestra FAIL solo en el catálogo.** La función `play` no se ejecuta en `check`. El problema está en la historia o en el componente, no en el comando.
- **El commit pasa sin comprobaciones.** La comprobación antes del commit no está activa en esta copia del repositorio. Ejecuta `git config core.hooksPath .githooks`.
- **El commit se detiene con "the commit modifies 1 check files".** El commit toca un script de comprobación, y el mensaje no tiene la línea `Check-modified:`. Si el cambio se pidió, añade al mensaje la línea con el motivo; si no, sácalo del commit y pregunta.
- **La pull request está en rojo pero se puede fusionar igualmente.** Falta la regla en la rama `main` que exige los trabajos de `check.yml`: se configura en los ajustes del repositorio en GitHub.
- **La comprobación dice que todo está bien, pero un botón está mal.** La comprobación no ve el aspecto. Hace falta la lista de verificación.

## Preguntas de repaso

- [ ] `npm run check` termina sin errores desde la carpeta `design-system/chapter-15/`.
- [ ] `fixed-colors.mjs` y `contrast.mjs` han pasado dentro de `check:tokens`, y los límites conocidos impresos son cinco.
- [ ] Cada comprobación enumerada en la tabla se ha ejecutado, o la fila dice que no existe.
- [ ] Se ha probado al menos una fila de la tabla "Rómpelo y mira", y el mensaje fue el esperado.
- [ ] `node ai/check-rules.mjs` pasa desde la raíz de la base de código.
- [ ] `sh .githooks/pre-commit` termina sin errores.
- [ ] En GitHub, la última ejecución de `check.yml` está en verde, y una regla en la rama `main` la exige.
- [ ] Se ha aplicado la lista de verificación a una pantalla, y cada punto tiene un sí, un no o un no verificable.

## Ejercicio

Elige una pantalla de la versión activa, por ejemplo la pantalla de lista de `example-app/enterprise.tsx`. Aplica la lista de verificación para la revisión punto por punto. Para cada punto con "no", escribe la línea de código y la comprobación que debería haberlo encontrado. Si ninguna comprobación lo encuentra, has encontrado un hueco: anótalo en la tabla de la sección "Medir", sin corregir la comprobación.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *axe-core* (Deque Systems), `https://github.com/dequelabs/axe-core`.
- *Accessibility tests* (Storybook), `https://storybook.js.org/docs/writing-tests/accessibility-testing`.
- *Vitest addon* (Storybook), `https://storybook.js.org/docs/writing-tests/integrations/vitest-addon`.
- *githooks*, con `pre-commit`, `commit-msg` y `core.hooksPath` (Git), `https://git-scm.com/docs/githooks`.
- *About rulesets* y *About protected branches* (GitHub), `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` y `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`.
