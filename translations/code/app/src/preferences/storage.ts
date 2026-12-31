// Reading of the preferences saved in the browser (step C12). The module uses neither React nor the
// package, so the tests run in Node. A missing or not allowed value goes back to the
// default one: a wrong key does not block the others.

export type Choice = {
  language: string;
  region: string;
  hourCycle: string;
  timeZone: string;
  theme: string;
};

export type Allowed = { [K in keyof Choice]: readonly string[] };

export function readChoice(text: string | null, defaults: Choice, allowed: Allowed): Choice {
  const choice: Choice = { ...defaults };
  if (text === null) return choice;

  let raw: unknown;
  try {
    raw = JSON.parse(text);
  } catch {
    return choice;
  }
  if (typeof raw !== 'object' || raw === null) return choice;

  const data = raw as Record<string, unknown>;
  for (const key of Object.keys(defaults) as (keyof Choice)[]) {
    const value = data[key];
    if (typeof value === 'string' && allowed[key].includes(value)) {
      choice[key] = value;
    }
  }
  return choice;
}
