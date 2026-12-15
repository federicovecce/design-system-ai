import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router';
import { Button, Card, Input, Notifica } from '@federicovecce/design-system';
import { useTraduttoreApp } from '../i18n/traduttore';
import { useSessione } from '../sessione/SessioneProvider';
import { Titolo } from './Titolo';

// La pagina di accesso. Il prototipo non ha password né server: lo dice la notifica, così
// nessuno scambia la pagina per un accesso vero. Dopo l'accesso si torna alla pagina chiesta.
export function Accesso() {
  const { t } = useTraduttoreApp();
  const { utente, accedi } = useSessione();
  const navigate = useNavigate();
  const location = useLocation();
  const destinazione = (location.state as { da?: string } | null)?.da ?? '/ordini';
  const [nome, setNome] = useState('');
  const [errore, setErrore] = useState<string | undefined>(undefined);

  if (utente) return <Navigate to={destinazione} replace />;

  function invia(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (nome.trim() === '') {
      setErrore(t('accesso.errore.nomeVuoto'));
      document.getElementById('nome-accesso')?.focus();
      return;
    }
    accedi(nome);
    navigate(destinazione, { replace: true });
  }

  return (
    <main className="mx-auto flex max-w-(--container-sm) flex-col gap-lg">
      <Titolo chiave="sessione.accedi" />
      <Notifica tono="informativo">{t('accesso.prototipo')}</Notifica>
      <Card title={t('marchio.nome')} level={2}>
        <form className="flex flex-col gap-md" onSubmit={invia} noValidate>
          <Input
            id="nome-accesso"
            label={t('accesso.campoNome')}
            autoComplete="name"
            value={nome}
            onChange={(e) => {
              setNome(e.target.value);
              if (errore) setErrore(undefined);
            }}
            error={errore}
          />
          <div>
            <Button variant="primary" type="submit">{t('sessione.accedi')}</Button>
          </div>
        </form>
      </Card>
    </main>
  );
}
