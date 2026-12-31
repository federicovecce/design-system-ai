<!--
Nivel: intermedio
Dependencias: capítulos 8 y 9
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Capítulo 10: traducciones y localización

**Nivel: intermedio.** Al final del capítulo sabrás sacar los textos del código con claves y diccionarios, gestionar plurales y formatos, y traducir las claves que faltan con IA bajo tu control.

Una aplicación empresarial casi siempre habla varios idiomas. Traducir no es solo sustituir palabras: cambia la longitud de los textos, y también los plurales, los formatos de fechas y números, y a veces la dirección de lectura. Este capítulo prepara el sistema de diseño para todo esto, y automatiza las traducciones con IA.

Versión del sistema de diseño: `design-system/chapter-10/`.

## Traducir y localizar

Tres palabras se usan como si fueran la misma cosa, y no lo son:

- **Internacionalización**: preparar el código para que pueda hablar varios idiomas. Se abrevia **i18n**: la *i*, las 18 letras que hay en medio de la palabra inglesa *internationalization*, la *n*. Es trabajo de desarrollo y se hace una vez: afecta a la estructura, no a las palabras.
- **Localización** (**l10n**, de *localization*): adaptar el producto a un mercado. Incluye la traducción, pero también las monedas, los formatos, las unidades de medida, los textos legales de ese país, y las imágenes y los colores que en otro lugar significan otra cosa.
- **Traducción**: escribir en otro idioma las frases que ya existen. Es la parte más visible, y la menos arriesgada si la estructura se ha preparado bien.

El orden importa. Sin internacionalización, cada localización es una copia del código. Con una internacionalización bien hecha, añadir un idioma significa añadir un archivo.

### Qué cubre la i18n

Internacionalizar no significa solo "sacar los textos del código". Son seis cosas, y este capítulo las toca todas:

1. **Los textos**: fuera del código, en un archivo por idioma.
2. **Las variables y los plurales**: "1 pedido" y "3 pedidos" son la misma frase, con reglas que cambian de un idioma a otro.
3. **Los formatos**: fechas, números, monedas, unidades. `13/12/2026` en Italia es `12/13/2026` en Estados Unidos.
4. **La ordenación y la búsqueda**: el orden alfabético no es igual en todas partes.
5. **El espacio**: los textos traducidos son más largos o más cortos, y el layout debe aguantar.
6. **La dirección**: algunos idiomas se leen de derecha a izquierda.

### Un idioma tiene un código

Cada idioma se identifica con un código estándar, el mismo del atributo `lang` de HTML (el estándar se llama BCP 47). El código tiene una parte obligatoria y otra opcional:

- `it`, `en`, `de`: solo el idioma.
- `it-CH`, `en-GB`, `de-CH`: el idioma y el país. El país no cambia las palabras, o las cambia poco, pero cambia los formatos: el mismo importe en euros es `1.120,00 €` en `de` y `EUR 1'120.00` en `de-CH` (con el apóstrofo del teclado en los datos de Unicode recientes, con el tipográfico `’` en los anteriores: el capítulo 11 cuenta el cambio); la misma fecha es `13/12/26` en `it` y `12/13/26` en `en-US`.

La pareja de idioma y país se llama ***locale***. Es la palabra que encuentras en todas las bibliotecas: `locale="it"`, `lng: 'de'`. Este capítulo usa cinco códigos sin país, `en`, `it`, `de`, `es` y `fr`: bastan mientras el producto no tenga que distinguir, por ejemplo, Alemania de Suiza.

### Las piezas de un sistema de i18n

Todos los sistemas de internacionalización, desde el más pequeño hasta la biblioteca más completa, tienen las mismas cuatro piezas:

![Las cuatro piezas: idioma actual, catálogo de mensajes, función de traducción, formato. Debajo, el nombre de cada pieza en el repositorio, en i18next y en react-intl](images/10-01-i18n-system-pieces.svg)

*Figura 10.1: las cuatro piezas de todo sistema de i18n, con sus nombres en el repositorio, en i18next y en react-intl.*

- **El idioma actual.** Un valor único para toda la aplicación, que cualquier componente puede leer. De dónde viene es una decisión de producto: la preferencia guardada por el usuario, después el idioma del navegador (`navigator.languages`), después un idioma de reserva.
- **El catálogo de mensajes.** Un diccionario por idioma: a cada clave le corresponde un texto. Aquí se llama *diccionario*; las bibliotecas lo llaman *messages*, *resources* o *catalog*.
- **La función de traducción.** Por convención se llama `t()`. Recibe una clave y las variables, busca el texto en el diccionario del idioma actual y sustituye las variables.
- **El formato.** Las reglas que dependen del idioma: qué forma del plural usar, cómo escribir un número o una fecha. No se escriben a mano: las proporciona el navegador, con la API `Intl`.

Cuando el producto crece aparecen dos piezas más. El **idioma de reserva** (*fallback*): si falta una clave en `de-CH`, el sistema prueba `de`, después el idioma de origen, en lugar de mostrar un hueco. Y la **carga bajo demanda**: con veinte idiomas no se envían veinte diccionarios al navegador, solo el que hace falta.

### Sistema de diseño y aplicación

El sistema de diseño cubre la parte que se repite en cada pantalla: los componentes, sus textos predeterminados, los formatos. La aplicación cubre los textos del producto: "Pedido enviado", "El pago ha sido rechazado". La frontera importa, porque decide dónde vive cada texto.

Conviene pensarlo ahora, y no con el producto terminado. Un texto escrito dentro de un componente, cuando el producto ya tiene cien pantallas, hay que buscarlo a mano en cien archivos. Una estructura basada en claves cuesta poco al principio y mucho más si hay que rehacerla al final.

## Ningún texto en el código: solo claves

En los capítulos anteriores los textos estaban dentro de los archivos: `<button>Save</button>`, `label="Email"`, `<p>Open orders: 3</p>`. El código conocía las palabras. Para traducir había que buscarlas una a una.

El método es otro. El código conoce una **clave**, un nombre que dice para qué sirve el texto. Los textos están en un archivo aparte, uno por idioma:

![A la izquierda, el texto escrito en el código; a la derecha, la clave y tres diccionarios con su traducción](images/10-02-keys-outside-code.svg)

*Figura 10.2: el código solo conoce la clave; los textos están en un diccionario por idioma, con las mismas claves.*

El archivo en inglés es el idioma de origen: es el único que una persona escribe a mano. Los demás idiomas tienen las mismas claves. En este repositorio el archivo es `src/i18n/messages.ts`:

```ts
export const en = {
  'action.save': 'Save',
  'field.email': 'Email',
  'orders.one': '{n} open order',
  'orders.other': '{n} open orders',
};

export type Messages = typeof en;

export const it: Dictionary = {
  'action.save': 'Salva',
  'field.email': 'Email',
  'orders.one': '{n} ordine aperto',
  'orders.other': '{n} ordini aperti',
};
```

Dos detalles importan:

