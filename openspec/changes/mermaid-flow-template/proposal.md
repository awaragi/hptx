# Proposal

## Why

Authors can already showcase D3 charts and stepped process UIs, but there is no Mermaid diagram template. Presenters need a contract-compliant starting point for flowcharts that works with clicker-driven step navigation and optionally offers mouse click-to-detail when a pointer is available.

## What Changes

- Add one new slide template, `mermaidFlow`, to the `templates/` library deck: a single full Mermaid flowchart with shell-step node highlighting and optional click-to-open detail (same interaction pattern as `cardGrid`).
- Declare the Mermaid CDN in `templates/catalog.json` and `templates/deck.json` so `npx hptx new slide --from mermaidFlow` pulls the dependency into author decks.
- Extend the `slide-templates` starter-list requirement to include `mermaidFlow`.
- No engine/CLI behavior changes; no **BREAKING** changes. Existing decks are unaffected until they opt in via `--from mermaidFlow` or by copying the template.

## Capabilities

### New Capabilities

- (none)

### Modified Capabilities

- `slide-templates`: Add `mermaidFlow` as a required starter template with catalog CDN entry, stepped highlight behavior, optional click/Enter detail, and theme-token restyle on appearance change.

## Impact

- **Deck content**: `templates/mermaidFlow.html`, `templates/catalog.json`, `templates/deck.json` (and any tests that assert the starter template set / catalog sync).
- **Dependencies**: Mermaid loaded only as an `https://` CDN script (same model as D3 / highlight.js); not bundled into the CLI.
- **Runtime**: Uses existing `registerSlide` hooks (`boot`, `setStep`, `activateStep`, `onThemeRefresh`) and `Deck.openModal` / `Deck.clickerMode`; no shell API changes.
- **Migration**: None for existing decks.
