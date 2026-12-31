<!--
Nivel: intermedio
Dependencias: capítulo 10
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 11: formatos y preferencias del usuario

**Nivel: intermedio.** Al final del capítulo sabrás separar el idioma del formato, recoger las preferencias del usuario, y formatear y leer números, importes y fechas según la región.

El capítulo 10 lo ataba todo al idioma: una vez elegido un idioma, también las fechas, los números y las monedas seguían ese idioma. En las aplicaciones empresariales eso no basta. Quien trabaja en inglés desde Milán quiere los textos en inglés, pero las fechas con el día antes del mes, la coma decimal y la hora en formato de 24 horas. Quien trabaja en italiano en Nueva York quiere lo contrario. Este capítulo separa el idioma del formato, recoge las preferencias del usuario en un solo lugar, y lleva al sistema de diseño las funciones que formatean los datos y las que leen lo que el usuario escribe.

Versión del sistema de diseño: `design-system/chapter-11/`.

![Dos elecciones separadas, idioma y formato, que entran en la misma pantalla: el idioma decide los textos, el formato decide números, fechas y horas](images/11-01-language-and-format-two-choices.svg)

*Figura 11.1: el idioma decide los textos, el formato decide números, fechas y horas; el dato se queda en forma neutra.*

## Idioma y formato son dos elecciones

El idioma decide las palabras: "Pedidos abiertos", "Importe", "Fecha". El formato decide cómo se escriben los datos: el separador decimal, el separador de los miles, el orden de día y mes, la hora en formato de 12 o de 24 horas, el símbolo de la moneda y su posición. Son dos decisiones distintas, y a menudo las toman personas distintas.

El caso más común es una persona que trabaja en un idioma y vive en otro país. Una consultora suiza que lee la aplicación en inglés, pero quiere los números escritos como se escriben en Zúrich. Una empleada de Viena que usa la aplicación en alemán y quiere las fechas en formato austriaco. El segundo caso es la empresa: un grupo que impone un formato único a todos sus empleados, aunque el idioma cambie de una sede a otra.

En el capítulo 10 esto no era posible. Un solo valor, `Language`, guiaba a la vez los textos y los formatos: elegir el inglés significaba fechas estadounidenses, y no había forma de mantener el inglés con fechas italianas. El sistema de diseño tiene ahora dos contextos separados:

- `LanguageProvider` decide los textos, tomados de los diccionarios de `src/i18n/messages.ts`;
- `FormatProvider` decide región, horas, moneda y primer día de la semana, con los valores de `src/i18n/formats.ts`.

Quién decide qué, en resumen:

| Qué | Lo decide |
| --- | --- |
| textos y plurales | el idioma |
| el número dentro de un plural ("12.345 pedidos") | el formato: con un `FormatProvider`, `plural` escribe el número con la región del usuario |
| números, importes, fechas, nombres de los meses, tiempo relativo, ordenación | la región |
| hora de 12 o de 24 horas, moneda, primer día de la semana | la preferencia, con la región como valor predeterminado |
| zona horaria | la preferencia, solo para los instantes (capítulo 13) |

*Tabla 11.1: qué deciden el idioma, la región y la preferencia.*

La tabla saca a la luz un caso sorprendente: una página en inglés con el formato `it-IT` muestra el tiempo relativo en italiano, "ieri" (ayer), porque el tiempo relativo pertenece a la región, y la región lleva consigo un idioma. La sección siguiente explica por qué.

El valor de `region` es un código de idioma en el formato BCP 47, el mismo que recibe Intl: un idioma y un país. `en-US` es el inglés de Estados Unidos, `en-GB` el del Reino Unido, `it-IT` el italiano de Italia, `it-CH` el de Suiza, `de-AT` el alemán de Austria. El libro lo llama "región" porque aquí sirve solo para los formatos, pero también contiene un idioma, y la sección siguiente explica por qué eso importa. El repositorio admite seis regiones (`en-US`, `en-GB`, `it-IT`, `de-DE`, `es-ES`, `fr-FR`), y la lista está en `regions`. Añadir una significa añadir la entrada y su valor predeterminado, no reescribir los componentes.

### El formato lleva consigo un idioma

Separar idioma y formato tiene un coste que conviene declarar enseguida. Con el idioma inglés y el formato `it-IT`, la fecha en el estilo `medium` es `13 dic 2026`: el mes abreviado está en italiano (aquí coincide con el español), dentro de una página en inglés. Ocurre porque el nombre del mes forma parte del formato, no del texto, e Intl lo toma del idioma del código de región.

Hay tres formas de tratar el problema, y ninguna es perfecta:

- **Aceptarlo.** Quien elige un formato italiano normalmente también lee italiano, y `dic` no le confunde. Es la elección del repositorio.
- **Usar los estilos numéricos cuando los dos idiomas son distintos.** `13/12/2026` no tiene palabras, y por tanto no tiene idioma. Cuesta la legibilidad del mes en letras, que es la razón por la que `medium` es el valor predeterminado.
- **Componer un código con el idioma de los textos y el país del formato**, como `en-IT`. Intl lo acepta, pero el resultado depende de los datos que el navegador conoce para esa combinación: en Node, `en-IT` escribe `13 Dec 2026` pero también `€1,234.50`, con los separadores ingleses. Se pierde el formato italiano de los números, y es justo lo que el usuario había pedido.

Por eso la preferencia sigue siendo un código entero, y el sistema de diseño no intenta combinarlo con el idioma de los textos. Si el producto quiere los meses en el idioma de los textos, el camino correcto es el estilo numérico, elegido por la pantalla y no por el formateador.

## De dónde vienen las preferencias

Una aplicación conoce las preferencias del usuario por tres fuentes, y hay que usarlas en este orden:

1. **La elección explícita del usuario**, hecha en la pantalla de preferencias o en el selector de la aplicación. Prevalece sobre todo.
2. **La configuración de la empresa**, cuando el empleado no ha elegido nada pero la organización impone un formato. El perfil de la empresa la proporciona al iniciar sesión.
3. **El navegador**, que declara los idiomas preferidos con `navigator.languages` y el código que usa para los formatos con `Intl.DateTimeFormat().resolvedOptions().locale`. Es el punto de partida más útil, pero es una suposición, y más débil de lo que parece. En la mayoría de los navegadores ese código sigue el idioma de la interfaz del navegador, no la configuración regional del sistema operativo: quien tiene Chrome en inglés en un PC con Windows configurado para Italia recibe normalmente `en-US`. Un equipo en inglés puede pertenecer a una persona que quiere fechas italianas, y el navegador no lo sabe.

Después hay que llevar el valor del navegador a una región admitida. `navigator.languages` puede contener `it-CH`, `en-IE` o solo `pt`, que el repositorio no admite. La regla más sencilla es buscar la primera región admitida con el mismo idioma (`it-CH` pasa a `it-IT`), y si no la hay, usar el valor predeterminado de la empresa. No es una regla perfecta: un usuario suizo recibirá el punto de los miles italiano y no el apóstrofo suizo. Por eso la elección explícita sigue siendo la primera fuente, y la pantalla de preferencias debe ser fácil de encontrar.

