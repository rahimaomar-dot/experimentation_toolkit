# Architecture

The site is 13 hand-editable HTML files that share one stylesheet and one script. There is no templating engine, so shared parts (header, study rail, footer) are copied into each file. HTML comments mark where they start and end.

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
  <title>Page name | Taleemabad Experimentation Toolkit</title>
  <meta name="description" content="...">            <!-- unique per page -->
  <link rel="stylesheet" href="css/style.css">
  <script src="js/main.js" defer></script>
</head>
<body data-page="ab">                                <!-- sets the page accent colour -->

<!-- SHARED BLOCK: skip link + header -->
<a class="skip" href="#main">Skip to content</a>
<header class="site-header"> brand, main nav, sound toggle </header>
<!-- END SHARED BLOCK: header -->

<!-- SHARED BLOCK: study rail -->                     <!-- study pages only -->
<nav class="study-rail"> links to the 7 study pages </nav>

<!-- PAGE CONTENT: unique to this page -->
<main id="main" class="wrap">
  <div class="page-grid">                            <!-- pages with an illustration -->
    <article class="prose"> the page's text and tools </article>
    <figure class="plate" aria-hidden="true"><img src="assets/img/ab.webp" alt=""></figure>
  </div>
</main>
<!-- END PAGE CONTENT -->

<!-- SHARED BLOCK: footer -->
<div class="surface-band" aria-hidden="true"></div>
<footer class="site-footer"> ... </footer>
<!-- END SHARED BLOCK: footer -->
</body>
</html>
```

Pages without an illustration (dictionary, tools, references, 404) use `<div class="prose">` directly inside `<main>`, with no grid and no plate. If a page needs the plate layout before its artwork is ready, use an empty `<figure class="plate plate--plain" aria-hidden="true"></figure>`, which shows the palette gradient.

## Page inventory

| File | `data-page` | Nav item marked current | Study rail | Illustration |
| --- | --- | --- | --- | --- |
| index.html | `home` | Home | no | assets/img/home.webp |
| dictionary.html | `dictionary` | Dictionary | no | none |
| ab-test.html | `ab` | Studies | yes | assets/img/ab.webp |
| retrospective.html | `retrospective` | Studies | yes | assets/img/retrospective.webp |
| qualitative.html | `qualitative` | Studies | yes | assets/img/qualitative.webp |
| pre-pilot.html | `pre-pilot` | Studies | yes | assets/img/pre-pilot.webp |
| full-pilot.html | `full-pilot` | Studies | yes | assets/img/full-pilot.webp |
| phase-in.html | `phase-in` | Studies | yes | assets/img/phase-in.webp |
| rct.html | `rct` | Studies | yes | assets/img/rct.webp |
| protocols.html | `protocols` | Protocols | no | assets/img/protocols.webp |
| tools.html | `tools` | Tools | no | none |
| references.html | `references` | References | no | none |
| 404.html | `notfound` | none | no | none |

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
3. Search for the text you changed to confirm it appears the expected number of times (13 for header and footer, 7 for the study rail).
4. Re-check `aria-current` on two or three pages.

## Adding a new study page

1. Copy the closest study page, for example `phase-in.html`, to `new-study.html`.
2. Change `<title>`, `<meta name="description">`, and set `<body data-page="new-study">`.
3. Add an accent: in `css/style.css`, add `--accent-new-study: #......;` under the page accents in `:root`, and a rule `body[data-page="new-study"] { --accent: var(--accent-new-study); }`. Check that the colour reaches 4.5:1 contrast on `#0d225f`.
4. Replace the content between `<!-- PAGE CONTENT -->` and `<!-- END PAGE CONTENT -->`.
5. Add the page to the study rail in **all 8 files that carry it** (the 7 study pages plus the new one), and set `aria-current="page"` only on the new page's own link.
6. Add it to the study list on `index.html`, the timelines table on `tools.html`, and, if relevant, the `STUDIES` and `Q` objects of the study chooser in `js/main.js`.
7. Update the previous and next links (`.pager`) on the neighbouring pages.

## Adding a non-study page

Same as above, but skip the study rail. If the page needs a main nav item, add it to the header in all 13 files.

## URLs and routing

- Links inside the site use `page.html` file names, so the site works when opened from disk.
- `vercel.json` sets `"cleanUrls": true`. In production, `/ab-test.html` redirects to `/ab-test`. Both forms work.
- `404.html` is served by Vercel for any unknown path.
- The calculator on `tools.html` reads URL parameters, so a link can open it pre-filled. Example: `tools.html?schools=98&icc=0.2#calculator`. See JAVASCRIPT.md.

## Assets

| Folder | Contents | Notes |
| --- | --- | --- |
| assets/fonts | `newsreader-latin.woff2` (variable, 400 to 600), `newsreader-italic-latin.woff2`, `public-sans-latin.woff2` (variable, 400 to 600) | Latin subset from Google Fonts, self-hosted. SIL Open Font License files included. |
| assets/img | One WebP per illustrated page, 1000 px wide | Made from the designer's PNGs with the baked-in page labels removed. See CONTENT-GUIDE.md to replace one. |
| assets/cursor | `cursor.svg` (default), `cursor-pointer.svg` (links and buttons) | 32 x 32 px. Hotspots are set in the CSS tokens. |
| assets/sounds | `droplet.wav` | 140 ms click, about 6 KB. Played only after the visitor turns sound on. |

## Browser support

Current Chrome, Edge, Firefox and Safari, desktop and mobile. Features used: CSS custom properties, grid, `aspect-ratio`, `backdrop-filter` (header blur; without it the header is simply semi-transparent), `:focus-visible`, WebP. No polyfills are loaded.
