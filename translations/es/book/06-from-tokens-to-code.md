<!--
Nivel: intermedio
Dependencias: capítulos 2 y 5
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 6: de los tokens al código

**Nivel: intermedio.** Al final del capítulo sabrás generar `tokens.css` y `tokens.ts` a partir de `tokens.json` con un script de build, y comprobar que se mantienen sincronizados.

Hasta aquí, el sistema de diseño está hecho de archivos HTML y CSS y de un `tokens.json`. Sirven para aprender, pero en una empresa no bastan. Hay varios equipos, varias aplicaciones, varias personas que tocan los mismos tokens, y nadie quiere copiar a mano un color de un archivo a otro.

Este capítulo abre la segunda parte del libro. El sistema de diseño deja atrás los archivos escritos a mano y se convierte en un paquete de código. El primer paso afecta a los tokens: `tokens.json` sigue siendo la fuente de verdad, y todo lo demás se genera a partir de él.

El código está en `design-system/chapter-06/`. Respecto al capítulo 5, no cambian ni los componentes ni los valores de los tokens: cambia cómo llegan los valores al CSS y al código.

## El límite de copiar a mano

![Antes y después: tokens.json y tokens.css copiados a mano, con cada cambio hecho dos veces; después, tokens.json como única fuente y los dos archivos generados con npm run build:tokens](images/06-01-hand-copy-vs-generated.svg)

*Figura 6.1: antes, dos archivos sincronizados a mano; después, una sola fuente escrita a mano y los archivos generados por `npm run build:tokens`.*

En los capítulos 2 y 5 mantuvimos sincronizados dos archivos: `tokens.json` y `tokens.css`. Cada cambio había que hacerlo en los dos, y la disciplina era la única comprobación. El capítulo 5 es un ejemplo: cambiamos cuatro valores de fuente, añadimos tres puntos de corte y un token de altura, y cada cambio era una ocasión más para equivocarse.

Cuando hay más de un equipo, la disciplina no basta. Una persona actualiza el color en el JSON y se olvida del CSS. Otra copia el CSS en un proyecto que nunca lo recibió. Al cabo de seis meses, nadie sabe cuál de los dos archivos es el correcto.

La solución no es tener más cuidado. Es eliminar la copia: un solo archivo escrito a mano, y todos los demás generados a partir de él.

Lo que sigue siendo válido de la primera parte: los tokens, su estructura en tokens primitivos y roles, los componentes y las reglas de uso. Solo cambia la forma en que los valores llegan al código.

## TypeScript

El código que usa los tokens desde JavaScript está escrito en TypeScript. La elección tiene una razón precisa: un tipo es una regla que el compilador comprueba. Si el token `semantic.color.action.primary` se escribe `semantic.color.action.primay`, el compilador señala el error antes de que la página esté lista, no cuando un usuario ve el botón sin color.

Pero el compilador hay que ejecutarlo. Node.js puede ejecutar un archivo `.ts`, pero lo hace quitando los tipos sin comprobarlos: el archivo con la errata se ejecuta tranquilamente e imprime el valor. Solo `tsc`, el compilador de TypeScript, hace la comprobación.

Para seguir el libro no hace falta convertirse en experto en TypeScript. Bastan tres cosas:

- un tipo se escribe después de los dos puntos, como en `name: string`;
- un objeto `as const` dice que sus valores no cambian;
- un tipo se puede construir a partir de los valores de un objeto, como en `keyof typeof tokens`.

El proyecto requiere una versión LTS de Node.js, la 22.18 o posterior. Los scripts que leen y generan los tokens son archivos `.mjs`, JavaScript sin bibliotecas: funcionan en cuanto clonas el repositorio, sin instalar nada. La única dependencia es de desarrollo, `typescript`, y sirve para un solo comando, `npm run typecheck`. Se instala una vez con `npm install`. El `tsconfig.json` activa las comprobaciones más estrictas.

### El repositorio de este capítulo

