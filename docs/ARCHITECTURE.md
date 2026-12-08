# Architecture

The site is 14 hand-editable HTML files that share one stylesheet and one main script (the tools page also loads `js/crt-math.js`). There is no templating engine, so shared parts (header, study rail, footer) are copied into each file. HTML comments mark where they start and end.

## Why separate pages, not a single-page app

- Every study, the dictionary, the protocols and the tools have their own URL, so staff can bookmark and share one page.
- Each page has its own accent colour, set by one attribute on `<body>`.
- No JavaScript is needed to read any content. Scripts only add the interactive tools.
- Vercel serves the files directly; nothing to build or break.

## Anatomy of every page

```html
<!doctype html>
<html lang="en">
<head>
  <title>Page name | Experimentation Toolkit</title>
  <meta name="description" content="...">            <!-- unique per page -->
  <link rel="stylesheet" href="css/style.css">
  <script src="js/crt-math.js" defer></script>   <!-- tools.html only -->
  <script src="js/main.js" defer></script>
</head>
<body data-page="ab">                                <!-- sets the page accent colour and background -->

<!-- SHARED BLOCK: skip link + header -->
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"> brand, main nav </header>
<!-- END SHARED BLOCK: header -->

<!-- SHARED BLOCK: study rail -->                     <!-- study pages only -->
<nav class="study-rail"> links to the 7 study pages </nav>

<!-- PAGE CONTENT: unique to this page -->
<main id="main" class="wrap">
  <div class="prose reading"> the page's text and tools </div>
</main>
<!-- END PAGE CONTENT -->

<!-- SHARED BLOCK: footer -->
<footer class="site-footer"> ... </footer>
<!-- END SHARED BLOCK: footer -->
</body>
</html>
```

### Page backgrounds

The ocean artwork is not in the HTML. It is drawn by CSS behind the page, chosen by `data-page`:

- `body::before` paints the design's ocean gradient over the whole screen.
- `body::after` paints the page's artwork from `assets/bg/`. On tall screens (phones, portrait tablets) it covers the screen. On wide screens it is shown whole, full height on the right, with its left edge fading into the gradient.
- A shade (`--bg-shade`) darkens both toward the navy of the design.
- All text sits in `.reading`, a translucent navy panel, so it stays readable over any part of the artwork.

Both layers are `position: fixed`, so the artwork stays in place while the text scrolls over it. See DESIGN-SYSTEM.md for the tokens.

## Page inventory

| File | `data-page` | Nav item marked current | Study rail | Background |
| --- | --- | --- | --- | --- |
| index.html | `home` | Home | no | assets/bg/home.webp |
| before-you-dive.html | `plan` | Before You Dive | no | assets/bg/plan.webp |
| dictionary.html | `dictionary` | Dictionary | no | assets/bg/dictionary.webp |
| ab-test.html | `ab` | Studies | yes | assets/bg/ab.webp |
| retrospective.html | `retrospective` | Studies | yes | assets/bg/retrospective.webp |
| qualitative.html | `qualitative` | Studies | yes | assets/bg/qualitative.webp |
| pre-pilot.html | `pre-pilot` | Studies | yes | assets/bg/pre-pilot.webp |
| full-pilot.html | `full-pilot` | Studies | yes | assets/bg/full-pilot.webp |
| phase-in.html | `phase-in` | Studies | yes | assets/bg/phase-in.webp |
| rct.html | `rct` | Studies | yes | assets/bg/rct.webp |
| protocols.html | `protocols` | Protocols | no | assets/bg/protocols.webp |
| tools.html | `tools` | Tools | no | assets/bg/tools.webp |
| references.html | `references` | References | no | assets/bg/references.webp |
| 404.html | `notfound` | none | no | assets/bg/home.webp (default) |

## How the active page is marked

There is no script for this; it is written in the HTML:

- In the main nav, the current page's link has `aria-current="page"`. On study pages the **Studies** link has `aria-current="true"` instead, because it points to a section, not the page itself.
- In the study rail, the current study's link has `aria-current="page"`.
- CSS styles any link with `aria-current` in the accent colour, bold, with an underline bar. That means the state is never shown by colour alone.

When you copy a page, move `aria-current` to the right link.

## Editing a shared block (header, nav, study rail, footer)

The block must stay identical across files, apart from the `aria-current` attribute. Use find-and-replace across all `*.html` files in your editor (VS Code: Ctrl+Shift+H).

Checklist:

1. Make the change in one file and check it in the browser.
2. Replace the same block in every other `.html` file.
3. Search for the text you changed to confirm it appears the expected number of times (14 for header and footer, 7 for the study rail).
4. Re-check `aria-current` on two or three pages.

## Adding a new study page

1. Copy the closest study page, for example `phase-in.html`, to `new-study.html`.
2. Change `<title>`, `<meta name="description">`, and set `<body data-page="new-study">`.
3. Add an accent and a background: in `css/style.css`, add `--accent-new-study: #......;` and `--page-bg-new-study: url("../assets/bg/new-study.webp");` in `:root`, and a rule `body[data-page="new-study"] { --accent: var(--accent-new-study); --page-bg: var(--page-bg-new-study); }`. Check that the accent reaches 4.5:1 contrast on `#0d225f`.
4. Replace the content between `<!-- PAGE CONTENT -->` and `<!-- END PAGE CONTENT -->`.
5. Add the page to the study rail in **all 8 files that carry it** (the 7 study pages plus the new one), and set `aria-current="page"` only on the new page's own link.
6. Add it to the study list on `index.html`, the timelines table on `tools.html`, and, if relevant, the `STUDIES` and `Q` objects of the study chooser in `js/main.js`.
7. Update the previous and next links (`.pager`) on the neighbouring pages.

## Adding a non-study page

Same as above, but skip the study rail. If the page needs a main nav item, add it to the header in all 14 files.

## URLs and routing

- Links inside the site use `page.html` file names, so the site works when opened from disk.
- `vercel.json` sets `"cleanUrls": true`. In production, `/ab-test.html` redirects to `/ab-test`. Both forms work.
- `404.html` is served by Vercel for any unknown path.
- The calculator on `tools.html` reads URL parameters, so a link can open it pre-filled. Example: `tools.html?schools=98&icc=0.2#calculator`. See JAVASCRIPT.md.

## Assets

| Folder | Contents | Notes |
| --- | --- | --- |
| assets/fonts | `newsreader-latin.woff2` (variable, 400 to 600), `newsreader-italic-latin.woff2`, `public-sans-latin.woff2` (variable, 400 to 600) | Latin subset from Google Fonts, self-hosted. SIL Open Font License files included. |
| assets/bg | One WebP background per page, 1600 px wide, A4 portrait | Nine are the designer's illustrations with the baked-in page labels removed. Dictionary, tools and references were drawn in the same style. See CONTENT-GUIDE.md to replace one. |
| assets/cursor | `cursor.svg` (default), `cursor-pointer.svg` (links and buttons) | 32 x 32 px. Hotspots are set in the CSS tokens. |

## Browser support

Current Chrome, Edge, Firefox and Safari, desktop and mobile. Features used: CSS custom properties, grid, `mask-image` (soft edge of the artwork on wide screens; without it the edge is simply sharp), `backdrop-filter` (blur behind the header and reading panel; without it they are simply semi-transparent), `:focus-visible`, WebP. No polyfills are loaded.
