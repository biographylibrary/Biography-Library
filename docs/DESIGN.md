# Biography Library — Design system

Documento di riferimento per UI web, editor e export PDF.  
**Fonte di verità nel codice:** `tailwind.config.ts`, `app/globals.css`, `lib/ui-palette.ts`, `lib/pdf-export.ts`.

Ultimo aggiornamento: dicembre 2026.

---

## 1. Principi

- **Stile sobrio e leggibile:** toni beige/grigio, testo nero `#121212`, nessun peso bold globale (tutto a `font-weight: 400`); il grassetto (700) esiste solo nel testo scritto dall'autore (`.ProseMirror` e `.rich-text`) e nelle risposte di Echo (`.echo-reply`).
- **Tipografia:** sans (Noto Sans) per interfaccia e corpo; serif (Noto Serif) per i titoli (h1 a h6) e per il testo di lettura delle biografie e del PDF narrativo; nell'editor il corpo del testo è in sans e i titoli in serif.
- **Palette chiusa:** superfici e testi usano i token semantici (`bg-background`, `bg-card`, `text-muted-foreground`, …), avvisi e chip le classi `tone-*`. Niente scale Tailwind generiche (`amber`, `sky`, `emerald`, `red`, …) e niente esadecimali scritti nei componenti.
- **shadcn/ui + Radix:** componenti in `components/ui/`; non aggiungere altre librerie UI (vedi README).
- **Dark mode:** supportato via `class` su `<html>` (`next-themes`).
- **i18n:** nessuna stringa visibile hardcoded; 4 lingue UI (EN, IT, FR, DE) in `lib/i18n/translations.ts`.

---

## 2. Stack e configurazione

| Elemento | Valore |
|----------|--------|
| CSS | Tailwind CSS 3.4 + `tailwindcss-animate` |
| Componenti | shadcn/ui (`components.json`: style `default`, `baseColor` neutral, `cssVariables: true`, RSC) |
| Tema | `darkMode: ['class']` in `tailwind.config.ts` |
| Theme color (PWA, applicazione web installabile, e meta) | `#000000` (`app/layout.tsx`, `public/manifest.json`) |
| Background PWA | `#000000` (`public/manifest.json`) |

---

## 3. Tipografia (web)

### Font

- **Sans (UI + body):** Noto Sans — file `.woff2` locali in `public/fonts/noto-sans/` (pesi 400 e 700, normal e italic, sottoinsiemi `latin` e `latin-ext`; licenza in `public/fonts/LICENSE-NOTO.txt`).
- **Serif (titoli e testo ricco):** Noto Serif — file `.woff2` locali in `public/fonts/noto-serif/` (pesi 400 e 700, normal e italic, sottoinsiemi `latin` e `latin-ext`; i file `.ttf` nella stessa cartella sono usati da `lib/pdf-export.ts`).

Dichiarati in `app/globals.css` tramite `@font-face` (`font-display: swap`, nessuna dipendenza da `fonts.googleapis.com` o `fonts.gstatic.com`).

### Regole globali

- `*, *::before, *::after { font-weight: 400 !important; }` — l’interfaccia è a peso 400 ovunque.
- Il grassetto (peso 700) vale solo negli ambiti `.ProseMirror` (editor), `.rich-text` (lettura del testo dell’autore) e `.echo-reply` (risposte di Echo), fissati da `lib/__tests__/typography.test.ts`.
- `body`: `font-sans`, `background-color: var(--bg-main)`, `color: var(--text-primary)`.
- `h1`–`h6`: `font-serif`.

### Famiglie Tailwind

```ts
fontFamily: {
  sans: ['Noto Sans', 'sans-serif'],
  serif: ['Noto Serif', 'serif'],
}
```

### Accessibilità — dimensione UI

Preferenza utente in `profiles.ui_font_size`: `small` | `normal` | `large` | `extra-large`.

Scala su `document.documentElement.style.fontSize`:

| Impostazione | Scala |
|--------------|-------|
| small | 90% |
| normal | 100% |
| large | 115% |
| extra-large | 130% |

Componenti: `components/accessibility/font-size-control.tsx`, `lib/auth-context.tsx`.

### Editor — dimensione testo locale

Nel toolbar editor, dimensioni discrete in px: **14–20, 22, 24** (`components/editor/editor-font-size-control.tsx`), applicate al DOM TipTap.

---

## 4. Colori

### 4.1 Palette brand (ufficiale)

Sono i colori da cui nascono i token semantici e le classi `tone-*`. Le classi `brand-*` si usano direttamente solo dove un token non basta, per esempio le due scelte della Home (`bg-brand-greenLight`, `bg-brand-blue` con testo `text-brand-ink`). Per avvisi e chip vale la sezione 4.2.

