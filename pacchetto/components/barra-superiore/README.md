# BarraSuperiore

La testata dell'applicazione: il marchio a sinistra, la sessione dell'utente a destra.

## Quando usarla

- In cima a ogni pagina di un'applicazione, sopra la navigazione e il contenuto.
- Anche nella pagina di accesso: il marchio c'è, l'area della sessione mostra Accedi.

Non metterci il titolo della pagina né le azioni della schermata: stanno nella pagina.

## Anatomia

1. **Testata** (`.barra-superiore`): un elemento `header`.
2. **Marchio** (`.barra-superiore__marchio`): un link alla pagina iniziale. Il contenuto lo decide l'applicazione: di solito un logo decorativo (`aria-hidden`) e il nome dell'azienda, che è il testo del link.
3. **Sessione** (`.barra-superiore__sessione`): un gruppo con il nome `sessione.area` ("Account").
   - con un utente collegato: avatar con le iniziali (decorativo), nome dell'utente, pulsante "Esci";
   - senza utente: il pulsante "Accedi".

## Stati

- **Marchio**: default, hover (sottolineato), focus visibile con `color.focus`.
- **Sessione**: collegato o non collegato. I pulsanti sono `secondary`: il primario della schermata resta nella pagina.

## Uso in React

```tsx
import { BarraSuperiore } from '@federicovecce/design-system';

<BarraSuperiore
  marchio={<><Logo /><span>{t('marchio.nome')}</span></>}
  hrefMarchio="/"
  onNaviga={(href) => navigate(href)}
  utente={utente}            // { nome } oppure null
  onAccedi={() => navigate('/accesso')}
  onEsci={esci}
/>
```

Il componente non gestisce l'accesso: non sa che cosa sia una password né un server. Mostra lo stato che riceve e chiama `onAccedi` o `onEsci`. Come per `BarraLaterale`, il link del marchio è un link vero, e `onNaviga` lascia il cambio di pagina al router dell'applicazione.

## Regole

- **Il logo è dell'applicazione**, non del design system: arriva come contenuto di `marchio`, con i colori dei ruoli del tema (per esempio `fill` con `action.primary`), così cambia con il tema.
- **Esci è sempre scritto**, non solo un'icona.
- **Un solo marchio per testata.** Il nome dell'utente è testo, non un link, finché non esiste una pagina del profilo.
- **Mancano**, e vanno proposti se servono: un menu dell'utente a tendina, le notifiche, la ricerca globale.