- **El nombre dice el rol, no el contenido.** `action.save` sigue siendo válida aunque mañana el botón diga "Confirmar". `button.save-now` envejece con el texto. Es el mismo principio de los tokens del capítulo 2: `--color-action-primary` dice para qué sirve, no de qué color es.
- **El tipo protege las claves.** `Messages` es el tipo del diccionario inglés. Los demás diccionarios se declaran con el tipo `Dictionary`, construido sobre las claves del inglés: si falta una clave, o si un diccionario tiene una que el inglés no tiene, el compilador se detiene. Una clave que no existe no compila, como una variante de `Button` que no existe. En el archivo real el tipo tiene una sola excepción, para los plurales de otros idiomas: la explica la sección sobre los plurales.

Este mecanismo está escrito a mano, en unas pocas decenas de líneas: un diccionario por idioma, una función `t()`, un contexto de React con el idioma actual. Las aplicaciones reales suelen usar una biblioteca, y la sección "Las bibliotecas de i18n", más adelante, las presenta y explica por qué aquí no se ha añadido ninguna.

La función `t()` es el corazón del mecanismo. Recibe una clave y devuelve el texto en el idioma actual, con las variables sustituidas:

```ts
const { t } = useTranslator();
t('action.save');                       // "Save" in English, "Salva" in Italian
t('field.emailError');                  // "The @ is missing from the address." (or the translation)
```

El idioma actual llega del `LanguageProvider`, que envuelve la aplicación o, en Storybook, cada historia:

```tsx
<LanguageProvider language="de">
  <App />
</LanguageProvider>
```

El componente no sabe en qué idioma está hablando. Recibe el texto ya traducido, igual que hoy recibe `label`.

El mecanismo del repositorio no tiene idioma de reserva, y no por descuido: el tipo `Dictionary` obliga a cada idioma a tener todas las claves, así que una clave que falta es un error del compilador y no un hueco que tapar mientras la aplicación se ejecuta.

## Las bibliotecas de i18n

Escribir el mecanismo a mano sirve para entenderlo. En un producto casi siempre se usa una biblioteca, porque los casos difíciles (veinte idiomas, diccionarios cargados bajo demanda, frases con un enlace dentro) ya están resueltos. Las dos más difundidas en el mundo React son i18next y FormatJS. Tienen las mismas cuatro piezas de la figura anterior, con nombres y decisiones distintos.

### i18next y react-i18next

**i18next** es una biblioteca JavaScript genérica: no sabe nada de React, y funciona también en un servidor o en una app sin framework. **react-i18next** es la pieza que la conecta con React: proporciona el hook `useTranslation()` y vuelve a dibujar los componentes cuando cambia el idioma. Se instalan juntas.

La configuración se hace una vez, al arrancar:

```ts
import i18next from 'i18next';
import { initReactI18next } from 'react-i18next';

i18next.use(initReactI18next).init({
  lng: 'en',                 // current language
  fallbackLng: 'en',         // fallback language, if a key is missing
  keySeparator: false,       // our keys have a dot in the name
  interpolation: { escapeValue: false },   // React already protects from HTML
  resources: {
    en: { translation: { 'action.save': 'Save', orders_one: '{{count}} open order', orders_other: '{{count}} open orders' } },
    it: { translation: { 'action.save': 'Salva', orders_one: '{{count}} ordine aperto', orders_other: '{{count}} ordini aperti' } },
  },
});
```

Y en los componentes se usa así:

```tsx
import { useTranslation } from 'react-i18next';

function Summary({ n }: { n: number }) {
  const { t, i18n } = useTranslation();
  return (
    <>
      <p>{t('orders', { count: n })}</p>
      <Button onClick={() => i18n.changeLanguage('it')}>{t('action.save')}</Button>
    </>
  );
}
```

Lo que conviene saber:

- **Las variables se escriben con dos llaves**, `{{count}}`, no con una.
- **El plural es un sufijo de la clave.** Pides `t('orders', { count: 3 })` y la biblioteca busca `orders_one` u `orders_other`, eligiendo con las mismas reglas de `Intl.PluralRules`. Es el esquema que copiamos en el repositorio con `.one` y `.other`.
- **El punto en las claves tiene un significado.** Para i18next, `action.save` significa "la entrada `save` dentro del objeto `action`". Si las claves son planas, como las del repositorio, esto se desactiva con `keySeparator: false`; si no, el diccionario se escribe como objetos anidados.
- **Los namespaces** dividen el diccionario en varios archivos (`common`, `orders`, `invoices`), que se cargan solo donde hacen falta.
- **Los plugins** añaden las piezas opcionales: `i18next-browser-languagedetector` elige el idioma inicial a partir del navegador, `i18next-http-backend` descarga los diccionarios bajo demanda, `i18next-icu` permite leer mensajes en formato ICU.
- **El componente `Trans`** traduce las frases que contienen elementos, por ejemplo un enlace en medio del texto, sin partirlas en tres claves.
- **Los tipos** se conectan declarando el diccionario de origen en el tipo `CustomTypeOptions` de la biblioteca: a partir de entonces `t('action.svae')` no compila, como con el tipo `MessageKey` del repositorio.

Es la opción más común cuando hace falta flexibilidad: muchos plugins, muchos frameworks, mucha documentación.

### FormatJS y react-intl

**FormatJS** es una familia de bibliotecas construidas alrededor de los estándares: el formato de mensajes ICU y la API `Intl`. **react-intl** es su parte para React.

La diferencia principal es el formato del mensaje. Con FormatJS el plural no está en dos claves: está dentro del texto, escrito con la sintaxis ICU.

```tsx
import { FormattedMessage, IntlProvider, useIntl } from 'react-intl';

const en = {
  'action.save': 'Save',
  'orders': '{n, plural, one {# open order} other {# open orders}}',
};

function Summary({ n }: { n: number }) {
  const intl = useIntl();
  return (
    <>
      <p><FormattedMessage id="orders" values={{ n }} /></p>
      <Button>{intl.formatMessage({ id: 'action.save' })}</Button>
    </>
  );
}

<IntlProvider locale="en" defaultLocale="en" messages={en}>
  <Summary n={3} />
</IntlProvider>
```

Lo que conviene saber:

- **`IntlProvider`** es el equivalente del `LanguageProvider` del repositorio: recibe el *locale* y el diccionario de ese idioma. Para cambiar de idioma se cambian las dos propiedades.
- **Dos formas de traducir**: el componente `<FormattedMessage>` dentro del JSX, y la función `intl.formatMessage()` donde hace falta una cadena, por ejemplo para un `aria-label` o para la propiedad `label` de un `Input`.
- **Quien traduce ve la frase entera.** Con ICU todas las formas del plural están en un solo texto: quien traduce al polaco añade las formas que su idioma necesita sin tocar el código.
- **Componentes para los formatos**: `<FormattedNumber>`, `<FormattedDate>`, `<FormattedRelativeTime>` son envoltorios de `Intl`.
- **Extracción de mensajes.** El texto de origen puede escribirse junto a la clave, en el código (`defaultMessage`), y una herramienta de línea de comandos lo extrae a un archivo para los traductores. Es cómodo, pero es lo contrario de la regla del repositorio: aquí el texto vive solo en el diccionario.

