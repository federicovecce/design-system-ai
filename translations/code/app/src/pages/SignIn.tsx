import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Button, Card, Input, Notice } from '@federicovecce/design-system';
import { useAppTranslator } from '../i18n/translator';
import { useSession } from '../session/SessionProvider';
import { Title } from './Title';

// The sign-in page. The prototype has no password and no server: the notice says so, so
// nobody mistakes the page for a real sign-in. After signing in, you go back to the requested page.
export function SignIn() {
  const { t } = useAppTranslator();
  const { user, signIn } = useSession();
  const navigate = useNavigate();
  const location = useLocation();
  const destination = (location.state as { from?: string } | null)?.from ?? '/orders';
  const [name, setName] = useState('');
  const [error, setError] = useState<string | undefined>(undefined);

  if (user) return <Navigate to={destination} replace />;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (name.trim() === '') {
      setError(t('signIn.error.nameEmpty'));
      document.getElementById('sign-in-name')?.focus();
      return;
    }
    signIn(name);
    navigate(destination, { replace: true });
  }

  return (
    <main className="mx-auto flex max-w-(--container-sm) flex-col gap-lg">
      <Title messageKey="session.signIn" />
      <Notice tone="info">{t('signIn.prototype')}</Notice>
      <Card title={t('brand.name')} level={2}>
        <form className="flex flex-col gap-md" onSubmit={submit} noValidate>
          <Input
            id="sign-in-name"
            label={t('signIn.nameField')}
            autoComplete="name"
            value={name}
            onChange={(e) => {
              setName(e.target.value);
              if (error) setError(undefined);
            }}
            error={error}
          />
          <div>
            <Button variant="primary" type="submit">{t('session.signIn')}</Button>
          </div>
        </form>
      </Card>
    </main>
  );
}
