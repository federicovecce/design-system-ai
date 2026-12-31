<!--
Nivel: básico
Dependencias: ninguna
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 1: por qué un sistema de diseño ayuda a la IA

**Nivel: básico.** Al final del capítulo sabrás explicar por qué un asistente de IA produce interfaces genéricas, y qué tres partes de un sistema de diseño le dan el contexto que le falta.

Pide a un asistente de IA: "Hazme una página de login". Casi seguro obtendrás una página que funciona, con un campo de correo electrónico, un campo de contraseña, un botón y un enlace "¿Has olvidado tu contraseña?". Pero el azul del botón es el del framework más extendido, no el de tu producto. El radio de las esquinas es distinto del de los otros botones, la fuente es la que prefiere el modelo y no la tuya, y quizá el contorno del foco de teclado se ha quitado con `outline: none` porque queda "más limpio".

No es un defecto del asistente. Es el resultado que cabe esperar cuando no le das ninguna información sobre tu producto. Ha hecho una elección media, es decir, genérica.

Este capítulo muestra el problema, y por qué un sistema de diseño es la solución.

## Antes de empezar

Para seguir el libro necesitas:

- un editor de texto, por ejemplo Visual Studio Code;
- un navegador moderno, para abrir las páginas de ejemplo;
- Node.js 22.18 o posterior (una versión LTS sirve), que necesitas desde el capítulo 6 para la build de los tokens y después para la aplicación de ejemplo;
- un conocimiento básico de HTML y CSS. JavaScript y TypeScript hacen falta desde el capítulo 6, React desde el capítulo 8, y el libro explica lo necesario.

Para este capítulo no tienes que instalar nada. Basta con el navegador.

Los navegadores, los estándares y las herramientas cambian más deprisa que un libro. Donde una afirmación depende de una versión (el soporte de una función en los navegadores, el comportamiento de una herramienta), la encuentras con la forma "(verificado en diciembre de 2026 en …)" y la fuente o la versión probada. Significa que en esa fecha la afirmación era cierta tal como está escrita: si lees mucho después, vuelve a comprobar la fuente antes de fiarte.

## El problema: código genérico, interfaces incoherentes

Cuando trabajas con un asistente de IA en varias pantallas, a menudo ocurre esto:

- cada página usa un azul ligeramente distinto;
- el espacio entre los elementos cambia de una pantalla a otra;
- hay tres formas distintas de escribir un botón "Guardar";
- algunos botones tienen el foco visible y otros no.

Cada cambio por separado parece razonable. El resultado global no lo es. El producto parece construido por personas distintas que nunca han hablado entre sí, porque en la práctica es lo que ha pasado: cada petición se ha tratado como una hoja en blanco.

El problema crece con el tiempo. Cuanto más código generas, más valores dispersos encuentras en el proyecto, y más caro resulta corregirlos uno a uno.

![Comparación entre cuatro botones sin reglas, con colores, formas y fuentes distintos, y cuatro botones coherentes que usan los mismos tokens](images/01-01-without-vs-with-rules.svg)

*Figura 1.1: a la izquierda, botones generados sin indicaciones. A la derecha, botones que usan los mismos tokens y componentes.*

## Por qué la IA no adivina tu estilo

Un modelo de lenguaje ha aprendido de enormes cantidades de código público. Ese código es variado: sitios de empresa, plantillas, tutoriales, ejemplos escritos con prisa. Cuando no recibe indicaciones, el modelo produce la combinación más probable, no la adecuada para ti.

Esto no significa que la IA sea inútil para las interfaces. Significa que la información sobre tu estilo tiene que estar en algún sitio que la IA pueda leer. Si no la escribes, no puede usarla.

## Qué es un sistema de diseño

Un sistema de diseño (design system) es el conjunto de reglas y componentes que definen cómo se construye una interfaz. Este libro considera tres partes:

