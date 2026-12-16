# Design

## Context

See proposal.md — Why. Settings → Help already hosts the shortcut catalog; CLI help already leads with version via `cliPackageVersion()` / `cliVersionLine()`. Assembled HTML is a static `file://` artifact, so the browser cannot call the CLI. Assemble already stamps `data-deck-slug` and `data-deck-settings` on `<html>` through `setHtmlDataAttr` in `assembleHtml.ts`.

## Goals / Non-Goals

**Goals:**

- Bake SemVer once at assemble and render it in Help for both source and bundle CLI runs.
- Keep Help as the single entry (`?` / Help tab) with docs + issues links.
- Reuse existing version resolution; no second SemVer source of truth.

**Non-Goals:**

- New Settings tab or About page elsewhere.
- Showing `(source|bundle)` in the presentation.
- Runtime network fetch of package metadata.
- Changing `package.json` homepage/bugs URLs (use current public HTTPS targets).

## Decisions

1. **Attribute: `data-deck-hptx-version` on `<html>`**  
   Same bake pattern as slug/settings. Shell reads `document.documentElement.getAttribute('data-deck-hptx-version')` when filling the Help header.  
   _Alternative:_ hardcode a `<!-- DECK_HPTX_VERSION -->` placeholder string replace — rejected; data attrs are already the assemble convention.

2. **SemVer via `cliPackageVersion()`**  
   Assemble (called from `assemble/index.ts`) passes `cliPackageVersion()` into `assembleHtml`. That helper already returns `package.json` version in source and `__HPTX_VERSION__` in bundle, satisfying “works in both modes” without new esbuild defines.  
   _Alternative:_ re-read `package.json` only in assemble — would be wrong for published `lib/hptx.js` installs where `platformRoot()` may not have a live package.json next to the binary the same way.

3. **Links hardcoded to public HTTPS URLs in the shell**  
   Use `https://github.com/awaragi/hptx#readme` and `https://github.com/awaragi/hptx/issues` (aligned with `package.json` `homepage` / `bugs.url`). Static in `shell/template.html` keeps the opened file self-contained and avoids baking mutable URL strings for a rare change.  
   _Alternative:_ bake URLs from `package.json` at assemble — more DRY, unnecessary for this change.

4. **UI: static markup + fill version text**  
   About header markup lives in the Help panel; a small init sets the version text from the data attribute. Links are plain `<a target="_blank" rel="noopener noreferrer">`. Style with existing Settings tokens (no new color tokens).

5. **Missing attribute**  
   If version is absent (hand-edited HTML), show `Built with hptx version` with an empty/unknown suffix without throwing; normal assemble always sets the attr.

## Risks / Trade-offs

- **[Stale version in old builds]** → Rebuild/re-preview to refresh; expected for baked artifacts.  
- **[Repo URL move]** → Shell links need a follow-up edit; rare.  
- **[Tab clutter avoided]** → Header on Help means `?` surfaces version; presenters who never open Help never see it (acceptable).

## Migration Plan

- No `deck.json` or authoring changes.  
- Ship with a **minor** version bump (new Help UI).  
- Existing single-file decks gain the header on next `dev`/`build`.
