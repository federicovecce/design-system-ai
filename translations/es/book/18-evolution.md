<!--
Nivel: avanzado
Dependencias: capítulos 2, 16 y 17, apéndices A y B
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 18: evolución

**Nivel: avanzado.** Al final del capítulo sabrás cambiar el sistema de diseño sin romper las aplicaciones: cómo añadir, renombrar, retirar, avisar y decidir quién aprueba.

Un sistema de diseño nunca está terminado. Cambia un color de la marca, nace un componente que nadie había previsto, un nombre elegido al principio ya no encaja, sale una versión nueva de una herramienta de la que depende el sistema. Cada cambio toca aplicaciones que no se ven desde el repositorio del sistema, y algunas de esas aplicaciones no las actualiza nadie durante meses.

Este es sobre todo un capítulo de método. No añade componentes ni tokens, y no cambia la versión activa del sistema de diseño, que sigue siendo `design-system/chapter-15/`. Lo que explica es cómo cambiar sin romper: cómo añadir, cómo renombrar, cómo retirar, cómo avisar a quien usa el sistema y quién decide qué entra.

El capítulo no tiene componentes nuevos, así que no crea una carpeta chapter-18 en `design-system/`: lo dice también `design-system/README.md`, y lo dice el texto que sigue. En cambio, añade tres comprobaciones a la versión activa, para que las reglas de cambio que se pueden verificar no se queden en el papel: la lectura de `$deprecated` en `tokens/validate.mjs` y en `tokens/usage.mjs`, y el archivo de las deudas declaradas, `docs/debts.md`, con su comprobación. Las reglas concretas de cambio ya están escritas en otro lugar, en el repositorio y en el apéndice B. Aquí se citan por su nombre, con su motivo, sin copiarlas.

## Promesas que cumplir

Otros capítulos han remitido a este:

- Capítulo 2: cómo renombrar un token sin romper las pantallas que lo usan. El capítulo 2 dice que renombrar es el cambio que rompe más pantallas, y que hay que hacerlo en tres pasos. La sección "Tres pasos", más adelante en este capítulo, es la continuación.
- Apéndice A: el uso de `$deprecated`, el campo del estándar que marca un token que ya no se debe usar.
- Apéndice B: versiones, registro de cambios (changelog) y mantenimiento. El apéndice da los pasos; este capítulo dice por qué son esos.

## Qué significa romper

Un sistema de diseño tiene un contrato: el conjunto de nombres y comportamientos con los que cuentan las aplicaciones. En el repositorio del libro el contrato está hecho de estas piezas:

- los nombres de los tokens, que se convierten en variables CSS: `semantic.color.action.primary` es `--color-action-primary`, y se usa en cada componente y en cada página;
- los nombres de las clases de los componentes y de sus variantes, como `button--danger`;
- las propiedades y las variantes de los componentes React: el tipo de `Button` es un contrato, como dice la regla 10 de `CLAUDE.md`;
- las claves de los textos, como `action.save`, que comparten los idiomas;
- las utilidades de Tailwind que expone el tema, como `bg-action-primary`.

Un cambio cae en una de tres familias. El apéndice B las enumera con un ejemplo de cómo cambia el número de versión; aquí lo que importa es la distinción:

- **añade**: un token, una variante o un componente nuevos. Quien usa el sistema no tiene que cambiar nada;
- **corrige**: un error que no toca el contrato, como una errata o un foco que no se veía;
- **rompe**: un nombre eliminado o renombrado, una propiedad que ya no existe, un valor predeterminado cambiado.

La tercera familia es la que hay que tratar con cuidado, pero la frontera no siempre es nítida. Un color que cambia de valor no toca el código de nadie: es un cambio visible, pero no toca el contrato. Quien tiene pruebas visuales, sin embargo, ve la diferencia en cada pantalla. Hay un solo caso en el que un cambio de color rompe sin discusión: cuando hace bajar un par por debajo del contraste mínimo, porque vuelve ilegible un texto o un borde. Ese caso no llega a las aplicaciones, porque `tokens/contrast.mjs` lo detiene antes de la build. Para todos los demás cambios de color, el libro elige escribirlos en el registro de cambios como adiciones, como hace el apéndice B, y señalarlos de forma destacada; otra organización puede decidir otra cosa. No es una regla técnica: es una decisión que se escribe una vez, en un documento que no cambia con cada versión, y que se aplica siempre (consulta "Versiones y registro de cambios").

### Quién se da cuenta de la ruptura

Una ruptura se descubre en lugares distintos, y cuanto más lejos está el lugar, más cuesta.

En el repositorio de referencia, las comprobaciones de `npm run check` detectan muchas rupturas antes del commit. La primera en detenerse, cuando se elimina un rol, es `tokens/validate.mjs`: si un tema o una marca sigue sustituyendo ese rol, la validación se detiene antes de la build. Dentro de `check:tokens` están también `tokens/fixed-colors.mjs`, que encuentra los colores escritos a mano, y `tokens/contrast.mjs`, que vuelve a calcular el contraste cuando un rol cambia de valor. El compilador de TypeScript (`npm run typecheck`) señala una propiedad eliminada de un componente. `tokens/usage.mjs` señala una variable CSS que ya no existe en los componentes: el navegador, por sí solo, ignoraría la regla sin decir nada, como explica el comentario del script. `styles/lint.mjs` (`npm run lint:css`) señala una clase de Tailwind que el tema no tiene. `src/i18n/check.mjs` (`npm run check:i18n`) señala una clave de texto que falta en un idioma. Estas comprobaciones se ejecutan solo dentro del repositorio del sistema.

En las aplicaciones la ruptura llega más tarde: en una build, en una prueba visual si la hay, o a través de un usuario. Por eso el primer punto del procedimiento no es técnico sino un aviso, y de él se ocupa la sección sobre los cambios que rompen. El capítulo 17 enumera lo que el sistema todavía no comprueba.

En el libro, las versiones son carpetas `chapter-NN`. En un proyecto real son números de versión, y el número le dice a quien usa el paquete cuánto esperar, como explica el apéndice B.

