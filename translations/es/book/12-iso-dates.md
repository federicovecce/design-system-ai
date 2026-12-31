<!--
Nivel: intermedio
Dependencias: capítulos 10 y 11
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 12: fechas, formato ISO y formato de visualización

**Nivel: intermedio.** Al final del capítulo sabrás elegir el tipo de dato adecuado para cada fecha, guardarla en formato ISO, y mostrarla y leerla sin desplazar el día.

Una fecha vive en dos formas. En los datos es un valor preciso, escrito siempre de la misma manera: `2026-12-13`. En la pantalla es un texto para una persona: "13 de diciembre de 2026", "13/12/26", "el domingo que viene". Los errores nacen cuando las dos formas se confunden: se guarda el texto, se ordena por el formato visualizado, se convierte con una función que desplaza el día. Este capítulo fija la forma de los datos, la forma de visualización y las conversiones entre las dos, en ambas direcciones.

El capítulo 11 ya fijó la regla general: los datos se guardan en forma neutra, y el formato solo sirve para mostrarlos y leerlos. Aquí la regla se aplica a las fechas, que son el caso en el que equivocarse cuesta más. Una fecha que se desplaza un día no hace ruido: aparece en la tabla, en el correo electrónico, en el PDF, y nadie se da cuenta hasta que llega una queja.

Versión del sistema de diseño: `design-system/chapter-12/`. Parte de la versión del capítulo 11, porque las fechas usan los formateadores y las preferencias que introduce el capítulo 11.

## Dos formas de la misma fecha

La forma en los datos sirve al programa: se compara, se ordena, se guarda en una base de datos, se envía a una API. La forma en la pantalla sirve a una persona: tiene que ser legible en su idioma y en su manera de escribir las fechas.

La primera forma se elige una vez. La segunda cambia con el usuario. Un pedido creado el 13 de diciembre de 2026 es el mismo día para un usuario español, que lo lee "13/12/2026", y para un usuario estadounidense, que lo lee "12/13/2026". En la base de datos es una sola fecha.

![Dos columnas lado a lado: en los datos la fecha es 2026-12-13, una sola forma; en la pantalla la misma fecha se convierte en 13 de diciembre de 2026 o 13/12/26 según la región](images/12-01-two-forms-of-the-date.svg)

*Figura 12.1: en los datos la fecha tiene una sola forma, ISO; en la pantalla toma el formato del usuario, y siempre se reconstruye a partir del dato.*

La regla del repositorio cabe en una frase: una sola forma en los datos y en los intercambios, la del usuario en la pantalla. El texto siempre se obtiene del dato. El camino inverso, del texto al dato, existe en un solo punto: cuando el usuario escribe una fecha, y ahí pasa por una función de lectura que puede rechazar el texto.

¿Qué pasa cuando guardas el texto visualizado? Tres problemas, uno detrás de otro. El primero es la ordenación: ordenadas como texto, las fechas `01/12/2026`, `02/01/2026` y `13/12/2025` acaban en el orden equivocado, y enero de 2026 aparece antes que diciembre de 2025. El segundo es la lectura: con otra región la misma cadena se convierte en otra fecha. El tercero es la conversión: cada vez que se reescribe la cadena en otro formato se corre el riesgo de intercambiar día y mes. `"03/12/2026"` no dice por sí sola si es el 3 de diciembre o el 12 de marzo.

## El formato ISO 8601

ISO 8601 es el estándar internacional para escribir fechas y horas. El formato del día es el más sencillo: `YYYY-MM-DD`, con el año de cuatro cifras y el mes y el día de dos.

```text
2026-12-13
```

Tiene una propiedad que vale más que cualquier otra: el orden alfabético coincide con el cronológico. `2026-02-01` va antes que `2026-12-01` aunque se ordene como texto, sin leerlo y sin saber el idioma de quien lo mira. Todas las bases de datos, todas las hojas de cálculo y todos los lenguajes lo ordenan así.

La propiedad solo se cumple si la forma es siempre la misma: cuatro cifras para el año, dos para el mes y el día. `2026-1-3` la rompe, y también un año de cinco cifras o con signo, que ISO admite para las fechas históricas. El repositorio solo acepta años de `0000` a `9999`.

El formato no depende ni de la zona horaria ni del idioma. `2026-12-13` es el mismo día en Roma, en Nueva York y en Tokio.

### La hora, la fecha con hora y el desfase

Cuando también hace falta la hora, ISO añade una `T` y la hora en formato `hh:mm:ss`:

```text
2026-12-13T09:30:00
```

Esta forma no tiene zona horaria: es una hora local, "las 9:30 de un día, allí donde esté quien la escribió". Para un instante, es decir, un punto preciso en el tiempo, se añade la zona horaria, de dos maneras: la `Z`, que indica UTC, o el desfase (offset) respecto a UTC.

```text
2026-12-13T09:30:00Z        # UTC: 9:30 in Greenwich
2026-12-13T10:30:00+01:00   # the same instant, seen from Rome in winter
```

El capítulo 13 está dedicado a las zonas horarias y al horario de verano. Aquí basta con saber que las dos notaciones expresan el mismo instante, y que una fecha y hora sin zona horaria no identifica un instante.

### ISO 8601 y RFC 3339

RFC 3339 es un perfil de ISO 8601 pensado para Internet: toma unas pocas formas del estándar y las hace obligatorias. Para los instantes exige la zona horaria, la `Z` o el desfase. Admite la `t` y la `z` minúsculas y, como elección de la aplicación, un espacio en lugar de la `T`. También tiene una convención que ISO no tiene: el desfase `-00:00` dice "la hora está en UTC, pero no conocemos la zona horaria del lugar".

Cuando una API trata con instantes, la forma que hay que usar es la de RFC 3339 con la `T` mayúscula, porque todos los lenguajes la leen sin sorpresas. El repositorio acepta la `T` y no el espacio. Para la fecha de calendario la forma sigue siendo `YYYY-MM-DD`.

El repositorio se aparta de RFC 3339 en tres puntos, declarados en el comentario de `parseIsoInstant`. Acepta los minutos sin segundos (`T09:00Z`), que RFC 3339 no admite. Rechaza el segundo intercalar `:60`, que `Date` no sabe representar. Acepta `-00:00`, pero lo trata como UTC, y pierde el significado de "zona horaria del lugar desconocida".

### Duraciones, intervalos y semanas

ISO también define las duraciones (`P3D` para tres días, `PT2H` para dos horas), los intervalos (`2026-12-01/2026-12-31`) y las semanas (`2026-W51`, la quincuagésima primera semana de 2026). El repositorio no usa duraciones ni intervalos en las interfaces: los formularios necesitan dos fechas, y la duración se calcula. Son útiles en los intercambios entre sistemas, cuando una API tiene que describir un periodo. Las semanas tienen una trampa propia, que el capítulo trata en la sección sobre los cálculos.

### Lo que no es ISO

Algunas formas parecen fechas pero, en el sentido del repositorio, no lo son:

- `13/12/2026`: un formato regional (español, italiano, británico...). Depende de la región, así que no va en los datos.
- `12-13-2026`: el mes antes del día, como en Estados Unidos. No es ISO.
- `2026-12-13 10:00`: falta la `T`, y si es un instante falta la zona horaria. Distintos navegadores y versiones de JavaScript la han leído de maneras distintas: como hora local, como UTC o como fecha no válida.
- `2026-1-3`: faltan los ceros. La comparación como texto se equivoca.