Es la opción natural cuando las traducciones pasan por una agencia o por una plataforma de traducción: ICU es el formato que esas herramientas conocen.

### Las demás

- **Lingui**: mensajes ICU como FormatJS, pero escritos en el código con macros (`<Trans>Save</Trans>`) y extraídos a catálogos. Los catálogos se compilan antes de la publicación, y la parte que llega al navegador es pequeña.
- **Las bibliotecas de los frameworks**: si usas Next.js, tienes `next-intl`, que añade a estos mismos conceptos las direcciones por idioma (`/en/orders`, `/de/bestellungen`) y la traducción en el servidor.
- **MessageFormat 2**: la nueva versión del estándar Unicode para los mensajes, pensada para sustituir la sintaxis ICU. Hay una propuesta para llevarla al lenguaje como `Intl.MessageFormat`, pero los navegadores todavía no la ofrecen. Por ahora es algo que conviene conocer, no usar.

### Comparación

| | El mecanismo del repositorio | i18next + react-i18next | FormatJS (react-intl) |
|---|---|---|---|
| Variable | `{n}` | `{{count}}` | `{n}` |
| Plural | dos claves: `orders.one`, `orders.other` | dos claves: `orders_one`, `orders_other` | un mensaje ICU |
| Quién elige la forma | `Intl.PluralRules` | `Intl.PluralRules` | `Intl.PluralRules` |
| Idioma actual | `LanguageProvider` | `i18n.changeLanguage()` | `IntlProvider locale` |
| Traducción | `useTranslator()`: `t()` | `useTranslation()`: `t()` | `useIntl()`: `formatMessage()` |
| Idioma de reserva | no: las claves que faltan no compilan | sí, `fallbackLng` | en parte: `defaultMessage`, el texto de origen escrito junto a la clave |
| Diccionarios bajo demanda | no | sí, con un plugin | sí, los carga la aplicación |
| Claves comprobadas por los tipos | sí, tipo `MessageKey` | sí, hay que configurarlo | sí, hay que configurarlo |
| Fechas y números | `Intl` directamente | `Intl` directamente, o formatos en los mensajes | componentes y funciones sobre `Intl` |

*Tabla 10.1: el mecanismo del libro comparado con i18next y FormatJS.*

La fila "quién elige la forma" es la más instructiva: por debajo, todas usan el navegador. Las bibliotecas no contienen las reglas de los idiomas; organizan los diccionarios y llaman a `Intl`.

### Por qué aquí ninguna biblioteca, y cuándo añadirla

Este repositorio no añade ninguna, por dos razones. La regla 7 de `CLAUDE.md` pide confirmación para cada dependencia nueva. Y con cinco idiomas y una docena de claves, el mecanismo escrito a mano basta, y se lee en una página.

Las señales de que ha llegado el momento de pasar a una biblioteca:

- los idiomas ya no caben en un solo archivo, y hay que cargarlos bajo demanda;
- hacen falta frases con elementos dentro (un enlace, una negrita);
- las traducciones las hace alguien de fuera del equipo, con sus propias herramientas y sus propios formatos;
- hace falta un idioma de reserva, porque las traducciones llegan después del lanzamiento.

El cambio cuesta poco si se han respetado las reglas de este capítulo. Las claves siguen siendo las mismas, los diccionarios cambian poco (las llaves de las variables, los nombres de las claves de los plurales), y `useTranslator()` pasa a ser `useTranslation()` o `useIntl()`. Los componentes del sistema de diseño no cambian en absoluto, porque reciben textos ya traducidos: es la ventaja de no haber metido la traducción dentro de los componentes.

## Los textos dentro de los componentes

Un sistema de diseño tiene textos propios, que no vienen de la página. El `ComboBox` muestra "No results." cuando la búsqueda no encuentra nada. Los chips con las opciones elegidas tienen un botón para quitarlas con la etiqueta "Remove France", que leen los lectores de pantalla. Los `aria-label` también son textos, y hay que traducirlos igual que el resto.

Hay dos formas de tratar estos textos:

1. **El texto llega como propiedad.** Es la forma de `Button` y de `Input`: la etiqueta, el texto de ayuda y el error los pasa quien usa el componente, ya traducidos. El componente no cambia, y el mismo `Input` sirve en todos los idiomas.
2. **El sistema de diseño trae mensajes predeterminados, que se pueden sobrescribir.** Es la forma del `ComboBox`: si falta la propiedad `emptyMessage`, aparece el texto predeterminado. Es cómodo, pero el texto predeterminado está escrito en inglés dentro del componente. Un texto predeterminado es un texto en el código, aunque esté pensado para cambiarse.

El `ComboBox` del repositorio tiene textos escritos dentro del componente: el mensaje predeterminado "No results.", y las etiquetas "Remove …" y "… selected". El repositorio los deja así, por una razón precisa: la regla 10 de `CLAUDE.md` prohíbe añadir propiedades a los componentes sin preguntar. La tarea correcta es señalar el problema y proponer el cambio, como en el ejercicio del capítulo 9. La propuesta es pasar las etiquetas como propiedades, con un valor predeterminado en el idioma de origen documentado como tal, y añadir las claves al diccionario.

En las historias de `Button` e `Input`, en cambio, los textos ya son claves. `Button.stories.tsx` no escribe "Save": escribe `messageKey: 'action.save'`, y un pequeño wrapper traduce la clave y pasa el texto al `Button`:

```tsx
function TranslatedButton({ messageKey, variant, disabled, iconOnly }: TranslatedArgs) {
  const { t } = useTranslator();
  if (iconOnly) {
    return (
      <Button variant={variant} disabled={disabled} iconOnly aria-label={t(messageKey)}>
        <span aria-hidden="true">×</span>
      </Button>
    );
  }
  return <Button variant={variant} disabled={disabled}>{t(messageKey)}</Button>;
}
```

Con `iconOnly` la clave no se convierte en texto visible sino en el `aria-label`: el nombre que lee el lector de pantalla se traduce como todo lo demás.

El mismo esquema vale para `Input.stories.tsx`, con etiqueta, texto de ayuda y error. El componente `Button` y el componente `Input` siguen igual que antes: no reciben nada nuevo.

El wrapper tiene un coste, y hay que decirlo. En el archivo de la historia, `component` ya no es `Button`: es `TranslatedButton`. El panel Controls muestra por tanto los argumentos del wrapper, `messageKey` y su propio `iconOnly`, y no las propiedades reales del componente, `children` e `iconOnly`. Quien abre la historia para aprender a usar `Button` tiene que leer el wrapper, o el README del componente. Es un compromiso aceptable en un catálogo que sirve para revisar los idiomas; en un catálogo que sirve sobre todo como documentación, convendría mantener `component: Button` y traducir dentro de la función `render` de la historia.

