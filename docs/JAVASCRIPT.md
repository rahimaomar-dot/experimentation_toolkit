# JavaScript

Behaviour lives in two files, both without dependencies:

- `js/main.js`: every interactive feature. Wrapped in a single function so nothing leaks into the global scope. Loaded with `defer` on every page.
- `js/crt-math.js`: the power calculations for the MDE calculator, as pure functions (no page access). Loaded only on `tools.html`, before `main.js`, and exposed as `window.CRTMath`. Node can `require()` it, which is how the unit tests run.

Each feature starts by looking for its elements. If they are not on the page, the feature does nothing. That is why one script can serve all pages.

The site reads fully without JavaScript. Only the tools and the cursor glow need it.

## Shared helpers (top of the file)

| Name | Purpose |
| --- | --- |
| `reduceMotion` | `matchMedia("(prefers-reduced-motion: reduce)")` |
| `finePointer` | `matchMedia("(pointer: fine) and (hover: hover)")` |
| `store.get(key)` / `store.set(key, value)` | `localStorage` wrapped in try/catch, so private windows do not break the page |
| `$(selector)`, `$$(selector)` | Query one element or all elements |
| `fmt(n)` | Number with thousands separators |
| `erf`, `phi` | Normal distribution, used to turn SD effects into percentiles |
| `ordinal(n)` | 58 becomes "58th" |

## Features and the elements they use

### Cursor glow

Adds `<div class="cursor-glow">` to the body. It follows the mouse with easing. It runs only for a real mouse, with a fine pointer that can hover, and never with reduced motion. Style: `.cursor-glow` in CSS.

### Magnetic buttons

Targets `.btn--primary` and any element with `data-magnetic`. The button leans a few pixels toward the mouse. Same pointer and motion checks as the glow.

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

Two-level cluster randomised trial (schools randomised, students tested) with baseline covariate adjustment. The maths is in `js/crt-math.js`; the block in `main.js` only reads inputs and writes outputs.

| ID | Role |
| --- | --- |
| `#mde-calc` | Wrapper. The feature runs only if this exists and `window.CRTMath` is loaded. |
| `#c-schools` (J), `#c-per-school` (n), `#c-icc` (rho), `#c-target` (delta) | Range inputs |
| `#c-r2-school` (R2_S), `#c-r2-student` (R2_W) | Range inputs for the baseline covariates' R-squared at each level |
| `#o-schools` ... `#o-target` | Live value next to each slider (same suffixes) |
| `#c-power button[data-power]` | Power toggle. Exactly two options: 0.8 and 0.9. |
| `#r-mde`, `#r-mde-s` | MDE (SD units) and the percentile sentence |
| `#r-deff-adj`, `#r-deff-s` | Covariate-adjusted design effect and the adjusted ICC |
| `#r-neff`, `#r-neff-s` | Effective sample size |
| `#r-need`, `#r-need-s` | Schools needed for delta (even number) and the 10% drop-out buffer |

Defaults: J = 100, n = 20, rho = 0.20, R2_S = 0.50, R2_W = 0.40, delta = 0.20, power = 80%. The page always uses the fixed multiplier (2.80 at 80%, 3.24 at 90%). `crt-math.js` still supports a t-based multiplier (`exactT: true`, df = J - 2) for engineers, but the page does not offer it. Fixed assumptions: P = 0.5 (so P(1 - P) = 0.25), two-sided alpha = 0.05, equal cluster size.

Formulas, as implemented in `js/crt-math.js` (Bloom, Richburg-Hayes and Black, 2007; Dong and Maynard, 2013; Raudenbush and Bryk, 2002):

