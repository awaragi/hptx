# deck-shell Specification

## Purpose

Defines the presentation shell that hosts assembled slides: the shell-owned home page, the public registration and `Deck` API, theme markers, script ordering, chrome behavior, and in-browser theme loading.

## Requirements

### Requirement: Shell-owned agenda slide
The shell MUST render a home page (reserved key `agenda`) as the first slide of every assembled deck, regardless of `--slides`. The home page MUST hold a title block, the keyboard hints, and the agenda. The agenda MUST list the included slides in their assembled order using each slide’s registered title, icon, and agenda metadata. The home page MUST NOT be hideable; digit jump `0` MUST always return to it. The letter key `H` MUST NOT navigate to the home page.

#### Scenario: Agenda present in a filtered deck
- **WHEN** a deck is assembled with `--slides metrics`
- **THEN** the deck contains the home page followed by `metrics`, and the agenda lists only `metrics`

#### Scenario: Agenda uses registered metadata
- **WHEN** `process.html` registers `{ title: 'Process overview', icon: 'trend' }`
- **THEN** the agenda shows a `Process overview` entry with the `trend` icon that navigates to `process`

#### Scenario: Home page without a slide-provided agenda
- **WHEN** a deck has no slide with an agenda container (no `#tocGrid`)
- **THEN** the home page still shows the agenda tiles and keyboard hints

#### Scenario: Digit zero goes home
- **WHEN** the presenter presses `0` and the digit jump commits
- **THEN** the home page becomes active

#### Scenario: Letter H does not go home
- **WHEN** the presenter presses `H` on a content slide
- **THEN** the current slide stays unchanged (no home navigation from `H`)

### Requirement: Navigation driven by the included slides
Navigation dots, slide counter, the slide tab strip, the agenda menu, and Settings → Slides MUST reflect exactly the home page plus the included slides in assembled order. The slide counter total MUST count the visible content slides, not the home page. The slide tab strip MUST follow the same included slides and MUST update when slides are hidden or shown in Settings → Slides.

#### Scenario: Counter matches subset
- **WHEN** a deck is assembled with `--slides metrics,closing`
- **THEN** the deck has three sections (home page, `metrics`, `closing`) and the slide counter total shows `02`

#### Scenario: Tabs match subset
- **WHEN** a deck is assembled with `--slides metrics,closing` and the presenter views `metrics`
- **THEN** the tab strip shows exactly two tabs, `metrics` and `closing`

#### Scenario: Hiding a slide removes its tab
- **WHEN** the presenter hides `closing` in Settings → Slides
- **THEN** the tab strip no longer shows a `closing` tab

### Requirement: Slide tab strip in the top chrome
The shell MUST render a slide tab strip in the top chrome between the brand and the deck title. It MUST be visible on content slides only, never on the home page. It MUST hold one tab per tab-eligible slide in assembled order: a content slide that is not hidden in Settings → Slides and does not set `showOnTitleAgenda: false`. The home page MUST NOT get a tab. Activating a tab MUST navigate to that slide.

#### Scenario: Tabs on a content slide
- **WHEN** a deck with slides `intro`, `plan`, and `close` (all on the agenda, none hidden) shows `plan`
- **THEN** the top chrome shows three tabs in order `intro`, `plan`, `close`, and the `plan` tab is marked current

#### Scenario: Hidden on the home page
- **WHEN** the home page (`agenda`) is the current slide
- **THEN** the tab strip is not visible

#### Scenario: No home tab
- **WHEN** the presenter views any content slide
- **THEN** no tab represents the home page

#### Scenario: Click navigates
- **WHEN** the presenter clicks the `close` tab
- **THEN** the deck navigates to `close`

#### Scenario: Off-agenda and hidden slides get no tab
- **WHEN** slide `appendix` sets `showOnTitleAgenda: false` and slide `extra` is hidden in Settings → Slides
- **THEN** neither `appendix` nor `extra` has a tab

### Requirement: Slide tab labels
Each tab MUST show a label only (no slide number). The label MUST be the slide's `agendaTitle`, falling back to `title`, then the slide key. A label wider than its tab MUST truncate with an ellipsis, and hovering the tab MUST reveal the full label. Slide numbers remain on the slide counter and digit jump; they MUST NOT appear on the tab strip.

