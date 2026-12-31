<!--
Nivel: avanzado
Dependencias: capítulos 11 y 12
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 13: zonas horarias

**Nivel: avanzado.** Al final del capítulo sabrás guardar, mostrar e introducir instantes y horas locales en zonas horarias distintas, teniendo en cuenta el horario de verano.

Una aplicación empresarial tiene usuarios, clientes y servidores en lugares distintos. El mismo instante son las 9:00 en Milán, las 8:00 en Londres y las 3:00 en Nueva York, y cada persona espera leer su propia hora. El capítulo 12 separó el día del instante: un cumpleaños es un día, la creación de un pedido es un instante. Este capítulo trata de los instantes y de las horas locales: cómo guardarlos, en qué zona horaria mostrarlos, cómo dejar que los usuarios los introduzcan, y qué pasa cuando cambia el reloj de un lugar.

El formato ISO del capítulo 12 también es el mismo aquí. Un instante se escribe `2026-12-13T08:00:00Z`, con la `Z` que significa "UTC". Para la fecha de calendario, los tres tipos de fecha y el formato ISO, la referencia es el capítulo 12. Los ejemplos adoptan el punto de vista de una empresa con sede en Milán: su zona horaria es `Europe/Rome`, cuyas fechas y desfases verifican las pruebas.

Versión del sistema de diseño: `design-system/chapter-13/`. Parte de la versión del capítulo 12 y añade el módulo `src/date/timezones.ts`, la zona horaria entre las preferencias de formato, y las propiedades `timeZone` y `withTimeZone` del componente `DateText`.

## El mismo instante, horas distintas

Una reunión fijada a las 9:00 en Milán es un solo momento. Quien la lee en Londres la ve a las 8:00, y en Nueva York a las 3:00 de la madrugada. Nadie se equivoca: cada persona lee el mismo instante en su propio reloj. El problema empieza cuando el software se olvida de esta diferencia.

Los errores típicos son dos, y casi siempre vienen de la misma costumbre: escribir la hora que tiene en mente el servidor.

- **La hora del servidor mostrada al usuario.** El servidor funciona en UTC, o en la zona horaria del centro de datos. Un pedido creado a las 8:00 UTC aparece a las 8:00 en Milán, una hora antes de la hora real, y el cliente de Nueva York lo ve a las 8:00, cinco horas después del momento en que para él ocurrió.
- **La cita que se desplaza una hora.** Una reunión fijada a las 9:00 en Milán en diciembre se guarda como las 8:00 UTC. A finales de marzo la Unión Europea, Italia y España incluidas, pasa al horario de verano, las 8:00 UTC se convierten en las 10:00 en Milán, y la reunión de todos los lunes se desplaza una hora sin que nadie haya cambiado nada.

Los dos problemas tienen la misma raíz: la hora se guardó sin el lugar al que pertenece, o con el lugar equivocado. Las reglas de este capítulo lo evitan.

![Un instante guardado en UTC y leído por tres recuadros: Milán lee las 09:00, Londres las 08:00 y Nueva York las 03:00. Solo hay un valor; lo que cambia es el reloj con el que se lee](images/13-01-same-instant-three-clocks.svg)

*Figura 13.1: un solo instante guardado en UTC, leído con tres relojes: Milán, Londres y Nueva York.*

## UTC, desfase, zona horaria

Tres palabras se usan como sinónimos, y no lo son.

- **UTC** es la referencia: el reloj universal, sin horario de verano y sin países. Un instante guardado en UTC nunca cambia de significado.
- **El desfase** es la diferencia respecto a UTC en un instante preciso: `+01:00` significa "una hora por delante de UTC". Vale para ese momento, no para un lugar. Una hora después el desfase puede ser distinto.
- **La zona horaria** es el nombre de un lugar con sus reglas, por ejemplo `Europe/Rome`. De la zona horaria se obtiene el desfase para cada instante, y la zona horaria sabe cuándo cambia.

La diferencia importa porque el desfase no basta para describir un lugar. Milán en diciembre es `+01:00`; en julio es `+02:00`. Si guardas `+01:00` para "Milán", en julio la cita está equivocada en una hora. Guardar solo el desfase es guardar una foto, no la regla.

El repositorio lo muestra en el código. La función `offsetOf` de `src/date/timezones.ts` recibe un instante y una zona horaria y devuelve el desfase de ese momento. En los ejemplos del capítulo, los instantes y los días se escriben como texto para abreviar; en el código TypeScript pasan por `parseIsoInstant` y `asIsoDate`, como en el capítulo 12.

```ts
offsetOf('2026-12-13T08:00:00Z', 'Europe/Rome')  // "+01:00"
offsetOf('2026-07-13T08:00:00Z', 'Europe/Rome')  // "+02:00"
```

### UTC, GMT y Z

Tres notaciones crean confusión. La `Z` al final de un instante significa desfase cero: es UTC. GMT es el nombre histórico de la hora de Greenwich, y hoy es sobre todo el nombre de la hora estándar británica: la zona horaria `Europe/London` es GMT en invierno y BST en verano, así que "hora de Londres" y "UTC" solo coinciden unos cinco meses al año, de finales de octubre a finales de marzo. En el código y en los datos se escribe UTC; GMT solo aparece como texto que `Intl` produce para el usuario ("GMT-5").

### Los nombres de las zonas horarias

La zona horaria se escribe como un nombre IANA, con la forma `Continente/Ciudad`. La base de datos de zonas horarias de la IANA (llamada también tz o zoneinfo) es la lista pública de las zonas horarias y de su historia, y la usan los sistemas operativos, las bases de datos y los navegadores.

`Intl`, sin embargo, acepta mucho más de lo que el sistema de diseño quiere en sus datos. Acepta `+01:00`, que es un desfase fijo; `CET` y `EST`, que son abreviaturas; `Etc/GMT+1`, que es una zona fija con el signo invertido (significa UTC−1, por una convención de los sistemas Unix); y `europe/rome` en minúsculas. Todos ellos son valores que, una vez guardados, producen errores más adelante. Por eso el repositorio tiene dos funciones:

- `canonicalTimeZone(text)` devuelve el nombre con el que se guarda la zona horaria, o `null`. Rechaza desfases, abreviaturas y zonas fijas, admite `UTC`, y corrige las mayúsculas: `europe/rome` se convierte en `Europe/Rome`.
- `isValidTimeZone(name)` dice si el nombre ya está en la forma en la que se guarda. Un valor que llega de fuera (una API, un archivo importado) pasa antes por `canonicalTimeZone`.

```ts
canonicalTimeZone('europe/rome')    // "Europe/Rome"
canonicalTimeZone('+01:00')         // null: an offset is not a place
canonicalTimeZone('CET')            // null: an abbreviation is not a place
canonicalTimeZone('Asia/Calcutta')  // "Asia/Kolkata"
isValidTimeZone('Europa/Roma')      // false
```

El último ejemplo muestra un problema menos conocido. La base de datos de la IANA cambia el nombre de las zonas horarias cuando cambia el nombre de una ciudad: `Europe/Kiev` pasó a ser `Europe/Kyiv`, `Asia/Calcutta` pasó a ser `Asia/Kolkata`. Los motores de JavaScript, sin embargo, siguen los identificadores del CLDR, que no cambian nunca, y devuelven el nombre antiguo incluso cuando reciben el nuevo: si se les pide `Europe/Kyiv`, Node 22.23 y Chromium 158 responden `Europe/Kiev` (verificado en diciembre de 2026). Para una aplicación que muestra el nombre de la zona horaria a un usuario ucraniano, no es un detalle. El repositorio mantiene una pequeña tabla de zonas renombradas, y tanto `canonicalTimeZone` como `availableTimeZones` devuelven el nombre actual. La tabla cubre los nombres más visibles; un nombre que falta se queda como lo escribe el runtime, que de todos modos es válido. Si un día un motor ya devuelve el nombre actual, la tabla no hará nada: no hay que quitarla, porque otros motores pueden ir con retraso.

