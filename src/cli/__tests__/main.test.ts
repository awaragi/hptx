import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { HelpDisplayedError } from '../args.ts';
import { parseRootArgs, rootHelpText, VersionDisplayedError } from '../main.ts';
import { cliVersionLine } from '../version.ts';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../..');
const pkgVersion = (JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as { version: string })
  .version;

describe('parseRootArgs', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('lists build, dev, new, and export in root help with version line', () => {
    const text = rootHelpText();
    expect(text).toMatch(new RegExp(`Version:\\s*${pkgVersion.replace(/\./g, '\\.')} \\(source\\)`));
    expect(text).toMatch(/build/);
    expect(text).toMatch(/dev/);
    expect(text).toMatch(/\bnew\b/);
    expect(text).toMatch(/export/);
  });

  it('throws HelpDisplayedError for --help and empty argv', () => {
    expect(() => parseRootArgs(['--help'])).toThrow(HelpDisplayedError);
    expect(() => parseRootArgs([])).toThrow(HelpDisplayedError);
  });

  it('prints a single version line for --version', () => {
    const write = vi.spyOn(process.stdout, 'write').mockImplementation(() => true);
    expect(() => parseRootArgs(['--version'])).toThrow(VersionDisplayedError);
    expect(write.mock.calls.map((c) => String(c[0])).join('')).toBe(`${cliVersionLine()}\n`);
  });

  it('does not treat -v or -V as version', () => {
    expect(() => parseRootArgs(['-v'])).toThrow(/Unknown command '-v'/);
    expect(() => parseRootArgs(['-V'])).toThrow(/Unknown command '-V'/);
  });

  it('routes build/dev/new/export and passes remaining argv', () => {
    expect(parseRootArgs(['build', '--cwd', 'templates'])).toEqual({
      command: 'build',
      args: ['--cwd', 'templates'],
    });
    expect(parseRootArgs(['dev', '--deck', 'd.json'])).toEqual({
      command: 'dev',
      args: ['--deck', 'd.json'],
    });
    expect(parseRootArgs(['new', '--list'])).toEqual({
      command: 'new',
      args: ['--list'],
    });
    expect(parseRootArgs(['export', '--cwd', 'templates', '--format', 'png'])).toEqual({
      command: 'export',
      args: ['--cwd', 'templates', '--format', 'png'],
    });
  });

  it('fails on unknown subcommands', () => {
    expect(() => parseRootArgs(['publish'])).toThrow(/Unknown command 'publish'/);
  });
});