1. **Tokens de diseño** (design tokens): los valores base, como colores, espaciados, fuentes y radios. Son datos, no código. Los presenta el capítulo 2.
2. **Componentes**: elementos reutilizables como botones, campos y tarjetas (cards), con variantes y estados documentados. Los presenta el capítulo 3.
3. **Reglas de uso**: qué hacer, qué no hacer y cómo usar tokens y componentes. Crecen capítulo tras capítulo dentro de `CLAUDE.md`; el capítulo 16 las reordena y explica cómo escribirlas de forma que la IA pueda leerlas.

![Tres bloques conectados: tokens, componentes y reglas de uso, con el capítulo que trata cada uno](images/01-02-three-parts-design-system.svg)

*Figura 1.2: las tres partes de un sistema de diseño y los capítulos que las tratan.*

No hace falta que el sistema de diseño esté completo para empezar. Un sistema pequeño y claro, mantenido al día, funciona mejor que uno grande y ambiguo, y crece junto con el producto.

El libro sigue un solo principio, de la primera página a la última: el sistema de diseño tiene que poder leerlo tanto una persona como un asistente de IA. Por eso:

- los valores están en archivos sencillos (JSON, Markdown, CSS), no en una base de datos ni en una herramienta propietaria;
- cada regla tiene un motivo y un ejemplo;
- los componentes tienen la documentación junto al código.

Si un archivo es claro para un compañero, probablemente también lo es para la IA.

## Qué cambia con las reglas

Compara dos peticiones.

**Sin reglas:**

> Hazme una página de login.

**Con reglas:**

> Hazme una página de login. Usa el componente `button` de `design-system/chapter-01/components/button` con la variante `primary` para el envío. No uses colores ni fuentes fuera de los tokens de `design-system/chapter-01/tokens/`. El foco de teclado tiene que seguir visible.

En la segunda petición, la IA tiene tres referencias precisas: un componente que reutilizar, una variante que usar y un conjunto de valores que respetar. El resultado se parece más a tu producto, y las diferencias con las demás pantallas se vuelven más raras y más fáciles de notar.

Sin embargo, reescribir estas indicaciones en cada petición es pesado, y antes o después olvidas alguna. Por eso se escriben una sola vez, en un archivo que el asistente lee antes de trabajar: en este libro es `CLAUDE.md`, en la raíz de la base de código.

**Claude Code o Codex.** Los ejemplos del libro usan Claude Code, el asistente de Anthropic, que lee `CLAUDE.md`. Si trabajas con Codex, el asistente de código de OpenAI que también se usa desde ChatGPT, el método es el mismo: solo cambian los nombres de los archivos. Codex lee `AGENTS.md` donde Claude Code lee `CLAUDE.md`, con el mismo contenido, en la misma ubicación. Cada vez que el libro dice `CLAUDE.md`, lee `AGENTS.md` si usas Codex. La tabla completa de correspondencias está en el capítulo 16, en la sección "Si usas Codex". Otras herramientas tienen archivos equivalentes, como las reglas de proyecto del editor: el contenido y el razonamiento no cambian.

![Flujo en cuatro pasos: la petición, la lectura de CLAUDE.md, el uso de tokens y componentes, el código coherente con el producto](images/01-03-ai-request-flow.svg)

*Figura 1.3: con las reglas, la petición pasa por CLAUDE.md y por los tokens antes de llegar al código.*

Fíjate en que el sistema de diseño no hace más inteligente a la IA. Le da contexto. Es la diferencia entre un compañero nuevo que nunca ha visto el proyecto y uno que lo conoce.

### Código antes y después

Así cambia el mismo botón. Primero, tal como lo genera a menudo un asistente sin indicaciones:

```html
<button style="background:#3b82f6;color:white;padding:10px 20px;border-radius:9999px;font-family:Inter,sans-serif;outline:none" onclick="save()">Save</button>
```

Es un `button`, así que funciona con el teclado. Pero el color, la forma y la fuente son elecciones del modelo, y `outline: none` quita el indicador del foco: quien usa el teclado ya no ve dónde está. Con un framework como Tailwind el problema es el mismo, solo que escrito con clases como `bg-blue-500 rounded-full`.