El perfil guardado en la aplicación contiene la elección explícita y la configuración de la empresa. El navegador no se guarda: se lee cada vez, porque cambia si el usuario cambia de equipo o de sistema. Un caso que hay que evitar es guardar en el perfil la región del navegador como si fuera una elección: en la primera visita desde otro equipo, las fechas cambian sin una razón visible.

Para el sistema de diseño este paso importa poco, porque el componente no sabe de dónde viene el valor. El código que decide la fuente vive en la aplicación, y el provider recibe el resultado, igual que recibe el idioma.

## La lista de preferencias

Las preferencias que ofrecer son pocas. Cada preferencia de más es una elección que el usuario tiene que entender, y un panel con veinte opciones no se lee. En el repositorio el tipo `Preferences` tiene cuatro:

| Preferencia | Valores | Ejemplo |
| --- | --- | --- |
| `region` | `en-US`, `en-GB`, `it-IT`, `de-DE`, `es-ES`, `fr-FR` | separadores, orden de la fecha, símbolo de la moneda |
| `hourCycle` | `'24'` o `'12'` | 17:05 o 5:05 PM |
| `currency` | código ISO 4217 | `EUR`, `USD`, `GBP` |
| `firstDay` | `'monday'` o `'sunday'` | la primera columna del calendario |

*Tabla 11.2: las preferencias del usuario y sus valores.*

Las horas son una preferencia aparte porque no siempre siguen a la región. Un usuario estadounidense que trabaja para una empresa europea puede querer todos los formatos de Estados Unidos pero la hora en formato de 24 horas, que ya usa para los turnos o los horarios de los vuelos. Un usuario de Londres puede querer lo contrario, el reloj de 12 horas que usa al hablar. El código de idioma puede expresar la misma elección con una extensión Unicode, como `en-GB-u-hc-h23` (horas de 0 a 23) o `de-DE-u-fw-mon` (el lunes como primer día). El repositorio usa la opción `hourCycle` de Intl en lugar de la extensión, porque se lee mejor en el código. Para las horas las dos formas dan el mismo resultado: `de-DE-u-hc-h12` y `hourCycle: 'h12'` escriben las dos `5 PM`. La extensión `-u-fw-`, en cambio, solo cambia el primer día que devuelve `Intl.Locale`, porque ningún formateador lo usa.

El valor predeterminado de la moneda no es una opinión: depende del país donde se usa la aplicación, no del idioma. Quien trabaja en inglés desde Milán probablemente necesita el euro.

## El sistema de diseño: un contexto para las preferencias

El código de `src/i18n/formats.ts` reúne tres cosas: el tipo `Preferences`, la función `createFormatters` que construye todos los formateadores a partir de un conjunto de preferencias, y las funciones que leen lo que el usuario escribe. El provider vive en `src/i18n/index.tsx`, junto a `LanguageProvider`:

```tsx
<LanguageProvider language="en">
  <FormatProvider region="it-IT">
    <Orders />
  </FormatProvider>
</LanguageProvider>
```

Aquí la página está en inglés, pero los números, los importes y las fechas siguen a Italia. Un componente que quiere formatear un dato usa `useFormatters()`:

```tsx
function Amount({ value }: { value: number }) {
  return <>{useFormatters().amount(value, 'EUR')}</>;
}
```

Los formateadores disponibles son `number`, `amount`, `percent`, `compact`, `date`, `time`, `range`, `relativeTime` y `compare`. Se crean una vez por cada cambio de preferencias, con `useMemo`, y no en cada fila de una tabla: un `Intl.NumberFormat` creado para cada celda de mil filas es un gasto inútil. Los formateadores que dependen de un argumento, como `amount` con su moneda o `number` con sus decimales, se crean en el primer uso y se guardan en memoria dentro de `createFormatters`: una tabla con mil importes en dólares crea un solo formateador para el dólar.

La regla es que ningún componente, historia o página llama directamente a `Intl`. El capítulo 10 ya tenía casos así: `Formats.stories.tsx` llamaba a `Intl` con el idioma actual, mientras que `Table.stories.tsx` y `example-app/main.tsx` tenían llamadas `new Intl.NumberFormat('it-IT', …)` dispersas. El problema no es el resultado, que era correcto para el italiano, sino que el código fijaba el formato en varios sitios: cambiar de región significaba encontrarlos todos. La comprobación `npm run check:formats` busca ahora cuatro cosas: el uso de `Intl.` fuera del módulo de formatos, los métodos `toLocaleString`, `toLocaleDateString` y `toLocaleTimeString`, que usan Intl por debajo, los códigos de idioma escritos a mano como `'it-IT'`, y `localeCompare`, que ordena los textos fuera de la comparación de la región. El módulo de formatos y el traductor (`src/i18n/translator.ts`, para el plural) son las únicas excepciones, y están enumerados en la comprobación; el capítulo 13 añadirá el módulo de las zonas horarias.

El plural del traductor merece una línea. "12.345 pedidos abiertos" tiene un texto, que sigue al idioma, y un número, que sigue al formato. Por eso el traductor sale de `index.tsx` y pasa a un archivo propio, `src/i18n/translator.ts`, que recibe el idioma y, si la hay, la región. Dentro de un `FormatProvider`, `useTranslator()` lee también la región, y `plural` escribe el número con ella: textos en inglés con el formato italiano dan "12.345 open orders". Sin un `FormatProvider`, como en el capítulo 10, el número sigue al idioma. Una prueba de `formats.test.mjs` fija los tres casos.

El sistema de diseño proporciona las funciones, la aplicación elige las preferencias. El componente `Table` no sabe si el usuario quiere fechas estadounidenses: recibe un valor `Date` y el formateador del contexto. Esta es la frontera: el sistema de diseño dice cómo se formatea, la aplicación dice qué quiere el usuario.

## Números e importes

El separador decimal y el de los miles no son los mismos en todo el mundo. En inglés se escribe `1,234.56`, en italiano `1.234,56`, en el alemán de Suiza `1'234.56` y en francés `1 234,56`, con un espacio estrecho que no se parte al final de la línea. Intl conoce estas reglas, y el código no debe escribirlas. Las reglas también cambian con el tiempo: el apóstrofo suizo era tipográfico (`’`) en versiones anteriores de los datos de Unicode, y ha pasado a ser el del teclado (`'`). Una aplicación que escribe los separadores a mano se queda atrás; una que usa Intl se actualiza con el navegador.

