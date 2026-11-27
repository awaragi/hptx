# Design

## Context

See proposal.md (Why). Current state that shapes the approach:

- `bin/hptx.js` spawns `tsx` on `src/cli/main.ts`. `main.ts` only runs when `process.argv[1]` matches `cli/main.ts`, `bin/hptx.js`, or `hptx`.
- `src/assemble/index.ts`, `src/cli/dev.ts`, and `src/generate/index.ts` each compute `REPO_ROOT` as `../..` from their own file. `HPTX_SHELL_TEMPLATE` overrides the shell template path.
- `dev.ts` uses Vite only for: one middleware that assembles and serves `/`, its file watcher, and its websocket full-reload. `src/cli/exportServe.ts` already serves assembled HTML with `node:http`.
- `minifyHtml.ts` is the only esbuild use; `build` enables it unless `--debug`.
- `wrapSlideScripts` (`assembleHtml.ts`) joins a slide's scripts into one `(function (document) { … }).call(…)` wrapper and preserves authored line numbers.
- Export imports `playwright-core` (`exportChrome.ts`), `pdf-lib` (`exportPdf.ts`), and `pptxgenjs` (`exportPptx.ts`) statically; `main.ts` imports `export.ts` statically.
- `npm run build` already means "build a deck", so the release bundle script needs a different name.
- `dist/` is git-ignored and used for deck outputs (`decks/*/deck.json` write `../../dist/*.html`).

Trial runs during exploration confirmed: Node 24 runs `src/cli/main.ts` directly with identical build output; an esbuild bundle with `playwright-core` external ran `build`, `new deck`, and `export --format pptx` from outside the repo; `playwright-core` breaks when bundled (it reads its own package files from `__dirname`); a static external import breaks every command when the package is absent.

Theme handling is unchanged: deck `theme` files and `https://` URLs are still read and baked by assemble at build/dev/export time, and Settings overrides stay a browser feature. `shell/` (template + contract CSS, including the default theme tokens) ships as a plain folder next to the bundle and is read from disk exactly as today.

## Goals / Non-Goals

**Goals:**

- One code path for assets and CLI startup that works from source and from the bundle.
- No native binaries and no TypeScript runner at runtime.
- Keep `dev` behavior identical from the author's point of view.

**Non-Goals:**

- Single-executable or portable-zip packaging, code signing, npm publishing itself.
- Changing the shell runtime, slide contract, or built HTML structure.
- Code splitting the bundle (only if measured startup cost justifies it later).

## Decisions

### 1. Source runs on Node type stripping; release is an esbuild bundle

In the repo, `bin/hptx.js` imports `../src/cli/entry.ts` in-process when that file exists, otherwise `../lib/hptx.js` (the bundle). Published packages omit `src/`, so they always take the bundle path. `npm run dev|build|new|export` call `node src/cli/main.ts …`.

`tsconfig.json` gains `erasableSyntaxOnly` and `verbatimModuleSyntax` so `npm run typecheck` rejects syntax Node cannot strip (both already pass with no code changes). `types` drops `vite/client`.

A new `src/cli/entry.ts` always calls `runMain(process.argv.slice(2))`; the filename guard in `main.ts` stays for `node src/cli/main.ts` scripts.

Release: `npm run bundle` runs `scripts/esbuild.ts` then `scripts/bundle-licenses.ts`. The esbuild step bundles `src/cli/entry.ts` to `lib/hptx.js` (`platform: node`, `format: esm`, `target: node24`, external `playwright-core`, `createRequire` banner, sourcemap) and writes `lib/meta.json` (`lib/` git-ignored, kept apart from deck outputs in `dist/`). The licenses step turns that metafile into `lib/THIRD_PARTY_LICENSES` (each bundled package’s name, version, license field, and LICENSE file text).

- *Alternative: `tsc` per-file compile to JS.* Rejected: still needs every runtime package installed, plus a separate tsconfig with import-extension rewriting.
- *Alternative: bin always runs the bundle.* Rejected: every source edit would need a rebuild in the repo.

### 2. One asset-root helper

