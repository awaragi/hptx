# Proposal

## Why

Presenters opening Settings → Help (or pressing `?`) can see keyboard shortcuts but not which `hptx` version built the file, or where to find docs and report issues. CLI `--help` already leads with version; the in-deck Help tab should do the same for the baked presentation.

This is a **platform** change (shell UI + assemble bake). No deck content migration.

## What Changes

- Add a short **about header** at the top of Settings → Help (above the keyboard catalog): `Built with hptx version <semver>`, plus Documentation and Report an issue links to the GitHub readme and issues pages.
- Bake the package SemVer into assembled HTML at `dev` / `build` / `export` assemble time so the opened file works offline without a Node process.
- Resolve SemVer via the existing CLI version helper so **source** and **bundle** installs both stamp the correct package version (no `(source|bundle)` in the browser UI).
- Keep the five Settings tabs unchanged (no new About tab).

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `deck-shell`: Settings → Help shows the built-with version line and docs/issues links above the shortcut catalog.
- `deck-build`: Shared assemble bakes the `hptx` package SemVer into the HTML for the shell Help header (same for preview and build).

## Impact

- `shell/template.html` (Help panel markup/CSS/JS), `src/assemble/*` (bake attribute), reuse `cliPackageVersion()` from `src/cli/version.ts`.
- Vitest assemble tests; optional light shell/docs mention.
- Existing decks rebuild to pick up the header; no `deck.json` schema change.
- Minor SemVer bump when this ships (new user-visible Help behavior).
