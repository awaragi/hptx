import fs from 'node:fs';
import path from 'node:path';
import { platformRoot } from '../platformRoot.ts';

/** Injected by `npm run bundle` (esbuild define). Absent in source runs. */
declare const __HPTX_VERSION__: string | undefined;
declare const __HPTX_RUN_MODE__: string | undefined;

export type CliRunMode = 'source' | 'bundle';

function bakedVersion(): string | undefined {
  return typeof __HPTX_VERSION__ !== 'undefined' ? __HPTX_VERSION__ : undefined;
}

function bakedMode(): CliRunMode | undefined {
  if (typeof __HPTX_RUN_MODE__ === 'undefined') return undefined;
  return __HPTX_RUN_MODE__ === 'bundle' ? 'bundle' : 'source';
}

function readPackageVersion(): string {
  const pkgPath = path.join(platformRoot(), 'package.json');
  const raw = fs.readFileSync(pkgPath, 'utf8');
  const pkg = JSON.parse(raw) as { version?: unknown };
  if (typeof pkg.version !== 'string' || !pkg.version.trim()) {
    throw new Error(`Missing version in ${pkgPath}`);
  }
  return pkg.version.trim();
}

/** SemVer for this CLI install (baked in the release bundle; otherwise package.json). */
export function cliPackageVersion(): string {
  return bakedVersion() ?? readPackageVersion();
}

/** `bundle` when running lib/hptx.js; `source` when running from src/. */
export function cliRunMode(): CliRunMode {
  return bakedMode() ?? 'source';
}

/** Single-line `--version` output, e.g. `1.0.0 (source)`. */
export function cliVersionLine(): string {
  return `${cliPackageVersion()} (${cliRunMode()})`;
}
