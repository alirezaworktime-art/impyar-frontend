# impyar-frontend

Web front end of **IMPYar**, the commercial clinic treatment-plan product (sold to many clinics; host Azardata, domain impyar.ir).
Plain HTML/CSS/JavaScript, no framework, Persian, right-to-left. Not related to the Yazd/alavi project.

One of three repos: **impyar-backend** (server, bundle, tests, deploy), **impyar-frontend** (this), **impyar-tablet** (Android WebView shell).
History comes from the old single repo (`IMPYar main project`, 1.0.0 → 1.0.1): the commits that touched `frontend/`, with that folder now the root.

## Layout
| Path | What it is |
|---|---|
| `src/index.html` | Page template. Each `@@INCLUDE css/..@@` / `@@INCLUDE js/<feature>/NNN-*.js@@` becomes its own block; the order is the run order. |
| `src/css/<feature>/`, `src/js/<feature>/` | Styles and scripts by feature (core security reception plan consultant surgery prosthesis lab appointments finance inventory manager archive excel other-clinics portal pdf ui start-guide tasks). `js/core/001-perf1.js` (~1.4 MB) is still one file. |
| `public/` | Files served as they are: `p.html` (patient page), `f.html` (intake form), `sw.js`, `manifest.webmanifest`, icons, PDF.js, font. |
| `assets.json` | Which files the server serves, at which path, with which fields (order = byte order in the bundle). |
| `tools/assets.mjs` | Builds the page and the ASSETS object. **impyar-backend's build imports it.** |
| `tools/build.mjs` | `npm run build` → `dist/index.html` + md5 of page and assets (for looking at; not deployed from here). |
| `tools/check.mjs` | `npm test` → page builds, every asset exists, every script parses. |
| `tools/leak-check.mjs` | `npm run leak-check` → secrets in files and history (value never printed). |

## Rules
- Classic scripts in one global scope: a later file may override a function from an earlier one. **Keep the include order.**
- New file: add its `@@INCLUDE` line in `src/index.html`; the build fails on a file that is in a folder but not included (or twice).
- `.gitattributes` keeps LF. A CRLF checkout changes the bundle md5.
- A change here changes the server bundle: build and test it in impyar-backend (`npm run build`, `node tools/build.mjs --check`, `npm test`).

## Branches
`main` (work is merged here) · `dev` · `staging` · `demo` · `production`. Deploy workflows: `.github/workflows/` (being written).
