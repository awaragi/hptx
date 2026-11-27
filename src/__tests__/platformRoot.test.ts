import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it } from 'vitest';
import {
  findPlatformRoot,
  platformRoot,
  resetPlatformRootCacheForTests,
} from '../platformRoot.ts';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');

afterEach(() => {
  resetPlatformRootCacheForTests();
});

describe('findPlatformRoot', () => {
  it('finds the directory that contains shell/template.html', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hptx-root-'));
    try {
      fs.mkdirSync(path.join(dir, 'shell'));
      fs.writeFileSync(path.join(dir, 'shell', 'template.html'), '<html></html>');
      const nested = path.join(dir, 'a', 'b');
      fs.mkdirSync(nested, { recursive: true });
      expect(findPlatformRoot(nested)).toBe(dir);
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });

  it('throws a clear error when none is found', () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hptx-noroott-'));
    try {
      expect(() => findPlatformRoot(dir)).toThrow(
        /Could not find hptx platform root \(no shell\/template\.html above /,
      );
    } finally {
      fs.rmSync(dir, { recursive: true, force: true });
    }
  });
});

describe('platformRoot', () => {
  it('resolves to the repo root from source', () => {
    expect(platformRoot()).toBe(REPO);
    expect(fs.existsSync(path.join(platformRoot(), 'shell', 'template.html'))).toBe(true);
  });
});
