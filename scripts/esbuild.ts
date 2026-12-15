import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as esbuild from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'lib');
const outFile = path.join(outDir, 'hptx.js');
const metaFile = path.join(outDir, 'meta.json');

const pkg = JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')) as {
  version?: string;
};
const version = typeof pkg.version === 'string' ? pkg.version : '';
if (!version) throw new Error('package.json is missing a version field');

fs.mkdirSync(outDir, { recursive: true });

const result = await esbuild.build({
  entryPoints: [path.join(root, 'src', 'cli', 'entry.ts')],
  outfile: outFile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node24',
  sourcemap: true,
  metafile: true,
  external: ['playwright-core'],
  define: {
    __HPTX_VERSION__: JSON.stringify(version),
    __HPTX_RUN_MODE__: JSON.stringify('bundle'),
  },
  banner: {
    js: "import { createRequire as __hptxCreateRequire } from 'node:module';\nconst require = __hptxCreateRequire(import.meta.url);\n",
  },
  logLevel: 'info',
});

fs.writeFileSync(metaFile, JSON.stringify(result.metafile));
console.log(`Wrote ${path.relative(root, outFile)}`);
console.log(`Wrote ${path.relative(root, metaFile)}`);
