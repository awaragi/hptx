# Spec Delta

## ADDED Requirements

### Requirement: Package exposes hptx bin
The package MUST declare a `bin` named `hptx` that invokes the platform CLI, and MUST NOT be marked `"private": true` so it can be packed and installed like a normal npm package. After a normal local `npm install`, `npx hptx` (or `node_modules/.bin/hptx`) MUST run that CLI.

#### Scenario: npx hptx shows help
- **WHEN** a developer runs `npx hptx --help` from the package root after `npm install`
- **THEN** the process exits successfully and prints usage that names the `build`, `dev`, `new`, and `export` subcommands

#### Scenario: Package is publishable
- **WHEN** `package.json` is inspected
- **THEN** `"private"` is absent or `false` and a `bin` entry named `hptx` is present

## REMOVED Requirements

### Requirement: Private package exposes hptx bin
**Reason**: The package must be packable and installable outside the repository; keeping it private blocks that.
**Migration**: Replaced by "Package exposes hptx bin". In-repo `npx hptx` keeps working unchanged.

### Requirement: Build subcommand accepts --debug
**Reason**: Build no longer minifies, so there is nothing for `--debug` to disable.
**Migration**: Drop `--debug` from build invocations; output is always readable. Passing it now fails as an unknown option.