```text
design-system/chapter-06/
├── package.json       # scripts: validate:tokens, build:tokens, check:tokens, typecheck, check
├── tsconfig.json      # TypeScript checks
├── .gitattributes     # line endings of the generated files
└── tokens/
    ├── tokens.json    # source of truth, written by hand
    ├── lib.mjs        # reading and resolving the tokens
    ├── validate.mjs   # checks on tokens.json
    ├── build.mjs      # generates tokens.css and tokens.ts
    ├── usage.mjs      # checks the CSS variables used by the components
    ├── example.ts     # example of using tokens.ts, written by hand
    ├── tokens.css     # generated
    └── tokens.ts      # generated
```

## Generar en lugar de copiar

![Cadena de generación: tokens.json pasa por validate y build; build escribe tokens.css y tokens.ts; usage comprueba los componentes, typecheck comprueba los tipos](images/06-02-token-generation-pipeline.svg)

*Figura 6.2: la cadena de generación, de `tokens.json` a los archivos generados y las comprobaciones.*

La cadena es sencilla. El archivo `tokens.json` en formato DTCG, el estándar visto en el apéndice A, pasa por un script de build. El script produce los archivos que usa el código.

### La cadena en resumen

```text
tokens.json (DTCG)  →  validate  →  build  →  tokens.css  →  usage (components)
                                          →  tokens.ts   →  typecheck
```

Para esta build existen herramientas ya hechas. **Style Dictionary** es la más extendida: lee tokens DTCG, los transforma con reglas configurables y produce CSS, JavaScript, TypeScript y más. **Terrazzo** es más reciente y sigue el mismo esquema. Un script propio, como el de este capítulo, tiene un coste distinto: cero dependencias y un comportamiento que se lee en una hora, pero hay que mantenerlo.

Este libro usa su propio script, por dos razones. La primera: ves cada paso, y es más fácil entender qué ocurre con una referencia. La segunda: la versión 2025.10 del estándar, la del apéndice A, es estable, pero las herramientas todavía se están poniendo al día. Los colores escritos como objetos con `components` y las dimensiones con `value` y `unit` son las novedades que una herramienta quizá todavía no lea. Si el proyecto crece, Style Dictionary es la elección natural: antes de adoptarla, o de adoptar cualquier otra herramienta, comprueba que admita la 2025.10.

### La primera salida: tokens.css

El script lee todos los tokens y los escribe como variables CSS. El nombre de la variable se obtiene de la ruta DTCG con dos reglas:

- se eliminan los grupos `semantic.` y `typography.`: en el JSON ayudan a organizar, pero en el CSS serían ruido;
- los puntos se convierten en guiones, y el camelCase se convierte en guiones: `primaryHover` pasa a ser `primary-hover`.

Así, `semantic.color.action.primaryHover` se convierte en `--color-action-primary-hover`. Es la regla del capítulo 2, que hasta ahora solo estaba escrita: ahora está en el código.

Un color se escribe en hexadecimal, calculado a partir de `components`. En el estándar, el valor real de un color son sus componentes; `hex` es opcional, una comodidad para quien lee. Si está, el validador comprueba que describa el mismo color.

Una referencia como `{color.brand.700}` se convierte en `var(--color-brand-700)`. El CSS sigue siendo legible: quien mira la variable ve que es un rol que apunta a un token primitivo, y cambiar el token primitivo cambia todos los roles que lo usan.

El archivo generado tiene los mismos nombres y los mismos valores que el `tokens.css` escrito a mano en el capítulo 5: 48 variables en total, ninguna que falte, ninguna distinta. Solo cambia el orden de las líneas, porque la versión generada sigue el orden de `tokens.json` y no el orden en que lo escribimos a mano. Puedes comprobarlo tú: ordena las líneas de los dos archivos y compáralas (es uno de los pasos de la sección "Pruébalo").