Después, con el componente y los tokens:

```html
<button class="button button--primary" type="button" onclick="save()">Save</button>
```

En el segundo ejemplo no hay ningún color, fuente ni espaciado escrito a mano: esos valores vienen del componente, que a su vez usa los tokens. También el foco visible está definido en el componente, de una vez por todas, y ninguna pantalla puede olvidarlo. El sistema de diseño no es solo estética: también lleva consigo la accesibilidad básica. En Europa, la accesibilidad no es solo una buena práctica: la Directiva (UE) 2019/882, el European Accessibility Act, se aplica desde el 28 de junio de 2025, con algunos plazos más largos, a los productos y servicios enumerados en su anexo. Para los contenidos digitales, la referencia técnica es la norma europea EN 301 549. La versión citada en el Diario Oficial, y por tanto la referencia legal, es la V3.2.1, que remite a las WCAG 2.1 nivel AA y está armonizada para la Directiva (UE) 2016/2102 sobre los sitios web y aplicaciones del sector público. ETSI publicó la V4.1.1, alineada con las WCAG 2.2, el 2 de septiembre de 2026, pero su cita en el Diario Oficial sigue pendiente (verificado en diciembre de 2026; las direcciones están en el apéndice D). Antes de fiarte, comprueba qué versión está en vigor. Otras jurisdicciones tienen sus propias normas de accesibilidad: si tu producto se vende fuera de la Unión Europea, comprueba las que le afectan.

## El coste de la incoherencia

Imagina que cambia el color de tu marca. Si los colores están escritos a mano, tienes que encontrar cada aparición de `#1f6f78` en decenas de archivos, cambiarla y esperar no haberte dejado ninguna. Normalmente se te escapa alguna, y la página acaba con dos colores que nadie recuerda haber elegido.

Con los tokens, cada color vive en un solo sitio. Cambias los tokens de la marca, y todas las pantallas que usan `var(--color-brand-600)` cambian a la vez, sin tocar ni los componentes ni las páginas.

Esta es la ventaja concreta de un sistema de diseño: no se trata de escribir más deprisa, sino de poder cambiar una decisión en un solo sitio. Vale para las personas, y vale aún más para la IA, que genera código en grandes cantidades y no recuerda las elecciones hechas en las pantallas anteriores.

## Lo que un sistema de diseño no hace

Un sistema de diseño da a la IA el contexto adecuado, pero no garantiza que lo respete. El asistente todavía puede escribir un color a mano, inventar una variante o ignorar una regla, sobre todo en peticiones largas.

Por eso las reglas tienen que ir siempre acompañadas de una comprobación: releer el resultado con una lista de verificación y, en el capítulo 17, añadir comprobaciones automáticas que señalan los valores escritos fuera de los tokens. El sistema de diseño reduce los errores y los hace fáciles de reconocer. No los elimina por sí solo.

## Por dónde empezar

Este libro es para cualquiera que quiera construir interfaces con IA: quien acaba de empezar a escribir código, quien desarrolla software todos los días y quien diseña sistemas y tiene que hacer que un equipo respete sus decisiones. Parten de puntos muy distintos, pero llegan al mismo problema.

**Si estás empezando**, y quizá construyes sobre todo pidiendo el código a la IA y probando el resultado (el llamado *vibe coding*), obtienes algo visible en pocos minutos. Pero cada nueva petición puede cambiar el aspecto de lo que ya funciona, y sin una referencia no sabes decir si una pantalla está "bien" o solo es distinta. El sistema de diseño es esa referencia: te permite juzgar el resultado y pedir correcciones precisas.

**Si ya desarrollas software** (front end, back end o full stack), sabes que la coherencia es un requisito de calidad, igual que el rendimiento y la seguridad. Con la IA el riesgo es distinto: el modelo genera deprisa y de forma local. Cada archivo puede ser correcto por sí solo, mientras el sistema en su conjunto se vuelve incoherente. El sistema de diseño es la restricción que la IA tiene que respetar, con una línea clara entre lo que es reutilizable y lo que hay que inventar caso por caso.

