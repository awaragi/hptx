import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

let cached: string | undefined;

/**
 * Walk up from `startDir` until a directory contains `shell/template.html`.
 * Throws if none is found.
 */
export function findPlatformRoot(startDir: string): string {
  let dir = path.resolve(startDir);
  for (;;) {
    if (fs.existsSync(path.join(dir, 'shell', 'template.html'))) {
      return dir;
    }
    const parent = path.dirname(dir);
    if (parent === dir) {
      throw new Error(
        `Could not find hptx platform root (no shell/template.html above ${path.resolve(startDir)})`,
      );
    }
    dir = parent;
  }
}

/** Package / repo root that contains `shell/` and `templates/` (cached). */
export function platformRoot(): string {
  if (cached === undefined) {
    cached = findPlatformRoot(path.dirname(fileURLToPath(import.meta.url)));
  }
  return cached;
}

/** Clears the cached root (tests only). */
export function resetPlatformRootCacheForTests(): void {
  cached = undefined;
}