Entre las 48 están los tres puntos de corte del capítulo 5, `--layout-breakpoint-sm`, `-md` y `-lg`. Como variables CSS siguen sin poder usarse dentro de `@media`, por el límite del lenguaje visto en el capítulo 5: el archivo `docs/breakpoint.md` sigue siendo la referencia para las media queries. En `tokens.ts`, en cambio, los puntos de corte se vuelven útiles: el código JavaScript puede pasarlos a `matchMedia`.

### La segunda salida: tokens.ts

El segundo archivo es `tokens.ts`. Tiene tres cosas:

- `tokens`: un objeto plano, con la ruta completa del token como clave y el valor ya resuelto, como cadena lista para el CSS. Una referencia se sustituye por el valor final: `semantic.color.action.primary` es `"#1f6f78"`, no un puntero. Las dimensiones son `"16px"` o `"1rem"`, la familia de fuentes es la misma lista que en el CSS, y el peso es `"400"`.
- `TokenName`: el tipo unión de todos los nombres. Un nombre que no existe no compila.
- `cssVar`: el nombre de la variable CSS de cada token, sin `var()`: `cssVar['semantic.color.action.primary']` es `"--color-action-primary"`.

```ts
import { tokens, type TokenName } from './tokens.ts';

const name: TokenName = 'semantic.color.action.primary'; // compiles
const typo: TokenName = 'semantic.color.action.primay'; // error with npm run typecheck
```

El import lleva la extensión `.ts`. Node la exige, y el `tsconfig.json` la permite con la opción `allowImportingTsExtensions`.

En este capítulo ninguna página importa `tokens.ts`: el navegador no lee TypeScript. Lo usarán la aplicación de ejemplo y los componentes React, desde el capítulo 8, a través de su herramienta de build. Mientras tanto, el archivo `tokens/example.ts` muestra cómo usarlo, y sirve de prueba para el compilador: contiene justo la línea con la errata, marcada con `// @ts-expect-error`. Si el compilador dejara de ver el error, `npm run typecheck` fallaría.

### Cómo se resuelven las referencias

![El mismo token en dos salidas: tokens.css conserva la referencia var(--color-brand-600), tokens.ts contiene el valor hexadecimal ya resuelto](images/06-03-references-css-vs-ts.svg)

*Figura 6.3: el mismo token en `tokens.css`, donde la referencia se mantiene, y en `tokens.ts`, donde ya está resuelta.*

Una referencia puede apuntar a un token que a su vez apunta a otro. El script sigue la cadena hasta el valor final, y se detiene con un error en dos casos: la referencia no existe, o la cadena vuelve sobre sí misma.

Para `tokens.css` la cadena no se resuelve: la referencia sigue siendo `var(...)`, y la resuelve el navegador. Para `tokens.ts` sí se resuelve, porque el código necesita un valor, no un puntero. Las dos versiones son coherentes porque salen de la misma función de lectura.

## Los archivos generados

Los archivos `tokens.css` y `tokens.ts` no se editan a mano. Cada uno empieza con una cabecera que lo dice:

```css
/*
 * Generated by tokens/build.mjs from tokens.json. Do not edit by hand.
 */
```

La regla también vale para el asistente de IA, y debe escribirse en `CLAUDE.md`: para cambiar un valor, se edita `tokens.json` y después se regenera. Un asistente que lee `tokens.css` y lo corrige a mano crea la divergencia que el capítulo quiere eliminar.

Queda una pregunta práctica: ¿los archivos generados se guardan en el repositorio o no?

- **Guardarlos**: el código se puede importar sin ejecutar la build, y en una revisión se ve enseguida cómo ha cambiado un valor. El coste es que el repositorio contiene archivos que se pueden regenerar, y un cambio en `tokens.json` produce un diff también en los archivos generados.
- **No guardarlos**: el repositorio queda más limpio, pero quien clona el proyecto debe ejecutar la build antes de usarlo, y quien no la ejecuta ve errores extraños.

