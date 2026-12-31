/*
 * Behavior of the combo box: it filters the suggestions while the user types
 * and moves through them with the keyboard. No external dependencies.
 *
 * Single mode (default): Enter chooses and closes the list.
 * Multiple mode (data-multiple on the container): Enter adds or removes
 * the choice and the list stays open; the choices appear as chips, and for each one
 * there is a hidden field with the field's name, so the form sends them all.
 *
 * Keyboard:
 *   down arrow        opens the list if it is closed, then highlights the next option
 *   up arrow          opens the list if it is closed (highlights the last one), then the previous one
 *   Enter             chooses (or removes) the highlighted option
 *   Esc               closes the list without choosing
 *   Tab               leaves the field and closes the list, without choosing
 *   Backspace         on an empty field, in multiple mode, removes the last chip
 *
 * Mouse: hovering an option highlights it, like the arrow keys; clicking chooses it.
 *
 * Validation on form submit: the value must match an option
 * (single mode) or there must be at least one choice (multiple, if the field has
 * data-required). On error it shows the field's .field__message--error message,
 * sets aria-invalid and moves the focus to the field. The error goes away
 * as soon as the user makes a valid choice.
 *
 * Not handled: Home and End, Alt + arrows, first-letter search.
 */(function () {
  document.querySelectorAll('.combo-box').forEach(function (box) {
    var input = box.querySelector('.combo-box__input');
    var list = box.querySelector('.combo-box__list');
    var empty = box.querySelector('.combo-box__empty');
    var chips = box.querySelector('.combo-box__chips');
    var field = box.closest('.field');
    var error = field ? field.querySelector('.field__message--error') : null;
    var multiple = box.hasAttribute('data-multiple');
    var required = box.hasAttribute('data-required');
    var options = Array.prototype.slice.call(list.querySelectorAll('[role="option"]'));
    var active = -1;

    // In multiple mode the name goes to the hidden fields: the typed text is only used for filtering
    var name = input.getAttribute('name');
    if (multiple && name) input.removeAttribute('name');

    function visibleOptions() {
      return options.filter(function (o) { return !o.hidden; });
    }

    function selectedOptions() {
      return options.filter(function (o) { return o.getAttribute('aria-selected') === 'true'; });
    }

    function isOpen() {
      return !list.hidden;
    }

    function open() {
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
      updateEmpty();
    }

    function close() {
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      setActive(-1);
      updateEmpty();
    }

    // The message is a role="status" region that is always present: it is filled and emptied,
    // so the screen reader announces the change of text
    function updateEmpty() {
      if (!empty) return;
      var noResults = isOpen() && visibleOptions().length === 0;
      var text = noResults ? empty.getAttribute('data-message') : '';
      if (empty.textContent !== text) empty.textContent = text;
    }

    function setActive(index, fromMouse) {
      var visible = visibleOptions();
      active = index;
      options.forEach(function (o) {
        o.classList.toggle('combo-box__option--active', o === visible[index]);
      });
      if (index >= 0 && visible[index]) {
        input.setAttribute('aria-activedescendant', visible[index].id);
        // With the mouse the option is already under the pointer: no scrolling
        if (!fromMouse) visible[index].scrollIntoView({ block: 'nearest' });
      } else {
        input.removeAttribute('aria-activedescendant');
      }
    }

    function filter(query) {
      var q = query.trim().toLowerCase();
      options.forEach(function (o) {
        o.hidden = q !== '' && o.textContent.toLowerCase().indexOf(q) === -1;
      });
      updateEmpty();
    }

    function setSelected(option, selected) {
      option.setAttribute('aria-selected', selected ? 'true' : 'false');
      option.classList.toggle('combo-box__option--selected', selected);
    }

    // Error: shown on submit, removed as soon as the value becomes valid
    function setError(on) {
      if (!error) return;
      error.hidden = !on;
      var ids = (input.getAttribute('aria-describedby') || '').split(/\s+/).filter(Boolean);
      ids = ids.filter(function (id) { return id !== error.id; });
      if (on) ids.push(error.id);
      if (ids.length) input.setAttribute('aria-describedby', ids.join(' '));
      else input.removeAttribute('aria-describedby');
      if (on) input.setAttribute('aria-invalid', 'true');
      else input.removeAttribute('aria-invalid');
    }

    function isValid() {
      if (multiple) return !required || selectedOptions().length > 0;
      var value = input.value.trim().toLowerCase();
      if (value === '') return !required;
      return options.some(function (o) { return o.textContent.trim().toLowerCase() === value; });
    }

    // The chips are built with textContent, not innerHTML: the text is not interpreted
    function renderChips() {
      if (!chips) return;
      chips.textContent = '';
      selectedOptions().forEach(function (o) {
        var label = o.textContent.trim();
        var li = document.createElement('li');
        li.className = 'combo-box__chip';
        li.appendChild(document.createTextNode(label));
        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'combo-box__chip-remove';
        remove.setAttribute('aria-label', 'Remove ' + label);
        remove.textContent = '×';
        remove.addEventListener('click', function () {
          setSelected(o, false);
          renderChips();
          input.focus();
        });
        li.appendChild(remove);
        if (name) {
          var hidden = document.createElement('input');
          hidden.type = 'hidden';
          hidden.name = name;
          hidden.value = label;
          li.appendChild(hidden);
        }
        chips.appendChild(li);
      });
    }

    function choose(option) {
      if (multiple) {
        setSelected(option, option.getAttribute('aria-selected') !== 'true');
        renderChips();
        input.value = '';
        filter('');
        // The highlight stays on the item just chosen: a second Enter removes it
        setActive(visibleOptions().indexOf(option));
      } else {
        options.forEach(function (o) { setSelected(o, o === option); });
        input.value = option.textContent.trim();
        close();
      }
      if (isValid()) setError(false);
    }

    input.addEventListener('input', function () {
      filter(input.value);
      open();
      setActive(-1);
    });

    input.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (!isOpen()) open();
        setActive(Math.min(active + 1, visibleOptions().length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        if (!isOpen()) {
          open();
          setActive(visibleOptions().length - 1);
        } else {
          setActive(Math.max(active - 1, 0));
        }
      } else if (e.key === 'Enter') {
        var visible = visibleOptions();
        if (isOpen() && active >= 0 && visible[active]) {
          e.preventDefault();
          choose(visible[active]);
        }
      } else if (e.key === 'Escape') {
        if (isOpen()) {
          e.preventDefault();
          close();
        }
      } else if (e.key === 'Tab') {
        close();
      } else if (e.key === 'Backspace' && multiple && input.value === '') {
        var selected = selectedOptions();
        if (selected.length) {
          setSelected(selected[selected.length - 1], false);
          renderChips();
        }
      }
    });

    // mousedown instead of click: the field does not lose the focus before the choice
    list.addEventListener('mousedown', function (e) {
      var option = e.target.closest('[role="option"]');
      if (option) {
        e.preventDefault();
        choose(option);
      }
    });

    // Hovering highlights the option, like the arrow keys
    list.addEventListener('mousemove', function (e) {
      var option = e.target.closest('[role="option"]');
      if (!option) return;
      var index = visibleOptions().indexOf(option);
      if (index >= 0 && index !== active) setActive(index, true);
    });

    // When the focus leaves the combo box (Tab, click elsewhere), the list closes
    box.addEventListener('focusout', function (e) {
      if (!box.contains(e.relatedTarget)) close();
    });

    document.addEventListener('click', function (e) {
      if (!box.contains(e.target)) close();
    });

    // Validation on submit of the form that contains the combo box
    var form = input.form || box.closest('form');
    if (form) {
      form.addEventListener('submit', function (e) {
        if (!isValid()) {
          e.preventDefault();
          setError(true);
          input.focus();
        }
      });
    }

    // Initial state: the options already chosen appear as chips, the error is hidden
    options.forEach(function (o) {
      o.classList.toggle('combo-box__option--selected', o.getAttribute('aria-selected') === 'true');
    });
    renderChips();
    updateEmpty();
    if (error && input.getAttribute('aria-invalid') !== 'true') error.hidden = true;
  });
})();
