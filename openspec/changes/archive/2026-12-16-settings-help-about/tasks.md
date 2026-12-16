# Tasks

## 1. Assemble bake

- [x] 1.1 Extend `assembleHtml` to accept and bake `data-deck-hptx-version` from `cliPackageVersion()` (wire through `assemble/index.ts`) — verify `assembleHtml` / assemble tests assert the attribute matches `package.json` version
- [x] 1.2 Confirm source-mode assemble stamps SemVer without requiring a prior `npm run bundle` — verify a unit test or `npx hptx build` on a tiny fixture exposes the attr

## 2. Help about header

- [x] 2.1 Add Help-tab about header markup (version line + Documentation / Report an issue links with `target="_blank"` `rel="noopener noreferrer"`) and minimal CSS using existing tokens — verify the Help panel structure in `shell/template.html`
- [x] 2.2 Wire shell JS to fill `Built with hptx version <semver>` from `data-deck-hptx-version` without throwing when missing — verify by assembling a deck and checking the filled text (or a focused shell/assemble assertion)

## 3. Ship check

- [x] 3.1 Run `npm test` and verify the suite passes
- [x] 3.2 Bump package version with `npm version minor --no-git-tag-version` (new Help UI) — verify `package.json` / lockfile reflect the bump

## Workflow follow-up

- Archive with `/opsx-archive` after review.
