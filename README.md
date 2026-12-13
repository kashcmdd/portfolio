<div align="center">

# KashhCMD Portfolio

A dark portfolio with a drawn, light-from-above hero, liquid glass surfaces, GSAP and Motion animation, a typed technical journal, and project case studies that exist as real HTML as well as in-app modals.

**Published to GitHub Pages.** Pushing to `main` builds and deploys the site at
`https://kashcmdd.github.io/portfolio/` — see [Deployment](#deployment).

<img src="public/portfolio-site.webp" alt="The portfolio landing page" width="820" />

</div>

## Stack

React 19 · TypeScript (strict) · Vite 6 · Tailwind CSS v4 · GSAP · Motion · HLS.js · Lucide React · Prism (lazy)

## Documentation

This README is the entry point. Deeper notes live in [`docs/`](docs/):

- [`docs/architecture.md`](docs/architecture.md) — how the app is put together:
  entry points, sections, dialogs, data flow, utilities and the dev middleware.
- [`docs/content-model.md`](docs/content-model.md) — `src/data/portfolioData.ts`
  and `src/types.ts`, and the renderers that must stay in step with the block
  model.
- [`docs/static-generation.md`](docs/static-generation.md) — the build pipeline:
  each generator, what it writes, and the `check-static-output` assertion.
- [`docs/contributing.md`](docs/contributing.md) — the validation loop, house
  style, and the constraints that are deliberate.

## Getting started

```bash
npm install
npm run dev      # dev server on http://localhost:3001
npm run lint     # tsc --noEmit — the type check CI runs
npm run build    # vite build, then the static generators, into dist/
npm run test:e2e # Playwright layout + axe checks, against a fresh build
npm run assets:og # regenerate the committed social preview cards
npm run assets:covers # regenerate the three architecture project covers
npm run preview  # serve dist/ at the /portfolio/ base path
```

Node 24 is what the workflow pins; the build also runs on newer releases.

## Validating a change

There is no application test framework, so a change is checked four ways:

1. `npm run lint` — must pass.
2. `npm run build` — must pass. The ">500 kB chunk" warning is expected and
   non-fatal: that chunk is `hls.js`, which is fetched on demand rather than at
   first paint.
3. The build's final step asserts the generated output. `scripts/check-static-output.mjs`
   fails the build if any route, `.md` mirror, `sitemap.xml`, `llms.txt` or the
   resume PDF is missing from `dist/`, which is what catches a generator that
   half-ran while Vite still exited green. It also enforces the first-paint
   budget by gzipping the assets `index.html` references. Run it alone with
   `npm run check:static`.
4. `npm run test:e2e` — Playwright serves the built site and checks two things
   the build cannot see: the featured bento rows still tile the twelve columns,
   and axe finds no serious or critical accessibility violations. Run
   `npm run build` first, and `npx playwright install chromium` once per
   machine. On Linux where Playwright's browser lacks system libraries, set
   `PLAYWRIGHT_CHROMIUM_PATH` to a working Chromium.
5. `npm run check:links` — optional, and the only check that leaves the origin.
   It fetches every external URL in `src/`, `scripts/` and `index.html` and
   fails on a 4xx/5xx or a dead host. Run it after touching a repo link, a
   Formspree form or a privacy-policy URL; `.github/workflows/links.yml` also
   runs it every Monday so a form can be deleted without the site noticing.

## Content

All content lives in one file:

```
src/data/portfolioData.ts
```

Identity and links (`warriorDetails`), projects (including their architecture
diagrams, bot command surfaces and outcome copy), the experience timeline
(`experienceData`, derived from the projects so it cannot drift), journal entries
(including their decision logs), the tech grid, testimonials
(`testimonialsData`, empty until real quotes exist — the section hides itself),
the "currently building" line and the dated changelog beneath it.
The shape of each of those is declared in `src/types.ts`.

Journal prose is a typed block list rather than markdown — a block is a paragraph,
heading, list, quote, code sample or image. That is deliberate: with no parser to keep in
sync, an entry cannot render one way on the site and another way in its generated
page.

Edit it, then run `npm run lint` and `npm run build`.

## Static output

`npm run build` is more than a bundle. Once Vite finishes, four generator scripts
run, followed by the assertion that they produced what they should:

- `scripts/generate-journal-pages.mjs` — `/journal/` (index plus one page per
  article), `/projects/` (index plus one page per project), `/resume/`, `/uses/`,
  `/privacy/`,
  `404.html`, `sitemap.xml` and `robots.txt`. Each generated page carries its own
  title, description, canonical, Open Graph and Twitter tags and JSON-LD, and code
  samples are highlighted with Prism during the same pass. Every route also gets a
  sibling `index.md`, and a root `llms.txt` indexes the whole site for tools and
  assistants that read text rather than HTML.
- `scripts/generate-rss.mjs` — `rss.xml`.
- `scripts/copy-sw.mjs` — the service worker.
- `scripts/generate-resume-pdf.mjs` — `KashhCMD-Resume.pdf`. It prints the
  generated `/resume/` page with headless Chrome or Edge, so the PDF carries the
  real Inter and Instrument Serif faces, and falls back to a small hand-written
  PDF when no browser is installed. `RESUME_PDF_BROWSER` overrides the browser
  path.
- `scripts/check-static-output.mjs` — writes nothing. It reads `dist/` and fails
  the build when a page the four above should have produced is missing.

Those pages are plain HTML, so they read with JavaScript disabled; the
`<noscript>` block in `index.html` points at the journal for exactly that reason.

One difference to expect while testing locally: `npm run preview` answers an
unknown path with the SPA shell and a `200`, while GitHub Pages answers it with
`dist/404.html` and a `404`. The not-found page therefore only appears on a real
static host, not in preview.

## Deployment

`.github/workflows/deploy.yml` builds and deploys on every push to `main`:
Node 24, `npm ci`, `npm run lint`, `npm run build`, upload `dist/`, then
`actions/deploy-pages`. The site is served from GitHub Pages at
`https://kashcmdd.github.io/portfolio/`.

`vite.config.ts` sets `base: '/portfolio/'` to match the Pages subpath, which
is also why `dist/index.html` opened straight off disk will not find its assets —
use `npm run preview`.

A separate QA workflow (`.github/workflows/qa.yml`) runs on pushes and pull
requests: Node 24, `npm ci`, `npm run build`, install Playwright's Chromium,
then `npm run test:e2e`. It checks the bento layout and axe accessibility and
does not gate the deploy.

## Indexing

The site is meant to be found: `index.html` carries
`<meta name="robots" content="index, follow">`, every generated page does the
same, and `robots.txt` is `Allow: /`. `sitemap.xml` is generated for the same
reason. Fill the `google-site-verification` and `msvalidate.01` meta tags in
`index.html` with the real tokens issued by each search console.

## Notes

- `npm run clean` is `rm -rf dist`: fine on Linux, macOS and CI, but it fails on
  Windows, where npm runs scripts through `cmd.exe`, which has no `rm`.
- Comments in this codebase are long on purpose and explain *why* something is the
  way it is, so that the next reader does not undo it. Match that style.

## License

Apache-2.0 — see [LICENSE](LICENSE).