#### Scenario: Agenda title preferred
- **WHEN** a slide registers `title: "Where we are today and why it matters"` and `agendaTitle: "Today"`
- **THEN** its tab label is `Today` with no number prefix

#### Scenario: Long label truncates
- **WHEN** a tab label is wider than its tab's maximum width
- **THEN** the visible label ends in an ellipsis and the tab's hover text is the full label

### Requirement: Slide tab strip section mode
When any tab-eligible slide sets `agendaSection`, the strip MUST group consecutive tab-eligible slides with the same non-empty section. One-slide sections MUST render as plain tabs. Multi-slide sections expand when current (label + tabs) and otherwise collapse to a chip; activating a chip MUST jump to that section's first slide. Sectionless slides stay plain tabs.

#### Scenario: Current section expands
- **WHEN** slides `a`, `b` are in section `Context`, `c`, `d` in section `Approach`, and the current slide is `c`
- **THEN** the strip shows a collapsed `Context` chip and the `Approach` section expanded into tabs `c` and `d`, with `c` current

#### Scenario: Chip jumps to the section start
- **WHEN** the current slide is `c` and the presenter clicks the collapsed `Context` chip
- **THEN** the deck navigates to `a`

#### Scenario: No sections uses flat tabs
- **WHEN** no tab-eligible slide sets `agendaSection`
- **THEN** every tab-eligible slide is shown as its own tab with no section chips

#### Scenario: Single-slide section is a plain tab
- **WHEN** slide `photo` sets `agendaSection: "Media"` and is the only tab-eligible slide in that section
- **THEN** the strip shows a plain `photo` tab with no Media chip or section label

### Requirement: Slide tab strip overflow window
When the strip's content is wider than the space between the brand and the deck title, the shell MUST show only a window of it that keeps the current tab fully visible, and MUST show the number of tabs or chips hidden before and after the window. The window MUST move only when needed to keep the current tab and its neighbors visible, not on every navigation. The strip MUST NOT overlap the brand or the deck title.

#### Scenario: Large deck shows a window
- **WHEN** a deck has 30 tab-eligible slides with no sections and the current slide is the 15th
- **THEN** the 15th tab is fully visible, tabs on both sides that do not fit are hidden, and counts of hidden tabs appear before and after the window

#### Scenario: Window stays put for nearby advances
- **WHEN** the current tab is in the middle of the window and the presenter advances one slide
- **THEN** the window does not move

### Requirement: Current tab for slides without a tab
When the current content slide has no tab (it sets `showOnTitleAgenda: false`), the shell MUST mark as current the nearest tab before it in assembled order, and in section mode expand that tab's section. When no tab precedes it, no tab MUST be marked current.

#### Scenario: Off-agenda slide highlights the previous tab
- **WHEN** slides are `a`, `b`, `b-detail`, `c`, `b-detail` sets `showOnTitleAgenda: false`, and the current slide is `b-detail`
- **THEN** the `b` tab is marked current

#### Scenario: No preceding tab
- **WHEN** the first content slide sets `showOnTitleAgenda: false` and is the current slide
- **THEN** no tab is marked current

### Requirement: Public Deck API preserved
The shell MUST expose `window.registerSlide` before any slide script runs, and MUST expose `window.Deck` with at least the members `manifest`, `currentKey`, `cssVar`, `cssVarList`, `icon`, `iconBadge`, `inlineIcon`, `iconPaths`, `openModal`, `closeModal`, `clickerMode`, `rememberSlideStep`, `moveStep`, `stepIndex`, `setStep`, `onThemeRefresh`, `get`, `keyAt`, `goTo`, and `goToKey`. The engine MUST call each registered module’s `boot(Deck)` once after the document is parsed.

#### Scenario: goToKey navigates
- **WHEN** a script calls `Deck.goToKey('metrics')` in a deck that includes `metrics`
- **THEN** the `metrics` slide becomes active

#### Scenario: Boot called once per slide
- **WHEN** the assembled deck loads with three slides
- **THEN** each slide’s `boot` hook runs exactly once

