# Living World Map

A lightweight, data-first fantasy map editor for worlds that grow during play.

## Technical foundation

- Browser-native HTML, CSS and JavaScript
- Native ES modules, with no framework or build step
- SVG map rendering
- Versioned JSON world files
- Static deployment through GitHub Pages
- Dependency-free checks using Node.js built-ins

## Run locally

From the repository root, run the dependency-free preview server:

```sh
node scripts/serve.mjs
```

Then open `<scrubbed-url-domain> in a browser. The server disables browser caching, so refresh after each change to see the current files. Press `Ctrl+C` in the terminal to stop it.

To use another port:

```sh
PORT=9000 node scripts/serve.mjs
```

In PowerShell:

```powershell
$env:PORT=9000; node scripts/serve.mjs
```

Opening `index.html` directly is not supported because the application loads JavaScript modules and JSON data.

## Browser UI tests

Playwright is a development-only test dependency. It does not change the browser runtime or add a build step.

Install the pinned dependencies and browsers:

```sh
npm ci
node node_modules/playwright/cli.js install chromium
node node_modules/playwright/cli.js install firefox webkit
```

On Windows, local Chromium-project tests use the Microsoft Edge `msedge` channel because Edge is the locally available Chromium browser. The GitHub Actions workflow continues to use a Playwright-managed Chromium binary.

Run one Chromium UI test:

```sh
node node_modules/@playwright/test/cli.js test tests/playwright/startup.spec.js --project=chromium
```

Run the full Chromium suite:

```sh
npm run test:ui:chromium
```

Run the Firefox and WebKit smoke suites:

```sh
npm run test:ui:smoke
```

Run headed or debug mode with `npm run test:ui:headed` or `npm run test:ui:debug`.

Open the HTML report with `node node_modules/@playwright/test/cli.js show-report playwright-report`; open a failed trace with `node node_modules/playwright/cli.js show-trace test-results/<trace.zip>`. GitHub Actions uploads browser-named artifacts for 14 days after Chromium or smoke runs, including HTML reports and retained traces/screenshots from failures. Cancellation does not upload evidence.

Playwright Firefox and WebKit smoke tests are blocking. Run them explicitly with:

```sh
node node_modules/@playwright/test/cli.js test --project=firefox --grep @smoke
node node_modules/@playwright/test/cli.js test --project=webkit --grep @smoke
```

Visual baselines are deliberate reviewed PNG assets. In the pinned Ubuntu 24.04 workflow environment, generate missing or intentionally changed baselines with:

```sh
node node_modules/@playwright/test/cli.js test tests/playwright/visual.spec.js --project=chromium --update-snapshots
```

Do not update baselines automatically in pull-request workflows. Generate them only for an intentional visual change, review the PNG diff, and commit the reviewed Linux baseline.

The maintained feature map is [docs/ui-coverage-inventory.md](docs/ui-coverage-inventory.md). Reviewed Linux/Chromium baselines live in `tests/playwright/visual.spec.js-snapshots/`. Future baseline updates must be generated in the pinned Ubuntu 24.04 workflow and reviewed before commit; pull-request workflows never accept changed snapshots automatically.

## Required branch-protection checks

Repository administrators must mark these two checks required in branch protection for `main`:

1. `Validation`
2. `Playwright UI`

Do not require a workflow as a dependency of the other workflow. Each workflow triggers directly for pull requests and pushes to `main`, and both must pass independently before merge.

## Project structure

- `index.html` provides the application shell.
- `styles/` contains presentation styles.
- `src/` contains small browser-native JavaScript modules.
- `data/` contains readable world files.
- `scripts/serve.mjs` provides a dependency-free local preview server.
- `tests/validation/` contains dependency-free Node regression and smoke checks.
- `tests/playwright/` contains browser-driven Playwright UI checks.

## Canonical world data

Worlds use versioned JSON with these top-level fields:

- `formatVersion`: currently `1`
- `canvas`: positive `width` and `height`
- `terrain`: land and water polygons with point arrays
- `settlements`: stable ID, name, type and x/y position
- `roads`: settlement ID pairs in `from` and `to`
- `rivers`: point paths
- `forests` and `mountains`: x/y positions
- `mountainRanges`: point paths with an optional positive size
- `brushStrokes`: land, water or `mountainRange` strokes with size and points
- `notes`: plain text shown with the map

All points are readable `[x, y]` pairs. Loading always migrates into this canonical shape before validation and saving.

### Legacy compatibility

Unversioned prototype files are accepted and migrated. Recognised rivers, forests, mountains and mountain ranges that were stored in `terrain` move to their canonical collections. Terrain entries marked as brushes by `size`, `brush: true` or `kind: "brush"` move to `brushStrokes`. Legacy `mountain_range`, `mountain_ranges`, `brush_strokes` names are normalised. Unknown terrain entries stay in `terrain` so validation reports them rather than silently discarding data. Explicit future or unsupported `formatVersion` values are rejected.

## Development rules

Keep the project readable and hobby-sized. Avoid frameworks, generated bundles, unnecessary abstractions and coding agents. Changes go through pull requests, automated checks and manual browser testing.