## Añadir

Añadir es el cambio más frecuente y el menos peligroso, siempre que se haga en el lugar correcto.

- **Un token nuevo.** Sigues el procedimiento "El token que falta" del capítulo 2: primero el primitivo, después el rol semántico que lo usa, después la documentación. En el repositorio se añade solo a `tokens/tokens.json`, con la `$description`, y se regenera con `npm run build:tokens`. Los archivos generados no se tocan a mano, como dice la sección "Sources of truth" de `CLAUDE.md`.
- **Una variante o una propiedad nueva.** Se convierte en un tipo: una cadena que el tipo no admite no compila. También hay que añadir la historia, porque una variante sin historia no está terminada (regla 11).
- **Un componente nuevo.** La regla para entrar en el sistema está en "What goes into the design system" de `CLAUDE.md`: una estructura se convierte en componente cuando aparece en tres pantallas con el mismo comportamiento. Hasta entonces se queda en la página que la usa, construida con los componentes existentes. El caso de referencia es la casilla de verificación del capítulo 15: la página de lista la necesitaba, faltaba el componente y lo añadimos después de la confirmación, como exige la regla 10. Es una excepción declarada a la regla de las tres pantallas: un elemento básico como la casilla de verificación no se puede construir en la página con los componentes existentes, y rehacerlo en cada pantalla sería peor que añadirlo.
- **Decir que no.** Una petición puede ser una excepción, no un rol nuevo. Una excepción que nace de una pantalla, con una necesidad que no se repite, no merece un token. Se resuelve en la página, con un comentario que dice por qué y hasta cuándo (consulta "Las excepciones", más adelante en este capítulo).

## Renombrar y retirar

Renombrar y retirar son los cambios que rompen. Tienen un único procedimiento, y el motivo es que un nombre en uso no se puede cambiar de una sola vez sin que alguien, en algún sitio, se dé cuenta demasiado tarde.

### Tres pasos

El procedimiento tiene tres pasos, como explica el capítulo 2 y como repite el apéndice B:

![Tres recuadros en fila: añadir el nombre nuevo junto al antiguo, migrar las pantallas, quitar el antiguo solo cuando ya nadie lo usa](images/18-01-three-step-rename.svg)

*Figura 18.1: renombrar en tres pasos. El nombre antiguo se quita solo cuando la búsqueda ya no encuentra usos.*

1. **Añadir el nuevo.** El token o la propiedad nuevos entran junto a los antiguos, con el mismo valor en cada tema y con cada marca. No se rompe nada: las pantallas siguen usando el nombre antiguo. Para un token, "el mismo valor" tiene una trampa, explicada en la sección "El nombre antiguo en los temas y las marcas".
2. **Migrar.** Las pantallas pasan al nombre nuevo, una a una o con un cambio repetitivo, como se describe más adelante en este capítulo. Durante este paso el antiguo y el nuevo existen a la vez.
3. **Quitar el antiguo.** Solo cuando la búsqueda ya no encuentra usos y las aplicaciones se han pasado al nuevo se quita el nombre antiguo, y la versión que lo quita es una versión que rompe.

El tercer paso no se hace en el mismo commit que el primero. Juntar los tres pasos es el error más común de este procedimiento, porque elimina cualquier posibilidad de darse cuenta de un uso olvidado.

### El nombre antiguo en los temas y las marcas

El primer paso parece el más sencillo: copias el token con el nombre nuevo. En este sistema no basta, porque un rol tiene un valor para cada tema y para cada marca.

Toma un rol llamado `action.main` que quieres renombrar a `action.primary`. La marca 2 sustituye el rol: después del cambio de nombre, la entrada de `brands` sustituye `action.primary`, y la build escribe el color morado solo para `--color-action-primary`. El nombre antiguo se queda en el verde de base. Cada pantalla que todavía no se ha migrado pierde el color de la marca, justo durante el paso en el que "no se rompe nada".

Hacer que el nombre antiguo apunte al nuevo, con `"$value": "{semantic.color.action.primary}"`, solo ayuda en parte. La validación lo acepta, y la build escribe `--color-action-main: var(--color-action-primary)`. Pero el navegador resuelve una variable una sola vez, en el elemento donde está declarada, y los hijos heredan el valor ya calculado. Lo probamos en una página de prueba, con la misma regla CSS: con `data-brand` en el elemento `html`, el nombre antiguo sigue a la marca; con `data-brand` en un contenedor, como hace la historia de Storybook (el wrapper de `.storybook/preview.tsx`) y como hacen las páginas con una marca anidada, se queda en verde.

La regla que funciona es esta: durante la migración, cada tema y cada marca que sustituye el nombre nuevo sustituye también el antiguo, con el mismo primitivo. La entrada `brand-2` tiene dos líneas más mientras exista el nombre antiguo, y las pierde en el tercer paso. `tokens/validate.mjs` lo verifica, con una condición: que el nombre antiguo esté marcado con `$deprecated` (sección siguiente). Si un tema o una marca sustituye el nombre nuevo y no el antiguo, la validación se detiene con un mensaje que nombra los dos.

### `$deprecated`

El estándar DTCG prevé `$deprecated` para marcar un token que ya no se debe usar. El apéndice A lo describe: su valor es `true`, o una cadena que dice qué usar en lugar del token; `false` dice que el token no está obsoleto, y sirve para anular un `$deprecated` escrito en el grupo. El valor se mantiene, así que las referencias no se rompen. Un ejemplo, con un nombre inventado:

```json
"action": {
  "main": {
    "$value": "{semantic.color.action.primary}",
    "$type": "color",
    "$description": "Primary button. Replaced by action.primary: see the changelog. Every theme and every brand that replaces action.primary also replaces this role, as long as it exists.",
    "$deprecated": "Use semantic.color.action.primary"
  }
}
```

El estándar dice qué significa el campo, no qué debe hacer con él una herramienta. En el repositorio lo leen dos scripts de la carpeta `tokens/`, dentro de `npm run check:tokens`:

