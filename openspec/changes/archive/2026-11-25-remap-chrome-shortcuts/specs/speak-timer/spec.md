# Spec Delta

## REMOVED Requirements

### Requirement: Toggle with S and the timer switch
**Reason**: Speak-timer toggle remapped from `S` to `T` to free a clearer appearance key and match “timer”.
**Migration**: Use `T` (and the home / Playback / notes timer switches); `S` no longer toggles speak-timer mode.

### Requirement: Shift+S resets without stopping mode
**Reason**: Reset shortcut follows the toggle remap to `⇧T`.
**Migration**: Use `⇧T` to reset the current slide clock while mode stays on.

## ADDED Requirements

### Requirement: Toggle with T and the timer switch
Pressing `T` (no modifier) MUST toggle speak-timer mode. The home timer switch, Settings → Playback speak-timer control, and notes toolbar timer switch MUST mirror that on/off state and stay in sync with `T`.

#### Scenario: T turns mode on
- **WHEN** speak-timer mode is off and the presenter presses `T`
- **THEN** mode turns on, the preference is persisted, a single start-envelope flash runs on the deck canvas, and the current content slide’s clock starts when that slide has an applicable timer

#### Scenario: T turns mode off mid-run
- **WHEN** speak-timer mode is on with an active clock or visible border and the presenter presses `T`
- **THEN** mode turns off, the preference is persisted, the clock resets, and all timer visuals are hidden

#### Scenario: Switch matches T
- **WHEN** the presenter flips the timer switch in the notes window
- **THEN** speak-timer mode toggles the same way as `T` and the deck home switch reflects the new state

#### Scenario: Playback matches T
- **WHEN** the presenter toggles speak-timer in Settings → Playback
- **THEN** speak-timer mode toggles the same way as `T` and the deck home switch reflects the new state

### Requirement: Shift+T resets without stopping mode
Pressing `⇧T` while speak-timer mode is on MUST restart the current content slide’s clock from the beginning without turning mode off, and MUST clear any locked or flashing border for that restart. When mode is off, `⇧T` MUST do nothing.

#### Scenario: Mid-run reset
- **WHEN** mode is on, the current slide is mid-countdown, and the presenter presses `⇧T`
- **THEN** the countdown restarts from the slide’s full estimate, mode stays on, and the border is cleared until warning thresholds are crossed again