Este libro los guarda. El diff de un cambio de color muestra el valor antiguo y el nuevo, en `tokens.json` y en los archivos generados: es más fácil de revisar. La comprobación de que los archivos están al día está en el propio script, como verás más adelante en el capítulo.

### Con varias personas en el mismo archivo

Cuando dos personas cambian tokens en ramas distintas, el conflicto aparece también en los archivos generados, que nadie escribió a mano. No se resuelve ahí: se resuelve en `tokens.json`, después se regenera, y los archivos generados vuelven a ser coherentes por sí solos. Si alguien se olvida de regenerar, `npm run check:tokens` falla, y en la pipeline del capítulo 17 bloquea el cambio antes de que entre en la rama principal. Con muchos equipos en el mismo sistema, la alternativa es no guardar los archivos generados y crearlos en la pipeline o en el momento de la publicación. El capítulo 18 explica quién decide qué camino tomar, y quién aprueba un cambio de tokens.

El comando de build es:

```bash
npm run build:tokens
```

Hay que ejecutarlo después de cada cambio en `tokens.json`, antes del commit. Primero ejecuta la validación: si `tokens.json` tiene un error, no genera nada. El script `check:tokens` hace el mismo trabajo sin escribir: termina con un error si los archivos generados no coinciden con `tokens.json`.

En Windows hay un detalle. Git puede reescribir los archivos con finales de línea de Windows, y una comparación byte a byte diría que los archivos generados no están al día aunque lo estén. La comprobación ignora los finales de línea, y el archivo `.gitattributes` de la carpeta pide a Git que los mantenga en formato Unix para los archivos generados. El mismo archivo los marca como `linguist-generated`: GitHub contrae su diff en las revisiones, así quien revisa un cambio mira primero `tokens.json`.

## Comprobaciones

La copia a mano de los capítulos 2 y 5 desaparece. La necesidad de comprobar no desaparece: se traslada a `tokens.json` y a la build.

![Las cuatro comprobaciones de npm run check: validate sobre tokens.json, check:tokens sobre los archivos generados, usage sobre los componentes, typecheck sobre los tipos](images/06-04-four-checks.svg)

*Figura 6.4: las cuatro comprobaciones que ejecuta `npm run check`, en local y en la pipeline.*

Antes de generar los archivos, `validate.mjs` lee `tokens.json` y comprueba que:

- cada token tiene un tipo, escrito en el token o en el grupo que lo contiene, como prevé el estándar, y el tipo es uno de los que usa el sistema (`color`, `dimension`, `fontFamily`, `fontWeight`, `number`). El estándar tiene otros, como `duration` o `shadow`: se añaden al validador cuando hacen falta;
- cada referencia existe, tiene el mismo tipo que el token que la usa y no crea ciclos;
- cada color tiene `colorSpace: "srgb"` y tres `components` entre 0 y 1; si también tiene un `hex`, debe coincidir con los `components`, dentro de la tolerancia del redondeo (cada componente por 255, a menos de medio punto del byte);
- cada dimensión tiene un valor numérico y una unidad, `px` o `rem`;
- cada rol semántico tiene una `$description`;
- dos tokens distintos no producen el mismo nombre CSS.

Desde el capítulo 15 el validador también comprueba la forma del archivo (en este capítulo todavía no lo hace): un nombre con `.`, `{` o `}` es un error, porque rompería las referencias; una clave con `$` que el estándar no prevé es una "propiedad desconocida"; un token que además tiene hijos es un error. El apéndice A dice qué claves del estándar rechaza el repositorio porque la build no las admite.

El script lista todos los problemas, con la ruta de cada token. El mensaje es el que necesitas para corregirlo: `color.brand.600: hex #1f6f79 does not match components`.

La comprobación del color es la más útil. Un `hex` escrito a mano puede no coincidir con los componentes: quien lee el archivo ve un color, mientras que el CSS, calculado a partir de los componentes, usa otro. Y otra herramienta, por ejemplo un plugin de Figma que lee `tokens.json`, podría usar cualquiera de los dos. El validador encuentra la diferencia en una línea.