### La base de datos cambia

La base de datos de zonas horarias no está fijada de una vez para siempre. Los países cambian sus reglas, y lo hacen a menudo: en los últimos años Brasil abolió el horario de verano (2019), México también, en casi todo el país (2022), Egipto lo recuperó (2023), Kazajistán unificó sus zonas horarias (2024), y Groenlandia cambió de zona horaria y después adoptó el horario de verano. Cada vez la base de datos publica una versión nueva, y los sistemas la reciben con sus actualizaciones.

El sistema de diseño no copia la base de datos en el código: se la pregunta al runtime a través de `Intl`, y `availableTimeZones()` devuelve la lista que conoce ese runtime. La consecuencia que hay que tener presente es que el navegador y el servidor pueden tener versiones distintas de la base de datos. Un servidor actualizado y un navegador de hace un año, para un país que acaba de cambiar sus reglas, calculan dos instantes distintos para la misma hora local futura. La sección "Qué guardar" explica por qué el dato correcto hace inofensivo este problema.

## El horario de verano

Dos veces al año el reloj de muchos países cambia. En Italia y en la España peninsular, como en el resto de Europa central, el reloj pasa de las 02:00 a las 03:00 el último domingo de marzo, y vuelve de las 03:00 a las 02:00 el último domingo de octubre (en Canarias, una hora antes). El día del cambio tiene horas extrañas, y el software tiene que tenerlas en cuenta de tres maneras.

**La hora que no existe.** El 29 de marzo de 2026, las 02:30 no existen: el reloj salta de las 02:00 a las 03:00. Un campo que acepta "02:30" y lo guarda como instante no sabe dónde colocarlo. El sistema de diseño distingue tres casos con `localTimeStatus`: la hora es normal, no existe o se repite.

**La hora que existe dos veces.** El 25 de octubre de 2026 el reloj vuelve de las 03:00 a las 02:00, y las 02:30 se repiten. ¿Cuál de las dos se quiere decir? La respuesta está en cómo eliges: `instantFromLocalTime` con `'earlier'` toma la primera aparición (00:30 UTC), con `'later'` la segunda (01:30 UTC). Hay que decidirlo y dejarlo por escrito, no dejarlo al azar.

**Días de 23 y de 25 horas.** El 29 de marzo tiene 23 horas: va de las 23:00 UTC del 28 a las 22:00 UTC del 29. El 25 de octubre tiene 25. Un cálculo que suma 24 horas a un instante se equivoca dos días al año, sin que nadie se dé cuenta.

![Dos líneas de tiempo del reloj de Roma. El 29 de marzo las 02:30 no existen y el reloj salta a las 03:00. El 25 de octubre las 02:30 se repiten, una vez a las 00:30 UTC y otra a las 01:30 UTC](images/13-02-dst-jump-and-repeat.svg)

*Figura 13.2: el 29 de marzo las 02:30 no existen; el 25 de octubre existen dos veces, a las 00:30 y a las 01:30 UTC.*

La diferencia entre "dentro de 24 horas" y "mañana a la misma hora" es la forma más común del error. El sábado 28 de marzo a las 09:00 en Roma, "dentro de 24 horas" es el domingo a las 10:00 en Roma, mientras que "mañana a la misma hora" es el domingo a las 09:00. Las dos frases dicen cosas distintas, y un recordatorio tiene que usar la que el usuario tiene en mente. El sistema de diseño tiene la segunda, que también conserva los segundos y los milisegundos:

```ts
sameTimeTomorrow('2026-03-28T08:00:00Z', 'Europe/Rome')  // "2026-03-29T07:00:00.000Z": Sunday at 09:00
```

Las funciones que convierten una hora local en un instante siguen la misma regla que los calendarios (RFC 5545): `instantFromShiftedLocalTime` adelanta una hora inexistente tanto como salta el reloj, así que las 02:30 del 29 de marzo se convierten en las 03:30, y para una hora repetida toma la primera aparición. Nunca devuelve `null`, y es la elección adecuada para las recurrencias. `instantFromLocalTime`, en cambio, devuelve `null` para una hora que no existe: es la elección adecuada para un campo, donde hay que avisar al usuario.

## El mundo no es tu zona horaria

Si escribes código pensando solo en tu propia zona horaria, piensas en el horario de verano como "una hora más en primavera, una hora menos en otoño". El resto del mundo tiene reglas distintas, y cada una rompe una suposición distinta. Las pruebas del repositorio fijan algunas, porque es ahí donde se rompe un cálculo escrito pensando en un solo país.

- **Desfases no enteros.** India está en `+05:30`, Nepal en `+05:45`, una parte de Australia en `+09:30`. Un cálculo que redondea a la hora se equivoca en media hora o en tres cuartos de hora.
- **Horario de verano de media hora.** La isla de Lord Howe, en Australia, mueve el reloj treinta minutos: en invierno está en `+10:30`, en verano en `+11:00`. El 4 de octubre de 2026, las 02:15 no existen.
- **El hemisferio sur.** En Sídney el horario de verano va de octubre a abril. El 5 de abril de 2026 las 02:30 se repiten, mientras que en Europa el horario de verano acaba de empezar. Una reunión entre Milán y Sídney cambia su diferencia horaria cuatro veces al año, no dos.
- **El cambio a medianoche.** En algunos países el reloj cambiaba a medianoche: en São Paulo, el 4 de noviembre de 2018, el reloj pasó de las 00:00 a la 01:00, y ese día empezó a la una. Un código que construye "el inicio del día" con `T00:00` encuentra una hora que no existe. `dayRangeInTimeZone` usa `instantFromShiftedLocalTime` y devuelve el primer instante existente del día.
- **Un día saltado.** Samoa, a finales de 2011, movió la línea de cambio de fecha: después del 29 de diciembre vino el 31. El 30 de diciembre de 2011 no existe en Samoa, y `dayRangeInTimeZone` devuelve un intervalo de duración cero, en el que no puede caer ningún pedido.
- **Reglas que no siguen las estaciones.** Marruecos está en `+01:00` la mayor parte del año, pero vuelve a `+00:00` durante el Ramadán, que cae cada año en un periodo distinto. Ninguna regla de "marzo y octubre" lo describe.
- **La hora media local.** Antes de que existieran las zonas horarias, cada ciudad tenía su propia hora, con segundos: Roma estaba en `+00:49:56`. El desfase escrito como RFC 3339 no tiene segundos, y `offsetOf` lo redondea a `+00:50`. Solo afecta a fechas históricas, pero un archivo de documentos del siglo XIX cae justo ahí.

La lección es una sola: en el código no se escribe una regla sobre la hora. Se le pregunta a la zona horaria, para el instante que necesitas.

## Qué guardar

La regla básica es sencilla: **los instantes se guardan en UTC y solo se convierten cuando se muestran.** La base de datos contiene `2026-12-13T08:00:00Z`. En la pantalla de pedidos el cliente de Milán ve las 09:00, el de Nueva York las 03:00. El valor en los datos es el mismo para todos, y eso hace que las comparaciones, la ordenación y los filtros sean correctos sin pensarlo.

Algunos datos, sin embargo, no son instantes.