### Requirement: CDN scripts available before boot
CDN `scripts` from `deck.json` MUST be loaded as classic, non-`async`, non-`defer` scripts so that their globals exist before the engine calls any slide’s `boot`. Their position relative to slide `<script>` blocks is not constrained.

#### Scenario: D3 ready at boot
- **WHEN** `deck.json` declares the D3 CDN URL and `metrics` calls `d3.line()` inside `boot`
- **THEN** `boot` runs without a `d3 is not defined` error

### Requirement: Theme markers in an inline style
The shell template MUST contain a dedicated inline `<style id="deck-theme">` holding `DECK THEME — START` and `DECK THEME — END` comment markers around the default tokens (and any appended bake). Those markers MUST survive into dev and build output so runtime Settings and Generate-theme can read the delivery theme from that element. When the region contains multiple `:root` blocks, Generate-theme’s current-baseline map MUST use later `--*` declarations over earlier ones for the same name.

#### Scenario: Markers survive the build
- **WHEN** a deck is built
- **THEN** the output contains `<style id="deck-theme">` with both markers and the theme body between them

#### Scenario: Generate-theme baseline prefers later :root decls
- **WHEN** the deck theme region has the default `:root` with `--brand: #0d6efd` and a later baked `:root` with `--brand: #16a34a`
- **THEN** Generate-theme’s current `:root` baseline reports `--brand` as `#16a34a`

### Requirement: Three-layer theme stack
Theme application MUST follow this order: (1) shell default tokens in `#deck-theme`, (2) baked `deck.json` theme CSS appended in the same marker region when present, (3) Settings override in `#hptxCustomThemeStyle` when applied. Later layers MUST override earlier ones for the same custom properties via CSS cascade.

#### Scenario: Override sits above bake
- **WHEN** a deck has a baked `--brand` and the presenter applies a Settings theme that sets a different `--brand`
- **THEN** the visible brand color is the Settings value until Clear theme restores the baked-over-default look

#### Scenario: Bake sits above defaults
- **WHEN** a deck bakes a theme that sets `--brand` and omits `--text`
- **THEN** `--brand` comes from the bake and `--text` remains the shell default

### Requirement: Cover content in the home page title block
When `deck.json` names a `cover`, the shell MUST render that file’s content in the home page title block (top left, above the keyboard hints). The cover MUST NOT appear as a navigation dot, counter position, agenda tile, nav drawer entry, or Settings → Slides row. When no `cover` is configured, the title block MUST be empty and the rest of the home page MUST render normally.

#### Scenario: Cover shown on the home page
- **WHEN** `deck.json` sets `"cover": "cover.html"` and that file’s body contains `<h1 class="title-main">Q3<br><span>review.</span></h1>`
- **THEN** the home page title block shows that headline and the agenda lists no `cover` entry

#### Scenario: No cover configured
- **WHEN** `deck.json` has no `cover` field
- **THEN** the home page title block is empty, and the keyboard hints and agenda are shown

### Requirement: Agenda toggle
Settings → Slides MUST show an **Agenda** checkbox above all slide groups. Unchecking it MUST hide the agenda tiles on the home page and center the title block and keyboard hints on the canvas; the home page MUST remain index 0 and reachable with digit jump `0`. The choice MUST be stored per browser like hidden slides, and **Show all** MUST turn the agenda back on. The agenda menu (`M` / `⇧M`) MUST keep working when the agenda is off.

#### Scenario: Turn the agenda off
- **WHEN** a presenter unchecks **Agenda** in Settings → Slides
- **THEN** the home page shows only the title block and keyboard hints, centered, and `←`/`→` on the home page highlight nothing

#### Scenario: Setting persists
- **WHEN** the agenda was turned off and the page is reloaded in the same browser
- **THEN** the home page still shows no agenda tiles

#### Scenario: Show all restores the agenda
- **WHEN** the agenda is off and the presenter clicks **Show all** in Settings → Slides
- **THEN** the agenda tiles are shown again on the home page

#### Scenario: Drawer still available
- **WHEN** the agenda is off and the presenter presses `M` on a content slide
- **THEN** the agenda drawer opens with the visible slides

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

