<!--
Nivel: avanzado
Estado: traducido de la primera edición italiana (tag it-1.0)
-->
# Apéndice F: adoptar una biblioteca de comportamiento

**Nivel: avanzado.** Al final sabrás decidir si poner una biblioteca debajo de un componente del sistema de diseño, y qué comprobar antes de hacerlo.

El capítulo 8 escribe el combo box a mano para mostrar el contrato, y dice que en un proyecto real la elección correcta suele ser una biblioteca de comportamiento. Aquí esa elección se pone a prueba: el combo box de la versión del capítulo 15 se reescribió, en una copia de trabajo, sobre React Aria. El repositorio del libro no usa la biblioteca.

## Qué hace una biblioteca de comportamiento

Una **biblioteca de comportamiento** (behavior library) da a los componentes el manejo del teclado, la gestión del foco, los atributos ARIA y la posición de las listas, sin imponer un estilo. Los colores, el espaciado y las clases siguen siendo los del sistema de diseño.

Compensa cuando el componente es difícil: combo box, selector de fechas, menú, cuadro de diálogo. Para un botón o una tarjeta no hace falta.

## Qué biblioteca

| Biblioteca | Combo box | Nota |
| --- | --- | --- |
| React Aria Components | sí, también múltiple | usada en la prueba, versión 1.23.0 |
| Base UI | sí | no probada |
| Radix Primitives | no | `radix-ui` 1.9.1 no tiene |

*Tabla F.1: tres bibliotecas sin estilo, respecto al combo box (diciembre de 2026).*

La tabla responde a una sola pregunta. Antes de elegir, haz la lista de los componentes que necesitas en los próximos meses y comprueba cuáles tiene cada biblioteca. Basta con una: dos bibliotecas de comportamiento son dos formas distintas de gestionar el foco y el teclado en la misma aplicación.

Añadir una dependencia es una decisión que se toma con el equipo (regla 7 de `CLAUDE.md`).

## La prueba: el combo box sobre React Aria

La condición era no cambiar las propiedades del componente, para que el código de las páginas se quede como está: `<ComboBox value={...} onChange={...} />`. La condición se cumplió, aunque el comportamiento no es idéntico, como muestra la sección siguiente. El archivo pasó de 282 a 218 líneas, y `npm run check` pasa.

La ganancia en líneas es modesta, porque una parte del contrato sigue siendo tuya: los chips, los campos ocultos con los códigos, el mensaje "No results.", el reinicio del formulario. La biblioteca se ocupa del teclado, de los atributos de la lista y de la posición.

En el navegador se mantuvieron iguales la elección múltiple, los chips, Retroceso con el campo vacío, los valores que envía el formulario y el reinicio. Para que en el campo se quede un texto que no coincide con ninguna opción hizo falta la propiedad `allowsCustomValue`.

## Qué cambia

Las diferencias importan más que las semejanzas, porque los tipos no las señalan.

**Intro después de escribir.** En el componente del libro la primera opción ya está resaltada, e Intro la elige. En la prueba, si escribes `fr` y pulsas Intro, no se elige nada: primero hace falta la flecha abajo. La historia `KeyboardChoice`, ejecutada en Storybook, lo muestra: en el campo se queda `fr` y el valor está vacío. `npm run check` sale en verde igualmente, porque compila las historias pero no las ejecuta.

**El resto de la página.** Con la lista abierta, la biblioteca pone `aria-hidden` en el resto de la página, incluidos la etiqueta y el texto de ayuda del componente. El componente escrito a mano no lo hace. El efecto con un lector de pantalla no se probó.

**El peso.** En la aplicación de ejemplo, el archivo JavaScript compartido pasa de 75,98 a 135,33 kB comprimidos (gzip). El primer componente paga también el núcleo de la biblioteca.

## Temas y marcas: el portal

Un **portal** es un elemento que React dibuja en un punto del documento distinto del del componente. Si no le dices otra cosa, la biblioteca pone la lista al final de `<body>`: fuera del contenedor que lleva `data-theme` y `data-brand`. En la prueba, dentro de un recuadro con el tema oscuro, la lista aparecía blanca.

Es el caso de la regla 13: un portal se añade solo después de preguntar. La solución probada devuelve la lista al interior del componente:

```tsx
const container = useRef<HTMLDivElement | null>(null);

<div className="combo-box" ref={container}>
  <UNSAFE_PortalProvider getContainer={() => container.current}>
    <Popover
      containerPadding={0}
      offset={4}
      shouldFlip={false}
      style={{ width: 'var(--trigger-width)' }}
    >
      {/* list */}
    </Popover>
  </UNSAFE_PortalProvider>
</div>
```

`containerPadding={0}` evita que la lista se desplace respecto al campo. `shouldFlip={false}` la mantiene siempre debajo, como en el capítulo 4. El prefijo `UNSAFE_` es el nombre que la biblioteca da a la función: revisa la documentación en cada actualización.

El ancho está en `style` y no en el CSS del componente. `--trigger-width` es una variable de la biblioteca, no un token, y en el CSS haría fallar `npm run check:tokens`.

## Fechas y formatos

Los componentes de fecha de React Aria formatean según el idioma o la región de su `I18nProvider`. El sistema de diseño mantiene separados el idioma de los textos y el formato que elige el usuario (regla 17). La combinación no se probó: antes de adoptar un selector de fechas, comprueba que respete las preferencias del usuario.

## Antes de adoptarla

- [ ] Tienes la lista de los componentes que necesitas, y la biblioteca los cubre.
- [ ] La dependencia está aprobada y la versión está escrita en `package.json`.
- [ ] Las propiedades públicas del componente no cambian.
- [ ] Las historias con la función `play` se han ejecutado, no solo compilado.
- [ ] Has probado el tema oscuro y las marcas con la lista abierta.
- [ ] Has probado el componente con un lector de pantalla.
- [ ] El README del componente describe las diferencias de comportamiento.

## Qué no te dice la prueba

Es una sola prueba, sobre un solo componente y un solo navegador. No se probaron los lectores de pantalla, los dispositivos táctiles, la elección con el ratón ni las marcas anidadas. De las historias, se ejecutó una: `KeyboardChoice`.

## Fuentes

- **React Aria Components, ComboBox** (Adobe): `https://react-aria.adobe.com/ComboBox`.
- **React Aria, PortalProvider** (Adobe): `https://react-aria.adobe.com/PortalProvider`.
- **React Aria 1.16.0**, combo box de selección múltiple: `https://react-aria.adobe.com/releases/v1-16-0`.
- **Radix UI**, paquete y componentes incluidos: `https://www.npmjs.com/package/radix-ui`.
- **Base UI, Combobox**: `https://base-ui.com/react/components/combobox`.
