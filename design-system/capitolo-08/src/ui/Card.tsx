import type { ReactNode } from 'react';
import '../../components/card/card.css';

type CardProps = {
  title: string;
  // Il livello del titolo dipende da dove sta la card nella pagina: h2, h3 o h4
  level?: 2 | 3 | 4;
  children: ReactNode;
  actions?: ReactNode;
};

export function Card({ title, level = 3, children, actions }: CardProps) {
  const Heading = `h${level}` as const;
  return (
    <article className="card">
      <Heading className="card__title">{title}</Heading>
      <div className="card__body">{children}</div>
      {actions && <div className="card__actions">{actions}</div>}
    </article>
  );
}
