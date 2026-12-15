# Presentation platform — agent notes

**Direction:** reusable HTML presentation platform (TypeScript + Vitest
tooling; vanilla HTML/JS shell runtime). Decks are folders with `deck.json` + standalone slide HTML files.
Platform shell template: `shell/template.html`. Public navigation API:
`window.Deck.goToKey('<slideKey>')`.

Design canvas: **1920×1080** (Full HD, 16:9; size type and screenshots for this, not the
scaled laptop viewport).

**No commercial branding in the framework:** specs, docs, tests, templates,
examples, and OpenSpec artifacts MUST use only generic placeholders (e.g.
`Acme.`, `Demo`, `Brand.`). Do not use real company, product, or client names
(or their distinctive brand colors) in this repository.

## OpenSpec (required for features)

All features and non-trivial changes go through OpenSpec. See
`.cursor/rules/openspec-required.mdc` and `openspec/`. Slash commands:
`/opsx-propose`, `/opsx-apply`, `/opsx-explore`, `/opsx-archive`.

## Versioning

Bump `package.json` (and the lockfile) **once per shipped change**, in the same
commit that lands the behavior — do not batch several OpenSpec changes into one
bump, and do not wait for a later release cut.

```bash
npm version <major|minor|patch> --no-git-tag-version
```

Pick the increment from the change:

| Increment | When |
| --- | --- |
| **major** | Breaking: removed/renamed CLI flags, `deck.json` fields, slide-contract or Deck API changes that break existing decks |
| **minor** | New capability or user-visible behavior (new flag, template, shell feature) |
| **patch** | Bug fixes, docs that correct shipped behavior, refactors, dependency bumps with no behavior change |

Do **not** bump for OpenSpec-only explore/propose work, or for test-only changes
with no product behavior change. `npx hptx --version` prints `<semver> (source|bundle)`;
rebuild the release bundle (`npm run bundle`) after a bump when publishing.

## Commands

Prefer `npx hptx …` after `npm install` (no `--` before flags). `npm run … --` still works.

```bash
npm install
npx hptx dev [--cwd <dir>] [--deck <file>] [--slide key]... [--output path] [--theme src] [--settings.clicker true|false] [--settings.appearance light|dark] ...
npx hptx build [--cwd <dir>] [--deck <file>] [--slide key]... [--output path] [--theme src] [--settings.clicker true|false] [--settings.appearance light|dark] ...
npx hptx new deck --cwd <dir> [--title <text>] [--output <path>] ...
npx hptx new slide --cwd <dir> --key <stem> --from <template> [--title <text>] [--after <key>]
npx hptx new --list          # slide templates (browse: npx hptx dev --cwd templates)
npx hptx export [--cwd <dir>] [--deck <file>] [--format png|pdf|print|pptx] [--settings.appearance light|dark] [--settings.clicker true|false] [--progress] ...
npm test
npm run bundle               # write lib/hptx.js + lib/THIRD_PARTY_LICENSES (release)
npm run bundle:clear         # remove lib/
```

In-repo `npx hptx` runs `src/` via Node type stripping; published installs use `lib/hptx.js` with `shell/` + `templates/`. Build writes readable inline CSS/JS. Assemble syntax-checks each slide's and the cover's scripts and fails with `Slide <file>:<line>: …` / `Cover …` on errors. Export needs system Chrome and the `playwright-core` package (only runtime dependency).

Examples: `npx hptx dev --cwd templates`, `npx hptx build --cwd templates --slide cardGrid --slide stepper`,
`npx hptx export --cwd decks/about --format png --progress`, `npx hptx export --cwd templates --format pptx --theme dark`,
`npx hptx new deck --cwd decks/demo --title "Demo deck" --output ./Demo.html`,
`npx hptx new slide --cwd decks/demo --key detail --from cardGrid --after overview`.
For `dev` / `build` / `export`, `--cwd` defaults to `.` when both `--cwd` and `--deck` are omitted. `new` still requires `--cwd`. Long option names only.
Relative paths (except `--cwd` / `--deck`) resolve against the working root; absolute paths work everywhere.
Dev prints the Local URL (typically `http://localhost:5173/`).

