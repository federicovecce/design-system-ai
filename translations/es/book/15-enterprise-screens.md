<!--
Nivel: intermedio
Dependencias: capítulos 4, 8, 11, 12, 13 y 14
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 15: pantallas empresariales

**Nivel: intermedio.** Al final del capítulo sabrás componer una pantalla con filtros, tabla, detalle y acciones masivas, gestionar sus estados y pedir a la IA la pantalla entera.

Los componentes por sí solos no hacen una aplicación. Una pantalla empresarial es una lista de datos con filtros, ordenación, un panel de detalle y acciones que tocan varias filas a la vez. Ninguna de estas piezas es difícil de escribir por separado. El problema es juntarlas de forma coherente, y decirle al asistente de IA qué debe mantener unido.

Este capítulo construye una pantalla de ejemplo, la lista de pedidos, usando solo los componentes de `src/`. Donde falta un componente, el capítulo lo dice en lugar de inventarlo, como pide `CLAUDE.md`: solo uno, la casilla de verificación, se añadió después de confirmarlo.

Versión del sistema de diseño: `design-system/chapter-15/`. Aplicación: `example-app/`, página `enterprise.html`.

La versión parte de la del capítulo 14: ya tiene las traducciones del capítulo 10, los formatos del usuario, las fechas y las zonas horarias de los capítulos 11, 12 y 13, y los temas del capítulo 14. La pantalla los usa: cada texto es una clave, cada importe y cada fecha pasan por los formatos del usuario, y cada color es un rol que cambia con el tema.

![Anatomía de la pantalla Orders: título, filtros, acciones masivas sobre la tabla con las columnas Order, Customer, Status, Date y Total, panel de detalle a la derecha y región de estado](images/15-01-enterprise-screen-anatomy.svg)

*Figura 15.1: las partes de la pantalla Orders, de arriba abajo: título, filtros, región de estado, acciones masivas y tabla, con el panel de detalle a la derecha.*

## De los componentes a los patrones de pantalla

Un componente es una pieza: un botón, un campo, una tabla. Un patrón de pantalla es una solución que se repite en varias pantallas, hecha de varios componentes colocados en un orden determinado. "Lista con filtros y panel de detalle" es un patrón. "Formulario largo con secciones" es otro.

Los patrones ayudan a la IA por la misma razón por la que ayudan a los compañeros: sin una descripción, cada pantalla sale distinta de la anterior. Un patrón documentado dice qué componentes usar, en qué orden, con qué estados y qué no hacer. Por eso el patrón de este capítulo vive en tres sitios:

- `docs/enterprise-screens.md`, en la carpeta del sistema de diseño: la descripción, con las reglas y los casos que hay que evitar;
- `example-app/enterprise.tsx`: la pantalla que funciona, que la IA puede leer como ejemplo;
- las historias de los componentes en `src/ui/`, que muestran cada pieza por separado.

## La estructura de la aplicación

La pantalla de este capítulo está en una página propia. La página tiene tres partes:

- el título, `h1`, con el nombre de la sección: "Orders";
- la zona de los filtros;
- la zona del contenido, con la lista a la izquierda y el detalle a la derecha.

No están la cabecera general de la aplicación, la navegación lateral ni la ruta de navegación (breadcrumb). No hay ningún componente de navegación en el sistema: cuando haga falta uno, habrá que proponerlo y documentarlo como los demás. En pantallas pequeñas la columna del detalle pasa debajo de la lista, como muestra la clase `lg:flex-row`: el punto de corte `lg` es el de `docs/breakpoint.md`, y la disposición en dos columnas empieza solo a partir de 64 rem.

El título de la página es un `h1`, una sola vez. Cada sección tiene un `h2` (Filters, List), y los paneles usan `Card` con el nivel de encabezado correcto.

## Filtros y ordenación

El filtro es una elección de la página, no de la tabla. La página guarda el estado de los filtros (texto de búsqueda, estados seleccionados), calcula las filas que pasan con `useMemo` y pasa solo esas a la `Table`. La tabla hace una cosa: ordena las filas que recibe.

![De la búsqueda a la tabla ordenada: los filtros de la página eligen las filas, la tabla recibe solo esas y muestra la ordenación con aria-sort](images/15-02-filter-sort-flow.svg)

*Figura 15.2: la página filtra, la tabla ordena. Solo la columna ordenada declara `aria-sort`; el signo ▲ es decorativo.*

En el código:

```tsx
function filterOrders(orders: Order[], search: string, selectedStatuses: string[]): Order[] {
  const q = search.trim().toLowerCase();
  return orders.filter(
    (o) =>
      (selectedStatuses.length === 0 || selectedStatuses.includes(o.status)) &&
      (q === '' || o.customer.toLowerCase().includes(q) || o.id.includes(q)),
  );
}

const filtered = useMemo(
  () => filterOrders(orders, search, selectedStatuses),
  [orders, search, selectedStatuses],
);

<Table caption={t('list.caption', { n: filtered.length })} columns={columns} rows={filtered} getRowKey={(o) => o.id} />
```

