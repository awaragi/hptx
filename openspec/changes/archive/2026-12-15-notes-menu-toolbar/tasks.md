# Tasks

## 1. Notes entry points and failure message

- [x] 1.1 Make `openNotesWindow()` return `true`/`false` and add the `#deckStatus` live-region element plus `showDeckStatus(message)` (auto-hides after about 6 s, top center inside `#deckCanvas`, token-only colors, hidden in print); on failure show "Speaker notes can't open in this view. Download the file and open it in your browser." — verify with a Vitest in `speakerNotes.test.ts` where `window.open` returns `null`: pressing `N` shows the message text and `.is-visible`, and no message appears on a successful open
- [x] 1.2 Add the home speaker notes button `#deckNotesBtn` (after the clicker wrap, before the gear; home-only; `aria-label="Open speaker notes"`, `title="Speaker notes (N)"`) wired to `openNotesWindow()` — verify with a Vitest: the button exists and is visible on home and hidden on a content slide, clicking it opens the notes window, a second click reuses the window and does not close it, and it is present in a deck with no notes
- [x] 1.3 Add the `N` home hint row ("open speaker notes") before `?` — update `homePage.test.ts`, `speakerNotes.test.ts`, and `digitSlideNav.test.ts` hint assertions to expect `←/→`, `↑/↓`, `N`, `?` (DOM order) and verify they pass

## 2. Agenda drawer tools row

- [x] 2.1 Add the `.nav-drawer-tools` row under the drawer head with appearance, timer, and clicker switches plus notes and Settings buttons, styled with the existing toggle and gear classes and token-gated visibility (`--deck-*-display`; notes always shown) — verify with a Vitest: after `M` on a content slide all five controls are present in order, and with a theme setting all four lock tokens to `none` the drawer switches are disabled while notes stays enabled (token-driven hiding is checked visually in 3.2, since jsdom does not resolve CSS variables)
- [x] 2.2 Wire drawer switches to the existing toggles and update the drawer copies from `syncThemeSwitchControl`, the appearance setter, `syncSpeakTimerUi`, and `setClickerMode` (disabled when locked) — verify with a Vitest: the drawer clicker switch syncs with home, Settings → Playback, and storage in both directions; the drawer appearance switch flips `data-theme` and the home checkbox; the drawer timer switch flips timer mode
- [x] 2.3 Wire the drawer notes button (close the drawer only on a successful open) and the Settings button (close the drawer, open Settings), and exempt focused drawer tools from the drawer's Enter/Space agenda handling — verify with a Vitest: the notes button opens notes and closes the drawer; with `window.open` returning `null` the drawer stays open and the message shows; the Settings button opens `#themeCustomizer`

## 3. Integration checks

- [x] 3.1 Run `npm test` and verify the full suite passes
- [x] 3.2 Visual QA at 1920×1080 with Playwright MCP (`npx hptx dev --cwd templates`): screenshot the home top bar with the notes button, the drawer tools row on a content slide in light and dark, and the popup-blocked message (stub `window.open` to return `null`) — verify there is no overflow or clipping and colors come from tokens

## Workflow follow-up

- Archive the change with `/opsx-archive` once reviewed.