Las sorpresas son reales. En italiano, y también en español, según los datos de Unicode que usa Intl, el separador de los miles aparece solo a partir de 10 000: `1120,00 €` pero `12.500,00 €`. En alemán no: `1.120,00 €`. Y el inglés de la India agrupa las cifras de dos en dos después de las tres primeras: `en-IN` escribe `12,34,567.5`. Es una regla que poca gente conoce, y que quien escribe los separadores a mano seguro que se equivoca. Una prueba del repositorio la fija (`it.amount(1120)`): no para comprobar Intl, sino para darse cuenta de si un día cambia, como ocurrió con el apóstrofo suizo. La regla vale también para la lectura: `1234,5` y `1.234,5` son válidos los dos en italiano, y `parseNumber` acepta ambos.

Los decimales fijos sirven para los importes, no para las cantidades. El formateador `number(n, decimals)` los acepta; sin decimales, Intl muestra como máximo tres. El redondeo es el de Intl, con la mitad redondeada lejos del cero: `number(2.345, 2)` da `2,35` en italiano.

Las cifras grandes se acortan con la notación compacta: `compact(1200000)` da `1.2M` en inglés y `1,2 Mln` en italiano. Es útil en gráficos, en tarjetas de resumen y en cabeceras de columna. No se usa para importes que el usuario debe comparar: `1.2M` y `1.25M` se confunden con facilidad.

Los porcentajes se pasan como fracciones, igual que hace Intl: `percent(0.125)` da `12,5 %` en `es-ES`. Si tienes un valor ya en porcentaje, es decir 12,5, divídelo antes entre cien.

### La moneda es del dato, el formato es del usuario

Un importe tiene dos propiedades separadas: la moneda, que viene del dato (un pedido en dólares sigue en dólares), y el formato, que viene del usuario (ese dólar se lee como lo lee quien lo mira). Por eso `amount(value, currency)` recibe la moneda como argumento, y usa la moneda predeterminada de la preferencia solo si falta.

El mismo importe, 1120 euros, se escribe `1120,00 €` para un usuario español o italiano, `€1,120.00` para un usuario de Estados Unidos o del Reino Unido (con la moneda EUR) y `1.120,00 €` para uno alemán. El valor numérico no cambia, y en la base de datos sigue siendo `1120` con la moneda `EUR`. Ningún dato guardado contiene el texto formateado.

Varias monedas en la misma tabla son un caso normal: una columna con pedidos en euros y en dólares. Cada fila lleva su propia moneda, y el formateador la usa. El total por moneda debe calcularse por moneda, no sumando euros y dólares.

### No todas las monedas tienen dos decimales

Es fácil pensar que un importe siempre tiene dos decimales. No es así: el yen japonés no tiene ninguno, el dinar kuwaití tiene tres. Con la región `es-ES`, `amount(1500, 'JPY')` escribe `1500 JPY` y `amount(1500, 'KWD')` escribe `1500,000 KWD`, porque Intl conoce los decimales de cada moneda. Por eso `amount` no acepta un número de decimales: un `toFixed(2)` o un `number(n, 2)` usados para un importe se equivocan en cuanto cambia la moneda.

Lo mismo vale para el símbolo. En italiano un importe en dólares se escribe `38,50 USD`, no `$38,50`: el símbolo `$` lo usan muchas monedas (el dólar estadounidense, el canadiense y el australiano), e Intl solo lo muestra donde no hay ambigüedad. Para un usuario estadounidense un importe en dólares canadienses es `CA$38.50`. No hay nada que corregir: es la regla que evita confundir dos monedas distintas con el mismo signo.

### Cálculos con importes

El formato resuelve la escritura, no los cálculos. En JavaScript `0.1 + 0.2` es `0.30000000000000004`: `amount` lo escribe en euros como `0,30 €`, y el defecto desaparece de la pantalla, pero se queda en el dato. Sumado mil veces, o comparado con `===`, produce una diferencia de un céntimo que nadie sabe explicar.

La regla del sistema de diseño es sencilla: el sistema de diseño muestra los importes, no los calcula. Los totales, los descuentos y los impuestos se calculan en el servidor, o en la aplicación con importes en unidades mínimas (céntimos, como enteros) o con una biblioteca para decimales. Esta decisión corresponde al producto, y el capítulo solo la señala: el formateador recibe un número que ya es correcto.

### Importes negativos

Un importe negativo tiene dos formas habituales: con el signo menos (`-$38.50`) y, en los documentos contables, entre paréntesis (`($38.50)`). Intl conoce las dos, con la opción `currencySign: 'accounting'`. El repositorio usa solo el signo menos, que se lee en todos los idiomas; la forma contable se añade si un producto la pide, como opción de `amount`, no como un formateador escrito a mano en una página. Algunas regiones, como Suecia y Noruega, escriben el menos tipográfico (`−`, un carácter distinto del guion): una razón más para no comparar a mano el primer carácter de un importe para saber si es negativo.

### En una tabla

Un número en una tabla se alinea a la derecha, con cifras de ancho fijo, porque la columna se lee de arriba abajo y los separadores deben caer uno debajo de otro. El repositorio ya lo hace: la columna con `align: 'end'` añade la clase `table__cell--num`, que usa cifras tabulares. Un número negativo debe seguir siendo legible incluso sin color: el signo menos está ahí, y es el que escribe Intl.

La ordenación es un caso aparte, y la trata la sección sobre la ordenación.

## Fechas y horas en pantalla

Una fecha puede escribirse en tres estilos, y cada uno tiene su uso. En el repositorio son `short`, `medium` y `long`:

- `short`, como `13/12/26`: para tablas densas, donde falta espacio. Pero también es el formato más ambiguo.
- `medium`, como `13 dic 2026`: el valor predeterminado. No hay duda sobre día y mes, y cabe en una columna.
- `long`, como `13 de diciembre de 2026`: para un panel de detalle, una carta, un título.

El formato corto es el que más errores produce, y es la razón por la que `03/04/2026` no se lee igual en todas partes: para un español es el 3 de abril, para un estadounidense el 4 de marzo. Ninguna tabla debería dejar al lector adivinando. Si falta espacio, el mes en letras es más corto de lo que parece: `13 dic` frente a `13/12`, con solo un carácter más.

Las horas siguen la misma lógica. `time(d)` escribe `17:05` en formato de 24 horas y `5:05 PM` en formato de 12 horas, y añade los segundos solo cuando hacen falta: en un registro o en un plazo. En una interfaz normal los segundos son ruido. En formato de 24 horas la hora tiene siempre dos cifras (`09:05`), en formato de 12 horas no (`9:05 AM`): son las costumbres de quien usa una forma u otra, y la función las sigue. Cuidado con AM y PM: con el reloj de 12 horas, el lector puede no saber que las doce y media de la noche son `12:30 AM`. Para un plazo a medianoche lo más seguro es evitar la hora y escribir el día: "antes de que termine el 13 de diciembre", no "antes de las 12:00 AM del 14".

### El tiempo relativo

"Ayer", "mañana", "dentro de 3 días" se leen mejor que una fecha para las cosas recientes: una notificación, el último inicio de sesión, una entrega prevista. `relativeTime(d, reference)` los produce con `Intl.RelativeTimeFormat`, usando días de calendario y no horas exactas: la notificación de ayer a las 23:50 es "ayer" también a las 00:10 de hoy, y no "dentro de 0 días".

