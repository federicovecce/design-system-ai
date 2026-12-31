import { useEffect, useRef, type ComponentPropsWithRef } from 'react';
import '../../components/checkbox/checkbox.css';

// The native field is an input type="checkbox": Tab, Space and screen reader output come from the browser.
export type CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'children'> & {
  // Visible text: the checkbox always has a label that can be read
  label: string;
  // "Some choices yes, others no" state, for the header of a group. It is not an HTML attribute:
  // it must be set on the native field, so the effect below does it.
  indeterminate?: boolean;
};

export function Checkbox({ label, indeterminate = false, ref, className, ...rest }: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  // The page's ref and the internal one point to the same field
  function setInputRef(node: HTMLInputElement | null) {
    inputRef.current = node;
    if (typeof ref === 'function') (ref as (n: HTMLInputElement | null) => void)(node);
    else if (ref) (ref as { current: HTMLInputElement | null }).current = node;
  }

  useEffect(() => {
    if (inputRef.current) inputRef.current.indeterminate = indeterminate;
  }, [indeterminate]);

  return (
    <label className={['checkbox', className].filter(Boolean).join(' ')}>
      <input {...rest} ref={setInputRef} type="checkbox" className="checkbox__input" />
      <span className="checkbox__box" aria-hidden="true" />
      <span className="checkbox__text">{label}</span>
    </label>
  );
}
