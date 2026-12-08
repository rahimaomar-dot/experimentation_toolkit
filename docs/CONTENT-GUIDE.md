# Content guide

How to change words, terms, references and pictures without breaking the design.

## Writing style

The toolkit is read by field staff, programme teams, analysts and partners. Keep it plain.

- Short sentences and everyday words. Explain a technical word the first time it appears, with a school example.
- No em dashes. Use a full stop, a comma or a colon.
- No "it is not X, it is Y" sentences, no inflated words, no closing summaries that repeat the section.
- Use Taleemabad examples where you can: Rumi, EGRA, EGMA, ASER, cluster coordinators.
- Back every rule with a source. Put a short citation after the sentence, for example `<span class="cite">(Bloom, 1995)</span>`, and make sure the full reference is on `references.html`.

## Where the content lives

| Content | File | Look for |
| --- | --- | --- |
| Home text and study list | index.html | `.study-list` |
| Study pages | ab-test.html ... rct.html | Between `<!-- PAGE CONTENT -->` and `<!-- END PAGE CONTENT -->` |
| Fact strip (minimum, recommended, size, indicator) | each study page | `<dl class="facts">` |
| Sources at the foot of a study page | each study page | `<h2>Sources for this page</h2>` |
| Dictionary entries | dictionary.html | `<div class="term" id="...">` |
| Protocol checklists | protocols.html | `<ul class="checklist">` |
| Timelines table | tools.html | `#timelines` |
| Full reference list | references.html | `<ul class="refs">` under each group heading |
| Gold, silver and bronze text | js/main.js | `TIERS` object |
| Study chooser questions | js/main.js | `Q` and `STUDIES` objects |

If you change a study's length or size, update it in all three places it appears: the study page's `.facts`, the home page `.study-list`, and the timelines table on `tools.html`.

## Add a dictionary term

1. In `dictionary.html`, copy an existing `<div class="term" id="...">...</div>` block and place it in alphabetical order.
2. Give it a unique, lowercase, hyphenated `id`. Put the term in `<dt>`; an abbreviation or alias goes in `<small>`.
3. Add a jump link in the `.az` list at the top: `<li><a href="#your-id">Your term</a></li>`.

The search box picks up new entries automatically.

## Add a protocol checklist item

Add an `<li>` to the right `.checklist`:

```html
<li><input type="checkbox" id="eth-9"><label for="eth-9">Your item.</label></li>
```

The `id` must be unique on the page, and the label's `for` must match it. Never reuse an old id for different text: saved ticks are keyed by id.

## Add a reference

On `references.html`, add an `<li>` to the right group:

```html
<li>Author, A., and Author, B. (2024). Title. <em>Journal</em>, 1(2), 3&ndash;4. <a href="https://doi.org/10.xxxx/xxxx" rel="noopener">doi.org/10.xxxx/xxxx</a></li>
```

Check the DOI first: open `https://api.crossref.org/works/<doi>` and confirm the title and authors match. If there is no DOI, link to the official page instead.

## Replace or add a page background

Each page has a full-page ocean background (see DESIGN-SYSTEM.md, Page backgrounds). On wide screens the whole picture shows on the right; on phones it fills the screen behind the text.

1. Start from a portrait image (A4 proportions work well) whose top fades into `#0d225f`, like the existing ones.
2. Remove any text from the picture. The page already shows the title, and text baked into images is not read by screen readers. Keep the main artwork in the lower two thirds and away from the far left, where the reading panel sits on wide screens.
3. Export as WebP, 1600 px wide, quality about 74. Keep each file under 150 KB if you can.
4. Save it as `assets/bg/<page>.webp`. Because assets are cached for a year, use a new file name when you replace one (for example `ab-v2.webp`).
5. Point the page's token at it in `css/style.css`:

```css
--page-bg-ab: url("../assets/bg/ab-v2.webp");
```

If the new picture is not A4 portrait, also set `--page-bg-ratio` (width divided by height) for that page, for example `body[data-page="ab"] { --page-bg-ratio: 0.74; }`.

Current backgrounds:

| Page | File in assets/bg | Artwork |
| --- | --- | --- |
| Home | home.webp | Wave with spray |
| Mini A/B test | ab.webp | Rolling waves |
| Retrospective | retrospective.webp | Watercolour wave |
| Qualitative | qualitative.webp | Great wave |
| Pre-pilot | pre-pilot.webp | Hills reflected in still water |
| Full pilot | full-pilot.webp | Whale shark |
| Phase-in | phase-in.webp | Humpback whale |
| Cluster RCT | rct.webp | Sea turtle |
| Protocols | protocols.webp | School of fish |
| Dictionary | dictionary.webp | Rising bubbles (drawn for the site in the same style) |
| Tools | tools.webp | Layered currents (drawn for the site) |
| References | references.webp | Light rays, sea grass and sand (drawn for the site) |
| Before You Dive | plan.webp | Jellyfish (drawn for the site) |

## Numbers that must stay consistent

| Fact | Appears on |
| --- | --- |
| Study lengths and sizes | Study page `.facts`, index.html `.study-list`, tools.html timelines, js/main.js `STUDIES` |
| Effect-size labels (0.05 / 0.20 SD) | dictionary.html, js/main.js SD slider, protocols.html |
| Balance thresholds (0.05 / 0.25 SD) | dictionary.html, protocols.html, js/main.js balance demo |
| RCT worked example (98 / 188 schools) | rct.html and its calculator link |
