<!--
Niveau: Experte
Status: übersetzt aus der italienischen Erstausgabe (Tag it-1.0)
-->
# Anhang F: eine Verhaltensbibliothek einführen

**Niveau: Experte.** Am Ende weißt du, wie du entscheidest, ob du eine Bibliothek unter eine Komponente des Designsystems legst, und was du vorher prüfen musst.

Kapitel 8 schreibt die Combobox von Hand, um den Vertrag zu zeigen, und sagt, dass in einem echten Projekt oft eine Verhaltensbibliothek die richtige Wahl ist. Hier wird diese Wahl auf die Probe gestellt: Die Combobox der Version aus Kapitel 15 wurde in einer Arbeitskopie auf Basis von React Aria neu geschrieben. Das Repository des Buchs verwendet die Bibliothek nicht.

## Was eine Verhaltensbibliothek tut

Eine **Verhaltensbibliothek** gibt den Komponenten Tastaturbedienung, Fokusverwaltung, ARIA-Attribute und die Positionierung von Listen, ohne einen Stil vorzugeben. Farben, Abstände und Klassen bleiben die des Designsystems.

Sie lohnt sich, wenn die Komponente schwierig ist: Combobox, Datumsauswahl, Menü, Dialog. Für einen Button oder eine Card braucht man sie nicht.

## Welche Bibliothek

| Bibliothek | Combobox | Hinweis |
| --- | --- | --- |
| React Aria Components | ja, auch mit Mehrfachauswahl | im Versuch verwendet, Version 1.23.0 |
| Base UI | ja | nicht ausprobiert |
| Radix Primitives | nein | `radix-ui` 1.9.1 hat keine |

*Tabelle F.1: drei Bibliotheken ohne Stil, bezogen auf die Combobox (Dezember 2026).*

Die Tabelle beantwortet eine einzige Frage. Bevor du wählst, liste die Komponenten auf, die du in den nächsten Monaten brauchst, und prüfe, welche davon jede Bibliothek hat. Eine reicht: Zwei Verhaltensbibliotheken sind zwei verschiedene Arten, Fokus und Tastatur in derselben Anwendung zu behandeln.

Eine Abhängigkeit hinzuzufügen ist eine Entscheidung, die du mit dem Team triffst (Regel 7 von `CLAUDE.md`).

## Der Versuch: die Combobox auf React Aria

Die Bedingung war, die Eigenschaften der Komponente nicht zu ändern, damit der Code der Seiten bleibt, wie er ist: `<ComboBox value={...} onChange={...} />`. Die Bedingung hat gehalten, auch wenn das Verhalten nicht identisch ist, wie der nächste Abschnitt zeigt. Die Datei ging von 282 auf 218 Zeilen zurück, und `npm run check` läuft durch.

Der Gewinn an Zeilen ist bescheiden, weil ein Teil des Vertrags weiterhin von dir zu schreiben ist: die Chips, die versteckten Felder mit den Codes, die Meldung "No results.", das Zurücksetzen des Formulars. Die Bibliothek übernimmt die Tastatur, die Attribute der Liste und die Positionierung.

Im Browser blieben die Mehrfachauswahl, die Chips, die Rücktaste in einem leeren Feld, die vom Formular gesendeten Werte und das Zurücksetzen gleich. Damit ein Text im Feld bleibt, der zu keinem Eintrag passt, war die Eigenschaft `allowsCustomValue` nötig.

## Was sich ändert

Die Unterschiede zählen mehr als die Gemeinsamkeiten, weil die Typen sie nicht melden.

**Eingabetaste nach dem Tippen.** In der Komponente des Buchs ist der erste Eintrag schon hervorgehoben, und die Eingabetaste wählt ihn. Im Versuch wählt die Eingabetaste nach dem Tippen von `fr` nichts aus: Zuerst braucht es die Pfeiltaste nach unten. Die Story `KeyboardChoice`, in Storybook ausgeführt, zeigt es: `fr` bleibt im Feld, und der Wert ist leer. `npm run check` ist trotzdem grün, weil es die Storys kompiliert, aber nicht ausführt.