Las historias de `Card`, `Grid`, `Table` y `ComboBox`, en cambio, siguen en inglés: sus textos son datos de ejemplo (nombres de clientes, países, estados de los pedidos), y convertirlos todos habría llenado el diccionario de claves que no enseñan nada nuevo. Con el selector en Deutsch siguen mostrando "Recent orders" y "Edit". No es un descuido oculto: la regla 12 de `CLAUDE.md` remite a la deuda `texts` de `docs/debts.md` (el registro de deudas nace en el capítulo 18), que enumera estos archivos como todavía no convertidos, así que un asistente de IA sabe que los textos fijos que encuentra ahí no son un modelo que copiar.

Los mensajes de error de los campos, ya vistos en el capítulo 3, se tratan de la misma manera. "The @ is missing from the address." es un texto del producto, no del componente: el componente muestra el error que recibe, y quien escribe la página elige la clave, `field.emailError`, y la traducción.

## Plurales, variables y formatos

### No concatenes cadenas

El texto "You have 3 open orders" se escribe a menudo así:

```ts
'You have ' + n + ' open orders'   // wrong
```

Funciona en inglés, pero no en otros idiomas. En alemán el verbo va al final de la frase; en japonés el orden de las palabras es otro; en polaco los sustantivos cambian de forma con el número de una manera más complicada que en inglés. Un texto con una variable debe escribirse como una única frase con un marcador de posición:

```ts
'orders.other': '{n} open orders'
```

El código sustituye `{n}`, y la frase queda entera: quien traduce puede mover la variable al lugar donde la quiere el idioma.

### Plurales

El plural no es "uno" o "más de uno". El estándar Unicode prevé seis categorías: `zero`, `one`, `two`, `few`, `many`, `other`. Cada idioma usa algunas:

| Idioma | Categorías | Ejemplo |
|---|---|---|
| Inglés, alemán | `one`, `other` | 1 order, 3 orders |
| Italiano | `one`, `many`, `other` | 1 ordine, 3 ordini; `many` solo para los millones redondos |
| Ruso, polaco | `one`, `few`, `many`, `other` | en ruso 1 es `one`, 3 es `few`, 5 es `many` |
| Árabe | las seis | |
| Japonés | solo `other` | sin plural |

*Tabla 10.2: categorías del plural en algunos idiomas.*

`other` existe en todos los idiomas: es la forma de reserva. Cuidado con los nombres: `one` no significa "el número 1". En ruso también 21 es `one`, y en italiano 0 es `other` ("0 ordini"). Si el cero necesita una frase distinta, como "No hay pedidos abiertos", es una clave aparte, que la página elige con `n === 0`: es el equivalente de `=0` en el formato de mensajes ICU.

Estas reglas no se escriben a mano. Las conoce el navegador, y se consultan con `Intl.PluralRules`:

```ts
new Intl.PluralRules('it').select(1);   // "one"
new Intl.PluralRules('it').select(0);   // "other"
new Intl.PluralRules('ru').select(3);   // "few"
```

El formato más difundido para escribir mensajes con plurales es **ICU MessageFormat** (ICU significa *International Components for Unicode*). Pone todas las formas en un solo texto; `#` es el número, ya formateado:

```text
{n, plural, one {# open order} other {# open orders}}
```

El mismo formato gestiona las elecciones que no dependen de un número, con `select`. Sirve para el género, y en general para cualquier frase que cambia según un valor. El ejemplo está en español, porque el inglés "Welcome" no cambia con el género: *Bienvenida* es la forma femenina, *Bienvenido* la masculina, y *Te damos la bienvenida* evita la elección:

```text
{gender, select, female {Bienvenida} male {Bienvenido} other {Te damos la bienvenida}}
```

También aquí está `other`, y es obligatorio: es el texto para cuando no se conoce el valor. A menudo la mejor solución es escribir la frase de forma que el género no haga falta.

En el repositorio el formato es más sencillo: dos claves, `.one` y `.other`, y el navegador elige la forma con `Intl.PluralRules`. Es la misma lógica, con menos sintaxis que aprender:

```ts
export function plural(base: PluralKey, n: number): string {
  const category = new Intl.PluralRules(language).select(n);   // 'one' or 'other'
  // ...chooses base.one or base.other and replaces {n}
}
```

Si la forma que pide el navegador no está en el diccionario, `plural()` usa `.other`. Ocurre en italiano con un millón, que el navegador clasifica como `many`: el repositorio no tiene `orders.many`, y el texto italiano es "1.000.000 ordini aperti". Es aceptable, no perfecto: la categoría `many` existe precisamente porque el italiano cuidado escribe "1.000.000 di ordini aperti", con una preposición delante del sustantivo. El español tiene la misma categoría por la misma razón, y el diccionario `es` muestra "1.000.000 pedidos abiertos" en lugar de "1.000.000 de pedidos abiertos". Quien tiene de verdad cifras de ese tamaño añade la clave `orders.many` al diccionario italiano o al español.

Aquí el tipo `Dictionary` muestra un límite. El ruso necesita `orders.few` y `orders.many`, que el inglés no tiene, y un tipo que exige "las mismas claves que el inglés, y ninguna más" las rechazaría. Por eso en el archivo real el tipo tiene una excepción escrita a propósito:

```ts
export type Messages = typeof en;   // the keys are decided by English

// All the English keys, required, plus the plural forms of other languages, optional.
export type Dictionary = Messages & { [K in `${PluralBase}.${'zero' | 'two' | 'few' | 'many'}`]?: string };
```

`PluralBase` es la lista de los nombres que tienen una forma `.other`: hoy solo `orders`. Un diccionario ruso puede por tanto tener `orders.few` y `orders.many`, pero no una clave cualquiera de más. El código de `plural()` no cambia, y el script de comprobación compara las variables de esas formas con las de `orders.other`.

### Fechas, números, monedas

Las fechas y los números no se escriben a mano: se formatean con **`Intl`**. Es la API de internacionalización del lenguaje JavaScript: ya está en el navegador y en Node, y no hay nada que instalar. Los datos que usa (nombres de los meses, separadores, símbolos de las monedas, reglas de los plurales) vienen de un repositorio público mantenido por el Consorcio Unicode, el CLDR, el mismo que usan los sistemas operativos. Por eso el formato que produce es el que el usuario ve en el resto de su equipo.

Se usa siempre de la misma forma: se crea un formateador con el idioma y las opciones, y después se le pasa el valor.

```ts
new Intl.DateTimeFormat('de', { dateStyle: 'long' }).format(date);                 // "13. Dezember 2026"
new Intl.NumberFormat('it', { style: 'currency', currency: 'EUR' }).format(1120);  // "1120,00 €"
new Intl.NumberFormat('de', { style: 'currency', currency: 'EUR' }).format(1120);  // "1.120,00 €"
new Intl.NumberFormat('en-US', { style: 'currency', currency: 'EUR' }).format(1120); // "€1,120.00"
```

La moneda y el idioma son dos cosas separadas: el importe sigue en euros, lo que cambia es cómo se escribe. Y los detalles sorprenden: en italiano el separador de los miles aparece solo a partir de 10 000, como recuerda un comentario en la aplicación de ejemplo. Son reglas que a mano se equivocan.

