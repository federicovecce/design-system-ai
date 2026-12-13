import { useFormati } from '../i18n';
import { dateDaDataIso, type DataIso, type IstanteIso } from '../date/iso';

// Una data mostrata a una persona. Il tipo di dato è una proprietà, non una deduzione:
// - `giorno`: un giorno di calendario (una scadenza, un compleanno), senza ora né fuso;
// - `istante`: un punto nel tempo (la creazione di un ordine). Si mostra nel fuso indicato con `fuso`
//   (il luogo dell'evento), oppure in quello dell'utente. `conFuso` aggiunge il nome del fuso (CET, EST).
// Nel DOM il valore è sempre in forma ISO nell'attributo `dateTime`; il testo è quello dell'utente.
export type DataProps =
  | { tipo: 'giorno'; valore: DataIso; stile?: 'corto' | 'medio' | 'esteso' }
  | {
      tipo: 'istante';
      valore: IstanteIso;
      stile?: 'corto' | 'medio' | 'esteso';
      conOra?: boolean;
      fuso?: string;
      conFuso?: boolean;
    };

export function Data(props: DataProps) {
  const formati = useFormati();
  const stile = props.stile ?? 'medio';

  if (props.tipo === 'giorno') {
    return (
      <time dateTime={props.valore}>{formati.data(dateDaDataIso(props.valore), stile)}</time>
    );
  }

  // L'istante: la data e l'ora nel fuso indicato, o in quello di chi guarda.
  const istante = new Date(props.valore);
  const data = formati.data(istante, stile, props.fuso);
  const ora = props.conOra === false ? '' : ` ${formati.ora(istante, false, props.fuso)}`;
  const nome = props.conFuso ? ` ${formati.nomeFuso(istante, props.fuso)}` : '';
  return <time dateTime={props.valore}>{`${data}${ora}${nome}`}</time>;
}