**Eventos futuros en un lugar.** Una cita fijada para "las 9:00 en Milán el 10 de mayo" la escribe una persona en un lugar. Si guardas solo el UTC calculado hoy, y mientras tanto el gobierno cambia las reglas, la cita se mueve sin motivo. Para estos casos se guardan la hora local y la zona horaria: `2026-05-10T09:00` (el tipo `LocalDateTime` del capítulo 12) con `Europe/Rome`. El valor UTC se calcula cuando hace falta, con `instantFromLocalTime`, y se vuelve a calcular si la base de datos cambia.

Esta es también la respuesta al problema de las bases de datos distintas en el navegador y en el servidor. Si el dato es la hora local con la zona horaria, el error de una base de datos antigua se queda en el cálculo de un instante, que se puede rehacer; no entra en los datos.

**Citas recurrentes.** "Todos los lunes a las 9:00" sigue al lugar, no a UTC. Una cita recurrente guardada como lista de instantes UTC se mueve una hora dos veces al año. Guardada como regla (día de la semana, hora local, zona horaria), se queda a las 9:00 en Milán todo el año. La función `nextOccurrences` calcula los instantes a partir de una regla:

```ts
nextOccurrences({ weekday: 1, time: '09:00', timeZone: 'Europe/Rome' }, '2026-03-23', 2)
// ["2026-03-23T08:00:00.000Z", "2026-03-30T07:00:00.000Z"]
```

El lunes 23 de marzo, las 09:00 son las 08:00 UTC, porque el horario de verano todavía no ha empezado. El lunes 30 son las 07:00 UTC. En UTC el valor cambia; en el lugar, no.

La función comprueba la regla antes de calcular: una hora escrita `9:00`, una zona horaria `Europa/Roma` o un día `7` se rechazan con un mensaje que dice qué falla en la regla. Es una elección deliberada: sin la comprobación, el error saldría desde dentro, con un mensaje sobre una hora construida por la función, que quien escribió la regla no reconoce. La regla del repositorio solo cubre la recurrencia semanal, sin fecha de fin y sin excepciones. Un calendario de verdad las necesita, y el formato que hay que imitar es el de RFC 5545 (`RRULE`), que las prevé.

**La fecha de calendario no se convierte.** Un cumpleaños, el vencimiento de un pago, un día de cierre son días de calendario, no instantes. El 13 de diciembre es el 13 de diciembre en Milán, en Londres y en Nueva York. Convertirlo en un instante significaría elegir una zona horaria en lugar del usuario, y el vencimiento se desplazaría un día para cualquiera que esté al oeste. El capítulo 12 usa para esto el tipo `IsoDate`, y el componente `DateText` con `kind: 'day'` nunca muestra una hora.

El tipo de dato decide la regla. Por eso el componente `DateText` recibe `kind: 'day'`, `'instant'` o `'local'`, y no deduce el comportamiento del valor. La zona horaria de las preferencias solo se aplica a los instantes: un día y una fecha y hora locales se muestran tal como están escritos, sea cual sea la zona horaria que haya elegido el usuario.

### En la base de datos

Los tipos de la base de datos siguen la misma distinción, pero sus nombres engañan.

- En PostgreSQL, `timestamptz` ("with time zone") no guarda la zona horaria: convierte a UTC a la entrada, usando el desfase del valor o la zona horaria de la sesión, y guarda el instante. Es el tipo adecuado para los instantes. `timestamp` ("without time zone") guarda el reloj tal como está escrito: es el tipo para el `LocalDateTime`, y necesita al lado una columna con la zona horaria.
- En MySQL, `TIMESTAMP` convierte de la zona horaria de la sesión a UTC y tiene un límite en 2038; `DATETIME` guarda el reloj sin conversiones. La zona horaria de la sesión decide qué entra, y hay que fijarla en UTC en la conexión.
- En SQL Server, `datetimeoffset` guarda el instante con el desfase, pero no la zona horaria: para un evento futuro no basta, por el motivo explicado en "UTC, desfase, zona horaria".

Para un evento futuro en un lugar, el diseño que se sostiene es: la hora local (`timestamp` o `DATETIME`), la zona horaria (texto, escrito por `canonicalTimeZone`) y, si hace falta para los filtros, el instante calculado en una columna derivada, que se vuelve a calcular cuando cambia la base de datos de zonas horarias. La columna derivada es cómoda para buscar; los datos de verdad son los dos primeros.

### En las API

A la entrada, una API puede recibir instantes con cualquier desfase: `2026-12-13T09:00:00+01:00` y `2026-12-13T08:00:00Z` son el mismo instante. El servidor los reconoce con `parseIsoInstant` y los guarda en UTC. El desfase que mandó quien hizo la llamada no indica la zona horaria: `+01:00` puede ser Roma, París o Lagos. Si hace falta la zona horaria, viaja en un campo aparte, con el nombre IANA.

Para el caso del evento futuro existe un formato estándar que mantiene juntas las dos cosas: RFC 9557, de 2024, añade a RFC 3339 la zona horaria entre corchetes, `2026-05-10T09:00:00+02:00[Europe/Rome]`. Es el formato que usa `Temporal` (capítulo 12). El repositorio todavía no lo lee; es el camino que hay que seguir cuando una API lo ofrezca.

## Qué zona horaria usar

No existe una sola zona horaria "correcta" para una pantalla. Hay tres, y cada una responde a una pregunta distinta.

- **La zona horaria del usuario.** Responde a "¿cuándo pasó para mí?". Normalmente es la del navegador, leída con `browserTimeZone()`. Si el usuario eligió una zona horaria en su perfil, es la del perfil: la preferencia está junto a las otras preferencias de formato del capítulo 11, y se pasa a `FormatProvider` con la propiedad `timeZone`.
- **La zona horaria del evento.** Responde a "¿a qué hora tiene lugar?". El vuelo Milán–Nueva York sale a las 10:15 hora de Milán: quien lo lee en Nueva York tiene que ver la hora de Milán, y tiene que saberlo. Por eso `DateText` acepta `timeZone` y `withTimeZone`.
- **La zona horaria de la empresa.** Responde a "¿cuándo vence?", para los cierres contables y los plazos fiscales. Un balance se cierra a la medianoche del país que lo recibe, no a la medianoche de quien lo prepara.

La decisión hay que tomarla campo por campo, y escribirla en la documentación del campo. Un campo "Vencimiento" sin zona horaria declarada provoca discusiones durante años.

### El usuario que viaja

La zona horaria del navegador cambia con la ubicación del dispositivo. Un usuario de Milán en un viaje de trabajo a Nueva York abre la aplicación y ve todas las horas desplazadas seis horas. ¿Es lo que quiere? Depende de la pantalla. Para "cuándo llegó este mensaje", sí: quiere el reloj de donde está ahora. Para el calendario de reuniones en Milán, no: quiere la hora del lugar de la reunión.

Dos reglas mantienen el caso bajo control. La primera: una zona horaria elegida en el perfil prevalece sobre la del navegador, y la pantalla de preferencias muestra las dos cuando son distintas ("La zona horaria de tu perfil es Roma; este dispositivo está en Nueva York"). La segunda: para las reservas y los eventos lo que cuenta es la zona horaria del evento, no la actual. El sistema de diseño no decide por la aplicación si avisar al usuario cuando las dos zonas horarias no coinciden; la elección hay que dejarla por escrito, como todas las de este capítulo.

## Mostrar una hora

Para mostrar una hora, el sistema de diseño usa los formateadores de `formats.ts`, que pasan la opción `timeZone` a `Intl.DateTimeFormat`. El formato decide el aspecto (24 o 12 horas, orden, separadores), la zona horaria decide el reloj. Son dos elecciones distintas, y también se quedan separadas en el código: `date`, `time` y `dateTime` reciben la zona horaria como último parámetro, y sin ella usan la de las preferencias.

