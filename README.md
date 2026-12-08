# Experimentation Toolkit

A static website, built for Taleemabad, that guides staff through designing and running studies in schools: mini A/B tests, retrospective analyses, qualitative studies, pre-pilots, full pilots, phase-in studies and two-to-three-year cluster RCTs. It also covers six shared protocols (ethics, clean arms, balanced arms, powering, transparency, reproducible storage), a dictionary of key terms, planning tools and a full reference list with DOIs.

- Plain HTML, CSS and JavaScript. No framework, no package manager, no build step.
- What you see in the `.html` files is exactly what is deployed.
- Total size is under 1 MB.

## Quick start

```bash
git clone https://github.com/rahimaomar-dot/experimentation_toolkit.git
cd experimentation_toolkit
python -m http.server 8000      # or: npx serve .
```

Open http://localhost:8000. Opening `index.html` straight from disk also works, but serve the folder to test the clean URLs used in production.

## Deploy

The site deploys to Vercel as-is. Step-by-step instructions: [docs/DEPLOY-VERCEL.md](docs/DEPLOY-VERCEL.md).

## Repository map

```
.
├── index.html            Home: what studies are, why they matter, list of study types
├── before-you-dive.html  Before any study: is the question worth it, monitoring, defining success
├── dictionary.html       Plain-language definitions (MDE, ICC, power, SD, ...)
├── ab-test.html          Study page 1: Mini A/B test (indicator tiers, design card)
├── retrospective.html    Study page 2
├── qualitative.html      Study page 3
├── pre-pilot.html        Study page 4
├── full-pilot.html       Study page 5
├── phase-in.html         Study page 6
├── rct.html              Study page 7: Cluster RCT
├── protocols.html        Six shared protocols, checklists, arm-balancing demo
├── tools.html            MDE / sample-size calculator, study chooser, timelines
├── references.html       All sources, grouped by page, with DOIs
├── 404.html              Not-found page (Vercel serves it automatically)
├── css/style.css         The only stylesheet. Design tokens at the top.
├── js/main.js            Cursor glow and all interactive tools
├── js/crt-math.js        Power maths for the MDE calculator (tools page only)
├── tests/                Unit tests for the calculator: node tests/crt-math.test.js
├── assets/
│   ├── fonts/            Newsreader + Public Sans (woff2) and their OFL licences
│   ├── bg/               Full-page ocean backgrounds, one per page (WebP, 1600 px wide)
│   ├── cursor/           Custom cursor SVGs (default + pointer)
│   └── favicon.svg
├── docs/                 Engineering documentation (start here)
├── vercel.json           Static hosting settings (clean URLs, asset caching)
├── .editorconfig         2-space indent, LF line endings
└── .gitattributes        Normalises line endings, marks binaries
```

## Documentation

| Read this | When you want to |
| --- | --- |
| [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md) | Understand how a page is put together, edit the header, nav or footer, add or remove a page |
| [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md) | Change colours, fonts, spacing, page accents, hover effects, the cursor, or any component's look |
| [docs/JAVASCRIPT.md](docs/JAVASCRIPT.md) | Change a calculator, the study chooser, checklists, the balance demo or the cursor glow |
| [docs/CONTENT-GUIDE.md](docs/CONTENT-GUIDE.md) | Edit text, add a dictionary term, add a reference, replace a page background |
| [docs/DEPLOY-VERCEL.md](docs/DEPLOY-VERCEL.md) | Publish the site or connect a custom domain |

## Find any element fast

Every visible element maps to a class or ID you can search for:

1. Open the page in a browser, right-click the element, choose **Inspect**.
2. Note its class (for example `.facts`) or ID (for example `#c-schools`).
3. Search the repo for that name. Styles are in `css/style.css`; behaviour, if any, is in `js/main.js`; the markup is in the page's `.html` file.

The class and ID reference tables in [docs/DESIGN-SYSTEM.md](docs/DESIGN-SYSTEM.md) and [docs/JAVASCRIPT.md](docs/JAVASCRIPT.md) list what every class and ID controls.

## Ground rules for changes

- Keep every colour, font and space as a CSS custom property. No raw values in selectors.
- Every text colour must reach WCAG AA contrast (4.5:1 for body text) on its background.
- Keep keyboard access and visible `:focus-visible` outlines on everything you can click.
- Keep motion behind the `prefers-reduced-motion` checks already in place.
- The header, study rail and footer are copied in every page. Change all pages together (see ARCHITECTURE.md).
- Writing style: short sentences, plain words, no em dashes. See CONTENT-GUIDE.md.