La función que reconoce una fecha, `parseIsoDate`, rechaza todas estas formas y solo acepta `YYYY-MM-DD`.

## Tres tipos de dato distintos

"Fecha" no significa siempre lo mismo. El repositorio tiene tres tipos, y hay que elegir el tipo para cada campo, porque cada uno se comporta de una manera distinta.

- **La fecha de calendario.** El vencimiento de un pago, un cumpleaños. No tiene hora ni zona horaria: el 31 de diciembre es el 31 de diciembre en todas partes. Se escribe `2026-12-31`.
- **El instante.** El momento en que se creó un pedido. Es un punto en el tiempo, y el día en que cae depende de la zona horaria de quien lo mira. Se escribe `2026-12-13T09:30:00Z`.
- **La fecha y hora locales.** La apertura de una tienda a las 9:00. No tiene zona horaria, porque las 9:00 son la hora local del lugar, incluso para quien la mira desde Tokio. Se escribe `2026-12-13T09:00`, sin `Z`.

La diferencia no es teórica. Un vencimiento, que es una fecha de calendario, guardado como instante a medianoche UTC aparece como el día anterior para quien está al oeste de Greenwich. Un instante guardado como día pierde su hora, y el día guardado depende de la zona horaria de quien lo calcula: dos pedidos creados a las 23:30 y a las 00:30 hora de Roma acaban en dos días distintos si el día lo calcula un equipo en Roma, y en el mismo día si lo calcula un servidor en Londres, donde son las 22:30 y las 23:30. Una apertura a las 9:00 guardada como instante cambia de hora cuando cambia el horario de verano.

El tipo tiene que estar escrito en el código. El repositorio usa tres tipos distintos en TypeScript:

```ts
export type IsoDate = string & { readonly __brand: 'IsoDate' };             // the calendar date
export type IsoInstant = string & { readonly __brand: 'IsoInstant' };       // the instant, with time zone
export type LocalDateTime = string & { readonly __brand: 'LocalDateTime' }; // date and time, without time zone
```

En tiempo de ejecución son cadenas. La marca `__brand` solo existe para el compilador: una cadena cualquiera no es un `IsoDate`, y para obtenerlo se pasa por una función que comprueba el texto (`parseIsoDate`, `parseIsoInstant`, `parseLocalDateTime`). Así, una función que quiere un día no recibe un instante por error, y el compilador lo señala.

Hay una advertencia. La marca se puede forzar con `as IsoDate`, y el compilador se lo cree. En el repositorio la conversión forzada solo aparece dentro de `iso.ts`, donde el texto se acaba de comprobar o de construir. Un `as IsoDate` en una página es un error que hay que señalar en la revisión.

El problema más frecuente es este: un campo "vencimiento" que en el navegador de un compañero muestra el día anterior, porque el valor se trató como un instante. La regla es sencilla: cada campo declara su tipo, y el tipo no cambia por el camino.

## Las trampas de `Date`

El tipo `Date` de JavaScript es el lugar donde nace la mayoría de los errores con fechas. No está mal: es un instante, y se comporta como tal. El problema es que también se usa para las fechas de calendario.

- **`new Date('2026-12-13')` es medianoche UTC.** En un equipo al oeste de Greenwich el día local es el 12 de diciembre. Donde la hora va por delante de UTC (en España o en Italia, por ejemplo) el día parece correcto; al oeste de Greenwich (en América) es el día anterior. El resultado depende de la zona horaria del equipo que ejecuta el código. `new Date('2026-12-13T00:00')`, sin zona horaria, es en cambio la medianoche local: dos notaciones casi iguales, dos instantes distintos.
- **Los meses se cuentan desde cero.** `new Date(2026, 11, 13)` es el 13 de diciembre: diciembre es el mes 11.
- **Los valores fuera de rango se deslizan.** `new Date(2026, 1, 31)` no es un error: se convierte en el 3 de marzo. `Date.parse` de V8 hace lo mismo con `2026-02-30T10:00:00Z`, que se convierte en el 2 de marzo.
- **Los años de 0 a 99 se convierten en 1900 y pico.** `new Date(50, 0, 1)` y `Date.UTC(50, 0, 1)` son 1950. Es un caso raro, pero una fecha ISO como `0050-01-01` es válida, y una función que la pasa así la desplaza 1900 años.
- **Los formatos no ISO se interpretan de forma distinta.** `new Date('13/12/2026')` no es válida en algunos entornos y da una fecha equivocada en otros.
- **`toISOString()` cambia el día.** El método convierte a UTC. `new Date(2026, 11, 13, 0, 30).toISOString()` da `2026-12-12T23:30:00.000Z`: en Roma es el 13, en UTC es el 12. Este método no se debe usar para el día local.
- **`JSON.stringify` llama a `toISOString()`.** Un objeto `{ dueDate: new Date(2026, 11, 13) }` enviado a una API se convierte en `{"dueDate":"2026-12-12T23:00:00.000Z"}` si el equipo está en Roma. El servidor recibe el 12. El error no se ve en el código: no hay ninguna conversión escrita. La sección sobre la frontera con el servidor vuelve sobre ello.

El código correcto, sin una función específica, divide a mano la cadena ISO y usa el constructor con números, que es local:

```ts
const [year, month, day] = iso.split('-').map(Number);
return dateFormat.format(new Date(year, month - 1, day));
```

Es correcto, pero es una línea que todas las pantallas tendrían que repetir, y que quien no conoce la trampa puede escribir mal. El capítulo lleva la operación a una sola función, `dateFromIsoDate`.

## La herramienta

JavaScript tiene un estándar nuevo, `Temporal`, previsto en ES2027, con tipos distintos para cada caso: `PlainDate` para la fecha de calendario, `Instant` para el instante, `PlainDateTime` para la fecha y hora locales. Es la solución más limpia, y los tres tipos del repositorio siguen sus nombres. Pero Node 22, la versión mínima del repositorio, no lo tiene: `typeof Temporal` devuelve `undefined`. En los navegadores el soporte llegó en momentos distintos: Chrome 144, Firefox 139, Safari 27.3, y Node desde la versión 26 (verificado en diciembre de 2026 con los datos de MDN). Mientras el mínimo del repositorio sea Node 22, la decisión se mantiene.

Hay dos alternativas. Una biblioteca de fechas (por ejemplo `date-fns` o `Luxon`) resuelve los casos difíciles, pero es una dependencia nueva, y la regla 7 de `CLAUDE.md` exige la confirmación del usuario. La segunda es escribir unas pocas funciones propias, para el único caso que usa el repositorio, sin cálculos de zonas horarias.

El repositorio toma el segundo camino, en `design-system/chapter-12/src/date/iso.ts`. El archivo trabaja con texto y números, en UTC donde hace falta, y usa `Date` solo donde el valor entra en `Intl` o en el componente. Las funciones principales:

