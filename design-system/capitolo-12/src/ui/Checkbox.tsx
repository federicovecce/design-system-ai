import { useEffect, useRef, type ComponentPropsWithRef } from 'react';
import '../../components/checkbox/checkbox.css';

// Il campo nativo è un input type="checkbox": Tab, Spazio e lettura dello screen reader vengono dal browser.
export type CheckboxProps = Omit<ComponentPropsWithRef<'input'>, 'type' | 'children'> & {
  // Testo visibile: la casella ha sempre un'etichetta che si legge
  label: string;
  // Stato "alcune scelte sì, altre no", per l'intestazione di un gruppo. Non è un attributo HTML:
  // va impostato sul campo nativo, quindi lo fa l'effetto qui sotto.
  indeterminate?: boolean;
};

export function Checkbox({ label, indeterminate = false, ref, className, ...rest }: CheckboxProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);

  // Il ref della pagina e quello interno puntano allo stesso campo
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
