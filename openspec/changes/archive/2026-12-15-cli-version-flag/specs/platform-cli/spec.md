# Spec Delta

## ADDED Requirements

### Requirement: Root --version prints package version and run mode
Root `npx hptx --version` (long option only; no `-v` / `-V`) MUST print a single line `<semver> (source|bundle)` to stdout and exit successfully. `source` MUST mean the CLI is running from the TypeScript entry under `src/`. `bundle` MUST mean the CLI is running from the released `lib/hptx.js` build. The SemVer MUST match the package `version` field for that install (read at runtime for source; baked at bundle time for bundle).

#### Scenario: Source mode from repo
- **WHEN** a developer runs `npx hptx --version` from a checkout that loads `src/cli/entry.ts`
- **THEN** stdout is exactly one line matching `<package.json version> (source)` and the process exits successfully

#### Scenario: Bundle mode from published layout
- **WHEN** a developer runs `hptx --version` from an install that loads `lib/hptx.js`
- **THEN** stdout is exactly one line matching the SemVer baked into that bundle, then ` (bundle)`, and the process exits successfully

#### Scenario: Unknown short version flags
- **WHEN** a developer runs `npx hptx -v` or `npx hptx -V`
- **THEN** the CLI does not treat that as a successful version print (same class of failure as an unknown root command or flag)

### Requirement: Root help shows version and mode
Root `npx hptx --help` (and empty argv help) MUST include the same SemVer and `source`/`bundle` mode as `--version`, in a labeled form such as `Version: <semver> (source|bundle)`, before or with the usage block. Subcommand help (`hptx build --help`, etc.) is not required to repeat it.

#### Scenario: Help includes version line
- **WHEN** a developer runs `npx hptx --help` from a source checkout
- **THEN** the help text includes a line containing the package SemVer and `(source)`

### Requirement: Package exposes hptx bin
The package MUST declare a `bin` named `hptx` that invokes the platform CLI. After a normal local `npm install`, `npx hptx` (or `node_modules/.bin/hptx`) MUST run that CLI. The package MAY be published (it MUST NOT require `"private": true`).

#### Scenario: npx hptx shows help
- **WHEN** a developer runs `npx hptx --help` from the package root after `npm install`
- **THEN** the process exits successfully and prints usage that names the `build`, `dev`, and `new` subcommands

#### Scenario: Bin entry present
- **WHEN** `package.json` is inspected
- **THEN** a `bin` entry named `hptx` is present

## REMOVED Requirements

### Requirement: Private package exposes hptx bin
**Reason**: The package is publishable; privacy is no longer required. Replaced by "Package exposes hptx bin".
**Migration**: Drop any assumption that `"private": true` is required; keep using the `hptx` bin.
