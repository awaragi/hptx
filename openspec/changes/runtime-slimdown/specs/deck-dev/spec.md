# Spec Delta

## ADDED Requirements

### Requirement: Preview server port
Preview MUST listen on port 5173 by default. When that port is in use, preview MUST use the next free port. Preview MUST print the local URL it is serving on before waiting for requests.

#### Scenario: Default port
- **WHEN** a user starts preview and port 5173 is free
- **THEN** the printed local URL is `http://localhost:5173/` and the deck loads there

#### Scenario: Port in use
- **WHEN** a user starts a second preview while the first is still serving on 5173
- **THEN** the second preview prints and serves on a different free port and the first keeps working

### Requirement: Reload survives atomic saves
Reload on edits MUST also trigger when an editor saves a watched file by writing a temporary file and renaming it over the original. A burst of file events from one save MUST produce one reload.

#### Scenario: Rename-style save reloads once
- **WHEN** preview is running and an editor saves a selected slide by renaming a temporary file over it
- **THEN** the preview reloads once and reflects the saved content
