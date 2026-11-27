# Proposal

## Why

Export puts concatenated PDF and PPTX artifacts inside the `png/` frame directory, and print PDF beside the HTML output. Those files are hard to find among dozens of PNG frames (or easy to confuse with the HTML sibling). Each format should land in its own subdirectory under the presentation folder.

## What Changes

- **Platform (tooling):** Change export artifact layout so each format has a dedicated directory under `<dirname(output)>/<name>/`.
- **BREAKING:** Concatenated PDF moves from `<name>/png/<name>.pdf` to `<name>/pdf/<name>.pdf`.
- **BREAKING:** PPTX moves from `<name>/png/<name>.pptx` to `<name>/pptx/<name>.pptx` (same discoverability problem as PDF).
- **BREAKING:** Print PDF moves from `<dirname(output)>/<name>.pdf` to `<name>/print/<name>.pdf`.
- PNG frames stay under `<name>/png/`; `pdf` and `pptx` still write that PNG set as their raster source.
- Docs (`README`, `CLAUDE.md`) and tests that assert paths update to match.

## Capabilities

### New Capabilities

_(none)_

### Modified Capabilities

- `deck-export`: Artifact paths for `pdf`, `pptx`, and `print` use per-format directories under `<name>/` instead of nesting PDF/PPTX in `png/` or writing print next to the HTML.

## Impact

- `src/cli/exportPaths.ts` and its unit tests; export CLI summary / “Wrote …” paths; any docs that document export paths.
- Existing decks/scripts that hardcode old paths need updating (migration: look under `<name>/pdf|pptx|print/` instead of `png/` or HTML sibling).
- No shell runtime, theme, or assemble behavior changes.
