#!/usr/bin/env node
import { access } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const sourceEntry = path.join(root, 'src', 'cli', 'entry.ts');
const bundleEntry = path.join(root, 'lib', 'hptx.js');

let entry = bundleEntry;
try {
  await access(sourceEntry);
  entry = sourceEntry;
} catch {
  // Published packages omit src/; use the release bundle.
}

await import(pathToFileURL(entry).href);
