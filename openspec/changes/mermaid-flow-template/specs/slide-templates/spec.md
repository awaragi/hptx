# Spec Delta

## MODIFIED Requirements

### Requirement: Starter templates
The library MUST contain these slide templates, each keyed by filename: `section` (section divider), `cardGrid` (icon cards with detail), `stepper` (content revealed by steps using the shell's step navigation), `d3Chart` (a themed D3 chart that redraws on theme change), `photoStrip` (local slide-relative photos baked into the single-file output), `codeTree` (file tree with scrollable, CDN syntax-highlighted snippets across multiple languages), `mermaidFlow` (a themed Mermaid flowchart with shell-step node highlighting and optional click-to-detail), and `blank` (a minimal skeleton showing every contract piece with comments).

#### Scenario: Stepper uses shell steps
- **WHEN** the `stepper` template is active and the presenter presses the right arrow
- **THEN** the next step is revealed through the shell's step navigation

#### Scenario: D3 chart follows the theme
- **WHEN** the `d3Chart` template is active and the presenter toggles dark theme
- **THEN** the chart redraws using the theme's token colors

#### Scenario: Code tree shows highlighted files
- **WHEN** the `codeTree` template is active and the presenter selects a file in the tree
- **THEN** the code pane shows that file's snippet with syntax highlighting and the pane scrolls when the snippet is taller than the viewport

#### Scenario: Code tree CDN declared
- **WHEN** a user reads the catalog entry for `codeTree`
- **THEN** it lists the public CDN script and stylesheet URLs needed for syntax highlighting that `templates/deck.json` also declares

#### Scenario: Mermaid flow highlights on shell steps
- **WHEN** the `mermaidFlow` template is active and the presenter presses the right arrow
- **THEN** the next node on the full flowchart is highlighted through the shell's step navigation

#### Scenario: Mermaid flow follows the theme
- **WHEN** the `mermaidFlow` template is active and the presenter toggles dark theme
- **THEN** the flowchart redraws using the theme's token colors

#### Scenario: Mermaid CDN declared
- **WHEN** a user reads the catalog entry for `mermaidFlow`
- **THEN** it lists the public Mermaid CDN script URL that `templates/deck.json` also declares

## ADDED Requirements

### Requirement: Mermaid flow opens detail for a node
When a pointer is available, the `mermaidFlow` template MUST open the shell detail modal for a flowchart node on node click and on Enter for the currently highlighted node. Clicker-only navigation MUST still advance highlights via shell steps without requiring clicks.

#### Scenario: Click opens node detail
- **WHEN** the `mermaidFlow` template is active and the presenter clicks a flowchart node
- **THEN** that node becomes the current step and the shell detail modal shows its detail content

#### Scenario: Enter opens highlighted detail
- **WHEN** the `mermaidFlow` template is active with a highlighted node and the presenter presses Enter
- **THEN** the shell detail modal shows that node's detail content

#### Scenario: Clicker steps without clicks
- **WHEN** clicker mode is on and the `mermaidFlow` template is active
- **THEN** left/right (and equivalent clicker keys) still move the node highlight through shell steps