### Requirement: Digit-buffer slide navigation
The shell MUST accept digit keys (`0`–`9`, including numpad) as a slide jump buffer when chrome shortcuts are active (not while typing in a field, and not while Settings, a modal, or the agenda drawer is open). Numbers MUST use the same mapping as the slide counter and bare `?slide=N`: `0` is the home page; `1…N` are visible content slides in order (hidden slides skipped). The shell MUST own digit jump; slide `onKey` MUST NOT receive those digit keys for navigation.

#### Scenario: Single digit after idle
- **WHEN** the presenter presses `1` and no further digit arrives before the idle commit interval
- **THEN** the deck navigates to the first visible content slide

#### Scenario: Multi-digit after idle
- **WHEN** the presenter presses `1` then `2` quickly and then waits for the idle commit interval
- **THEN** the deck navigates to the twelfth visible content slide when that slide exists

#### Scenario: Zero goes home
- **WHEN** the presenter presses `0` and waits for the idle commit interval (or confirms with Enter)
- **THEN** the home page becomes active

#### Scenario: Leading-zero pad commit
- **WHEN** the deck has fewer than 100 visible content slides and the presenter types `0` then `5`
- **THEN** the deck navigates to the fifth visible content slide without waiting for the idle interval

#### Scenario: Enter confirms buffer
- **WHEN** the digit buffer holds a valid slide number and the presenter presses Enter
- **THEN** the deck navigates to that slide immediately

#### Scenario: Cancel clears buffer
- **WHEN** a digit buffer is active and the presenter presses Escape or a non-digit key that is not Enter
- **THEN** the buffer clears and no navigation occurs from that buffer

#### Scenario: Out of range
- **WHEN** the buffer resolves to a number with no matching home or visible content slide
- **THEN** the buffer clears and the current slide stays unchanged

#### Scenario: Idle interval is a named constant
- **WHEN** the idle commit interval is configured in the shell
- **THEN** it is a single named constant of 2000 ms

### Requirement: Digit-nav candidate highlight on nav dots
While a digit buffer is active, the shell MUST highlight the right-hand nav-dot circles for every display number that still matches the buffer as a prefix of either the unpadded decimal form or the zero-padded form at the current pad width, and MUST clear that highlight when the buffer commits or cancels.

#### Scenario: Prefix after zero
- **WHEN** the presenter presses `0` while digit navigation is active
- **THEN** nav dots for home and for visible content slides 1–9 that exist are highlighted as candidates

#### Scenario: Narrow then jump
- **WHEN** the presenter then presses `5` so the buffer is `05` and slide 5 exists
- **THEN** only the nav dot for slide 5 remains highlighted and the deck navigates to that slide

#### Scenario: Highlight cleared after jump
- **WHEN** digit navigation commits or cancels
- **THEN** candidate highlighting on the nav dots is removed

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

### Requirement: Playback appearance and timer
Settings → Playback MUST include a light/dark appearance control that mirrors the home theme toggle and `A` (honoring theme lock), and a speak-timer control that mirrors the home timer switch and `T`. Appearance MUST persist under the `appearance` settings key, not under a `theme` preference key. Playback clicker copy MUST document `K` the same way.

#### Scenario: Appearance in Playback
- **WHEN** the presenter changes light/dark in Settings → Playback and the theme is not locked
- **THEN** the deck appearance updates and the home theme toggle reflects the new mode

#### Scenario: Timer in Playback
- **WHEN** the presenter toggles speak-timer in Settings → Playback
- **THEN** speak-timer mode changes like `T` and the home timer switch updates

### Requirement: Slug-scoped browser preferences
The shell MUST persist deck browser preferences under keys scoped by the baked presentation slug (`hptx/<slug>/…`), including appearance (light/dark), custom theme CSS, hidden slides, clicker, rememberStep, agenda visibility, and speak-timer (`timer`).

#### Scenario: Prefs isolated by slug
- **WHEN** two assembled decks with different title slugs are opened on the same origin and the presenter sets dark appearance on the first
- **THEN** the second deck keeps its own appearance preference and does not read the first deck’s keys

