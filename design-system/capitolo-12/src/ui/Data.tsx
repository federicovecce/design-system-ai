import { useFormati } from '../i18n';
import {
  dateDaDataIso,
  dateDaDataOraLocale,
  type DataIso,
  type DataOraLocale,
  type IstanteIso,
} from '../date/iso';

type Stile = 'corto' | 'medio' | 'esteso';

// Una data mostrata a una persona. Il tipo di dato è una proprietà, non una deduzione:
// - `giorno`: un giorno di calendario (una scadenza, un compleanno), senza ora né fuso;
// - `istante`: un punto nel tempo (la creazione di un ordine), che l'utente vede nel suo fuso;
// - `locale`: una data e ora locali (l'apertura di un negozio), senza fuso.
// Nel DOM il valore è sempre in forma ISO nell'attributo `dateTime`; il testo è quello dell'utente.
export type DataProps =
  | { tipo: 'giorno'; valore: DataIso; stile?: Stile }
  | { tipo: 'istante'; valore: IstanteIso; stile?: Stile; conOra?: boolean }
  | { tipo: 'locale'; valore: DataOraLocale; stile?: Stile };

export function Data(props: DataProps) {
  const formati = useFormati();
  const stile = props.stile ?? 'medio';

  if (props.tipo === 'giorno') {
    return <time dateTime={props.valore}>{formati.data(dateDaDataIso(props.valore), stile)}</time>;
  }

  if (props.tipo === 'locale') {
    return <time dateTime={props.valore}>{formati.dataOra(dateDaDataOraLocale(props.valore), stile)}</time>;
  }

  // L'istante: la data e l'ora nel fuso di chi guarda. Data e ora vengono da un formattatore solo,
  // perché l'ordine e la punteggiatura tra le due dipendono dalla regione.
  const istante = new Date(props.valore);
  const testo = props.conOra === false ? formati.data(istante, stile) : formati.dataOra(istante, stile);
  return <time dateTime={props.valore}>{testo}</time>;
}
