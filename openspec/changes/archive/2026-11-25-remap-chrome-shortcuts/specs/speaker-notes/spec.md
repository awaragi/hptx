# Spec Delta

## MODIFIED Requirements

### Requirement: Keys in the notes window act on the deck
Every key pressed in the notes window MUST be handled exactly as if it were pressed in the deck window (navigation, steps, Enter, `Home`, `End`, `M`, `⇧M`, `,`, `?`, `A`, `T`, `⇧T`, `K`, `N`, `⇧N`, clicker input, and slide `onKey` handlers). The notes window MUST have no shortcuts of its own. `F` pressed in the notes window is not required to make the deck full screen. The letter `H` MUST NOT navigate the deck to the home page from the notes window.

#### Scenario: Arrow in notes window navigates the deck
- **WHEN** the notes window has focus and the presenter presses `↓`
- **THEN** the deck window moves to the next visible slide and the notes window shows its notes

#### Scenario: H in notes window goes home
- **WHEN** the notes window has focus and the presenter presses `H` on a content slide
- **THEN** the deck window stays on the current content slide (`H` is not a home shortcut)

#### Scenario: Question mark in notes opens Help
- **WHEN** the notes window has focus and the presenter presses `?`
- **THEN** the deck window opens Settings on the Help tab

#### Scenario: Comma in notes opens Settings
- **WHEN** the notes window has focus and the presenter presses `,`
- **THEN** the deck window opens Settings when the settings shortcut is enabled

#### Scenario: K in notes toggles clicker
- **WHEN** the notes window has focus, clicker is not display-locked, and the presenter presses `K`
- **THEN** the deck window toggles clicker mode

### Requirement: Notes window follows the theme
The notes window MUST be styled by the shell only, using the deck's current theme tokens (defaults, baked theme, and any Settings theme) and the deck's light/dark mode. It MUST update when the light/dark mode changes or a Settings theme is applied or cleared.

#### Scenario: Dark mode follows
- **WHEN** the notes window is open and the presenter presses `A`
- **THEN** both the deck window and the notes window switch light/dark mode

### Requirement: Notes window toolbar theme and full screen
The toolbar MUST include the same Light / Dark switch as the deck's theme toggle, reflecting and changing the deck's mode like `A`, and hidden or disabled under the same theme lock. It MUST also include a full screen button that toggles full screen for the notes window only.

#### Scenario: Theme switch
- **WHEN** the presenter flips the Light / Dark switch in the notes window
- **THEN** both windows switch light/dark mode and the switch shows the new mode

#### Scenario: Switch follows T
- **WHEN** the presenter presses `A` in the deck window
- **THEN** the notes window switch shows the new mode

#### Scenario: Full screen notes
- **WHEN** the presenter clicks the full screen button in the notes window
- **THEN** the notes window enters full screen and the deck window does not change