| Función | Qué hace |
| --- | --- |
| `parseIsoDate(text)` | Devuelve la fecha si existe, si no `null` |
| `asIsoDate(text)` | Igual que la anterior, pero lanza un error: para datos ya declarados como fechas |
| `parseIsoInstant(text)` | Acepta un instante solo con zona horaria, y solo si la fecha, la hora y el desfase existen |
| `parseLocalDateTime(text)` | Acepta una fecha y hora sin zona horaria, como `2026-12-14T09:00` |
| `isoDateFromDate(d)` | De `Date` a texto ISO, usando el día local |
| `dateFromIsoDate(date)` | De texto ISO a un `Date` a medianoche local |
| `today(clock)` | La fecha de hoy, con el reloj como parámetro |
| `addDays`, `addMonths` | Aritmética de calendario, sin horas y sin zona horaria |
| `daysBetween` | Días entre dos fechas, con signo |
| `startOfWeek`, `startOfMonth`, `endOfMonth` | Extremos de un periodo |
| `businessDaysBetween`, `addBusinessDays` | Contar días hábiles y avanzar un número dado, con los festivos pasados como lista |
| `isoWeek(date)` | Número y año de la semana ISO |
| `ageInYears(birth, on)` | La edad en una fecha, también para quien nació el 29 de febrero |
| `isInRange(d, start, end)` | Verdadero si una fecha está en un intervalo, con los extremos incluidos o excluidos |

*Tabla 12.1: las funciones de `iso.ts`.*

Tres decisiones merecen una explicación. Los festivos no están en el código: cambian según el país, la región y la empresa, y una lista fija se quedaría desfasada en pocos meses. Quien usa la función los pasa como lista. `addMonths` trunca al día que existe: el 31 de enero más un mes da el 28 de febrero, no el 3 de marzo. La aritmética de meses no puede inventarse un día. Y el archivo nunca usa `Date.UTC(year, …)` solo, por la trampa de los años de 0 a 99: construye las fechas con `setUTCFullYear`, que toma el año tal cual.

La decisión tiene un coste. Las funciones cubren el caso del repositorio y nada más: nada de zonas horarias, nada de horario de verano, nada de calendarios distintos del gregoriano. Cuando el proyecto los necesite, el camino es la biblioteca o `Temporal`, y la decisión hay que tomarla con el usuario.

## Del dato a la visualización

El dato entra en el sistema como ISO y sale como ISO. Cuando hay que mostrarlo, pasa por una sola función que elige el formato del usuario. El capítulo 11 introdujo los formateadores (`useFormatters`), que dependen de la región y de las preferencias, no del idioma de los textos.

El camino va en una sola dirección:

![Esquema con dos caminos: del texto escrito al dato, con parseDate e isoDateFromDate; del dato a la visualización, con dateFromIsoDate, el formateador de la región y el elemento time](images/12-02-iso-text-conversions.svg)

*Figura 12.2: las dos direcciones de la conversión, del texto escrito al dato y del dato a la visualización, con una función por paso.*

Del dato al texto: la fecha ISO se convierte en un `Date` a medianoche local con `dateFromIsoDate`, y después el formateador de la región la escribe. El formateador `date` del capítulo 11 tiene tres estilos; en `es-ES` son `short` (13/12/26), `medium` (13 dic 2026) y `long` (13 de diciembre de 2026). La elección del estilo corresponde a la pantalla, no al dato.

¿Por qué funciona la medianoche local? Porque el `Date` creado y el formateador usan la misma zona horaria, la del equipo. El día entra como 13 y el formateador lo lee como 13. Si un día el formateador recibiera una zona horaria distinta, por ejemplo la del evento en el capítulo 13, una fecha de calendario no debería pasar por ahí: la zona horaria no afecta a los días.

### Fecha y hora juntas

Para un instante o una fecha y hora locales también hace falta la hora. La tentación es unir los dos formateadores del capítulo 11: `date(d) + ' ' + time(d)`. El resultado parece correcto a primera vista, pero no lo es en general, porque la región también decide cómo se unen la fecha y la hora:

| Región | Estilo medio | Estilo largo |
| --- | --- | --- |
| es-ES | 13 dic 2026, 10:30 | 13 de diciembre de 2026 a las 10:30 |
| en-US | Dec 13, 2026, 10:30 AM | December 13, 2026 at 10:30 AM |
| de-DE | 13.12.2026, 10:30 | 13. Dezember 2026 um 10:30 |

*Tabla 12.2: fecha y hora unidas, en estilo medio y largo, en tres regiones.*

La concatenación pierde la coma y la preposición, y en otros idiomas también el orden de las partes. Por eso `formats.ts` tiene un formateador más, `dateTime`, que pide a `Intl` la fecha y la hora de una sola vez, con el ciclo horario elegido por el usuario. Es la misma regla que el capítulo 10 aplica a los textos: una frase no se construye a trozos.

### El elemento `time`

HTML tiene un elemento para las fechas, `<time>`, con un atributo `datetime` que contiene la forma legible por la máquina:

```html
<time datetime="2026-12-13">13 de diciembre de 2026</time>
```

El texto es para la persona; el atributo es para los programas: los motores de búsqueda, los scripts que leen la página, las pruebas, las extensiones. Siempre es ISO, sea cual sea el idioma de la página.

Una aclaración, porque la idea contraria está muy extendida: los lectores de pantalla leen el texto del elemento, no el atributo. `<time>` no hace accesible una fecha mal escrita. Si el texto es "13/12/26", quien escucha oye esos números. La accesibilidad está en el texto que eliges, y la sección sobre accesibilidad vuelve sobre ello.

### El componente `DateText`

El componente `DateText` escribe el elemento `time`. El tipo de dato es una propiedad, no una deducción:

```tsx
import { DateText, asIsoDate, parseIsoInstant, parseLocalDateTime } from '../src';

<DateText kind="day" value={asIsoDate('2026-12-13')} style="medium" />
<DateText kind="instant" value={order.createdAt} style="short" />
<DateText kind="local" value={store.opening} />
```

Para el día, `value` es un `IsoDate`. Para el instante es un `IsoInstant`, y el componente lo muestra con fecha y hora en la zona horaria y el formato de quien lo mira; con `withTime={false}` muestra solo la fecha. Para la fecha y hora locales es un `LocalDateTime`, mostrado tal cual, sin conversiones de zona horaria. Aquí hay una trampa. Si el componente reconstruyera la hora en la zona horaria del navegador, una hora que allí no existe se convertiría en otra: las 02:30 del 29 de marzo, para quien está en Italia o en España (salvo Canarias), aparecerían como las 03:30. Por eso el formateador `localDateTime` construye el `Date` en UTC con las mismas cifras, con `utcDateFromLocalDateTime`, y lo muestra en UTC, donde el horario de verano no existe. El componente no acepta un `Date`: la conversión pasa por `isoDateFromDate` en un solo punto, a la entrada.

El componente no tiene textos fijos. El texto viene de los formateadores, y la única elección de la página es el estilo. Por eso no tiene claves en los diccionarios.

### Calendarios y cifras

`Intl` no siempre escribe el calendario gregoriano. Algunas regiones tienen otro calendario predeterminado:

| Región | `dateStyle: 'medium'` para el 13 de diciembre de 2026 | Calendario |
| --- | --- | --- |
| th-TH | 13 ธ.ค. 2569 | budista |
| fa-IR | ۲۲ آذر ۱۴۰۵ | persa |
| th-TH-u-ca-gregory | 13 ธ.ค. 2026 | gregoriano, forzado |
| ar-SA | ١٣‏/١٢‏/٢٠٢٦ | gregoriano, con cifras arábigo-índicas |
| ar-SA-u-ca-islamic-umalqura | ٤ رجب ١٤٤٨ هـ | islámico, pedido de forma explícita |