### Requirement: Reset clears only this slug
Settings → Reset MUST clear only this slug’s preference keys and restore the **baked** settings defaults (and other shell defaults for non-settings prefs) for this deck. It MUST NOT remove preference keys for other presentation slugs on the same origin.

#### Scenario: Reset clears only this slug
- **WHEN** the presenter uses Settings → Reset on a deck whose slug is `demo`
- **THEN** only `hptx/demo/…` preference keys are removed and that deck’s prefs return to defaults

#### Scenario: Reset restores baked clicker on
- **WHEN** effective baked settings have `clicker` true, the presenter turned clicker off (stored `false`), then uses Settings → Reset
- **THEN** clicker mode is on again

### Requirement: Legacy flat preference keys ignored
The shell MUST ignore legacy flat preference keys (`hptx-theme`, `hptx-timer`, and other unscoped `hptx-*` preference keys) with no migration into the slug-scoped store.

#### Scenario: Legacy flat keys ignored
- **WHEN** the browser still has a flat `hptx-theme` value and the deck loads with a slug-scoped store
- **THEN** the shell does not use that flat value for presentation appearance

### Requirement: Cross-tab preference sync
When `localStorage` is available, the shell MUST listen for `storage` events on this deck’s slug-scoped preference keys and re-apply each change with the same setters used for local UI (full side effects).

#### Scenario: Theme change in another tab applies here
- **WHEN** two tabs show the same slug deck and the presenter toggles light/dark theme in tab A
- **THEN** tab B applies the new theme without a reload

#### Scenario: Custom theme CSS syncs
- **WHEN** the presenter applies or clears a Settings custom theme in another tab of the same slug deck
- **THEN** this tab injects or clears the override and refreshes theme-dependent chrome

### Requirement: Session state does not cross-tab sync
Current slide and step (URL), notes window open state, and other non-persisted session state MUST NOT sync across tabs. When the store is the in-memory fallback, cross-tab preference sync MUST NOT be required.

#### Scenario: Session navigation does not sync
- **WHEN** the presenter navigates to another slide in tab A
- **THEN** tab B’s current slide is unchanged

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

### Requirement: Neutral default palette
The shell's default theme tokens MUST be a neutral palette that names no client: Bootstrap 5.3's default light and dark body, surface, border, and text colors, Bootstrap primary blue for `--brand`, and Bootstrap's standard colors for the accent roles. Settings text (Generate theme prompt and bake instructions under Settings → Theme) MUST NOT name a specific client or product.

#### Scenario: Default look without a theme
- **WHEN** a deck with no `theme` is built
- **THEN** the deck theme region sets `--brand` to Bootstrap primary (`#0d6efd`)

#### Scenario: Neutral Settings text
- **WHEN** a presenter opens Settings → Theme and views the Generate theme prompt or bake instructions
- **THEN** the text names no specific client, company, or product

### Requirement: Runtime theme loading
Settings MUST let a presenter load (file picker) or paste any theme CSS file and apply it in the browser for preview as the third theme layer (on top of defaults and any bake). Loaded, pasted, and stored themes MUST be applied as written, without renaming tokens. Settings → Theme MUST include bake instructions that describe delivering a theme through the `deck.json` `theme` field and a build, and MUST note that bake appends over defaults while Settings overrides both.

#### Scenario: Load a theme file in Settings
- **WHEN** a presenter opens Settings during preview and loads a theme CSS file that sets `--brand`
- **THEN** the deck re-renders with those theme tokens without rebuilding

#### Scenario: Other token names are not renamed
- **WHEN** a presenter pastes a theme that sets `--primary` but not `--brand`
- **THEN** Settings rejects it because `--brand` is missing

#### Scenario: Instructions describe the deck.json flow
- **WHEN** a presenter opens Settings → Theme and views the bake instructions
- **THEN** the text explains setting `theme` in `deck.json` and building the deck

