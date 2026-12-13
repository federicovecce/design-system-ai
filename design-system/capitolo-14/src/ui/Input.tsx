import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import '../../components/input/input.css';

// ComponentPropsWithRef include ref: la pagina può portare il focus sul campo dopo un errore
type InputProps = ComponentPropsWithRef<'input'> & {
  label: string;
  hint?: ReactNode;
  error?: string;
};

// Etichetta, testo di aiuto e messaggio di errore collegati automaticamente:
// l'id nasce da useId, aria-describedby e aria-invalid seguono l'errore.
export function Input({ label, hint, error, id, ...rest }: InputProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const hintId = `${inputId}-aiuto`;
  const errorId = `${inputId}-errore`;

  const describedBy =
    [rest['aria-describedby'], hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  return (
    <div className="field">
      <label className="field__label" htmlFor={inputId}>
        {label}
      </label>
      <input
        {...rest}
        id={inputId}
        className={['input', rest.className].filter(Boolean).join(' ')}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy}
      />
      {hint && (
        <p className="field__message" id={hintId}>
          {hint}
        </p>
      )}
      {error && (
        <p className="field__message field__message--error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