Los formateadores disponibles:

| Formateador | Qué hace | Ejemplo en español |
|---|---|---|
| `Intl.DateTimeFormat` | fechas y horas | `13 de diciembre de 2026` |
| `Intl.NumberFormat` | números, monedas, porcentajes, unidades | `12,5 km` |
| `Intl.PluralRules` | categoría del plural | `one`, `other` |
| `Intl.RelativeTimeFormat` | tiempo relativo | `ayer`, `dentro de 3 días` |
| `Intl.ListFormat` | listas dentro de una frase | `Italia, Francia y Alemania` |
| `Intl.Collator` | comparación para el orden alfabético | |
| `Intl.DisplayNames` | nombres de idiomas, países y monedas | `alemán` para `de` |
| `Intl.Segmenter` | división del texto en palabras y caracteres | |

*Tabla 10.3: formateadores de `Intl` con un ejemplo en español.*

`Intl.ListFormat` merece atención: las comas y la "y" final son textos, y escribirlos a mano con `join(', ')` es otra forma de concatenación.

La historia `Translations/Formats` muestra las tres cosas en el idioma elegido: el plural, la fecha y el importe. Con `n` a 1 muestra "1 open order", con 3 "3 open orders", con 0 la forma `other`. Los separadores cambian de un idioma a otro, y los decide el navegador, no el código del repositorio.

### Ordenación y búsqueda

El orden alfabético también depende del idioma. En sueco la *ä* va después de la *z*: "apple, zebra, äpple". En alemán la *ä* se ordena junto con la *a*: "apple, äpple, zebra". La búsqueda tiene el mismo problema: quien escribe "cancion" espera encontrar "canción", e `Intl.Collator` con la opción `sensitivity: 'base'` compara sin tener en cuenta acentos ni mayúsculas. Para ordenar una lista se usa `localeCompare` con el idioma actual, o `Intl.Collator(language)` cuando las comparaciones son muchas. La tabla del repositorio ordena con `localeCompare`, pero el idioma es fijo: `'en'`, escrito en el componente. Es un texto escondido en el código, como las etiquetas del combo box, y quien usa la tabla en alemán ordena con las reglas del inglés. También esto pasa por el contexto del idioma, y hay que corregirlo con el mismo método.

## La interfaz que se adapta

### Los textos se alargan

La misma frase tiene longitudes distintas en idiomas distintos. El alemán y el francés superan a menudo al inglés en un 20 o un 30 por ciento, y el alemán puede duplicar la longitud de una palabra compuesta. Un ancho fijo rompe el layout en el idioma más largo:

![Botones con ancho fijo que se salen del borde en alemán, y botones con ancho flexible que se adaptan al texto](images/10-03-text-length-three-languages.svg)

*Figura 10.3: con un ancho fijo el texto alemán se sale del botón; con un ancho flexible el botón sigue al texto.*

La regla práctica es esta: el layout se diseña sobre el texto más largo, no sobre el tuyo. Los botones crecen con el texto, hasta un máximo razonable. Las tablas y las tarjetas no tienen anchos fijos para las etiquetas. El caso `LongText` del `Button` existe precisamente para esto: la historia muestra una frase larga, y conviene mirarla en todos los idiomas.

### Idiomas de derecha a izquierda

El árabe y el hebreo se leen de derecha a izquierda. Este repositorio no los admite, pero el sistema de diseño debe poder hacerlo sin reescribirlo todo. Hacen falta tres cosas:

- el atributo `dir="rtl"` en el contenedor, que el navegador usa para invertir el orden de lectura;
- las propiedades lógicas de CSS en lugar de las físicas: `margin-inline-start` en lugar de `margin-left`, `padding-inline-end` en lugar de `padding-right`;
- las utilidades lógicas de Tailwind, como `ms-` y `me-`, que siguen la dirección del idioma.

El CSS de los componentes está casi listo: la tabla alinea con `text-align: start` y `end`, no con `left` y `right`. Queda un punto físico, un `float: right` en `combo-box.css`, que habrá que cambiar por `float: inline-end` el día que haga falta un idioma de derecha a izquierda.

Los iconos exigen una decisión. Una flecha de "adelante" se refleja en árabe; un reloj o el símbolo de un vídeo no. Un icono que indica una dirección se refleja; uno que representa un objeto real no.

### El atributo lang

El navegador y el lector de pantalla usan el atributo `lang` para elegir la pronunciación y para partir las líneas dividiendo las palabras en sílabas, cuando el CSS lo pide con `hyphens: auto`. Una página en inglés con un texto en italiano dentro debe tener `lang="it"` en ese texto. En el repositorio el atributo está en el contenedor de cada historia: el decorador de `preview.tsx` lo establece con el idioma elegido. En una aplicación real se pone en el elemento `html` cuando cambia el idioma.

### La pseudolocalización

Para descubrir los problemas de layout no hace falta esperar a las traducciones. La **pseudolocalización** es un idioma falso, generado por un programa a partir del idioma de origen: cada letra se sustituye por otra parecida con un acento, el texto se alarga un tercio y se encierra entre corchetes.

### Dos textos pseudolocalizados

```text
Save                 →  [Šàvé···]
3 open orders        →  [3 öþéñ öŕðéŕš······]
```

El texto sigue siendo legible para quien desarrolla, y muestra tres defectos de un vistazo:

- un texto **sin acentos** está escrito en el código y no pasa por el diccionario;
- un texto **sin el corchete de cierre** está cortado por el layout;
- una frase con **corchetes en medio** se ha construido uniendo varios trozos.

Por convención el idioma falso tiene el código `en-XA`, y existe uno para la dirección de derecha a izquierda, `ar-XB`. El repositorio todavía no lo tiene: añadirlo al selector de Storybook es el último ejercicio, al final del capítulo.

## El selector de idioma en Storybook

En el capítulo 9 la barra de herramientas de Storybook ya tenía el selector Viewport y el fondo. Ahora tiene también el idioma:

![La barra de herramientas de Storybook con el selector Language abierto: English, Italiano, Deutsch, Español, Français](images/10-04-storybook-language-selector.svg)

*Figura 10.4: el selector Language de la barra de herramientas de Storybook cambia el texto de la historia, no el componente.*

El selector es una entrada `globalTypes` en `.storybook/preview.tsx`. El valor inicial está en `initialGlobals`: desde Storybook 11 ya no se escribe como `defaultValue` dentro de `globalTypes`, una opción que la versión 11 eliminó y que todavía aparece en muchos ejemplos de la red. El valor elegido llega a cada historia en `context.globals.language`, y un decorador lo pasa al `LanguageProvider` y establece `lang` en el contenedor:

```tsx
initialGlobals: { language: 'en' },
globalTypes: {
  language: {
    toolbar: { title: 'Language', icon: 'globe', items: languages.map((l) => ({ value: l.code, title: l.name })) },
  },
},
decorators: [
  (Story, context) => {
    // If the value is not a supported language, English applies.
    const chosen = languages.find((l) => l.code === context.globals.language);
    const language: Language = chosen ? chosen.code : 'en';
    return (
      <LanguageProvider language={language}>
        <div lang={language}><Story /></div>
      </LanguageProvider>
    );
  },
],
```

