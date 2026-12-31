// Preferences screen. It loads no data from the server: the choices are in the browser.
// That is why it has no loading or server error state; a failed save in the
// browser is handled in PreferencesProvider (the choice stays active for the visit).
//
// Language, format, clock and theme have few options: they are chosen with the native select with the
// input class, as the package says (components/input/README.md and docs/usage-rules.md).
// The combo box, which filters as you type, is kept only for the time zone: a long list.
import { useId } from 'react';
import { ComboBox, availableTimeZones, languages, regions } from '@federicovecce/design-system';
import { useAppTranslator } from '../i18n/translator';
import { usePreferences } from '../preferences/PreferencesProvider';
import { Title } from './Title';

type Option = { value: string; label: string };

// A choice field among few options, with the same structure as the package's Input:
// linked label, hint text linked with aria-describedby.
function ShortChoice({
  label,
  hint,
  options,
  value,
  onChange,
}: {
  label: string;
  hint?: string;
  options: Option[];
  value: string;
  onChange: (value: string) => void;
}) {
  const id = useId();
  const hintId = `${id}-hint`;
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

export function Preferences() {
  const { t } = useAppTranslator();
  const { choice, update } = usePreferences();

  return (
    <main>
      <Title messageKey="preferences.title" />
      <p>{t('preferences.intro')}</p>

      <ShortChoice
        label={t('preferences.languageField')}
        hint={t('preferences.languageHint')}
        options={languages.map((l) => ({ value: l.code, label: l.name }))}
        value={choice.language}
        onChange={(language) => update({ language })}
      />

      <ShortChoice
        label={t('preferences.regionField')}
        hint={t('preferences.regionHint')}
        options={regions.map((r) => ({ value: r.code, label: r.name }))}
        value={choice.region}
        onChange={(region) => update({ region })}
      />

      <ShortChoice
        label={t('preferences.clockField')}
        options={[
          { value: '24', label: t('preferences.clock24') },
          { value: '12', label: t('preferences.clock12') },
        ]}
        value={choice.hourCycle}
        onChange={(hourCycle) => update({ hourCycle })}
      />

      {/* The empty field (null) does not change the choice: the previous one stays. */}
      <ComboBox
        name="timeZone"
        label={t('preferences.timeZoneField')}
        hint={t('preferences.timeZoneHint')}
        options={availableTimeZones().map((z) => ({ value: z, label: z }))}
        value={choice.timeZone}
        onChange={(timeZone) => {
          if (timeZone !== null) update({ timeZone });
        }}
      />

      <ShortChoice
        label={t('preferences.themeField')}
        options={[
          { value: 'light', label: t('preferences.themeLight') },
          { value: 'dark', label: t('preferences.themeDark') },
        ]}
        value={choice.theme}
        onChange={(theme) => update({ theme })}
      />
    </main>
  );
}