```
(1) MDE       = M * sqrt( rho*(1-R2_S) / (P*(1-P)*J) + (1-rho)*(1-R2_W) / (P*(1-P)*J*n) )
(2) M         = t_alpha/2 + t_power      fixed: 1.96 + 0.84 = 2.80 (80%), 1.96 + 1.28 = 3.24 (90%)
                                         t-based: Cornish-Fisher t quantiles with df = J - 2 (schools, not students)
(3) rho_adj   = rho*(1-R2_S) / ( rho*(1-R2_S) + (1-rho)*(1-R2_W) )
(4) DEFF_adj  = 1 + (n-1)*rho_adj
(5) DEFF      = 1 + (n-1)*rho                          (unadjusted; used in tests only, not shown)
(6) N_eff     = J*n / DEFF_adj
(7) J_needed  = (M^2 / delta^2) * ( rho*(1-R2_S) / (P*(1-P)) + (1-rho)*(1-R2_W) / (P*(1-P)*n) )
                rounded up to an even number; buffer = J_needed * 1.10, rounded up to even
```

With the t-based multiplier (engineers only), M depends on J, so (7) is iterated until it settles.

The percentile sentence uses the normal CDF of the MDE: a child at the 50th percentile who gains d SD moves to percentile 100 * Phi(d). (Phi(d/2) would understate the shift.)

Worked check with the defaults: the bracket in (7) is 0.2*0.5/0.25 + 0.8*0.6/(0.25*20) = 0.496, so MDE at J = 100 is 2.80 * sqrt(0.00496) = 0.197 SD, and J_needed = 196 * 0.496 = 97.2, rounded up to 98 schools (108 with the buffer). The calculator shows the adjusted design effect, about 4.3 (4.8 before adjustment).

**Unit tests.** `tests/crt-math.test.js` checks: the two multipliers; that with R2_S = R2_W = 0 formula (1) equals the unadjusted CRT MDE and (4) equals (5); the default values above; that 90% power raises MDE and J_needed; that raising either R-squared never raises MDE or J_needed; and that (7) inverts (1). Run:

```
node tests/crt-math.test.js
```

**Pre-filling from a link.** Any slider can be set from the URL with its ID minus the `c-` prefix:

```
tools.html?schools=98&per-school=20&icc=0.2&r2-school=0.5&r2-student=0.4&target=0.2#calculator
```

The RCT page uses this link for its worked example.

### Tooltips

`.tip` holds a `.tip-btn` button and a `.tip-text` element with `role="tooltip"`, linked by `aria-describedby`. The text shows on hover and on focus (CSS). Pressing Escape while the button has focus closes it (`main.js`).

### A/B sample size (ab-test.html)

| ID | Role |
| --- | --- |
| `#ab-base`, `#ab-base-out` | Current rate (A) |
| `#ab-lift`, `#ab-lift-out` | Change worth detecting, in percentage points |
| `#ab-n`, `#ab-total` | Students per arm and in total |
| `#ab-rule` | The quick "16 × p(1 − p) ÷ d²" rule for comparison |

Uses the standard two-proportion formula at 80% power and 5% two-sided significance.

### Indicator tiers (ab-test.html)

`#tier-buttons button[data-tier]` switches the table in `#tier-box`. The text for each tier is in the `TIERS` object inside the script. Edit it there. An empty example (as for bronze) hides the "Taleemabad example" row.

### A/B design card (ab-test.html)

`#design-card` is a form. Every input and select is saved to `localStorage` key `tk-card-v3` as the visitor types. `#card-progress` counts filled fields. `#card-reset` clears saved answers. The form never submits anywhere.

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
| `tk-card-v3` | A/B design card answers |
| `tk-ticks` | Protocol checklist ticks |

Everything stays in the visitor's own browser. Nothing is sent anywhere.

## Testing after a change

1. Serve the folder (`python -m http.server 8000`) and open the page you changed.
2. Open DevTools and check the Console has no errors.
3. Try the feature with the keyboard only (Tab, Space, Enter, arrow keys on sliders).
4. In DevTools, open Rendering and emulate `prefers-reduced-motion: reduce`. Check that nothing moves.
5. If you have Node installed, run `node --check js/main.js` and, after any change to the calculator maths, `node tests/crt-math.test.js`.
