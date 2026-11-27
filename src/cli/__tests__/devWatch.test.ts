import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { DEV_WATCH_DEBOUNCE_MS, watchDevSources, type DevWatcher } from '../devWatch.ts';

const watchers: DevWatcher[] = [];

afterEach(() => {
  while (watchers.length) watchers.pop()!.close();
});

function wait(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function expectReloads(
  countReloads: () => number,
  expected: number,
  timeoutMs = 2000,
): Promise<void> {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    if (countReloads() === expected) return;
    await wait(25);
  }
  expect(countReloads()).toBe(expected);
}

describe('watchDevSources', () => {
  it('reloads once for a write and once for a rename-over save; ignores unrelated files', async () => {
    const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'hptx-watch-'));
    const slide = path.join(dir, 'slide.html');
    const unrelated = path.join(dir, '..', `unrelated-${path.basename(dir)}.txt`);
    fs.writeFileSync(slide, '<html></html>');
    fs.writeFileSync(path.join(dir, 'shell-template.html'), 'tpl');
    fs.writeFileSync(path.join(dir, 'contract.css'), 'css');

    let reloads = 0;
    const watcher = watchDevSources(
      {
        deckRoot: dir,
        templatePath: path.join(dir, 'shell-template.html'),
        contractCssPath: path.join(dir, 'contract.css'),
      },
      () => {
        reloads += 1;
      },
      { debounceMs: DEV_WATCH_DEBOUNCE_MS },
    );
    watchers.push(watcher);

    // Give the watcher a moment to attach (esp. on slower CI).
    await wait(50);

    fs.writeFileSync(slide, '<html><!-- edited --></html>');
    await expectReloads(() => reloads, 1);

    const tmp = path.join(dir, 'slide.html.tmp');
    fs.writeFileSync(tmp, '<html><!-- renamed --></html>');
    fs.renameSync(tmp, slide);
    await expectReloads(() => reloads, 2);

    fs.writeFileSync(unrelated, 'nope');
    await wait(DEV_WATCH_DEBOUNCE_MS + 200);
    expect(reloads).toBe(2);

    fs.rmSync(dir, { recursive: true, force: true });
    fs.rmSync(unrelated, { force: true });
  });
});
