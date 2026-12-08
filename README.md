# Ambition Group Sport Management

Progetto per il nuovo sito web di Ambition Group Sport Management, concepito come un album digitale di figurine calcistiche dal tono nostalgico e dall’esperienza contemporanea.

## Documenti di progetto

- [Piano ufficiale per la prima bozza e la demo](docs/piano_prima_bozza_demo.md): struttura, requisiti, fasi, criteri di accettazione e domande da sottoporre al cliente.
- [Info cliente](info_cliente.md): dossier di ricerca con dati pubblici, requisiti del brief, fonti e punti da confermare.
- [Brief originale](brief/Brief%20sito%20web%20%E2%80%93%20Ambition%20Group%20Sport%20Management.pdf): documento consegnato per il progetto.

## Decisioni di avvio

- Dominio del progetto: <https://www.ambitiongroupsport.com>.
- Hosting attuale: o2switch SAS. Hostinger è stato approvato dal cliente per la produzione.
- L’utente riferisce buona integrazione AI, gestione di hosting/dominio chiara e condivisione dell’account utile per l’autonomia del cliente.
- La demo può essere ospitata su Vercel.
- Prima della pubblicazione della demo online vanno chiariti account e titolarità e verificati diritti e consensi delle fotografie.
- Per la demo si riutilizzano le informazioni pubblicate sul sito attuale e si includono tutte le pagine previste e tutti i giocatori presenti sul sito, in italiano, inglese e francese.
- L’inglese è la lingua principale; il selettore IT/EN/FR sarà ben visibile all’ingresso.
- Il cliente ha approvato l’aggiornamento dei contenuti tramite AI/coding agent; l’utente spiegherà al cliente come usarlo.
- “News” rimanda alle Stories/Highlights Instagram secondo il brief; il blog attuale non è richiesto nel nuovo sito.
- Le milestones di “La nostra storia” riguardano la carriera di George Atangana; quelle di “About” l’agenzia nel suo complesso.
- Il framework e il backend si definiranno dopo la demo e dopo aver raccolto i vincoli del sistema esistente. Resta da scegliere l’agente AI specifico.

## Stato del codice — demo v0.3 (8 dicembre 2026)

Prima demo navigabile dell'album, costruita da zero (lo scaffold precedente è stato rimosso).

- **Stack:** Astro + TypeScript (statico), three.js per la scena 3D dell'album, GSAP per le animazioni, font self-hosted (Archivo, DM Mono, Yellowtail). Niente Tailwind/Lenis/Embla: non servivano per questa esperienza.
- **Comandi:** `pnpm install`, `pnpm dev`, `pnpm build` (sito con un URL per sezione e lingua), `pnpm build:artifact` (anteprima a pagina singola con tutte le lingue), `pnpm images` (rigenera `public/img` da `assets/source`).
- **Contenuti (aggiornabili da AI/coding agent):** `src/content/players.json` (una voce per figurina; `"published": false` la toglie subito dal sito), `src/content/staff.json`, testi e traduzioni in `src/content/i18n/{en,it,fr}.json`.
- **Codice:** `src/components/Album.astro` (tutte le pagine dell'album), `src/scripts/scene.ts` (scena WebGL: copertina, pagine che si piegano, alette), `src/scripts/textures.ts` (grafiche procedurali e stampa delle pagine reali sulle pagine 3D), `src/scripts/app.ts` (navigazione, URL, transizioni), `src/styles/global.css`.
- **Navigazione:** copertina → sezione con una o più pagine che girano; sottosezioni con un "tuffo" (la tessera cliccata si solleva e diventa la doppia pagina); storia e impegno sociale con alette allacciate. Da ogni pagina: tasti Copertina e Indice nella barra in basso, frecce ai lati, linguette dei capitoli sul bordo dell'album, trascinamento della pagina (mouse o dito), frecce della tastiera.
- **Prestazioni:** nessun `backdrop-filter`/`mix-blend-mode`, risoluzione del canvas limitata a 1,5× con riduzione automatica se il dispositivo fatica, texture caricate sulla GPU prima della transizione.
- **Accessibilità e fallback:** con "riduci movimento" le pagine cambiano in dissolvenza; senza WebGL l'album è piatto; senza JavaScript i contenuti restano leggibili in colonna.

### Segnaposto e ipotesi da confermare

- Ruolo e bandiera dei giocatori (presente solo la Costa d'Avorio per Kessié, dato del sito); retro delle figurine.
- Traduzioni IT/FR: traduzioni di lavoro dal testo inglese pubblicato, da sostituire con i testi IT/FR del sito attuale.
- Valori esatti di rosso e blu, font, "Collezione 2026/27", easter egg (fodera con monogramma, N° 2004, lacci): proposte grafiche.
- Ritratto di Georges Atangana e foto dello staff: non disponibili. Le immagini in `assets/source/blog` e `assets/source/team` non sono usate perché dal nome non è certo chi ritraggano.
- Impegno sociale: solo struttura, in attesa dei contenuti approvati. Modulo contatti dimostrativo, informativa privacy/cookie da redigere.
- Logo: ricavato dal file più grande pubblicato (270 px); serve il vettoriale.

## Riservatezza

Il repository va mantenuto privato: contiene materiali del cliente e informazioni operative non destinate alla pubblicazione.