A partir de siete días, la función devuelve la fecha completa. Es una elección deliberada: "dentro de 40 días" obliga al lector a hacer la cuenta, y la fecha dice enseguida de qué día se trata. El límite está escrito en el código de `relativeTime` (más de seis días, la fecha), y se cambia ahí si el producto tiene necesidades distintas. Con la opción `numeric: 'auto'`, algunos idiomas tienen también un nombre para dos días: el español escribe "pasado mañana" y "anteayer", el italiano "dopodomani" y el alemán "übermorgen". El inglés no tiene esa palabra en Intl: `en-US` escribe "in 2 days" y "2 days ago".

El tiempo relativo tiene un problema que el formato de fecha no tiene: cambia solo. Una página abierta a las 10 dice "hoy" y a las 18 sigue diciendo "hoy", pero al día siguiente esa misma notificación dice "ayer" solo si la página se vuelve a dibujar. En las pantallas que se quedan abiertas mucho tiempo, el tiempo relativo debe recalcularse a intervalos, o acompañarse de la fecha exacta al pasar el ratón.

### Intervalos

Un intervalo se escribe en forma compacta: "3–5 dic 2026" en lugar de "3 dic 2026 – 5 dic 2026". `range(from, to)` usa `formatRange` de Intl, que sabe también cuándo los dos extremos caen en el mismo mes o en el mismo año. Un intervalo que cruza el año queda completo: "28 dic 2026 – 3 ene 2027". La forma cambia mucho de una región a otra: en inglés británico el mismo intervalo de diciembre es "3 – 5 Dec 2026", en alemán "03.–05.12.2026". Es un caso en el que escribirlo a mano lleva casi siempre a un error.

### El primer día de la semana

En los calendarios el primer día cambia con la región: en gran parte de Europa (por ejemplo en Italia y en Alemania) es el lunes, en Estados Unidos el domingo. El repositorio lo guarda en la preferencia `firstDay`, y el `firstDay` de los formateadores devuelve el número de Intl (1 para el lunes, 7 para el domingo), listo para un componente de calendario. El sistema de diseño todavía no tiene un calendario: cuando lo tenga, el componente usará este valor y no decidirá por su cuenta. Los valores predeterminados de `preferencesFor` están escritos a mano para las seis regiones. El estándar los expone con el método `getWeekInfo()` de `Intl.Locale`, desde Chrome 130, Firefox 153, Safari 17 y Node 24; Node 22 solo tiene la antigua propiedad `weekInfo` (verificado en diciembre de 2026 con los datos de MDN y en Node 22.23). Si lo lees hoy, prueba las dos: `locale.getWeekInfo?.() ?? locale.weekInfo`. Para seis regiones el valor escrito en el código es más seguro, y la prueba lo mantiene en su sitio. Cuidado con una diferencia de numeración: Intl y `firstDay` cuentan como ISO, 1 para el lunes y 7 para el domingo; `src/date/iso.ts` cuenta como `getDay()` de JavaScript, 0 para el domingo. De ISO a `getDay()` se pasa con `n % 7`, y al revés con `n === 0 ? 7 : n`.

## Leer lo que el usuario escribe

El problema inverso es más difícil. Un usuario escribe `1.234,5` y otro `1,234.5`: son el mismo número, escrito según dos convenciones distintas. El código que los recibe debe saber qué convención usa quien escribe, porque la misma cadena puede significar dos cosas distintas.

La forma correcta es interpretar el texto según el formato del usuario, y después guardar el resultado en forma neutra: un número con el punto decimal, `1234.5`, que la base de datos y las API leen sin ambigüedad. El formato nunca se guarda en el dato.

`parseNumber(text, region)` hace esto. Deduce los separadores de Intl (`separatorsFor`), y comprueba que el texto tenga la forma correcta: un grupo de miles debe tener exactamente tres cifras, y el decimal debe ser el de la región. Se admiten los espacios, el símbolo de la moneda y el menos tipográfico, porque un número pegado desde una hoja de cálculo los trae consigo. El resultado es este:

| Texto | Región | Resultado |
| --- | --- | --- |
| `1.234,5` | `it-IT` | `1234.5` |
| `1,234.5` | `en-US` | `1234.5` |
| `1,234.5` | `it-IT` | `null`: no es un número en italiano |
| `1.234,5` | `en-US` | `null`: el grupo `,` debe ir antes del decimal `.` |
| `1.5` | `it-IT` | `null`: en italiano el punto es un grupo de miles, y `1.5` no tiene tres cifras en él |
| `1.234,50 €` | `it-IT` | `1234.5`: el símbolo de la moneda se ignora |
| `1.234` | `it-IT` | `1234` |
| `1.234` | `en-US` | `1.234`: el mismo texto, un número mil veces más pequeño |

*Tabla 11.3: cómo interpreta `parseNumber` un texto según la región.*

El caso de `1.5` es el más importante. Un italiano que escribe `1.5` probablemente quiere decir un valor decimal, pero el sistema no puede saber si quiere decir uno y medio o quince. La elección del repositorio es rechazar el texto y mostrar un mensaje, no adivinar. Una aplicación que adivina produce importes equivocados sin que nadie se dé cuenta.

Las dos últimas filas muestran el límite de esta defensa. `1.234` es un número válido tanto en italiano como en inglés, y significa dos cosas distintas: 1234 para un italiano, poco más de uno para un estadounidense. El texto tiene la forma correcta en las dos regiones, y ninguna regla sobre la forma puede rechazarlo. Ocurre de verdad, por ejemplo cuando un usuario con el formato `en-US` pega un número copiado de un documento italiano.

La defensa, en este caso, está en la interfaz: el campo muestra el valor leído, reescrito en el formato del usuario, en cuanto el usuario sale del campo. Quien tiene el formato `en-US` y pega `1.234` en un campo de importe, pensando en mil doscientos treinta y cuatro dólares, ve aparecer `1.23`: la diferencia se nota. Para importes grandes o para operaciones que no se pueden deshacer, la confirmación resume el valor en letras o con la moneda, antes de guardarlo.

### Texto pegado y cifras distintas

Un número escrito y un número pegado no son lo mismo. Quien copia desde una hoja de cálculo trae consigo espacios de no separación, a veces un apóstrofo como separador de los miles, el signo menos tipográfico o el símbolo de la moneda. `parseNumber` quita los espacios de cualquier tipo, el símbolo y el menos tipográfico; el apóstrofo no, porque ninguna de las seis regiones lo usa. Con una región suiza habría que añadirlo, e Intl lo diría a través de `separatorsFor`.