*Tabla 12.3: calendarios predeterminados de algunas regiones.*

El calendario predeterminado depende de los datos CLDR del motor, y puede cambiar de una versión a otra: para Arabia Saudí, por ejemplo, hoy es el gregoriano. Los valores de la tabla se verificaron en diciembre de 2026 en Node 22.23 y Chromium.

Para una persona tailandesa, 2569 es el año correcto: así es como lo escribe. Pero un programa que lee ese año como gregoriano se equivoca en 543 años, y la lectura de las fechas escritas del capítulo 11, que obtiene el orden de los campos de `Intl`, tomaría 2569 como año. El dato sigue siendo gregoriano en cualquier caso: ISO 8601 usa solo ese calendario.

El repositorio tiene seis regiones, todas con el calendario gregoriano, y el problema no se presenta. Cuando añades una región, compruebas su calendario predeterminado. Si no es el gregoriano, decides con el usuario si mostrar el calendario de la región, solo en la visualización, o forzar el gregoriano con la extensión `-u-ca-gregory` del código de región. Las cifras son una elección aparte: `fa-IR-u-ca-gregory` escribe el año 2026 con cifras persas, `۲۰۲۶`. El capítulo 11 mostró cómo se elige el sistema de numeración con `-u-nu-`.

## De lo escrito al dato

El usuario escribe una fecha, y el sistema tiene que leerla con las reglas de su región. El resultado tiene que convertirse en un `IsoDate` válido.

El capítulo 11 ya tiene la función de lectura, `parseDate`. Lee `dd/mm/yyyy` en España y `mm/dd/yyyy` en Estados Unidos, con punto, barra, guion o espacio. El orden de los campos viene de `Intl`, no está escrito a mano. Devuelve un `Date` a medianoche local, o `null` si la fecha no existe. El paso a `IsoDate` es `isoDateFromDate`:

```ts
const d = formatters.parseDate(text);              // null for 02/31/2026
const dueDate = d ? isoDateFromDate(d) : null;     // '2026-12-13', an IsoDate
```

El caso más traicionero es el 31 de febrero. Un parser ingenuo, que pasa los números a `new Date(2026, 1, 31)`, obtiene el 3 de marzo sin avisar. Para un cálculo este comportamiento es aceptable; para una fecha escrita es incorrecto, porque el usuario se ha equivocado y el sistema tiene que decírselo. Por eso `parseDate` comprueba que el `Date` resultante tenga el mismo día, mes y año que se leyeron, y si no devuelve `null`.

Las fechas que no existen son de dos familias. La primera son los días posteriores al final del mes: el 31 en los meses de treinta días (abril, junio, septiembre, noviembre), el 30 y el 31 de febrero siempre, el 29 de febrero en los años no bisiestos. La segunda son los números fuera de rango: el mes 13, el día 0. 2028 es bisiesto, 2026 no; 2100 no lo será, porque los años seculares solo son bisiestos si son divisibles por 400. `parseIsoDate('2026-02-29')` devuelve `null`, `parseIsoDate('2028-02-29')` devuelve la fecha.

### El año de dos cifras

`13/12/26` es una fecha con el año de dos cifras. En los datos no se acepta: `26` puede ser 1926 o 2026, y el programa no puede elegir. Una regla como "por debajo de 50 es 2000 y pico" funciona para un vencimiento y falla para una fecha de nacimiento. `parseDate` quiere cuatro cifras, y para `13/12/26` devuelve `null`.

El mensaje tiene que decirlo. Un texto como "Escribe una fecha que exista" sería incorrecto: el 13 de diciembre de 2026 existe, el problema es cómo está escrito. Por eso el mensaje del repositorio cubre los dos casos.

### El mensaje de error

Un mensaje de error es un texto, y pasa por una clave como cualquier texto (capítulo 10). La clave `field.dateError` dice qué escribir, con un ejemplo en el formato del usuario:

```text
en: Enter a valid date with a four-digit year, for example {example}.
it: Scrivi una data valida, con l'anno a quattro cifre, per esempio {example}.
de: Geben Sie ein gültiges Datum mit vierstelliger Jahreszahl ein, zum Beispiel {example}.
es: Escribe una fecha válida, con el año de cuatro cifras, por ejemplo {example}.
fr: Saisissez une date valide, avec l'année sur quatre chiffres, par exemple {example}.
```

El ejemplo viene del formateador de la región: el usuario español lee `13/12/2026`, el estadounidense `12/13/2026`, el alemán `13.12.2026`. La forma no está escrita en una cadena fija.

El estilo `short` no sirve para el ejemplo, porque en `es-ES` escribe el año con dos cifras, `13/12/26`: el mensaje pediría cuatro cifras mostrando dos, y `parseDate` rechazaría el propio ejemplo. Por eso `formats.ts` tiene un formateador específico, `dateForInput`, que escribe la fecha en la forma que `parseDate` vuelve a leer: día y mes con dos cifras, año con cuatro, en el orden y con el separador de la región. Una prueba comprueba la ida y la vuelta: el texto de `dateForInput`, pasado a `parseDate`, devuelve la misma fecha. El mismo formateador sirve para el valor inicial de un campo de texto que edita una fecha ya guardada.

El alemán usa la forma de cortesía, como exige el glosario: "Geben Sie", no "Gib". En una clave nueva es el error más fácil, porque el "du" es más corto y un traductor automático lo elige a menudo; la comprobación `check:i18n` no lo ve, y solo lo detiene quien relee con el glosario.

El mismo ejemplo sirve antes del error: como texto de ayuda bajo el campo ("Por ejemplo 13/12/2026"), para que el usuario sepa qué forma usar antes de equivocarse.

## El campo de fecha

HTML tiene un campo nativo, `<input type="date">`. Su valor, la propiedad `value`, es siempre ISO, `YYYY-MM-DD`, sea cual sea el formato que ve el usuario, o la cadena vacía si el campo está vacío o incompleto. Es el aspecto más útil del campo: el navegador hace la conversión, y el programa recibe el valor ya en el formato correcto. Se lee con `parseIsoDate(field.value)`.

El campo también tiene `valueAsDate`, que parece más cómodo y no lo es: devuelve un `Date` a medianoche UTC. Al oeste de Greenwich, `valueAsDate.getDate()` da el día anterior. `npm run check:dates` lo señala.

Los límites `min` y `max` del campo también se escriben en ISO (`min="2026-12-16"`), y el navegador impide elegir una fecha fuera de ellos. No sustituyen a la comprobación en el código: un valor también puede llegar de un pegado o de un script, y la comprobación hay que repetirla al confirmar.

El campo nativo tiene límites reales:

- Su aspecto sigue al navegador y al sistema operativo. El sistema de diseño no lo controla.
- El formato visualizado sigue el idioma del navegador o del sistema, no las preferencias de formato del capítulo 11. Un usuario con una región distinta de la configuración del navegador ve un formato que no espera, distinto del de las tablas de la misma página.
- No dice por sí solo que el final de un intervalo va después del inicio.
- El soporte de calendarios, periodos y teclados varía entre navegadores.

