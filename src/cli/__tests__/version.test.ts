import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { cliPackageVersion, cliRunMode, cliVersionLine } from '../version.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const pkgVersion = (JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { version: string })
  .version;

describe('cli version (source mode)', () => {
  it('matches package.json and labels source', () => {
    expect(cliPackageVersion()).toBe(pkgVersion);
    expect(cliRunMode()).toBe('source');
    expect(cliVersionLine()).toBe(`${pkgVersion} (source)`);
  });
});
