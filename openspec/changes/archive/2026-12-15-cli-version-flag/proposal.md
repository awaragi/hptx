# Proposal

## Why

Operators have no way to see which `hptx` build they are running (`npx` from this repo vs a published `lib/` bundle). The package is still at `0.1.0` with no SemVer process for agents shipping OpenSpec changes, and `platform-cli` still requires `"private": true` even though the package is published.

This is a **platform** change (CLI + agent docs).

## What Changes

- Add root long-only `--version` that prints a single line: `<semver> (source|bundle)`.
- Root `--help` shows the same version string and mode (labeled line under the description).
- Source runs read `package.json` at runtime; `npm run bundle` bakes version + `bundle` mode into `lib/hptx.js`.
- Bump `package.json` (and lockfile) to **1.0.0** as the SemVer baseline.
- Add a Versioning section to `CLAUDE.md`: bump once per shipped change (major / minor / patch), using `npm version … --no-git-tag-version`.
- **BREAKING** (spec only): replace the `"private": true` requirement with a public package that still exposes the `hptx` bin.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `platform-cli`: `--version` / root help version line; package privacy requirement; Purpose update for a publishable CLI.

## Impact

- `src/cli/main.ts` (and helpers), `scripts/esbuild.ts`, `package.json` / lockfile, `CLAUDE.md`, Vitest CLI tests.
- No deck content or shell runtime changes.
