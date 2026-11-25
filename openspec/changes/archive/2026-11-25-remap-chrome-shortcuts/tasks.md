# Tasks

## 1. Shell keydown remap

- [x] 1.1 In `shell/template.html` `onDeckKeydown`, remap settings to `,`, appearance to `A`, speak timer to `T`/`⇧T`, add `K` → `toggleClickerMode` (respect existing display/settings locks); ensure `C` and `S` no longer trigger those actions — verify by reading the handler and a quick assemble smoke or Vitest that exercise the new keys
- [x] 1.2 Update home + notes toggle titles and Theme/Playback field hints to `,` / `A` / `T`/`⇧T` / `K` — verify titles/hints in the template mention the new keys only

## 2. Help catalog

- [x] 2.1 Regroup Settings → Help into Navigate / Jump / Present / Chrome with the remapped keys and a single clicker nav note under Navigate — verify the Help panel markup matches the delta spec groups

## 3. Tests

- [x] 3.1 Update `homePage.test.ts` (and related) to use `,` for Settings and `A` for appearance; add/adjust coverage that `C` does not open Settings and that `K` toggles clicker when unlocked — verify `npx vitest run src/assemble/__tests__/homePage.test.ts`
- [x] 3.2 Update `speakTimer.test.ts` to use `T` / `⇧T` instead of `S` / `⇧S` — verify `npx vitest run src/assemble/__tests__/speakTimer.test.ts`
- [x] 3.3 Update `speakerNotes.test.ts` appearance/`T`→`A` and any Settings key; cover notes-forwarded `K` / `,` as needed — verify `npx vitest run src/assemble/__tests__/speakerNotes.test.ts`

## 4. Integration check

- [x] 4.1 Run the focused assemble Vitest set above (or `npm test` if cheaper locally) and fix any remaining old-key references in shell comments that would confuse implementers — verify tests pass and template comments say `,` not shortcut `C` where they describe the Settings key
