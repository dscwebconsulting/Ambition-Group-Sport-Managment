# Proposta Stack Tecnologico — Ambition Group Sport Management

**Stato:** Proposta tecnica (da confermare prima di installare framework o dipendenze)  
**Data:** 7 dicembre 2026  
**Riferimenti di qualità indicati:** [Unique Sports Group](https://www.uniquesg.com/), [Epic Sports](https://www.epicsports.football/)  
**Vincoli di progetto:** vedi [AGENTS.md](AGENTS.md), [info_cliente.md](info_cliente.md) e [docs/piano_prima_bozza_demo.md](docs/piano_prima_bozza_demo.md).

> [!NOTE]
> Questo documento raccoglie una **proposta tecnica** orientata al front-end e agli strumenti di supporto per lo sviluppo con AI/coding agent. Secondo le regole di progetto, nessun framework o backend viene scelto né installato prima di aver chiarito i vincoli del backend esistente e del piano Hostinger previsto per la produzione.

---

## 1. Analisi dei siti di riferimento

Dall'analisi di **[uniquesg.com](https://www.uniquesg.com/)** ed **[epicsports.football](https://www.epicsports.football/)** emerge il livello qualitativo atteso:

- **Estetica editoriale e immersiva:** forte impatto visivo, tipografia grande e autorevole, griglie pulite per roster e sedi, resa fotografica di alto livello.
- **Motion design curato:** animazioni guidate dallo scroll, ingressi temporizzati, micro-interazioni fluide al passaggio del mouse e profondità tra livelli grafici.
- **Infrastruttura snella:** *Epic Sports* adotta un approccio basato su CDN globale (Cloudflare) e analytics cookie-free (Plausible) per mantenere velocità elevata e pulizia lato privacy.

### Adattamento ai vincoli di Ambition Group
A differenza di un sito costruito su Webflow (come *Epic Sports*), questo progetto richiede:
1. **Hosting di produzione su Hostinger** (con demo ospitabile su **Vercel**).
2. **Aggiornamenti tramite AI / coding agent** su contenuti strutturati, senza CMS visuali pesanti.
3. **Prestazioni elevate su connessioni lente** (con attenzione all'Africa occidentale) e **accessibilità** (tastiera e `prefers-reduced-motion`).
4. **Identità visiva specifica:** album nostalgico di calcio in chiave moderna, palette rosso e blu, senza elementi riconducibili a Panini o altri marchi.

---

## 2. Stack Core Consigliato (Proposta)

| Livello | Scelta proposta | Motivazione |
|---|---|---|
| **Framework** | **Astro + TypeScript (SSG)** | Genera file statici puri (`dist/`) compatibili con qualsiasi piano Hostinger e con Vercel. Invia zero JavaScript di default al browser (*Islands Architecture*) e supporta nativamente le **View Transitions** e il routing multilingua (`EN`/`IT`/`FR`). |
| **Contenuti & Dati** | **Astro Content Collections + Zod** | Giocatori, staff, milestones e traduzioni vivono in file locali JSON/YAML/Markdown tipizzati e validati. Ideale per modifiche sicure e deterministiche da parte di un coding agent. |
| **Styling** | **Tailwind CSS v4 + Design Tokens CSS** | Griglie responsive rapide con Tailwind e variabili CSS custom per palette rosso/blu, ombreggiature, bordi e dettagli grafici dell'album. |
| **Interattività UI (opzionale)** | **Isole React / Preact** (solo dove serve) | Usate esclusivamente per componenti complessi che richiedono gestione stato o accessibilità avanzata (es. indice rapido, modali, form contatti), lasciando il resto in HTML/CSS puro. |
| **Modulo Contatti** | **Endpoint PHP dedicato su Hostinger** (o form service per la demo) | Mantiene l'intero sito statico gestendo solo l'invio email del form contatti senza richiedere un server Node.js o un database. |

### Alternativa valutata
- **Next.js (`output: 'export'`) o SvelteKit (`adapter-static`):** validi se si desidera un'architettura interamente SPA con stato persistente tra pagine, ma con bundle JS iniziale generalmente più pesante rispetto ad Astro (soprattutto con React/Next.js) su reti lente.

---

## 3. Pack di Strumenti (Lista Utente Ordinata e Valutata)

Gli strumenti proposti sono ordinati per fase del flusso di lavoro (*Workflow AI → UI → Animazioni*).

### A. Direzione Artistica e Controllo Qualità AI ("Anti AI-Slop")

1. **[Taste Skill](https://www.tasteskill.dev/)** (`npx skills add Leonxlnx/taste-skill`)
   - **Ruolo:** Skill di art direction e regole di layout da applicare **prima** di generare il codice.
   - **Utilità nel progetto:** **Alta.** Impone gerarchia tipografica forte, spaziature calibrate e impaginazione editoriale, evitando layout generici e ripetitivi.
2. **[Unslop](https://github.com/heydamir/unslop)** (`heydamir/unslop`)
   - **Ruolo:** Skill di audit e refactoring estetico in 9 passaggi (*Spacing → Color → Icons → Copy → Typography → Layout → Details → Visuals → Motion*) da applicare **dopo** la prima bozza.
   - **Utilità nel progetto:** **Alta.** Utile in fase di rifinitura per eliminare cliché grafici e dare coerenza ai dettagli dell'album.

### B. Fondamenta UI, Componenti e Grafici

*(Nota tecnica: questi strumenti appartengono all'ecosistema React + Tailwind; in Astro si usano solo all'interno di isole interattive).*

3. **[shadcn/ui](https://ui.shadcn.com/)**
   - **Ruolo:** Componenti accessibili (Radix/Base UI + Tailwind) copiati direttamente nel repository.
   - **Utilità nel progetto:** **Alta per controlli e accessibilità** (selettore `EN`/`IT`/`FR`, modali, drawer mobile, form), da stilizzare completamente con il tema dell'album.
4. **[21st.dev](https://21st.dev/)**
   - **Ruolo:** Marketplace/registry di blocchi UI animati e componenti creativi.
   - **Utilità nel progetto:** **Media (con cautela).** Buono come fonte d'ispirazione per singole interazioni o timeline, evitando blocchi dall'estetica SaaS/corporate o troppo pesanti.
5. **[Kokonut UI](https://kokonutui.com/)**
   - **Ruolo:** Libreria di componenti React animati con Tailwind e Motion, orientata ad app e interfacce AI.
   - **Utilità nel progetto:** **Bassa / Opzionale.** Poco allineata all'estetica editoriale calcistica; utile solo per micro-componenti isolati se necessario.
6. **[Bklit UI](https://bklit.com/)**
   - **Ruolo:** Libreria di grafici e data visualization per React / `shadcn/ui`.
   - **Utilità nel progetto:** **Non necessaria al momento.** Il brief non prevede grafici statistici complessi; valutabile solo in futuro se si volessero aggiungere grafici tecnici sul retro delle figurine.

### C. Motore di Animazione e Storytelling

7. **[GSAP](https://gsap.com/)** (`ScrollTrigger`, `SplitText`)
   - **Ruolo:** Motore standard per coreografie temporizzate, animazioni allo scroll e animazioni tipografiche.
   - **Utilità nel progetto:** **Molto alta.** Ideale per la copertina e per le sequenze cronologiche (*La nostra storia* e *About*), dosato in modo selettivo per non appesantire il caricamento.
8. **[Motion](https://motion.dev/)** (ex Framer Motion, disponibile anche in Vanilla JS)
   - **Ruolo:** Animazioni fisiche (*spring*), gesti touch/drag e transizioni di layout.
   - **Utilità nel progetto:** **Molto alta.** Perfetto per il ribaltamento fronte/retro delle figurine e le micro-interazioni tattili dell'album, con supporto nativo per `prefers-reduced-motion`.
9. **[Anime.js](https://animejs.com/)**
   - **Ruolo:** Libreria leggera e framework-agnostic per animazioni DOM e tracciati SVG.
   - **Utilità nel progetto:** **Alternativa leggera.** Consigliata solo se si sceglie di animare principalmente SVG (cuciture, timbri, cornici) evitando di caricare sia GSAP che Anime.js nello stesso bundle.

---

## 4. Strumenti Aggiuntivi Consigliati

Per colmare il divario tra un buon sito e il livello di *Unique SG* / *Epic Sports* mantenendo alte le prestazioni:

1. **[Lenis](https://lenis.darkroom.engineering/)**
   - Smooth scroll leggero sincronizzabile con `GSAP ScrollTrigger`. Migliora drasticamente la fluidità percepita su desktop; va disattivato automaticamente quando è attivo `prefers-reduced-motion`.
2. **[Embla Carousel](https://www.embla-carousel.com/)**
   - Carosello ultra-leggero (~7 KB, zero dipendenze) ideale per implementare il requisito mobile del brief: **una pagina dell'album alla volta con scorrimento laterale fluido**.
3. **Font self-hosted ([Fontsource](https://fontsource.org/) / WOFF2 locali)**
   - Abbinamento tra un font *Display* editoriale/sportivo (per numeri figurina, titoli e copertina) e un *Sans* leggibile, caricati localmente senza richieste esterne a Google Fonts.
4. **Ottimizzazione Asset (`Sharp` + SVG inline)**
   - Generazione automatica di immagini **AVIF/WebP** responsive con `loading="lazy"` per le foto esistenti; utilizzo di **SVG inline** per cuciture, timbri e texture leggere dell'album.
5. **Delivery & Analytics per la produzione:**
   - **Cloudflare** davanti a Hostinger (CDN edge globale e compressione Brotli, utile per l'Africa occidentale).
   - **[Plausible](https://plausible.io/)** o **[Umami](https://umami.is/)**: analytics leggeri e cookie-free (come su *Epic Sports*).

---

## 5. Prossimi passi prima dello sviluppo

1. Confermare il **tipo di piano Hostinger** (Shared/Cloud vs VPS) e verificare come è gestito oggi il modulo contatti su `o2switch SAS`.
2. Confermare l'approvazione dello stack proposto (**Astro + TypeScript + Tailwind + GSAP/Motion + Lenis**).
3. Solo dopo la conferma, procedere con lo scaffold del progetto e l'integrazione delle skill (`Taste Skill`, `Unslop`).
