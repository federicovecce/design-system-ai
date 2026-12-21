import { useFormati } from '../i18n';
import {
  dateDaDataIso,
  type DataIso,
  type DataOraLocale,
  type IstanteIso,
} from '../date/iso';
import { fusoDelBrowser } from '../date/fusi';

type Stile = 'corto' | 'medio' | 'esteso';

// Una data mostrata a una persona. Il tipo di dato è una proprietà, non una deduzione:
// - `giorno`: un giorno di calendario (una scadenza, un compleanno), senza ora né fuso;
// - `istante`: un punto nel tempo (la creazione di un ordine). Si mostra nel fuso indicato con `fuso`
//   (il luogo dell'evento), oppure in quello dell'utente. `conFuso` aggiunge il nome del fuso (CET, EST);
// - `locale`: una data e ora locali (l'apertura di un negozio), senza fuso.
// Nel DOM il valore è sempre in forma ISO nell'attributo `dateTime`; il testo è quello dell'utente.
export type DataProps =
  | { tipo: 'giorno'; valore: DataIso; stile?: Stile }
  | { tipo: 'istante'; valore: IstanteIso; stile?: Stile; conOra?: boolean; fuso?: string; conFuso?: boolean }
  | { tipo: 'locale'; valore: DataOraLocale; stile?: Stile };

export function Data(props: DataProps) {
  const formati = useFormati();
  const stile = props.stile ?? 'medio';

  // Il giorno e la data e ora locali non hanno fuso. dateDaDataIso costruisce la mezzanotte nel fuso
  // del browser, e lì si rilegge; dataOraLocale lavora in UTC, così un'ora del salto dell'ora legale
  // resta com'è scritta. Il fuso delle preferenze vale solo per gli istanti.
  if (props.tipo === 'giorno') {
    return <time dateTime={props.valore}>{formati.data(dateDaDataIso(props.valore), stile, fusoDelBrowser())}</time>;
  }

  if (props.tipo === 'locale') {
    return <time dateTime={props.valore}>{formati.dataOraLocale(props.valore, stile)}</time>;
  }

  // L'istante: la data e l'ora nel fuso indicato, o in quello dell'utente. Data e ora vengono da un
  // formattatore solo, perché l'ordine e la punteggiatura tra le due dipendono dalla regione.
  const istante = new Date(props.valore);
  const testo =
    props.conOra === false ? formati.data(istante, stile, props.fuso) : formati.dataOra(istante, stile, props.fuso);
  const nome = props.conFuso ? ` ${formati.nomeFuso(istante, props.fuso)}` : '';
  return <time dateTime={props.valore}>{`${testo}${nome}`}</time>;
}
