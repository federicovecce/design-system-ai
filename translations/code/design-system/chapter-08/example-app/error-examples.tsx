// Test file for the compiler: every line marked below must produce a type error.
// If a line stopped producing an error, npm run typecheck would fail because of the unused @ts-expect-error.
import { Button, ComboBox } from '../src';

export function Errors() {
  return (
    <>
      {/* @ts-expect-error: "tertiary" is not a variant of the design system */}
      <Button variant="tertiary">Save</Button>

      {/* @ts-expect-error: without visible text, aria-label is required */}
      <Button iconOnly>×</Button>

      {/* @ts-expect-error: in single mode the value is a string or null, not a list */}
      <ComboBox label="Country" name="country" options={[]} value={['it']} onChange={() => {}} />
    </>
  );
}
