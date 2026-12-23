import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import '../../components/input/input.css';
import '../../components/combo-box/combo-box.css';

export type ComboOption = { value: string; label: string };

// Modalità singola e multipla sono due tipi diversi: in multipla il valore è una lista,
// in singola è una scelta o null. Passare la lista a una combo singola non compila.
type SingleProps = {
  multiple?: false;
  value: string | null;
  onChange: (value: string | null) => void;
};

type MultipleProps = {
  multiple: true;
  value: string[];
  onChange: (values: string[]) => void;
};

type ComboBoxProps = {
  label: string;
  name: string;
  options: ComboOption[];
  hint?: ReactNode;
  error?: string;
  required?: boolean;
  emptyMessage?: string;
  // Il ref arriva al campo di testo: la pagina può portarci il focus dopo un errore
  ref?: Ref<HTMLInputElement>;
} & (SingleProps | MultipleProps);

function labelOf(options: ComboOption[], value: string | null) {
  return options.find((o) => o.value === value)?.label ?? '';
}

export function ComboBox(props: ComboBoxProps) {
  const { label, name, options, hint, error, ref, emptyMessage = 'Nessun risultato.' } = props;
  const id = useId();
  const listId = `${id}-elenco`;
  const hintId = `${id}-aiuto`;
  const errorId = `${id}-errore`;
  const single = props.multiple !== true;
  const singleValue = props.multiple === true ? null : props.value;

  // In singola il testo del campo parte dall'etichetta del valore ricevuto
  const [query, setQuery] = useState(() => labelOf(options, singleValue));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  // Il campo di testo ha due riferimenti: quello della pagina (ref) e quello interno,
  // che serve a raggiungere il form per ascoltarne il reset
  const inputRef = useRef<HTMLInputElement | null>(null);
  function setInputRef(node: HTMLInputElement | null) {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }

  // Il valore può cambiare da fuori, per esempio con Annulla: il testo lo segue.
  // Se il valore diventa null perché l'utente ha scritto altro, il testo resta il suo.
  const [shownValue, setShownValue] = useState(singleValue);
  if (single && singleValue !== shownValue) {
    setShownValue(singleValue);
    if (singleValue !== null) setQuery(labelOf(options, singleValue));
    else if (query === labelOf(options, shownValue)) setQuery('');
  }

  // Nella modalità multipla le scelte restano nell'elenco, con aria-selected: Invio le toglie
  const q = query.trim().toLowerCase();
  const visible = options.filter((o) => o.label.toLowerCase().includes(q));
  const picked = props.multiple === true ? props.value : [];

  // L'id di un'opzione segue la sua posizione nell'elenco completo, non in quello filtrato
  const optionId = (o: ComboOption) => `${id}-opzione-${options.indexOf(o)}`;
  const activeId = open && visible[active] ? optionId(visible[active]) : undefined;
  // Con un testo che non trova nulla il messaggio resta anche dopo il blur: se sparisse, i pulsanti
  // sotto il campo si sposterebbero proprio mentre li si preme
  const showEmpty = visible.length === 0 && (open || q !== '');

  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function choose(option: ComboOption) {
    if (props.multiple === true) {
      // Invio aggiunge o toglie la scelta; l'elenco resta aperto e l'evidenziazione resta sulla voce
      const next = props.value.includes(option.value)
        ? props.value.filter((v) => v !== option.value)
        : [...props.value, option.value];
      props.onChange(next);
      return;
    }
    props.onChange(option.value);
    setShownValue(option.value);
    setQuery(option.label);
    close();
  }

  function onKeyDown(event: KeyboardEvent<HTMLInputElement>) {
    switch (event.key) {
      case 'ArrowDown':
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActive(0);
        } else {
          setActive((a) => Math.min(a + 1, visible.length - 1));
        }
        break;
      case 'ArrowUp':
        event.preventDefault();
        if (!open) {
          setOpen(true);
          setActive(visible.length - 1);
        } else {
          setActive((a) => Math.max(a - 1, 0));
        }
        break;
      case 'Enter':
        if (open && visible[active]) {
          event.preventDefault(); // Invio sceglie, non invia il form
          choose(visible[active]);
        }
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          close();
        }
        break;
      case 'Tab':
        close();
        break;
      case 'Backspace':
        if (props.multiple === true && query === '' && props.value.length > 0) {
          props.onChange(props.value.slice(0, -1));
        }
        break;
    }
  }

  // Annulla è un reset del form. I campi controllati non si riportano da soli allo stato iniziale,
  // quindi il componente ascolta il reset del suo form e svuota il testo e la scelta.
  // Il listener si riaggancia a ogni render, così legge sempre i valori correnti.
  useEffect(() => {
    const form = inputRef.current?.form;
    if (!form) return;
    function onReset() {
      setQuery('');
      close();
      if (props.multiple === true) {
        if (props.value.length > 0) props.onChange([]);
      } else if (props.value !== null) {
        props.onChange(null);
      }
    }
    form.addEventListener('reset', onReset);
    return () => form.removeEventListener('reset', onReset);
  });

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="combo-box">
        <input
          ref={setInputRef}
          id={id}
          className="input combo-box__input"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={activeId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          aria-required={props.required || undefined}
          // Il testo digitato non ha nome: al form arrivano i valori, dai campi nascosti
          value={query}
          onChange={(e) => {
            const text = e.target.value;
            setQuery(text);
            setOpen(true);
            setActive(0);
            // In singola, se il testo non è più l'etichetta della scelta, la scelta non vale più
            if (props.multiple !== true && props.value !== null && labelOf(options, props.value) !== text) {
              props.onChange(null);
            }
          }}
          onBlur={close}
          onKeyDown={onKeyDown}
        />
        {props.multiple === true ? (
          props.value.map((v) => <input key={v} type="hidden" name={name} value={v} />)
        ) : (
          <input type="hidden" name={name} value={props.value ?? ''} />
        )}

        <ul
          id={listId}
          className="combo-box__list"
          role="listbox"
          aria-label={label}
          aria-multiselectable={props.multiple === true || undefined}
          hidden={!open}
          // mousedown non toglie il focus dal campo: la scelta arriva prima del blur
          onMouseDown={(e) => e.preventDefault()}
        >
          {visible.map((o, i) => {
            const selected = props.multiple === true ? picked.includes(o.value) : props.value === o.value;
            return (
              <li
                key={o.value}
                id={optionId(o)}
                role="option"
                aria-selected={selected}
                className={[
                  'combo-box__option',
                  i === active ? 'combo-box__option--active' : '',
                  selected ? 'combo-box__option--selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                // Il passaggio del mouse evidenzia l'opzione, come le frecce (capitolo 4)
                onMouseMove={() => {
                  if (i !== active) setActive(i);
                }}
                onClick={() => {
                  setActive(i);
                  choose(o);
                }}
              >
                {o.label}
              </li>
            );
          })}
        </ul>

        {/* Regione di stato sempre presente: il testo cambia, e lo screen reader lo annuncia */}
        <p className="combo-box__empty" role="status">
          {showEmpty ? emptyMessage : ''}
        </p>

        {props.multiple === true && (
          <ul className="combo-box__chips" aria-label={`${label} scelte`}>
            {options
              .filter((o) => picked.includes(o.value))
              .map((o) => (
                <li key={o.value} className="combo-box__chip">
                  {o.label}
                  <button
                    type="button"
                    className="combo-box__chip-remove"
                    aria-label={`Rimuovi ${o.label}`}
                    onClick={() => choose(o)}
                  >
                    ×
                  </button>
                </li>
              ))}
          </ul>
        )}
      </div>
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