La ventaja es que cada historia se puede ver en todos los idiomas sin escribir una historia por idioma. Un enlace como `?globals=language:de` abre directamente la versión alemana, útil para una revisión rápida o para un compañero que quiere ver el problema.

Precisamente porque el valor puede llegar de una dirección escrita a mano, el decorador no se fía: `?globals=language:pt`, con un idioma que el repositorio no tiene, muestra la historia en inglés. Sin esa comprobación, el traductor buscaría un diccionario que no existe, y la historia mostraría un error en lugar del componente.

Hay que recordar una cosa: el selector cambia el idioma de los textos, no el componente. Si un texto no es una clave, el selector no lo cambia, y esta es la forma más rápida de encontrar un texto que se ha quedado en el código.

## Traducciones automáticas con IA

Traducir diez claves a mano es fácil. Traducir mil, cada vez que cambia una pantalla, no lo es. El flujo que se propone es este:

![El flujo en cinco pasos: texto en inglés, claves que faltan, traducción con IA, revisión humana, comprobación](images/10-05-ai-translation-flow.svg)

*Figura 10.5: el flujo de traducción con IA, desde el texto en inglés hasta la comprobación final, con la revisión de una persona.*

1. **Solo se escribe el inglés.** Quien trabaja en la pantalla añade las claves a `messages.ts`, con el nombre que dice el rol.
2. **Un script encuentra las claves que faltan.** `npm run check:i18n` compara los idiomas e indica lo que falta en italiano, alemán, español o francés.
3. **La IA traduce las claves que faltan.** Pero no sola: recibe el glosario y el contexto de cada clave.
4. **Una persona revisa.** Los textos legales, los mensajes de error críticos y el tono.
5. **La comprobación verifica.** Claves y variables deben coincidir.

### El glosario

Un producto tiene términos que no se traducen, o que se traducen siempre de la misma manera. "Order" debe ser "Bestellung" en todas partes, no "Auftrag" en una pantalla y "Bestellung" en otra. El glosario es una lista de términos con su traducción fija. En el repositorio es el archivo `src/i18n/glossary.md`:

```md
| English | Italiano | Deutsch | Español | Français | Note |
|---|---|---|---|---|---|
| Order | Ordine | Bestellung | Pedido | Commande | In German never "Auftrag" |
| Email | Email | E-Mail | Correo electrónico | E-mail | In English without a hyphen |
| Design system | Design system | Design system | Design system | Design system | Not translated |
```

El mismo archivo indica el tono de cada idioma. El inglés no distingue entre un "you" formal y uno informal, así que el archivo solo pide frases cortas sin signos de exclamación. El italiano tutea ("tu"), el alemán usa la forma de cortesía "Sie", el español tutea ("tú") y el francés usa la forma de cortesía "vous". Es un archivo y no un trozo de prompt que copiar de un sitio a otro, por dos razones: también lo lee el traductor humano, y el asistente lo encuentra por sí mismo, porque `CLAUDE.md` lo incluye entre las fuentes de verdad.

### El contexto de cada clave

Quien traduce, persona o máquina, adivina el significado a partir de una sola palabra. `Close` puede ser "cerrar una ventana" (*Schließen*) o "cerrar un pedido" (*abschließen*). Por eso cada clave tiene una descripción: dónde aparece, quién la lee, cuánto puede medir. La descripción es un comentario encima de la clave, en el diccionario inglés. En `messages.ts` se escribe así:

```ts
// Icon-only button: closes a panel or a window, not an order.
// The text becomes the aria-label: the screen reader reads it. At most 12 characters.
'action.close': 'Close',
```

### Variables y plurales

La traducción debe conservar las variables. "You have {n} orders" en alemán puede convertirse en "Sie haben {n} offene Bestellungen", pero no en "Sie haben {name} offene Bestellungen" si la variable se llama `n`. La comprobación automática compara las variables de cada clave, y el script `check:i18n` lo hace para todos los idiomas.

### El prompt

Con el glosario y los comentarios en el repositorio, la petición al asistente es corta. No tiene que repetir las reglas: tiene que decir dónde están.

```text
He añadido en inglés la clave action.export en src/i18n/messages.ts.
Añade las traducciones al italiano, al alemán, al español y al francés, en el mismo archivo.

- Usa los términos y el tono de src/i18n/glossary.md.
- Lee el comentario encima de la clave: dice dónde aparece el texto y cuánto puede medir.
- Conserva las variables entre llaves, con el mismo nombre.
- No cambies el texto inglés ni las demás claves.
- Si falta un término del producto en el glosario, no lo inventes: señálalo.
- Al final, ejecuta npm run check:i18n e informa del resultado.
```

Las dos últimas líneas son las más útiles. La penúltima convierte una duda en una pregunta, en lugar de en una traducción plausible y equivocada. La última hace que el trabajo termine con una prueba, no con un "hecho".

### Un ejemplo de principio a fin

La clave de este ejemplo no está en el repositorio: sirve para mostrar el flujo. En el diccionario inglés, añade un botón que exporta la tabla en un formato que elige el usuario:

```ts
// Button above the orders table. {format} is an acronym that is not translated: CSV, PDF.
'action.export': 'Export as {format}',
```

La comprobación dice enseguida lo que falta, idioma por idioma:

```text
> npm run check:i18n

de: missing key "action.export"
es: missing key "action.export"
fr: missing key "action.export"
it: missing key "action.export"
```

Pasa el prompt al asistente. Una traducción apresurada al alemán podría ser esta, con la variable escrita como un sustantivo alemán, con mayúscula:

```ts
'action.export': 'Als {Format} exportieren',
```

El compilador no se da cuenta, porque es una cadena como cualquier otra. La comprobación sí:

```text
de: different variables in "action.export" (en: {format}, de: {Format})
```

Una vez corregida la variable, `Als {format} exportieren`, la comprobación vuelve a la línea sin errores. Queda el paso que ningún script hace: una persona que habla alemán lee la frase en la historia, con el selector en Deutsch.

Un detalle práctico: mientras faltan las traducciones, también falla `npm run typecheck`, porque el tipo `Dictionary` exige la clave en todos los idiomas. Es intencionado. `check:i18n` va primero en el comando `check` precisamente porque su mensaje se lee mejor que el del compilador.

### Qué revisar a mano

La IA traduce bien los textos sencillos y repetitivos. No es fiable para:

- los textos legales y los avisos de privacidad, donde una palabra cambia el significado jurídico;
- los mensajes de error críticos, por ejemplo los de un pago rechazado, donde el tono equivocado alarma o tranquiliza demasiado;
- el tono de la marca, que una máquina no conoce si nadie se lo explica.

### Llevar la cuenta de lo que ha traducido la máquina