Tres decisiones de este código merecen una explicación.

**¿Filtros en el navegador o en el servidor?** En este ejemplo los datos están en memoria, así que el filtro se ejecuta en el navegador. Con miles de filas, el filtro va al servidor: la página envía el texto de búsqueda y recibe solo las filas de la página. Hoy `Table` ordena por su cuenta las filas que recibe, así que con el servidor la ordenación habría que dejársela al servidor, y el componente tendría que cambiar para no volver a ordenar. Es un cambio que hay que proponer, no que hacer en este capítulo.

**Estado vacío del filtro.** Sin ningún estado seleccionado, el filtro no filtra. El texto bajo el campo lo dice: "No selection: shows all statuses." Un filtro que lo esconde todo sin decirlo es el primer error que se comete al escribir estas pantallas.

**El filtro dice lo que ha hecho.** Quien ve la tabla nota que las filas han cambiado. Quien usa un lector de pantalla está escribiendo en el campo de búsqueda, y no sabe nada de la lista. Por eso el filtro es una función propia, `filterOrders()`: la lista la usa, y la página la usa para contar las filas y escribir el resultado en la región de estado, "2 orders found." o "No orders match the filters". La región se describe más adelante, en la sección sobre las notificaciones. Mientras escribes en la búsqueda, sin embargo, un anuncio en cada tecla interrumpiría al lector de pantalla en cada letra: el resultado llega tras una pausa en la escritura, de alrededor de medio segundo, con un `setTimeout` que la tecla siguiente cancela. Elegir un estado en el `ComboBox` es un único gesto, y se anuncia enseguida.

El campo de búsqueda es un `Input` de tipo `search`, con etiqueta y texto de ayuda. El estado es un `ComboBox` en modo múltiple, con una lista como valor: así una selección vacía es una lista vacía, y no hace falta ningún botón "Clear" para quitarla.

## Tablas con muchos datos

La tabla del ejemplo tiene cinco columnas. La primera columna tiene en el encabezado la casilla "Select all", y en cada fila una casilla con el número del pedido como etiqueta: sirve para seleccionar la fila. Por eso la columna no se ordena: su encabezado es una casilla, y `Table` no pone un botón de ordenación alrededor de una casilla. La columna `Customer` es un botón que abre el detalle. Su nombre accesible es "Northwind Ltd: open the details of order 1042": contiene el texto visible, como pide la regla del nombre visible en la etiqueta, y dice además de qué pedido se trata. La casilla tiene la clase `whitespace-nowrap`, así el número no salta de línea en una columna estrecha.

Las demás columnas siguen las reglas de `components/table/README.md`: encabezados `th`, importes alineados a la derecha con `align: 'end'`. La fecha del pedido es una fecha de calendario, así que en los datos es un `IsoDate` (capítulo 12), y la celda la muestra con el componente `DateText` en el formato del usuario. La tabla ordena el valor del dato, no el texto mostrado: en la forma `YYYY-MM-DD` el orden alfabético es también el orden cronológico, sea cual sea el formato en que el usuario lee la fecha.

Tres aspectos de las tablas con muchos datos no están en este ejemplo, y conviene decirlo con claridad:

- **Paginación.** No hay ningún componente de paginación. Con la lista completa en la página, la tabla simplemente se desplaza. Con miles de filas, la paginación hay que proponerla como componente nuevo.
- **Columnas fijas y elección de columnas.** La tabla se desplaza en horizontal dentro de `.table-wrap`, como dice su README. Las columnas fijas y el menú para ocultarlas requieren un componente nuevo, y no están en el sistema.
- **Virtualización.** Mostrar solo las filas visibles hace la tabla rápida con miles de filas, pero la lista se lee mal con un lector de pantalla si las filas salen del DOM. Hay que elegirla con cuidado, y verificarla con un lector de pantalla real.

### Cuando los datos no caben en memoria

El ejemplo tiene ocho pedidos en memoria. Con miles de filas, el trabajo pasa al servidor, y la forma de la conversación cambia:

- **la petición lleva página, tamaño, ordenación y filtros**; la respuesta lleva las filas de la página y el total, que necesitan la paginación y el recuento ("1240 pedidos encontrados");
- **`aria-sort` sigue la ordenación que aplica el servidor**, no la que haría la tabla por su cuenta: el encabezado declara el estado real de los datos;
- **"Select all" pide una elección explícita**: todas las filas de la página, o todos los resultados de los filtros. En el segundo caso la acción envía los filtros al servidor, no una lista de identificadores que la página no tiene;
- **filtros, ordenación y página viven en la dirección**, así una lista se puede compartir y el botón de volver funciona.

