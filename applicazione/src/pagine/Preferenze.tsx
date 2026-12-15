// Schermata delle preferenze. Non carica dati dal server: le scelte stanno nel browser.
// Per questo non ha stato di caricamento né di errore del server; un salvataggio fallito nel
// browser è gestito in PreferenzeProvider (la scelta resta attiva per la visita).
import { ComboBox, fusiDisponibili, lingue, regioni } from '@federicovecce/design-system';
import { useTraduttoreApp } from '../i18n/traduttore';
import { usePreferenze } from '../preferenze/PreferenzeProvider';
import { Titolo } from './Titolo';

export function Preferenze() {
  const { t } = useTraduttoreApp();
  const { scelta, imposta } = usePreferenze();

  // Il campo vuoto (null) non cambia la scelta: resta quella precedente.
  const campo = (chiave: 'lingua' | 'regione' | 'ora' | 'fuso' | 'tema') => (valore: string | null) => {
    if (valore !== null) imposta({ [chiave]: valore });
  };

  return (
    <main>
      <Titolo chiave="preferenze.titolo" />
      <p>{t('preferenze.introduzione')}</p>

      <ComboBox
        name="lingua"
        label={t('preferenze.campoLingua')}
        hint={t('preferenze.aiutoLingua')}
        options={lingue.map((l) => ({ value: l.codice, label: l.nome }))}
        value={scelta.lingua}
        onChange={campo('lingua')}
      />

      <ComboBox
        name="regione"
        label={t('preferenze.campoRegione')}
        hint={t('preferenze.aiutoRegione')}
        options={regioni.map((r) => ({ value: r.codice, label: r.nome }))}
        value={scelta.regione}
        onChange={campo('regione')}
      />

      <ComboBox
        name="ora"
        label={t('preferenze.campoOra')}
        options={[
          { value: '24', label: t('preferenze.ora24') },
          { value: '12', label: t('preferenze.ora12') },
        ]}
        value={scelta.ora}
        onChange={campo('ora')}
      />

      <ComboBox
        name="fuso"
        label={t('preferenze.campoFuso')}
        hint={t('preferenze.aiutoFuso')}
        options={fusiDisponibili().map((f) => ({ value: f, label: f }))}
        value={scelta.fuso}
        onChange={campo('fuso')}
      />

      <ComboBox
        name="tema"
        label={t('preferenze.campoTema')}
        options={[
          { value: 'light', label: t('preferenze.temaChiaro') },
          { value: 'dark', label: t('preferenze.temaScuro') },
        ]}
        value={scelta.tema}
        onChange={campo('tema')}
      />
    </main>
  );
}
