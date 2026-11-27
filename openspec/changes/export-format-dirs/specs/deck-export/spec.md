# Spec Delta

## MODIFIED Requirements

### Requirement: pdf concatenates PNG frames
When `--format pdf`, export MUST write the same PNG set as `png`, then write a single PDF at `<dirname(output)>/<name>/pdf/<name>.pdf` whose pages are those PNGs in capture order (one page per PNG, 1920×1080). The PDF MUST NOT be written inside the `png/` directory.

#### Scenario: pdf writes PNGs and concat PDF
- **WHEN** export runs with `--format pdf` for presentation `about`
- **THEN** frames are under `<name>/png/` and the concatenated PDF is at `<name>/pdf/about.pdf`

### Requirement: pptx packs PNG frames into PowerPoint
When `--format pptx`, export MUST write the same PNG set as `png`, then write a single PowerPoint file at `<dirname(output)>/<name>/pptx/<name>.pptx` whose slides are those PNGs in capture order (one slide per PNG). Each slide MUST be Full HD 16:9 (**1920×1080** design size) with the PNG full-bleed (no letterboxing). The PPTX MUST NOT be written inside the `png/` directory.

#### Scenario: pptx writes PNGs and PowerPoint
- **WHEN** export runs with `--format pptx` for presentation `about`
- **THEN** frames are under `<name>/png/` and the PowerPoint file is at `<name>/pptx/about.pptx`

#### Scenario: pptx slide is full-bleed
- **WHEN** a PPTX slide is opened from an export run
- **THEN** the slide’s image fills the slide with no empty bars around the frame

### Requirement: print format uses print layout
When `--format print`, export MUST produce a print-mode PDF at `<dirname(output)>/<name>/print/<name>.pdf`, using the shell’s print layout (chrome hidden, slides as 1920×1080 frames), not the PNG-concat path. The print PDF MUST NOT be written as a sibling of the HTML `output` file.

#### Scenario: Print PDF path
- **WHEN** export runs with `--format print` and output `dist/about.html`
- **THEN** the command writes `dist/about/print/about.pdf` via print layout