Las alternativas a la paginación son la densidad compacta, que mostraría más filas por pantalla pero sigue siendo una propuesta en el capítulo 14, y la virtualización, con los límites descritos antes. El apéndice C aplica esta forma a la aplicación de ejemplo, con los datos en memoria pero con filtros y página en la dirección.

## Selección y acciones masivas

Las acciones masivas, como eliminar varios pedidos o marcarlos juntos, trabajan sobre una selección: el usuario marca las filas. La casilla es el componente `Checkbox` de este capítulo, con su etiqueta visible y el estado indeterminado. Lo añadimos después de pedir confirmación, como exige la regla 10 de `CLAUDE.md`.

En el ejemplo la selección vale solo para las filas visibles. Cuando cambias el filtro, las filas ocultas se deseleccionan: así ninguna acción toca pedidos que el usuario no ve. "Mark as shipped" cambia el estado de los pedidos seleccionados que todavía no se han enviado, y "Delete selected" elimina los seleccionados. El número en el botón dice a cuántos pedidos afecta la acción: "Mark as shipped (2)". Sin ninguna fila seleccionada, los dos botones están deshabilitados.

La casilla "seleccionar todos" está en el encabezado de la columna de selección. `Table` lo permite con la columna `sortable: false`, que quita el botón de ordenación y deja el encabezado como está. La casilla es indeterminada cuando solo algunas filas están seleccionadas. El coste es que la columna del número de pedido no se puede ordenar: una columna de selección y una ordenable necesitarían dos columnas con claves distintas.

Una acción que elimina varios registros pide siempre confirmación. En el ejemplo la confirmación es una tarjeta que aparece bajo los botones, con el recuento de los pedidos seleccionados y el texto "This cannot be undone." El foco va al botón de confirmación, y el botón "Cancel" deja la pantalla como estaba. El botón de confirmación tiene `aria-describedby` sobre el texto de la tarjeta: con el foco en el botón, el lector de pantalla lee "Delete 3 orders" y luego el aviso, que si no quedaría como un párrafo que nadie lee.

![Eliminación masiva con confirmación: el botón abre una tarjeta que recibe el foco, la confirmación dice el recuento, Cancel no cambia nada](images/15-03-bulk-delete-confirmation.svg)

*Figura 15.3: la eliminación masiva en tres pasos. La confirmación recibe el foco y dice el recuento; Cancel no cambia nada y devuelve el foco al botón de partida.*

```tsx
{confirmOpen && (
  <Card title={t('list.confirmTitle')} level={3}>
    <p id={confirmTextId}>{plural('list.confirmText', selected.length)}</p>
    <Button variant="danger" ref={confirmRef} aria-describedby={confirmTextId} onClick={deleteSelected}>
      {plural('list.confirmDelete', selected.length)}
    </Button>
    <Button variant="secondary" onClick={cancelDelete}>
      {t('action.cancel')}
    </Button>
  </Card>
)}
```

React genera el id del texto, con `const confirmTextId = useId();` al principio de la página: como con los campos del capítulo 8, un id escrito a mano se repetiría si la misma página, o dos confirmaciones, aparecieran juntas.

La tarjeta no es un diálogo: mientras está abierta, el resto de la página sigue activo. El usuario puede desmarcar una fila, y el recuento de la tarjeta se actualiza. Puede incluso desmarcarlas todas: en ese caso la tarjeta se cierra sola, porque "Delete 0 orders" no es una pregunta. Es el precio de no tener un componente de diálogo, y la página tiene que gestionarlo.

Aquí valen dos reglas del capítulo 3. El botón de confirmación es `danger` y tiene un texto que dice qué elimina, no "Sí". Y hay un solo botón `primary`: "Mark as shipped" es la acción principal, y "Delete" es `danger`, que no es primario.

Donde la selección toca los datos, conviene recordar la frontera: la página guarda las filas seleccionadas y decide qué hacer; la casilla no sabe nada de los datos.

## Textos y temas en la pantalla

La regla 12 de `CLAUDE.md`, llegada con el capítulo 10, prohíbe los textos escritos en el código. La pantalla la respeta: títulos, etiquetas, botones y mensajes son claves de `src/i18n/messages.ts`, en inglés, italiano, alemán, español y francés. Las claves de la pantalla empiezan por `list.` y `detail.`, las de la casilla por `selection.`, y los estados del pedido por `status.`.

Tres casos de la pantalla muestran por qué las claves no bastan por sí solas.

