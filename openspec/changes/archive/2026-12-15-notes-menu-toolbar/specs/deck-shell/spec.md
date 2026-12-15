# Spec Delta

## ADDED Requirements

### Requirement: Speaker notes button on home chrome
The home chrome tools MUST show a speaker notes button after the clicker toggle and before the Settings gear, visible only on the home page. Activating it MUST behave exactly like `N`: open, focus, or reconnect the notes window, never close it. The button MUST be shown whether or not any slide has notes. Its accessible name MUST name speaker notes and its title MUST include the `N` hint.

#### Scenario: Visible on home
- **WHEN** the presenter is on the home page
- **THEN** a speaker notes button is shown in the top chrome tools, after the clicker toggle and before the Settings gear

#### Scenario: Hidden on content slides
- **WHEN** the presenter navigates to a content slide
- **THEN** the home speaker notes button is not visible

#### Scenario: Shown for a deck without notes
- **GIVEN** no slide in the deck has an `aside.notes`
- **WHEN** the presenter is on the home page
- **THEN** the speaker notes button is shown

#### Scenario: Button opens notes like N
- **WHEN** no notes window is open and the presenter activates the home speaker notes button
- **THEN** the notes window opens, the same as pressing `N`

### Requirement: Agenda drawer tools row
The agenda drawer (`M` / `⇧M`) MUST show a tools row directly under its heading with the same controls as the home chrome tools, in the same order: light/dark, speak timer, clicker, speaker notes, Settings. Each drawer control MUST reflect and change the same state as its home counterpart and stay in sync with it, Settings → Playback, the keyboard shortcuts, and the notes-window toolbar.

#### Scenario: Tools present in the drawer
- **WHEN** the presenter opens the agenda drawer on a content slide
- **THEN** the drawer shows light/dark, speak timer, clicker, speaker notes, and Settings controls under its heading

#### Scenario: Drawer clicker syncs everywhere
- **WHEN** the presenter flips the clicker control in the drawer
- **THEN** clicker mode changes and persists, and the home clicker toggle, Settings → Playback, and the notes-window clicker switch show the same state

#### Scenario: Drawer appearance syncs
- **WHEN** the presenter flips the light/dark control in the drawer and the theme is not locked
- **THEN** the deck appearance changes like `A` and the home theme toggle reflects the new mode

#### Scenario: Drawer notes button opens notes and closes the drawer
- **WHEN** the presenter activates the drawer speaker notes button and the notes window opens
- **THEN** the agenda drawer closes and the notes window shows the current slide

#### Scenario: Drawer Settings button opens Settings
- **WHEN** the presenter activates the drawer Settings button
- **THEN** the agenda drawer closes and Settings opens

#### Scenario: Enter on a focused drawer tool activates that tool
- **WHEN** keyboard focus is on a drawer tool control and the presenter presses Enter
- **THEN** that control is activated and no agenda slide is chosen from that key

### Requirement: Drawer tools honor theme locks
Each drawer tool copy MUST honor the same theme display token as its home counterpart (`--deck-theme-toggle-display`, `--deck-timer-toggle-display`, `--deck-clicker-toggle-display`, `--deck-settings-gear-display`). When a token is `none`, the matching drawer control MUST NOT be shown. The drawer speaker notes button has no lock token and MUST always be shown.

#### Scenario: Chrome-minimal theme
- **WHEN** the active theme sets the theme, timer, clicker, and gear display tokens to `none`
- **THEN** the drawer tools row shows only the speaker notes button

## MODIFIED Requirements

### Requirement: Shell chrome behavior
The shell MUST provide this user-visible chrome behavior: keyboard navigation and shortcuts (arrows, Page Up/Down, `M`, `⇧M`, `F`, `A`, `,`, `?`, `N`, `⇧N`, `T`, `⇧T`, `K`, digit-buffer slide jump `0`–`9`), a light/dark appearance toggle on the home page (hidden on content slides; `A` still works when not appearance-locked), a speak-timer toggle, a clicker-mode toggle, and a speaker notes button beside the appearance control on the home page (same home-only visibility as the appearance toggle; `T` / `⇧T` still work on every slide; `K` mirrors Settings → Playback), the same tools in the agenda drawer on every slide where the drawer opens, print mode, hidden slides (Settings → Slides, stored per browser), clicker mode, remember-slide-step, the speaker notes window (`N` or the notes button opens, focuses, or reconnects it; `⇧N` closes it), speak-timer mode (`T` toggles and persists; `⇧T` resets the current slide clock while mode stays on), and the Settings modal including Generate theme (under Settings → Theme) and Help. The home page keyboard hints MUST list only `←`/`→`, `↑`/`↓`, `N` for speaker notes, and `?` for help (not Page Up/Down). The nav-drawer hint strip MUST list only `↑`/`↓` and `?` for help. Pressing `?` MUST open Settings on the Help tab. The letter `H` MUST NOT be a shell shortcut. Former chrome keys `C` and `S` MUST NOT perform Settings or speak-timer actions.

