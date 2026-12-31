import type { ReactNode } from 'react';
import '../../components/card/card.css';

type CardProps = {
  title: string;
  // The heading level depends on where the card sits in the page: h2, h3 or h4
  level?: 2 | 3 | 4;
  children: ReactNode;
  actions?: ReactNode;
  // 'danger' for the confirmation of a destructive action: the border uses the border.danger role
  tone?: 'default' | 'danger';
};

export function Card({ title, level = 3, children, actions, tone = 'default' }: CardProps) {
  const Heading = `h${level}` as const;
  const classes = tone === 'danger' ? 'card card--danger' : 'card';
  return (
    <article className={classes}>
      <Heading className="card__title">{title}</Heading>
      <div className="card__body">{children}</div>
      {actions && <div className="card__actions">{actions}</div>}
    </article>
  );
}
