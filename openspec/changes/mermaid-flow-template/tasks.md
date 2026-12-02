# Tasks

## 1. Catalog and deck wiring

- [x] 1.1 Add `mermaidFlow` to `templates/catalog.json` with description and pinned Mermaid `https://` CDN `scripts` entry; add the same URL to `templates/deck.json` `scripts` and list `mermaidFlow.html` in `slides` — verify `npm test` catalog sync / CDN declaration tests pass
- [x] 1.2 Document `mermaidFlow` in the README slide-templates table — verify the row matches the catalog description

## 2. Template slide

- [x] 2.1 Create `templates/mermaidFlow.html`: contract-linked, theme-token CSS, JSON node data + Mermaid source, `registerSlide` with `boot` / `setStep` / `activateStep` / theme refresh; render Mermaid into a slide-scoped element; highlight current node on steps; click and Enter open `D.openModal` for that node — verify `npx hptx build --cwd templates` succeeds
- [x] 2.2 Confirm `npx hptx new --list` shows `mermaidFlow` and `npx hptx new slide` with `--from mermaidFlow` copies the file and adds the Mermaid CDN to a deck that lacked it — verify listing text and the updated deck `scripts`

## 3. Visual verification

- [x] 3.1 Preview with `npx hptx dev --cwd templates`, go to `mermaidFlow`, screenshot at 1920×1080 for a mid step, after → highlight advance, after a node click (modal), and after appearance toggle — verify highlight, modal detail, and theme-token colors look correct with no overflow