**Si diseñas el sistema** (arquitecto, tech lead, product builder), tienes una responsabilidad más: decidir las reglas que el equipo y la IA tienen que seguir. El recuadro al final de esta sección enumera las primeras decisiones que tomar.

En los tres casos la secuencia es la misma:

1. **Define los tokens**: colores, espaciados, fuentes. Son los cimientos visuales del producto.
2. **Crea los componentes básicos**: al menos botones y campos, con sus variantes.
3. **Escribe las reglas para la IA**: un archivo como `CLAUDE.md` que diga qué reutilizar y qué evitar.
4. **Solo después, pide las funcionalidades**: cada pantalla nueva parte de estas referencias.

Saltarse los tres primeros pasos para llegar enseguida a las funcionalidades significa construir sobre cimientos que no dejan de cambiar. Corregir la incoherencia después, pantalla por pantalla, cuesta mucho más que definir las cosas al principio.

> **Para quien diseña el sistema: las primeras decisiones**
>
> - **Quién es el propietario del sistema de diseño.** Una persona o un equipo pequeño es responsable de tokens y componentes; si no, cada desarrollador o asistente añade una variante propia.
> - **Cómo se versiona.** Añadir un token o una variante no rompe nada. Renombrarlo o eliminarlo rompe las pantallas que lo usan, y hay que tratarlo como tal.
> - **Cuándo un patrón se convierte en componente.** Una regla sencilla: cuando la misma estructura aparece en tres pantallas con el mismo comportamiento.
> - **Qué queda fuera.** El sistema de diseño cubre el aspecto y el comportamiento de la interfaz. La lógica de negocio se queda en el código de la aplicación.
>
> Los capítulos 16 (las reglas) y 18 (quién decide, cómo llega una petición) retoman estas decisiones.

## Qué encuentras en el repositorio

El libro y el sistema de diseño están en el mismo repositorio, `design-system-ai`, en `github.com/federicovecce/design-system-ai`. No necesitas un repositorio aparte: el sistema de diseño es una carpeta del proyecto, y la aplicación de ejemplo lo usa. El código italiano está en la raíz del repositorio. La base de código en inglés de esta edición es la carpeta `translations/code/`: tiene la misma estructura, con nombres en inglés. Todas las rutas de este libro son relativas a esa carpeta, que el libro llama la raíz de la base de código. El código del repositorio y sus ejemplos (páginas, historias, la aplicación) están en inglés por defecto, y la interfaz se puede cambiar al español: la base de código tiene un diccionario `es` y la región `es-ES`. Por eso los bloques de código y las descripciones de las pantallas muestran textos en inglés, mientras que los ejemplos generales del libro usan el español.

> **El repositorio es el del final del libro.** Cuando lo descargas, el repositorio ya contiene todos los capítulos, todas las versiones del sistema de diseño (de `chapter-01/` a `chapter-15/`), el paquete y la aplicación del apéndice C. También `CLAUDE.md` es el final: indica `design-system/chapter-15/` como versión activa y contiene reglas que el libro explica más adelante. Cuando un capítulo dice que `CLAUDE.md` "ahora indica" su versión, o muestra cómo es el repositorio "después de este capítulo", describe el estado en ese punto del libro. Para ver ese estado, abre la carpeta `design-system/chapter-NN/` del capítulo: las versiones anteriores siguen como estaban.

Aquí tienes la parte de la base de código que necesita este capítulo.

### La parte del repositorio de este capítulo

```text
translations/code/
├── README.md
├── CLAUDE.md                 # reglas que el asistente lee antes de escribir código
├── design-system/
│   ├── README.md             # versiones del sistema de diseño, una por capítulo
│   └── chapter-01/           # versión completa al final del capítulo 1
│       ├── tokens/
│       │   ├── tokens.json   # fuente de verdad: colores, espaciados, tipografía, radios
│       │   └── tokens.css    # copia de los mismos valores como variables CSS
│       ├── components/
│       │   └── button/       # primer componente: CSS, ejemplo HTML, documentación
│       └── docs/
│           └── usage-rules.md  # reglas de uso y casos que evitar
└── ai/
    └── example-prompts.md    # prompts de ejemplo para el asistente
```