El campo nativo se usa cuando basta: una fecha de nacimiento, un vencimiento. Cuando importa que el campo siga las preferencias de formato, se usa un campo de texto (`Input`) leído con `parseDate`, con el ejemplo en el texto de ayuda. El repositorio todavía no tiene un componente de calendario: un calendario de reservas con días deshabilitados se propone antes de construirlo.

### Accesibilidad de un calendario

Un calendario visual es difícil con el ratón y mucho más difícil con el teclado. Un calendario accesible tiene que permitir moverse entre los días con las flechas, entre los meses con Re Pág y Av Pág, seleccionar con Intro o Espacio, y cerrar con Esc. El día activo tiene el foco visible. Cada día tiene una etiqueta completa para el lector de pantalla, no solo el número, y el cambio de mes se anuncia. El campo de texto siempre sigue disponible: quien conoce la fecha la escribe más rápido de lo que la encuentra en una cuadrícula.

Es un componente pequeño pero no trivial, y el capítulo no lo construye: primero hace falta la decisión sobre cómo se comporta.

### Intervalo de fechas

Un intervalo se construye con dos campos, uno para el inicio y otro para el final, o con un solo componente. Dos campos funcionan con el campo nativo. La comprobación entre inicio y final hay que hacerla a mano: el final no puede ir antes del inicio, y el mensaje está ligado al campo del final, no es un error genérico. Con el campo nativo, el `min` del final puede seguir el valor del inicio.

## En la frontera con el servidor

La frontera es el punto en el que los datos entran o salen de la aplicación, y es donde las fechas se rompen más a menudo, porque dos sistemas escriben la misma fecha de maneras distintas.

La regla es convertir una sola vez, a la entrada y a la salida. A la entrada la fecha llega de la API o del formulario y se reconoce con `parseIsoDate`, `parseIsoInstant` o `parseLocalDateTime`. A la salida sale en ISO. Entre medias, las fechas se quedan en su tipo, sin conversiones intermedias: cada conversión de más es una ocasión de equivocarse en un día.

El tipo distingue las cadenas que llegan. Una API que devuelve `"2026-12-13"` para un vencimiento y `"2026-12-13T09:30:00Z"` para un pedido produce dos tipos distintos en el código, `IsoDate` e `IsoInstant`, y el compilador impide intercambiarlos.

### Validar lo que llega

Validar lo que llega es el paso que falta más a menudo. Una API que devuelve `"2026-02-30"` no se debe aceptar sin comprobarla: `parseIsoDate` la rechaza, y la pantalla muestra un error en lugar de una fecha equivocada.

Para los instantes la validación tiene una trampa más. La primera solución que viene a la cabeza es comprobar la forma con una expresión regular y después preguntar a `Date.parse` si el valor es válido. Parece prudente, pero `Date.parse` de V8 acepta `2026-02-30T10:00:00Z`, que se convierte en el 2 de marzo, y `2026-12-13T24:00:00Z`, que se convierte en el día siguiente. La versión del repositorio comprueba cada parte: la fecha con `parseIsoDate`, la hora de 00 a 23, los minutos y los segundos de 00 a 59, el desfase hasta 23:59. Las pruebas cubren estos casos, porque una validación que no rechaza nada es peor que ninguna: da una sensación de seguridad sin la seguridad.

### JSON y `Date`

JSON no tiene un tipo para las fechas. A la salida, `JSON.stringify` convierte un `Date` en un instante UTC; a la entrada, `JSON.parse` deja la cadena tal cual. Las consecuencias son dos.

A la salida, un `Date` usado para una fecha de calendario cambia de día sin que nadie lo haya pedido:

```ts
JSON.stringify({ dueDate: new Date(2026, 11, 13) });
// in Rome: {"dueDate":"2026-12-12T23:00:00.000Z"}
JSON.stringify({ dueDate: isoDateFromDate(new Date(2026, 11, 13)) });
// everywhere: {"dueDate":"2026-12-13"}
```

Por eso los datos que guardas o envías nunca contienen un `Date`: contienen un `IsoDate`, que es una cadena y pasa por JSON sin cambios. El tipo ayuda: un campo declarado `IsoDate` no acepta un `Date`.

A la entrada, un "reviver" que convierte en `Date` toda cadena que parece una fecha es cómodo y peligroso: convierte en instantes también las fechas de calendario. El repositorio reconoce los campos uno por uno, con su tipo.

### Bases de datos, CSV y Excel

Las bases de datos tienen tipos distintos para los tres casos, y conviene usar el adecuado: un tipo solo de fecha (en SQL `DATE`) para el día, un tipo con zona horaria (en PostgreSQL `timestamptz`) para el instante, un tipo sin zona horaria (`timestamp`) para la fecha y hora locales. Muchos drivers convierten el tipo `DATE` en un `Date` de JavaScript, a medianoche local o UTC según el driver, y el problema de este capítulo reaparece en el servidor. Si el driver lo permite, lee la fecha como texto.

En las exportaciones (capítulo 11) las fechas salen en ISO cuando el archivo es para un programa. Un CSV con `13/12/2026` solo lo puede leer quien conoce la región de quien lo escribió. Las hojas de cálculo suelen reconocer `2026-12-13` como fecha, pero después la muestran en el formato del equipo que abre el archivo: es el comportamiento correcto, y es el mismo principio de este capítulo.

## "Hoy"

"Hoy" parece el valor más sencillo, y tiene dos problemas.

El primero es que depende de la zona horaria. A las 23:30 hora de Roma del 13 de diciembre, en Tokio ya es el 14 y en Nueva York todavía es la tarde del 13. "Hoy" es la fecha de calendario de quien mira, y `today()` la calcula con el día local del equipo. El capítulo 13 explica cuándo la zona horaria correcta no es la del equipo, por ejemplo cuando un plazo vence "hoy, hora de Milán".

El segundo es que cambia. Una prueba que compara una fecha con `new Date()` pasa hoy y falla mañana; una historia que muestra "dentro de 3 días" cambia cada día. Por eso `today` recibe el reloj como parámetro:

```ts
today();                                        // the current day
today(() => new Date(2026, 11, 13, 23, 59));    // in tests and stories: always December 13
```

Es la misma idea que el parámetro `reference` de `relativeTime` en el capítulo 11. En el código de la aplicación llamas a `today()` sin argumentos; en las pruebas y en las historias pasas un reloj fijo.

## Cálculos con fechas

Los cálculos parecen sencillos y fallan con facilidad. El repositorio los hace con las funciones del capítulo, sobre la fecha de calendario y en UTC. En los ejemplos las fechas se escriben como texto para abreviar: en TypeScript se pasan por `asIsoDate('2026-12-31')`, porque el tipo `IsoDate` no acepta una cadena cualquiera.

Sumar días es sencillo: `addDays('2026-12-31', 1)` da `2027-01-01`, sin desplazarse una hora cuando cambia el horario de verano. Sumar meses es más delicado: `addMonths('2026-01-31', 1)` da `2026-02-28`. Si el mes de llegada es más corto, se usa el último día que existe. La consecuencia hay que conocerla: `addMonths` no se deshace a sí misma. El 31 de enero más un mes es el 28 de febrero, y el 28 de febrero menos un mes es el 28 de enero.

Comparar dos fechas se hace con `compareIsoDates`, que devuelve negativo, cero o positivo, adecuado para `sort`. La duración se calcula con `daysBetween`, con signo. La cuenta es en días de calendario: el horario de verano no altera el resultado.

