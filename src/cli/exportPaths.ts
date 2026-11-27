import path from 'node:path';

export interface ExportArtifactPaths {
  /** HTML output path (artifact parent directory source). */
  outputPath: string;
  /** Presentation name (title slug). */
  name: string;
  /** Directory for PNG frames: `<dir(output)>/<name>/png`. */
  pngDir: string;
  /** Raster concat PDF: `<dir(output)>/<name>/pdf/<name>.pdf`. */
  pngPdfPath: string;
  /** PNG-frame PowerPoint: `<dir(output)>/<name>/pptx/<name>.pptx`. */
  pptxPath: string;
  /** Print PDF: `<dir(output)>/<name>/print/<name>.pdf`. */
  printPdfPath: string;
}

export interface ExportArtifactPathsInput {
  /** HTML output path (artifact parent directory). */
  outputPath: string;
  /** Presentation slug from the resolved deck title. */
  name: string;
}

/** Resolve export artifact paths from the HTML output path and title slug. */
export function exportArtifactPaths(input: ExportArtifactPathsInput): ExportArtifactPaths {
  const name = input.name.trim();
  if (!name) throw new Error('Export presentation name (title slug) must be non-empty');
  const { outputPath } = input;
  const outDir = path.dirname(outputPath);
  const deckDir = path.join(outDir, name);
  return {
    outputPath,
    name,
    pngDir: path.join(deckDir, 'png'),
    pngPdfPath: path.join(deckDir, 'pdf', `${name}.pdf`),
    pptxPath: path.join(deckDir, 'pptx', `${name}.pptx`),
    printPdfPath: path.join(deckDir, 'print', `${name}.pdf`),
  };
}

/** Digit width so zero-based indices `0 .. count-1` sort lexicographically. */
export function indexPadWidth(count: number): number {
  if (count <= 1) return 1;
  return String(count - 1).length;
}

/** Zero-padded zero-based index for filename segments. */
export function formatPaddedIndex(index: number, count: number): string {
  return String(index).padStart(indexPadWidth(count), '0');
}

export interface FrameFileNameOpts {
  slideKey: string;
  stepId: number;
  withStepSuffix: boolean;
  /** Zero-based slide index in capture order (agenda is 0). */
  slideIndex: number;
  slideCount: number;
  /** Total steps on this slide; required when `withStepSuffix` is true. */
  stepCount?: number;
}

/**
 * Frame filename: `<paddedSlide>-<key>-<paddedStep>.png` when the slide has export steps;
 * `<paddedSlide>-<key>.png` when it has none.
 */
export function frameFileName(opts: FrameFileNameOpts): string {
  const prefix = formatPaddedIndex(opts.slideIndex, opts.slideCount);
  if (!opts.withStepSuffix) return `${prefix}-${opts.slideKey}.png`;
  const steps = opts.stepCount ?? 0;
  if (steps <= 0) {
    throw new Error('frameFileName: stepCount is required when withStepSuffix is true');
  }
  const step = formatPaddedIndex(opts.stepId, steps);
  return `${prefix}-${opts.slideKey}-${step}.png`;
}
