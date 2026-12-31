import { useEffect, useId, useRef, useState, type KeyboardEvent, type ReactNode, type Ref } from 'react';
import '../../components/input/input.css';
import '../../components/combo-box/combo-box.css';

export type ComboOption = { value: string; label: string };

// Single and multiple mode are two different types: in multiple mode the value is a list,
// in single mode it is one choice or null. Passing the list to a single combo box does not compile.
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
  // The ref reaches the text field: the page can move the focus there after an error
  ref?: Ref<HTMLInputElement>;
} & (SingleProps | MultipleProps);

function labelOf(options: ComboOption[], value: string | null) {
  return options.find((o) => o.value === value)?.label ?? '';
}

export function ComboBox(props: ComboBoxProps) {
  const { label, name, options, hint, error, ref, emptyMessage = 'No results.' } = props;
  const id = useId();
  const listId = `${id}-list`;
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const single = props.multiple !== true;
  const singleValue = props.multiple === true ? null : props.value;

  // In single mode the field text starts from the label of the received value
  const [query, setQuery] = useState(() => labelOf(options, singleValue));
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  // The text field has two refs: the page's (ref) and the internal one,
  // which is used to reach the form and listen for its reset
  const inputRef = useRef<HTMLInputElement | null>(null);
  function setInputRef(node: HTMLInputElement | null) {
    inputRef.current = node;
    if (typeof ref === 'function') ref(node);
    else if (ref) ref.current = node;
  }

  // The value can change from outside, for example with Cancel: the text follows it.
  // If the value becomes null because the user typed something else, the text stays the user's.
  const [shownValue, setShownValue] = useState(singleValue);
  if (single && singleValue !== shownValue) {
    setShownValue(singleValue);
    if (singleValue !== null) setQuery(labelOf(options, singleValue));
    else if (query === labelOf(options, shownValue)) setQuery('');
  }

  // In multiple mode the choices stay in the list, with aria-selected: Enter removes them
  const q = query.trim().toLowerCase();
  const visible = options.filter((o) => o.label.toLowerCase().includes(q));
  const picked = props.multiple === true ? props.value : [];

  // The id of an option follows its position in the full list, not in the filtered one
  const optionId = (o: ComboOption) => `${id}-option-${options.indexOf(o)}`;
  const activeId = open && visible[active] ? optionId(visible[active]) : undefined;
  // With a text that matches nothing, the message stays even after blur: if it disappeared, the buttons
  // below the field would move right while they are being pressed
  const showEmpty = visible.length === 0 && (open || q !== '');

  const describedBy = [hint ? hintId : null, error ? errorId : null].filter(Boolean).join(' ') || undefined;

  function close() {
    setOpen(false);
    setActive(-1);
  }

  function choose(option: ComboOption) {
    if (props.multiple === true) {
      // Enter adds or removes the choice; the list stays open and the highlight stays on the item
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
          event.preventDefault(); // Enter chooses, it does not submit the form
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

  // Cancel is a form reset. Controlled fields do not return to their initial state by themselves,
  // so the component listens for the reset of its form and clears the text and the choice.
  // The listener is attached again on every render, so it always reads the current values.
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
          // The typed text has no name: the form receives the values, from the hidden fields
          value={query}
          onChange={(e) => {
            const text = e.target.value;
            setQuery(text);
            setOpen(true);
            setActive(0);
            // In single mode, if the text is no longer the label of the choice, the choice no longer applies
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
          // mousedown does not take the focus away from the field: the choice arrives before the blur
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
                // Hovering highlights the option, like the arrow keys (chapter 4)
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

        {/* Status region always present: the text changes, and the screen reader announces it */}
        <p className="combo-box__empty" role="status">
          {showEmpty ? emptyMessage : ''}
        </p>

        {props.multiple === true && (
          <ul className="combo-box__chips" aria-label={`${label} selected`}>
            {options
              .filter((o) => picked.includes(o.value))
              .map((o) => (
                <li key={o.value} className="combo-box__chip">
                  {o.label}
                  <button
                    type="button"
                    className="combo-box__chip-remove"
                    aria-label={`Remove ${o.label}`}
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
