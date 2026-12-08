# Design system

Theme: night ocean, editorial minimal, with quiet micro-interactions.

All values live as CSS custom properties in the `:root` block at the top of `css/style.css`. Selectors only reference tokens. To change the look, change a token, not a rule.

## Colour

### Palette

These six colours come from the designer's palette (`visuals/1.png` in the original brief).

| Token | Value | Used for |
| --- | --- | --- |
| `--ocean-900` | `#0d225f` | Page background, dark text on accent-filled buttons |
| `--ocean-700` | `#284496` | Middle of the gradients |
| `--ocean-500` | `#637dc8` | Gradients only (too dark for text on the background) |
| `--ocean-400` | `#7295d1` | Gradients |
| `--ocean-300` | `#7eace7` | Gradients |
| `--ocean-200` | `#a1d4f5` | Gradients, home accent |

### Surfaces and text

| Token | Value | Contrast on `--bg` | Used for |
| --- | --- | --- | --- |
| `--bg` | `var(--ocean-900)` | n/a | Body background. Never changes per page. |
| `--bg-deep` | `#0a1b4d` | n/a | Form inputs, footer |
| `--surface` / `--surface-strong` | translucent light blue | n/a | Panels, table headers, buttons |
| `--line` / `--line-strong` | translucent light blue | n/a | Borders and dividers |
| `--text` | `#e8f1fa` | 13.0 : 1 | Body text |
| `--text-dim` | `#b9cbe2` | 9.0 : 1 | Secondary text, labels, citations |
| `--text-on-light` | `var(--ocean-900)` | 6.3 : 1 or better on every accent | Text on accent-filled buttons, skip link and text selection |
| `--veil` | translucent navy | n/a | Header and study rail background |
| `--footer-bg` | `var(--bg-deep)` | n/a | Solid dark navy footer |

Semantic colours (`--good`, `--warn`, `--bad` and their `-bg` tints) appear only in status chips, and always with a word ("Good", "Adjust", "Problem"). Tier colours (`--gold`, `--silver`, `--bronze`) appear only in tier labels, also always with a word.

### Page accents

Each page has one accent. It is used for the active nav state, link hover, the small decorative line before the eyebrow label, focus outlines, `::selection`, checkbox and slider colour, and the filled state of toggle buttons. The background and body text never change between pages.

| Page | Token | Value | Contrast on `--bg` |
| --- | --- | --- | --- |
| Home | `--accent-home` | `#a1d4f5` | 9.4 : 1 |
| Dictionary | `--accent-dictionary` | `#9bcdf2` | 8.8 : 1 |
| Mini A/B test | `--accent-ab` | `#94c5f0` | 8.2 : 1 |
| Retrospective | `--accent-retrospective` | `#8ebeed` | 7.6 : 1 |
| Qualitative | `--accent-qualitative` | `#88b7eb` | 7.1 : 1 |
| Pre-pilot | `--accent-pre-pilot` | `#81b0e8` | 6.6 : 1 |
| Full pilot | `--accent-full-pilot` | `#7daae5` | 6.2 : 1 |
| Phase-in | `--accent-phase-in` | `#7ba6e1` | 5.9 : 1 |
| Cluster RCT | `--accent-rct` | `#79a2dd` | 5.7 : 1 |
| Protocols | `--accent-protocols` | `#c0e1f8` | 10.9 : 1 |
| Tools | `--accent-tools` | `#b0d3f2` | 9.5 : 1 |
| References | `--accent-references` | `#9fc0ea` | 7.9 : 1 |
| Before You Dive | `--accent-plan` | `#b8dcf6` | above 10 : 1 |

The study accents step from light to deeper blue along the palette, in the same order as the studies (quickest to longest). The mapping happens in rules like:

```css
body[data-page="ab"] { --accent: var(--accent-ab); }
```

To change a page's accent, change its `--accent-*` value. Check contrast against `#0d225f` (WebAIM contrast checker or Chrome DevTools); keep it at 4.5 : 1 or above because the accent is also used for link text on hover.

## Page backgrounds

Every page has a full-page ocean background. Nothing about it is in the HTML; it is set in CSS from `data-page`.