#### Scenario: Home shortcut
- **WHEN** the presenter presses `H` on any content slide
- **THEN** the current slide stays unchanged (`H` is not a home shortcut)

#### Scenario: Hidden slide skipped
- **WHEN** a slide is hidden in Settings → Slides
- **THEN** forward navigation skips it and the agenda omits it

#### Scenario: Notes hint on home
- **WHEN** the presenter is on the home page
- **THEN** the keyboard hints include an `N` row for opening speaker notes

#### Scenario: Timer hint on home
- **WHEN** the presenter is on the home page
- **THEN** the keyboard hints do not list `T` as a separate hint row (timer is documented under Settings → Help)

#### Scenario: Digit-nav hint on home
- **WHEN** the presenter is on the home page
- **THEN** the keyboard hints do not list digit keys as a separate hint row (digit jump is documented under Settings → Help)

#### Scenario: Question mark opens Help
- **WHEN** the presenter presses `?` while chrome shortcuts are active
- **THEN** Settings opens with the Help tab selected

#### Scenario: Bare home hints
- **WHEN** the presenter is on the home page
- **THEN** the keyboard hints include `←`/`→`, `↑`/`↓`, `N`, and `?` for help only (not Page Up/Down)

#### Scenario: Bare drawer hint strip
- **WHEN** the agenda drawer is open
- **THEN** the drawer hint strip shows arrow navigation and `?` for help only

#### Scenario: Clicker toggle on home chrome
- **WHEN** the presenter is on the home page
- **THEN** a clicker-mode toggle is shown with the theme and speak-timer toggles

#### Scenario: Comma opens Settings
- **WHEN** the presenter presses `,` while chrome shortcuts are active and the settings shortcut is enabled
- **THEN** Settings opens

#### Scenario: Former C does not open Settings
- **WHEN** the presenter presses `C` while chrome shortcuts are active
- **THEN** Settings does not open from that key

#### Scenario: Former S does not toggle timer
- **WHEN** the presenter presses `S` while chrome shortcuts are active
- **THEN** speak-timer mode does not change from that key

### Requirement: Stable home keyboard-hint order
The home page keyboard-hint rows MUST appear in a fixed order that does not change when clicker mode is toggled. The order MUST be `↑`/`↓`, then `←`/`→`, then `N`, then `?`. Clicker mode MAY change the description text on the arrow rows; it MUST NOT reorder those rows.

#### Scenario: Order unchanged when enabling clicker mode
- **WHEN** the presenter is on the home page and turns clicker mode on
- **THEN** the keyboard-hint rows remain `↑`/`↓`, then `←`/`→`, then `N`, then `?` (same order as with clicker mode off)

#### Scenario: Order unchanged when disabling clicker mode
- **WHEN** the presenter is on the home page with clicker mode on and turns clicker mode off
- **THEN** the keyboard-hint rows remain `↑`/`↓`, then `←`/`→`, then `N`, then `?`

### Requirement: Home timer and clicker toggle display tokens
The shell MUST honor `--deck-timer-toggle-display` and `--deck-clicker-toggle-display` (`flex` or `none`, default `flex`) with the same rules as `--deck-theme-toggle-display`: each control is visible only on the home page when its token is not `none`; when the token is `none`, that control stays hidden (including on home). When `--deck-timer-toggle-display` is `none`, `T` MUST NOT toggle speak-timer mode and the Settings → Playback speak-timer control MUST be disabled. When `--deck-clicker-toggle-display` is `none`, `K` MUST NOT toggle clicker mode and the Settings → Playback clicker control MUST be disabled. Baked or already-persisted mode values MUST remain in effect while locked. Speaker-notes toolbar copies and agenda drawer copies of these toggles MUST honor the same display tokens.

#### Scenario: Hide clicker and timer for chrome-minimal home
- **WHEN** the active theme sets `--deck-theme-toggle-display: none`, `--deck-timer-toggle-display: none`, `--deck-clicker-toggle-display: none`, and `--deck-settings-gear-display: none`
- **THEN** the home page shows no theme, timer, clicker, or gear controls in the top chrome tools (the speaker notes button remains)

#### Scenario: Timer lock disables S
- **WHEN** `--deck-timer-toggle-display` is `none` and the presenter presses `T`
- **THEN** speak-timer mode does not change

#### Scenario: Clicker lock disables Playback control
- **WHEN** `--deck-clicker-toggle-display` is `none` and the presenter opens Settings → Playback
- **THEN** the clicker control is disabled

#### Scenario: Clicker lock disables K
- **WHEN** `--deck-clicker-toggle-display` is `none` and the presenter presses `K`
- **THEN** clicker mode does not change

#### Scenario: Clicker lock hides the drawer copy
- **WHEN** `--deck-clicker-toggle-display` is `none` and the presenter opens the agenda drawer
- **THEN** the drawer shows no clicker control