- `validate.mjs` detiene la build en tres casos: `$deprecated` no es `true`, `false` ni una cadena; la cadena nombra un token que no existe (en el ejemplo, `semantic.color.action.primary` tiene que estar); un tema o una marca sustituye el nombre nuevo y no el antiguo. El nombre nuevo lo toma de la cadena, o de la referencia de `$value`. También rechaza un `$deprecated` escrito dentro de `themes` o `brands`: el campo va en el propio token, no en una sustitución. En un grupo solo comprueba que el valor tenga una de esas tres formas: las demás comprobaciones, y el aviso de `usage.mjs`, leen el campo escrito en el token.
- `usage.mjs` avisa cuando el CSS de un componente usa la variable de un token obsoleto, y repite la cadena con la sustitución. Es un aviso, no un error: el nombre antiguo sigue siendo válido hasta el tercer paso.

`build.mjs` no lee el campo: un token obsoleto produce las mismas variables que un token normal, porque las pantallas todavía no migradas las necesitan. Hoy ningún token del repositorio está obsoleto, así que las dos comprobaciones no dicen nada: las probamos en copias de `tokens.json` con un token obsoleto usado por un componente, con un sustituto inexistente y con una marca que sustituía solo el nombre nuevo.

El campo dice que el nombre se va, no cuándo. El plazo va en `docs/debts.md`, como cualquier otra deuda (sección "Las deudas declaradas"): una fila con el token y la fecha en que se quita el nombre antiguo. La comprobación de los plazos hace el resto, y cuando la fecha vence `npm run check` se detiene.

### Retirar una propiedad o un componente

Para una propiedad o un componente React el mecanismo es el mismo, con las herramientas que tiene el código. El paso de aviso (apéndice B, paso 1 de la secuencia para las versiones que rompen) dice qué va a desaparecer: en el README del componente, en el registro de cambios y, si es posible, en el código. TypeScript tiene una anotación `@deprecated` que los editores muestran tachada: no se usa en el repositorio, pero está disponible sin dependencias nuevas.

El componente o la propiedad antiguos siguen exportados en la versión que anuncia la retirada. Se quitan en la versión siguiente, la que rompe.

### Cuánto tiempo mantener el antiguo

El apéndice B dice que se mantengan el antiguo y el nuevo juntos durante al menos una versión, cuando sea posible. No fija un número de meses, y este capítulo tampoco lo fija. La duración se mide en versiones, no en tiempo de calendario: una versión que nunca sale no libera nada. Cuánto tiempo mantener el antiguo es una decisión del propietario del sistema, que se escribe en el registro de cambios, con la fecha o la versión en la que se quita el antiguo.

## Versiones y registro de cambios

El número de versión tiene tres partes, y el criterio para subir una u otra está en "Versiones y registro de cambios" del apéndice B: tres preguntas seguidas, en orden. Aquí no se repite.

Lo que este capítulo añade es el trabajo alrededor del número:

- **El registro de cambios**, escrito para quien usa el sistema. Una entrada por versión, con tres secciones: qué se ha añadido, qué ha cambiado y la sección "To do in applications" (qué hacer en las aplicaciones). La última es la más usada, y merece la pena escribirla aunque la respuesta sea "nada".
- **El criterio para el valor de un color.** Como se ha dicho antes, el libro lo trata como una adición y lo señala de forma destacada en el registro de cambios. Quien tiene pruebas visuales o una marca que controla cada píxel puede decidir que es una ruptura. La decisión no va en el registro de cambios, que tiene una entrada por versión: se escribe una vez en un documento que permanece, por ejemplo las decisiones iniciales del apéndice B o `docs/usage-rules.md`, y se aplica siempre igual. Lo que va en el registro de cambios es la consecuencia: en qué sección acaba cada cambio de color.
- **Más paquetes, más registros de cambios.** Con un solo paquete, el registro de cambios se escribe a mano. Cuando hay más de un paquete en el mismo repositorio, merece la pena usar una herramienta como Changesets, que recoge una nota por cada cambio y calcula las versiones, o los commits convencionales, que obtienen el número a partir del mensaje de commit. El repositorio no usa ninguna de las dos.
- **La versión preliminar.** Antes de una versión que rompe merece la pena publicar una versión preliminar (prerelease), para verificar la guía de migración en una aplicación real. npm lo permite sin herramientas nuevas: un número con un sufijo, como `2.0.0-beta.0`, publicado con `npm publish --tag next`. La etiqueta `next` evita que `npm install` la elija en lugar de la última versión estable: solo la instala quien la pide por su nombre. El sufijo cuenta también para los rangos: una versión preliminar como `1.5.0-beta.0` queda fuera de `^1.4.2`, aunque el número encajaría, porque npm excluye las versiones con sufijo de un rango que no las nombra. Para `2.0.0-beta.0` ya basta el primer número. El apéndice B no la describe y el repositorio no la prevé: si una organización la usa, tiene que escribirla como procedimiento.

En el repositorio, el registro de cambios y el número de versión existen solo para el paquete de los apéndices, en la carpeta `package/`. Su `package.json` está en la versión 1.1.0, y `package/CHANGELOG.md` tiene dos entradas: la 1.0.0, el paquete nacido en el paso 6 del apéndice B, y la 1.1.0, con los componentes añadidos en el paso C4 del apéndice C. La entrada 1.1.0 tiene las tres secciones de este capítulo, y la sección "To do in applications" está aunque diga "Nothing". Las carpetas `design-system/chapter-NN/`, en cambio, no tienen registro de cambios: el `package.json` de `design-system/chapter-15/` lleva un número (`0.15.0`) que no sigue el criterio de este capítulo, porque es un número de carpeta, no una promesa a quien usa un paquete.

## Migrar las aplicaciones

Un sistema de diseño que cambia tiene aplicaciones que cambian a velocidades distintas. Este es el problema práctico.

### Varias aplicaciones en versiones distintas

El apéndice B señala que el rango predeterminado de npm (`^1.4.2`) admite correcciones y adiciones, y nunca una versión que rompe. Admitir no es recibir: la versión instalada es la de `package-lock.json`, y sigue siendo esa hasta que alguien actualiza. Una aplicación parada en una versión antigua es normal, y hay que tratarla como un dato, no como un error.