```tsx
// order.created is the instant 2026-12-13T08:00:00Z
<DateText kind="instant" value={order.created} style="short" timeZone="America/New_York" withTimeZone />
// shows "12/13/26, 3:00 AM EST" in en-US: the short time zone name is written by Intl
```

Una nota sobre el código. El capítulo 12 pide no componer la fecha y la hora concatenando textos, y `dateTime` las produce con un solo formateador. El nombre de la zona horaria es una excepción, por un límite de `Intl`: la opción `timeZoneName` no se combina con `dateStyle` y `timeStyle`, y el formateador lanza un error. El componente pide el nombre aparte, con el formateador `timeZoneName`, y lo añade después de la fecha y la hora. En todas las regiones del repositorio el nombre de la zona horaria va al final, así que el resultado es correcto; para una región que lo quisiera en otro sitio, el camino es componer las partes con `formatToParts`.

### El nombre de la zona horaria

El nombre de la zona horaria junto a la hora (`withTimeZone`) hace falta cuando la hora pertenece a otro lugar, y hay que decir de dónde viene: "3:00 AM EST" dice que es otra hora, "3:00 AM" no. Cuando la hora está en la zona horaria del usuario, el nombre en el valor sobra y estorba: el componente lo omite salvo que pases `withTimeZone`, y la zona horaria se declara una sola vez, en la etiqueta de la columna o del campo ("Creado (hora de Roma)").

`Intl` conoce cuatro estilos de nombre, y `timeZoneName` los ofrece todos:

| Estilo | en-US, Chicago en diciembre | es-ES, Chicago en diciembre |
| --- | --- | --- |
| `short` (predeterminado) | CST | GMT-6 |
| `generic` | CT | hora de Chicago |
| `long` | Central Standard Time | hora estándar central |
| `offset` | GMT-6 | GMT-6 |

*Tabla 13.1: los cuatro estilos del nombre de una zona horaria.*

El estilo corto tiene dos defectos. Es ambiguo: CST es la hora central estadounidense, la de Cuba y la de China. Y depende de la región: en español, `Intl` tiene la abreviatura de Roma ("CET") pero no la de Chicago, y escribe el desfase. Para una hora de un lugar lejano, el estilo largo o el genérico son más claros. Hoy `DateText` usa el estilo corto; añadir una propiedad para elegir el estilo es un cambio en el contrato del componente, y hay que proponerlo antes de hacerlo.

### Dos horas en la misma línea, y el día que cambia

Mostrar dos horas es útil en muchos casos: una cita en otro país, un pedido con la hora del cliente y la del almacén. La forma más clara es la hora del evento como primer valor, y la del usuario entre paréntesis: "09:00 Milán (03:00 Nueva York)". El sistema de diseño no impone un orden; lo decide la pantalla, y la regla hay que escribirla una vez.

Cuando las dos horas caen en días distintos, la segunda hay que marcarla. Un evento a las 15:30 UTC del 13 de diciembre es a las 16:30 en Milán y a las 00:30 del 14 en Tokio. ¿Escribir "16:30 Milán (00:30 Tokio)" le deja claro a quien está en Tokio que es la noche del 13 al 14, o la noche del 12 al 13? La convención de las aerolíneas lo resuelve: "00:30 (+1)", es decir, el día siguiente. El día se obtiene comparando `dayInTimeZone` en las dos zonas horarias, con `daysBetween`. El componente `DateText` todavía no muestra el indicador: es un añadido que hay que proponer, con el texto del indicador en los cinco idiomas en `messages.ts`.

### "Hoy", "ayer" y el tiempo relativo

"Hoy" y "ayer" dependen de la zona horaria. Un pedido creado a las 23:30 UTC del 12 de diciembre es del 13 para quien está en Milán, y del 12 para quien está en Nueva York. El tiempo relativo de `formats.ts` compara los días en la zona horaria del usuario, no en la del servidor: por eso `relativeTime` usa `dayInTimeZone` con la zona horaria de las preferencias.

### Accesibilidad

Un lector de pantalla lee las abreviaturas letra por letra: "GMT-5" se convierte en "G M T menos cinco", "CET" en "C E T". Para una hora en la zona horaria del usuario el problema no se presenta, porque el nombre no se muestra. Para una hora de otro lugar, el estilo largo ("hora estándar oriental") se escucha mejor que la abreviatura. El elemento `time` del capítulo 12 no ayuda: el lector lee el texto, no el atributo `datetime`. Lo que cuenta es el texto.

## Introducir una hora

El campo en el que el usuario escribe una hora es el punto más delicado. Escribir "09:00" no dice dónde. El repositorio todavía no tiene un componente para introducir fecha y hora con zona horaria, y no hay que construirlo sin proponerlo: esta sección describe su contrato, es decir, lo que quien lo construya tiene que hacer que haga.

- **La zona horaria está declarada.** Normalmente es la zona horaria del evento, si la hay, y si no la del usuario. La etiqueta o el texto de ayuda lo dicen: "Hora de Milán". Un campo que no declara la zona horaria produce en silencio una cita equivocada.
- **El valor es una fecha y hora locales con la zona horaria.** El campo devuelve `2026-05-10T09:00` con `Europe/Rome`, no un instante: el instante lo calcula quien guarda, si hace falta, con `instantFromLocalTime`.
- **Una hora que no existe se señala.** El 29 de marzo a las 02:30 en Milán, el campo comprueba `localTimeStatus` y muestra un error: "Esta hora no existe el 29 de marzo en Milán, porque el reloj pasa de las 02:00 a las 03:00. Elige otra hora". Como alternativa, la desplaza con `instantFromShiftedLocalTime`, y lo dice. La elección se hace una sola vez, para todo el producto.
- **Por una hora repetida se pregunta.** El 25 de octubre a las 02:30 hay dos instantes. El campo pregunta cuál ("¿antes o después del cambio de hora?"), o elige la primera aparición según una regla escrita.
- **Una vista previa en la zona horaria del usuario.** Si la zona horaria del campo no es la del usuario, el campo muestra debajo del valor la hora correspondiente para él: "Para ti: 03:00 en Nueva York". Es la comprobación que quien escribe hace de un vistazo.

Los textos de estos mensajes son textos de la interfaz, y siguen la regla del capítulo 10: una clave en `messages.ts`, en inglés, italiano, alemán, español y francés, con variables para la hora, el día y el lugar. Las claves se añaden junto con el componente.

### El selector de zona horaria

El selector de zona horaria también es un componente que hay que proponer antes de construirlo. El repositorio ofrece las piezas que necesita, y esta sección dice cómo juntarlas.

- **La lista.** `availableTimeZones()` devuelve algo más de cuatrocientos nombres, con los nombres actuales en lugar de los antiguos y con `UTC`. Está ordenada por nombre, pero en una lista de cuatrocientas entradas se busca, no se desplaza: el componente que hay que usar es el `ComboBox`, que filtra mientras escribes.
- **Búsqueda por ciudad.** Un usuario busca "Milán", y en la base de datos de la IANA no hay ningún Milán: está `Europe/Rome`, la ciudad más grande de la zona horaria. `Intl` no ayuda, porque `Intl.DisplayNames` no tiene nombres para las zonas horarias. La búsqueda por ciudad necesita una tabla escrita por el proyecto, con las ciudades que sus usuarios buscan de verdad y sus nombres en los cinco idiomas. Es una decisión de producto, no del sistema de diseño.
- **La etiqueta de cada entrada.** El nombre IANA es para el programa; la persona necesita el nombre de la zona horaria y el desfase actual: "CT (GMT-6)". `timeZoneName` con los estilos `generic` y `offset` los produce. El estilo genérico no es uniforme: en `en-US`, `Intl` escribe "CT" para Chicago e "Italy Time" para Roma; en español escribe "hora de Chicago" para Chicago y "CET" para Roma. Para una lista uniforme es mejor el estilo largo, o el nombre de la ciudad de la tabla del proyecto.
- **El valor predeterminado.** Es la zona horaria del navegador, y el selector la muestra claramente, no como una entrada vacía.