| Token | Value | Meaning |
| --- | --- | --- |
| `--page-bg-<page>` | `url("../assets/bg/<page>.webp")` | One per page: home, plan, dictionary, ab, retrospective, qualitative, pre-pilot, full-pilot, phase-in, rct, protocols, tools, references |
| `--page-bg` | set per page | The artwork in use. Defaults to the home artwork (used by 404). |
| `--page-bg-position` | `center bottom` | Where the artwork is anchored on tall screens |
| `--page-bg-ratio` | 0.707 | Width divided by height of the artwork (A4 portrait). Sets its width on wide screens. |
| `--page-bg-fade` | gradient mask | Softens the artwork's left edge on wide screens |
| `--ocean-gradient` | six stops, `#0d225f` to `#a0d3f4` | The design's gradient (sampled from visuals/2.png); fills the screen around the artwork |
| `--bg-shade` | navy, 15% at top to 55% at bottom | Darkens the artwork toward the deep navy of the design |
| `--reading-bg` | navy at 82% | Fill of the reading panel |
| `--reading-blur` | 6px | Blur behind the reading panel |

How it is drawn (see the "Full-page ocean background" block in `css/style.css`):

- `body::before`: `--bg-shade` over `--ocean-gradient`, fixed, full screen.
- `body::after`: `--bg-shade` over the artwork, fixed. Taller than 4/5: covers the screen. Wider: full height, `--page-bg-ratio` wide, on the right, faded on the left by `--page-bg-fade`.

To make the artwork lighter or darker, change the alphas in `--bg-shade`. Keep `--reading-bg` at 0.8 or more so the accent colours stay above 4.5 : 1 over the lightest part of any artwork.

## Typography

Two typefaces only, both self-hosted from `assets/fonts/`.

| Token | Value | Used for |
| --- | --- | --- |
| `--font-display` | Newsreader, then Georgia | Headings, the brand, large numbers, study names, formulas |
| `--font-body` | Public Sans, then system UI | Everything else |

| Token | Size | Typical use |
| --- | --- | --- |
| `--fs-xs` | 0.8125rem | Uppercase labels, chips |
| `--fs-sm` | 0.9375rem | Nav, captions, citations, tables |
| `--fs-base` | 1.0625rem | Body text |
| `--fs-md` | 1.25rem | Lede, fact values |
| `--fs-lg` | 1.5rem | h3, dictionary terms |
| `--fs-xl` | 2rem | h2, calculator results |
| `--fs-2xl` | clamp(2.25rem, 4.5vw, 3.5rem) | h1 |

Line heights: `--lh-tight` (headings), `--lh-body`, `--lh-lede`. Line length is capped by `--measure` (66ch).

## Spacing

All spacing uses 0.5rem steps:

| Token | Value |
| --- | --- |
| `--s-1` | 0.5rem |
| `--s-2` | 1rem |
| `--s-3` | 1.5rem |
| `--s-4` | 2rem |
| `--s-5` | 2.5rem |
| `--s-6` | 3rem |
| `--s-8` | 4rem |
| `--s-10` | 5rem |
| `--s-12` | 6rem |

## Layout

| Token | Value | Meaning |
| --- | --- | --- |
| `--max` | 72rem | Maximum content width (`.wrap`) |
| `--reading-w` | 48rem | Maximum width of the reading panel (`.reading`) |
| `--header-h` | 4rem | Header height, also used for sticky offsets |
| `--radius` / `--radius-lg` | 0.5rem / 1rem | Corner radii |

Breakpoints (written directly in media queries, because custom properties cannot be used there): 40rem (two-column grids), 48rem (wider gutters, sticky header, roomier reading panel). The background switches layout at aspect ratio 4/5: taller than that, the artwork covers the screen; wider, it is shown whole on the right.

## Motion and interaction

| Token | Value | Meaning |
| --- | --- | --- |
| `--dur` | 180ms | All transitions |
| `--ease` | ease | Easing |
| `--hover-scale` | 1.02 | Links and buttons on hover |
| `--press-scale` | 0.98 | Links and buttons while pressed |

Rules:

- Every link and button: on hover it scales to 1.02 and shows an accent underline (links) or accent border, inner underline and soft glow (buttons). Pressing scales to 0.98.
- Links are `display: inline-block` so that the scale works; `vertical-align: top` keeps multi-line links aligned with list numbers.
- Focus: every focusable element gets a 2px accent outline through `:focus-visible`.
- Magnetic pull on primary buttons and the cursor glow run only when `(pointer: fine) and (hover: hover)` matches, and never with reduced motion. This is checked in both CSS and JS.
- `prefers-reduced-motion: reduce` turns off every transform, the cursor glow and smooth scrolling. Only short colour and opacity changes remain.