- **Los recuentos son plurales.** "1 order deleted." y "3 orders deleted." son dos claves, `list.deleted.one` y `list.deleted.other`, y `plural()` elige entre ellas con las reglas del idioma. Una frase construida con `n + ' orders'` estaría mal con 1 en inglés, y en otros idiomas también con otros números.
- **El estado es un código en los datos.** En los datos el pedido tiene `status: 'shipped'`, no el texto "Shipped". El texto viene de `status.shipped`. Así el filtro y la acción "Mark as shipped" comparan códigos, y no dejan de funcionar cuando cambia el idioma. El límite es la ordenación: `Table` ordena por el valor del dato, es decir, por código, y en inglés el orden de los códigos no es el orden de los textos. Los códigos `pending`, `processing` y `shipped` ponen "To be confirmed" antes de "In preparation" y "Shipped", que no es alfabético. Desde el capítulo 11 la `Table` compara los textos con el idioma y la región actuales, pero aquí recibe códigos, no textos: la comparación es correcta, solo que se refiere a lo que no es. Ordenar por el texto mostrado es un cambio del componente, que hay que proponer.
- **Los datos no se traducen, pero se formatean.** "Northwind Ltd" y "1042" son datos, no textos de la interfaz: no tienen claves. Importes y fechas siguen siendo valores neutros en los datos (un número, un `IsoDate`), y `useFormatters().amount` y el componente `DateText` los escriben en el formato que eligió el usuario. El formato no depende del idioma, como exige la regla 17: la pantalla se puede leer en italiano con fechas e importes alemanes. Una página que llamara a `Intl` con el código del idioma no pasaría `npm run check:formats`.

Para los temas, los componentes no piden nada: usan solo roles semánticos, así que cambian con `data-theme`. La página, en cambio, tiene que hacer su parte, la que el capítulo 14 llama "el atributo no pinta nada". El `<body>` de `enterprise.html` tiene las clases `bg-surface-default text-text-default`. Sin ellas, en el tema oscuro la página toma el fondo oscuro predeterminado del navegador, por efecto de `color-scheme`: parece que funciona, pero el fondo no es `surface.default`, y las tarjetas acaban de un color distinto de la página que las contiene.

Idioma, formato y tema se pueden probar desde la dirección: `enterprise.html?language=it&format=de-DE&theme=dark`. La página lee los tres parámetros al arrancar, pasa el idioma al `LanguageProvider` y la región al `FormatProvider`, y escribe `lang` y `data-theme` en el elemento `html`. Un valor que no conoce vuelve al predeterminado: el inglés y el formato de Estados Unidos (`en-US`). Es una forma de probar, no un selector: una aplicación real toma idioma, formato y tema de las preferencias del usuario, como explican los capítulos 10, 11 y 14.

La casilla nueva, sin embargo, hay que verificarla sobre el fondo oscuro, como exige la regla 15. El borde de la casilla tiene un contraste de 3,75:1 sobre el fondo oscuro. La casilla marcada llega a 3,06:1, justo por encima del umbral de 3:1, y la marca de verificación blanca dentro de la casilla tiene 5,83:1. Con la marca 2 la casilla marcada baja a 2,42:1 sobre el fondo oscuro: es el mismo límite conocido que el de los botones, y el estado se reconoce por la marca de verificación blanca, que tiene 7,38:1. La casilla deshabilitada tiene poco contraste a propósito, como todo control deshabilitado.

## Paneles y detalle

El detalle es una `Card` a la derecha de la lista. Muestra el pedido elegido en la tabla, o una frase que dice cómo elegir uno. El botón "Close details" devuelve el panel a su estado vacío.

Abrir el detalle mueve el foco al panel. Hay dos motivos. En una pantalla estrecha el panel queda debajo de la lista, a más de una pantalla de distancia: sin el foco, tocas el nombre del cliente y no pasa nada visible. Y quien usa un lector de pantalla, con cualquier anchura, no sabría que el panel ha cambiado. Con el foco, el navegador trae el panel a la vista y el lector de pantalla lee su nombre. Al cerrar, el foco vuelve al botón del cliente del que partiste, así retomas la lista en el mismo punto.

El detalle sigue al pedido solo si todavía existe: la página no guarda una copia del pedido, busca el número elegido en la lista actual. Si una acción masiva elimina ese pedido, el panel vuelve a quedar vacío solo, sin errores.

El panel es un `aside` con un nombre, dado por `aria-label`, y con `tabIndex={-1}`, que lo hace alcanzable desde el código sin ponerlo en el orden de tabulación. El nombre sirve para dos cosas: el lector de pantalla lo lee cuando el panel recibe el foco, y lo incluye entre las regiones de referencia (landmarks) de la página. Aquí no se puede usar `aria-labelledby`: el título está dentro de `Card`, que no expone un `id`.

## Los estados de una pantalla

Una pantalla tiene cuatro estados que el usuario puede ver, y cada uno hay que pensarlo.

![Los estados de la pantalla: lleno y sin resultados están en el ejemplo, carga y error no tienen componente, acceso denegado es una decisión de producto](images/15-04-screen-states.svg)

*Figura 15.4: cuatro estados de la pantalla. Dos están en el ejemplo, dos requieren un componente que el sistema no tiene, y el acceso denegado es una decisión de producto.*