El selector no hace falta en todas las pantallas. Hace falta donde el usuario tiene que elegir un lugar para un evento. Donde la zona horaria está implícita (la pantalla de tu propio calendario) no hace falta, y añadirlo confunde.

## Filtros, agrupaciones y vencimientos

"Los pedidos de hoy": ¿hoy de quién? Para un responsable en Milán, los pedidos de hoy son los creados entre la medianoche de Milán y la medianoche siguiente. Para un almacén en Nueva York, son otro intervalo de instantes UTC, de 24 horas, o de 23 o 25 el día del cambio de hora.

La regla es traducir el día de la zona horaria a un intervalo de instantes, y enviar al servidor el intervalo, no el día:

```ts
const { from, to } = dayRangeInTimeZone('2026-12-13', 'Europe/Rome')
// from: "2026-12-12T23:00:00.000Z", to: "2026-12-13T23:00:00.000Z"
// filter on the server: created >= from AND created < to
```

El servidor no necesita conocer la zona horaria del usuario. Recibe dos instantes, hace dos comparaciones, y el resultado es correcto incluso en los días de 23 y 25 horas. Lo mismo vale para los totales diarios: un informe compartido entre Milán y Nueva York agrupa por día en la zona horaria del informe, escrita en el título ("Pedidos por día, hora de Roma"), no en la del servidor. Una agrupación que hace la base de datos con la función de fecha tiene que hacerse en la zona horaria correcta: en PostgreSQL `date(created AT TIME ZONE 'Europe/Rome')`, no `date(created)`, que usa la zona horaria de la sesión.

Los vencimientos son el mismo problema visto desde el otro lado. "Antes del 31 de diciembre" es un día de calendario, pero la pregunta "¿todavía está a tiempo?" se refiere a un instante. El vencimiento se guarda como un día más la zona horaria que lo rige, la de la empresa o la del organismo que lo fija, y la comprobación se hace con el intervalo: todo lo que llega antes de `dayRangeInTimeZone('2026-12-31', 'Europe/Rome').to`, es decir, antes de las 23:00 UTC del 31, está a tiempo. Un usuario de Nueva York que lo entrega a las 20:00 del 31 de diciembre, hora suya, llega tarde: en Roma son las 2:00 del 1 de enero. La pantalla tiene que decírselo antes: "Vence el 31 de diciembre a las 24:00, hora de Roma (a las 18:00 para ti)".

## Duraciones y reloj

Dos operaciones se parecen y no son lo mismo.

- **Una duración** es una cantidad de tiempo: "dentro de dos horas", "la sesión caduca a los 30 minutos", la cuenta atrás de una subasta. Se calcula sobre instantes, en milisegundos, y no depende de la zona horaria. Dos horas son siempre dos horas, incluso la noche del cambio de hora.
- **Un paso de calendario** es un movimiento del reloj local: "mañana a las 9", "el lunes que viene", "dentro de un mes". Se calcula sobre la hora local, con la zona horaria, y la duración real cambia: del sábado al domingo, el 29 de marzo, pasan 23 horas.

El error viene de usar la primera para la segunda: "mañana" como 24 horas, "la semana que viene" como 7 × 24 horas. `npm run check:dates` busca el día escrito en milisegundos (`86_400_000`, `24 * 60 * 60 * 1000`) y lo señala; una hora en milisegundos sigue estando permitida, porque "dentro de dos horas" es una duración de verdad.

La cuenta atrás es una duración, pero su meta a menudo no lo es. "La oferta caduca a medianoche": ¿a medianoche de dónde? La meta se calcula una vez, con la zona horaria correcta, como un instante; después, la cuenta atrás es la diferencia entre dos instantes.

## Tareas programadas y recordatorios

Una tarea programada todas las noches a las 02:30 hora de Roma no se ejecuta el 29 de marzo, porque las 02:30 no existen, y el 25 de octubre puede ejecutarse dos veces. Lo que hace el planificador (scheduler) depende de la implementación: algunos recuperan la ejecución saltada, otros no; algunos evitan la ejecución doble, otros no. Las reglas que se sostienen son dos. Las tareas técnicas (copias de seguridad, limpiezas, sincronizaciones) se programan en UTC, que no tiene cambios de hora. Las tareas ligadas a la jornada de un lugar (el resumen de las 8:00 para el equipo de Milán) se programan en la zona horaria del lugar, fuera de la franja en la que caen los cambios de hora europeos. En Europa (Unión Europea y Reino Unido) la hora cambia a la 01:00 UTC en todos los países a la vez, es decir, entre la 01:00 (Londres, Lisboa, Canarias) y las 04:00 (Helsinki, Atenas) hora local: el 29 de marzo de 2026 Londres pasó de la 01 a las 02, Roma de las 02 a las 03, Helsinki de las 03 a las 04. Si una tarea tiene que estar en esa franja, su hora se comprueba con `localTimeStatus`, que dice si existe, si se repite o si falta.

Un recordatorio para un usuario se calcula como un instante, en el momento en que se fija, a partir de la hora local del evento y de su zona horaria: la reunión de las 9:00 en Milán con un recordatorio 15 minutos antes es un instante, las 06:45 UTC en verano. Si el evento se repite, el recordatorio se vuelve a calcular para cada aparición a partir de `nextOccurrences`, no se desplaza una semana en milisegundos.

## Exportar y compartir

Una hora que sale de la aplicación pierde su contexto, y hay que escribirla de manera que quien la recibe la entienda.

- **Las invitaciones de calendario.** Un archivo `.ics` (RFC 5545) escribe la hora con su zona horaria, `DTSTART;TZID=Europe/Rome:20260510T090000`, e incluye la definición de la zona horaria (`VTIMEZONE`). Así, el calendario de quien recibe la invitación, en Nueva York, muestra las 3:00 y sigue mostrando la hora correcta aunque el cambio de hora caiga entre el envío y la reunión. Una invitación escrita en UTC funciona para un evento único, pero para una recurrencia reproduce el problema de la lista de instantes.
- **CSV y Excel.** Una hoja de cálculo no conoce las zonas horarias: una celda con `2026-12-13 09:00` es un reloj, sin lugar. Para un archivo destinado a un programa, se exportan los instantes en ISO con la `Z`. Para un archivo destinado a una persona, se exportan las horas en una sola zona horaria, escrita en el encabezado de la columna: "Creado (hora de Roma)". Una columna con horas de zonas horarias distintas, sin decirlo, es ilegible.
- **Textos para copiar.** Una hora copiada en un mensaje ("hablamos a las 9") no lleva consigo la zona horaria. Donde la interfaz ofrece un botón "Copiar", el texto copiado incluye el nombre de la zona horaria, aunque no esté en la pantalla.

## El renderizado en el servidor

El repositorio construye una aplicación que se ejecuta en el navegador. Muchas aplicaciones React, sin embargo, generan la primera versión de la página en el servidor, y después el navegador la "hidrata", es decir, conecta el código al texto que ya está. Si el servidor muestra la hora en su zona horaria y el navegador en la del usuario, el texto es distinto, y React señala un error de hidratación, o sustituye el texto con un salto visible.