### ¿Los componentes usan tokens que existen?

La errata más frecuente no está en `tokens.json` ni en el TypeScript. Está en el CSS de los componentes, y es la que el asistente de IA comete más a menudo: `var(--color-action-primay)`. El navegador no da errores: ignora la regla, y el botón se queda sin color.

El script `usage.mjs` lee los archivos CSS, HTML y JavaScript de `components/` y comprueba que cada `var(--…)` sea un token. Se admite una variable declarada en el propio componente. El mensaje indica el archivo y la línea:

```text
components/button/button.css:28: --color-action-primay is not a token
```

`check:tokens` lo ejecuta después de la comprobación de los archivos generados.

### La build en la pipeline

En una empresa, la build no se ejecuta a mano. El mismo comando se ejecuta en la integración continua, con cada cambio:

```bash
npm ci
npm run check
```

`npm run check` ejecuta `check:tokens` (validación, archivos generados al día, variables usadas por los componentes) y después `typecheck`.

Si falla, el cambio no se fusiona. La comprobación es la misma que el desarrollador ejecuta en local, así que no hay diferencia entre su equipo y el servidor. El libro no añade un archivo de pipeline, porque depende de la herramienta que use cada empresa. El comando, en cambio, es este.

## Reglas para la IA

Las reglas de este capítulo entran en `CLAUDE.md`, porque el asistente debe seguirlas siempre:

- edita solo `tokens/tokens.json`;
- después del cambio, ejecuta `npm run build:tokens`, y después `npm run check`;
- no edites nunca `tokens.css` ni `tokens.ts`: son generados. Si una comprobación falla, la corrección va en `tokens.json` o en el componente;
- si un componente necesita un token nuevo, proponlo primero; después de la confirmación, añádelo a `tokens.json` con la `$description`, y regenera.

Una regla de `CLAUDE.md` hay que cambiarla, no solo añadir otra. Hasta el capítulo 5 decía que se propusiera un token nuevo "en `tokens.json` y `tokens.css` a la vez". Si eso se queda, el asistente tiene dos instrucciones que se contradicen, y tarde o temprano sigue la equivocada. Cuando una instrucción se vuelve falsa, hay que quitarla.

El prompt de ejemplo del libro cambia en consecuencia. En lugar de "cambia el color del botón en el CSS", pasa a ser:

> El botón primario debe ser más oscuro. Cambia la referencia de `semantic.color.action.primary` en `tokens/tokens.json`, sin tocar los tokens primitivos, después regenera con `npm run build:tokens` y verifica con `npm run check`. No toques los archivos generados.

El prompt dice que se cambie la referencia, no el token primitivo: `color.brand.600` también lo usan otros roles, y cambiarlo los movería todos. Es la distinción del capítulo 2, y vale la pena escribirla en el prompt.

## El repositorio después de este capítulo

```text
design-system/chapter-06/
├── package.json       # new, with typescript as the only development dependency
├── tsconfig.json      # new
├── .gitattributes     # new
├── .gitignore         # new: excludes node_modules/
├── tokens/
│   ├── tokens.json    # values unchanged from chapter 5
│   ├── lib.mjs        # new
│   ├── validate.mjs   # new
│   ├── build.mjs      # new
│   ├── usage.mjs      # new
│   ├── example.ts     # new
│   ├── tokens.css     # generated, same 48 variables as chapter 5
│   └── tokens.ts      # generated, new
├── components/        # unchanged from chapter 5
└── docs/              # breakpoint.md: the step for changing a breakpoint now regenerates the files
```

Los componentes no cambian: siguen usando las variables CSS, que tienen los mismos nombres que antes. Un componente escrito en el capítulo 3 funciona igual sin cambios.

## Pruébalo: del JSON al CSS

Abre un terminal en la carpeta `design-system/chapter-06/`.

