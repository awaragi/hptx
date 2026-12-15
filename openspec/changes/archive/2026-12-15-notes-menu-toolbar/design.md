# Design

## Context

All of the behavior lives in `shell/template.html` (see proposal.md, Why).

- The home tools (`.chrome-theme-tools`: `#themeToggleWrap`, `#timerToggleWrap`, `#clickerToggleWrap`, `#deckSettingsBtn`) show only while `html.is-deck-home` is set. Their visibility comes from `--deck-*-display` tokens, and the gear is hidden with `.is-not-agenda` off home.
- The agenda drawer (`#navDrawer`) cannot be open on the home page: the hamburger is hidden there and `update()` closes the drawer when `current === 0`. So the home tools and the drawer tools are never on screen together.
- The notes window already holds a second copy of the theme, timer, and clicker switches. It is kept in sync through `syncNotesTheme` / `syncNotesTimer` / `syncNotesClicker`, and lock state comes from `isThemeSwitchDisabled` / `isTimerSwitchDisabled` / `isClickerSwitchDisabled`.
- `openNotesWindow()` currently returns nothing and logs `console.warn` on failure.
- When the drawer is open, `onDeckKeydown` takes `Enter` / arrows for agenda navigation.
- In a sandboxed `srcdoc` frame without `allow-popups`, `window.open` returns `null` before any page code can react. This was confirmed in a document-library HTML preview.

## Goals / Non-Goals

**Goals:**
- Make every home tool reachable on content slides through the drawer, with one source of truth for each state.
- Make speaker notes discoverable (home button, drawer button, and hint row) and make failures visible.

**Non-Goals:**
- Detecting popup permission before the user acts. There is no reliable API for it, so the result of the open attempt is the signal.
- An in-page notes fallback.
- A theme lock token for the notes button.
- Fixing the existing clicker-mode CSS reorder of the arrow hint rows (pre-existing drift from the stable-hint-order change). The `N` row sits with `?` after the arrow rows either way.

## Decisions

1. **Drawer tools are separate markup that calls the same handlers.** We add a `.nav-drawer-tools` row inside `.nav-drawer-panel` between the head and the list. It holds its own switches (`#navThemeCheckbox`, `#navTimerCheckbox`, `#navClickerCheckbox`) and buttons (`#navNotesBtn`, `#navSettingsBtn`). The switch change handlers call `togglePresentationTheme`, `toggleSpeakTimerMode`, and `toggleClickerMode`. The existing sync points (`syncThemeSwitchControl`, the appearance setter, `syncSpeakTimerUi`, `setClickerMode`) also update the drawer copies.
   - *Alternative:* move the existing `.chrome-theme-tools` DOM node into the drawer when it opens. Rejected because moving nodes fights the home-only CSS, the focus order, and the closing animation.

2. **Visibility uses the same tokens.** The drawer wraps use `display: var(--deck-theme-toggle-display)` (and the timer, clicker, and gear equivalents) without the `is-deck-home` gate. The notes button is always `display:flex`.

3. **The notes button is a plain icon button.** It is styled like `.deck-settings-btn` (30px, ghost) and has no toggle state. The home button `#deckNotesBtn` sits between the clicker wrap and the gear, and is hidden off home with the same `html.is-deck-home` gate the switches use.

4. **`openNotesWindow()` returns a boolean.** On failure it calls `showDeckStatus(message)` and keeps the `console.warn`. The drawer button closes the drawer only when the call returns `true`.

5. **Status message element.** We add a single `#deckStatus` element (`role="status"`, `aria-live="polite"`) inside `#deckCanvas` so it scales with the canvas. It is fixed at the top center with a z-index above the drawer (320) and `pointer-events:none`, and it is hidden in print mode. `showDeckStatus` sets the text, adds `.is-visible`, and clears it after about 6 s, restarting the timer if called again. It is styled with existing tokens (`--surface`, `--line`, `--text-strong`, `--ink-rgb` shadow), so there are no new color tokens.

6. **Drawer Enter handling.** In the drawer branch of `onDeckKeydown`, if `document.activeElement` is inside `.nav-drawer-tools`, `Enter` and `Space` are left to the browser's native activation and are not handled as an agenda pick.

7. **Home hint row.** We add `<p class="title-kbd-hint" id="titleKbdHintNotes">` with `<kbd>N</kbd>` "open speaker notes" in the markup just before the `?` row. The existing `:not([data-kbd-nav]) { order:10 }` rule keeps it after the arrows and before `?` (same order, DOM order breaks the tie).

8. **Themes.** Deck theme files are unaffected. Baked `deck.json` `theme` CSS and Settings overrides apply to the new elements through the existing tokens, and the existing display tokens control the drawer copies.

## Risks / Trade-offs

- [Two copies of each switch can drift] → Every state change already goes through one setter per state. The drawer copies are updated only in those setters, and Vitest covers sync in both directions.
- [The drawer gets taller] → The tools row is one compact line (about 44px). The list already scrolls.
- [The message might be hidden behind the drawer backdrop] → It has a higher z-index than the drawer, and the drawer stays open on failure, so the message shows on top.
- [The popup-blocked heuristic also covers "unreachable window" cases (file:// cross-origin)] → The message wording is generic ("cannot open in this view").
