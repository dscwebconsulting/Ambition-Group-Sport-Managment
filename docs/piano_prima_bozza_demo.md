# Piano ufficiale per la prima bozza e la demo

**Progetto:** nuovo sito Ambition Group Sport Management  
**Versione:** 1.2 — 6 dicembre 2026

**Base informativa:** brief del cliente, sito e profili pubblici. I dati pubblici e le discrepanze sono raccolti in info_cliente.md.

## Perimetro, decisioni e proposte

Il brief definisce il perimetro richiesto. Le decisioni comunicate dall’utente e dal cliente sono riportate separatamente. Le scelte di realizzazione non contenute nel brief sono indicate come proposte e non aggiungono requisiti al progetto.

| Voce | Stato | Decisione / nota |
|---|---|---|
| Dominio del progetto | Confermato dall’utente | [https://www.ambitiongroupsport.com](https://www.ambitiongroupsport.com) |
| Hosting attuale | Confermato dall’utente | o2switch SAS. È il servizio attuale, non una scelta confermata per il nuovo sito. |
| Hosting di produzione | Confermato dal cliente | Hostinger approvato il 6 dicembre 2026. L’account e gli accessi operativi restano da definire. |
| Motivazione Hostinger | Esperienza riferita dall’utente | L’utente segnala una buona integrazione AI, gestione chiara di hosting e dominio e possibilità di condividere l’account per dare autonomia al cliente. |
| Demo | Confermato dall’utente | Vercel va bene per la demo. Account/team, titolarità e accessi vanno definiti prima del deploy. |
| Aggiornamento contenuti | Confermato dal cliente | Va bene usare l’AI/coding agent. L’utente spiegherà al cliente come usarlo. Resta da definire se si userà il coding agent del cliente o l’integrazione AI che l’utente apprezza in Hostinger. |
| Framework e backend | Da definire insieme | La scelta tecnica sarà discussa dopo aver chiarito il backend esistente e i vincoli del cliente. |
| Fonte dei contenuti demo | Confermata dall’utente | Si riutilizzano le informazioni già pubblicate sul sito attuale; non si chiede al cliente di fornire di nuovo dati, testi o collegamenti. |
| Milestones | Chiarimento del cliente | “La nostra storia” racconta le tappe della carriera di George Atangana; quelle in “About” raccontano l’agenzia nel suo complesso. |
| Fotografie persone | Decisione per la demo | Si usano le foto già presenti sul sito attuale; diritti e consensi vanno verificati prima della pubblicazione online. Non si richiedono nuovi ritratti. |
| Completezza | Requisito confermato | La demo include tutte le pagine e tutte le figurine dei giocatori presenti sul sito attuale, in IT/EN/FR. Non verrà presentata una selezione di una o due pagine o giocatori. |
| Lingua principale e selettore | Confermati dal cliente | Inglese come lingua principale; selettore IT/EN/FR ben visibile all’ingresso. Il brief richiede URL diretti, ma non prescrive i percorsi esatti. |
| News | Requisito del brief | Link alle Stories/Highlights Instagram. Il brief non richiede un blog o la migrazione di un archivio. |

## Obiettivo della demo

Mostrare come l’identità di Ambition Group possa diventare un album digitale sfogliabile, moderno e mobile-first. La demo deve rendere chiaro in pochi secondi chi è l’agenzia, come accompagna un calciatore e come esplorare la rosa e la storia.

La demo verifica navigazione, leggibilità e qualità delle transizioni su desktop e telefono. Non costituisce il sito di produzione, l’integrazione dell’agente AI per aggiornare i contenuti o una verifica legale.

**Principio di completezza:** la demo comprende tutte le pagine previste, tutte le figurine dei giocatori presenti sul sito attuale e le versioni linguistiche IT/EN/FR. Nessuna pagina o giocatore viene lasciato fuori per ridurre il prototipo. Le informazioni si ricavano dal sito esistente; diritti e consensi delle immagini restano da verificare prima di pubblicare la demo online.

## Pubblico e risultato atteso

- **Primario:** giovani calciatori e famiglie.
- **Secondario:** club, direttori sportivi e partner.
- **Messaggio:** competenza, prossimità e gestione di carriera su misura.
- **Esito per il visitatore:** capire rapidamente cosa fa l’agenzia, trovare una scheda e saper come contattarla.

## Architettura informativa proposta

La mappa segue il brief: copertina più quattro sezioni. La sezione News è un collegamento alle Stories/Highlights Instagram, come indicato nel brief.

- **Copertina**
  - Logo, promessa e quattro ingressi ben distinguibili.
  - Selettore IT/EN/FR ben visibile fin dall’ingresso, come richiesto dal cliente.
  - Indice sempre raggiungibile con un solo tocco.
- **Giocatori**
  - Album giocatori.
  - Figurine speciali e traguardi.
  - News come link esterno alle Stories/Highlights Instagram, senza feed incorporato.
- **La nostra storia**
  - Sequenza cronologica a capitoli sulle tappe della carriera di George Atangana.
- **About**
  - Identità e metodo.
  - Servizi come pacchetto continuo.
  - Mercati e club.
  - Milestones dell’agenzia nel suo complesso.
  - Staff.
  - Contatti.
- **Impegno sociale**
  - Fondazione Franck Kessié e contenuto approvato dai titolari.

La distinzione tra le due serie di milestones è stata chiarita dal cliente: la prima riguarda la carriera di George Atangana; la seconda l’agenzia nel suo complesso.

L’inglese è la lingua principale e il selettore IT/EN/FR deve essere evidente all’ingresso. Il brief richiede URL diretti per le sezioni, senza specificare lo schema dei percorsi linguistici; lo schema verrà definito nell’implementazione. Ogni sezione richiesta avrà un URL diretto.

## Interazioni richieste e proposte di realizzazione

Il brief richiede animazioni brevi e accessibili, URL diretti per le sezioni e, su mobile, la visualizzazione di una pagina dell’album alla volta. I movimenti specifici descritti sotto sono proposte di realizzazione, non requisiti aggiuntivi del cliente.

| Passaggio | Comportamento proposto |
|---|---|
| Copertina → sezione | Breve animazione di pagina, coerente con l’idea dell’album. |
| Sezione → sottosezione | Animazione d’ingresso breve e specifica per Giocatori e About. |
| Copertina → Storia o Impegno sociale | Apertura diretta con un movimento distinto, ma coerente con l’album. |
| Fronte → retro figurina | Rotazione o ribaltamento leggero, con azione accessibile anche a tastiera. |
| Navigazione mobile | Una pagina alla volta, come da brief. Il gesto orizzontale e i pulsanti di navigazione sono proposte da valutare nella demo. |

Proposta tecnica: le transizioni restano decorative e i contenuti sono utilizzabili anche senza animazione; con “riduci movimento” si sostituisce il movimento con un cambio semplice.

## Direzione visiva: vincoli del brief e proposte

Il brief indica un album nostalgico di calcio in chiave moderna, i colori rosso e blu e l’esclusione di elementi riconducibili a Panini o altri marchi. Gli altri trattamenti seguenti sono proposte visive da valutare.

- Nostalgia del calcio d’epoca con gerarchia, spazi e tipografia contemporanei.
- Palette rosso e blu dell’agenzia; cuciture e materiali da album come dettagli.
- Carta e texture sobrie, fotografie autorizzate e cromie non eccessivamente ingiallite.
- Nessun nome, logo, formato o elemento grafico riconoscibile di Panini o altri marchi.

## Contenuto e gestione

### Completezza dei contenuti

La demo presentata copre l’intera mappa prevista, su desktop e telefono:

- tutte e quattro le sezioni, tutte le sottosezioni e i relativi URL;
- tutte le figurine dei giocatori presenti sul sito attuale, ognuna con fronte e retro;
- le milestones pertinenti alle sezioni richieste, ricavate dai contenuti pubblicati e organizzate secondo la distinzione tra carriera di George Atangana e traguardi dell’agenzia;
- tutte le informazioni pubblicate su staff, servizi, impegno sociale e contatti;
- contenuti e navigazione in italiano, inglese e francese su ogni pagina, riutilizzando le versioni presenti sul sito e mantenendo lo stesso contenuto informativo.

Il dossier cliente documenta eventuali discrepanze tra le pagine pubbliche. Per la demo si usa il contenuto attualmente pubblicato, senza chiedere al cliente di ricompilare le informazioni. Le fonti e le differenze tra pagine restano annotate nel dossier; non si aggiungono fatti per risolverle. La demo non si presenta con pagine o giocatori mancanti né con contenuti segnaposto.

### Strategia immagini

| Tipo di asset | Fonte e produzione | Uso e criteri |
|---|---|---|
| Giocatori | Foto già pubblicate sul sito attuale. Per la demo si usano i file disponibili sul sito; non si richiedono nuovi ritratti. | Una figurina per ogni giocatore presente sul sito, con la foto pubblicata corrispondente; taglio coerente, varianti responsive e testo alternativo. |
| Staff | Foto e ritratti già pubblicati sul sito attuale. | Si riutilizzano i materiali esistenti, con inquadratura e trattamento coerenti. |
| Figurine speciali e storia | Immagini e traguardi già pubblicati sul sito attuale, compresi i contenuti storici. | Si riorganizzano i materiali esistenti senza aggiungere fatti o traguardi nuovi. |
| Album e dettagli interattivi | Proposta: elementi grafici originali per il progetto, senza marchi o elementi distintivi di altri album. | Forma e stile da definire nella direzione visiva della demo. |
| Texture e fondali | Proposta: texture sobrie create per il progetto. | Da valutare nel concept visivo; non è un contenuto o requisito del brief. |

La scelta operativa per la demo è riutilizzare le foto del sito attuale; la loro presenza online non equivale a una licenza. Prima di pubblicare la demo online vanno confermati diritti, consensi e uso delle immagini dei minori. Non si chiedono al cliente nuove foto o informazioni per comporre la demo. Non si scaricano foto dai social e non si generano immagini che fingono di ritrarre persone reali.

Per i file riutilizzati si conserva la fonte. La verifica dei diritti, dei consensi e della procedura di rimozione per i minori segue quanto richiesto dal brief; l’ottimizzazione delle immagini è una scelta tecnica per rispettare il requisito di prestazioni su connessioni lente.

### Aggiornamento dei contenuti tramite AI

Il brief richiede che l’agenzia possa modificare autonomamente schede, testi e traduzioni e rimuovere rapidamente contenuti in caso di revoca del consenso. Il cliente ha accettato la proposta di usare l’AI/coding agent per queste modifiche; l’utente spiegherà al cliente come usarlo.

Non è stato scelto uno specifico agente né definito il modo in cui si collegherà al repository. L’utente riferisce una buona esperienza con l’integrazione AI di Hostinger; non è ancora deciso se usare quella o il coding agent del cliente. Proposta tecnica da definire in implementazione: circoscrivere le modifiche dell’agente ai contenuti, controllare che le tre lingue restino complete e visualizzare un’anteprima prima della pubblicazione. Questi controlli descrivono una possibile realizzazione, non requisiti aggiuntivi del brief.

Al momento non è previsto un CMS visuale dedicato. Hostinger è la piattaforma di hosting approvata; la scelta dell’hosting non determina quale strumento AI o CMS si userà.

## Prestazioni e accessibilità

I primi punti applicano i requisiti del brief; le tecniche sono proposte d’implementazione.

- Generare pagine e contenuti in modo leggero; usare immagini WebP/AVIF dimensionate, caricamento differito per immagini fuori schermo e font locali.
- Evitare video in autoplay, librerie di animazione pesanti e dipendenze indispensabili per leggere i contenuti.
- Verificare su rete lenta e telefoni di fascia media, con attenzione agli utenti in Africa occidentale.
- Supportare le animazioni accessibili e la riduzione del movimento richieste dal brief; focus, tastiera e testo alternativo sono accorgimenti tecnici proposti.
- Creare URL condivisibili per lingua e sezione; gestire back/forward, refresh e accesso diretto.

## Fasi e stima preliminare

La stima è un ordine di grandezza per la bozza e la demo, non un preventivo. I contenuti si ricavano dal sito attuale; la pubblicazione online dipende dalla verifica dei diritti d’uso delle immagini e dagli accessi tecnici.

| Fase | Attività | Durata indicativa | Uscita |
|---|---|---:|---|
| 0. Validazione | Mappatura dei contenuti pubblicati nelle pagine del sito attuale, verifica diritti/consensi immagini e accessi necessari | 1–2 giorni | Scheda requisiti, fonti contenuti e inventario asset |
| 1. UX e storyboard | Flussi desktop/mobile, mappa URL, stati e movimenti | 2–4 giorni | Storyboard navigabile e lista interazioni |
| 2. Direzione visiva | Copertina, pagina album, figurina, tipografia, palette e texture | 3–5 giorni | Concept visuale per revisione |
| 3. Demo interattiva | Realizzazione di tutte le pagine, del roster completo, delle tre lingue, delle immagini approvate e delle transizioni | 5–8 giorni | Demo completa e cliccabile su desktop e telefono |
| 4. Revisione | Controllo di tutte le pagine e schede, movimento ridotto, testi lunghi, immagini e rete lenta | 2–3 giorni | Lista correzioni e decisioni per il progetto completo |

**Totale indicativo:** 13–22 giorni lavorativi, da ricalcolare dopo la mappatura completa di pagine, giocatori, staff e milestones presenti sul sito. Il calendario parte dopo aver raccolto le immagini riutilizzabili, verificato diritti/consensi e definito gli accessi per la demo; le revisioni possono modificarlo.

## Criteri di accettazione della demo

- Le quattro sezioni sono raggiungibili dalla copertina e hanno URL diretti.
- Tutte le pagine previste e tutte le schede dei giocatori presenti sul sito attuale sono incluse, con IT/EN/FR.
- Le sezioni hanno URL accessibili direttamente e le tre lingue previste sono navigabili.
- Su mobile l’album presenta una pagina alla volta.
- Le animazioni sono brevi e rispettano l’impostazione di movimento ridotto.
- La demo rispetta i requisiti del brief su connessioni lente e dati/consensi dei minori.
- Non si usano elementi riconducibili a Panini o ad altri marchi di album.
- Non si omettono pagine o giocatori presenti nel sito attuale e non si usano contenuti inventati.

La doppia pagina desktop, il gesto di sfoglio e il ribaltamento interattivo delle figurine sono soluzioni da valutare nel concept: non sono criteri obbligatori del brief.

## Domande da sottoporre al cliente

Per la demo non si chiedono al cliente nuove informazioni di contenuto: roster, biografie, storia, servizi, impegno sociale, contatti e collegamenti si ricavano dal sito attuale. Le domande riguardano solo autorizzazioni, accessi e decisioni operative non deducibili dalle pagine pubbliche.

### Prima di condividere la demo online

1. L’agenzia conferma i diritti e i consensi per usare online le foto di giocatori e staff già pubblicate sul sito, incluse le trasformazioni in figurina e i ritagli? Per i minorenni, i consensi coprono questo uso e qual è il processo di rimozione dopo una revoca?
2. Quale account/team Vercel deve possedere la demo? Il link deve essere pubblico o limitato ai revisori?
3. Gli stemmi di club, competizioni e federazioni già presenti sul sito sono autorizzati per l’uso informativo nella demo? In caso contrario, saranno omessi.

### Prima dello sviluppo e della pubblicazione definitiva

4. Il backend o CMS attuale va mantenuto o integrato? Chi può concedere l’accesso tecnico o indicare il referente?
5. Si userà l’integrazione AI di Hostinger o il coding agent già usato dal cliente? Chi sarà autorizzato a usarlo e a revisionare le modifiche?
6. Chi sarà intestatario e amministratore dell’account Hostinger approvato? Quali permessi saranno assegnati al cliente tramite account sharing e chi gestirà DNS, posta, backup e rinnovi?

## Fuori dallo scope della prima demo

- Configurazione e spiegazione del flusso AI/coding agent: da definire in implementazione/consegna, non parte della demo visuale.
- Apertura della bustina promozionale prevista come fase successiva.
- Preventivo di sviluppo completo, costi ricorrenti e condizioni di manutenzione.
- La demo non sostituisce la verifica legale dei diritti d’immagine, dei consensi e delle informative.