### Requirement: URL deep link for slide and step
The shell MUST keep the browser URL query in sync with the current slide and that slide’s in-slide step using `history.replaceState` (not `pushState`). The slide is encoded as `slide=<data-slide key>` (existing numeric shorthand for the Nth visible content slide MAY still be accepted on read). The current step is encoded as `step=<zero-based index>`. The shell MUST omit `slide` on the home page (`agenda`) and MUST omit `step` when the index is `0` or the active slide has no steps. On load, when `slide` and/or `step` are present and valid, the shell MUST restore that slide and step. Invalid or out-of-range `step` MUST be clamped to a valid index for that slide’s `stepCount`. Navigating to another slide MUST continue to use landing vs remembered in-session step as already defined by remember-slide-step; the URL MUST then reflect only the newly current slide’s step.

#### Scenario: Step updates while scrubbing
- **WHEN** the presenter is on a multi-step slide and advances to step index `2`
- **THEN** the URL query includes `slide` for that slide’s key and `step=2`

#### Scenario: Step omitted at zero
- **WHEN** the presenter is on a multi-step slide at step index `0`
- **THEN** the URL has no `step` query parameter

#### Scenario: Reload restores step
- **WHEN** the page loads with `?slide=process&step=2` and `process` has at least three steps
- **THEN** `process` is active and its step index is `2`

#### Scenario: Cross-slide navigation ignores prior URL step
- **WHEN** the URL shows `?slide=process&step=2` and the presenter navigates to another multi-step slide
- **THEN** the destination lands on its landing step or remembered in-session step per remember-slide-step, and the URL’s `step` matches that destination’s current step (omitted when `0`)

### Requirement: Baked settings defaults in assembled HTML
Assemble MUST bake the effective settings object into the HTML so the shell can read `clicker`, `rememberStep`, `timer`, and `appearance` without network access (including `file://`).

#### Scenario: Baked clicker default on
- **WHEN** effective settings have `clicker` true and the browser has no override for that slug
- **THEN** the shell starts with clicker mode on

#### Scenario: Baked appearance dark
- **WHEN** effective settings have `appearance` `dark` and the browser has no appearance override
- **THEN** the shell starts with `data-theme="dark"`

### Requirement: Settings preference storage literals
For settings-backed prefs, the shell MUST store localStorage values as the literals `true` / `false` (booleans) or `light` / `dark` (`appearance`), under slug-scoped keys whose suffixes are exactly `clicker`, `rememberStep`, `timer`, and `appearance`. Legacy `'1'`/`'0'` and old suffixes such as `clicker-mode`, `remember-slide-step`, and `theme` (for light/dark) MUST be ignored with no migration.

#### Scenario: Toggle clicker persists true
- **WHEN** the presenter turns clicker mode on
- **THEN** `hptx/<slug>/clicker` is the string `true`

#### Scenario: Toggle clicker off persists false
- **WHEN** baked `clicker` is true and the presenter turns clicker mode off
- **THEN** `hptx/<slug>/clicker` is the string `false` (not deleted solely to mean off)

#### Scenario: Appearance persists as light or dark
- **WHEN** the presenter sets dark appearance
- **THEN** `hptx/<slug>/appearance` is the string `dark`

#### Scenario: Legacy clicker-mode ignored
- **WHEN** localStorage still has `hptx/<slug>/clicker-mode` = `1` and no `clicker` key
- **THEN** the shell uses the baked clicker default, not the legacy key

### Requirement: Runtime settings cascade
For each settings key, the shell MUST use a valid localStorage override when present; otherwise it MUST use the baked default. Custom theme CSS, hidden slides, and agenda visibility remain separate prefs (not part of `settings`).

#### Scenario: Override wins over bake
- **WHEN** baked `clicker` is true and localStorage has `clicker` = `false`
- **THEN** clicker mode is off

#### Scenario: Missing store uses bake
- **WHEN** baked `timer` is true and localStorage has no `timer` key
- **THEN** speak-timer mode is on

### Requirement: Clicker mode skips home agenda steps
When clicker mode is on and the current slide is the shell-owned home page (`agenda`), clicker navigation keys (`←` / `→` / `↑` / `↓` / Page Up / Page Down) MUST change slides only and MUST NOT advance or retreat through agenda-tile highlight steps. Forward MUST go to the next visible content slide when one exists. On content slides, clicker mode MUST keep step-then-page behavior. When clicker mode is off, home ←/→ tile scrub and Enter activate MUST remain unchanged.

