// File di prova per il compilatore: ogni riga marcata qui sotto deve dare un errore di tipo.
// Se una riga smettesse di dare errore, npm run typecheck fallirebbe per l'@ts-expect-error inutile.
import { Button, ComboBox } from '../src';

export function Errori() {
  return (
    <>
      {/* @ts-expect-error: "tertiary" non è una variante del design system */}
      <Button variant="tertiary">Salva</Button>

      {/* @ts-expect-error: senza testo visibile serve aria-label */}
      <Button iconOnly>×</Button>

      {/* @ts-expect-error: in modalità singola il valore è una stringa o null, non una lista */}
      <ComboBox label="Paese" name="paese" options={[]} value={['it']} onChange={() => {}} />
    </>
  );
}