**Der Rest der Seite.** Bei geöffneter Liste setzt die Bibliothek `aria-hidden` auf den Rest der Seite, einschließlich der Beschriftung und des Hinweistexts der Komponente. Die von Hand geschriebene Komponente tut das nicht. Die Wirkung mit einem Screenreader wurde nicht getestet.

**Das Gewicht.** In der Beispielanwendung wächst die gemeinsame JavaScript-Datei von 75,98 auf 135,33 kB komprimiert (gzip). Die erste Komponente bezahlt auch den Kern der Bibliothek.

## Themes und Marken: das Portal

Ein **Portal** ist ein Element, das React an einer anderen Stelle des Dokuments darstellt als die Komponente. Wenn du nichts anderes angibst, setzt die Bibliothek die Liste ans Ende von `<body>`: außerhalb des Containers, der `data-theme` und `data-brand` trägt. Im Versuch erschien die Liste in einem Kasten mit dem dunklen Theme weiß.

Das ist der Fall von Regel 13: Ein Portal kommt nur nach Rückfrage hinzu. Die getestete Lösung holt die Liste in die Komponente zurück:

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

`containerPadding={0}` verhindert, dass sich die Liste gegenüber dem Feld verschiebt. `shouldFlip={false}` hält sie immer darunter, wie in Kapitel 4. Das Präfix `UNSAFE_` ist der Name, den die Bibliothek der Funktion gibt: Prüfe die Dokumentation bei jedem Update.

Die Breite steht in `style` und nicht im CSS der Komponente. `--trigger-width` ist eine Variable der Bibliothek, kein Token, und im CSS würde sie `npm run check:tokens` scheitern lassen.

## Datum und Formate

Die Datumskomponenten von React Aria formatieren nach der Sprache oder Region ihres `I18nProvider`. Das Designsystem hält die Sprache der Texte und das vom Benutzer gewählte Format getrennt (Regel 17). Die Kombination wurde nicht getestet: Bevor du eine Datumsauswahl einführst, prüfe, ob sie die Benutzereinstellungen respektiert.

## Vor der Einführung

- [ ] Du hast die Liste der Komponenten, die du brauchst, und die Bibliothek deckt sie ab.
- [ ] Die Abhängigkeit wurde genehmigt, und die Version steht in `package.json`.
- [ ] Die öffentlichen Eigenschaften der Komponente ändern sich nicht.
- [ ] Die Storys mit der `play`-Funktion wurden ausgeführt, nicht nur kompiliert.
- [ ] Du hast das dunkle Theme und die Marken bei geöffneter Liste ausprobiert.
- [ ] Du hast die Komponente mit einem Screenreader ausprobiert.
- [ ] Die README der Komponente beschreibt die Unterschiede im Verhalten.

## Was der Versuch nicht sagt

Es ist ein einziger Versuch, mit einer einzigen Komponente und einem einzigen Browser. Screenreader, Touch-Geräte, die Auswahl mit der Maus und verschachtelte Marken wurden nicht getestet. Von den Storys wurde eine ausgeführt: `KeyboardChoice`.

## Quellen

- **React Aria Components, ComboBox** (Adobe): `https://react-aria.adobe.com/ComboBox`.
- **React Aria, PortalProvider** (Adobe): `https://react-aria.adobe.com/PortalProvider`.
- **React Aria 1.16.0**, Combobox mit Mehrfachauswahl: `https://react-aria.adobe.com/releases/v1-16-0`.
- **Radix UI**, Paket und enthaltene Komponenten: `https://www.npmjs.com/package/radix-ui`.
- **Base UI, Combobox**: `https://base-ui.com/react/components/combobox`.