#### Scenario: Forward from home leaves immediately
- **GIVEN** clicker mode is on, the home page is current, and at least one visible content slide exists
- **WHEN** the presenter presses a forward clicker key (`→`, `↓`, or Page Down)
- **THEN** the deck activates the next visible content slide without visiting intermediate agenda-tile highlight steps

#### Scenario: Multiple home tiles do not require multiple clicks
- **GIVEN** clicker mode is on, the home page shows several agenda tiles as its step count, and the presenter is on home
- **WHEN** the presenter presses a forward clicker key once
- **THEN** the deck is no longer on home (it is on the first visible content slide)

#### Scenario: Content slides still step in clicker mode
- **GIVEN** clicker mode is on and a content slide with `stepCount` greater than 1 is current at its first step
- **WHEN** the presenter presses a forward clicker key
- **THEN** the slide advances to the next in-slide step and does not change slides yet

#### Scenario: Non-clicker home scrub unchanged
- **GIVEN** clicker mode is off and the home page is current with multiple agenda tiles
- **WHEN** the presenter presses `→`
- **THEN** the home page advances the agenda-tile highlight within the home page (does not leave home solely from that key)

#### Scenario: Back from first content slide lands on home
- **GIVEN** clicker mode is on and the first visible content slide is current at its first step (or has no steps)
- **WHEN** the presenter presses a back clicker key (`←`, `↑`, or Page Up)
- **THEN** the home page becomes current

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

### Requirement: Chrome widget visibility tokens
The shell MUST honor these theme custom properties for chrome widget visibility: `--deck-progress-display` (`block` or `none`, default `block`), `--deck-navdots-display` (`flex` or `none`, default `flex`), `--deck-navtabs-display` (`flex` or `none`, default `flex`), `--deck-counter-display` (`block` or `none`, default `block`), and `--deck-arrows-display` (`flex` or `none`, default `flex`). When a display token is `none`, that widget MUST NOT be visible. Nav dots and the slide tab strip MUST be controlled independently. Print mode and export capture MUST continue to hide these widgets regardless of the tokens. Keyboard navigation and digit jump MUST keep working when widgets are hidden.

#### Scenario: Hide progress via theme
- **WHEN** the active theme sets `--deck-progress-display: none`
- **THEN** the progress bar is not visible on content slides

#### Scenario: Hide nav dots via theme
- **WHEN** the active theme sets `--deck-navdots-display: none`
- **THEN** the right-rail nav-dot control is not visible

#### Scenario: Hide tab strip via theme
- **WHEN** the active theme sets `--deck-navtabs-display: none`
- **THEN** the slide tab strip is not visible on content slides and the nav dots are unaffected

#### Scenario: Tabs only
- **WHEN** the active theme sets `--deck-navdots-display: none` and leaves `--deck-navtabs-display` at its default
- **THEN** content slides show the tab strip and no nav dots

#### Scenario: Defaults keep current chrome
- **WHEN** a deck uses shell theme defaults with no chrome overrides
- **THEN** progress, nav dots, the slide tab strip, slide counter, and prev/next arrows are visible on content slides (counter and tab strip still hidden on the home page per existing home rules)

#### Scenario: Hidden in export
- **WHEN** a deck is exported to PNG, PDF, or PPTX, or printed
- **THEN** the captured pages show neither nav dots nor the slide tab strip

#### Scenario: Hidden chrome does not block keys
- **WHEN** progress, nav dots, the tab strip, counter, and arrows are all set to `none` and the presenter presses ↓
- **THEN** the deck advances as usual

### Requirement: Chrome widget placement enums
The shell MUST honor logical placement tokens: `--deck-progress-edge` (`block-start` or `block-end`, default `block-start`), `--deck-navdots-edge` (`inline-end` or `inline-start`, default `inline-end`), `--deck-counter-inline` (`inline-start` or `inline-end`, default `inline-start`), and `--deck-arrows-inline` (`inline-end` or `inline-start`, default `inline-end`). Counter and arrows MUST remain on the block-end edge. Unrecognized placement values MUST fall back to that token’s default. Author-facing token names and values MUST NOT use physical `left`/`right`.

