// Schermata delle preferenze. Non carica dati dal server: le scelte stanno nel browser.
// Per questo non ha stato di caricamento né di errore del server; un salvataggio fallito nel
// browser è gestito in PreferenzeProvider (la scelta resta attiva per la visita).
//
// Lingua, formato, orologio e tema hanno poche opzioni: si sceglie con il select nativo con la
// classe input, come dice il pacchetto (components/input/README.md e docs/regole-d-uso.md).
// La combo box, che filtra mentre si scrive, resta solo per il fuso: un elenco lungo.
import { useId } from 'react';
import { ComboBox, fusiDisponibili, lingue, regioni } from '@federicovecce/design-system';
import { useTraduttoreApp } from '../i18n/traduttore';
import { usePreferenze } from '../preferenze/PreferenzeProvider';
import { Titolo } from './Titolo';

type Opzione = { value: string; label: string };

// Un campo di scelta tra poche opzioni, con la stessa struttura di Input del pacchetto:
// etichetta collegata, testo di aiuto collegato con aria-describedby.
function SceltaBreve({
  label,
  hint,
  options,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  options: Opzione[];
  value: string;
  onChange: (valore: string) => void;
}) {
  const id = useId();
  const hintId = `${id}-aiuto`;
  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      <select
        id={id}
        className="input"
        value={value}
        aria-describedby={hint ? hintId : undefined}
        onChange={(e) => onChange(e.target.value)}
      >
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
      {hint && (
        <p className="field__message" id={hintId}>
          {hint}
        </p>
      )}
    </div>
  );
}

export function Preferenze() {
  const { t } = useTraduttoreApp();
  const { scelta, imposta } = usePreferenze();

  return (
    <main>
      <Titolo chiave="preferenze.titolo" />
      <p>{t('preferenze.introduzione')}</p>

      <SceltaBreve
        label={t('preferenze.campoLingua')}
        hint={t('preferenze.aiutoLingua')}
        options={lingue.map((l) => ({ value: l.codice, label: l.nome }))}
        value={scelta.lingua}
        onChange={(lingua) => imposta({ lingua })}
      />

      <SceltaBreve
        label={t('preferenze.campoRegione')}
        hint={t('preferenze.aiutoRegione')}
        options={regioni.map((r) => ({ value: r.codice, label: r.nome }))}
        value={scelta.regione}
        onChange={(regione) => imposta({ regione })}
      />

      <SceltaBreve
        label={t('preferenze.campoOra')}
        options={[
          { value: '24', label: t('preferenze.ora24') },
          { value: '12', label: t('preferenze.ora12') },
        ]}
        value={scelta.ora}
        onChange={(ora) => imposta({ ora })}
      />

      {/* Il campo vuoto (null) non cambia la scelta: resta quella precedente. */}
      <ComboBox
        name="fuso"
        label={t('preferenze.campoFuso')}
        hint={t('preferenze.aiutoFuso')}
        options={fusiDisponibili().map((f) => ({ value: f, label: f }))}
        value={scelta.fuso}
        onChange={(fuso) => {
          if (fuso !== null) imposta({ fuso });
        }}
      />

      <SceltaBreve
        label={t('preferenze.campoTema')}
        options={[
          { value: 'light', label: t('preferenze.temaChiaro') },
          { value: 'dark', label: t('preferenze.temaScuro') },
        ]}
        value={scelta.tema}
        onChange={(tema) => imposta({ tema })}
      />
    </main>
  );
}
