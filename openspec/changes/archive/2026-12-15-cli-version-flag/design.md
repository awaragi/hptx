# Design

## Context

See proposal.md. Root parsing lives in `src/cli/main.ts` (`parseRootArgs` / `rootHelpText`). `bin/hptx.js` prefers `src/cli/entry.ts` when present, else `lib/hptx.js`. `scripts/esbuild.ts` bundles `entry.ts` → `lib/hptx.js`. `platformRoot()` already locates the package root.

## Goals / Non-Goals

**Goals:** Reliable `--version` and help version line; correct `source` vs `bundle` labeling; SemVer baseline at 1.0.0; agent versioning rules in `CLAUDE.md`.

**Non-Goals:** Subcommand help version headers; git tags from `npm version`; changelog file; `-v` short flags.

## Decisions

1. **Single shared formatter.** Export something like `cliVersionLine(): string` → `"1.0.0 (source)"` and `formatRootHelp()` that prepends `Version: ${cliVersionLine()}\n\n` to commander help. `--version` writes `cliVersionLine() + "\n"`.

2. **Mode detection.** `import.meta.url` path contains `/src/cli/` (or `\src\cli\`) → `source`. Bundle defines `__HPTX_VERSION__` and `__HPTX_RUN_MODE__` via esbuild `define` (JSON-stringified). When those defines exist (bundle), use them; otherwise read `package.json` under `platformRoot()` and set mode `source`.

3. **esbuild define.** At bundle time read `package.json` version and set:
   - `__HPTX_VERSION__: JSON.stringify(version)`
   - `__HPTX_RUN_MODE__: JSON.stringify('bundle')`
   A tiny `src/cli/version.ts` declares the globals and implements the reader so TypeScript and the bundle agree.

4. **Root argv.** Handle `--version` before command dispatch (alongside `--help`). Do not add commander `.version()` if it would enable `-V`.

5. **1.0.0 bump.** `npm version 1.0.0 --no-git-tag-version` in this change’s tasks.

6. **CLAUDE.md Versioning.** Document major/minor/patch table; bump once per shipped change in the landing commit; no bump for explore/propose-only or test-only; agents do not take a major beyond what the change warrants without user direction for intentional major releases is unnecessary once at 1.0 — follow the table.

## Risks / Trade-offs

- [Help text tests are brittle] → Assert substring presence of SemVer and mode, not full help dump.
- [platformRoot missing package.json in exotic layouts] → Fail with a clear error only when `--version`/help need it in source mode.
