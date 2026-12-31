// The logo of Acme Inc.: a stylized "A", a peak, in a square with rounded corners.
// It is a brand invented for the example. The colors are theme roles (fill-action-primary,
// fill-text-on-action), so the logo follows the light and the dark theme without conditions in the code.
// It is decorative: the company name is written next to it, and that is what the screen reader reads.
export function Logo() {
  return (
    <svg className="size-(--space-xl) shrink-0" viewBox="0 0 32 32" aria-hidden="true" focusable="false">
      <rect className="fill-action-primary" width="32" height="32" rx="8" />
      <path className="fill-text-on-action" d="M16 6 L26 25 H21.4 L16 14.6 L10.6 25 H6 Z" />
      <path className="fill-text-on-action" d="M12.6 20.5 H19.4 L20.6 23 H11.4 Z" />
    </svg>
  );
}