1. Ejecuta `npm install`, una sola vez: instala el compilador de TypeScript.
2. Ejecuta `npm run check`. Debe decir que los 48 tokens son válidos, que los archivos generados están al día y que los componentes usan solo tokens, y la comprobación de tipos no debe imprimir errores.
3. Abre `tokens/tokens.json` y busca `semantic.color.action.primary`. Cambia la referencia a `{color.brand.700}`.
4. Ejecuta de nuevo `npm run check:tokens`. Debe fallar y decir que `tokens.css` y `tokens.ts` no están al día.
5. Ejecuta `npm run build:tokens`. Los archivos generados cambian.
6. Abre `tokens/tokens.css` y busca `--color-action-primary`. Ahora es `var(--color-brand-700)`. Fíjate en algo que ningún script señala: ahora `primary` y `primaryHover` tienen el mismo color, y el botón ya no cambia al pasar el ratón.
7. Devuelve la referencia a `{color.brand.600}` y regenera.

Ahora prueba tres errores, uno cada vez, dejándolo todo como estaba después de cada uno:

- En `tokens.json`, cambia el `hex` de `color.brand.600` a `#1f6f79`, sin tocar los `components`, y después ejecuta `npm run build:tokens`. Debe señalar `color.brand.600: hex #1f6f79 does not match components`, sin generar nada.
- En `components/button/button.css`, escribe `--color-action-primay` en lugar de `--color-action-primary`, y después ejecuta `npm run check:tokens`. Debe indicar el archivo y la línea de la errata.
- En `tokens/example.ts`, borra la línea `// @ts-expect-error`, y después ejecuta `npm run typecheck`. El compilador señala la errata y sugiere el nombre correcto.

Por último, si todavía tienes la carpeta del capítulo 5, compara las variables: ordenadas, deben ser idénticas. En Linux o macOS, y en Windows con Git Bash, que se instala con Git: `diff <(grep -o -- '--[a-z0-9-]*:.*' ../chapter-05/tokens/tokens.css | sort) <(grep -o -- '--[a-z0-9-]*:.*' tokens/tokens.css | sort)` no imprime nada.

## Preguntas frecuentes

**¿Por qué no usar simplemente Style Dictionary?** Puedes, y para un proyecto grande es una buena elección. En este libro, nuestro propio script muestra cada paso, desde la lectura de las referencias hasta la escritura del CSS. Cuando el proyecto crece, la transición es sencilla: las reglas de nombres siguen siendo las mismas.

**¿Necesito `tokens.ts` si solo uso CSS?** Lo necesitas cuando el código JavaScript o TypeScript tiene que leer un valor, por ejemplo para un gráfico que usa el color de la marca, o un punto de corte que pasar a `matchMedia`. Sin esa necesidad, el archivo puede quedarse: cuesta poco, y el tipo `TokenName` evita errores al escribir. Para el CSS, la comprobación equivalente es `usage.mjs`.

**¿Por qué una dependencia, si los scripts no tienen ninguna?** Porque solo el compilador hace la comprobación de tipos, y escribir uno no tiene sentido. La dependencia es de desarrollo: no acaba en el código que llega al navegador, y solo sirve para `npm run typecheck`. Todo lo demás funciona incluso sin `npm install`.

**¿Puedo cambiar los nombres de las variables?** Sí, pero es un cambio que rompe todos los componentes que las usan. El nombre viene de la ruta DTCG: si cambias la ruta, cambias la variable. Por eso el capítulo 2 decía que eligieras los nombres con cuidado antes de construir encima.

**¿El tipo `TokenName` cambia si añado un token?** Sí, y es el comportamiento buscado: el código que usa el nombre nuevo compila, el que usa un nombre antiguo ya eliminado no.

## Resumen

