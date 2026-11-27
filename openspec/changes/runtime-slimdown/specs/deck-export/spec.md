# Spec Delta

## ADDED Requirements

### Requirement: Export assembles like build
Export MUST assemble with the same slide resolution, harvesting, CSS scoping, registration binding, theme bake, settings bake, script syntax check, and CDN tags as build (including `--slide` filter order and `--settings.*`). Export MAY serve the assembled HTML over a local HTTP URL for capture so CDN assets load. Export MUST NOT be required to leave the HTML `output` file written, but MUST still require the effective output path for naming.

#### Scenario: Slide filter applies
- **WHEN** export is invoked with `--slide overview --slide detail`
- **THEN** only the home page plus those slides (in CLI order) are captured

#### Scenario: Export applies the script syntax check
- **WHEN** a selected slide has a script syntax error and the user runs export
- **THEN** export fails before capturing with the same error build would report

### Requirement: Missing Playwright library fails clearly
When the Playwright library is not installed, `export` MUST exit non-zero with an error that names the missing package and how to install it. Other subcommands MUST NOT require the Playwright library or the PDF/PPTX writers.

#### Scenario: Export without Playwright installed
- **WHEN** a user runs `export` and the Playwright library cannot be loaded
- **THEN** the process exits non-zero and the error names the missing package

#### Scenario: Build without Playwright installed
- **WHEN** a user runs `build` and the Playwright library is not installed
- **THEN** the build succeeds

## REMOVED Requirements

### Requirement: Shared assemble semantics for export
**Reason**: Its minify and `--debug` wording no longer applies now that no command minifies.
**Migration**: Replaced by "Export assembles like build" (same semantics, plus the script syntax check).