El servidor no conoce la zona horaria del navegador: la primera petición no la contiene. Hay tres soluciones. La zona horaria es una preferencia guardada en el perfil, y el servidor la conoce. O el navegador la envía en una cookie, a partir de la segunda petición. O las horas solo se muestran después de la hidratación, con un marcador antes. El componente `DateText` está preparado para la primera solución: lee la zona horaria de `FormatProvider`, que recibe el mismo valor en el servidor y en el navegador.

## La herramienta

El repositorio usa `Intl` y funciones propias en `src/date/timezones.ts`. `Intl` ya hace la parte difícil: conoce la base de datos de zonas horarias, el desfase para cada instante, los nombres de las zonas horarias en cada idioma y el horario de verano de cada región. No hace la parte del dominio: calcular una hora local a partir de su zona horaria de forma reversible, decir si es inexistente o repetida, avanzar un día sin perder la hora. Para eso hacen falta las funciones de este capítulo.

| Función | Qué hace |
| --- | --- |
| `browserTimeZone()` | La zona horaria del equipo, con el nombre actual |
| `canonicalTimeZone(text)`, `isValidTimeZone(name)` | El nombre con el que se guarda la zona horaria, y si un nombre ya lo es |
| `availableTimeZones()` | La lista de las zonas horarias del runtime, para un selector |
| `offsetOf(instant, timeZone)` | El desfase en un instante, como `+01:00` |
| `dateAndTimeInTimeZone(instant, timeZone)`, `dayInTimeZone` | El reloj de un lugar en un instante, y su día |
| `localTimeStatus(localTime, timeZone)` | Si una hora local es normal, inexistente o repetida |
| `instantFromLocalTime`, `instantFromShiftedLocalTime` | De una hora local al instante: con `null` o con el desplazamiento de los calendarios |
| `dayRangeInTimeZone(date, timeZone)` | Dónde empieza y dónde termina un día, para los filtros |
| `sameTimeTomorrow(instant, timeZone)` | El día siguiente, a la misma hora local |
| `nextOccurrences(rule, from, count)` | Los instantes de una recurrencia semanal |

*Tabla 13.2: las funciones de `timezones.ts`.*

Hay una sola técnica, y conviene conocerla. Para saber el reloj de un lugar en un instante, se pide a `Intl` que escriba las partes numéricas (año, mes, día, horas, minutos, segundos) en esa zona horaria, y de la diferencia con UTC se obtiene el desfase. El camino inverso, del reloj al instante, prueba los desfases del día anterior y del día siguiente, y se queda con los que encajan: ninguno si la hora no existe, dos si se repite. El formateador que lee las partes se crea una vez por zona horaria y se guarda en memoria: crear uno en cada conversión cuesta más que la propia conversión, y una tabla de mil filas pediría mil.

### Por qué funciones propias

El capítulo 12 había escrito que sus funciones no cubren las zonas horarias, y que cuando el proyecto las necesitara el camino sería una biblioteca o `Temporal`. Este capítulo toma otro camino, y la elección necesita una explicación.

`Temporal.ZonedDateTime` es la solución estándar: un objeto que lleva consigo la zona horaria, con una aritmética de calendario correcta y el formato de RFC 9557. Pero Node 22, la versión mínima del repositorio, no lo tiene (`typeof Temporal` es `undefined`), y en los navegadores el soporte llegó en momentos distintos: Chrome 144, Firefox 139, Safari 27.3, y Node desde la 26 (verificado en diciembre de 2026 con los datos de MDN). Una biblioteca (`Luxon`, o `date-fns` con su módulo de zonas horarias) lo resuelve todo, pero es una dependencia nueva, y la regla 7 de `CLAUDE.md` exige la confirmación del usuario.

Las funciones de `timezones.ts` son pocas, se apoyan en la base de datos de `Intl` y no la copian, y las pruebas fijan los casos difíciles. Es una solución que se sostiene para este repositorio. Cuando `Temporal` esté disponible donde hace falta, las funciones de `timezones.ts` seguirán siendo la fachada y solo cambiará su interior: quien usa el sistema de diseño no cambia ningún código. Si los casos crecen (recurrencias con excepciones, calendarios compartidos, zonas horarias históricas), la decisión se vuelve a tomar con el usuario.

Una advertencia sobre la regla: el sistema de diseño nunca calcula un desfase fijo. En el código no encontrarás `'+01:00'` escrito a mano, ni `getTimezoneOffset`, ni un día en milisegundos fuera de `iso.ts` y `timezones.ts` (que lo usan para la aritmética en UTC y para buscar los desfases), y `npm run check:dates` señala los tres. La comprobación busca formas reconocibles en el texto: un `+ 3600000` escondido en una variable se le escapa, y ahí hacen falta la revisión y las pruebas. El desfase se le pide a la zona horaria, para el instante que necesitas.

## La pantalla de pedidos

La pantalla de pedidos del capítulo 15 muestra la fecha del pedido, que es un día de calendario (`IsoDate`) y no tiene zona horaria. Cuando la pantalla tenga también la fecha y la hora de creación, ese valor será un instante. Su columna mostrará la hora en la zona horaria del usuario, con el componente `DateText`, y la zona horaria escrita una vez en el encabezado:

```tsx
<DateText kind="instant" value={order.created} style="short" />
```

El detalle del pedido necesitará una segunda línea: la hora del cliente, en la zona horaria del cliente, con el nombre de la zona horaria. Sirve al personal que atiende el teléfono: "hizo el pedido a las 23:40 desde Londres". La línea usará `timeZone={order.customerTimeZone}` y `withTimeZone`. La zona horaria del cliente forma parte de los datos del pedido, guardada junto al instante, porque la zona horaria del navegador del personal no la dice. El filtro "Pedidos de hoy" envía al servidor el intervalo de `dayRangeInTimeZone` en la zona horaria del usuario, y la exportación a CSV escribe el instante en UTC para los programas, o la hora de Roma con la zona horaria en el encabezado para las personas.

Este es el punto en el que se encuentran el capítulo 12 y el capítulo 13. La fecha de la factura es un día (`kind: 'day'`), la hora de creación es un instante, la hora de entrega acordada con el cliente es una hora local con su zona horaria. El componente los distingue por el tipo, y quien lee ve la diferencia.

## En el catálogo y en las pruebas

La herramienta más útil para las zonas horarias es el catálogo de Storybook, que ahora tiene un selector Time zone junto a Language y Format. Cambiarlo muestra cada historia de fecha y hora en la zona horaria elegida, sin tocar el código. La historia `Components/DateText` muestra el mismo instante en la zona horaria elegida, en la de Nueva York, y con el nombre de la zona horaria; las historias del día y de la fecha y hora locales no cambian, porque no tienen zona horaria.

Las pruebas, sin embargo, hay que hacerlas en código, no a ojo. El archivo `src/date/timezones.test.mjs` se ejecuta con `npm run check:timezones` y cubre los casos que se rompen:

- el mismo instante leído en tres zonas horarias, con el día que cambia;
- el desfase que cambia entre diciembre y julio;
- los nombres de las zonas horarias: desfases y abreviaturas rechazados, mayúsculas y nombres antiguos corregidos;
- la hora inexistente y la hora repetida del 29 de marzo y del 25 de octubre de 2026;
- los días de 23 y 25 horas;
- la recurrencia que se queda a las 9:00 hora local a través del cambio de hora, y la regla no válida rechazada;
- la diferencia entre "mañana a la misma hora" y "dentro de 24 horas", con los segundos conservados;
- las zonas horarias del resto del mundo: India y Nepal, Lord Howe, Sídney, São Paulo en 2018, Samoa en 2011, Marruecos.