El árbol muestra solo lo que necesitas ahora: la versión del sistema de diseño con el primer componente, las reglas y los prompts de ejemplo. Los capítulos de esta edición en español no están en esta carpeta: están en la carpeta `translations/es/book/` del mismo repositorio, en Markdown, con sus figuras en `images/`. Tampoco está en esta carpeta la referencia a la aplicación de ejemplo del repositorio italiano. Las otras carpetas de la base de código (las versiones posteriores del sistema de diseño, `package/`, `app/` y las demás) las presentan los capítulos que las usan.

Cada carpeta tiene un papel preciso:

- `design-system/chapter-01/tokens/`: los valores base. La fuente de verdad es `tokens.json`; `tokens.css` es una copia que el navegador puede usar directamente. Por ahora la copia se mantiene a mano, y hay que cambiar las dos versiones a la vez. Desde el capítulo 6, la segunda se genera a partir de la primera con un script, así que no pueden divergir.
- `design-system/chapter-01/components/`: los componentes reutilizables, cada uno en su carpeta con la documentación junto al código.
- `design-system/chapter-01/docs/`: las reglas de uso, que el capítulo 16 retoma de forma que la IA pueda leerlas.
- `design-system/README.md`: el sistema de diseño evoluciona con el libro. Cada capítulo tiene su versión completa en una carpeta `chapter-NN`, así que puedes comparar dos capítulos y ver qué ha cambiado. Las versiones posteriores llegan con los capítulos que las introducen.
- `ai/`: prompts de ejemplo para usar con el asistente.
- `CLAUDE.md`: las reglas que el asistente lee antes de trabajar en esta base de código.
- `design-system/chapter-NN/example-app/`: la aplicación de ejemplo. Desde el capítulo 8, está dentro de cada versión del sistema de diseño.

## Glosario

Algunos términos aparecerán a lo largo de todo el libro:

- **Token**: un valor de diseño con nombre, como `color-brand-600`, `color-focus` o `space-md`. El nombre puede indicar un escalón de una escala (`brand-600`, `space-md`) o un rol (`focus`); el capítulo 2 explica por qué conviene distinguir los dos tipos.
- **Componente**: un elemento de interfaz reutilizable, como un botón, con su aspecto y su comportamiento.
- **Variante**: una versión de un componente con un aspecto o un propósito distinto, como `primary` o `danger` para el botón.
- **Estado**: la condición de un elemento en un momento dado, como *hover*, *focus* o *deshabilitado*.
- **Fuente de verdad**: el archivo en el que un valor se define con autoridad. Todo lo demás lo copia o lo usa.
- **Foco visible**: la indicación visual que muestra qué elemento está seleccionado con el teclado. No hay que quitarla nunca.
- **Regla de uso**: una indicación sobre cómo usar el sistema de diseño, con un motivo y un ejemplo.
- **CLAUDE.md**: el archivo de instrucciones que Claude Code lee antes de trabajar en un repositorio. Otras herramientas usan archivos equivalentes con nombres distintos.
- **AGENTS.md**: el archivo de instrucciones de Codex, el equivalente de `CLAUDE.md`. Mismo contenido, misma ubicación.

## Pruébalo ahora

Puedes ver el sistema de diseño en acción sin instalar nada.

1. Abre `design-system/chapter-01/components/button/button.html` en el navegador. Verás todas las variantes del botón y sus estados.
2. Abre `design-system/chapter-01/tokens/tokens.css` en el editor y cambia `--color-brand-600` de `#1f6f78` a `#7c3aed` (un morado). Cambias el CSS y no el JSON solo porque es el archivo que lee el navegador: es una prueba, y al final la deshaces.
3. Recarga la página. El botón `primary` se vuelve morado, sin que toques el componente.
4. Pasa el ratón por encima del botón: el hover mantiene el color original, porque usa un token aparte, `--color-brand-700`. Esto es lo que quería decir "cambias los tokens de la marca": un color de marca está hecho de varios tokens, y hay que cambiarlos a la vez. El capítulo 2 muestra cómo organizarlos para que sea fácil.
5. Vuelve a poner el valor original antes de seguir, para que `tokens.css` coincida de nuevo con `tokens.json`.

