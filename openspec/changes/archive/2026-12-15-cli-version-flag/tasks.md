# Tasks

## 1. Version helper and CLI surfaces

- [x] 1.1 Add `src/cli/version.ts` (read baked defines when present, else `package.json` via `platformRoot()`; export `cliVersionLine()` as `<semver> (source|bundle)`) and wire esbuild `define` for `__HPTX_VERSION__` / `__HPTX_RUN_MODE__` — verify a unit test covers source-mode line matching `package.json`
- [x] 1.2 Handle root `--version` (single line + newline, exit success) and include `Version: …` on root `--help` / empty argv; no `-v`/`-V` — verify Vitest / `main.test.ts` expectations
- [x] 1.3 Update `platform-cli` Purpose is deferred to archive sync; ensure tests cover help listing `export` still passes

## 2. Baseline version and agent docs

- [x] 2.1 Set package version to `1.0.0` with `npm version 1.0.0 --no-git-tag-version` — verify `package.json` and lockfile show `1.0.0`
- [x] 2.2 Add a Versioning section to `CLAUDE.md` (bump once per shipped change; major/minor/patch table; `npm version … --no-git-tag-version`; skip explore/propose-only and test-only) — verify the section is present
- [x] 2.3 Run `npm run bundle` and confirm `node lib/hptx.js --version` prints `1.0.0 (bundle)` while `npx hptx --version` prints `1.0.0 (source)` — verify both commands

## 3. Suite

- [x] 3.1 Run `npm test` and verify the full suite passes