La prueba más importante es la que fija la zona horaria. Una prueba que pasa en Milán y falla en Nueva York no es una prueba: es una costumbre. Por eso las pruebas pasan la zona horaria de forma explícita, y no se fían de la de la máquina. Además, la última prueba repite las conversiones con la zona horaria de la máquina cambiada cinco veces (Roma, Los Ángeles, Kiritimati, Calcuta y UTC), con el mismo método que el capítulo 12: asigna `process.env.TZ`, que Node vuelve a leer de inmediato. `formats.test.mjs` también tiene sus pruebas de zonas horarias: el mismo instante en dos zonas horarias con dos formateadores distintos, los cuatro estilos del nombre, y la trampa del día de calendario mostrado en la zona horaria de las preferencias.

Esa trampa merece dos líneas. `dateFromIsoDate` construye la medianoche del día en la zona horaria del equipo. Si la muestras en la zona horaria de Nueva York desde un equipo en Roma, la medianoche del 13 se convierte en las 18:00 del 12, y el vencimiento se desplaza un día. Por eso el componente `DateText` muestra los días y las fechas y horas locales en la zona horaria del navegador, y usa la zona horaria de las preferencias solo para los instantes.

## Reglas para la IA

Un asistente de IA que escribe código con fechas y horas repite los mismos errores: usa `new Date()` y `getHours()`, suma 24 horas, escribe `+01:00`, guarda una zona horaria como "CET". Las reglas del repositorio hacen explícito el comportamiento esperado. Están en `CLAUDE.md`, en la sección "Time zones (chapter 13)", y son estas:

- los instantes se guardan en UTC; la hora local solo se guarda con su zona horaria, para eventos futuros en un lugar;
- la zona horaria se guarda como nombre IANA en la forma de `canonicalTimeZone`, nunca como desfase ni como abreviatura;
- una hora de otro lugar se muestra con el nombre de la zona horaria (`withTimeZone`); una hora en la zona horaria del usuario declara la zona horaria una vez, en la etiqueta de la columna o del campo;
- nada de cálculos con desfases fijos, con `getTimezoneOffset` o con un día en milisegundos: usa `offsetOf`, `instantFromLocalTime` y las demás funciones de `timezones.ts`;
- la hora del servidor nunca se muestra al usuario;
- "mañana a la misma hora" usa `sameTimeTomorrow`, nunca una suma de 24 horas;
- una hora inexistente o repetida se reconoce con `localTimeStatus` y se gestiona con una elección escrita;
- un filtro sobre un día envía al servidor el intervalo de `dayRangeInTimeZone`.

El prompt de ejemplo es una pantalla con citas entre oficinas en zonas horarias distintas. El texto está en `ai/example-prompts.md`: pide al asistente que use la zona horaria del evento para la hora, la del usuario para el recordatorio, que señale las horas que no existen el día del cambio de hora, y que se detenga y proponga antes de crear un campo o un selector de zona horaria.

## El repositorio después de este capítulo

La versión del capítulo 13 está en `design-system/chapter-13/`. Parte del capítulo 12 y añade:

- `src/date/timezones.ts`: las funciones de zonas horarias, con la tabla de zonas renombradas y los formateadores guardados en memoria por zona horaria, sin dependencias nuevas.
- `src/date/timezones.test.mjs`: las pruebas de zonas horarias, incluidas las del resto del mundo y las ejecuciones con la zona horaria de la máquina cambiada; el comando `npm run check:timezones`, añadido a `npm run check`.
- En `src/i18n/formats.ts`: la zona horaria entre las preferencias, el parámetro `timeZone` de `date`, `time` y `dateTime`, y `timeZoneName` con sus cuatro estilos. `formats.ts` y `timezones.ts` son los únicos archivos que llaman a `Intl` para la hora.
- En `src/ui/DateText.tsx`: las propiedades `timeZone` y `withTimeZone` para el instante; el día y la fecha y hora locales se quedan en la zona horaria del navegador.
- En `src/date/check-dates.mjs`: las reglas sobre `getTimezoneOffset`, sobre los desfases escritos a mano y sobre el día en milisegundos.
- El selector Time zone en la barra de herramientas de Storybook y las historias del componente `DateText` con la zona horaria.

Respecto al capítulo 12, cambian la forma de mostrar un instante y las funciones que lo convierten; el tema y los componentes existentes siguen igual. Las versiones 14 y 15 parten de esta: los temas y la pantalla de pedidos ya encuentran los formatos, las fechas y las zonas horarias.

## Pruébalo

Para verificar que el capítulo funciona, haz cuatro pruebas.

1. Desde la carpeta `design-system/chapter-13/`, ejecuta `npm run check:timezones`. Tienen que pasar las 25 pruebas.
2. Abre Storybook con `npm run storybook`, elige la historia `Components/DateText/Instant` y la zona horaria "Milan (Europe/Rome)": el pedido de las 9:30 UTC se lee a las 10:30 AM. Después elige "New York (America/New_York)": para el mismo instante la hora pasa a las 4:30 AM. La historia `Day`, en cambio, no cambia.
3. Pon la zona horaria del sistema operativo en `Europe/Rome`, después en `America/New_York`, y vuelve a abrir la historia del instante con una zona horaria elegida en la barra de herramientas. El resultado tiene que seguir siendo el de la zona horaria elegida, no el del sistema. Con "Browser time zone", en cambio, sigue al sistema, y eso es correcto.
4. Llama a `localTimeStatus('2026-03-29T02:30', 'Europe/Rome')` y después a `instantFromShiftedLocalTime` con el mismo valor: la primera tiene que decir `nonexistent`, la segunda tiene que devolver `2026-03-29T01:30:00.000Z`. Un campo que acepta una hora local tiene que hacer la misma comprobación antes de guardarla. Para llamar a las dos funciones desde el terminal, en la carpeta `design-system/chapter-13/`:

   ```bash
   node -e "import('./src/date/timezones.ts').then((m) => console.log(m.localTimeStatus('2026-03-29T02:30', 'Europe/Rome'), m.instantFromShiftedLocalTime('2026-03-29T02:30', 'Europe/Rome')))"
   ```

## Preguntas frecuentes

**¿Por qué no guardarlo todo en la hora local del usuario?** Porque el usuario cambia de zona horaria (viajes, mudanzas) y el dato se quedaría con la etiqueta equivocada. Un instante en UTC significa lo mismo para todos; una hora local solo significa algo con su zona horaria.

**¿De verdad no basta el desfase?** Basta para un instante, no para un lugar. Para saber la hora de Milán dentro de seis meses, hay que saber que Milán es `Europe/Rome`, es decir, la regla, no el desfase de hoy.

**Entonces, ¿por qué no guardar el instante con su desfase, como `2026-12-13T09:00:00+01:00`?** Porque el desfase no dice el lugar: `+01:00` es Roma, París y Lagos, y solo dos de las tres cambian de hora en marzo. Para un instante pasado, el desfase no añade nada a UTC; para un evento futuro no basta. Si hace falta el lugar, la zona horaria se guarda en un campo aparte.

**¿El navegador no lo tiene ya todo?** Tiene el reloj del equipo y la zona horaria del sistema. La zona horaria del sistema no es la del cliente, y en el navegador del personal no hay nada sobre el cliente. El sistema de diseño lee la zona horaria del navegador como valor predeterminado, y deja que los usuarios elijan otras.

