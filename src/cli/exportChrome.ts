import type { Browser } from 'playwright-core';

export const CHROME_MISSING_MESSAGE =
  'export requires Google Chrome installed (playwright-core channel "chrome"); this package does not download a browser.';

export const PLAYWRIGHT_MISSING_MESSAGE =
  'export requires the playwright-core package; install it with `npm i playwright-core`';

export type LaunchChrome = () => Promise<Browser>;

export type LoadPlaywright = () => Promise<typeof import('playwright-core')>;

const defaultLoadPlaywright: LoadPlaywright = () => import('playwright-core');

function isModuleNotFound(err: unknown): boolean {
  if (!err || typeof err !== 'object') return false;
  const code = (err as NodeJS.ErrnoException).code;
  return code === 'ERR_MODULE_NOT_FOUND' || code === 'MODULE_NOT_FOUND';
}

/** Launch system Google Chrome via playwright-core. No bundled Chromium. */
export async function launchSystemChrome(
  loadPlaywright: LoadPlaywright = defaultLoadPlaywright,
): Promise<Browser> {
  let playwright: typeof import('playwright-core');
  try {
    playwright = await loadPlaywright();
  } catch (err) {
    if (isModuleNotFound(err)) {
      throw new Error(PLAYWRIGHT_MISSING_MESSAGE);
    }
    throw err;
  }
  try {
    return await playwright.chromium.launch({ channel: 'chrome', headless: true });
  } catch (err) {
    const detail = err instanceof Error ? err.message : String(err);
    throw new Error(`${CHROME_MISSING_MESSAGE}\n${detail}`);
  }
}
