# Spec Delta

## ADDED Requirements

### Requirement: Deck CLI flags parsed with Commander
`npm run build` MUST parse its arguments with the Commander library. All deck flags MUST be long-only (no short aliases). Unknown options, including the removed `--debug`, MUST fail. `--help` MUST print the full Commander help screen documenting `--cwd`, `--deck`, `--slide`, `--output`, `--theme`, `--cover`, `--title`, `--brand`, `--caption`, `--script`, `--style`, and the `--settings.*` flags.

#### Scenario: Unknown build option fails
- **WHEN** the user runs `npm run build -- --cwd /path/to/deck --bogus`
- **THEN** the command exits non-zero without writing output

#### Scenario: Help lists settings flags
- **WHEN** the user runs `npm run build -- --help`
- **THEN** the help text names `--settings.clicker`, `--settings.rememberStep`, `--settings.timer`, and `--settings.appearance`

#### Scenario: Debug flag rejected
- **WHEN** the user runs `npx hptx build --cwd /path/to/deck --debug`
- **THEN** the command exits non-zero as an unknown option without writing output

### Requirement: Build prints effective configuration summary
Before writing output, `npm run build` MUST print the effective configuration (working root, deck file path or none, version, title, brand, caption, output, cover, theme, settings, slides or `--slide` filter, scripts, and styles). Filesystem paths in that summary and in the success line that names the written `output` MUST follow the CLI console path display rules.

#### Scenario: Config summary before write
- **WHEN** the user runs `npm run build -- --cwd /path/to/deck`
- **THEN** the command prints an effective-configuration summary that includes the working root and output path before writing the HTML file

#### Scenario: Summary paths use compact display
- **WHEN** the user runs build with `--cwd templates` from a parent invocation directory
- **THEN** filesystem paths in the summary use the shorter of invocation-relative and `<cwd>/…` forms (or absolute when both need more than `../../`)

#### Scenario: Summary includes settings
- **WHEN** the user builds with `--settings.clicker true`
- **THEN** the effective-configuration summary shows clicker true among settings

#### Scenario: Summary has no minify line
- **WHEN** the user runs build
- **THEN** the effective-configuration summary does not report a minify setting

### Requirement: Inline CSS and JavaScript written as authored
Build MUST write inline CSS and JavaScript (shell, slides, cover, baked theme, contract CSS) without a minify pass, apart from the scoping and wrapping that assemble already applies.

#### Scenario: Slide script readable in output
- **WHEN** a slide contains a script with comments and indentation and the deck is built
- **THEN** the written `output` contains that script body with its comments and indentation intact

## REMOVED Requirements

### Requirement: Deck CLI uses Commander
**Reason**: Its help scenario requires `--debug`, which is removed; it also described Commander as a devDependency, which no longer reflects packaging.
**Migration**: Replaced by "Deck CLI flags parsed with Commander" (same flags minus `--debug`).

### Requirement: Build prints effective configuration
**Reason**: The summary no longer reports minify.
**Migration**: Replaced by "Build prints effective configuration summary" (same fields minus minify).

### Requirement: Default CSS and JavaScript minify on build
**Reason**: Minify saved about 5% gzipped on the templates deck and required a native-binary dependency at runtime, which blocks portable packaging.
**Migration**: None needed for decks. Script syntax errors that minify used to catch are now caught by the assemble-time script syntax check (see `html-slides`).

### Requirement: Build --debug disables minify
**Reason**: There is no minify pass left to disable.
**Migration**: Drop `--debug` from build invocations; it now fails as an unknown option.