No todas las regiones escriben cifras latinas. En árabe egipcio `1234.5` se escribe `١٬٢٣٤٫٥`, con cifras y separadores distintos. El repositorio no admite regiones con cifras no latinas, y `parseNumber` las rechazaría. Si el producto las añade, la lectura debe convertir las cifras antes de comprobar la forma; para la escritura, Intl ya las gestiona, y un código como `ar-EG-u-nu-latn` pide cifras latinas para quien las prefiere. El capítulo 10 trató los idiomas de derecha a izquierda; las cifras son un problema distinto, y una aplicación puede tener uno sin el otro.

![El mismo texto leído según la región: 1.234,5 en italiano es 1234.5; 1,234.5 en inglés es el mismo número; 1,234.5 en italiano se rechaza con un mensaje](images/11-02-parse-number-two-regions.svg)

*Figura 11.2: el mismo texto leído según la región del usuario: un número válido, el mismo número o un error.*

Las fechas escritas siguen la misma regla. `parseDate(text, region)` acepta `dd/mm/yyyy` con punto, barra, guion o espacio, y deduce de Intl el orden de día y mes: `03/04/2026` es el 3 de abril en `it-IT` y el 4 de marzo en `en-US`. Una fecha que no existe, como `02/31/2026` en `en-US`, devuelve `null`: no se convierte en el 3 de marzo, como haría `new Date()` con un texto equivocado.

`parseDate` devuelve un `Date` a medianoche local, y de aquí viene el error más común con las fechas: guardarlo con `toISOString()`. En Italia la medianoche del 13 de diciembre son las 23:00 del 12 de diciembre en UTC, y `toISOString()` escribe `2026-12-12T23:00:00.000Z`: el día guardado es el anterior. Ocurre en las zonas horarias por delante de UTC, también en la España peninsular; un lector en América no lo ve en su equipo, y allí el error aparece en otro sitio, con `new Date('YYYY-MM-DD')` (capítulo 12). El capítulo 12 trata la forma neutra de las fechas y las funciones que pasan de un `Date` a una fecha de calendario; aquí basta con saber que `parseDate` produce un valor que mostrar o convertir, no una cadena que guardar.

El formato aceptado es estricto a propósito. El repositorio no lee un año de dos cifras (`13/12/26`), ni "3 de abril de 2026", ni "ayer", ni siquiera la fecha ISO `2026-12-13` escrita a mano: para eso hace falta un selector de fecha, que es un componente que proponer, no que inventar en la página. El límite debe escribirse en el mensaje de error, con un ejemplo en el formato del usuario: "Escribe la fecha así: 13/12/2026."

### El campo numérico

El campo `<input type="number">` parece la solución, pero para este problema no lo es. El formato que acepta depende del navegador y del idioma del navegador, no de las preferencias de la aplicación: uno acepta la coma, otro solo el punto, ninguno acepta separadores de miles. Un usuario italiano que escribe `1.234,5` puede ver cómo el campo rechaza el texto, y el valor que lee el código está vacío, sin un mensaje. El campo numérico tiene también otros defectos para los importes: la rueda del ratón cambia el valor, y las flechas lo aumentan de uno en uno. El atributo `inputmode="decimal"` abre el teclado numérico en el teléfono, pero no cambia el formato aceptado.

Por eso un campo de importe es un campo de texto, con `inputmode="decimal"` y con el texto leído en el momento adecuado. ¿Cuándo? Mientras el usuario escribe, el valor no debe reformatearse: movería el cursor bajo sus dedos. Cuando sale del campo, el texto se normaliza con el formateador de números, con los decimales de la moneda del campo (dos para el euro) y sin símbolo: en `es-ES`, `12345,5` se convierte en `12.345,50`, y el valor neutro, `12345.5`, va al estado de la aplicación. Si el usuario vuelve al campo, el texto con separadores se vuelve a leer sin errores. La moneda no está en el campo: es una etiqueta junto a él, escrita con el formateador, o en el texto de ayuda, como hace el formulario del pedido en el apéndice C ("Importe en euros"). Así el recorrido "salir, volver, releer" trabaja solo sobre el número, y no depende de cómo escribe cada región el símbolo o el código de la moneda. `parseNumber` sigue aceptando el símbolo, pero para el texto pegado, no para el recorrido del campo. Si el texto no se puede leer, el campo muestra el error y no borra lo que el usuario ha escrito. El error, como todo texto, viene de los diccionarios, y contiene un ejemplo escrito con el formateador, no a mano: "Escribe el importe así: 1234,50" en `es-ES`, que, como has visto, no tiene el punto de los miles.

El sistema de diseño todavía no tiene un campo numérico ni un campo de importe. El capítulo señala la necesidad: un componente que gestione este ciclo (escritura, salida, error, valor neutro) es más seguro que diez páginas que lo reinventan. Pero crearlo sin preguntar infringe la regla 10, y el repositorio lo deja como propuesta.

## Ordenación y búsqueda

El capítulo 10 había dejado una nota: la `Table` ordenaba el texto con el idioma fijo `'en'`. Un usuario que trabajaba en alemán o en italiano veía el mismo orden que alguien que habla inglés, con las reglas del inglés y no las de su propio idioma. En el capítulo 11 la tabla usa `compare` del contexto, y sigue la región actual.

La comparación tiene tres reglas, y hay que respetar las tres a la vez:

- **Los números se ordenan por valor**, no como texto. Sin esto, `999` va después de `1100`, porque el primer carácter es `9`.
- **Las fechas se ordenan por instante**, no por la cadena formateada. `12/13/2026` no se ordena bien como texto: `01/02/2027` iría antes que `12/13/2026`.
- **Los textos se ordenan según la región**, con `Intl.Collator` y `numeric: true`. Así `10` va después de `9` incluso dentro de un texto como "Pedido 10", y `è` cae cerca de `e`, no después de la `z`.

El primer y el segundo punto son los que más a menudo se hacen mal: una columna de fechas ordenada como texto parece funcionar mientras las fechas son todas del mismo año y tienen el mismo formato. El tercero es el que el capítulo 10 no veía.

El tercer punto esconde una elección: el orden alfabético depende del idioma, no del país. En alemán la `ä` se ordena con la `a`, en sueco después de la `z`. El repositorio ordena con la región del formato, porque es el único código completo del que dispone el formateador; para las seis regiones admitidas el resultado coincide con el del idioma. Si un día el producto tiene sueco, el collator tendrá que recibir el idioma de los textos, que es aquel en el que el usuario lee los nombres.

Dos detalles completan la regla. El collator no usa `sensitivity: 'base'`, que haría iguales `e` y `è`: con esa opción, en una columna con las dos palabras el orden entre ellas dependería del orden de los datos. Sin ella, deciden primero las letras base, y a igualdad de letras deciden los acentos y después las mayúsculas, como hace un diccionario: `perche`, `Perche`, `perché`, `pèrche` (la palabra italiana para "por qué", con y sin acentos) salen siempre en este orden, sea cual sea el orden de partida, y una prueba lo verifica. Las celdas vacías hay que tratarlas aparte: hoy `compare` las ordena como texto, y un valor `null` se convierte en la palabra "null". Una tabla con muchos campos vacíos debería ponerlos todos al final, en las dos direcciones; el repositorio todavía no lo hace, y es un límite que hay que declarar en la documentación de `Table`.

