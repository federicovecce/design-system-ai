import type { ButtonHTMLAttributes, ReactNode } from 'react';
import '../../components/button/button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

type CommonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, 'type' | 'children'> & {
  variant?: ButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
};

// Due forme possibili. Con iconOnly, aria-label è obbligatorio: senza, il codice non compila.
export type ButtonProps =
  | (CommonProps & { iconOnly?: false; 'aria-label'?: string })
  | (CommonProps & { iconOnly: true; 'aria-label': string });

export function Button({ variant = 'primary', type = 'button', className, iconOnly, ...rest }: ButtonProps) {
  // iconOnly serve solo al tipo: non è un attributo HTML, quindi non va al <button>
  void iconOnly;
  const classes = ['button', `button--${variant}`, className].filter(Boolean).join(' ');
  return <button {...rest} type={type} className={classes} />;
}
