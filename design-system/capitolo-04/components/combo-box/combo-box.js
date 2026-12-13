/*
 * Comportamento della combo box: filtra i suggerimenti mentre si scrive
 * e li percorre con la tastiera. Nessuna dipendenza esterna.
 *
 * Modalità singola (predefinita): Invio sceglie e chiude l'elenco.
 * Modalità multipla (data-multiple sul contenitore): Invio aggiunge o toglie
 * la scelta e l'elenco resta aperto; le scelte compaiono come chip.
 *
 * Tastiera:
 *   freccia giù / su  sposta l'evidenziazione tra le opzioni visibili
 *   Invio             sceglie (o toglie) l'opzione evidenziata
 *   Esc               chiude l'elenco, senza cambiare il valore
 *   Backspace         a campo vuoto, nella modalità multipla, toglie l'ultima scelta
 */
(function () {
  document.querySelectorAll('.combo-box').forEach(function (box) {
    var input = box.querySelector('.combo-box__input');
    var list = box.querySelector('.combo-box__list');
    var empty = box.querySelector('.combo-box__empty');
    var chips = box.querySelector('.combo-box__chips');
    var multiple = box.hasAttribute('data-multiple');
    var options = Array.prototype.slice.call(list.querySelectorAll('[role="option"]'));
    var active = -1;

    function visibleOptions() {
      return options.filter(function (o) { return !o.hidden; });
    }

    function selectedOptions() {
      return options.filter(function (o) { return o.getAttribute('aria-selected') === 'true'; });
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

    function updateEmpty() {
      if (empty) empty.hidden = list.hidden || visibleOptions().length > 0;
    }

    function setActive(index) {
      var visible = visibleOptions();
      active = index;
      visible.forEach(function (o, i) {
        o.classList.toggle('combo-box__option--active', i === index);
      });
      if (index >= 0 && visible[index]) {
        input.setAttribute('aria-activedescendant', visible[index].id);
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

    // Le chip si costruiscono con textContent, non con innerHTML: il testo non viene interpretato
    function renderChips() {
      if (!chips) return;
      chips.innerHTML = '';
      selectedOptions().forEach(function (o) {
        var li = document.createElement('li');
        li.className = 'combo-box__chip';
        li.appendChild(document.createTextNode(o.textContent));
        var remove = document.createElement('button');
        remove.type = 'button';
        remove.className = 'combo-box__chip-remove';
        remove.setAttribute('aria-label', 'Rimuovi ' + o.textContent);
        remove.textContent = '×';
        remove.addEventListener('click', function () {
          setSelected(o, false);
          renderChips();
          input.focus();
        });
        li.appendChild(remove);
        chips.appendChild(li);
      });
    }

    function choose(option) {
      if (multiple) {
        setSelected(option, option.getAttribute('aria-selected') !== 'true');
        renderChips();
        input.value = '';
        filter('');
        setActive(-1);
      } else {
        options.forEach(function (o) { setSelected(o, o === option); });
        input.value = option.textContent;
        close();
      }
    }

    input.addEventListener('input', function () {
      filter(input.value);
      open();
      setActive(-1);
    });

    input.addEventListener('keydown', function (e) {
      var visible = visibleOptions();
      if (e.key === 'ArrowDown') {
        e.preventDefault();
        if (list.hidden) open();
        setActive(Math.min(active + 1, visible.length - 1));
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        setActive(Math.max(active - 1, 0));
      } else if (e.key === 'Enter') {
        if (!list.hidden && active >= 0 && visible[active]) {
          e.preventDefault();
          choose(visible[active]);
        }
      } else if (e.key === 'Escape') {
        if (!list.hidden) {
          e.preventDefault();
          close();
        }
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

    document.addEventListener('click', function (e) {
      if (!box.contains(e.target)) close();
    });

    // Stato iniziale: le opzioni già marcate come selezionate compaiono come chip
    renderChips();
  });
})();
