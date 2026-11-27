# Proposal

## Why

`hptx` only runs from a repo checkout: it compiles TypeScript on every run through `tsx`, finds `shell/` and `templates/` by fixed relative paths from three separate source files, and pulls in packages with platform-specific native binaries (Vite for `dev`, esbuild for minify). That blocks publishing it as a normal npm package and blocks later packaging as a portable or single-executable app for Windows and macOS. Slimming the runtime now keeps those later decisions open.

This is a **platform** (engine/tooling) change. Deck content, slide files, `deck.json`, and the built single-file HTML are unaffected apart from no longer being minified.

## What Changes

- Run the CLI from source with Node 24's built-in TypeScript type stripping; remove `tsx`.
- Add a release bundle: one bundled `hptx.js` (all pure-JS runtime dependencies inlined) shipped with the `shell/` and `templates/` asset folders, plus a third-party license notice file. `playwright-core` stays an external package dependency.
- Resolve platform assets (`shell/`, `templates/`) from one place that works both from source and from the bundle.
- Load export-only libraries (`playwright-core`, PDF and PPTX writers) only when `export` runs; `build`, `dev`, and `new` work without them, and a missing `playwright-core` fails `export` with a clear error.
- Replace the Vite-based preview server with a built-in server that keeps the same behavior (in-memory assemble, same watched files, full reload, default port 5173).
- **BREAKING**: Remove CSS/JS minify from `build`, and remove the `--debug` flag (unknown option after this change). Built HTML is always readable; size grows roughly 13% raw / 5% gzipped on the templates deck.
- Add a syntax check of each slide's and the cover's scripts during every assemble (`dev`, `build`, `export`), failing with the slide file and line.
- **BREAKING** (packaging): the package is no longer marked private; `package.json` declares the published file set and only `playwright-core` as a runtime dependency.

## Capabilities

### New Capabilities

- `cli-distribution`: How the `hptx` CLI is packaged and run outside a repo checkout — bundled entry plus asset folders, runtime dependency set, Node version, and running from source in the repo.

### Modified Capabilities

- `platform-cli`: package is no longer private (publishable `bin`); `build --debug` requirement removed.
- `deck-build`: minify and `--debug` requirements removed; effective-configuration summary no longer reports minify; Commander no longer described as a devDependency.
- `deck-dev`: preview server port behavior made explicit (default 5173, next free port when busy); purpose no longer names Vite.
- `deck-export`: no minify wording in shared assemble semantics; clear error when the Playwright library is not installed.
- `html-slides`: slide and cover scripts are syntax-checked at assemble.

## Impact

- **Code**: `bin/hptx.js`, `src/cli/main.ts` (+ new bundle entry), `src/cli/dev.ts` (rewritten), `src/cli/build.ts`, `src/cli/args.ts`, `src/cli/printConfig.ts`, `src/cli/exportChrome.ts` and export PDF/PPTX modules (lazy loading), `src/assemble/index.ts`, `src/assemble/assembleHtml.ts` (syntax check), `src/generate/index.ts`, removal of `src/assemble/minifyHtml.ts`.
- **Dependencies**: `tsx` and `vite` removed from runtime use (Vite stays only through Vitest); `esbuild` becomes a build-time devDependency; `commander`, `json5`, `postcss`, `postcss-selector-parser`, `pdf-lib`, `pptxgenjs` become devDependencies (bundled); `playwright-core` is the only `dependencies` entry.
- **Tests**: minify tests removed; new tests for syntax check, asset lookup, dev server reload, and a bundle smoke test.
- **Docs**: `README.md`, `CLAUDE.md`, `openspec/config.yaml` stack line.
- **Existing decks**: no content migration. Scripts or CI that pass `build --debug` must drop the flag. A slide with a script syntax error that previously built with `--debug` (or only failed in the browser) now fails assemble.