Cuántas versiones mantener a la vez no está escrito en ningún sitio. Es una decisión del propietario del sistema y de cuánto cuesta el mantenimiento. Un criterio sencillo es mantener la versión actual y una anterior, y decir con claridad cuándo la anterior deja de recibir correcciones. Es una propuesta: el repositorio de referencia no mantiene más de una.

### La guía de migración

La guía vive en el registro de cambios, en la sección con los pasos de migración, y el apéndice B dice cómo escribirla: qué buscar en el código y por qué sustituirlo. Una buena guía es una lista de búsquedas y sustituciones, no un relato. Un ejemplo de la forma:

- busca `--color-action-main` en todo el código y sustitúyelo por `--color-action-primary`;
- busca `variant="primary-old"` y usa `variant="primary"`;
- después de los cambios, el `npm run check` de la aplicación y una revisión de las pantallas con botones primarios.

Escrita así, la guía se le puede dar a un asistente de IA sin reescribirla.

### Encargar la migración al asistente

Una migración es un trabajo que el asistente hace bien si tiene reglas claras, y mal si le pides que "lo actualice todo". El método recomendado sigue las reglas que ya están en `CLAUDE.md`, sin añadir ninguna:

1. **Primero la lista.** Pide al asistente que busque los lugares que hay que cambiar y que devuelva una lista, sin modificar nada. Es el mismo patrón que el prompt de revisión de `ai/example-prompts.md`, que lee y no toca.
2. **Después los cambios, en grupos pequeños.** Una pantalla o una carpeta cada vez, con la comprobación después de cada grupo.
3. **Las comprobaciones.** La comprobación del trabajo es el `npm run check` de la aplicación: el compilador de TypeScript, la build y `lint:css` si la aplicación lo ha copiado. El paquete del apéndice B no lleva consigo los scripts de comprobación del sistema, así que una variable CSS que ya no existe, en una aplicación, no la señala nadie: por eso la búsqueda del paso siguiente sigue siendo necesaria. Una comprobación que falla se corrige en la fuente, no se esquiva (regla de la sección "How to work").
4. **La revisión.** Una persona lee el resultado, con la lista de verificación del capítulo 17. Para los textos y el tono, la revisión humana sigue siendo obligatoria, como exige el capítulo 10.

Las reglas no son una restricción técnica del sistema: son la forma de que el trabajo se pueda repetir.

### Cambios automáticos para los cambios repetitivos

Un cambio de nombre que toca cien archivos se hace con una búsqueda y sustitución controlada, o con un script que busca y reescribe. El riesgo es siempre el mismo: la sustitución encuentra también lo que no debería haber encontrado. El remedio es buscar primero y contar, después sustituir, después volver a buscar: el nombre antiguo tiene que quedarse a cero. Un nombre que también está en una cadena, en un comentario o en un archivo generado hay que tratarlo aparte. En el repositorio, `tokens/usage.mjs` encuentra las variables CSS que se han quedado sin un token correspondiente; las aplicaciones necesitan una comprobación equivalente, que el sistema todavía no proporciona.

## Mantenerlo todo alineado

Un cambio en el sistema toca casi siempre cinco lugares del repositorio: el token o el componente, las historias, la documentación, los textos, las reglas. Si cambia el contrato, hay un sexto fuera del repositorio: las aplicaciones, que se enteran por el registro de cambios.

![Cinco lugares en el repositorio, cada uno con su comprobación o solo con la lectura, y un sexto fuera: las aplicaciones, a las que llega el registro de cambios](images/18-02-five-places-of-a-change.svg)

*Figura 18.2: los cinco lugares que toca un cambio en el repositorio, cada uno con su comprobación, y el sexto fuera: las aplicaciones.*

En el repositorio cada uno tiene su propio archivo:

| Lugar | Dónde está | Qué comprueba el sistema |
|---|---|---|
| Token o componente | `tokens/tokens.json`, `components/`, `src/ui/` | build, `validate.mjs`, `usage.mjs`, `typecheck` |
| Historias | `src/ui/*.stories.tsx` | `build:storybook`, panel Accessibility |
| Documentación | el `README.md` del componente, `docs/usage-rules.md` | nada: se lee |
| Textos | `src/i18n/messages.ts` | `check:i18n` |
| Reglas | `CLAUDE.md` | `ai/check-rules.mjs`, para las rutas |

*Tabla 18.1: dónde está cada parte del sistema y qué la comprueba.*

La última columna dice lo más importante. La documentación y las reglas no tienen una comprobación que sepa si dicen la verdad. Por eso la lista de verificación de un cambio en el contrato tiene que tener los puntos que las comprobaciones no cubren:

- ¿está escrito en el registro de cambios, con la sección "To do in applications"?
- ¿cubren las historias la variante o el nombre nuevos, en el tema oscuro y en la marca 2?
- ¿dice el `README.md` del componente qué nombres se retiran y qué los sustituye?
- ¿están los textos nuevos en los cinco idiomas, con el comentario encima de la clave?
- ¿están actualizadas las reglas de `CLAUDE.md` que citan el nombre antiguo?

Esta lista es una propuesta: no está escrita en `CLAUDE.md` ni en ningún archivo del repositorio.

### Las deudas declaradas

Un sistema vivo tiene deudas, y la forma de gestionarlas es declararlas. Una deuda declarada se puede cerrar; una no declarada se queda. Hasta el capítulo 17 las deudas estaban dentro de las reglas de `CLAUDE.md`, cada una con su propia lista, y el capítulo 16 mostró que una lista dentro de una regla se queda anticuada sin que nadie se dé cuenta.

Desde este capítulo están en un solo archivo, `design-system/chapter-15/docs/debts.md`: una tabla con un identificador, qué es la deuda, dónde está, quién la cierra (un rol, no un nombre), para cuándo y un tope si la deuda se puede contar. Las reglas 1, 12 y 15 de `CLAUDE.md` remiten al archivo. Hoy hay tres entradas:

| Id | Deuda | Cómo se mide |
|---|---|---|
| `texts` | historias y textos internos que todavía no están en claves de texto (regla 12) | no se cuenta: es una lista de archivos |
| `contrast` | las formas de los botones primario y de peligro por debajo de 3 a 1 sobre el fondo oscuro (regla 15) | en `tokens/contrast.mjs`, par por par |
| `px` | los tamaños fijos en píxeles del CSS de los componentes (regla 1) | `check:debts` los cuenta: hoy 24, y el tope es 24 |

*Tabla 18.2: las deudas declaradas y cómo se miden.*

La comprobación es `npm run check:debts` (`docs/check-debts.mjs`), dentro de `npm run check`, justo después de `check:tokens`. Lee la tabla y falla en tres casos:

- ha vencido una fecha de "Due": la deuda se cierra, o el propietario del sistema mueve la fecha y lo deja escrito. La comprobación depende del calendario: el día siguiente al plazo falla también en `main`, y en pull requests que no tienen nada que ver, sin que nadie haya cambiado código. Es intencionado, pero hay que saberlo;
- los valores en píxeles de los archivos CSS de `components/` superan el tope: alguien ha añadido uno;
- los valores bajan por debajo del tope y el tope se queda donde está: alguien ha quitado uno sin bajarlo.

El tercer caso parece quisquilloso, y es el más útil. Un tope que no baja deja margen: quien quita dos `px` y quien añade dos al día siguiente pasarían sin que nadie se diera cuenta. Así el tope sigue a la medida, y una deuda solo puede bajar. Una deuda sin fecha no hace fallar nada: el script te la recuerda con un aviso, y la fecha la decide el propietario del sistema. Hoy las tres entradas no tienen fecha, y el aviso aparece en cada ejecución.

Sobre los tamaños fijos, el capítulo 17 dejó abierta una elección: o tokens de grosor, o una lista de excepciones. El tope sobre los `px` es un camino más ligero, que mientras tanto mantiene quieta la deuda: mientras los valores se queden dentro de los 24 declarados, la comprobación los acepta, y superar el tope la hace fallar. Convertirlos en tokens sigue siendo una decisión abierta.

El contraste es el mismo patrón en otro archivo. `KNOWN_LIMITS` de `tokens/contrast.mjs` enumera los cinco pares que están por debajo del umbral, cada uno con la relación de hoy como mínimo. Si un par empeora, el script se detiene; si mejora hasta pasar el umbral, se detiene igualmente y pide que se quite la entrada. `debts.md` lo cita sin copiar los números, así que hay una sola fuente. Un color que mejora sube el mínimo en el commit que lo cambia, y la línea `Check-modified` del capítulo 17 lo hace visible.

Antes de añadir una deuda o de subir un tope, preguntas, como con cualquier lista de excepciones: lo dice `CLAUDE.md`, que pone `docs/check-debts.mjs` en la lista de scripts protegidos. El archivo de la tabla no está en la lista, y un cambio en él no exige la línea `Check-modified`: lo ve quien revisa el cambio, y con `CODEOWNERS` (sección "Quién es el propietario del sistema") puede ser una persona concreta. Quien cierra una deuda, o parte de ella, quita la fila o baja el tope en el mismo commit.

## Actualizar las herramientas

El sistema de diseño depende de herramientas que cambian: Tailwind, React, Storybook, TypeScript, Vite. Sus versiones están en las `devDependencies` de `package.json`, con el rango `^`, así que una actualización menor llega por sí sola si ejecutas `npm update`.

El repositorio no dice cuándo actualizar. Este capítulo propone dos reglas, que todavía no están en `CLAUDE.md`:

- **Una dependencia cada vez.** Una actualización de Tailwind y otra de React juntas hacen imposible saber cuál rompió qué. El remedio es un commit por dependencia.
- **Con las comprobaciones como red de seguridad.** Cada actualización pasa por `npm run check`. El capítulo 17 explica qué comprobaciones existen y cuáles no: una actualización que pasa `check` pero cambia el aspecto de una pantalla hay que revisarla a mano.

Añadir una dependencia nueva es otra cosa: la regla 7 de `CLAUDE.md` exige la confirmación del usuario antes de hacerlo.

### El estándar de los tokens evoluciona

El estándar DTCG no está quieto. El módulo Resolver, descrito en el apéndice A y anticipado en el capítulo 14, es el formato del estándar para temas y modos. El repositorio no lo usa: los temas y las marcas viven en `themes` y `brands` dentro de `tokens.json`, una convención del proyecto que explica el capítulo 14. Pasar al Resolver es un cambio de formato, y conviene hacerlo cuando el número de temas y marcas vuelva incómodo el archivo único, no antes. El capítulo 14 señala el momento: cuando las marcas piden colores distintos en el tema oscuro, una entrada por cada par ya no basta.

## Quién decide

Un sistema de diseño sin alguien que decida se convierte en una colección de excepciones. El libro dice qué hay que decidir, y no puede decir quién lo hace: eso depende de la organización.

### Quién es el propietario del sistema

Cada sistema tiene un propietario, y su nombre tiene que estar escrito en las decisiones iniciales, como prevé la lista de verificación del apéndice B. El libro no puede nombrarlo. Un nombre que falta produce peticiones sin respuesta, y la primera consecuencia es que los equipos van por su cuenta.

En GitHub el propietario también se puede escribir en un archivo, `CODEOWNERS`, en la raíz del repositorio o en `.github/`. Cada línea asocia una ruta con una persona o un equipo:

```text
/design-system/chapter-15/tokens/  @acme/design-system
/design-system/chapter-15/docs/    @acme/design-system
/ai/                               @acme/design-system
/.githooks/                        @acme/design-system
/.github/                          @acme/design-system
```

