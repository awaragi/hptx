# Proposal

## Why

Speaker notes only open with the `N` key, which is documented only under Settings → Help. A presenter who does not know the shortcut has no visible way to open notes. The appearance, timer, clicker, and Settings controls are visible only on the home page, so on content slides they can be reached by keyboard only. When the deck runs in a sandboxed embed (for example a document-library HTML preview, which blocks popups), `N` fails with only a console warning.

This is a **platform** change (shell runtime in `shell/template.html`). It does not change deck content.

## What Changes

- Add a **speaker notes button** to the home page top-bar tools, beside the clicker toggle and before the Settings gear. It does what `N` does: it opens, focuses, or reconnects the notes window, and it never closes it. It is always shown, whether or not the deck has notes.
- Add a **tools row to the agenda drawer** (`M` / `⇧M`, the hamburger menu) with the same controls as the home top bar: light/dark, speak timer, clicker, speaker notes, and Settings. The controls stay in sync with the home top bar, Settings → Playback, the keyboard shortcuts, and the notes-window toolbar, and they honor the same theme lock tokens. This keeps every tool one `M` away on content slides without adding chrome to the slide.
- Add a fourth **`N` home keyboard-hint row** ("open speaker notes"), placed before the `?` row.
- Show a **visible popup-blocked message** in the deck window when the notes window cannot be opened, whether from `N` or the button, instead of only a console warning. The message tells the presenter that notes cannot open in this view and that they can download the file and open it in a browser.
- Content slides keep their bare top bar. No new tools appear on the slide canvas itself.

There are no **BREAKING** changes. Existing decks need no migration. Themes that hide the appearance, timer, clicker, or gear controls with display tokens also hide the matching drawer copies.

## Capabilities

### New Capabilities

_None._

### Modified Capabilities

- `deck-shell`: Changes to the chrome behavior requirement (home hints add `N`; notes button), the stable home keyboard-hint order (adds `N` before `?`), and the home timer and clicker display tokens (drawer copies honor them). Adds requirements for the agenda drawer tools row and the home notes button.
- `speaker-notes`: Adds the notes button as an entry point equivalent to `N`, and adds a visible message when the notes window cannot be opened (popup blocked or sandboxed embed).

## Impact

- `shell/template.html`: home chrome markup and CSS, agenda drawer markup, CSS and keyboard handling, home hint markup, `openNotesWindow` failure path, and a new transient status message element.
- Vitest: `src/assemble/__tests__/homePage.test.ts` and `speakerNotes.test.ts` assertions for hint rows and notes-button behavior; new assertions for drawer tools sync and the popup-blocked message.
- Docs: Settings → Help is unchanged (it already lists `N`). `CLAUDE.md` / `SLIDE-CONTRACT.md` mention notes only by key and need no change unless they describe home hints.
- Out of scope: an in-page notes panel as a fallback when popups are unavailable.
