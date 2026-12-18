# Tasks

## 1. Token and contract

- [x] 1.1 Add `--deck-navtabs-display:flex; /* flex | none */` to the Deck chrome block in `shell/contract/slide-contract.css` (next to the navdots tokens) and mention the tab strip in the theming comment; extend `contractApi.test.ts` default-token expectations and verify `npm test` passes
- [x] 1.2 Add `--deck-navtabs-display` to `DECK_CHROME_TOKEN_NAMES` and mention tabs in the bake instructions' optional-chrome line in `shell/template.html`; verify a test asserts the Generate-theme prompt lists the token
- [x] 1.3 Update `SLIDE-CONTRACT.md` (agenda fields + deck chrome tokens) and `slide-contract.d.ts` field comments to say `agendaTitle` / `agendaSection` / `showOnTitleAgenda` also drive the tab strip; verify by reading the rendered text

## 2. Tab strip markup and styling

- [x] 2.1 Add `<nav class="navtabs" id="navTabs">` (before-count button, track, after-count button) inside `header.chrome` between brand and deck title, with chrome CSS: `display:var(--deck-navtabs-display)`, home hiding via `html.is-deck-home`, current/hover styles from existing tokens, ellipsis labels, edge fades; extend the chrome-wiring test to assert `display:var(--deck-navtabs-display)` and verify it passes

## 3. Tab strip behavior

- [x] 3.1 Build the item model in `update()`: eligible slides, counter-matched padded numbers, labels (`agendaTitle` → `title` → key), current-tab resolution with fallback to the previous tab; render tabs with `title` hover text, `aria-current`, click → `goTo` + blur; verify with a new JSDOM test (`navTabs.test.ts`) covering eligibility, numbering, labels, click, off-agenda fallback, hidden-slide removal, and no home tab
- [x] 3.2 Add section mode: group consecutive same-section eligible slides, expand the current group, collapse others into chips that jump to the group's first slide, sectionless slides as plain tabs; rebuild DOM only when the structural signature changes; verify with JSDOM tests for expand/collapse/chip jump/flat fallback
- [x] 3.3 Add the overflow window: edge-follow `scrollLeft` adjustment with canvas-scale correction, hidden-before/after counts and paging buttons, fade classes; re-run on resize and from `syncChromeLayout()`; verify no JSDOM errors and verify visually in 3.5

## 4. Decks, version, and integration checks

- [x] 4.1 Set `--deck-navtabs-display: none` in `decks/about-clean/theme.css`; verify `npx hptx build --cwd decks/about-clean` succeeds
- [x] 4.2 Bump the minor version with `npm version minor --no-git-tag-version`; verify `npx hptx --version` prints the new version
- [x] 4.3 Run `npm test` and verify the full suite passes
- [x] 4.4 Visual QA with Playwright MCP at 1920×1080: `templates` deck (flat tabs, home hidden, truncation/hover), a sectioned and a large (30+ slides) temporary deck under `$TMPDIR` (section chips, window counts, edge-follow), and `--deck-navtabs-display: none`; screenshots saved under `$TMPDIR`

## Workflow follow-up

- Archive the change with `/opsx-archive` after review.
