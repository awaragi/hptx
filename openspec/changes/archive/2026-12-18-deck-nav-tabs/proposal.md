# Proposal

## Why

The only always-on position indicators on content slides are the vertical nav dots, the progress bar, and the counter — none of them tell the audience *what* is coming or where they are in the story. A titled tab strip across the top chrome does, but a flat strip only fits about eight tabs on the 1920×1080 canvas, so it has to stay usable for large decks too.

## What Changes

Platform change (shell runtime + contract tokens); no deck content changes are required.

- New **slide tab strip** in the top chrome (`header.chrome`), between the brand and the deck title, shown on **content slides only** (never on the home page). One tab per visible, on-agenda content slide, labelled with `agendaTitle` (falling back to `title`) and no slide number. Clicking a tab navigates to that slide.
- **Section mode**: when any tab-eligible slide declares `agendaSection`, consecutive same-section slides collapse into one section chip; only the section holding the current slide expands into its slide tabs. Clicking a collapsed chip jumps to the first slide in that section.
- **Window mode**: when tabs do not fit (with or without sections), the strip shows a scrolling window that keeps the current tab in view and only moves when the current tab nears an edge, with counts of tabs hidden before/after.
- Off-agenda slides (`showOnTitleAgenda: false`) and Settings-hidden slides get no tab; while on an off-agenda slide, the last tab before it is shown as current.
- Long labels truncate with an ellipsis; the full label shows on hover.
- New theme token **`--deck-navtabs-display`** (`flex` | `none`, default **`flex`**), independent of `--deck-navdots-display`, so themes choose dots, tabs, both, or neither. Listed in the Generate-theme prompt and bake docs.
- Hidden in print mode and PNG/PDF/PPTX export, like the nav dots.
- No step indicator in the strip.

**Migration impact:** existing decks get the strip automatically on rebuild (default `flex`). Decks that do not want it set `--deck-navtabs-display: none` in their theme. Not breaking: no `deck.json`, CLI, slide-contract, or Deck API changes. The bundled `decks/about-clean` theme (which hides all chrome) adds the token set to `none`.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `deck-shell`: adds the slide tab strip (eligibility, labels, section mode, window mode, current-tab resolution, home-page hiding); extends "Navigation driven by the included slides", "Chrome widget visibility tokens", and "Generate-theme and bake docs list chrome layout tokens" to cover the tab strip and `--deck-navtabs-display`.

## Impact

- `shell/template.html`: tab strip markup in `header.chrome`, chrome CSS, render/update logic, chrome token list and bake instructions.
- `shell/contract/slide-contract.css`: default `--deck-navtabs-display: flex` in the Deck chrome block and the theming comment.
- `shell/contract/slide-contract.d.ts` / `SLIDE-CONTRACT.md`: note that `agendaTitle` / `agendaSection` / `showOnTitleAgenda` also drive the tab strip.
- `decks/about-clean/theme.css`: hide the strip.
- Tests: `src/assemble/__tests__/contractApi.test.ts` (token defaults/wiring) and a new JSDOM test for tab strip behavior.
- `package.json` / lockfile: **minor** version bump.
