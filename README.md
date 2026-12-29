# Seshstack site

Astro builds the static site from Zod-validated page data and shared components. Tailwind CSS v4 utilities use CSS-variable tokens that map to the five selectable palettes. Observable Plot renders the Work, Models, and Signals infographics in the browser. Direct dependency versions are pinned in `package.json` and `package-lock.json`.

## Edit content

Page copy lives in `src/data/pages/<page>.json`; site description and palette values live in `src/data/site.json`, and chart input lives in `src/data/charts.json`. `src/data/schema.ts` defines the Zod schemas and inferred page type. The build validates all three data sources before generating HTML. Keep page content as HTML in the JSON `content` field so the page remains readable without JavaScript.

## Add a page or snippet

Add a JSON page under `src/data/pages/`. The dynamic Astro route renders it as `<name>.html`; add a link to the shared navigation in `src/components/SiteLayout.astro` when it belongs in the main nav. Put reusable UI in `src/components/` and use it from the page route. Add interactive behavior only to the relevant Astro island/component.

## Repository layout

| Path | What it is |
|---|---|
| `src/` | Astro source: page data (`src/data/`), components, routes. Edit here. |
| `public/` | Static assets copied into the build as is. |
| `scripts/` | Content validation, build copy, local server. |
| `tests/` | Playwright smoke test. |
| Root `*.html`, `_astro/`, `essays/`, `assets/`, `v/` | The published build, committed so the current host can serve it from the repo root. Regenerate with `npm run build` and copy `site/` over these; never hand-edit them. |

`v/a` and `v/b` are design previews, not linked from the main navigation.

## Build and deploy

```sh
npm install
npm run check
npm run build
npm run test:smoke
```

The build writes `dist/` and copies the same deploy artifact to `site/`. Deploy the contents of `site/` to a static host. `npm run preview` previews the Astro build. The Playwright smoke test serves `dist/` locally; install its browser with `npx playwright install chromium` if Chromium is not already available. It covers main navigation, all five palette values, and the Signals rating control.

Biome checks the data schemas, Playwright test, and project configs with `npm run check`.
