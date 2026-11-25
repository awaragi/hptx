# Proposal

## Why

Chrome shortcuts grew organically (`C` for settings, `T` for appearance, `S` for speak timer) and no longer match product vocabulary (`appearance` vs CSS Theme, “settings”, “timer”). Clicker mode has home/Settings controls but no keyboard toggle. Presenters need a clearer, consistent letter map—especially during live delivery.

## What Changes

- **BREAKING** — Remap chrome letter shortcuts:
  - `,` opens Settings (was `C`)
  - `A` toggles light/dark appearance (was `T`)
  - `T` / `⇧T` toggle / reset speak timer (was `S` / `⇧S`)
  - `K` toggles clicker mode (new; mirrors home + Settings → Playback)
- **BREAKING** — Former keys `C` and `S` (and `⇧S`) MUST no longer perform those chrome actions (leave unused for now).
- Regroup Settings → Help catalog for clearer Navigate / Jump / Present / Chrome sections; state clicker nav behavior once instead of repeating it on every arrow row; document `,`, `A`, `T`/`⇧T`, and `K`.
- Update home / notes toggle titles and Playback field hints to the new keys; gate `K` with `--deck-clicker-toggle-display` the same way `T` (timer) and `A` (appearance) honor their display tokens; gate `,` with `--deck-settings-shortcut-enabled` as `C` did.
- Forward the new keys from the speaker-notes window like other chrome shortcuts.
- Unchanged: `M`/`⇧M`, `N`/`⇧N`, `F`, `?`, digits, arrows, Page, Space (still page-only), Enter, Esc; `Home`/`End` stay undocumented; `H` still not home.

Platform change (shell runtime + assemble Vitest), not deck content.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `deck-shell`: shortcut inventory, Settings/Help copy, appearance/`A`, settings/`,`, clicker/`K`, timer key references on home/Playback, display-token gating for `K`
- `speak-timer`: toggle/reset keys `T` / `⇧T` (replace `S` / `⇧S`)
- `speaker-notes`: keys forwarded from the notes window (and toolbar sync wording) updated to the new map

## Impact

- `shell/template.html` keydown handlers, Help catalog, Playback/Theme hints, home + notes toggle titles
- Assemble Vitest: `homePage`, `speakTimer`, `speakerNotes` (and any other tests that simulate `c`/`t`/`s`)
- Specs/docs that name the old keys (`openspec/specs/*`, agent notes such as `CLAUDE.md` only if they list shortcuts)
- Built fixtures refresh on next assemble; no `deck.json` schema change
- Presenters who memorized `C`/`T`/`S` must relearn `,`/`A`/`T`/`K`