La búsqueda sigue una regla parecida. `normalizeForSearch` quita los acentos y las mayúsculas antes de la comparación, así que "perche" encuentra "perché" y "Muller" encuentra "Müller". La comparación se hace sobre el texto normalizado en los dos lados, no solo sobre la consulta: un nombre con acento en la base de datos y uno sin acento deben encontrarse con la misma consulta.

La función quita los signos, pero no translitera. En alemán la grafía de "Müller" sin diéresis es "Mueller", con la `e`, y "Mueller" no encuentra "Müller": los dos textos normalizados son `mueller` y `muller`. Lo mismo vale para la `ß`, que se escribe `ss`. Una búsqueda de nombres alemanes necesita una regla más, que sustituya `ü` por `ue` en los dos lados; es una regla del idioma, y debe añadirse solo si el producto la requiere, con una prueba.

Otros casos que la normalización no cubre, y que conviene conocer antes de prometer una búsqueda "sin acentos": `ł`, `ø`, `đ` y `ß` no cambian, porque no son letras con acento sino letras distintas, y "Lodz" no encuentra "Łódź"; en japonés quita la marca que cambia la sílaba, y `ガ` se convierte en `カ`, otra sílaba; en turco la `ı` sin punto no encuentra la `i`. Todos estos casos necesitan transliteración, que el capítulo deja entre las propuestas.

Hay que declarar otro límite: la normalización quita los acentos, pero en algunos idiomas un acento cambia el significado. En alemán `schön` y `schon` son palabras distintas, y para esa búsqueda hay que aceptar que vuelvan las dos. Quien busca un nombre propio casi siempre se conforma con el resultado más amplio; quien busca un término técnico puede que no.

## La pantalla de preferencias

Quien cambia el idioma o el formato debe ver el resultado enseguida. Una pantalla de preferencias bien hecha tiene tres partes: la elección del idioma, la elección del formato y una vista previa en directo que muestra la misma fecha, el mismo importe y el mismo número escritos con las dos elecciones. La vista previa sirve para entender las consecuencias antes de confirmar: una persona que elige `en-GB` debe ver que la fecha cambia de `Dec 13, 2026` a `13 Dec 2026` y la hora de `5:05 PM` a `17:05`.

La elección debe aplicarse sin recargar la página: los dos providers están arriba en el árbol de componentes, y cambiar el valor los vuelve a dibujar todos. El guardado en el perfil ocurre después de la confirmación, no en cada clic, porque una vista previa que guarda en cada pulsación es una trampa: el usuario que prueba `de-DE` por curiosidad acaba con el perfil cambiado.

Los nombres de las regiones en el selector son texto de la interfaz, y van en el idioma de los textos. En el repositorio la lista `regions` los tiene en inglés ("Germany (de-DE)"), escritos en el código: vale para la barra de herramientas de Storybook, que usa quien desarrolla, pero en una pantalla para el usuario infringiría la regla 12. No hacen falta claves en los diccionarios: `Intl.DisplayNames` conoce los nombres de países, idiomas y monedas en todos los idiomas (`DE` es "Alemania" en español y "Deutschland" en alemán, `USD` es "US-Dollar" en alemán). Como todo uso de Intl, debe añadirse a `formats.ts`, no a la pantalla.

El repositorio todavía no contiene esta pantalla. Debe construirse con los componentes existentes: `Card` para el panel, `ComboBox` para elegir la región, `Button` para confirmar y para cancelar. El capítulo 15 presentará los patrones de pantalla, y esta será una pantalla de edición. Si falta un componente para un selector con vista previa, hay que proponerlo, no crearlo.

## Listas, unidades y nombres

Los números y las fechas son los formatos más comunes, pero no los únicos. Tres casos aparecen pronto en cualquier aplicación, e Intl los cubre todos. El repositorio todavía no los tiene; cuando hagan falta, se añaden a `formats.ts` con la misma regla.

- **Las listas.** "rojo, verde y azul" en español, sin coma antes de la conjunción; "red, green, and blue" en inglés americano, con la coma, y "red, green and blue" en inglés británico. `Intl.ListFormat` las escribe con la regla del idioma, también con "o" en lugar de "y". Una lista unida con `join(', ')` y una `' and '` escrita a mano es texto en el código, y se equivoca de puntuación en la mitad de los idiomas.
- **Las unidades de medida.** `12,5 kg`, `60 millas por hora`, `1 kilómetro`: `Intl.NumberFormat` con `style: 'unit'` escribe la unidad en el idioma correcto, abreviada o completa, y con el plural. Cuidado con no confundir la escritura con la conversión: Intl escribe millas, pero no convierte los kilómetros en millas. El sistema métrico o el imperial es una preferencia más, que el repositorio no tiene, y que no se deduce de la región sin preguntar.
- **Los nombres de países, idiomas y monedas.** `Intl.DisplayNames` los conoce en todos los idiomas, como se ha visto para la pantalla de preferencias. Es la forma de mostrar "dólar estadounidense" en una nota al pie de una tabla sin añadir decenas de claves a los diccionarios.

Las listas y los nombres siguen el idioma de los textos, no el formato: son palabras, no datos. Es la misma separación del resto del capítulo, aplicada en la frontera. Un formateador de listas debe crearse, por tanto, con el idioma de `LanguageProvider`, y el módulo de formatos debe recibirlo.

## Fuera de la pantalla

Las preferencias del usuario no valen solo en el navegador. Una aplicación empresarial produce correos electrónicos, PDF, exportaciones y notificaciones, y cada uno de ellos se escribe en otro sitio, a menudo en el servidor. Si el servidor formatea una fecha con su propio formato predeterminado, el usuario que eligió `en-GB` recibe fechas estadounidenses en el correo, y la pantalla de preferencias parece no funcionar.

Hay tres reglas:

- **Las preferencias viven en el perfil, no solo en el navegador.** El servidor las lee de ahí cuando escribe un correo o un PDF, y usa las mismas funciones, o funciones con las mismas pruebas. `createFormatters` no depende de React, y también se ejecuta en Node.
- **Un documento para una persona usa las preferencias de esa persona.** Una factura impresa para un cliente usa las preferencias del cliente, no las del empleado que la imprime.
- **Un archivo para un programa usa la forma neutra.** Una exportación que acaba en otro sistema escribe los números con el punto y las fechas en ISO, y lo declara en la cabecera o en la documentación.

El caso difícil es el archivo CSV abierto en Excel. Excel lee el CSV con la configuración del equipo: en España, en Italia y en muchos países europeos espera el punto y coma como separador de columnas y la coma como decimal. Un CSV en forma neutra, con comas entre las columnas y el punto en los decimales, se abre en una sola columna, o con las cifras convertidas en fechas. Con la configuración estadounidense o británica el mismo CSV se abre bien, y por eso quien lo genera en esos países a menudo no ve el defecto. No hay una solución que funcione para todos: o produces dos exportaciones, una para los programas y otra para las personas, o exportas en un formato que lleve los tipos, como un archivo de Excel de verdad. En los dos casos la elección debe tomarse y documentarse, no dejarse al azar.

