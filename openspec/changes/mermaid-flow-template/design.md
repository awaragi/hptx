# Design

## Context

See proposal.md for motivation. Templates already load CDN libs via `catalog.json` + `deck.json` (`d3Chart`, `codeTree`). Interaction patterns to reuse: `stepper` / `d3Chart` for `setStep`, `cardGrid` for click + `activateStep` → `D.openModal`. Slide scripts must pass DOM elements into libraries (not page-wide selectors) and color only through theme tokens / `D.cssVar`. `Deck.clickerMode()` exists; clicker devices typically lack a pointer, so step navigation is the required path and click-to-detail is optional enrichment.

## Goals / Non-Goals

**Goals:**

- One copy-safe template (`mermaidFlow`) that renders a full Mermaid flowchart once, highlights nodes by shell step index, opens modal detail on click/Enter, and restyles on theme refresh.
- Catalog + deck CDN wiring so `new slide --from mermaidFlow` adds Mermaid automatically.
- Generic Demo content only (no real brand names or distinctive brand colors).

**Non-Goals:**

- Shell or CLI API changes.
- Bundling Mermaid into `lib/hptx.js`.
- Zoom/pan, subgraph filters, live editing, or other Mermaid diagram types (sequence, state, etc.) in this change.
- Disabling mouse clicks when clicker mode is on (pointer users may still click; clicker-only presenters simply never click).

## Decisions

### 1. Single template, combined interactions

**Choice:** One `mermaidFlow.html` with step highlight + click/Enter detail.

**Why:** Matches the settled product shape and `cardGrid`'s dual input model; avoids catalog/docs duplication.

**Alternatives:** Two templates (`mermaidSteps` / `mermaidDetail`) — rejected after exploration; stepped-only — rejected because click-detail is useful in rehearsal and mouse-driven decks.

### 2. Highlight on a full diagram (not grow-the-graph)

**Choice:** Render the complete flowchart; `setStep(i)` highlights the i-th node (and optionally dims others / emphasizes the path into it via CSS classes on the SVG).

**Why:** Stable layout for export frames; simpler author data (one Mermaid source + a nodes array for titles/details); clicker can scrub without reflow.

**Alternatives:** Re-render a growing subgraph per step — more dramatic, worse for export consistency and harder to keep layout stable.

### 3. Mermaid via pinned CDN, render into a known element

**Choice:** Pin a current Mermaid UMD/IIFE build on jsDelivr in catalog + `templates/deck.json`. In `boot`, call Mermaid against a container element obtained with slide-scoped `getElementById` (never a bare `#id` string passed to Mermaid as a page query).

**Why:** Same dependency model as D3; respects slide scoping.

**Alternatives:** Vendor Mermaid into the repo — rejected (size, update burden, conflicts with CDN-only slide contract).

### 4. Theme mapping through Mermaid themeVariables

**Choice:** On boot and `D.onThemeRefresh`, set Mermaid `themeVariables` (and related init) from `D.cssVar('--bg')`, `--panel`, `--text-strong`, `--text-dim`, `--brand`, `--line`, etc., then re-render or re-init+render into the same container.

**Why:** Contract forbids hardcoded colors; appearance toggle must restyle like `d3Chart`.

**Alternatives:** Post-process SVG fills with CSS only — fragile across Mermaid versions; still need init for base colors.

### 5. Click wiring after render (not Mermaid `click` syntax as the primary path)

**Choice:** After SVG is in the DOM, attach click listeners to node groups (or use Mermaid's callback API if it stays reliable), mapping node id → step index → `D.setStep` + `D.openModal`. Implement `activateStep` like `cardGrid` for Enter.

**Why:** Keeps detail payloads in a JSON data block (copy-friendly) instead of encoding HTML into Mermaid source; clearer control under slide scoping and securityLevel.

**Alternatives:** Mermaid `click NodeId callback` with `securityLevel: 'loose'` — workable fallback if SVG structure makes post-binding hard; document the choice in the template header comment if used.

### 6. Author data shape

**Choice:** JSON data block with ordered `nodes` (`id`, `label`, `detail` title/body/icon) plus a Mermaid flowchart definition string (or adjacent script type) whose node ids match. `stepCount = nodes.length`.

**Why:** Decouples narrative/modal copy from diagram syntax; ordered list drives shell steps.

## Risks / Trade-offs

- **[Mermaid SVG structure / version drift]** → Pin an exact CDN version; keep highlight selectors resilient (class toggles on known node ids); verify in Playwright after theme toggle.
- **[CDN required at preview]** → Same as D3; offline preview without network fails to draw — acceptable for templates; document in the template header.
- **[securityLevel if using Mermaid click callbacks]** → Prefer post-render listeners; if callbacks are needed, initialize with the least privilege that still allows them and never eval author strings beyond Mermaid's API.
- **[Export is static]** → PNG/PDF capture the highlighted frame at the current step; click/modal do not appear in exports — same as `cardGrid`.
- **[Large diagrams]** → Keep the showcase graph small (≈4–6 nodes) so 1920×1080 type stays readable.

## Migration Plan

- Additive only: new template file + catalog/deck entries + README template table row.
- No migration for existing decks. Rollback = remove the template files and revert catalog/deck/spec list entries.

## Open Questions

- Exact Mermaid package version string at implement time (pin latest stable UMD on jsDelivr when applying).