- **Lleno.** La tabla con las filas, el detalle, las acciones.
- **Sin resultados.** Cuando los filtros no encuentran nada, la página muestra una tarjeta con el motivo y el botón "Remove filters", en lugar de la tabla. La tabla vacía, solo con los encabezados, no dice nada: la historia `NoData` de `Table` lo muestra, y el capítulo 9 lo señala.
- **Carga.** El sistema no tiene ni un marcador de carga (skeleton) ni un indicador de espera. En el ejemplo los datos ya están en memoria, así que el estado no aparece. En cuanto los datos vengan del servidor harán falta los dos, y habrá que proponer un componente.
- **Error.** Lo mismo: no hay un mensaje de error con una acción para reintentar. Hoy la página no puede decirle al usuario qué ha pasado, y hay que señalarlo.

Hay un quinto caso, el acceso denegado, que no es un problema de componentes. Si una acción no está permitida, hay tres caminos. Ocultarla, y decir en algún sitio que existe y quién puede hacerla. Mostrarla deshabilitada, con el motivo visible al lado: el `disabled` nativo saca el botón del orden de tabulación, y quien usa el teclado no lo encuentra, así que el motivo no puede vivir solo en el botón. O `aria-disabled="true"` con `aria-describedby` sobre el motivo: el botón sigue siendo alcanzable y explica por qué no funciona. `Button` acepta el atributo y lo muestra atenuado, como dice su README, pero no bloquea el clic: la página tiene que ignorarlo en su `onClick`. En todos los casos el permiso se comprueba también en el servidor: un botón oculto no protege nada. Y los permisos pueden valer por fila y por acción: un pedido enviado no se puede eliminar, aunque el usuario pueda eliminar los demás.

Todos los estados, en una tabla:

| Estado | Cuándo | Qué muestra la página | Qué anuncia el lector de pantalla |
| --- | --- | --- | --- |
| Lleno | los datos están | tabla, acciones, recuento | el recuento, en una región de estado |
| Vacío inicial | todavía no hay datos | una frase y la acción para crear el primer elemento | nada: la frase se lee con la página |
| Vacío por filtro | los filtros no encuentran nada | el motivo y "Remove filters" | "No orders match the filters", en la región de estado |
| Carga | los datos están llegando | un marcador de carga: falta, en el apéndice C es `Loading` | "Loading" |
| Error | los datos no llegan | el mensaje y "Retry": falta, en el apéndice C es `Notice` | el mensaje, enseguida (`role="alert"`) |
| Error parcial | una acción masiva sale bien solo en parte | qué filas salieron bien y cuáles no | el resultado, con los dos números |
| Datos antiguos en actualización | una lista ya mostrada se vuelve a cargar | la lista anterior, con un indicador de actualización | nada hasta que cambia, luego el recuento |
| Sesión caducada | el servidor responde 401 | el inicio de sesión, luego la vuelta a la misma página | el título de la página de inicio de sesión |
| Conflicto de edición | otra persona cambió los datos | el valor nuevo y la elección entre conservar y sobrescribir | el mensaje, enseguida |
| Acceso denegado | la acción no está permitida | la acción oculta o deshabilitada, con el motivo | el motivo, ligado a la acción |

*Tabla 15.1: los estados de la pantalla, con lo que se ve y lo que se anuncia.*

Cada estado que el sistema admite tiene su historia en Storybook. El estado "Sin resultados" de la pantalla está en el ejemplo de la página, no en una historia, porque la pantalla no está en `src/ui/`: la regla 11 de `CLAUDE.md` pide historias para los componentes, no para las páginas.

## Confirmaciones y notificaciones

El sistema tiene la tarjeta de confirmación, ya vista en la sección sobre las acciones masivas. No tiene ni un diálogo ni una notificación temporal (toast). Por eso la pantalla usa una región de estado, un `<p role="status">`, que anuncia el texto que cambia: "3 orders marked as shipped." El lector de pantalla lo lee sin mover el foco. La misma región anuncia el resultado de los filtros: "2 orders found."

Tiene un límite: anuncia un texto solo cuando cambia. Dos acciones idénticas seguidas, por ejemplo "1 order marked as shipped." dos veces, producen el mismo texto, y la segunda no se lee. En esta pantalla pasa pocas veces; donde pasa a menudo, hace falta un componente de notificación de verdad, y está entre los que faltan.

La regla para las notificaciones es esta: si un mensaje confirma una acción, va en la región de estado. Si un mensaje pide una decisión, va en una tarjeta con botones, y el foco va al primer botón. Un toast que desaparece a los cinco segundos no es accesible por sí solo: quien usa un lector de pantalla puede no llegar a tiempo.

## Pedir a la IA una pantalla entera

Cuando pides una pantalla, la petición debe decir cuatro cosas: los datos, las acciones, los estados, los permisos. Un ejemplo:

> Crea una pantalla de lista de pedidos en `design-system/chapter-15/example-app/`, como `enterprise.tsx`. Datos: número, cliente, estado, fecha, total. Filtros: búsqueda por cliente y estado de elección múltiple. Ordenación en las columnas de datos, con `aria-sort`. Selección: una casilla de verificación por fila y "Select all" en el encabezado. Acción principal: "Mark as shipped" sobre las filas seleccionadas. Acción destructiva: "Delete selected", con confirmación. Estados: lleno, sin resultados. Cada texto es una clave en `src/i18n/messages.ts`, en inglés, italiano, alemán, español y francés, con plurales para los recuentos. La fecha es un `IsoDate` mostrado con el componente `DateText`; los importes pasan por `useFormatters`. Usa solo los componentes de `src/` y las clases de layout del tema. Si falta un componente, dímelo y no lo crees.

Con el resultado, revisa la pantalla con una lista de verificación:

- cada valor de color, espaciado y fuente viene de un token o de una clase del tema;
- importes y fechas pasan por `useFormatters` y por el componente `DateText`, nunca por `Intl`, y las fechas de los datos son `IsoDate`;
- ningún texto está escrito en el código: cada texto es una clave, y los recuentos usan el plural;
- ninguna condición sobre el tema o la marca, y ninguna variante `dark:`;
- hay un solo botón `primary`;
- los botones destructivos piden confirmación y dicen qué eliminan;
- las tablas tienen título (`caption`) y encabezados `th`, con `aria-sort` en las columnas ordenables;
- los filtros tienen etiqueta y texto de ayuda, y dicen qué pasa sin selección;
- el foco va donde el usuario lo espera después de una acción;
- los estados vacío y de error existen, o se señalan como ausentes.

El archivo `ai/example-prompts.md` tiene el prompt completo para la pantalla de lista.

## Reglas para la IA

`CLAUDE.md` tiene ahora una regla para las pantallas: la regla 16. Cada pantalla que carga datos gestiona la carga, el vacío y el error, o declara cuáles de estos estados no gestiona y por qué. Las pantallas usan los patrones documentados en `docs/enterprise-screens.md`. Para la regla 12, sobre los textos, `docs/usage-rules.md` indica que `example-app/enterprise.tsx` ya usa las claves, mientras que `main.tsx` se queda solo en inglés. Las reglas reunidas hasta ahora están en `CLAUDE.md`; el capítulo 16 las agrupará por tema, sin cambiar los números.

## El repositorio después de este capítulo

La versión activa del sistema de diseño es `design-system/chapter-15/`. Respecto al capítulo 14, cambian:

- `example-app/enterprise.tsx` y `example-app/enterprise.html`: la pantalla de lista de pedidos, con filtros, tabla ordenable, selección de filas, acciones masivas, confirmación, panel de detalle y estado vacío. El `body` usa los roles de fondo y de texto, y la página lee idioma, formato y tema de la dirección. Importes y fechas pasan por `useFormatters` y por el componente `DateText`.
- `vite.config.ts`: la build tiene dos páginas, `index.html` (capítulo 8) y `enterprise.html`. La comprobación, `npm run check`, construye las dos.
- `docs/enterprise-screens.md`: el patrón de pantalla de lista, con los componentes que usar, los estados y los casos que hay que evitar.
- `src/i18n/messages.ts` y `src/i18n/glossary.md`: las claves de la pantalla, de la casilla y de los estados del pedido en los cinco idiomas, y los términos "Shipped" y "Customer" en el glosario.
- `CLAUDE.md`: la versión activa es el capítulo 15, la regla 16 sobre las pantallas, y `chapter-14` pasa a ser una versión histórica.
- `ai/example-prompts.md`: el prompt para una pantalla de lista.
- `README.md` y `design-system/README.md`: índices actualizados.

`src/ui/Checkbox.tsx` es el componente nuevo de este capítulo, con sus historias y su README en `components/checkbox/`, añadido después de confirmarlo; `src/index.ts` lo exporta. `src/ui/Table.tsx` cambia en dos puntos. Una columna puede tener un encabezado distinto de su texto y puede no ser ordenable (`sortable: false`): esto sirve a la casilla "seleccionar todos", y tiene la historia `WithSelection`. Y `aria-sort` aparece solo en la columna ordenada, como exige ARIA y como ya hace el ejemplo HTML de `components/table/`; `components/table/README.md` está actualizado. Los demás componentes no cambian en este capítulo; las correcciones que llegaron después en la versión activa, como `role="list"` en `Grid` y los colores forzados del combo box, se describen en los capítulos 3 y 4. La carpeta `design-system/chapter-14/` no cambia: sigue siendo la versión histórica.

## Pruébalo

1. Entra en la carpeta del capítulo e instala las dependencias:

   ```bash
   cd design-system/chapter-15
   npm ci
   ```

2. Arranca la aplicación:

   ```bash
   npm run dev
   ```

3. Abre `http://localhost:5173/enterprise.html`. Ves ocho pedidos, con una tabla y un panel vacío a la derecha.