Dos detalles del CSV para personas. Excel reconoce la codificación UTF-8 solo si el archivo empieza con el BOM, tres bytes invisibles (`EF BB BF`): sin él, "canción" se convierte en "canciÃ³n". Y una celda que empieza por `=`, `+`, `-` o `@` se lee como una fórmula: un nombre de cliente como `=HYPERLINK(...)` se convierte en un enlace que nadie ha escrito. La defensa es poner un apóstrofo delante de esas celdas, que Excel muestra entonces como texto.

## Accesibilidad de los formatos

Un lector de pantalla lee lo que está escrito, y algunos formatos se leen mal. `1,2 M` puede leerse letra por letra; `13 dic` como "13 dic", sin entender que es diciembre. Para los números compactos Intl ofrece la forma larga (`compactDisplay: 'long'` escribe `1,2 millones`), adecuada cuando el espacio lo permite. Para las fechas, el capítulo 12 presenta el elemento `time` con la fecha en forma ISO en el atributo `datetime`.

El tiempo relativo tiene el mismo problema en otra forma: "ayer" está claro para quien lo lee, pero el valor exacto debe ser accesible también sin ratón. Un tooltip que aparece solo al pasar el ratón no basta: la fecha completa debe estar disponible también para el teclado y para el lector de pantalla, por ejemplo como texto oculto o en el atributo del elemento `time`.

## En el catálogo y en las pruebas

El catálogo de Storybook tiene ahora dos selectores en la barra de herramientas: Language, que ya existía, y Format, que elige la región. El valor de Format llega a cada historia desde el contexto global, igual que el idioma, y una historia puede fijarlo con `globals`. La historia `Translations/Formats` muestra un recuento de pedidos con su plural, un número, un importe, un porcentaje, una fecha, una hora y un tiempo relativo; las historias `UnitedStatesFormat` y `GermanLanguageAndFormat` los fijan en otra combinación de idioma y formato.

Las pruebas comparan las cadenas que produce Intl, con una precaución: Intl usa espacios de no separación, y el símbolo del euro va detrás de un espacio que no es el del teclado. `formats.test.mjs` normaliza los espacios antes de comparar, y verifica los valores que importan: el separador, la posición del símbolo, la forma de la fecha, la lectura de números y fechas.

Estas pruebas dependen de los datos de Intl, que cambian con la versión de Node y del navegador. Pasó con el apóstrofo suizo, y puede pasar con la abreviatura de un mes o con el espacio antes del signo de porcentaje. Una prueba que falla después de una actualización no es necesariamente un error del código: hay que leerla, y si el nuevo formato es correcto, se actualiza la prueba. Para los casos en los que solo importa una parte, como el separador, `formatToParts` permite verificar esa parte sin depender del resto de la cadena. El navegador del usuario también puede tener datos distintos de los de Node: un PDF escrito en el servidor y una página mostrada en el navegador pueden diferir en un espacio.

Las pruebas se ejecutan con `node --test`, sin dependencias nuevas: Node lee directamente el archivo TypeScript, como hace la comprobación de los diccionarios. Hace falta Node 22.18 o posterior, como declara `package.json`. El repositorio no añade una biblioteca de pruebas: la regla 7 pide confirmarlo con el usuario, y estas comprobaciones no la necesitan.

Un límite de las pruebas: verifican las funciones, no cómo se ven en el navegador. La comprobación de Storybook (`build:storybook`) dice que las historias compilan, pero no que el selector de formato sea visible y legible. Eso se verifica abriendo el catálogo, como con cada historia nueva.

## Comprobaciones

`npm run check:formats` hace dos cosas. La primera busca en los archivos del sistema de diseño y de la aplicación el uso de `Intl.` y los códigos de idioma escritos a mano, y señala cada línea con su archivo y su número de línea. La segunda ejecuta las pruebas. Las dos están dentro de `npm run check`, después de la comprobación de los diccionarios.

La comprobación no es perfecta. Busca texto, no significado: una cadena `'it-IT'` dentro de un comentario se señala, y un formato construido a trozos (`'it' + '-IT'`) pasa. La comprobación sirve para frenar costumbres, no para demostrar que el código es correcto. Para eso están las pruebas y la revisión.

## Reglas para la IA

Un asistente de IA que escribe una interfaz tiende a escribir `toFixed(2)` para un importe, `new Date(text)` para una fecha escrita por el usuario, y `'it-IT'` para la región. Son tres costumbres distintas, y las tres rompen el sistema. El `CLAUDE.md` del repositorio tiene ahora una regla para los formatos, la número 17. En resumen, dice tres cosas. Los números, los importes, los porcentajes, las fechas y las horas se formatean y se leen solo con las funciones de `src/i18n/formats.ts` (`useFormatters()`), nunca con `Intl`, con `toLocaleString` ni con códigos de idioma escritos a mano (`'it-IT'`), y los textos se ordenan con `compare`. El idioma de los textos y el formato del usuario son dos elecciones separadas: uno no se deduce del otro. Un número o una fecha escritos por el usuario se leen con `parseNumber` o `parseDate`, no con `parseFloat` ni con `new Date(text)`, y se guardan en forma neutra.

Cada parte de la regla responde a un error visto en el capítulo. La prohibición de usar `Intl` directamente evita formatos fijos dispersos por el código. La separación entre idioma y formato evita deducir las fechas del inglés. La lectura con `parseNumber` evita que `1.234,5` se convierta en `1.234`, es decir, en un número equivocado por un factor de mil.

El prompt de ejemplo del repositorio pide una tabla con importes y fechas en el formato del usuario. Está en `ai/example-prompts.md`, y le dice al asistente que pase por los formateadores sin escribir regiones a mano.

La regla 17 entra en `CLAUDE.md` con este capítulo, y desde aquí vale para todas las versiones activas: todas las versiones siguientes, hasta la 15, contienen `formats.ts` y la comprobación `check:formats`.

## El repositorio después de este capítulo

El repositorio tiene una versión nueva, `design-system/chapter-11/`, una copia de la versión del capítulo 10 con el módulo de formatos. Para quien usa los componentes cambia poco: `Table` ordena con la región actual, y `Table.stories.tsx` y `example-app/main.tsx` formatean los importes con `useFormatters()` en lugar de `Intl`. Ningún componente nuevo, ninguna dependencia nueva.

Quedan fuera, y el capítulo los señala como propuestas: el campo de importe, el calendario, la pantalla de preferencias, las listas, las unidades y los nombres con `Intl.DisplayNames`, la transliteración para la búsqueda en alemán, las celdas vacías al final de la ordenación.