#### Scenario: Progress on block-end
- **WHEN** the active theme sets `--deck-progress-edge: block-end`
- **THEN** the progress bar is along the block-end edge of the canvas

#### Scenario: Nav dots on inline-start
- **WHEN** the active theme sets `--deck-navdots-edge: inline-start`
- **THEN** the nav-dot rail is on the inline-start side of the canvas

#### Scenario: Counter and arrows swap inline ends
- **WHEN** the active theme sets `--deck-counter-inline: inline-end` and `--deck-arrows-inline: inline-start`
- **THEN** the slide counter is on the inline-end side at block-end and the arrow controls are on the inline-start side at block-end

#### Scenario: Invalid placement falls back
- **WHEN** the active theme sets `--deck-navdots-edge: left`
- **THEN** the nav-dot rail uses the default `inline-end` placement

#### Scenario: RTL mirrors inline defaults
- **WHEN** the document direction is `rtl` and chrome placement tokens use their defaults
- **THEN** nav dots sit on the physical left (inline-end) and the counter sits on the physical right (inline-start) without the theme changing those tokens

### Requirement: Chrome placement follows theme layer changes
When Settings applies, clears, or loads a theme override (or otherwise refreshes theme-dependent chrome), the shell MUST re-apply progress, navdots, counter, and arrows placement from the effective CSS custom properties so live overrides take effect without a full page reload.

#### Scenario: Live override moves nav dots
- **WHEN** a presenter applies a Settings theme override that sets `--deck-navdots-edge: inline-start`
- **THEN** the nav-dot rail moves to the inline-start side without reloading the page

### Requirement: Generate-theme and bake docs list chrome layout tokens
Settings → Theme Generate-theme prompt and bake instructions MUST document the progress, navdots, navtabs, counter, and arrows visibility and placement tokens together with the existing `--deck-*` chrome tokens, state that the Deck chrome block is optional in `theme.css` (shell defaults are suitable for most decks), and list allowed values for tokens authors choose to override. Single-theme lock guidance MUST still set the existing lock tokens; it MUST NOT require authors to set progress/dots/tabs/counter/arrows tokens for a valid theme.

#### Scenario: Prompt lists new chrome tokens
- **WHEN** a presenter opens Settings → Theme and views the Generate theme prompt
- **THEN** the prompt text includes `--deck-timer-toggle-display`, `--deck-clicker-toggle-display`, `--deck-progress-display`, `--deck-progress-edge`, `--deck-navdots-display`, `--deck-navdots-edge`, `--deck-navtabs-display`, `--deck-counter-display`, `--deck-counter-inline`, `--deck-arrows-display`, and `--deck-arrows-inline`, and states that Deck chrome tokens are optional

#### Scenario: Bake instructions say chrome is optional
- **WHEN** a presenter opens Settings → Theme and views the bake instructions
- **THEN** the text states that the Deck chrome block is optional in theme.css and that shell defaults are suitable for most decks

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

### Requirement: Help tab about header
Settings → Help MUST show an about header above the keyboard shortcut catalog. The header MUST include the exact line `Built with hptx version <semver>` where `<semver>` is the package SemVer baked into the assembled HTML (not CLI `source`/`bundle` mode). The header MUST also include two external links labeled **Documentation** and **Report an issue**, targeting the package homepage readme URL and the package bugs/issues URL respectively. Links MUST open in a new browsing context. The five Settings tabs MUST remain Theme, Slides, Playback, Help, and Reset with no separate About tab.

#### Scenario: Version line above shortcuts
- **WHEN** a presenter opens Settings → Help on a deck assembled with package version `1.0.0`
- **THEN** the Help panel shows `Built with hptx version 1.0.0` above the Navigate / Jump / Present / Chrome shortcut groups

#### Scenario: Documentation and issues links
- **WHEN** a presenter views Settings → Help
- **THEN** the about header includes a Documentation link to the GitHub readme and a Report an issue link to the GitHub issues page

#### Scenario: Question mark still opens Help with about header
- **WHEN** Settings is closed and the presenter presses `?`
- **THEN** Settings opens on Help with both the about header and the shortcut catalog visible
