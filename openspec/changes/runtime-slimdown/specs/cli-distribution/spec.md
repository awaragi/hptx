# Spec Delta

## Purpose

Defines how the `hptx` CLI is packaged and run outside a repository checkout: a bundled entry shipped with the platform asset folders, a minimal runtime dependency set, and running directly from source inside the repository.

## ADDED Requirements

### Requirement: Release bundle with separate asset folders
The project MUST provide a script that produces a release bundle: one JavaScript entry file for the CLI plus the `shell/` and `templates/` folders as separate files. Running that entry with Node MUST support every subcommand (`build`, `dev`, `new`, `export`) with the same behavior as running from source.

#### Scenario: Bundle builds a deck outside the repository
- **GIVEN** the release bundle and its asset folders are copied to a directory outside the repository
- **WHEN** a user runs the bundled entry with `build --cwd <deck>` for a valid deck
- **THEN** the deck `output` is written and matches a build of the same deck run from source

#### Scenario: Bundle creates a deck outside the repository
- **GIVEN** the release bundle and its asset folders are copied outside the repository
- **WHEN** a user runs the bundled entry with `new deck --cwd <dir> --title Demo`
- **THEN** `deck.json`, `cover.html`, and `overview.html` are created in `<dir>`

### Requirement: Single external runtime dependency
The release bundle MUST inline all runtime JavaScript dependencies except the Playwright library. The published package MUST declare only the Playwright library under `dependencies`. `build`, `dev`, and `new` MUST run with no installed packages at all.

#### Scenario: Build without any node_modules
- **GIVEN** the release bundle with no `node_modules` directory anywhere on its lookup path
- **WHEN** a user runs `build` for a valid deck
- **THEN** the build succeeds

#### Scenario: Export with only Playwright installed
- **GIVEN** the release bundle with only the Playwright library installed and system Chrome available
- **WHEN** a user runs `export --format pdf` and `export --format pptx` for a valid deck
- **THEN** both artifacts are written

### Requirement: Published package contents
The package manifest MUST NOT be marked private, MUST declare a `bin` named `hptx`, MUST require Node 24 or newer, and MUST limit published files to the CLI entry, bundle, asset folders, and license files. Third-party license notices for inlined dependencies MUST ship with the package.

#### Scenario: Packed tarball contents
- **WHEN** a developer runs `npm pack --dry-run`
- **THEN** the listed files include the bundle, `shell/`, `templates/`, `LICENSE`, and the third-party license notice, and exclude `src/`, tests, `decks/`, and `fixtures/`

### Requirement: Run from source in the repository
Inside a repository checkout, `npx hptx` and the `npm run build|dev|new|export` scripts MUST run the TypeScript sources directly with Node, without a separate compile or bundle step and without a TypeScript runner package.

#### Scenario: Source edit takes effect without rebuild
- **WHEN** a developer edits a file under `src/` and runs `npx hptx build --cwd templates`
- **THEN** the edited code runs without first running the bundle script

### Requirement: Platform assets resolved independently of layout
The CLI MUST locate its `shell/` and `templates/` folders the same way whether running from source or from the release bundle, independent of the invocation directory. The `HPTX_SHELL_TEMPLATE` override for the shell template MUST keep working.

#### Scenario: Invocation directory does not matter
- **WHEN** a user runs the CLI from an unrelated directory with an absolute `--cwd`
- **THEN** the shell template, contract stylesheet, and slide templates are found