Por sí solo, el archivo solicita una revisión a esas personas. Con la regla en la rama `main` que el capítulo 17 recomienda para la pipeline, y con la opción que exige la aprobación de los propietarios del código, un cambio en los tokens, en las deudas declaradas o en las comprobaciones no se fusiona sin su sí. Las tres últimas líneas importan más de lo que parece: en una pull request, el workflow que se ejecuta es el que está escrito en la propia pull request, y quien pudiera modificarlo sin aprobación podría quitar justo la comprobación que le afecta. Es el complemento de la línea `Check-modified`: la línea hace visible el cambio, `CODEOWNERS` dice quién debe aprobarlo. El repositorio del libro no tiene el archivo, porque tiene un solo autor; `@acme/design-system` es un nombre inventado.

### Cómo llega una petición y cómo se evalúa

El apéndice B enumera tres preguntas, en este orden:

1. **¿Ya hay algo que lo haga?** A menudo sí, con otro nombre. La respuesta es una referencia a la documentación, y quizá una descripción que mejorar.
2. **¿Lo necesita más de una pantalla?** Si se necesita una sola vez, se queda en la aplicación, construido con los tokens. Un componente entra cuando aparece en tres pantallas, como dice `CLAUDE.md`; un token o una variante pueden entrar antes, porque cuestan menos.
3. **¿Es un token, una variante o un componente?** El token es el cambio más pequeño; el componente, el más grande.

Una petición llega escrita en cuatro líneas: el problema, con la pantalla donde surge; qué se añade; por qué lo que existe no basta; qué cambia para quien ya usa el sistema. La cuarta línea es la que muchas peticiones omiten, y sin ella no se puede hacer la evaluación.

### Contribuciones de los equipos

Un equipo que construye una pantalla puede proponer un componente o un token. Para que la propuesta se acepte hace falta: la petición en cuatro líneas; la pantalla que la motiva; las historias de la parte nueva, en el tema claro y en el oscuro; la documentación, con los casos que hay que evitar; y, para los textos, las claves en los cinco idiomas. Una contribución sin estas piezas es un borrador, y hay que tratarla como tal.

### Las excepciones

Una excepción es una pantalla que, por un buen motivo, no sigue el sistema. El apéndice B dice cómo gestionarla: no se esconde, se escribe en el código con un comentario que dice por qué y hasta cuándo. Una excepción sin plazo es una variante no documentada.

Quien concede la excepción es el propietario del sistema, o una persona en quien delegue. La concesión se escribe en una fila de `docs/debts.md`, con la fecha en que caduca: la comprobación de los plazos se lo recuerda a todos cuando vence. Cuando caduca, la excepción vuelve a la regla o se convierte en una petición.

### El papel del asistente

El asistente propone, no decide. `CLAUDE.md` lo dice en varios lugares: preguntar cuando un token no cubre el caso, no añadir variantes sin preguntar, no crear componentes que el sistema no tiene, no publicar, hacer commit ni hacer push sin una petición explícita. Las decisiones de este capítulo quedan en manos del propietario del sistema, y el asistente las hace visibles: enumera qué cambia, dónde y qué se rompe.

## Saber si el sistema se usa

Un sistema de diseño tiene valor si se usa. El repositorio no mide el uso: ningún script del sistema cuenta cuántos componentes aparecen en las aplicaciones. Este es el primer límite que hay que reconocer.

Las señales de un uso débil son las del apéndice B: colores y tamaños fijos en las aplicaciones, botones y campos recreados en las páginas, un asistente que ignora los componentes, aplicaciones paradas en una versión antigua, peticiones que dejan de llegar. La última es la más grave, y ningún script la encuentra.

Para medir sin convertirlo en una clasificación, merece la pena contar tres cosas por aplicación, a lo largo del tiempo: los valores fuera de los tokens, los componentes recreados, la versión instalada del sistema. Un número que sube o baja te dice si el sistema se está alejando de las aplicaciones. Una comparación entre equipos, escrita en público, los empuja a esconder los problemas en lugar de resolverlos.

Una primera medida no necesita herramientas. Estas líneas, ejecutadas en la carpeta de una aplicación, cuentan los archivos que importan el paquete, las líneas con un color fijo (las mismas búsquedas que `tokens/fixed-colors.mjs`, para hexadecimales y funciones de color) y la versión instalada:

```bash
package='@federicovecce/design-system'
total=$(find src -name '*.tsx' | wc -l)
using=$(grep -rl --include='*.tsx' "from '$package'" src | wc -l)
echo "TSX files that import the package: $using of $total"
colors=$(grep -rEn --include='*.css' --include='*.ts' --include='*.tsx' \
  -e '#([0-9a-fA-F]{3,4}|[0-9a-fA-F]{6}|[0-9a-fA-F]{8})\b' \
  -e '\b(rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(' src | wc -l)
echo "Lines with a fixed color: $colors"
node -p "'Installed version: ' + require('./package-lock.json').packages['node_modules/$package'].version"
```

En la aplicación del apéndice C da 8 archivos de 11, ningún color fijo y la versión 1.1.0. Los tres archivos que no importan el paquete son el punto de entrada, el logotipo y el título de la página, y ninguno de los tres debería hacerlo: el número no se debe leer por sí solo. Lo que cuenta es cómo cambia a lo largo del tiempo, guardado en cada versión. Los componentes recreados, la tercera medida, no se pueden contar con una búsqueda: se encuentran releyendo las pantallas.

Escuchar a quien usa el sistema es la comprobación que falta en todas las listas. Para empezar bastan cuatro preguntas: qué te falta; qué te resulta incómodo; qué rehaces desde cero cada vez; qué has construido sin el sistema, y por qué.

## Cuándo empezar de nuevo

Hay momentos en que una revisión a fondo cuesta menos que muchos cambios pequeños. Las señales son reconocibles:

- las excepciones son más que las pantallas que siguen el sistema, o caducan sin que nadie las renueve;
- las deudas declaradas crecen más deprisa de lo que se cierran;
- las migraciones cuestan más que los cambios que las causaron, y las aplicaciones se quedan en versiones antiguas por elección, no por descuido;
- muchos nombres de rol ya no describen su uso, y los cambios de nombre en tres pasos se acumulan más deprisa de lo que las aplicaciones consiguen migrar.