## Resumen

- Sin información sobre tu estilo, la IA produce código genérico.
- El problema crece con cada pantalla generada, y sin tokens cambiar una decisión cuesta cada vez más.
- Un sistema de diseño da a la IA tokens, componentes y reglas que reutilizar.
- El sistema de diseño va antes que las funcionalidades: tokens, componentes, reglas, y después todo lo demás.
- Las reglas tienen que estar escritas en archivos que la IA pueda leer, no solo en un chat.
- Las reglas reducen los errores, pero el resultado siempre hay que comprobarlo.

El próximo capítulo define los tokens de diseño: colores, espaciados y tipografía como datos.

## Errores comunes

Quien trabaja con un asistente de IA por primera vez tiende a repetir algunos errores. Aquí están, con la corrección.

- **Aceptar la primera versión sin releerla.** El resultado parece terminado porque funciona. Comprueba al menos colores, fuentes, estados y foco con la lista de verificación del capítulo 17.
- **Pedir "hazlo más bonito" sin referencias.** Sin reglas, "más bonito" significa algo distinto en cada petición. Indica el componente y la variante que usar.
- **Guardar el estilo solo en el chat.** Las reglas explicadas en una conversación no llegan a la siguiente: una sesión nueva empieza de cero. Escríbelas en `CLAUDE.md`, donde se quedan para cada sesión.
- **Volver a crear un componente en lugar de reutilizarlo.** Cada copia es un sitio donde el estilo puede divergir. Si el componente existe, úsalo.
- **Cambiar un token a mitad de proyecto sin comprobar dónde se usa.** El cambio se propaga a toda la interfaz. Primero comprueba el impacto, después haz el cambio.

## Preguntas de repaso

Antes de pasar al capítulo 2, ¿sabes responder a estas preguntas?

- ¿Por qué un sistema de diseño ayuda a una IA que no conoce tu producto?
- ¿Cuál es la diferencia entre un token y un componente?
- ¿Qué archivo es la fuente de verdad de los colores en este repositorio, y cuál es una copia de él?
- ¿Por qué las reglas van en un archivo y no en un chat?
- ¿Qué no puede garantizar por sí solo un sistema de diseño?

## Ejercicio

Toma una pantalla que hayas generado hace poco con un asistente de IA. Anota:

1. cuántos colores distintos usa;
2. cuántos tamaños de fuente distintos;
3. si todos los botones tienen el mismo aspecto;
4. si el foco de teclado es visible.

Todavía no hace falta corregir nada. Tus respuestas son la medida del problema, y los próximos capítulos la reducen.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *Directiva (UE) 2019/882 sobre los requisitos de accesibilidad de los productos y servicios (European Accessibility Act)* (Unión Europea, 2019), `https://eur-lex.europa.eu/eli/dir/2019/882/oj`.
- *Web Content Accessibility Guidelines (WCAG) 2.1* (W3C, 2018), `https://www.w3.org/TR/WCAG21/`.
- *Web Content Accessibility Guidelines (WCAG) 2.2* (W3C, 2023), `https://www.w3.org/TR/WCAG22/`.
- *EN 301 549 V3.2.1* (ETSI, CEN y CENELEC, 2021), `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/03.02.01_60/en_301549v030201p.pdf`.
- *EN 301 549 V4.1.1* (ETSI, CEN y CENELEC, 2026), `https://www.etsi.org/deliver/etsi_en/301500_301599/301549/04.01.01_60/en_301549v040101p.pdf`.
- *OpenAI Codex, `AGENTS.md`* (OpenAI), `https://learn.chatgpt.com/docs/agent-configuration/agents-md`.