- `tokens.json` es la fuente de verdad: `tokens.css` y `tokens.ts` se generan a partir de él, y no se editan a mano.
- El script de build no tiene dependencias: lee DTCG, resuelve las referencias y escribe el CSS y el TypeScript. La única dependencia, de desarrollo, es el compilador de TypeScript.
- El validador comprueba el JSON antes de la build, y `check:tokens` falla si los archivos generados no están al día o si un componente usa una variable que no existe.
- El `tokens.css` generado tiene las mismas 48 variables que el del capítulo 5, con los mismos valores.
- Con `npm run typecheck`, TypeScript impide usar un nombre de token que no existe. Node por sí solo ejecuta el archivo quitando los tipos, sin comprobarlos.
- Las reglas para la IA entran en `CLAUDE.md`: editar `tokens.json`, regenerar, no tocar los archivos generados.

En el capítulo siguiente los tokens se convierten en el tema de Tailwind, generado a partir del mismo `tokens.json`. Los componentes tipados llegan en el capítulo 8, con React.

## Errores comunes

**Editar el CSS generado.** Parece más rápido, pero la siguiente build borra el cambio, y nadie se da cuenta hasta que el valor vuelve al antiguo. Edita siempre `tokens.json`.

**Un `hex` que no coincide con los componentes.** El CSS se genera a partir de los componentes, mientras que quien lee el archivo mira el `hex`. Si no coinciden, dos partes del sistema dicen cosas distintas. El validador lo señala.

**Una errata en una variable CSS.** `var(--color-action-primay)` no da errores en el navegador: la regla desaparece en silencio. `check:tokens` la encuentra en los componentes; para las páginas escritas fuera de `components/`, hay que extender la comprobación también a ellas.

**Una referencia que apunta al token equivocado.** `{color.brand.700}` en lugar de `{color.brand.600}` pasa la validación, porque la referencia existe. Por eso sigue haciendo falta una comprobación visual, aunque todos los scripts estén en verde.

**Olvidar la build antes del commit.** El `check` de la pipeline lo señala, pero es mejor darse cuenta antes: ejecuta `npm run build:tokens` en local.

**Añadir un rol semántico sin `$description`.** El validador lo rechaza. No es un capricho: sin descripción, el token no dice dónde se usa, y el asistente de IA lo usará donde encaje por casualidad.

## Preguntas de repaso

- [ ] `tokens.json` es el único archivo escrito a mano entre los archivos de tokens.
- [ ] `npm run check` pasa: tokens válidos, archivos generados al día, componentes que usan solo tokens, tipos correctos.
- [ ] Ningún `hex` contradice sus `components`.
- [ ] Cada rol semántico tiene una `$description`.
- [ ] `CLAUDE.md` dice que no se editen `tokens.css` ni `tokens.ts`, y ya no contiene la regla de actualizar `tokens.css` a mano.
- [ ] Los archivos generados tienen finales de línea Unix (`.gitattributes`).
- [ ] Los componentes siguen usando las mismas variables CSS que en el capítulo 5.

## Ejercicio

El botón `button--danger` usa `text.onAction`, es decir, el blanco, para su texto. Hoy está bien, pero en el capítulo 14, con el tema oscuro, el texto sobre rojo y el texto sobre verde petróleo podrían tener que ser distintos. Prepara el rol: añade un token `semantic.color.text.onDanger` que use `{color.white}`, con una `$description` que diga dónde se usa y por qué no coincide con `onAction`. Después:

1. ejecuta `npm run build:tokens`, y comprueba que `tokens.css` contiene `--color-text-on-danger`;
2. prueba a escribir un token que apunte a `{color.brand.999}`, y comprueba que el validador lo señala;
3. en `tokens/example.ts`, añade una línea que use `cssVar['semantic.color.text.onDanger']`, y comprueba con `npm run typecheck` que el tipo la acepta;
4. usa `--color-text-on-danger` en el CSS de `button--danger`, y comprueba con `npm run check:tokens` que el nombre es correcto.

Un rol nuevo con el mismo valor que otro no es un duplicado si los dos sirven para cosas distintas: la `$description` es el sitio para decirlo.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
