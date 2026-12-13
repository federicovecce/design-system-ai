import { useId, useState, type KeyboardEvent } from 'react';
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
  error?: string;
  required?: boolean;
  emptyMessage?: string;
} & (SingleProps | MultipleProps);

export function ComboBox(props: ComboBoxProps) {
  const { label, name, options, error, emptyMessage = 'Nessun risultato.' } = props;
  const id = useId();
  const listId = `${id}-elenco`;
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  // Nella modalità multipla le scelte già fatte non si ripropongono
  const q = query.trim().toLowerCase();
  const picked = props.multiple === true ? props.value : [];
  const visible = options.filter((o) => o.label.toLowerCase().includes(q) && !picked.includes(o.value));

  const selectedLabels = options.filter((o) => picked.includes(o.value));
  const activeId = active >= 0 && visible[active] ? `${id}-opzione-${active}` : undefined;
  const showEmpty = open && visible.length === 0;

  function choose(option: ComboOption) {
    if (props.multiple) {
      const next = props.value.includes(option.value)
        ? props.value.filter((v) => v !== option.value)
        : [...props.value, option.value];
      props.onChange(next);
      setQuery('');
      setActive(-1);
      return;
    }
    props.onChange(option.value);
    setQuery(option.label);
    setOpen(false);
    setActive(-1);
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
        if (open && active >= 0 && visible[active]) {
          event.preventDefault(); // Invio sceglie, non invia il form
          choose(visible[active]);
        }
        break;
      case 'Escape':
        if (open) {
          event.preventDefault();
          setOpen(false);
          setActive(-1);
        }
        break;
      case 'Tab':
        setOpen(false);
        setActive(-1);
        break;
      case 'Backspace':
        if (props.multiple === true && query === '' && props.value.length > 0) {
          props.onChange(props.value.slice(0, -1));
        }
        break;
    }
  }

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <div className="combo-box">
        <input
          id={id}
          className="input combo-box__input"
          role="combobox"
          autoComplete="off"
          aria-autocomplete="list"
          aria-expanded={open}
          aria-controls={listId}
          aria-activedescendant={activeId}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-errore` : undefined}
          aria-required={props.required || undefined}
          // Nella modalità multipla il nome va ai campi nascosti, non al testo digitato
          name={props.multiple === true ? undefined : name}
          value={query}
          onChange={(e) => {
            const text = e.target.value;
            setQuery(text);
            setOpen(true);
            setActive(0);
            // In singola, se il testo non è più l'etichetta della scelta, la scelta non vale più
            if (props.multiple !== true) {
              const chosen = options.find((o) => o.value === props.value);
              if (props.value !== null && chosen?.label !== text) props.onChange(null);
            }
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => {
            setOpen(false);
            setActive(-1);
          }}
          onKeyDown={onKeyDown}
        />
        {props.multiple === true &&
          props.value.map((v) => <input key={v} type="hidden" name={name} value={v} />)}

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
            const selected = props.multiple === true ? props.value.includes(o.value) : props.value === o.value;
            const isActive = i === active;
            return (
              <li
                key={o.value}
                id={`${id}-opzione-${i}`}
                role="option"
                aria-selected={selected}
                className={[
                  'combo-box__option',
                  isActive ? 'combo-box__option--active' : '',
                  selected ? 'combo-box__option--selected' : '',
                ]
                  .filter(Boolean)
                  .join(' ')}
                onClick={() => choose(o)}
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
            {selectedLabels.map((o) => (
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
      {error && (
        <p className="field__message field__message--error" id={`${id}-errore`}>
          {error}
        </p>
      )}
    </div>
  );
}