4. Escribe `northwind` en el campo de búsqueda: quedan dos pedidos, 1042 y 1048, y sobre la lista aparece "2 orders found.", medio segundo después de la última letra. Vacía la búsqueda y elige el estado `Shipped`: quedan 1042, 1045 y 1048. Quita el estado: vuelven todos.

5. Haz clic dos veces en el encabezado `Total`: las filas pasan de orden ascendente a descendente. Mira el atributo `aria-sort` en el panel Elements del navegador.

6. Escribe `zzz` en el campo de búsqueda: aparece la tarjeta "No orders match the filters". Haz clic en "Remove filters": vuelven los ocho pedidos y el foco va al encabezado "List".

7. Haz clic en el nombre del cliente de un pedido: el panel de la derecha muestra el detalle y recibe el foco. Haz clic en "Close details": el foco vuelve al nombre del cliente. Marca una casilla de la primera columna: cambia el recuento en los botones de las acciones masivas.

8. Marca "Select all" en el encabezado de la primera columna: el botón "Delete selected (8)" se activa. Haz clic en "Delete selected": aparece la tarjeta de confirmación y el foco va al botón "Delete 8 orders". Pulsa Tab: el foco pasa a "Cancel". Pulsa Intro sobre "Cancel": la tarjeta desaparece, el foco vuelve a "Delete selected" y los pedidos siguen ahí.

9. Abre `http://localhost:5173/enterprise.html?language=de&theme=dark`: la pantalla está en alemán, pero fechas e importes se quedan en el formato de Estados Unidos (`11/3/26`, `€249.00`), porque el formato no sigue al idioma. Añade `&format=it-IT`: las fechas pasan a `03/11/26` y los importes a `249,00 €`, con los textos todavía en alemán. Toda la página es oscura, no solo las tarjetas. Estrecha la ventana por debajo de 1024 px y haz clic en un cliente: el panel de detalle, que ahora está debajo de la lista, entra en la vista.

10. Arranca el catálogo con `npm run storybook` y abre `Components / Checkbox / Group With Select All`. Elige Deutsch en el selector Language: "Select all" pasa a "Alle auswählen". Después abre `States Dark Theme` y mira el panel Accessibility: cero violaciones.

11. Ejecuta la build y la comprobación completa:

   ```bash
   npm run check
   ```

   La comprobación debe terminar sin errores. Verifica los tokens, las deudas, las traducciones, los formatos, las fechas y las zonas horarias, y luego construye el CSS, los tipos, las dos páginas y Storybook.

## Preguntas frecuentes

**¿Por qué no se puede ordenar la columna del número de pedido?**
Porque la misma columna tiene en el encabezado la casilla "Select all", y una casilla no puede estar dentro del botón de ordenación. Si necesitas ordenar por número, la selección va en una columna aparte: `Column` exige una clave distinta para cada columna, así que haría falta una clave que no coincida con un campo de los datos.

**¿Tengo que escribir una historia de Storybook para la pantalla?**
No. La pantalla no es un componente de `src/ui/`. Cada pieza que usa ya tiene su historia. La regla 11 vale para los componentes, no para las páginas.

**¿Puedo poner la pantalla dentro de `src/`?**
No, por ahora no. `src/` contiene componentes reutilizables. La pantalla es un ejemplo de cómo usarlos, y vive en `example-app/`. Si una pieza se repite en varias pantallas, esa pieza se convierte en un componente, con sus historias.

**¿Qué tamaño debe tener una tabla para paginarla?**
No hay un número mágico. Cuando la página se vuelve lenta al cargar, o cuando el usuario no encuentra lo que busca, es el momento. El criterio es el uso, no el número de filas.

**¿El filtro va en el navegador o en el servidor?**
Depende de los datos. En memoria, en el navegador. Desde la base de datos, en el servidor. Hoy `Table` ordena solo en el navegador: con el servidor, el componente necesita un cambio, que hay que proponer.

## Resumen

Una pantalla empresarial es una composición de componentes que ya conoces: filtros en una página, una tabla que ordena, un panel que muestra el detalle, acciones masivas con confirmación. La parte difícil es mantener juntos en un solo sitio los estados, el foco, los textos traducidos y la accesibilidad, y explicárselo a la IA con un patrón documentado. Donde el sistema no tiene un componente (paginación, carga, error, notificación), el capítulo lo señala y no lo inventa: es la regla 16 de `CLAUDE.md` aplicada a una pantalla entera. La casilla de verificación, en cambio, entró en el sistema solo después de la propuesta y la confirmación.

## Errores comunes

