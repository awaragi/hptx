# Design

## Context

Chrome shortcuts live entirely in `shell/template.html` (`onDeckKeydown`, Help catalog markup, Playback/Theme hints, home + notes toggle titles). Vitest assemble tests drive keys via helpers (`key('c')`, `key('t')`, `key('s')`). Notes window forwards keys to the same deck handler. See proposal.md for motivation; specs for the remapped contract.

## Goals / Non-Goals

**Goals:**
- Single coherent letter map in shell + Help + tests
- `K` wired through the existing `toggleClickerMode` / display-token lock path
- Help regrouped so clicker nav is one note, not three parentheticals

**Non-Goals:**
- Remapping `M`/`N`/`F`/`?` or changing Space/clicker nav semantics
- Documenting `Home`/`End`
- Assigning freed `C`/`S` to new features
- Changing preference storage keys or `deck.json` settings schema

## Decisions

1. **Match `e.key` literals, not codes**  
   Keep the existing letter pattern (`e.key === 'a' || e.key === 'A'`). Settings uses `e.key === ','` only (Shift+, yields `<` on common layouts, so no extra shift guard).  
   *Alternative:* `e.code === 'Comma'` — rejected; rest of shell uses `e.key`.

2. **Keydown order: letter chrome before nav**  
   Handle `,`, `A`, `T`/`⇧T`, `K` alongside existing `N`/`F`/`?`/`M` blocks, before arrow/clicker nav. Appearance (`A`) and timer (`T`) no longer share a letter, so no disambiguation needed.

3. **Reuse setters**  
   `,` → `openThemeCustomizer()` gated by `isSettingsShortcutEnabled()`.  
   `A` → `togglePresentationTheme()` gated by `isThemeSwitchDisabled()`.  
   `T` / `⇧T` → `toggleSpeakTimerMode()` / `resetSpeakTimerSlide()` gated like today’s `S` / `⇧S`.  
   `K` → `toggleClickerMode()` gated by `isClickerSwitchDisabled()`.

4. **Help markup regroup**  
   Replace the three Help groups in the template with Navigate / Jump / Present / Chrome as specified; one clicker note under Navigate. No runtime Help generator—static HTML stays the source of truth (same as today).

5. **Titles and hints**  
   Home + notes: `Speak timer (T)`, `Clicker mode (K)`; appearance control title if present gets `(A)`. Playback field hints and Theme “gear hidden” copy reference `,` / `A` / `T`/`⇧T` / `K`.

6. **Tests update in place**  
   Remap simulated keys in `homePage`, `speakTimer`, `speakerNotes` (and any other assemble tests still using `c`/`t`/`s` for those actions). Add coverage for `K` and for “old `C`/`S` no-op” where cheap.

## Risks / Trade-offs

- **[Breaking muscle memory]** Presenters lose `C`/`T`/`S` → document in Help; no compatibility aliases (aliases would defeat the remap).  
- **[Comma vs typing]** `,` in a focused text field must remain inert via existing `isKeyboardTypingTarget` guard (same as letters).  
- **[T now means timer]** Themes or docs that say “press T for dark mode” go stale until this change ships; fixtures rebuild from the template.

## Migration Plan

- Ship as a normal platform shell change; next `dev`/`build` picks up `template.html`.  
- No localStorage migration.  
- Rollback: revert the change; old keys return.

## Open Questions

None.
