/*
 * Comportamento della combo box: filtra i suggerimenti mentre si scrive
 * e li percorre con la tastiera. Nessuna dipendenza esterna.
 *
 * Tastiera:
 *   freccia giù / su  sposta l'evidenziazione tra le opzioni visibili
 *   Invio             sceglie l'opzione evidenziata
 *   Esc               chiude l'elenco, senza cambiare il valore
 */
(function () {
  document.querySelectorAll('.combo-box').forEach(function (box) {
    var input = box.querySelector('.combo-box__input');
    var list = box.querySelector('.combo-box__list');
    var options = Array.prototype.slice.call(list.querySelectorAll('[role="option"]'));
    var active = -1;

    function visibleOptions() {
      return options.filter(function (o) { return !o.hidden; });
    }

    function open() {
      list.hidden = false;
      input.setAttribute('aria-expanded', 'true');
    }

    function close() {
      list.hidden = true;
      input.setAttribute('aria-expanded', 'false');
      setActive(-1);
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

    function choose(option) {
      input.value = option.textContent;
      options.forEach(function (o) {
        o.setAttribute('aria-selected', o === option ? 'true' : 'false');
      });
      close();
    }

    input.addEventListener('input', function () {
      var query = input.value.trim().toLowerCase();
      options.forEach(function (o) {
        o.hidden = query !== '' && o.textContent.toLowerCase().indexOf(query) === -1;
      });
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
  });
})();
