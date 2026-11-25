# Spec Delta

## ADDED Requirements

### Requirement: Clicker mode keyboard shortcut
Pressing `K` (no modifier) MUST toggle clicker mode when chrome shortcuts are active and `--deck-clicker-toggle-display` is not `none`. The toggle MUST persist and stay in sync with the home clicker switch, Settings → Playback, and the notes toolbar clicker switch. When the display token is `none`, `K` MUST NOT change clicker mode.

#### Scenario: K turns clicker on
- **WHEN** clicker mode is off, clicker is not display-locked, and the presenter presses `K`
- **THEN** clicker mode turns on and the preference is persisted

#### Scenario: K turns clicker off
- **WHEN** clicker mode is on, clicker is not display-locked, and the presenter presses `K`
- **THEN** clicker mode turns off and the preference is persisted

#### Scenario: Clicker lock disables K
- **WHEN** `--deck-clicker-toggle-display` is `none` and the presenter presses `K`
- **THEN** clicker mode does not change

### Requirement: Help catalog groups and clicker note
Settings → Help MUST group shortcuts under Navigate, Jump, Present, and Chrome. Navigate MUST include arrows, Page Up/Down, Space, digits, Enter, and Esc, plus a single note that in clicker mode `←`/`→`/`↑`/`↓`/Page step then change page (home skips tile steps) and that Space stays page-only. Present MUST list `N`/`⇧N`, `T`/`⇧T`, `K`, and `F`. Chrome MUST list `?`, `,`, and `A`. Jump MUST list `M`/`⇧M`.

#### Scenario: Catalog groups present
- **WHEN** the presenter opens Settings → Help
- **THEN** the catalog shows Navigate, Jump, Present, and Chrome groups with the remapped keys and one clicker nav note under Navigate

## MODIFIED Requirements

### Requirement: Settings modal five tabs
The Settings modal MUST expose exactly five top-level tabs, in order: **Theme**, **Slides**, **Playback**, **Help**, and **Reset**. The **Theme** tab MUST include the apply/load/clear theme controls, the Generate theme prompt (with copy), and the bake-into-build instructions as sections in that one panel (not separate top-level tabs). The **Playback** tab MUST hold clicker mode, remember-last-step, light/dark appearance, and speak-timer mode. The **Help** tab MUST show a scrollable full catalog of deck chrome shortcuts. Feature behavior of Theme, Slides, and Reset controls MUST match the prior Settings modal except where this change updates Playback and Help.

#### Scenario: Four top-level tabs
- **WHEN** a presenter opens Settings (`,`)
- **THEN** the tab list shows Theme, Slides, Playback, Help, and Reset and no separate Generate theme or Instructions tabs

#### Scenario: Theme sections on one tab
- **WHEN** the presenter selects the Theme tab
- **THEN** that panel shows apply theme controls, the Generate theme prompt, and bake instructions without changing tabs

#### Scenario: Playback holds former Navigation prefs
- **WHEN** the presenter selects the Playback tab
- **THEN** clicker mode, remember-last-step, light/dark appearance, and speak-timer controls are available there

#### Scenario: Help catalog
- **WHEN** the presenter selects the Help tab
- **THEN** a scrollable list of deck chrome shortcuts is shown

### Requirement: Shell chrome behavior
The shell MUST provide this user-visible chrome behavior: keyboard navigation and shortcuts (arrows, Page Up/Down, `M`, `⇧M`, `F`, `A`, `,`, `?`, `N`, `⇧N`, `T`, `⇧T`, `K`, digit-buffer slide jump `0`–`9`), a light/dark appearance toggle on the home page (hidden on content slides; `A` still works when not appearance-locked), a speak-timer toggle and a clicker-mode toggle beside the appearance control on the home page (same home-only visibility as the appearance toggle; `T` / `⇧T` still work on every slide; `K` mirrors Settings → Playback), print mode, hidden slides (Settings → Slides, stored per browser), clicker mode, remember-slide-step, the speaker notes window (`N` opens, focuses, or reconnects it; `⇧N` closes it), speak-timer mode (`T` toggles and persists; `⇧T` resets the current slide clock while mode stays on), and the Settings modal including Generate theme (under Settings → Theme) and Help. The home page keyboard hints and the nav-drawer hint strip MUST list only `←`/`→`, `↑`/`↓`, and `?` for help (not Page Up/Down). Pressing `?` MUST open Settings on the Help tab. The letter `H` MUST NOT be a shell shortcut. Former chrome keys `C` and `S` MUST NOT perform Settings or speak-timer actions.

#### Scenario: Home shortcut
- **WHEN** the presenter presses `H` on any content slide
- **THEN** the current slide stays unchanged (`H` is not a home shortcut)

#### Scenario: Hidden slide skipped
- **WHEN** a slide is hidden in Settings → Slides
- **THEN** forward navigation skips it and the agenda omits it

#### Scenario: Notes hint on home
- **WHEN** the presenter is on the home page
- **THEN** the keyboard hints do not list `N` as a separate hint row (notes are documented under Settings → Help)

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
- **THEN** the keyboard hints include `←`/`→`, `↑`/`↓`, and `?` for help only (not Page Up/Down)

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

### Requirement: Speak-timer switch beside theme on home
The deck home chrome MUST show a speak-timer switch immediately beside the theme toggle, visible under the same home-only rules as the theme toggle. The switch MUST reflect and change the persisted speak-timer mode (slug-scoped store key) like `T`. Settings → Playback MUST expose the same speak-timer control and stay in sync with the home switch and `T`.