| Token Tailwind | Hex | Uso tipico |
|----------------|-----|------------|
| `brand-ink` | `#121212` | Testo su superfici chiare |
| `brand-paper` | `#FFFFFF` | Sfondi pieni chiari |
| `brand-beigeLight` | `#FDFBF7` | Testo su sfondi scuri |
| `brand-beigeBg` | `#ECE9E4` | Sfondo neutro / card |
| `brand-greenLight` | `#C8DFBE` | Fondo positivo, `--accent` |
| `brand-greenDark` | `#5E685A` | Icone e testo positivi su chiaro, copertina grafica del catalogo |
| `brand-blue` | `#C4DAEB` | Fondo informativo |
| `brand-mustardLight` | `#EDE4B9` | Fondo di attenzione sopra una foto; testo in scuro |
| `brand-mustardDark` | `#DDCF88` | Fondo di attenzione (via `tone-warning`) |
| `brand-wine` | `#944454` | Errore e azioni di eliminazione (`--destructive`) |
| `brand-wineDark` | `#6D323E` | Testo errore forte su chiaro |

I colori chiari (`blue`, `greenLight`, `mustard*`, `beigeLight`, `paper`) non si usano come testo o icone su fondo chiaro.

**Hex in TypeScript:** `lib/ui-palette.ts` → `brandHex`.

**Vietato** per questi elementi: `bg-amber-*`, `bg-sky-*`, `bg-emerald-*`, `bg-red-*`, `text-rose-*`, ecc.

### 4.2 Avvisi e chip

Le classi stanno in `app/globals.css` e si adattano da sole al tema scuro. Le regole complete sono in testa a `lib/ui-palette.ts`; `notice-usage.test.ts` e `notice-contrast.test.ts` le controllano.

| Uso | Classi | Componente equivalente |
|-----|--------|------------------------|
| Riquadro di avviso | `notice tone-info`, `tone-success`, `tone-warning`, `tone-danger` | `<Alert variant="info">` e gli altri toni |
| Chip o etichetta | `tone-*` più la forma, senza `notice` | `<Badge variant="info">` e gli altri toni |
| Chip sopra una foto | `tone-on-image tone-*` | |

Il bordo è sempre la linea neutra e il testo sempre `brand-ink` in chiaro e `brand-beigeLight` in scuro: dentro un avviso la gerarchia si fa solo con la dimensione.

### 4.3 Token semantici (shadcn / HSL)

Definiti in `app/globals.css` come variabili HSL (`--background`, `--foreground`, `--primary`, `--destructive`, `--radius`, …) e mappati in `tailwind.config.ts` (`background`, `foreground`, `card`, `primary`, …).

Lo sfondo di pagine, intestazione e piè di pagina è `bg-background` (`#ECE9E4` in chiaro, quasi `#1F2121` in scuro): non va mai riscritto in esadecimale, altrimenti manca la variante scura.

**Pulsanti:** le varianti di `components/ui/button.tsx` bastano a tutto. L'azione principale è `default`, l'alternativa `outline`, ciò che elimina `destructive`; nelle `AlertDialogAction` si usa `buttonVariants({ variant: 'destructive' })`.

**Attese:** quando si aspetta una pagina o una sua parte si usa `components/page-loader.tsx`, che la annuncia anche ai lettori di schermo.

**Border radius:** `--radius: 0.75rem`; `lg` / `md` / `sm` derivati in Tailwind.

### 4.4 Variabili CSS di base

Poche variabili fuori dai token HSL restano in `globals.css`, lette da `body` e da `components/onboarding/onboarding-tour.css`. Non hanno classi Tailwind: nei componenti si usano i token semantici.

| Variabile | Chiaro | Scuro |
|-----------|--------|-------|
| `--bg-main` | `#ECE9E4` | `#1F2121` |
| `--bg-surface` | `#FDFBF7` | `#313535` |
| `--text-primary` | `#121212` | `#FDFBF7` |
| `--text-secondary` | `#616161` | `#B8B8B8` |
| `--border-global` | `hsl(var(--border))`, circa `#4D4D4D` | `hsl(var(--border))` |

Scala scura: pagina `#1F2121`, scheda `#313535`, fondo riempito `#404444`. Il testo secondario arriva a circa 6,3:1 sulla scheda e la linea a circa 3,5:1. Le coppie di colori (testo, bordo, muted distinto da card) sono fissate da `lib/__tests__/theme-contrast.test.ts`.