`src/platformRoot.ts` exports `platformRoot()`: starting at `path.dirname(fileURLToPath(import.meta.url))`, walk up until a directory contains `shell/template.html`; cache the result; throw a clear error if none is found. From source it finds the repo root; from `lib/hptx.js` it finds the package root. The three `REPO_ROOT` constants are replaced by it; `HPTX_SHELL_TEMPLATE` still takes precedence for the template.

- *Alternative: fixed `../..` per build mode.* Rejected: breaks whenever file depth differs between source and bundle.

### 3. Export dependencies load on demand

`main.ts` loads `./export.ts` with `await import()` only for the `export` subcommand (deferring `pdf-lib` and `pptxgenjs` evaluation). `exportChrome.ts` loads `playwright-core` with `await import('playwright-core')`; a module-not-found error becomes "export requires the playwright-core package; install it with `npm i playwright-core`". The dynamic form is required because esbuild hoists static imports of external packages to the bundle's top level.

### 4. Built-in dev server replaces Vite

`src/cli/devServer.ts`, using `node:http`:

- `GET /` and `/index.html`: re-plan and assemble (as today), inject a small reload script before `</body>`, respond `no-store`. Assemble errors return a 500 text page, as today.
- `GET /__hptx/reload`: server-sent events stream; on change the server sends `reload`, and the injected script calls `location.reload()`. The script reconnects if the server restarts.
- Everything else: 404. Vite served the repo root as static files, but assembled HTML bakes local images and uses `https://` CDN URLs, so nothing depends on that.
- Watching: `fs.watch(dir, { recursive: true })` on the deck root, plus non-recursive watches on the parent directories of the deck file, local theme, shell template, contract CSS, and baked images outside the root. Events are filtered against the same set as today and debounced (~100 ms) into one reload. Watching directories rather than files means rename-style saves keep working.
- Port: try 5173, on `EADDRINUSE` try the next port (bounded attempts), then print `Local: http://localhost:<port>/`.

- *Alternative: keep Vite as an optional sidecar.* Rejected: its native dependencies are the main packaging obstacle, and only a few of its features are used.

### 5. Minify removed; `vm.Script` syntax check added

`minifyHtml.ts`, the `minify` plan field, `--debug`, and the summary line are removed. In assemble, each slide's and the cover's output of `wrapSlideScripts` is compiled with `new vm.Script(code, { filename: sourceName })` (compiled, never run). On `SyntaxError`, the first stack line gives `file:line`; assemble throws `Slide <file>:<line>: <message>` (`Cover …` for the cover). Because the wrapper preserves authored line numbers, the line points at the slide file. Data blocks never enter the wrapper, so they are not checked.

- *Alternative: `new Function(body)`.* Rejected: its own wrapper shifts line numbers and has no filename.

### 6. Package manifest

`private` removed; `bin.hptx` stays `bin/hptx.js`; `files`: `bin`, `lib`, `shell`, `templates`, `LICENSE`; `engines.node >=24`; `dependencies`: `playwright-core` only; all other packages in `devDependencies`. `tsx` removed. `vite` is not listed directly (Vitest brings its own copy).

## Risks / Trade-offs

- [Bundled dependencies stay frozen between releases] → `npm audit` in CI; re-bundle when an advisory affects a bundled package.
- [Recursive `fs.watch` event quirks differ across macOS and Windows] → watch directories, filter by resolved path, debounce; dev-server tests drive real file writes and renames.
- [Node type stripping rejects TS-only runtime syntax (enums, parameter properties)] → `erasableSyntaxOnly` makes typecheck catch it.
- [`vm.Script` accepts syntax newer than some target browsers] → same as before (minify did not lower syntax either); documented as syntax-only.
- [Removing `--debug` breaks existing invocations] → called out in proposal and docs; failure is immediate and explicit.
- [Bundle loads more code at startup (about 2 MB)] → measured `hptx --help` on 2026-11-26 (3 runs each, `/usr/bin/time -p`): source `node src/cli/entry.ts` ≈ 0.20–0.24s real; bundle `node lib/hptx.js` ≈ 0.15–0.17s real (faster). No code splitting added.

## Migration Plan

Land in task order; each group leaves `npm test` and in-repo `npx hptx` working. Rollback is reverting the change; there is no data or deck migration. Users drop `--debug` from build commands.