**¿Hasta qué punto es fiable `Intl` con el horario de verano?** Tanto como la base de datos del runtime que lo ejecuta. Una versión antigua del motor puede tener reglas desfasadas; la actualización llega con el sistema o con el navegador. Por eso las pruebas del repositorio fijan fechas de 2026, y por eso para un evento futuro se guarda la hora local con la zona horaria: una base de datos antigua se equivoca en un cálculo, no en el dato.

**¿Y los segundos intercalares?** El sistema de diseño los ignora, como `Date`, que cuenta cada día como 86 400 segundos. Para una aplicación de gestión el error es como mucho de un segundo, y no se ve. La Conferencia General de Pesas y Medidas (CGPM) decidió en 2022 dejar de añadirlos antes de 2035.

**¿Hace falta un selector de zona horaria en todas las pantallas?** No. Hace falta donde el usuario tiene que elegir un lugar para un evento. Donde la zona horaria está implícita (la pantalla de tu propio calendario) no hace falta, y añadirlo confunde.

**¿Qué pasa si la Unión Europea suprime el cambio de hora?** El debate dura desde hace años. Si ocurre, la base de datos publicará las reglas nuevas, y los datos guardados como pide este capítulo seguirán siendo correctos: los instantes pasados no cambian, los eventos futuros son horas locales con la zona horaria, y las recurrencias son reglas. Los únicos datos que hay que volver a calcular son las columnas derivadas.

## Resumen

- Un instante se guarda en UTC y se muestra en la zona horaria de quien lo mira o en la del lugar del evento.
- El desfase es el valor de un instante; la zona horaria es la regla del lugar, y se guarda como nombre IANA en la forma de `canonicalTimeZone`.
- El horario de verano crea horas que no existen y horas que se repiten, y días de 23 y 25 horas; en el mundo también hay desfases de media hora, cambios a medianoche y días saltados. Hay que gestionarlos con funciones específicas, no con sumas de milisegundos.
- Los eventos futuros se guardan como hora local con la zona horaria, las citas recurrentes como regla, y los días de calendario no se convierten.
- Los filtros y los vencimientos traducen un día a un intervalo de instantes en la zona horaria correcta.
- El código de `src/date/timezones.ts`, los formateadores de `formats.ts` y el componente `DateText` dan forma al capítulo; las pruebas de `src/date/timezones.test.mjs` fijan sus casos, en varias zonas horarias.

## Errores comunes

- **La hora del servidor.** `new Date(order.created).getHours()` devuelve la hora de la zona horaria donde se ejecuta el código, no la del usuario. La regla es usar `DateText` con `kind: 'instant'`.
- **El desfase fijo.** Guardar `+01:00` para un lugar es incorrecto de finales de marzo a finales de octubre. Guardar la zona horaria `Europe/Rome` es correcto.
- **La abreviatura como zona horaria.** "CET" o "EST" en los datos no dicen el lugar ni dicen cuándo cambia la hora. La zona horaria se guarda como nombre IANA, pasado por `canonicalTimeZone`.
- **Las 24 horas.** Sumar un día en milisegundos a un instante es incorrecto en los días del cambio de hora. Usa `sameTimeTomorrow`, o `addDays` sobre el día de calendario.
- **La zona horaria implícita.** Un campo que acepta "09:00" sin decir a qué lugar pertenece la hora produce en silencio citas equivocadas. Declararla en la etiqueta es lo primero que hay que hacer.
- **El día de calendario en la zona horaria equivocada.** Un vencimiento mostrado en la zona horaria de las preferencias, en lugar de como día, se desplaza un día para quien eligió una zona horaria al oeste.
- **Pruebas en tu propia zona horaria.** Una prueba que solo pasa en el equipo de quien la escribió no demuestra nada. La zona horaria hay que pasarla de forma explícita, y las pruebas se repiten con la zona horaria de la máquina cambiada.
- **El filtro sobre el día UTC.** Filtrar "hoy" con `new Date().toISOString().slice(0, 10)` usa el día UTC. El filtro correcto es el intervalo de `dayRangeInTimeZone`.
- **La recurrencia como lista UTC.** Guardar como UTC los instantes de todos los lunes fija el horario de un año y lo desplaza una hora dos veces al año. Guarda la regla.
- **El evento futuro como instante.** Una cita dentro de un año guardada solo en UTC se mueve si el país cambia sus reglas. Guarda la hora local y la zona horaria.
- **La tarea nocturna a las 02:30.** En los días del cambio de hora no se ejecuta, o se ejecuta dos veces. Las tareas técnicas se programan en UTC.

## Preguntas de repaso

- El mismo instante leído desde tres zonas horarias muestra tres horas distintas, y el valor no cambia.
- Las zonas horarias en los datos son nombres IANA en la forma de `canonicalTimeZone`: ni desfases ni abreviaturas.
- La hora inexistente del 29 de marzo y la repetida del 25 de octubre se reconocen, y la elección está escrita en el código.
- El día del cambio de hora dura 23 o 25 horas, y "mañana a la misma hora" no es "dentro de 24 horas".
- Una cita recurrente se queda a la misma hora local a través del cambio de hora.
- Un día de calendario no cambia con la zona horaria elegida en las preferencias.
- En el código no aparecen desfases escritos a mano, `getTimezoneOffset` ni un día en milisegundos fuera de `iso.ts` y `timezones.ts`: `npm run check:dates` lo confirma.
- `npm run check` en la carpeta `design-system/chapter-13/` termina sin errores.

## Ejercicio

Una empresa con oficinas en Milán, Londres y Nueva York organiza una reunión recurrente todos los martes a las 15:00 hora de Milán. La primera es el 17 de marzo de 2026. Escribe la regla, calcula con `nextOccurrences` las tres primeras fechas en UTC, y comprueba que la tercera, el 31 de marzo, es a las 13:00 UTC: ahí el horario de verano ya está en vigor y la regla se queda a las 15:00 en Milán.

Después decide qué hora escribir en la invitación para Nueva York. Entre el 8 y el 29 de marzo de 2026, Nueva York ya tiene horario de verano y Milán no: la reunión de las 15:00 en Milán es a las 10:00 en Nueva York. El resto del año es a las 9:00, salvo la semana entre finales de octubre y principios de noviembre, cuando Milán vuelve a la hora estándar y Nueva York todavía no: ahí vuelve a ser a las 10:00. Quien escribe la invitación tiene dos opciones: fijar la hora de Milán y dejar que Nueva York lea la suya, o escribir las dos horas. ¿Cuál de las dos eliges, y por qué? ¿Y cómo escribirías el archivo `.ics` para que el calendario de Nueva York siga por sí solo estos desplazamientos?

Por último, añade Sídney a la lista de oficinas. ¿A qué hora es la reunión para Sídney el 31 de marzo, y a qué hora el 7 de abril? ¿Por qué cambia, si en Milán el reloj no se movió entre las dos fechas?

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *ISO 8601-1:2019* (ISO, 2019), con la modificación Amd 1:2022: página en el catálogo de ISO, `https://www.iso.org/standard/70907.html`, y página del comité ISO/TC 154, `https://www.isotc154.org/standards/iso-8601-1-2019/`.
- *RFC 3339, Date and Time on the Internet: Timestamps* (IETF, 2002), `https://www.rfc-editor.org/rfc/rfc3339`.
- *RFC 9557, Date and Time on the Internet: Timestamps with Additional Information* (IETF, 2024), `https://www.rfc-editor.org/rfc/rfc9557`.
- *Time Zones* (IANA), página de la base de datos tz, `https://www.iana.org/time-zones`.
- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
- *Temporal documentation* (TC39), `https://tc39.es/proposal-temporal/docs/`, y soporte en los navegadores y en Node (MDN Web Docs), `https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Temporal`.