**Export** needs the same `output` as build (artifact parent dir). Presentation `<name>` is the slug of the resolved deck title (CLI `--title` → `deck.json` `title` → output stem → cwd basename). Formats: `png` → `dist/<name>/png/<paddedSlide>-<key>-<paddedStep>.png` for stepped content slides, or `<paddedSlide>-<key>.png` when there are no steps (home `agenda` is `0-agenda.png`; slide/step indices padded so files sort) at **1920×1080** (Full HD, 16:9); `pdf` adds `dist/<name>/pdf/<name>.pdf` (PNG pages concatenated); `pptx` adds `dist/<name>/pptx/<name>.pptx` (one full-bleed image slide per PNG); `print` writes print-layout `dist/<name>/print/<name>.pdf`. Interactive print-layout PDF: Cmd/Ctrl+P on previewed or built HTML. `--progress` logs `(slide/total - step/steps)`. Appearance is `--settings.appearance light|dark` (same as build/dev; default `light`); CSS bake stays `deck.json` `theme` / build-dev `--theme` path/URL. Uses system Chrome via `playwright-core` (no browser download); fails clearly if Chrome is missing.

### `deck.json` (optional; cascade with CLI)

Parsed as **JSON5** (strict JSON still works): authors may use `//` / `/* */` comments and trailing commas — e.g. comment out a `slides` entry to skip it for a build. Platform writes (`hptx new slide` / `new deck`) emit pretty-printed **strict JSON** and do not preserve comments. Filename stays `deck.json`.

| Field | Required | Meaning |
| --- | --- | --- |
| `version` | yes (in file) | Schema version; current is `1` |
| `output` | for build / export | Single-file HTML path (file and/or `--output`); parent dir for export artifacts |
| `slides` | no | Ordered `*.html` filenames; else discover `*.html` (skipping `output` and `cover`) |
| `cover` | no | HTML file shown as the home page title block (top left, above the keyboard hints); not a slide, not in `slides` |
| `theme` | no | Local CSS path or `https://` URL — appended after shell defaults in theme markers (cascade); not light/dark |
| `settings` | no | Playback defaults: `clicker`, `rememberStep`, `timer` (bool), `appearance` (`light`\|`dark`); CLI `--settings.<key>`; baked into HTML |
| `scripts` / `styles` | no | `https://` CDN URLs (string or `{ src, integrity?, crossorigin? }`) |
| `title` | no | Document and top-bar title; if omitted, output stem then cwd basename |
| `brand` | no | Primary shell brand label, exact text (default `Brand.`) |
| `caption` | no | Optional secondary line under `brand` in the top bar / loader |

Unknown top-level fields are rejected. `http://` URLs are rejected.
Effective config: defaults < deck file < CLI flags. `--cwd` sets the working root;
`--deck` names the JSON (else `<cwd>/deck.json` when present).

The shell owns the **home page** (key `agenda`, always first): the cover's
title block, keyboard hints, and agenda tiles built from slide registrations.
Settings → Slides has a pinned **Agenda** toggle (browser setting) that hides
the tiles and centers the title block. `npx hptx new deck --cwd <dir>` writes
`cover.html` + `overview.html`.

---

## Local preview (serve)

### Agent trigger phrases

| User says (examples) | Agent does |
| --- | --- |
| “start serving”, “serve the deck” | `npx hptx dev --cwd <dir>` for the deck they name (ask if unclear; `templates` is the built-in deck). Confirm URL. |
| “stop serving”, “stop the server” | Kill the node process for that deck. |

### Dev

```bash
npx hptx dev --cwd templates
```

- URL: printed as `Local: http://localhost:5173/` (or the next free port)
- Reloads on slide / deck JSON / local theme edits
- Does **not** write `output`

### Build

```bash
npx hptx build --cwd templates
```

Writes the deck’s `output` (atomic). Open via that file path or a static server.

---

## Visual QA with Playwright MCP

