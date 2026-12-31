import type { ComponentPropsWithRef, ReactNode } from 'react';
import '../../components/button/button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'danger';

type CommonProps = Omit<ComponentPropsWithRef<'button'>, 'type' | 'children'> & {
  variant?: ButtonVariant;
  type?: 'button' | 'submit' | 'reset';
  children: ReactNode;
};

// Two possible shapes. With iconOnly, aria-label is required: without it, the code does not compile.
export type ButtonProps =
  | (CommonProps & { iconOnly?: false; 'aria-label'?: string })
  | (CommonProps & { iconOnly: true; 'aria-label': string });

export function Button(props: ButtonProps) {
  // iconOnly only matters to the type: it is not an HTML attribute, so it does not go to the <button>
  const { variant = 'primary', type = 'button', className, iconOnly: _iconOnly, ...rest } = props;
  const classes = ['button', `button--${variant}`, className].filter(Boolean).join(' ');
  return <button {...rest} type={type} className={classes} />;
}
