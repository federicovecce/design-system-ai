/*
 * Comportamento della combo box: filtra i suggerimenti mentre si scrive
 * e li percorre con la tastiera. Nessuna dipendenza esterna.
 *
 * Modalità singola (predefinita): Invio sceglie e chiude l'elenco.
 * Modalità multipla (data-multiple sul contenitore): Invio aggiunge o toglie
 * la scelta e l'elenco resta aperto; le scelte compaiono come chip, e per ognuna
 * c'è un campo nascosto con il nome del campo, così il form le invia tutte.
 *
 * Tastiera:
 *   freccia giù       apre l'elenco se è chiuso, poi evidenzia l'opzione successiva
 *   freccia su        apre l'elenco se è chiuso (evidenzia l'ultima), poi la precedente
 *   Invio             sceglie (o toglie) l'opzione evidenziata
 *   Esc               chiude l'elenco senza scegliere
 *   Tab               esce dal campo e chiude l'elenco, senza scegliere
 *   Backspace         a campo vuoto, nella modalità multipla, toglie l'ultimo chip
 *
 * Mouse: il passaggio su un'opzione la evidenzia, come le frecce; il clic la sceglie.
 *
 * Validazione all'invio del form: il valore deve corrispondere a un'opzione
 * (modalità singola) o esserci almeno una scelta (multipla, se il campo ha
 * data-required). In caso di errore mostra il messaggio .field__message--error
 * del campo, mette aria-invalid e porta il focus sul campo. L'errore si toglie
 * appena l'utente fa una scelta valida.
 *
 * Non gestiti: Home e Fine, Alt + frecce, ricerca per prima lettera.
 */
(function () {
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

    // Nella modalità multipla il nome passa ai campi nascosti: il testo scritto serve solo a filtrare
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

    // Il messaggio è una regione role="status" sempre presente: si riempie e si svuota,
    // così lo screen reader annuncia il cambio di testo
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
        // Con il mouse l'opzione è già sotto il puntatore: niente scorrimento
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

    // Errore: si mostra all'invio, si toglie appena il valore diventa valido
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

    // Le chip si costruiscono con textContent, non con innerHTML: il testo non viene interpretato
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
        remove.setAttribute('aria-label', 'Rimuovi ' + label);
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
        // L'evidenziazione resta sulla voce appena scelta: un secondo Invio la toglie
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

    // mousedown invece di click: il campo non perde il focus prima della scelta
    list.addEventListener('mousedown', function (e) {
      var option = e.target.closest('[role="option"]');
      if (option) {
        e.preventDefault();
        choose(option);
      }
    });

    // Il passaggio del mouse evidenzia l'opzione, come le frecce
    list.addEventListener('mousemove', function (e) {
      var option = e.target.closest('[role="option"]');
      if (!option) return;
      var index = visibleOptions().indexOf(option);
      if (index >= 0 && index !== active) setActive(index, true);
    });

    // Quando il focus lascia la combo box (Tab, clic altrove), l'elenco si chiude
    box.addEventListener('focusout', function (e) {
      if (!box.contains(e.relatedTarget)) close();
    });

    document.addEventListener('click', function (e) {
      if (!box.contains(e.target)) close();
    });

    // Validazione all'invio del form che contiene la combo box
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

    // Stato iniziale: le opzioni già scelte compaiono come chip, l'errore è nascosto
    options.forEach(function (o) {
      o.classList.toggle('combo-box__option--selected', o.getAttribute('aria-selected') === 'true');
    });
    renderChips();
    updateEmpty();
    if (error && input.getAttribute('aria-invalid') !== 'true') error.hidden = true;
  });
})();
