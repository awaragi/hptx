# Design

## Context

See proposal.md — Why. Relevant current state in `shell/template.html`:

- `header.chrome` is a `space-between` flex row inside the scaled 1920×1080 canvas (`#deckCanvas`): `.brand-row` on the inline-start side, `.deck-title` + home-only tools on the inline-end side. On content slides the tools are hidden, leaving roughly 1300px free in the middle. Slides start at `padding-top: 76px`, below the header row.
- Print mode (`html.deck-print-mode header.chrome`) and PNG export capture (`hptx-export-hide-chrome` in `src/cli/exportCapture.ts`) already hide `header.chrome` entirely.
- `update()` runs on every navigation and after Settings → Slides visibility changes; it already computes `visibleContentIndices()` and the counter position.
- `slideTitles` already resolves `agendaTitle`, `agendaSection`, and `showOnTitleAgenda` per content slide.
- Chrome visibility tokens are plain CSS (`display:var(--deck-navdots-display)`); `syncChromeLayout()` re-applies placement after theme-layer changes. Defaults live in the `DECK THEME` region of `shell/contract/slide-contract.css`, so a baked `deck.json` theme or a Settings override can change them through the normal cascade (no packaging change).

## Goals / Non-Goals

**Goals:**
- One strip implementation that serves flat small decks, sectioned decks, and large decks.
- Zero authoring required; existing registration fields drive it.
- Pure-CSS on/off through `--deck-navtabs-display`, so baked and Settings themes apply it without new JS paths.

**Non-Goals:**
- Placement token (top edge only for now).
- Step indicator, digit-jump candidate highlighting on tabs, roving keyboard focus within the strip.
- New color tokens; styling uses existing `--text-dim`, `--text-strong`, `--line`, `--brand-rgb`.

## Decisions

### Strip lives inside `header.chrome`
Insert `<nav class="navtabs" id="navTabs" aria-label="Slides">` between `.brand-row` and the inline-end group, with `flex: 1 1 auto; min-width: 0` and inline margins. It scales with the canvas and inherits the existing print/export hiding for free.
*Alternative:* a separate fixed element under the header — would need its own print/export rules and would collide with slide titles at 76px.

### Visibility: CSS token + home class
`.navtabs{ display: var(--deck-navtabs-display) }` and `html.is-deck-home .navtabs{ visibility: hidden; pointer-events: none }`. `visibility` (not `display`) keeps the header layout stable between home and content slides.

### Item model, then render
On each `update()` build a list from `SLIDE_MANIFEST` content slides:
1. **Eligible** = not hidden in Settings and `showOnTitleAgenda !== false`.
2. **Current tab** = current index if eligible, else nearest eligible index before it; none on home or when nothing precedes.
3. **Section mode** iff any eligible slide has a non-empty `agendaSection`. Group consecutive eligible slides with equal non-empty section; groups of size 1 flatten back to a plain tab (avoids a section label jammed against a single tab). For groups of size ≥ 2, the group containing the current tab is expanded (label + tabs), others become a single chip targeting the group's first slide. Sectionless slides stay plain tabs.

Rebuild the strip DOM only when a structural signature changes (eligible keys + expanded section); otherwise just move the `is-current` class / `aria-current`. This keeps the scroll position stable for the window logic.
*Alternative:* always rebuild — simpler, but resets scroll and would make the window jump.

### Window = native horizontal scroll container with edge-follow
The tabs sit in an inner `.navtabs-track` (`overflow: hidden`, no visible scrollbar), flanked by two count buttons (`‹ N` / `N ›`) that are shown only when items are clipped on that side. After each update:
- Measure the current item (and its immediate neighbors) against the track with `getBoundingClientRect()`; if any of them is clipped, jump so the current tab lands about 30% of the track width in from the opposite edge (smooth scroll). Otherwise leave it — this gives "move only when near an edge", and with a 40-slide deck the window stays still for roughly eight advances between jumps. (A minimal-delta follow was tried first: once the current tab reached the edge it crept on every advance.)
- The canvas is CSS-scaled, so convert rect deltas to CSS px by `scale = trackRect.width / track.clientWidth`.
- Adding a physical delta to `scrollLeft` works in both LTR and RTL (Chromium uses negative `scrollLeft` in RTL).
- Counts = items whose rect lies entirely outside the track on each side. Clicking a count button scrolls one track-width in that direction (no navigation).
- Edge fades via `mask-image` toggled by `has-before` / `has-after` classes.
- Re-run on window resize and from `syncChromeLayout()` (theme layer changes can switch the token from `none` to `flex`).

*Alternatives:* fixed K-tab centered window (moves every advance — rejected in explore); measuring and slicing items in JS (more code, same result as letting the browser lay out and clip).

### Labels and hover
Tab = `<button>` with a single `<span class="navtabs-label">…</span>` (no slide number; the counter and digit jump keep numbering). Label has `max-width` with `text-overflow: ellipsis`; the button's `title` attribute is the full label. Chips use the section label with the same truncation. Buttons blur after click so Space/Enter keep driving the deck.

### Docs and token list
Add `--deck-navtabs-display` to `DECK_CHROME_TOKEN_NAMES` (feeds the Generate-theme prompt via `deckChromeTokenLine`, already mapping `*-display` to `<flex|none>`), to the bake-instructions sentence about optional chrome tokens, to the default block and theming comment in `slide-contract.css`, and to SLIDE-CONTRACT.md.

## Risks / Trade-offs

- [Existing decks change appearance on rebuild] → documented opt-out token; `about-clean` opts out; minor version bump.
- [Slides that place content in the top ~66px may now sit under the strip] → same area the header already reserves; themes can set the token to `none`.
- [Long brand + long deck title squeeze the strip] → `min-width: 0` lets it shrink down to the current tab with a truncated label; it never overlaps.
- [JSDOM has no layout, so window/scroll behavior is not unit-testable] → unit tests cover structure, labels, sections, current resolution, and visibility; window behavior is verified visually with Playwright MCP on a large deck.

## Migration Plan

Ships in the shell template; takes effect when a deck is rebuilt. Rollback per deck: `--deck-navtabs-display: none` in the deck theme.
