# Design

## Context

See proposal.md for motivation. Today `exportArtifactPaths` in `src/cli/exportPaths.ts` places concat PDF and PPTX under `pngDir`, and print PDF as `<outDir>/<name>.pdf`. Capture/write logic already takes absolute paths from that helper; only path resolution and docs/tests need to change.

## Goals / Non-Goals

**Goals:**
- One directory per export format under `<dirname(output)>/<name>/`: `png/`, `pdf/`, `pptx/`, `print/`.
- Keep `pdf`/`pptx` writing the PNG raster set into `png/` unchanged.

**Non-Goals:**
- Changing capture, stitch, or print-layout behavior.
- Auto-migrating or deleting leftover files at old paths.
- Adding a multi-format-per-run export flag.

## Decisions

1. **Per-format sibling dirs under `<name>/`**
   - Layout: `…/<name>/png/`, `…/<name>/pdf/<name>.pdf`, `…/<name>/pptx/<name>.pptx`, `…/<name>/print/<name>.pdf`.
   - Alternative considered: keep print as HTML sibling — rejected so all artifacts nest under the presentation folder consistently.
   - Alternative considered: put concat PDF next to PNGs but rename — rejected; user wants them out of `png/`.

2. **Centralize path change in `exportArtifactPaths`**
   - Update `pngPdfPath` / `pptxPath` / `printPdfPath` (and comments) there; callers (`export.ts`, capture) keep using the returned paths.
   - `stitchPngsToPdf` currently writes into an already-created `pngDir`; once the PDF lives under `pdf/`, it MUST `mkdirSync(dirname(outPath), { recursive: true })` like PPTX and print already do.
   - Alternative: scatter `path.join` in export/capture — rejected; tests already target the helper.

3. **Include PPTX even though the ask named pdf/print**
   - Same discoverability bug; same one-line path fix. Specs/docs stay consistent.

4. **Docs**
   - Update `README.md` and `CLAUDE.md` export path tables to the new layout (agent/operator source of truth).

## Risks / Trade-offs

- [Scripts hardcoding old paths] → Document as BREAKING in proposal; no automatic cleanup of stale `png/*.pdf|pptx` or `dist/<name>.pdf`.
- [Empty `pdf/`/`pptx/`/`print/` dirs if write fails mid-run] → Same mkdir-before-write pattern as today for `png/`; create parent of the target file when writing.

## Migration Plan

- After release, re-run `npx hptx export --format …` to populate new dirs; remove old files manually if desired.
- Rollback: revert `exportPaths` (and docs/tests); no data migration needed.