---

## 5. Testo ricco: editor e lettura

Stili in `app/globals.css` per `:is(.ProseMirror, .rich-text)` (area editor TipTap e sola lettura del testo dell’autore). Solo l’editor ha in più `outline` / `min-height`, placeholder e `.echo-just-changed`.

| Elemento | Stile |
|----------|--------|
| Area (solo `.ProseMirror`) | `min-height: 300px`, no outline |
| `h1` | `text-3xl font-serif`, margini verticali |
| `h2` | `text-2xl font-serif` |
| `h3` | `text-xl font-serif` |
| `p` | `mb-3 leading-relaxed` |
| Liste | `list-disc` / `list-decimal`, `pl-6` |
| `blockquote` | bordo sinistro `border-primary`, italic, `text-muted-foreground` |
| `hr` | `border-t-2 border-border` |
| Link | `text-primary underline` |
| `strong` | peso 700 (negli ambiti del grassetto) |
| Placeholder | `text-muted-foreground/50` su primo paragrafo vuoto |

La pagina di lettura usa `.rich-text`; `prose` e `not-prose` non esistono (il plugin typography non è installato).

---

## 6. Layout applicazione

- **Shell:** `flex flex-col h-screen overflow-hidden` (`app/layout.tsx`).
- **Header:** `ConditionalHeader` (fisso in alto).
- **Main:** `flex-1 overflow-auto min-h-0`. È l'unico `<main>` dell'app: le pagine aprono un `<div>`.
- **Footer:** sempre visibile in fondo, tranne nella pagina «Racconta», che toglie anche l'intestazione.
- **PWA:** prompt install + `manifest.json` (`short_name`: Biography, il nome sotto l’icona; «Biography Library» dove c’è spazio).

---

## 7. Export PDF (libro B5)

**Implementazione:** `lib/pdf-export.ts` (jsPDF).  
**Formato:** B5 **176 × 250 mm** (trim); stampa con bleed 182×256 mm citata in documentazione prodotto.

### 7.1 Font PDF

- **Noto Serif** (Regular, Bold, Italic, BoldItalic).
- Client: `/fonts/noto-serif`; server: `public/fonts/noto-serif`.
- Fallback documentato: Times New Roman se font non caricati.

### 7.2 Margini e impaginazione

| Costante | mm |
|----------|-----|
| `MARGIN_TOP` | 15 |
| `MARGIN_BOTTOM` | 20 |
| `MARGIN_SIDE` (interno ed esterno uguali) | 18 |
| `SAFE_MARGIN` | 5 |

- Pagine contenuto: margini laterali **simmetrici**, uguali per schermo e stampa.
- Capitoli in **sections mode**: inizio sezione su pagina **dispari** (salto pagina se pari).
- **Freeflow:** margine superiore corpo extra `FREEFLOW_EXTRA_TOP_MARGIN_MM` (10 mm).

### 7.3 Tipografia PDF

| Uso | pt |
|-----|-----|
| Corpo | 11 (`PT_BODY`, interlinea ×1.6) |
| Titolo capitolo (sections) | 22 (`PT_CHAPTER`) |
| Numero pagina | 10 (`PT_PAGE_NUM`) |
| Frontespizio — titolo | 28 |
| Frontespizio — autore | 11 |
| Crediti / back matter piccolo | 9 (`PT_CREDITS`) |
| Didascalie galleria | 9 (`PT_CAPTION`) |
| Copertina composita — titolo | 34 |
| Copertina composita — autore | 18 |

Il titolo della sezione compare solo all'inizio del capitolo in sections mode: nelle pagine di corpo non si ripete in cima.

### 7.4 Struttura documento (ordine attuale nel codice)

1. **Copertina** — `cover_a5` full bleed **oppure** composita `drawPhotoCover` (card beige + foto).
2. **Pagina bianca** — verso della copertina: tiene il frontespizio su una pagina dispari.
3. Opzionale: **pagina copyright autore** (`include_author_copyright_page`).
4. **Frontespizio interno** (autore + titolo centrati).
5. **Front matter** (se attivo): dedica → epigrafe → prefazione (`addSectionWithTitle`).
6. **Corpo** — sezioni narrative o freeflow unico blocco.
7. **Galleria foto** (se presente).
8. **Back matter** (se attivo): epilogo, ringraziamenti, crediti specifici.
9. **Scheda di permanenza** — identificativo UM, indirizzo e date, solo qui (`drawPermanenceTextPage`).
10. **Quarta di copertina** — card beige `drawBackCover` (logo, testi legali, footer).

### 7.5 Copertina composita (`drawPhotoCover`)

