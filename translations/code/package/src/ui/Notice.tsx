import type { ReactNode } from 'react';
import '../../components/notice/notice.css';

// Notice: communicates the outcome of an action. The text arrives already translated, as for Button.
// "error" uses role="alert" (read immediately); "info" uses role="status" (read when appropriate).
// The text is optional: a status region is read only if it already exists when the text
// changes. The page keeps it always present, empty, and gives it the text when the outcome arrives.
export type NoticeProps = {
  tone: 'info' | 'error';
  children?: ReactNode;
};

export function Notice({ tone, children }: NoticeProps) {
  const empty = children === undefined || children === null || children === false || children === '';
  return (
    <div
      className={`notice notice--${tone}${empty ? ' notice--empty' : ''}`}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      {children}
    </div>
  );
}