Un texto traducido por la IA y un texto revisado por una persona no son lo mismo, y quien gestiona el producto debe poder distinguirlos. La forma sencilla es un campo `status` para cada clave (`machine` o `reviewed`), o un archivo aparte con la fecha de la revisión. El repositorio no lo implementa en este capítulo: queda como paso siguiente, para cuando haya más de cinco idiomas.

## Comprobaciones

Un texto que falta o una variable equivocada son errores pequeños que se ven tarde, a menudo en producción. El repositorio comprueba tres tipos.

- **Claves que faltan y claves de más.** El compilador ya lo hace para los idiomas declarados con el tipo `Dictionary`. El script `src/i18n/check.mjs` lo repite de forma legible, y señala también las claves que el inglés no tiene. No tiene una lista de idiomas escrita a mano: comprueba todos los diccionarios que exporta `messages.ts`, así que un idioma nuevo entra en la comprobación por sí solo.
- **Variables distintas.** Un `{n}` en inglés y un `{name}` en alemán dejan pasar al compilador, porque son cadenas, pero no a la frase. El script compara el conjunto de variables de cada clave, incluidas las formas del plural de más, como `orders.few`.
- **Textos escritos en el código.** Una regla de lint que busque cadenas en el idioma de origen dentro de los componentes y de las páginas no está en este capítulo, y tampoco la corrección del idioma fijo de la tabla. Sería el paso siguiente: un linter con la lista de textos permitidos, como el de los valores fijos del capítulo 7.

El script se ejecuta dentro de `npm run check`, como las comprobaciones de los tokens y del CSS. Un diccionario equivocado bloquea el trabajo como un componente roto. Si el repositorio llega a tener una pipeline de CI, el mismo comando podrá ejecutarse en cada pull request.

## El repositorio después de este capítulo

La versión activa del sistema de diseño es `design-system/chapter-10/`. Respecto al capítulo 9, cambian:

- `src/i18n/messages.ts`: el diccionario, con el inglés como idioma de origen y el italiano, el alemán, el español y el francés con las mismas claves. Cada clave inglesa tiene un comentario con el contexto.
- `src/i18n/glossary.md`: los términos con traducción fija y el tono de cada idioma.
- `src/i18n/index.tsx`: el traductor `t()`, la función `plural()`, el `LanguageProvider` y los hooks `useLanguage` y `useTranslator`. El tipo `MessageKey` es el contrato: una clave que no existe no compila.
- `src/i18n/check.mjs`: la comprobación de claves y variables, que ejecuta el script `check:i18n`.
- `src/i18n/Formats.stories.tsx`: la historia con plurales, fecha y moneda en el idioma elegido.
- `src/ui/Button.stories.tsx` y `src/ui/Input.stories.tsx`: las historias pasan claves, y un wrapper las traduce. El componente no cambia.
- `.storybook/preview.tsx`: el selector de idioma en la barra de herramientas y el decorador que establece `lang` y vuelve al inglés si el idioma pedido no existe.
- `src/index.ts`: exporta el provider y los hooks de la traducción.
- `package.json`: el script `check:i18n`, incluido en `check`.
- `CLAUDE.md` y `docs/usage-rules.md`: la regla 12, "ningún texto en el código". Los archivos todavía no convertidos son la deuda `texts`, que desde el capítulo 18 vive en `docs/debts.md`.

Los componentes `Button`, `Input`, `Card`, `Grid`, `Table` y `ComboBox` no cambian. El `ComboBox` sigue teniendo sus textos escritos dentro, como se ha descrito antes: es lo que el ejercicio te pide señalar.

La aplicación de ejemplo de `example-app/` mantiene sus textos escritos en el código, como las historias de `Card`, `Grid`, `Table` y `ComboBox`: todavía no tienen claves. El capítulo muestra el método en las historias de `Button` e `Input`, que es más pequeño.

La carpeta `design-system/chapter-09/` no cambia: sigue siendo la versión histórica.

## Pruébalo

1. Entra en la carpeta del sistema de diseño e instala las dependencias, si todavía no lo has hecho:

   ```bash
   cd design-system/chapter-10
   npm ci
   ```

2. Comprueba los diccionarios:

   ```bash
   npm run check:i18n
   ```

   El resultado es una línea con el número de claves y de idiomas, sin errores.

3. Arranca el catálogo:

   ```bash
   npm run storybook
   ```

4. Abre `http://localhost:6006/?path=/story/components-button--primary`. En la barra de herramientas encuentras **Language**, con English seleccionado. El botón dice "Save".

5. Cambia el idioma a **Italiano**: el botón pasa a decir "Salva". Cambia a **Deutsch**: pasa a decir "Speichern". Con **Español** dice "Guardar". El componente es el mismo: solo ha cambiado el diccionario en el que se busca la clave. La dirección de la página muestra `globals=language:de`; si la cambias a mano a `language:pt`, un idioma que el repositorio no tiene, la historia vuelve al inglés en lugar de romperse.

6. Abre `Components / Button / Long Text` en Deutsch: la frase "Rückerstattungsantrag an den Kundenservice senden" debe caber en el botón sin salirse del borde.

7. Abre `Components / Input / With Error` y cambia a Deutsch: el error pasa a ser "In der Adresse fehlt das @-Zeichen." y el campo conserva el borde de error.

8. Abre `Translations / Formats / Several Orders`. En Deutsch el texto dice "3 offene Bestellungen", la fecha "13. Dezember 2026" y el importe "1.120,00 €". Después abre `None`: la forma es la del plural, `other`, con 0.

9. Abre el panel **Accessibility** en `Components / Button / Icon Only` en Deutsch: el `aria-label` es "Schließen", y el recuento de violaciones es cero.

10. Ejecuta la comprobación completa:

    ```bash
    npm run check
    ```

    La comprobación debe terminar sin errores. Aparecen los mismos avisos del capítulo 9 sobre el tamaño de los archivos del catálogo: no son errores.

## Preguntas frecuentes

**¿Por qué no usar i18next?**
Porque añadir una dependencia requiere confirmación, como dice la regla 7 de `CLAUDE.md`, y con cinco idiomas el mecanismo escrito a mano basta. Con i18next la estructura es la misma: claves, diccionarios, una función `t()`. La sección "Las bibliotecas de i18n" enumera las señales que indican cuándo pasar a una biblioteca.

**¿Es mejor i18next o FormatJS?**
Depende de quién traduce. Si las traducciones pasan por una agencia o una plataforma, el formato ICU de FormatJS es el que conocen sus herramientas. Si hace falta flexibilidad, con diccionarios cargados bajo demanda y muchos plugins, i18next es la opción más común. Para el sistema de diseño la elección no cambia nada: los componentes reciben textos ya traducidos.

**¿Qué diferencia hay entre `es` y `es-ES`?**
`es` es el idioma, `es-ES` es el idioma en un país. Las palabras son casi siempre las mismas; cambian los formatos. `es-MX`, el español de México, escribe los números de forma distinta que `es-ES`, con el punto decimal. Se empieza por el idioma solo, y se añade el país cuando un mercado lo requiere.