- Sfondo pagina: bianco.
- **Card titolo:** `#ECE9E4` (`brand-beigeBg`), raggio 6 mm, bordo 10 mm, padding interno 10 mm.
- Testo titolo/autore: `#121212`, allineato a sinistra e **in alto** nella card (come mockup `BL_Cover_demo`).
- La card titolo occupa ~38% dell’area utile verticale (230 mm); se il testo richiede più spazio, la card cresce e la foto si riduce (minimo foto 90 mm).
- **Card foto:** sotto la card titolo, gap 8 mm, **larghezza = card titolo** (156 mm), altezza = spazio residuo fino al margine inferiore (~62% area utile); immagine in **cover crop** con angoli arrotondati (raggio 6 mm).
- Layout calcolato in `lib/pdf/cover-composite-layout.ts`; raster foto browser in `lib/pdf/cover-photo-raster.ts`.
- Alternativa: immagine A5 custom (`cover_a5`) a tutta pagina.

### 7.6 Quarta di copertina

- Card **156 × 230 mm**, posizione (10, 10), raggio 5, fill `#ECE9E4`.
- Logo Biography Library (SVG path in codice), testi legali con adattamento automatico dimensione (9 pt, interlinea 1.6).
- Testi da traduzioni export (`backCoverDescription`, `backCoverPropertyStatement`, `backCoverAiStatement`, `backCoverFooter`).

### 7.7 Bozze (watermark)

`pdf_draft_iteration` 1–3 → etichetta diagonale su ogni pagina (DRAFT / SECOND DRAFT / THIRD DRAFT — FINAL REVIEW), multilingua.

### 7.8 Galleria nel PDF

Layout `biography_media.layout`:

| Layout | Comportamento |
|--------|----------------|
| `full-page` | Una foto per pagina |
| `two-vertical` | Due foto impilate (coppie consecutive) |
| `two-horizontal` | Due foto affiancate |
| `three-mixed` | Una grande sopra + due sotto |

Didascalie: italic, 9 pt, grigio `(80,80,80)`, centrate sotto l’immagine.

### 7.9 Catalogo / listing

Dopo PDF finale approvato: **JPEG pagina 1** come `listing_cover_url` (pipeline server); griglia e view pubblica preferiscono questo asset (vedi `ARCHITECTURE.md`).

---

## 8. Convenzioni UI da rispettare

1. **Colori di stato** → classi `tone-*` (sezione 4.2), oppure le varianti di `Alert` e `Badge`.
2. **Nuovi componenti** → shadcn in `components/ui/`, non nuove dipendenze UI.
3. **Stringhe** → `useTranslation()` + 4 lingue.
4. **PDF** → modifiche minime e mirate in `pdf-export.ts`; preflight `checkBiographyPdfReadiness` / `checkPdfPreflight`.
5. **Logo / identità** → SVG logo in PDF; `theme-color` e colori della PWA restano `#000000`.

---

## 9. Note su documentazione legacy

Documentazione esterna o chat precedenti possono ancora citare:

- copertina **teal** a sinistra + foto a destra;
- **drop cap** all’apertura capitolo;
- sequenza con pagine bianche / pagina logo esplicite.

**L’implementazione corrente** usa la copertina **beige card + foto** (o A5 full bleed via layout `cover_a5`), frontespizio interno senza drop cap nel codice, e la struttura elencata in §7.4. In caso di conflitto, **prevalere questo documento e `lib/pdf-export.ts`**.

Contesto Cursor aggiornato: `.cursor/rules/`, `PRD.md`, `PROGETTO.md`.

---

## 10. File sorgente (indice)

| File | Contenuto design |
|------|------------------|
| `.cursor/rules/ui-color-palette.mdc` | Regole palette brand (auto-attached su tsx/css) |
| `.cursor/rules/` | Rules Cursor (foundation, workflow, security) |
| `PRD.md` / `PROGETTO.md` | Requisiti prodotto e specifica funzionale |
| `lib/ui-palette.ts` | Hex della palette e regole per avvisi e chip |
| `tailwind.config.ts` | `brand`, font, radius, token semantici |
| `app/globals.css` | CSS variables, ProseMirror, body |
| `components.json` | Config shadcn |
| `lib/pdf-export.ts` | Layout PDF B5 |
| `public/manifest.json` | Colori PWA |
| `app/layout.tsx` | theme-color, shell |
| `ARCHITECTURE.md` §7 | Panoramica PDF export |
| `components/accessibility/font-size-control.tsx` | Scala UI accessibilità |

---

*Biography Library — AGPL-3.0*