#### Scenario: Visible next to theme on home
- **WHEN** the presenter is on the home page and the theme toggle is shown
- **THEN** a speak-timer switch is shown beside it

#### Scenario: Playback mirrors home
- **WHEN** the presenter toggles speak-timer in Settings → Playback
- **THEN** the home speak-timer switch and `T` reflect the same on/off state

### Requirement: Help shortcut opens Settings Help
Pressing `?` (no modifier other than Shift as needed to type `?`) MUST open the Settings modal on the Help tab when chrome shortcuts are active. If Settings is already open, `?` MUST switch to the Help tab. The Help panel MUST list all deck chrome shortcuts in a scrollable catalog and MUST NOT list physical `Home` / `End` keys.

#### Scenario: Opens Help from deck
- **WHEN** Settings is closed and the presenter presses `?`
- **THEN** Settings opens with Help selected and the shortcut catalog is visible

#### Scenario: Switches to Help when Settings open
- **WHEN** Settings is open on Theme and the presenter presses `?`
- **THEN** the Help tab becomes selected

#### Scenario: Catalog omits Home and End
- **WHEN** the presenter views Settings → Help
- **THEN** the catalog does not document the `Home` or `End` keys

### Requirement: Clicker toggle on home chrome
The deck home chrome MUST show a clicker-mode toggle beside the theme and speak-timer controls, visible under the same home-only rules as the theme toggle. The toggle MUST reflect and change the persisted clicker-mode preference like Settings → Playback and like `K`.

#### Scenario: Toggle syncs with Playback
- **WHEN** the presenter flips the home clicker toggle
- **THEN** clicker mode changes, the preference persists, and Settings → Playback shows the same state

#### Scenario: Hidden on content slides
- **WHEN** the presenter navigates to a content slide
- **THEN** the home clicker toggle is not visible

#### Scenario: Home title documents K
- **WHEN** the presenter is on the home page and clicker is not display-locked
- **THEN** the clicker control’s accessible title includes the `K` shortcut hint

### Requirement: Playback appearance and timer
Settings → Playback MUST include a light/dark appearance control that mirrors the home theme toggle and `A` (honoring theme lock), and a speak-timer control that mirrors the home timer switch and `T`. Appearance MUST persist under the `appearance` settings key, not under a `theme` preference key. Playback clicker copy MUST document `K` the same way.

#### Scenario: Appearance in Playback
- **WHEN** the presenter changes light/dark in Settings → Playback and the theme is not locked
- **THEN** the deck appearance updates and the home theme toggle reflects the new mode

#### Scenario: Timer in Playback
- **WHEN** the presenter toggles speak-timer in Settings → Playback
- **THEN** speak-timer mode changes like `T` and the home timer switch updates

### Requirement: Theme toggle visible on home only
The shell’s light/dark theme toggle control MUST be visible only while the home page (`agenda`) is the current slide, and only when `--deck-theme-toggle-display` is not `none`. On content slides the control MUST be hidden. Keyboard `A` MUST still toggle appearance on every slide when the token is not `none`. When the token is `none`, the control MUST stay hidden (including on home) and `A` MUST be disabled.

#### Scenario: Hidden on a content slide
- **WHEN** the presenter navigates from the home page to a content slide and the theme allows the toggle
- **THEN** the theme toggle control is not visible and pressing `A` still switches light/dark

#### Scenario: Visible on home
- **WHEN** the presenter is on the home page and `--deck-theme-toggle-display` is not `none`
- **THEN** the theme toggle control is visible

#### Scenario: Theme lock still disables T
- **WHEN** the active theme sets `--deck-theme-toggle-display: none`
- **THEN** the toggle is hidden on the home page and `A` does not change the theme

### Requirement: Home timer and clicker toggle display tokens
The shell MUST honor `--deck-timer-toggle-display` and `--deck-clicker-toggle-display` (`flex` or `none`, default `flex`) with the same rules as `--deck-theme-toggle-display`: each control is visible only on the home page when its token is not `none`; when the token is `none`, that control stays hidden (including on home). When `--deck-timer-toggle-display` is `none`, `T` MUST NOT toggle speak-timer mode and the Settings → Playback speak-timer control MUST be disabled. When `--deck-clicker-toggle-display` is `none`, `K` MUST NOT toggle clicker mode and the Settings → Playback clicker control MUST be disabled. Baked or already-persisted mode values MUST remain in effect while locked. Speaker-notes toolbar copies of these toggles MUST honor the same display tokens.

#### Scenario: Hide clicker and timer for chrome-minimal home
- **WHEN** the active theme sets `--deck-theme-toggle-display: none`, `--deck-timer-toggle-display: none`, `--deck-clicker-toggle-display: none`, and `--deck-settings-gear-display: none`
- **THEN** the home page shows no theme, timer, clicker, or gear controls in the top chrome tools

#### Scenario: Timer lock disables S
- **WHEN** `--deck-timer-toggle-display` is `none` and the presenter presses `T`
- **THEN** speak-timer mode does not change

#### Scenario: Clicker lock disables Playback control
- **WHEN** `--deck-clicker-toggle-display` is `none` and the presenter opens Settings → Playback
- **THEN** the clicker control is disabled

#### Scenario: Clicker lock disables K
- **WHEN** `--deck-clicker-toggle-display` is `none` and the presenter presses `K`
- **THEN** clicker mode does not change
