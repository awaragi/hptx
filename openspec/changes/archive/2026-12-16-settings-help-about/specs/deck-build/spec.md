# Spec Delta

## ADDED Requirements

### Requirement: Bake hptx package version into assembled HTML
Shared assemble (preview, build, and export) MUST bake the current `hptx` package SemVer onto the root `<html>` element for the shell Help about header. The SemVer MUST match the CLI package version for that install (`package.json` in source; baked version in the release bundle). Assemble MUST NOT bake CLI run mode (`source` / `bundle`) into that value. Normal assemble paths MUST always set a non-empty SemVer.

#### Scenario: Preview and build expose the same SemVer
- **WHEN** the same deck is assembled via `hptx dev` and via `hptx build` from the same install
- **THEN** both HTML documents expose the same non-empty package SemVer on the root element for the shell Help header

#### Scenario: Source install stamps package.json version
- **WHEN** assemble runs from a source checkout whose `package.json` version is `1.0.0`
- **THEN** the assembled HTML exposes SemVer `1.0.0` for the Help header

#### Scenario: Bundle install stamps baked bundle version
- **WHEN** assemble runs from a published bundle whose baked package version is `1.0.0`
- **THEN** the assembled HTML exposes SemVer `1.0.0` for the Help header