## Custom cursor

| Token | Value |
| --- | --- |
| `--cursor` | `url("../assets/cursor/cursor.svg") 4 3, auto` |
| `--cursor-pointer` | `url("../assets/cursor/cursor-pointer.svg") 7 7, pointer` |

The two numbers after each URL are the hotspot (the pixel that clicks). The SVGs are dark blue (`#0d225f`) arrows with a light-blue glowing outline so they show on the dark background. Text inputs keep the normal text cursor. To change the cursor, edit the SVGs (keep them 32 x 32) or point the tokens at new files. The fallback after the comma is used if a browser rejects the image.

The soft glow that follows the mouse is a separate element (`.cursor-glow`) added by `js/main.js`. Its colours are `--glow-core`, `--glow-mid` and `--glow-edge`; its size is `--cursor-glow-size`.

## Class reference

| Class | What it is | Where |
| --- | --- | --- |
| `.wrap` | Centred container, max 72rem, side gutters | Header, rail, main, footer |
| `.skip` | "Skip to content" link, visible on keyboard focus | Every page |
| `.site-header`, `.brand`, `.site-nav` | Header bar, site name, main nav | Every page |
| `.study-rail` | Row of the 7 study pages under the header (no numbers) | Study pages |
| `.prose` | The main text column | Every page |
| `.reading` | Translucent navy panel that holds the page text over the background | Every page |
| `.eyebrow` | Small uppercase label above the h1, with accent line | Every page |
| `.lede` | Larger intro paragraph | Every page |
| `.dim`, `.small`, `.cite` | Secondary text, smaller text, citation | Throughout |
| `.facts` | Four-cell strip: minimum, recommended, size, indicator | Study pages |
| `.study-list` | Numbered list of studies with lengths | Home |
| `.table-wrap` | Scrollable, keyboard-focusable table container | All tables |
| `.tier--gold`, `--silver`, `--bronze` | Indicator tier label | A/B page |
| `.chip--good`, `--warn`, `--bad` | Status label with a word | Pilot page, balance demo |
| `.formula` | Display formula | Dictionary |
| `.note` | Callout with accent left border | Study pages |
| `.panel` | Boxed area for a tool or form | Tools, A/B, protocols, dictionary |
| `.controls`, `.control`, `.control--stack` | Slider grid and slider rows | Calculators |
| `.results`, `.result` | Calculator outputs | Calculators |
| `.segmented` | Group of toggle buttons (`aria-pressed`) | Tiers, power, balance demo |
| `.row` | Wrapping horizontal group | Buttons |
| `.btn`, `.btn--primary` | Link styled as a button; filled accent variant | Throughout |
| `.form`, `.field` | Form layout and labelled field | A/B design card |
| `.progress` | Small live status text | Forms, checklists |
| `.checklist` | Tickable protocol list | Protocols |
| `.choices` | Answer buttons in the study chooser | Tools |
| `.search`, `.az`, `.terms`, `.term` | Dictionary search, jump links, entries | Dictionary, references |
| `.refs` | Reference list | Study pages, references |
| `.steps-index` | Numbered jump links to the page's steps | Before You Dive |
| `.compare`, `.compare-card--weak`, `--strong` | Side-by-side comparison of two examples | Before You Dive |
| `.gate` | Numbered list of tests, each with a short explanation | Before You Dive |
| `.chain`, `.chain-link`, `.chain-arrow`, `.chain-n` | Three linked boxes with arrows (vertical on phones) | Before You Dive |
| `.flow` | Numbered steps joined by a line; the last step is filled | Before You Dive |
| `.checklist-plain` | Bulleted list with accent dots and dividers | Before You Dive |
| `.pager`, `.pager .next` | Previous and next page links | Study pages, protocols |
| `.site-footer`, `.foot-title` | Dark navy footer and its title | Every page |
| `.cursor-glow` | Pointer-following glow (added by JS) | Every page |
| `.visually-hidden` | Hidden visually, read by screen readers | Available |

## Accessibility checklist for any change

- Text contrast at least 4.5 : 1 (3 : 1 for large text and non-text marks).
- State never shown by colour alone: active links are bold and underlined; chips and tiers carry words.
- Every form control has a `<label>` or `aria-label`.
- Tables that may scroll sit in `.table-wrap` with `tabindex="0"`, `role="region"` and an `aria-label`.
- Decorative images use `alt=""` and `aria-hidden="true"`.
- Live results use `aria-live="polite"`.