### Días hábiles

Los días hábiles plantean dos preguntas distintas, y hay dos funciones.

"¿Cuántos días hábiles hay entre el 7 y el 13 de diciembre?" es `businessDaysBetween('2026-12-07', '2026-12-13')`: 5, con los dos extremos incluidos. Si el final va antes del inicio, el resultado es 0.

"¿Qué día cae tres días hábiles después del viernes 11 de diciembre?" es `addBusinessDays('2026-12-11', 3)`: el miércoles 16. El día de partida no cuenta, como en el lenguaje de todos los días: "en un plazo de tres días hábiles desde el pedido" no cuenta el día del pedido. Con un número negativo la función va hacia atrás.

Las dos aceptan la lista de festivos. Un plazo "de dos días hábiles" desde el 23 de diciembre es el 28 si pasas el 25 (Navidad) como festivo, y el 25 si no lo pasas. Un plazo calculado sin los festivos del país del usuario es incorrecto precisamente en los meses en los que más importa.

También aceptan los días del fin de semana, que no son sábado y domingo en todas partes: en Egipto y en Arabia Saudí son viernes y sábado. El valor predeterminado es sábado y domingo, el de las seis regiones del repositorio. El estándar da el fin de semana y el primer día de la semana de una región con el método `getWeekInfo()` de `Intl.Locale`; Node 22 solo tiene la antigua propiedad `weekInfo`. Quien lo lee hoy prueba las dos: `locale.getWeekInfo?.() ?? locale.weekInfo` (el soporte se trata en el capítulo 11). Si hace falta, irá a las preferencias de formato, junto al primer día de la semana, y no al código de las fechas.

### Inicio de la semana y número de semana

El inicio y el final de un periodo se calculan con `startOfWeek`, `startOfMonth` y `endOfMonth`. El primer día de la semana es una preferencia del usuario (capítulo 11): en gran parte de Europa (por ejemplo en España, Italia y Alemania) es el lunes, en Estados Unidos a menudo el domingo. La función lo recibe como parámetro.

El número de semana es otra cosa. En gran parte de Europa (por ejemplo en España, Italia y Alemania) se usa la semana ISO: empieza el lunes, y la semana 1 es la que contiene el primer jueves del año. De ahí se sigue que el año de la semana no siempre es el año de la fecha:

```ts
isoWeek('2027-01-01'); // { year: 2026, week: 53 }
isoWeek('2029-12-31'); // { year: 2030, week: 1 }
```

Un informe de la "semana 1 de 2030" que usa el año de la fecha pone el 31 de diciembre de 2029 en la semana 1 de 2029, es decir, un año antes. Por eso `isoWeek` siempre devuelve el año junto con el número. Estados Unidos usa a menudo otra numeración, con la semana que empieza el domingo y la semana 1 que contiene el 1 de enero: si un producto la muestra, la numeración es una preferencia que hay que decidir, no un detalle.

### La edad

La edad en una fecha se calcula con `ageInYears(birth, on)`, no dividiendo los días entre 365,25: la división se equivoca con el día del cumpleaños. El caso especial es quien nació un 29 de febrero. La función considera cumplido el año el 1 de marzo en los años no bisiestos. Algunos ordenamientos jurídicos usan el 28 de febrero: cuando la edad tiene un efecto legal (una edad mínima para un servicio), la regla hay que decidirla con quien conoce las leyes del país, y escribirla en una prueba.

## Fechas parciales

No todas las fechas tienen día. La caducidad de una tarjeta de pago es un mes y un año (`12/28`); un periodo de facturación es un mes; un año de nacimiento, a veces, es solo un año.

ISO también tiene una forma para estos casos: `2028-12` para el mes, `2028` para el año. El repositorio todavía no las usa, pero la regla es la misma: un tipo propio, no un día inventado. Guardar la caducidad de una tarjeta como `2028-12-01` dice algo falso, es decir, que la tarjeta caduca el primer día del mes, cuando normalmente sigue siendo válida hasta el último. Cuando haga falta, el módulo tendrá un tipo `IsoMonth` con su función de lectura, y la propuesta tiene que llegar antes de escribirla.

## Fechas en las tablas y en los filtros

Una tabla de pedidos muestra fechas, las ordena y las filtra. Cada uno de estos pasos tiene su regla.

Para ordenar se usa el valor ISO, no el texto visualizado. Si ordenaras el texto `02/01/2026` y `12/01/2026`, diciembre quedaría después de febrero solo por casualidad, y `01/01/2027` quedaría antes que los dos. La columna muestra el formato del usuario, pero la ordenación trabaja sobre el dato.

Para filtrar por intervalo hay que decidir si los extremos están incluidos. Un filtro "del 1 al 31 de diciembre" normalmente incluye el 31: el usuario busca los pedidos de ese día. `isInRange` es inclusiva por defecto, y el caso exclusivo hay que escribirlo de forma explícita, como en "antes del 15".

Con los instantes el filtro tiene una trampa. El filtro "hasta el 31 de diciembre" aplicado a instantes como `createdAt <= '2026-12-31T00:00'` excluye todo el día 31 salvo la medianoche. La forma correcta es "antes del inicio del día siguiente": `createdAt < inicio del 1 de enero`, con el inicio calculado en la zona horaria del usuario (capítulo 13). Un filtro sobre días se escribe con días; uno sobre instantes, con el extremo final excluido.

Una pantalla que muestra una columna de fechas usa `dateFromIsoDate` y el formateador, o directamente el componente `DateText`, y ordena con la comparación ISO.

## Accesibilidad de las fechas

Las fechas son texto, y valen las reglas del capítulo 11 sobre los formatos: se leen en voz alta, y la forma corta también es ambigua para quien escucha.

- **El texto largo donde la forma corta es ambigua.** "03/12/26" leído por un lector de pantalla es "cero tres barra doce barra veintiséis" o una fecha, según el lector. En las tablas densas el estilo `short` va bien para la vista, pero las fechas importantes (un vencimiento, una fecha de entrega) se muestran en el estilo `medium` o `long`, que dicen el mes con palabras.
- **El formato esperado está en el texto de ayuda, no solo en el placeholder.** El placeholder desaparece cuando escribes, y muchos lectores de pantalla no lo leen. El ejemplo del formato va en el texto de ayuda vinculado con `aria-describedby`, como ya hace el componente `Input`.
- **El tiempo relativo necesita la fecha.** "Dentro de 3 días" es claro, pero no dice qué día. Donde importa, el componente o la celda también muestran la fecha, o la ponen en el `title` y en un texto para los lectores de pantalla.
- **El error está en el campo.** El mensaje de `field.dateError` está vinculado al campo y lo marca como no válido, como en todos los campos desde el capítulo 3; el componente `Input` del capítulo 8 lo hace por sí solo.

## En el catálogo y en las pruebas

El catálogo de Storybook muestra el componente `DateText` con fechas fijas. Ninguna historia usa "hoy": una historia así cambia cada día, y una prueba visual falla sin que el código haya cambiado. El componente tiene cinco historias: el día, el día largo, el instante, la fecha y hora locales, y Nochevieja (el 31 de diciembre: el caso en el que un desplazamiento de un día también cambia el año).

