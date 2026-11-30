# JavaScript

All behaviour lives in `js/main.js`: one file, no dependencies, wrapped in a single function so nothing leaks into the global scope. It is loaded with `defer` on every page.

Each feature starts by looking for its elements. If they are not on the page, the feature does nothing. That is why one script can serve all pages.

The site reads fully without JavaScript. Only the tools, the sound and the cursor glow need it.

## Shared helpers (top of the file)

| Name | Purpose |
| --- | --- |
| `reduceMotion` | `matchMedia("(prefers-reduced-motion: reduce)")` |
| `finePointer` | `matchMedia("(pointer: fine) and (hover: hover)")` |
| `store.get(key)` / `store.set(key, value)` | `localStorage` wrapped in try/catch, so private windows do not break the page |
| `$(selector)`, `$$(selector)` | Query one element or all elements |
| `fmt(n)` | Number with thousands separators |
| `erf`, `phi` | Normal distribution, used to turn SD effects into percentiles |
| `tq(z, df)` | Converts a normal quantile to an approximate t quantile (Cornish-Fisher) |
| `ordinal(n)` | 58 becomes "58th" |

## Features and the elements they use

### Cursor glow

Adds `<div class="cursor-glow">` to the body. It follows the mouse with easing. It runs only for a real mouse, with a fine pointer that can hover, and never with reduced motion. Style: `.cursor-glow` in CSS.

### Magnetic buttons

Targets `.btn--primary` and any element with `data-magnetic`. The button leans a few pixels toward the mouse. Same pointer and motion checks as the glow.

### Sound

| Element | Role |
| --- | --- |
| `.sound-toggle` | Header button. Its `aria-pressed` and text change between "Sound off" and "Sound on". |
| `assets/sounds/droplet.wav` | The sound file, volume 0.35 |

- Off by default. The choice is saved in `localStorage` key `tk-sound`.
- When on, any click on a button, `.btn` or link plays the sound.
- With reduced motion, the toggle is disabled and no sound plays.

To change the sound, replace `droplet.wav` (keep it short and quiet) or change the path in the `sound()` block.

### SD slider (dictionary.html)

| ID | Role |
| --- | --- |
| `#sd-slider` | Range input, 0 to 0.6 SD |
| `#sd-out` | Shows the chosen value |
| `#sd-text` | Sentence with the percentile, points on a 10-point-SD test, and the size label |

Size labels follow Kraft (2020): under 0.05 small, 0.05 to 0.20 medium, 0.20 or more large.

### Dictionary filter (dictionary.html)

`#term-filter` hides any `.term` whose text does not contain the search words. `#filter-status` announces how many entries match.

### MDE and sample-size calculator (tools.html)

| ID | Role |
| --- | --- |
| `#mde-calc` | Wrapper. The feature runs only if this exists. |
| `#c-schools`, `#c-per-school`, `#c-icc`, `#c-r2-school`, `#c-r2-student`, `#c-target` | Range inputs |
| `#o-schools` ... `#o-target` | Live value next to each slider (same suffixes) |
| `#c-power button[data-power]` | 80% / 90% toggle (`aria-pressed`) |
| `#r-mde`, `#r-mde-s` | MDE result and its percentile sentence |
| `#r-de`, `#r-de-s` | Design effect and effective sample size |
| `#r-need`, `#r-need-s` | Schools needed for the target effect, plus a 10% drop-out buffer |

Formula (Bloom, Richburg-Hayes and Black, 2007), with an even split (P = 0.5):

```
MDE = M × sqrt( ICC·(1 − R²school) / (P(1−P)·J)  +  (1 − ICC)·(1 − R²student) / (P(1−P)·J·m) )
M   = t(0.975, J−2) + t(power, J−2)
Design effect = 1 + (m − 1) × ICC
```

J is the number of schools and m is students per school. "Schools needed" solves the same formula for J, iterating because M depends on J, and rounds up to an even number.

**Pre-filling from a link.** Any slider can be set from the URL with its ID minus the `c-` prefix:

```
tools.html?schools=98&per-school=20&icc=0.2&r2-school=0.5&r2-student=0.4&target=0.2#calculator
```

The RCT page uses this link for its worked example.

### A/B sample size (ab-test.html)

| ID | Role |
| --- | --- |
| `#ab-base`, `#ab-base-out` | Current rate (A) |
| `#ab-lift`, `#ab-lift-out` | Change worth detecting, in percentage points |
| `#ab-n`, `#ab-total` | Students per arm and in total |
| `#ab-rule` | The quick "16 × p(1 − p) ÷ d²" rule for comparison |

Uses the standard two-proportion formula at 80% power and 5% two-sided significance.

### Indicator tiers (ab-test.html)

`#tier-buttons button[data-tier]` switches the table in `#tier-box`. The text for each tier is in the `TIERS` object inside the script. Edit it there.

### A/B design card (ab-test.html)

`#design-card` is a form. Every input and select is saved to `localStorage` key `tk-card` as the visitor types. `#card-progress` counts filled fields. `#card-reset` clears saved answers. The form never submits anywhere.

### Study chooser (tools.html)

Renders into `#chooser-box`. Two objects inside the script drive it:

- `STUDIES`: each study's name, page, question and usual length.
- `Q`: the questions. Each answer points to another question key (for example `"q3"`) or to a result (`"r:rct"`).

To change the decision path, edit `Q`. To add a study, add it to `STUDIES` and point an answer at `"r:<key>"`. Focus moves to each new question heading for keyboard and screen-reader users.

### Protocol checklists (protocols.html)

Every `.checklist` is handled automatically. Each checkbox needs a unique `id`; ticks are saved in `localStorage` key `tk-ticks`, keyed by that id. A `.progress` paragraph placed directly before the list shows "n of m done".

### Balance demo (protocols.html)

| ID | Role |
| --- | --- |
| `#balance-method button[data-method]` | `simple` (coin toss) or `block` (by region, paired on baseline score) |
| `#balance-redraw` | New random draw |
| `#balance-seed` | Shows the draw number |
| `#balance-regions` | Schools per region per arm |
| `#balance-body` | Table rows: arm means, standardised difference, status chip |

The 40 schools are generated from a fixed seed, so everyone sees the same example data. Status thresholds follow the What Works Clearinghouse: under 0.05 Good, up to 0.25 Adjust, above that Problem. To change the example, edit the region array (name, number of schools, mean enrolment, mean baseline score) and `TRAITS`.

## localStorage keys

| Key | Holds |
| --- | --- |
| `tk-sound` | `true` when sound is on |
| `tk-card` | A/B design card answers |
| `tk-ticks` | Protocol checklist ticks |

Everything stays in the visitor's own browser. Nothing is sent anywhere.

## Testing after a change

1. Serve the folder (`python -m http.server 8000`) and open the page you changed.
2. Open DevTools and check the Console has no errors.
3. Try the feature with the keyboard only (Tab, Space, Enter, arrow keys on sliders).
4. In DevTools, open Rendering and emulate `prefers-reduced-motion: reduce`. Check that nothing moves and sound is disabled.
5. Run `node --check js/main.js` if you have Node installed.
