import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { assembleDeck } from '../index.ts';
import { TEMPLATE, makeDeckDir } from './helpers.ts';

describe('assemble script syntax check', () => {
  it('reports file and line for a plain syntax error', async () => {
    const dir = makeDeckDir({
      'deck.json': JSON.stringify({ output: 'o.html', slides: ['chart.html'] }),
      'chart.html': `<!doctype html>
<html><head></head><body>
<script>
let b = ;
window.registerSlide({ boot() {} });
</script></body></html>`,
      'shell/tpl.html': TEMPLATE,
    });
    await expect(
      assembleDeck(dir, { templatePath: path.join(dir, 'shell', 'tpl.html') }),
    ).rejects.toThrow(/Slide chart\.html:4:/);
  });

  it('fails on duplicate let across two script blocks', async () => {
    const dir = makeDeckDir({
      'deck.json': JSON.stringify({ output: 'o.html', slides: ['dup.html'] }),
      'dup.html': `<!doctype html>
<html><head>
<script>let x = 1;</script>
</head><body>
<div>hi</div>
<script>let x = 2; window.registerSlide({ boot() {} });</script>
</body></html>`,
      'shell/tpl.html': TEMPLATE,
    });
    await expect(
      assembleDeck(dir, { templatePath: path.join(dir, 'shell', 'tpl.html') }),
    ).rejects.toThrow(/Slide dup\.html:\d+:/);
  });

  it('does not execute a runtime-throwing but valid script', async () => {
    const dir = makeDeckDir({
      'deck.json': JSON.stringify({ output: 'o.html', slides: ['throw.html'] }),
      'throw.html': `<!doctype html>
<html><head></head><body>
<script>
throw new Error('should not run during assemble');
window.registerSlide({ boot() {} });
</script></body></html>`,
      'shell/tpl.html': TEMPLATE,
    });
    const result = await assembleDeck(dir, { templatePath: path.join(dir, 'shell', 'tpl.html') });
    expect(result.html).toContain('should not run during assemble');
  });

  it('does not syntax-check JSON data blocks', async () => {
    const dir = makeDeckDir({
      'deck.json': JSON.stringify({ output: 'o.html', slides: ['data.html'] }),
      'data.html': `<!doctype html>
<html><head></head><body>
<script type="application/json">{ not valid js ;;; }</script>
<script>window.registerSlide({ boot() {} });</script>
</body></html>`,
      'shell/tpl.html': TEMPLATE,
    });
    const result = await assembleDeck(dir, { templatePath: path.join(dir, 'shell', 'tpl.html') });
    expect(result.html).toContain('{ not valid js ;;; }');
  });
});
