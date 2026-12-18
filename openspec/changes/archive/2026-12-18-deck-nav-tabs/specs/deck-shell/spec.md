# Spec Delta

## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: Generate-theme and bake docs list chrome layout tokens
Settings → Theme Generate-theme prompt and bake instructions MUST document the progress, navdots, navtabs, counter, and arrows visibility and placement tokens together with the existing `--deck-*` chrome tokens, state that the Deck chrome block is optional in `theme.css` (shell defaults are suitable for most decks), and list allowed values for tokens authors choose to override. Single-theme lock guidance MUST still set the existing lock tokens; it MUST NOT require authors to set progress/dots/tabs/counter/arrows tokens for a valid theme.

#### Scenario: Prompt lists new chrome tokens
- **WHEN** a presenter opens Settings → Theme and views the Generate theme prompt
- **THEN** the prompt text includes `--deck-timer-toggle-display`, `--deck-clicker-toggle-display`, `--deck-progress-display`, `--deck-progress-edge`, `--deck-navdots-display`, `--deck-navdots-edge`, `--deck-navtabs-display`, `--deck-counter-display`, `--deck-counter-inline`, `--deck-arrows-display`, and `--deck-arrows-inline`, and states that Deck chrome tokens are optional

#### Scenario: Bake instructions say chrome is optional
- **WHEN** a presenter opens Settings → Theme and views the bake instructions
- **THEN** the text states that the Deck chrome block is optional in theme.css and that shell defaults are suitable for most decks
