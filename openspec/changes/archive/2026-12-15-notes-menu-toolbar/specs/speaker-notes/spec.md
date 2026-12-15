# Spec Delta

## ADDED Requirements

### Requirement: Visible message when the notes window cannot open
When the deck cannot open or reach the notes window (popups blocked, or a sandboxed embed without popup permission), from `N` or a notes button, the deck window MUST show a short message that notes cannot open in this view and suggesting downloading the file to open it in a browser. It MUST be announced to assistive technology, dismiss itself after a few seconds, and not block deck input.

#### Scenario: Popup blocked on N
- **GIVEN** the browser refuses to open a new window for the deck
- **WHEN** the presenter presses `N`
- **THEN** the deck window shows the notes-unavailable message and the deck stays on the current slide

#### Scenario: Popup blocked from the drawer button
- **GIVEN** the browser refuses to open a new window for the deck
- **WHEN** the presenter activates the speaker notes button in the agenda drawer
- **THEN** the notes-unavailable message is shown and the drawer stays open

#### Scenario: Message dismisses itself
- **WHEN** the notes-unavailable message is shown and the presenter does nothing
- **THEN** the message is no longer visible after a few seconds

#### Scenario: No message on success
- **WHEN** the notes window opens or is focused successfully
- **THEN** no notes-unavailable message is shown

## MODIFIED Requirements

### Requirement: Open, focus, or reconnect the notes window
Pressing `N` (no modifier) or activating a speaker notes button (home chrome or agenda drawer) MUST open the notes window when none is open, bring it to the front when it is open, and reconnect to it when it is open but no longer linked to the deck (for example after the deck window reloaded). A speaker notes button MUST NOT close the notes window. The notes window MUST be a blank window that the deck writes into, not a second load of the deck file. Only one notes window MUST exist per deck window.

#### Scenario: First press opens
- **WHEN** no notes window is open and the presenter presses `N`
- **THEN** a notes window opens showing the current slide's notes

#### Scenario: Second press focuses
- **WHEN** the notes window is open and the presenter presses `N` in the deck window
- **THEN** no new window opens and the existing notes window is brought forward

#### Scenario: Reconnect after reload
- **WHEN** the deck window is reloaded while the notes window stays open, and the presenter then presses `N`
- **THEN** the notes window shows the current slide's notes again and follows navigation

#### Scenario: Button never closes
- **WHEN** the notes window is open and the presenter activates a speaker notes button
- **THEN** no new window opens, the existing notes window stays open and is brought forward
