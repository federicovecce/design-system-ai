import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';
import '../../components/input/input.css';

// ComponentPropsWithRef includes ref: the page can move the focus to the field after an error
type InputProps = ComponentPropsWithRef<'input'> & {
  label: string;
  hint?: ReactNode;
  error?: string;
};

// Label, hint text and error message linked automatically:
// the id comes from useId, aria-describedby and aria-invalid follow the error.
export function Input({ label, hint, error, id, ...rest }: InputProps) {
  const generated = useId();
  const inputId = id ?? generated;
  const hintId = `${inputId}-hint`;
  const errorId = `${inputId}-error`;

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