El módulo nuevo es `src/i18n/formats.ts`. El traductor pasa a `src/i18n/translator.ts`, porque el número dentro del plural sigue a la región; los providers y los hooks se quedan en `src/i18n/index.tsx`, y la comprobación vive en `src/i18n/check-formats.mjs`. Las figuras del capítulo están en la carpeta `images/`, junto a los capítulos, con nombres que empiezan por `11-`.

## Pruébalo

Desde la carpeta `design-system/chapter-11/`:

```bash
npm ci
npm run check:formats
npm run storybook
```

En el catálogo abre `Translations/Formats`. Con el selector Language en English y Format en `de-DE`, la fecha debe aparecer como `13.12.2026`, y el número con la coma. Después cambia Format a `en-US`: la fecha pasa a ser `Dec 13, 2026` y la hora `5:05 PM`, mientras los textos siguen en inglés. Por último pon Format en `it-IT` con el idioma inglés: la fecha es `13 dic 2026`, con el mes en italiano, como explica la sección sobre el formato que lleva consigo un idioma.

## Preguntas frecuentes

**¿Por qué `1.5` se rechaza en italiano y no se lee como uno y medio?** Porque el sistema no puede saber si quien escribe quiere decir uno y medio o quince. Un mensaje de error con un ejemplo es mejor que un importe equivocado.

**¿Puedo tener el formato del usuario sin el provider?** Sí: `createFormatters(preferencesFor('en-US'))` da los formateadores fuera de React, por ejemplo en una exportación o en un script. Dentro de un componente, el provider es el camino correcto, porque mantiene las preferencias en un solo lugar.

**¿Por qué la moneda no está en el formato?** Porque la moneda es del dato. Un pedido en dólares sigue en dólares también para un usuario italiano. El formato dice cómo se escribe ese dólar.

**¿Por qué, con el idioma inglés y el formato italiano, los meses están en italiano?** Porque el nombre del mes forma parte del formato, y el formato es un código entero. Si el producto quiere los meses en el idioma de los textos, usa el estilo numérico de la fecha; componer un código como `en-IT` cambia también los separadores de los números.

**Si `1.234` es válido en dos regiones, ¿cómo se evita el error?** No con la lectura, que no puede saber qué quería decir el usuario, sino con la interfaz: el campo reescribe el valor leído en el formato del usuario, y las operaciones importantes muestran un resumen antes de la confirmación.

**¿Necesito una biblioteca de fechas?** No en este capítulo. `Intl` cubre el formateo, la lectura con las reglas de la región y el tiempo relativo. Los cálculos (días hábiles, zonas horarias, recurrencias) son el tema de los capítulos 12 y 13, que eligen unas pocas funciones propias en lugar de una biblioteca, y dicen cuándo conviene revisar esa elección.

## Resumen

- Idioma y formato son dos elecciones separadas, con dos providers separados: `LanguageProvider` y `FormatProvider`. El formato trae consigo los nombres de los meses de su idioma.
- Las preferencias de formato son región, horas, moneda y primer día; se eligen en un orden preciso y no se guardan a partir del navegador.
- Los números, los importes, las fechas y las horas pasan por `formats.ts`, que usa Intl y no escribe formatos a mano.
- Los importes se guardan como número y moneda, con los decimales de la moneda; el sistema de diseño los muestra, no los calcula.
- Las fechas y los números escritos por el usuario se leen con su región, y cuando no se pueden leer se rechazan. Cuando un texto es válido en dos regiones, la interfaz muestra el valor leído.
- El tiempo relativo sirve para la semana; más allá, la fecha.
- La ordenación sigue el valor para números y fechas, y la región para los textos.
- Las preferencias valen también fuera de la pantalla: en correos electrónicos, PDF y exportaciones.
- `npm run check:formats` comprueba el uso de Intl y ejecuta las pruebas de los formatos.

## Errores comunes

- **Un `Intl.NumberFormat('it-IT')` en el componente.** El formato queda fijado en el código, y cambiar de región obliga a buscarlo. Usa `useFormatters()`, o pasa el formateador como propiedad si el componente no está bajo un provider.
- **Una fecha ordenada como texto.** Funciona mientras las fechas son del mismo año y tienen el mismo formato. Ordena el valor `Date`, como hace `compare`.
- **Un importe guardado como texto formateado.** `"1.120,00 €"` no se puede sumar, ni comparar, ni leer en otra región. Guarda `1120` y la moneda.
- **`parseFloat` con una entrada en italiano.** `parseFloat('1.234,5')` es `1.234`, sin error: un número equivocado por un factor de mil que ninguna comprobación señala. Usa `parseNumber`.
- **El formato elegido a partir del idioma.** Un código `en` que trae consigo fechas estadounidenses: el idioma no dice el formato, y el provider existe precisamente para separarlos.
- **Dos decimales para cada importe.** `toFixed(2)` o `number(n, 2)` se equivocan con el yen y con el dinar kuwaití. Usa `amount`, que conoce los decimales de la moneda.
- **Importes calculados con los números decimales de JavaScript.** `0.1 + 0.2` no es `0.3`. El formato esconde el defecto, pero el dato sigue siendo erróneo. Los cálculos se hacen en céntimos, o en el servidor.
- **El correo con el formato del servidor.** Las preferencias valen para todo lo que el usuario lee, no solo para la página.
- **`toISOString()` con una fecha leída por `parseDate`.** En las zonas horarias por delante de UTC (en Italia o en la España peninsular, por ejemplo) el día guardado es el anterior. El capítulo 12 explica cómo guardar una fecha de calendario.
- **El tiempo relativo en una página abierta mucho tiempo.** "Hoy" sigue siendo "hoy" hasta que la página se vuelve a dibujar. Recalcúlalo a intervalos, o muestra la fecha exacta.

## Preguntas de repaso

- Cada fecha, hora, importe y número del componente pasa por `useFormatters()` o por `formats.ts`.
- Ningún código de región está escrito a mano fuera del módulo, salvo como valor predeterminado.
- Los importes se guardan como número y moneda, nunca como texto.
- Un número escrito por el usuario se lee con `parseNumber`, y un valor no válido muestra un error con un ejemplo.
- `Table` ordena por valor los números y las fechas, y por región los textos.
- Ningún importe usa un número fijo de decimales: los decimales vienen de la moneda.
- Los correos, los PDF y las exportaciones para personas usan las preferencias del usuario; los archivos para otros programas usan la forma neutra.
- `npm run check:formats` pasa.

## Ejercicio

Añade una columna "Entrega" a la tabla de pedidos, con una fecha por fila. Muéstrala en el formato `medium`, y cuando la fecha esté a menos de seis días muéstrala como tiempo relativo. Ordena la columna por fecha, no por texto, y comprueba que la tabla funciona con `Language` en alemán y `Format` en `en-US`. Después añade a `formats.test.mjs` una prueba para el intervalo de fechas que cruza el año (del 28 de diciembre al 3 de enero): ¿qué imprime `range`?

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