Cuando una revisión a fondo es necesaria, dos versiones mayores conviven durante un tiempo. El libro lo hace con las carpetas `chapter-NN`: la carpeta anterior se queda como está, y la nueva parte de una copia. En un proyecto real se puede hacer con dos paquetes con nombres distintos, o con dos carpetas; la regla es la misma: la versión antigua ya no se modifica, y la nueva se construye en paralelo. Quien migra, migra cuando está listo, con su guía.

## Reglas para la IA

`CLAUDE.md` todavía no contiene las reglas de este capítulo. El capítulo las propone aquí, sin haberlas añadido al archivo:

- no renombrar ni quitar un token, un componente o una propiedad sin el procedimiento de tres pasos;
- cada cambio en el contrato actualiza las historias y la documentación, y el registro de cambios cuando exista;
- un nombre retirado no se usa en código nuevo.

Añadirlas es un cambio en `CLAUDE.md`, que este capítulo no hace: hay que decidirlo y hacerlo como cualquier otra regla, y si el texto nuevo cita rutas o comandos, los verifica la comprobación de las referencias, `node ai/check-rules.mjs`.

Un prompt de ejemplo para renombrar un rol semántico en todo el repositorio sería un caso para `ai/example-prompts.md`. Este capítulo no lo añade: la petición correcta es la misma que en el paso "Primero la lista", antes en este capítulo, con la lista de apariciones como primer resultado y el cambio solo después de la confirmación.

## El repositorio después de este capítulo

Cambian estos archivos:

- 18-evolution.md, este capítulo;
- images/18-01-three-step-rename.svg e images/18-02-five-places-of-a-change.svg, nuevos;
- `design-system/chapter-15/docs/debts.md` y `design-system/chapter-15/docs/check-debts.mjs`, nuevos, y el script `check:debts` en el `package.json` de la versión activa, dentro de `check`;
- `design-system/chapter-15/tokens/validate.mjs` y `tokens/usage.mjs`: la lectura de `$deprecated`, con el mismo cambio en `package/tokens/`;
- `CLAUDE.md`: las reglas 1, 12 y 15 remiten a `docs/debts.md`, y `docs/check-debts.mjs` entra en la lista de scripts protegidos;
- `design-system/README.md`: una fila en la tabla y un párrafo para el capítulo 18, sin carpeta;
- appendix-b-design-system-from-scratch.md: en la pregunta "¿Lo necesita más de una pantalla?", el criterio para un componente es el de `CLAUDE.md`, tres pantallas con el mismo comportamiento;
- `ai/example-prompts.md`: los prompts que piden `npm run check` remiten a la versión activa;
- el `README.md` de la raíz: la entrada del capítulo 18, marcada como hecha y con el enlace al capítulo.

Los tokens, los componentes y el apéndice C no cambian. Las peticiones de prueba de `ai/test-requests.md` se quedan como están.

## Pruébalo

Este ejercicio no necesita modificar el sistema. Muestra cuántos lugares toca un nombre.

1. Elige un rol semántico de `design-system/chapter-15/tokens/tokens.json`, por ejemplo `action.primary`.
2. Imagina que lo renombras. Antes de buscar, escribe a mano la lista de archivos que cambiarían.
3. Busca su variable CSS en la carpeta `design-system/chapter-15/`, con una búsqueda de texto: `--color-action-primary`. No busques en todo el repositorio: encontrarías también las versiones históricas, que no se tocan, y el texto del libro. Cuenta las apariciones por carpeta: componentes, páginas, historias, documentación. Busca también la utilidad de Tailwind, `action-primary`, y el rol en `tokens.json`. Los archivos generados (`tokens.css`, `tokens.ts`, `theme.css`) y los scripts de `tokens/` se tratan aparte: los primeros se regeneran, los segundos se leen.
4. Compara tu lista con la búsqueda. En la referencia, el rol aparece en más lugares de los que nadie recuerda: el CSS del botón y de la casilla de verificación, el README de la casilla de verificación y un comentario en sus historias, `docs/usage-rules.md`, la utilidad `bg-action-primary` en `examples/button-tailwind.html`, el nombre del token en `tokens/example.ts`, la entrada `brand-2` y su descripción en `tokens.json`, y la lista de pares de `tokens/contrast.mjs`. Esta última es un script de comprobación: `CLAUDE.md` pide que no cambies sus listas sin preguntar, así que un cambio de nombre pasa también por una petición explícita.
5. Ahora mira qué dirían las comprobaciones. Copia la carpeta del capítulo 15 en una carpeta tuya, ejecuta `npm install` y, en la copia, quita el rol `action.primary` de `tokens.json`. `npm run check:tokens` se detiene enseguida, en la validación: la marca 2 sustituye un rol que ya no existe. Después ejecuta `node tokens/usage.mjs`: enumera las cinco líneas de `button.css` y `checkbox.css` que todavía usan la variable. El repositorio del libro no cambia.

La comparación entre tu lista y la búsqueda es la lección: quien renombra de memoria siempre olvida algo. La segunda lección es el orden de las comprobaciones: la primera en detenerse es la marca, no el componente.

## Preguntas frecuentes

**¿Puedo renombrar un token directamente?**
Solo dentro del repositorio de referencia, y solo si ninguna aplicación lo usa. Las comprobaciones cubren parte de los usos: `validate.mjs` detiene un tema o una marca que sustituye el nombre eliminado, `usage.mjs` señala las variables que quedan en el CSS de `components/`, `lint:css` las utilidades de Tailwind que ya no existen. Nada comprueba la documentación: `docs/usage-rules.md` y los README citan las variables por su nombre, y hay que buscarlas a mano. Para las aplicaciones siguen siendo necesarios el paso de aviso y la migración, porque las comprobaciones no las ven.

**¿Un color que cambia de valor es una ruptura?**
El libro lo trata como una adición, y lo señala de forma destacada en el registro de cambios. Si tu organización tiene pruebas visuales que lo ven como una ruptura, escríbelo como ruptura. La decisión importa menos que la coherencia: escríbela una vez en un documento que permanezca, no en una entrada del registro de cambios.