Una fecha fija no basta para que una historia sea estable. La historia `Instant` muestra las 9:30 UTC en la zona horaria de quien abre el catálogo: las 10:30 en Roma, la 1:30 en Los Ángeles. Es el comportamiento previsto del componente, pero una prueba visual que la compara con una imagen guardada tiene que ejecutarse siempre en la misma zona horaria. El capítulo 13 añade la zona horaria a las preferencias, y a partir de ahí la historia podrá fijarla.

Las pruebas de las conversiones hay que escribirlas en las dos direcciones. Del texto al dato: `parseIsoDate` reconoce las formas correctas y rechaza las incorrectas, `parseDate` lee `13/12/2026` en italiano y `12/13/2026` en inglés. Del dato al texto: `isoDateFromDate` y `dateFromIsoDate` se quedan en el mismo día, y el formateador escribe el formato de la región. Una prueba en una sola dirección no basta: una conversión que funciona en un sentido y falla en el otro pasa desapercibida.

También hay que escribirlas en varias zonas horarias. Muchos errores con fechas no se ven en tu propia zona horaria: la medianoche UTC de `new Date('2026-12-13')` es la una de la madrugada del mismo día en Roma, y el día parece correcto. El mismo código en Los Ángeles muestra el 12. `iso.test.mjs` repite las conversiones en cinco zonas horarias: Roma, Los Ángeles, Kiritimati (catorce horas por delante de UTC), Calcuta (con la media hora) y São Paulo. En Node basta con asignar `process.env.TZ` para que `Date` cambie de zona horaria; una pequeña función de la prueba, `withTimeZone`, la cambia y la restablece. Las fechas elegidas son aquellas en las que los errores se ven: el 1 de enero, el 31 de diciembre, el 29 de febrero, los días del cambio de hora, y el 4 de noviembre de 2018, cuando en São Paulo la hora cambió a medianoche y el día empezó a la una.

`npm run check:dates` ejecuta dos comprobaciones: `check-dates.mjs` y las pruebas de `iso.test.mjs`. La primera busca en el código las formas reconocibles de los errores típicos: `new Date` o `Date.parse` con una fecha ISO escrita a mano, `toISOString()` cortado para obtener el día, `valueAsDate`. La comprobación tiene un límite, y es justo decirlo: busca texto, y no ve `new Date(variable)` ni un `Date` pasado a `JSON.stringify` dentro de un objeto. Esos casos los detienen los tipos, porque un `IsoDate` no es un `Date`, y la revisión. Una comprobación que pasa dice que las formas más comunes no están, no que el código sea correcto.

## Reglas para la IA

Un asistente de IA que escribe código con fechas tiene tres costumbres peligrosas: usa `new Date(string)` porque es lo primero que encuentra, escribe en los datos el formato local de los ejemplos, y mete un `Date` dentro del objeto que envía a la API porque es el tipo que tiene a mano. Las reglas van en `CLAUDE.md`, donde el asistente las lee antes de cada cambio.

Las reglas que hay que añadir son estas:

- En los datos y en los intercambios las fechas son solo ISO: `YYYY-MM-DD` para los días, RFC 3339 para los instantes.
- Cada campo que contiene una fecha declara su tipo: `IsoDate` para el día, `IsoInstant` para el instante, `LocalDateTime` para la fecha y hora sin zona horaria. El tipo no cambia por el camino.
- No escribas `new Date(string)` ni `Date.parse` sobre una fecha. Para un día usa `dateFromIsoDate`; para reconocer un texto que llega de una API usa las funciones `parse…` de `iso.ts`; para un texto escrito por el usuario, `parseDate`.
- Los datos que guardas o envías no contienen ningún `Date`. No uses `toISOString()` para obtener el día, ni `valueAsDate`.
- La visualización pasa por los formateadores (`date`, `time`, `dateTime`, `localDateTime`) y por el componente `DateText`. La fecha y la hora no se componen concatenando textos. En un campo de texto la fecha se escribe con `dateForInput`, la forma que `parseDate` vuelve a leer.
- "Hoy" se obtiene con `today()`, y en las pruebas con un reloj fijo.

Las reglas entran en `CLAUDE.md` como una sección aparte, "Dates (chapter 12)", y a partir de aquí valen para todas las versiones activas: todas las versiones posteriores, hasta la 15, contienen `src/date/iso.ts` y la comprobación `check:dates`.

El prompt de ejemplo para el formulario con una fecha de vencimiento está en `ai/example-prompts.md`. Dice de forma explícita que el formulario no existe y que hay que crearlo en un archivo nuevo: un prompt que remite a un archivo inexistente lleva al asistente a inventarlo o a modificar el que no es. El prompt pide un campo que produzca un `IsoDate`, que rechace las fechas que no se pueden leer con la clave `field.dateError`, que calcule el límite con `addBusinessDays` y `today()`, y que no toque ningún otro archivo.

## El repositorio después de este capítulo

La versión del capítulo 12 está en `design-system/chapter-12/`. Parte del capítulo 11 y añade:

- `src/date/iso.ts`: los tres tipos de fecha y las funciones sobre las fechas ISO, sin dependencias nuevas.
- `src/date/iso.test.mjs` y `src/date/check-dates.mjs`: las pruebas de las conversiones, repetidas en cinco zonas horarias, y la comprobación de los errores típicos.
- Los formateadores `dateTime`, `localDateTime` y `dateForInput` en `src/i18n/formats.ts`, con sus pruebas.
- `src/ui/DateText.tsx` y `src/ui/DateText.stories.tsx`: el componente que muestra una fecha, con el tipo de dato como propiedad, y sus historias con fechas fijas.
- La clave `field.dateError` en los cinco diccionarios, con el ejemplo en el formato de la región.
- El comando `npm run check:dates`, añadido a `npm run check`.

Las versiones anteriores no cambian.

## Pruébalo

Abre `design-system/chapter-12/` y ejecuta `npm run check:dates`. El comando tiene que decir que no hay usos directos que desplacen el día, y todas las pruebas tienen que pasar.

Después ejecuta `npm run check` desde la misma carpeta: tokens, traducciones, formatos, fechas, CSS, tipos, build de la aplicación y build de Storybook tienen que pasar.

Prueba luego una zona horaria lejana. En macOS o Linux, `TZ=Pacific/Kiritimati npm run check:dates` tiene que dar el mismo resultado. Para ver un error, escribe en un archivo de `src/` una línea con `new Date('2026-12-13')` y vuelve a ejecutar la comprobación: tiene que señalarla. Después quítala.

Por último abre Storybook (`npm run storybook`) y busca la historia `Components/DateText`. Compara `Day` con `EndOfYear`: el 13 y el 31 de diciembre. Cambia el formato desde el selector: el texto cambia, la fecha sigue siendo la misma. Abre `Instant` y `LocalTime` con el formato `en-US` y después con `es-ES`: cambian el orden del día y el mes y el ciclo horario, y la fecha y la hora siguen unidas como quiere la región.

## Preguntas frecuentes

**¿Por qué no usar `Temporal`?** Porque Node 22, la versión mínima del repositorio, no lo tiene: es un estándar previsto en ES2027, que llegó a Node con la versión 26. Cuando haya soporte donde hace falta, la decisión se vuelve a tomar con el usuario; los tres tipos del repositorio ya corresponden a los tipos de `Temporal`.

