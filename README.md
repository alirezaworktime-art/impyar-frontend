# impyar-frontend

Web front end of **IMPYar**, the commercial clinic treatment-plan product (sold to many clinics; host Azardata, domain impyar.ir).
Plain HTML/CSS/JavaScript, no framework, Persian, right-to-left. Not related to the Yazd/alavi project.

One of three repos: **impyar-backend** (server, bundle, tests, deploy), **impyar-frontend** (this), **impyar-tablet** (Android WebView shell).
History comes from the old single repo (`IMPYar main project`, 1.0.0 → 1.0.1): the commits that touched `frontend/`, with that folder now the root.

## Layout
| Path | What it is |
|---|---|
| `src/index.html` | Page template. Each `@@INCLUDE css/..@@` / `@@INCLUDE js/<section>/<what-it-does>.js@@`, `@@INCLUDE html/..@@` is replaced by that file; the order here is the run order. |
| `src/js/<section>/` | Scripts by section: appointments archive auth consultant core finance inventory lab manager other-clinics pdf plan prosthesis reception start-guide surgery tasks ui. |
| `src/css/<section>/`, `src/html/<section>/` | Styles and the fixed page parts, with the same section names (only the sections that have some). |
| `public/` | Files served as they are: `p.html` (patient page), `f.html` (intake form), `sw.js`, `manifest.webmanifest`, icons, PDF.js, font. |
| `assets.json` | Which files the server serves, at which path, with which fields (order = byte order in the bundle). |
| `contract/` | Pinned copies: `api.json` (server actions, owned by impyar-backend), `bridge.json` (tablet bridge, owned by impyar-tablet). |
| `docs/` | `HANDOFF.md`, `MODULES.md` (script map, generated), `RENAMES.md` (old → new names), `PATCH-HISTORY.md`. |
| `tools/assets.mjs` | Assembles the page and the ASSETS object (used by the build and the checks). |
| `tools/build.mjs` | `npm run build` → `dist/`: `index.html` (for looking at), `site-assets.json` (what impyar-backend puts into its bundle), `site.json`. `--check` compares with a reference. |
| `tools/check.mjs` | `npm test` → page builds, every asset exists, every script parses, no second definition or patch layer, file names, inline handlers, tablet bridge, server contract. |
| `tools/contract-check.mjs` | Every action name the page sends is offered by `contract/api.json` (part of `npm test`). |
| `tools/modules.mjs` | `npm run modules` → writes `docs/MODULES.md`; run it after adding, moving or removing a script. |
| `tools/redef.mjs` | Lists names that are defined more than once (used by `npm test`). |
| `tools/separated-check.mjs` | `npm run separated` → the repo stands on its own. |
| `tools/leak-check.mjs` | `npm run leak-check` → secrets in files and history (value never printed). |

## Rules
- Classic scripts in one global scope. Every function is written once, in the file of its subject; change it there (`npm test` refuses a second definition).
- **Keep the include order**: while it loads, a script may use only what an earlier script has declared. Load-time work (listeners, timers, first drawing) goes into
  `__onReady(() => { ... })`; it runs in script order after the last script.
- New file: add its `@@INCLUDE` line in `src/index.html`; the build fails on a file that is in a folder but not included (or twice).
- `.gitattributes` keeps LF. A CRLF checkout changes the bundle md5.
- A change here changes the server bundle: build and test it in impyar-backend (`npm run build`, `node tools/build.mjs --check`, `npm test`).

## Branches
`main` (work is merged here) · `dev` · `staging` · `demo` · `production`. Workflows: `.github/workflows/` (ci, deploy, guard); the deploy plan is in impyar-backend `HOT-CO.md`.