Prefer the **Playwright** Cursor plugin / MCP (`@playwright/mcp`) for interactive
visual checks. For batch frames of a whole deck, use `npx hptx export` (project
`playwright-core` + system Chrome). Do **not** add a full Playwright browser
download / `npx playwright install` path.

### Prerequisites

1. `npx hptx dev --cwd <dir>` is running.
2. Playwright MCP is connected.

### Agent workflow

1. **Resize** to **1920×1080**.
2. **Navigate** to the printed Local URL.
3. **Go to a slide**: `Deck.goToKey('<key>')`.
4. For explorer slides, interact, then screenshot.
5. **Screenshot** under OS temp (`$TMPDIR` / `%TEMP%`) — never into this
   project folder. Prefer clipping `#deckCanvas` when comparing scaled viewports.
6. Review overflow, clipping, contrast, spacing, theme tokens.

---

## Theme colors (required)

Colors live as CSS custom properties in `DECK THEME` (`:root` /
`html[data-theme="dark"]`) in `shell/contract/slide-contract.css` (default:
Bootstrap 5.3 palette). Names describe
**role**, not hue (e.g. `--brand`, `--accent`, `--bg`, `--text-strong`).

- **Always** use named tokens: `var(--brand)`, `rgba(var(--brand-rgb), .2)`,
  `D.cssVar('--accent')` — never hardcode hex, `rgb()`, or named CSS colors
  in slide CSS/JS (except `transparent` / `currentColor` when needed).
- **Do not** invent new `--*` color tokens without asking first.
- Bake themes via `deck.json` `theme` (appended after defaults in `#deck-theme`);
  Settings (`,`) overrides both. Layers: defaults → bake → override.

## Slide authoring (platform)

The slide contract lives in `shell/contract/`: **`SLIDE-CONTRACT.md`** (rules
the build enforces), `slide-contract.css` (tokens and shared classes),
`slide-contract.d.ts` (`registerSlide`, hooks, `Deck` API). Read it before
writing a slide; start from a template (`npx hptx new`), not from scratch.

- One **standalone HTML document** per slide; filename stem = slide key.
- `<head>`: `<style>` blocks and inline `<script>` blocks (helpers, data,
  `registerSlide({ title, icon, boot })`). `<body>`: markup, plus optional
  inline scripts and JSON data blocks. No key argument; no `<section>` wrapper.
  No `<script src>` / stylesheet links (CDN goes in `deck.json`), except the
  reference link to `slide-contract.css`.
- All of a slide's scripts share one private scope. Inside it `document` is
  slide-scoped: `getElementById` / `querySelector(All)` only see this slide,
  `document.slideRoot` is the section. `window.document` is the page. Pass
  elements, not selector strings, to libraries (`d3.select(document.getElementById('chart'))`).
- Use `:scope` for the slide container; assemble auto-scopes other selectors.
- `@keyframes` names are global and kept as written: same name must mean the
  same definition across slides, and a slide must define every animation it
  uses. IDs referenced from markup (`for`, `href="#…"`, `aria-*`) must be
  unique across slides. The build fails otherwise.
- Speaker notes: `<aside class="notes">` in the slide body (basic HTML, inline
  styles with theme tokens). Hidden on the canvas; `N` opens the shell-styled
  notes window, `⇧N` closes it. Optional `estimatedMinutes` on `registerSlide`
  shows a static `N min` label. Speak timer (`T` / Timer switch, slug-scoped `timer` pref)
  adds a live countdown or `+` count-up in notes with subtle canvas flashes;
  `⇧T` resets the current slide. Clicker mode: `K`. Settings: `,`. Appearance: `A`.
  One set of notes per slide (no step notes yet).
- Local images: paths relative to the slide (or cover) HTML file; assemble bakes
  them into the single-file output via a shared registry (see `SLIDE-CONTRACT.md`).
- Size type for the **1920×1080** (Full HD, 16:9) canvas. Prefer rail + detail explorers for
  dense process content (start from `stepper` or `cardGrid`).
- After visual edits: `npx hptx dev --cwd <deck>` → Playwright screenshot.