- **El botón masivo está gris y no se puede pulsar.** No es un error: las acciones masivas están deshabilitadas hasta que se selecciona una fila, y "Mark as shipped" también cuando las filas seleccionadas ya están enviadas. El número en el botón dice a cuántos pedidos afecta la acción.
- **La selección se queda en filas que no ves.** No debe pasar: la página deselecciona las filas ocultas cuando cambia el filtro. Si tu versión no lo hace, una acción podría tocar pedidos invisibles.
- **El detalle se queda abierto sobre un pedido eliminado.** El panel debe buscar el pedido en la lista actual, no guardar una copia. Si guardas una copia, la pantalla muestra datos que ya no existen.
- **La tabla ordena, pero el lector de pantalla no lo dice.** Comprueba que el encabezado tiene `aria-sort`: `Table` lo pone por sí solo cuando el usuario usa el botón del encabezado. Si la página cambia el orden por su cuenta, el estado hay que actualizarlo a mano.
- **El lector de pantalla repite el recuento en cada letra.** La región de estado se actualiza en cada tecla. El anuncio de la búsqueda arranca tras una pausa en la escritura, con un temporizador que la tecla siguiente cancela.
- **El filtro lo esconde todo y el usuario no entiende por qué.** Falta el estado "Sin resultados", o el texto de ayuda que explica el filtro vacío.
- **El foco se pierde después de la confirmación.** Cuando la tarjeta de confirmación desaparece, el foco vuelve al `body`. En el ejemplo, después de la eliminación el foco va al encabezado "List", y "Cancel" devuelve el foco al botón que abrió la confirmación. Lo mismo vale para cada acción que hace desaparecer su propio botón o lo deshabilita: "Remove filters" desaparece con la tarjeta vacía, "Close details" con el contenido del panel, y "Mark as shipped" se deshabilita en cuanto termina. Un botón que se deshabilita mientras tiene el foco lo pierde igual que uno que desaparece.
- **En el móvil toco un cliente y no pasa nada.** El detalle se abrió debajo de la lista, fuera de la pantalla. Mueve el foco al panel cuando se abre.
- **En el tema oscuro la página tiene un color distinto del de las tarjetas.** El `body` no tiene `bg-surface-default`: el fondo que ves es el predeterminado del navegador.
- **La tarjeta de confirmación dice "Delete 0 orders".** La selección cambió mientras la tarjeta estaba abierta. Cierra la tarjeta cuando la selección se vacía.
- **`check:i18n` señala una clave que falta.** Una clave nueva hay que escribirla en los cinco idiomas, con las mismas variables. Si falta en alemán, el compilador lo dice incluso antes de la comprobación.
- **"1 orders deleted."** La frase está construida con una sola clave. Los recuentos tienen dos claves, `.one` y `.other`, y se escriben con `plural()`.
- **Falta una página en la build.** La entrada en `rollupOptions.input` debe enumerar cada página HTML. Una página nueva sin entrada funciona en desarrollo, pero la build no la genera y no da errores: te das cuenta solo cuando la buscas en `dist-app/`.

## Preguntas de repaso

El capítulo está completo cuando:

- `npm run dev` abre `enterprise.html` sin errores en la consola;
- los filtros de texto y de estado combinados muestran las filas correctas, y aparece la tarjeta "No orders match the filters" cuando no hay ninguna;
- el encabezado ordenado tiene `aria-sort="ascending"` o `"descending"`, y los demás encabezados, incluida la columna de selección, no tienen el atributo;
- "Select all" es indeterminada con algunas filas seleccionadas, y los botones masivos muestran el recuento correcto;
- la confirmación recibe el foco, y "Cancel" deja los datos como estaban;
- después de cada acción el foco está en un elemento de la página, nunca en el `body`: prueba "Remove filters", "Close details" y "Mark as shipped";
- la región de estado dice cuántos pedidos quedan después de un filtro;
- con `?theme=dark` el fondo de la página es `surface.default`, el mismo que el de las tarjetas;
- con `?language=it&format=de-DE` los textos están en italiano y fechas e importes en formato alemán;
- el panel Accessibility de Storybook muestra cero violaciones en las historias de los componentes usados, es decir, `Button`, `Checkbox`, `Input`, `ComboBox`, `Card` y `Table`;
- la historia de `Checkbox` se lee en inglés, italiano, alemán, español y francés, y en el tema oscuro; en `Table/WithSelection` la etiqueta de la casilla y el título están traducidos, mientras que encabezados y datos se quedan en inglés;
- `npm run check` termina sin errores, incluido `check:i18n`.

## Ejercicio

En los datos de `enterprise.tsx` dos pedidos tienen el mismo cliente, Northwind Ltd. Ordena por `Customer` y observa en qué orden quedan los dos: la ordenación de `Table` usa solo el valor de la columna, así que con valores iguales se mantiene el orden de partida. Después ordena primero por `Total` y luego por `Customer`: ¿cambia el orden de los dos? Explica por qué, leyendo cómo guarda `Table` el estado de la ordenación.

Como variante más pequeña, vuelve a hacer ordenable la columna del número de pedido, con la selección en una columna aparte. Para ello, `Column` tiene que aceptar una columna sin clave de datos: escribe la propuesta (regla 10) antes de cambiar el tipo, y di qué clave usarías.