**¿`Intl` funciona en todos los navegadores?**
Sí, para los formateadores de este capítulo: están en el lenguaje desde hace años. El resultado puede cambiar ligeramente de una versión del navegador a otra, porque los datos de los idiomas se actualizan. Por eso una prueba no debería comparar una fecha formateada con una cadena fija sin saber que esa cadena puede cambiar: el capítulo 11 muestra cómo escribir estas pruebas y qué hacer cuando fallan después de una actualización.

**¿Puedo guardar los textos en una base de datos?**
Sí, para los contenidos que cambian sin un lanzamiento, como las descripciones de un catálogo. Los textos de la interfaz se quedan en los archivos del repositorio, porque cambian junto con el código y deben verificarse con el código.

**¿Hay que traducir también los nombres de los tokens?**
No. Los tokens son valores de diseño, no textos. En el código, el usuario nunca ve el nombre `--color-action-primary`.

**¿Cómo elijo los idiomas que admitir?**
Por el mercado y por las peticiones, no por gusto. Cada idioma de más es un diccionario que mantener durante toda la vida del producto. Dos o tres idiomas bien revisados valen más que diez traducidos a medias.

**¿Puedo fiarme de la traducción automática?**
Para los textos sencillos y repetitivos, casi siempre sí, con el glosario y el contexto. Para los textos legales, los avisos y los mensajes críticos, no: la revisión humana es obligatoria, y la comprobación automática no la sustituye.

**¿Por qué las historias pasan una clave y no el texto?**
Porque así la historia se puede ver en todos los idiomas con el selector, sin escribir una historia por idioma. Es también la forma en que la página debería usar el sistema de diseño: una clave, no una cadena.

## Resumen

Traducir una aplicación empieza por la estructura, es decir, por la internacionalización. Todo sistema de i18n tiene cuatro piezas: el idioma actual, un diccionario por idioma, una función `t()` y los formatos, que vienen de `Intl`. Las bibliotecas como i18next y FormatJS organizan estas piezas y añaden el idioma de reserva y la carga bajo demanda; aquí el mecanismo está escrito a mano, y pasar a una biblioteca no cambiaría ni las claves ni los componentes. El código conoce claves, no textos; los textos están en un diccionario por idioma, con el inglés como idioma de origen. El tipo `Dictionary` impide olvidar una clave, e `Intl` formatea fechas, números, monedas y plurales según el idioma. El selector de Storybook muestra cada historia en todos los idiomas, y la comprobación `check:i18n` verifica claves y variables. La IA traduce las claves que faltan con el glosario y el contexto de cada clave, pero una persona revisa los textos legales, los mensajes críticos y el tono. Los componentes del sistema de diseño no cambian: el `ComboBox` sigue teniendo textos escritos dentro, y señalarlo es el paso siguiente.

## Errores comunes

- **El texto se queda en el idioma de origen con otro idioma seleccionado.** La historia escribe el texto a mano en lugar de pasar una clave. Busca la cadena en la historia: debe convertirse en una clave que traduce el wrapper.
- **El compilador dice que falta una clave en `it`.** Has añadido una clave al inglés y no a los demás idiomas. El tipo `Dictionary` lo señala: añade la traducción, aunque sea provisional, en el mismo commit.
- **`check:i18n` señala "different variables".** La traducción ha cambiado o quitado una variable, por ejemplo `{n}` convertida en `{number}`. Corrige la traducción, no la clave.
- **El plural no cambia.** Con `plural()` la clave debe existir en las dos formas, `.one` y `.other`. Si falta `.one`, la función usa `.other` para todos los números.
- **El compilador rechaza una clave que existe en un solo idioma.** Cada idioma tiene las claves del inglés y ninguna más. Las únicas excepciones son las formas del plural `.zero`, `.two`, `.few` y `.many` de un nombre que ya tiene `.other`.
- **El botón con la traducción larga rompe el layout.** El ancho es fijo. Quita el ancho fijo del componente o del contenedor, y compruébalo con la historia `LongText` en todos los idiomas.
- **La traducción automática ha cambiado un término del producto.** El glosario no estaba en el prompt, o el término no estaba en él. Añádelo al glosario y vuelve a generar la clave.
- **El combo box muestra "No results." en alemán.** El texto vive dentro del componente, no llega de la página. Es el caso del aviso descrito antes: hay que cambiar el componente, con una propiedad más, después de la confirmación.
- **Una historia de `Table` o `Card` se queda en inglés con otro idioma.** No es un error tuyo: esas historias todavía no tienen claves, y están en la deuda `texts` a la que remite la regla 12.

## Preguntas de repaso

El capítulo está completo cuando:

- `npm run check:i18n` termina sin errores, con las mismas claves y variables en inglés, italiano, alemán, español y francés;
- el selector Language de Storybook cambia el texto de `Button` e `Input` sin cambiar el componente;
- la historia `Translations/Formats` muestra plural, fecha y moneda en el idioma elegido;
- el panel Accessibility muestra cero violaciones en las historias de `Button` e `Input` en todos los idiomas;
- `npm run check` termina sin errores.

## Ejercicio

Añade un sexto idioma, el portugués (`pt`). Hacen falta tres cambios, y el compilador te guía de uno a otro:

1. en `src/i18n/messages.ts`, un diccionario `export const pt: Dictionary` con todas las claves: el tipo no acepta un idioma a medias;
2. en `src/i18n/index.tsx`, el código `'pt'` en el tipo `Language`, la entrada en la lista `languages` y el diccionario en `dictionaries`;
3. nada más: el selector de Storybook lee la lista `languages`, y el script de comprobación encuentra el diccionario por sí solo.

Para las traducciones, usa el prompt del capítulo, con el glosario. Después pon a prueba la comprobación: cambia `{n}` por `{numero}` en el `orders.other` portugués y ejecuta `npm run check:i18n`. Debe señalar las variables distintas; vuelve a poner `{n}` y debe terminar sin errores, con 6 idiomas en el mensaje.

Después escribe el aviso para el `ComboBox`, como pide la regla 10 de `CLAUDE.md`: qué textos dentro del componente deberían pasarse como propiedades (`emptyMessage` ya existe; las etiquetas "Remove …" y "… selected" no), cuál sería el nuevo tipo, y cómo cambiaría la historia `Open List`. No modifiques el componente: el aviso es el resultado del ejercicio.

Como tercer paso, más largo, añade la pseudolocalización: una función que transforma el diccionario inglés, el idioma de origen, en el idioma falso `en-XA`, sin tocar las variables entre llaves, y una entrada más en el selector de Storybook. Después mira las historias de `ComboBox` y `Table` con ese idioma: los textos que se quedan sin acentos son los que siguen escritos en el código.

## Fuentes del capítulo

Direcciones comprobadas en diciembre de 2026. La lista completa, con los capítulos que usan cada fuente, está en el apéndice D.

- *CLDR, Common Locale Data Repository* (Unicode Consortium), `https://cldr.unicode.org/`.
- *ECMAScript® 2027 Internationalization API Specification* (ECMA-402, TC39), `https://tc39.es/ecma402/`.