**¿Cuánto tiempo mantengo el nombre antiguo?**
Al menos una versión, cuando sea posible. El número exacto no está en el libro: lo decide el propietario del sistema, y lo escribe en el registro de cambios.

**¿Debo usar `$deprecated`, o basta con la documentación?**
Usa los dos, más una fila en `docs/debts.md`. El campo del estándar se lo dice a la máquina y a quien lee el token: en el repositorio, `validate.mjs` verifica los temas y las marcas, y `usage.mjs` avisa a quien lo usa. La documentación dice por qué y cómo migrar, y la fila de la deuda dice cuándo se quita el nombre antiguo.

**¿Quién escribe el registro de cambios?**
El propietario del sistema, con una aportación de quien hizo el cambio. El registro de cambios se escribe para quien usa el sistema, no para quien lo construye.

## Resumen

Un sistema de diseño evoluciona sin romper lo que existe si cada cambio se clasifica (añade, corrige, rompe), si quien rompe sigue el procedimiento de tres pasos y si quien usa el sistema sabe qué cambia antes de que cambie. El repositorio tiene las comprobaciones que detectan muchas rupturas en el propio sistema, incluidos un nombre retirado olvidado en un tema y una deuda que crece; las aplicaciones las ven más tarde. Las reglas concretas de cambio están en `design-system/chapter-15/docs/usage-rules.md`, en la sección "How to change the design system" (cómo cambiar el sistema de diseño); la numeración de las versiones, el registro de cambios y los pasos de migración están en el apéndice B. Este capítulo dice por qué, y deja las decisiones al propietario del sistema.

## Errores comunes

- **Quitar el antiguo en el mismo commit que añade el nuevo.** No queda tiempo para la migración, y un uso olvidado se rompe en producción.
- **Copiar el token con el nombre nuevo y olvidar los temas y las marcas.** El nombre antiguo se queda en el valor de base, y las pantallas no migradas pierden el color de la marca. Durante la migración, cada tema y cada marca sustituyen los dos nombres.
- **Cambiar el valor de un rol sin buscar dónde se usa.** `CLAUDE.md` lo exige en "How to work": primero buscas, después cambias.
- **Marcar un token como retirado solo en el README.** La señal tiene que estar donde la lee quien escribe el código: la `$description`, el `$deprecated` y el registro de cambios.
- **Una excepción sin plazo.** Se convierte en una variante no documentada, y antes o después alguien la copia.
- **Escribir `$deprecated` en el JSON y creer que basta.** `usage.mjs` avisa solo en el CSS de los componentes, y solo dentro del repositorio del sistema: las aplicaciones no reciben el aviso, y lo leen en el registro de cambios. Y sin una fila en `docs/debts.md`, el nombre antiguo no tiene fecha de retirada.
- **Subir el tope de una deuda para que pase la comprobación.** La comprobación no se ha cumplido: se ha apagado a medias. Un tope se sube solo después de preguntar, y quien revisa el cambio tiene que poder verlo en el mensaje de commit.
- **Pedir al asistente que "lo actualice todo".** Sin una lista y sin comprobaciones, el cambio es una suposición, no un trabajo.
- **No escribir la cuarta línea de la petición.** Sin el cambio para quien usa el sistema, no se puede evaluar nada.

## Preguntas de repaso

- ¿Pasa el cambio de nombre por los tres pasos, en tres commits o versiones distintos?
- Durante la migración, ¿cada tema y cada marca que sustituye el nombre nuevo sustituye también el antiguo?
- ¿Aparece todavía el nombre antiguo en el código, en las historias o en la documentación? ¿Dice cero la búsqueda?
- ¿Tiene el registro de cambios la sección "To do in applications", aunque la respuesta sea "nada"?
- ¿Tiene el nombre antiguo `$deprecated`, y pasa `npm run check:tokens`?
- ¿Tienen cada excepción y cada token obsoleto una fila en `docs/debts.md`, con una fecha?
- ¿Pasa `npm run check:debts`, y es el tope de `px` igual a la medida?
- ¿Está escrito en algún sitio quién es el propietario del sistema?

## Ejercicio

Toma un nombre del repositorio de referencia que te gustaría cambiar, por ejemplo un rol de `tokens.json`. Escribe, sin modificar nada:

1. el nombre nuevo y el motivo;
2. la lista de lugares que cambian, con la búsqueda que los encuentra;
3. la `$description` y el `$deprecated` del nombre antiguo, y las líneas que cada tema y cada marca tienen que añadir para no detener `validate.mjs`;
4. la sección "To do in applications" de la próxima versión;
5. la fila de `docs/debts.md`, con la fecha en que se quita el nombre antiguo.

Para ver las comprobaciones en acción, repite el ejercicio en una copia de la carpeta del capítulo 15, como en el paso 5 de "Pruébalo": escribe el nombre nuevo y el antiguo con `$deprecated`, y mira qué dicen `npm run check:tokens` y `node tokens/usage.mjs`. Después quita una de las líneas de la marca 2 y mira el mensaje.

Si el paso 3 no tiene respuesta, el nombre todavía no está listo para cambiarse.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *Design Tokens Technical Reports 2025.10* (Design Tokens Community Group, 2025), `https://www.designtokens.org/TR/2025.10/`.
- *Semantic Versioning* (semver.org), `https://semver.org/`.
- *node-semver*, los rangos de versión de npm (npm), `https://github.com/npm/node-semver`.
- *npm publish* y *npm dist-tag* (npm), `https://docs.npmjs.com/cli/commands/npm-publish/` y `https://docs.npmjs.com/cli/commands/npm-dist-tag/`.
- *Changesets* (Changesets), `https://github.com/changesets/changesets`.
- *Conventional Commits* (Conventional Commits), `https://www.conventionalcommits.org/`.
- *About code owners* (GitHub), `https://docs.github.com/en/repositories/managing-your-repositorys-settings-and-features/customizing-your-repository/about-code-owners`.
- *About rulesets* y *About protected branches* (GitHub), `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets` y `https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches`.
