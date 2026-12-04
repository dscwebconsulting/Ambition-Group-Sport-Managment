# Piano ufficiale per la prima bozza e la demo

**Progetto:** nuovo sito Ambition Group Sport Management  
**Versione:** 1.0 — 4 dicembre 2026  
**Base informativa:** brief del cliente, sito e profili pubblici. I dati pubblici e le discrepanze sono raccolti in info_cliente.md.

## Decisioni e dati confermati

| Voce | Stato | Decisione / nota |
|---|---|---|
| Dominio del progetto | Confermato dall’utente | [https://www.ambitiongroupsport.com](https://www.ambitiongroupsport.com) |
| Hosting attuale | Confermato dall’utente | o2switch SAS. È il servizio attuale, non una scelta confermata per il nuovo sito. |
| Hosting futuro | Da discutere col cliente | Verrà proposto Hostinger; non è ancora approvato. |
| Demo | Confermato dall’utente | Vercel va bene per la demo. Account/team, titolarità e accessi vanno definiti prima del deploy. |
| CMS | Decisione di progetto | Si valuterà dopo la demo. La demo userà contenuti locali strutturati e non dipenderà da un backend definitivo. |
| Framework e backend | Da definire insieme | La scelta tecnica sarà discussa dopo aver chiarito il backend esistente e i vincoli del cliente. |
| Fotografie persone | Decisione per la demo | Per ora si usano le foto già presenti sul sito attuale; completezza, diritti, consensi e file originali vanno verificati prima di qualsiasi pubblicazione. |
| Completezza | Requisito confermato | La demo include tutte le pagine, tutte le figurine del roster approvato e IT/EN/FR. Non verrà presentata una selezione di una o due pagine o giocatori. |

## Obiettivo della demo

Mostrare come l’identità di Ambition Group possa diventare un album digitale sfogliabile, moderno e mobile-first. La demo deve rendere chiaro in pochi secondi chi è l’agenzia, come accompagna un calciatore e come esplorare la rosa e la storia.

La demo verifica navigazione, leggibilità e qualità delle transizioni su desktop e telefono. Non costituisce il sito pubblicabile, il CMS definitivo o una verifica legale.

**Principio di completezza:** la demo che presentiamo comprende tutte le pagine concordate, tutte le figurine del roster approvato e tutte le versioni linguistiche previste. Nessuna pagina o giocatore viene lasciato fuori per ridurre il prototipo. Se testi, immagini o autorizzazioni non sono pronti, restano una dipendenza da risolvere prima della presentazione della demo.

## Pubblico e risultato atteso

- **Primario:** giovani calciatori e famiglie.
- **Secondario:** club, direttori sportivi e partner.
- **Messaggio:** competenza, prossimità e gestione di carriera su misura.
- **Esito per il visitatore:** capire rapidamente cosa fa l’agenzia, trovare una scheda e saper come contattarla.

## Architettura informativa proposta

La mappa segue il brief: copertina più quattro sezioni.

- **Copertina**
  - Logo, promessa e quattro ingressi ben distinguibili.
  - Indice sempre raggiungibile con un solo tocco.
- **Giocatori**
  - Album giocatori.
  - Figurine speciali e traguardi.
  - News come link esterno alle Stories/Highlights Instagram, senza feed incorporato.
- **La nostra storia**
  - Sequenza cronologica a capitoli sulla carriera del fondatore e lo sviluppo dell’agenzia.
- **About**
  - Identità e metodo.
  - Servizi come pacchetto continuo.
  - Mercati e club.
  - Staff.
  - Contatti.
- **Impegno sociale**
  - Fondazione Franck Kessié e contenuto approvato dai titolari.

**Punto da risolvere:** nel brief i “Milestones” compaiono sia sotto La nostra storia sia sotto About. Prima di fissare testi e URL, chiarire se About contiene risultati dell’agenzia oppure solo il metodo e le persone.

Proposta URL: francese come lingua predefinita sulla root (`/`), con percorsi dedicati per italiano (`/it/`) e inglese (`/en/`); la conferma è tra le domande al cliente. Ogni sezione e sottosezione condivisibile avrà un URL stabile. I link e i tasti del browser dovranno funzionare anche senza completare l’animazione.

## Interazioni da dimostrare

| Passaggio | Comportamento proposto |
|---|---|
| Copertina → sezione | Breve animazione di pagina; la distanza nell’album può determinare il numero di pagine sfogliate, senza ritardare la navigazione. |
| Sezione → sottosezione | Animazione d’ingresso breve e specifica per Giocatori e About. |
| Copertina → Storia o Impegno sociale | Apertura diretta con un movimento distinto, ma coerente con l’album. |
| Fronte → retro figurina | Rotazione o ribaltamento leggero, con azione accessibile anche a tastiera. |
| Navigazione mobile | Una pagina alla volta; gesto orizzontale tra pagine, scorrimento verticale delle figurine e pulsanti sempre visibili come alternativa ai gesti. |

Le transizioni sono decorative e progressive: contenuti, link, stato della pagina e accessibilità restano utilizzabili se l’animazione non parte. Con “riduci movimento” si sostituiscono le rotazioni con dissolvenze o cambi immediati.

## Direzione visiva iniziale

- Nostalgia del calcio d’epoca con gerarchia, spazi e tipografia contemporanei.
- Palette rosso e blu dell’agenzia; cuciture e materiali da album come dettagli.
- Carta e texture sobrie, fotografie autorizzate e cromie non eccessivamente ingiallite.
- Micro-dettagli identitari da spiegare nella sezione Identità e metodo.
- Nessun nome, logo, formato o elemento grafico riconoscibile di Panini o altri marchi.
- Evitare l’effetto “giocattolo”: la figurina deve comunicare una gestione d’élite e un rapporto personale.

## Contenuto e gestione

### Completezza dei contenuti

La demo presentata copre l’intera mappa approvata, su desktop e telefono:

- tutte e quattro le sezioni, tutte le sottosezioni e i relativi URL;
- tutte le figurine di tutti i giocatori confermati come assistiti, ognuna con fronte e retro;
- tutte le figurine speciali e i traguardi approvati per la demo;
- l’intero staff da presentare, la storia completa concordata, i servizi, l’impegno sociale e i contatti;
- testi e navigazione in italiano, inglese e francese su ogni pagina.

Il roster pubblico attuale non è ancora validato e le pagine del sito non sono allineate: quantità e nomi definitivi devono essere confermati dall’agenzia. La stima viene aggiornata sul numero completo di pagine, persone e figurine. La demo non si presenta con righe mancanti, schede vuote o contenuti segnaposto visibili.

### Strategia immagini

| Tipo di asset | Fonte e produzione | Uso e criteri |
|---|---|---|
| Giocatori | Per la demo si parte dalle foto già presenti sul sito attuale. L’agenzia fornirà o autorizzerà i master originali e confermerà diritti e consensi; si integreranno immagini mancanti per coprire il roster completo. | Una foto approvata per ogni giocatore del roster; taglio coerente per il fronte, varianti desktop/mobile e testo alternativo. |
| Staff | Per la demo si riutilizzano le foto dello staff già presenti sul sito attuale; eventuali ritratti mancanti o non utilizzabili dovranno essere forniti dall’agenzia. | Inquadratura, sfondo, luce e trattamento coerenti per ogni persona presentata. |
| Figurine speciali e storia | Archivio fotografico dell’agenzia, immagini delle partite o dei traguardi con autorizzazione e didascalia approvata. | Ogni card speciale e ogni capitolo pianificato ha l’immagine approvata prevista; nessun traguardo viene inventato. |
| Album e dettagli interattivi | Elementi originali disegnati per il progetto, preferibilmente SVG e CSS: pagine, bordi, cuciture, etichette, numeri, stemmi proprietari e stati di ribaltamento. | Elementi nitidi a tutte le dimensioni, animazioni leggere e nessun elemento riconoscibile di Panini o altri marchi. |
| Texture e fondali | Texture originali o generate appositamente senza marchi né persone identificabili. | Carta, pelle e fondali sobri; peso ridotto e contrasto testato dietro i testi. |

La scelta operativa per la demo è riutilizzare le foto del sito attuale. La loro presenza online non equivale a una licenza: prima di pubblicare la demo fuori dall’ambiente di lavoro, il cliente dovrà confermare per iscritto diritti, consensi, uso delle immagini dei minori e canali autorizzati. Per quanto possibile useremo i file originali invece di ritagliare immagini compresse dal sito. Non scarichiamo foto dai social per riutilizzarle e non generiamo immagini che fingono di ritrarre persone reali.

Per ogni file conserviamo autore/fonte, permesso d’uso e canali autorizzati, consensi, data di scadenza o revoca, versione approvata, crop e testo alternativo. I master originali restano archiviati; sul sito si producono varianti leggere in AVIF/WebP e dimensioni responsive. Per i minori si applicano i consensi e la procedura di rimozione definiti nel brief e approvati dal legale.

### Requisiti CMS per la fase di sviluppo

La demo può partire da contenuti locali strutturati; il CMS va selezionato prima della costruzione finale. Deve consentire a personale autorizzato di:

- aggiungere, tradurre, modificare, programmare, pubblicare e archiviare figurine e testi;
- impostare e verificare lo stato di approvazione e i permessi d’uso delle immagini;
- togliere immediatamente dal sito una scheda quando viene revocato un consenso;
- vedere le versioni linguistiche e ricevere un avviso sui campi non tradotti;
- aggiornare storia, staff, servizi e collegamenti social senza intervento dello sviluppatore.

Il processo deve ridurre al minimo le informazioni personali, soprattutto per atleti minorenni. Consensi e procedure di conservazione/rimozione richiedono approvazione legale.

### Valutazione preliminare della gestione contenuti

Il CMS non è ancora stato scelto: questa è una proposta da verificare dopo la demo con il cliente.

| Opzione | Valutazione per il progetto |
|---|---|
| CMS custom sviluppato da zero | Non consigliato in prima battuta: richiede più tempo, sicurezza e manutenzione per funzioni amministrative che non sono il valore centrale del sito. |
| WordPress o altro CMS installato su Hostinger | Possibile, ma Hostinger è l’hosting, non un singolo CMS proprietario. La sua piattaforma consente di installare CMS come WordPress; l’album interattivo resterebbe da realizzare come frontend custom e andrebbe collegato al CMS. Hostinger offre anche un Website Builder distinto, da valutare separatamente. [Guida Hostinger ai metodi per creare un sito](https://www.hostinger.com/support/2458059-how-to-create-a-website-in-hostinger/) |
| Contenuti strutturati aggiornati tramite coding agent | Proposta preferita se il cliente ha una persona a proprio agio con il coding agent: il sito resta custom e l’agente modifica solo i dati delle schede, dello staff, della storia e delle traduzioni tramite una richiesta di revisione. Ogni modifica passa da controlli e anteprima prima della pubblicazione; l’agente non modifica direttamente il sito live. |

**Indirizzo consigliato:** frontend custom per l’album e contenuti strutturati; coding agent del cliente come modalità di aggiornamento iniziale, con modifiche revisionabili e anteprima. Se il cliente preferisce un pannello visuale o più editor non tecnici, valutare un CMS headless o WordPress collegato al frontend. Non serve costruire un CMS da zero. La scelta dipende da chi aggiornerà i contenuti e da quanto il cliente si sente a suo agio con il flusso Git e agent.

## Prestazioni, accessibilità e SEO

- Generare pagine e contenuti in modo leggero; usare immagini WebP/AVIF dimensionate, caricamento differito per immagini fuori schermo e font locali.
- Evitare video in autoplay, librerie di animazione pesanti e dipendenze indispensabili per leggere i contenuti.
- Verificare su rete lenta e telefoni di fascia media, con attenzione agli utenti in Africa occidentale.
- Supportare tastiera, focus visibile, contrasto, testo alternativo e riduzione del movimento.
- Creare URL condivisibili per lingua e sezione; gestire back/forward, refresh e accesso diretto.
- Rendere i testi indicizzabili e mantenere titoli, lingua, metadati e link interni corretti.

## Fasi e stima preliminare

La stima è un ordine di grandezza per la bozza e la demo, non un preventivo. Parte dopo la consegna di contenuti e asset approvati.

| Fase | Attività | Durata indicativa | Uscita |
|---|---|---:|---|
| 0. Validazione | Conferma sitemap, roster completo, staff, contenuti, immagini e autorizzazioni; verifica dell’accesso agli account necessari | 1–2 giorni | Scheda requisiti e inventario asset completi |
| 1. UX e storyboard | Flussi desktop/mobile, mappa URL, stati e movimenti | 2–4 giorni | Storyboard navigabile e lista interazioni |
| 2. Direzione visiva | Copertina, pagina album, figurina, tipografia, palette e texture | 3–5 giorni | Concept visuale per revisione |
| 3. Demo interattiva | Realizzazione di tutte le pagine, del roster completo, delle tre lingue, delle immagini approvate e delle transizioni | 5–8 giorni | Demo completa e cliccabile su desktop e telefono |
| 4. Revisione | Controllo di tutte le pagine e schede, movimento ridotto, testi lunghi, immagini e rete lenta | 2–3 giorni | Lista correzioni e decisioni per il progetto completo |

**Totale indicativo:** 13–22 giorni lavorativi, da ricalcolare dopo la conferma del numero completo di pagine, giocatori, staff e figurine speciali. Il calendario parte quando il set completo di testi, immagini e autorizzazioni è disponibile e si aggiorna in base ai tempi di approvazione e alle revisioni.

## Criteri di accettazione della demo

- Le quattro sezioni sono raggiungibili dalla copertina e hanno URL diretti.
- Tutte le pagine approvate e tutte le schede del roster approvato sono presenti, con IT/EN/FR complete.
- Il tasto indietro, il refresh e la condivisione di un link conservano la sezione corretta.
- Desktop mostra una doppia pagina; mobile una sola pagina per volta senza scroll orizzontale accidentale.
- Le figurine si aprono e si girano con controlli accessibili, oltre al tocco/gesto.
- Le animazioni sono brevi e si semplificano con l’impostazione di movimento ridotto.
- Italiano, inglese e francese sono navigabili; testi lunghi non rompono l’impaginazione.
- Tutte le immagini di persone hanno diritti e consensi registrati; le texture e la grafica interattiva sono originali.
- Non sono usati asset Panini o grafiche che possano essere scambiate per un prodotto di altri.

## Domande da sottoporre al cliente

Le risposte già ricevute dall’utente sono riportate in “Decisioni e dati confermati” e non sono riproposte qui. Questo elenco raccoglie i punti ancora da validare con il cliente. Le risposte su roster, materiali e accessi sono prerequisiti per realizzare la demo completa; CMS e hosting di produzione si possono definire dopo.

### Contenuti, persone e struttura

1. Qual è l’elenco aggiornato e definitivo di tutti i calciatori attualmente assistiti da includere? Per ciascuno, confermate nome e grafia, nazionalità, ruolo, club, biografia breve e link ufficiali?
2. Quali dati devono comparire sul fronte e sul retro di ogni figurina? Ci sono numeri, statistiche o informazioni che non devono essere pubblicate?
3. Quali traguardi o figurine speciali devono essere inclusi, con date, didascalie e immagini approvate?
4. Qual è l’elenco completo dello staff da presentare, con nomi, ruoli, biografie brevi e recapiti eventualmente pubblici?
5. Come distinguiamo “La nostra storia” da “About”, dato che il brief colloca i “Milestones” in entrambe le sezioni? Quali tappe appartengono alla storia del fondatore e quali all’agenzia?
6. Potete fornire la cronologia approvata della carriera del fondatore e dell’agenzia, con date, club, risultati e formulazioni verificabili?
7. Quali servizi, mercati e rapporti con club vanno descritti? Quali affermazioni e loghi sono approvati per la pubblicazione?
8. Quali attività della Fondazione Franck Kessié vanno raccontate? Qual è il nome ufficiale da usare e quali immagini, citazioni o inviti all’azione sono autorizzati?
9. Chi prepara e approva i testi finali in italiano, inglese e francese? Le traduzioni saranno fornite dal cliente o vanno incluse in una fase successiva?

### Fotografie, marchio e autorizzazioni

10. Confermate per iscritto che l’agenzia detiene o dispone dei diritti e dei consensi necessari per riutilizzare nella demo online le specifiche foto di giocatori e staff già pubblicate sul sito? Le autorizzazioni coprono anche le tre lingue?
11. Le autorizzazioni includono ritaglio, ridimensionamento e trattamento grafico in stile figurina? Per i minori, chi raccoglie e verifica i consensi dei titolari della responsabilità genitoriale e qual è la procedura di rimozione?
12. Potete fornire i file originali ad alta risoluzione e indicare le foto approvate per ogni persona? Chi fornirà le immagini mancanti per coprire l’intero roster e staff?
13. Potete condividere logo vettoriale, manuale d’identità, codici colore e indicazioni tipografiche? In assenza di un manuale, chi approva la palette e i trattamenti proposti?
14. Quali stemmi di club, competizione o federazione possiamo usare e con quali limiti? Sono disponibili autorizzazioni o linee guida?

### Social, URL e archivio esistente

15. Quali URL social sono quelli ufficiali da collegare? Qual è il link pubblico corretto alle Stories/Highlights Instagram da usare per “News”?
16. Il collegamento al sito riportato su LinkedIn (`ambitiongroup.it`) è ancora valido o va aggiornato al dominio indicato?
17. Esiste un blog o archivio news da conservare? Per la messa online, quali URL legacy devono essere mantenuti o reindirizzati e quali contenuti vanno migrati?
18. Confermate il francese come lingua predefinita sulla root e i percorsi `/it/` e `/en/` per italiano e inglese?

### Backend, hosting, dominio e repository

19. Quale backend o CMS usa oggi il sito? Potete indicarci fornitore, accessi o referente tecnico, API disponibili, vincoli e procedure di backup?
20. Dopo la demo, chi aggiornerà i contenuti e con quale interfaccia: pannello visuale CMS oppure coding agent del cliente che propone modifiche revisionabili? Quanti editor ci saranno e quali requisiti servono per ruoli, approvazioni, versioni linguistiche e rimozione immediata delle schede?
21. L’hosting di produzione resterà su o2switch SAS o il cliente vuole valutare la proposta Hostinger? Chi è titolare dell’account e chi gestisce DNS, posta, backup e rinnovi?
22. Per pubblicare la demo su Vercel, quale account/team e progetto dovranno esserne titolari? Chi autorizza l’accesso e la visibilità del link?
23. Quale organizzazione o account GitHub deve possedere il repository del progetto? Confermate repository privato e nominativi/ruoli da invitare?
24. Chi è titolare del dominio e può autorizzare eventuali modifiche DNS nella futura fase di pubblicazione?

### Contatti, privacy e gestione

25. Quali recapiti ufficiali, indirizzo e dati societari devono apparire sul sito? Chi approva le informazioni legali e l’eventuale informativa privacy/cookie?
26. Il modulo contatti è richiesto già nella demo o solo nel sito finale? Quali campi, destinatari, tempi di conservazione e strumenti di invio sono previsti?
27. Quali consensi, informative e avvisi sono necessari per immagini e dati dei minori? Chi approva i testi e gestisce richieste di accesso o rimozione?
28. Chi approva i contenuti prima della pubblicazione e qual è il tempo atteso per correzioni o richieste di rimozione?
29. Quali attività di manutenzione e supporto si aspettano dopo il lancio? Chi sarà il referente operativo?

## Fuori dallo scope della prima demo

- CMS e autenticazione amministrativa pronti per la produzione.
- Migrazione completa del sito attuale, del suo archivio blog, dei redirect e del posizionamento SEO per la messa online.
- Apertura della bustina promozionale prevista come fase successiva.
- Preventivo di sviluppo completo, costi ricorrenti e condizioni di manutenzione.
- Parere legale o conferma dei consensi: la demo mostra i flussi, ma la verifica è del legale.
