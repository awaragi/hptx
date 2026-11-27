# Tasks

## 1. Path resolution and write parents

- [x] 1.1 Update `exportArtifactPaths` so concat PDF is `<name>/pdf/<name>.pdf`, PPTX is `<name>/pptx/<name>.pptx`, and print PDF is `<name>/print/<name>.pdf`; update JSDoc comments; verify `exportPaths.test.ts` expectations pass
- [x] 1.2 Make `stitchPngsToPdf` create `dirname(outPath)` (recursive) before writing, matching PPTX/print; verify a unit or focused test can write a PDF into a new sibling directory without a pre-existing folder

## 2. Docs

- [x] 2.1 Update export path tables in `README.md` and `CLAUDE.md` to the new `pdf/`, `pptx/`, and `print/` directories; verify the documented paths match `exportArtifactPaths` for a sample output/title slug

## 3. Verification

- [x] 3.1 Run focused Vitest for export path/PDF stitch tests and confirm no remaining assertions expect PDF/PPTX under `png/` or print as an HTML sibling

## Workflow follow-up

- Archive the change after implementation and review (`/opsx-archive`).