**¿Por qué no una biblioteca de fechas?** Porque el repositorio necesita pocas funciones, y una dependencia nueva hay que confirmarla (regla 7 de `CLAUDE.md`). Si los casos crecen, con zonas horarias y calendarios distintos, la biblioteca pasa a ser la elección correcta: la decisión corresponde al usuario.

**¿Basta el campo nativo `type="date"`?** Para una fecha de nacimiento o un vencimiento, sí, si es aceptable que el formato siga al navegador y no a las preferencias del usuario. No basta para un calendario con días deshabilitados: eso necesita un componente propio, que hay que proponer antes de construirlo.

**¿Por qué `addMonths` trunca el día?** Porque el 31 de febrero no existe. La fecha más cercana que tiene el calendario es el 28 de febrero, o el 29 en los años bisiestos.

**¿`businessDaysBetween` cuenta el día de partida?** Sí, porque cuenta los días de un intervalo, con los extremos incluidos. `addBusinessDays` no lo cuenta, porque responde a "tres días hábiles después". Son dos preguntas distintas.

**¿El componente `DateText` muestra la hora local o UTC?** Para el instante muestra la hora local de quien mira. Para la fecha y hora locales muestra la hora tal como está escrita, sin conversiones. El capítulo 13 explica cómo elegir la zona horaria del usuario frente a la del evento.

**¿Debo ordenar por el texto visualizado, por coherencia?** No. El texto cambia con la región, y el orden cambiaría con el usuario. Ordenar por el dato ISO da el mismo resultado para todos.

**¿Un `IsoDate` es seguro aunque venga de un `as IsoDate`?** No. El compilador se fía de la conversión forzada. Fuera de `iso.ts`, una fecha solo se obtiene de las funciones que la comprueban.

## Resumen

Las fechas tienen dos formas: el dato, siempre ISO, y el texto para la persona, que depende de la región. El tipo de dato se elige para cada campo: fecha de calendario, instante con zona horaria, fecha y hora locales, cada uno con su tipo en TypeScript y su función de lectura. `Date` sirve para mostrar, no para calcular con días ni para intercambiar datos: `new Date(string)`, `toISOString()`, `valueAsDate` y `JSON.stringify` desplazan el día, y el repositorio los comprueba donde puede. La validación comprueba cada parte, porque `Date.parse` acepta fechas que no existen. Las conversiones pasan por unas pocas funciones, en las dos direcciones, y las pruebas las ejecutan en varias zonas horarias. La fecha y la hora se unen con `dateTime`, no concatenando textos. El componente `DateText` escribe el elemento `time` con el atributo ISO, que sirve a los programas; para las personas lo que cuenta es el texto. El capítulo 13 retoma el problema de las zonas horarias, donde el tipo del instante se vuelve decisivo.

## Errores comunes

**Usar `new Date('2026-12-13')` para un día.** Es medianoche UTC, y al oeste de Greenwich es el día anterior. El error solo aparece para algunos usuarios. La solución es `dateFromIsoDate`.

**Meter un `Date` en los datos que se envían.** `JSON.stringify` lo escribe como un instante UTC, y en Roma la medianoche del 13 se convierte en el 12. Los datos contienen el `IsoDate`.

**Guardar el texto visualizado.** Una fecha guardada como `13/12/2026` no se puede ordenar ni leer con seguridad. El dato se guarda en ISO; el texto se obtiene del dato.

**Ordenar por el texto.** `02/01/2027` va antes que `13/12/2026` si comparas las cadenas. La ordenación se hace sobre el valor ISO.

**Usar `toISOString()` o `valueAsDate` para obtener el día.** Los dos pasan por UTC. Para el día local usa `isoDateFromDate`; para el campo nativo, `parseIsoDate(field.value)`.

**Tratar un día como un instante.** Un vencimiento guardado con hora y zona horaria cambia de día con la zona horaria de quien lo lee. El tipo se elige para cada campo.

**Validar un instante con `Date.parse`.** Acepta el 30 de febrero y las 24:00 y los desplaza. Usa `parseIsoInstant`.

**Aceptar el 31 de febrero.** `new Date(2026, 1, 31)` se convierte en el 3 de marzo sin avisar. Para una fecha escrita por el usuario, `parseDate` la rechaza.

**Concatenar fecha y hora.** `date(d) + ' ' + time(d)` pierde la puntuación y el orden de la región. Usa `dateTime`.

**Usar el año de la fecha para la semana.** El 31 de diciembre de 2029 está en la semana 1 de 2030. `isoWeek` también devuelve el año.

**Usar la fecha de hoy en las historias y en las pruebas.** El resultado cambia cada día. Pasa un reloj fijo a `today`.

**Probar las fechas solo en tu propia zona horaria.** Muchos errores solo aparecen al oeste de Greenwich o muy al este. Las pruebas se ejecutan en varias zonas horarias.

**Meter los festivos en el código.** Cambian según el país y la empresa. Hay que pasarlos como lista.

## Preguntas de repaso

- ¿Un campo de fecha guarda un `IsoDate`, no un texto en el formato del usuario ni un `Date`?
- ¿Cada campo de fecha declara su tipo entre día, instante y fecha y hora locales?
- ¿El código evita `new Date(string)`, `Date.parse`, `toISOString()` para el día y `valueAsDate`?
- ¿Las fechas que llegan de la API pasan por `parseIsoDate`, `parseIsoInstant` o `parseLocalDateTime`?
- ¿Se rechazan el 31 de febrero, el 29 de febrero de un año no bisiesto y el año de dos cifras, con un mensaje que dice qué escribir?
- ¿La fecha y la hora juntas pasan por `dateTime`?
- ¿La ordenación de una tabla usa el valor ISO, y el filtro sobre instantes excluye el extremo final?
- ¿Las historias y las pruebas usan fechas fijas y un reloj fijo?
- ¿Las pruebas de las conversiones se ejecutan en varias zonas horarias?
- ¿Pasa `npm run check:dates`?

## Ejercicio

Añade al formulario de un pedido el campo "fecha de entrega prevista", que tiene que caer al menos tres días hábiles después de la fecha del pedido. El campo guarda un `IsoDate`. El límite se calcula con `addBusinessDays`, con la lista de festivos pasada como parámetro; la fecha del pedido viene de `today()`, con un reloj fijo en las pruebas. El valor `31/02/2026` y el valor `13/12/26` producen el mensaje de la clave `field.dateError`. Escribe una prueba para un pedido del 23 de diciembre, con Navidad y San Esteban (el 25 y el 26 de diciembre) entre los festivos, y otra para un pedido hecho en viernes. La lista depende del país, e incluso de la región: en España el 26 de diciembre solo es festivo en algunas comunidades autónomas.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *ISO 8601-1:2019* (ISO, 2019), con la modificación Amd 1:2022: ficha en el catálogo de ISO, `https://www.iso.org/standard/70907.html`, y página del comité ISO/TC 154, `https://www.isotc154.org/standards/iso-8601-1-2019/`.
- *RFC 3339, Date and Time on the Internet: Timestamps* (IETF, 2002), `https://www.rfc-editor.org/rfc/rfc3339`.
- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
- *Temporal documentation* (TC39), `https://tc39.es/proposal-temporal/docs/`, y soporte en los navegadores y en Node (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal`.
