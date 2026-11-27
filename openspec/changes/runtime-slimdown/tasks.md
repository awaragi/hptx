# Tasks

## 1. Run from source without tsx

- [x] 1.1 Add `erasableSyntaxOnly` and `verbatimModuleSyntax` to `tsconfig.json` and drop `vite/client` from `types`; verify `npm run typecheck` passes
- [x] 1.2 Add `src/cli/entry.ts` that always calls `runMain(process.argv.slice(2))` and exits non-zero on error; verify `node src/cli/entry.ts --help` lists `build`, `dev`, `new`, `export`
- [x] 1.3 Rewrite `bin/hptx.js` to import `../src/cli/entry.ts` in-process when it exists, else `../lib/hptx.js`; verify `npx hptx build --cwd templates` writes the same bytes as before the change (record a baseline build first)
- [x] 1.4 Switch `npm run dev|build|new|export` to `node src/cli/main.ts …`, remove `tsx` from `devDependencies`; verify `npm install`, `npm test`, and `npm run build -- --cwd templates` succeed

## 2. One platform asset root

- [x] 2.1 Add `src/platformRoot.ts` (walk up from the module file to the directory containing `shell/template.html`, cached, clear error when not found) with Vitest coverage for found and not-found cases
- [x] 2.2 Replace the `REPO_ROOT` constants in `src/assemble/index.ts`, `src/generate/index.ts`, and `src/cli/dev.ts` with `platformRoot()`, keeping `HPTX_SHELL_TEMPLATE` precedence; verify `npm test` passes and `npx hptx new --list` works when run from `/` with an absolute `--cwd`

## 3. Load export dependencies on demand

- [x] 3.1 Make `main.ts` load `./export.ts` with a dynamic import only for the `export` subcommand; verify `npm test` passes
- [x] 3.2 Make `exportChrome.ts` load `playwright-core` with `await import()` and map module-not-found to an error naming `playwright-core` and the install command; add a Vitest case for that error (mocked loader) and verify the existing missing-Chrome message is unchanged

## 4. Replace minify with a script syntax check

- [x] 4.1 Add the `vm.Script` syntax check for each slide's and the cover's wrapped scripts in assemble, with errors formatted `Slide <file>:<line>: <message>` / `Cover <file>:<line>: <message>`; add Vitest cases for a plain syntax error (correct file and line), a duplicate `let` across two script blocks, a runtime-throwing but valid script (not executed), and an invalid JSON data block (not checked)
- [x] 4.2 Remove `src/assemble/minifyHtml.ts`, the `minify` plan field, the export from `assemble/index.ts`, `--debug` in `args.ts` / `build.ts`, and the minify line in `printConfig.ts`; delete `minifyHtml.test.ts` and `assembleMinify.test.ts`, update `args` / `printConfig` tests (including `build --debug` now failing as unknown); verify `npm test` and `npm run typecheck` pass
- [x] 4.3 Remove `esbuild` from `dependencies` (re-added as a devDependency in group 6) and the `allowScripts.esbuild` entry if unused; verify `npm install` and `npm test` pass
- [x] 4.4 Update `README.md`, `CLAUDE.md`, and `shell/contract/SLIDE-CONTRACT.md` (if it mentions minify) to drop minify/`--debug` and mention the script syntax check; verify `rg -n -- "--debug|minif" README.md CLAUDE.md shell/` returns nothing stale

## 5. Built-in dev server

- [x] 5.1 Implement `src/cli/devServer.ts` (`node:http`): assemble on `GET /`, inject the reload script, SSE endpoint `/__hptx/reload`, 404 otherwise, 500 text page on assemble errors; port 5173 with next-free fallback; Vitest covers serving `/`, the 404 path, and port fallback when 5173 is occupied
- [x] 5.2 Implement directory watching with path filtering (deck root recursive; deck file, local theme, shell template, contract CSS, baked images via their parent directories) and ~100 ms debounce; Vitest drives a write and a rename-over save of a watched slide and asserts exactly one reload event each, and asserts an unrelated file does not reload
- [x] 5.3 Rewrite `src/cli/dev.ts` on the new server (remote theme still fetched once and refetched on deck-file change) and remove the `vite` import; verify `rg -n "from 'vite'" src` returns nothing outside tests and `npm test` passes
- [x] 5.4 Visual check: run `npx hptx dev --cwd templates`, open it with Playwright MCP at 1920×1080, `Deck.goToKey('cardGrid')`, screenshot to `$TMPDIR`; edit a slide and confirm the page reloads with the change
- [x] 5.5 Update `openspec/specs/deck-dev/spec.md` Purpose to drop "Vite-backed", the `openspec/config.yaml` stack line (Vitest stays), and dev wording in `README.md` / `CLAUDE.md`; verify `rg -n -i "\bvite\b" README.md CLAUDE.md openspec/config.yaml openspec/specs` only shows Vitest references

## 6. Release bundle and package manifest

- [x] 6.1 Add `esbuild` as a devDependency and `scripts/bundle.ts` (`npm run bundle`): bundle `src/cli/entry.ts` to `lib/hptx.js` (ESM, node24, `playwright-core` external, `createRequire` banner, sourcemap) and write `lib/THIRD_PARTY_LICENSES` from the metafile; add `lib/` to `.gitignore`; verify `npm run bundle` produces both files and `node lib/hptx.js --help` lists all subcommands
- [x] 6.2 Update `package.json`: remove `private`, set `files` (`bin`, `lib`, `shell`, `templates`, `LICENSE`), `engines.node >=24`, keep only `playwright-core` in `dependencies`, move `commander`, `json5`, `postcss`, `postcss-selector-parser`, `pdf-lib`, `pptxgenjs` to `devDependencies`; verify `npm install`, `npm test`, and `npm pack --dry-run` lists the bundle, assets, and licenses and excludes `src/`, tests, `decks/`, `fixtures/`
- [x] 6.3 Measure `hptx --help` startup from source vs bundle (`time`, a few runs each) and record the numbers in this change; add code splitting only if the bundle is noticeably slower
- [x] 6.4 Document the bundle (`npm run bundle`, layout, Chrome requirement for export) in `README.md` and `CLAUDE.md`; verify the documented commands run as written

## 7. Integration validation from the bundle

- [x] 7.1 Copy `lib/`, `bin/`, `shell/`, `templates/`, `package.json`, `decks/`, and `fixtures/tiny-deck/` to a directory under `$TMPDIR` outside the repo with no `node_modules`; run `build` for `templates`, `fixtures/tiny-deck`, `decks/about`, and `decks/about-clean`; verify each succeeds and its HTML is byte-identical to the same build run from source in the repo
- [x] 7.2 In that directory, verify `new deck --cwd <tmp>/demo --title Demo` creates `deck.json`, `cover.html`, `overview.html`, and that `export --format png` fails with the missing-`playwright-core` error
- [x] 7.3 Install only `playwright-core` in that directory and run `export` with `--format png`, `pdf`, `pptx`, and `print` for `templates`, `fixtures/tiny-deck`, `decks/about`, and `decks/about-clean`; verify every artifact is written and spot-check a few PNGs (cover, a stepped slide) visually
- [x] 7.4 Open the built `decks/about-clean` output via `file://` with Playwright MCP at 1920×1080, navigate with `Deck.goToKey`, and confirm no console errors; run `openspec validate runtime-slimdown --strict`

## Workflow follow-up

- Archive the change with `/opsx-archive` after review.
- Later decision: portable zip vs Bun vs Node single executable, and code signing.
