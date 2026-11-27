import fs from 'node:fs';
import path from 'node:path';

export const DEV_WATCH_DEBOUNCE_MS = 100;

export interface DevWatchTargets {
  /** Deck working root — watched recursively. */
  deckRoot: string;
  /** Optional deck.json absolute path. */
  deckFile?: string;
  /** Local theme CSS absolute path. */
  themePath?: string;
  /** Shell template absolute path. */
  templatePath: string;
  /** Contract CSS absolute path. */
  contractCssPath: string;
  /** Absolute paths of baked local images (watch their parent dirs). */
  imagePaths?: string[];
}

export interface DevWatcher {
  close: () => void;
  /** Update the set of baked image paths (parents re-watched as needed). */
  setImagePaths: (paths: string[]) => void;
}

function isRelevant(abs: string, targets: DevWatchTargets, imagePaths: string[]): boolean {
  const root = targets.deckRoot.endsWith(path.sep)
    ? targets.deckRoot
    : targets.deckRoot + path.sep;
  if (abs === targets.deckRoot || abs.startsWith(root)) return true;
  if (targets.deckFile && abs === targets.deckFile) return true;
  if (targets.themePath && abs === targets.themePath) return true;
  if (abs === targets.templatePath) return true;
  if (abs === targets.contractCssPath) return true;
  if (imagePaths.includes(abs)) return true;
  return false;
}

function watchDir(
  dir: string,
  recursive: boolean,
  onEvent: (filename: string | null) => void,
): fs.FSWatcher | undefined {
  if (!fs.existsSync(dir)) return undefined;
  try {
    const watcher = fs.watch(dir, { recursive }, (event, filename) => {
      void event;
      onEvent(filename);
    });
    watcher.on('error', (err) => {
      // Ignore transient watcher errors (e.g. EMFILE / deleted dirs).
      void err;
    });
    return watcher;
  } catch (err) {
    if (recursive) {
      // Fall back to a non-recursive watch when recursive fails (e.g. EMFILE).
      return watchDir(dir, false, onEvent);
    }
    console.warn(
      `hptx dev: could not watch ${dir}: ${err instanceof Error ? err.message : String(err)}`,
    );
    return undefined;
  }
}

/**
 * Watch deck sources and call `onReload` once per debounced burst of relevant events.
 * `onReload` receives the absolute paths that triggered the burst (may be empty).
 */
export function watchDevSources(
  targets: DevWatchTargets,
  onReload: (changedPaths: string[]) => void,
  opts: { debounceMs?: number } = {},
): DevWatcher {
  const debounceMs = opts.debounceMs ?? DEV_WATCH_DEBOUNCE_MS;
  let imagePaths = [...(targets.imagePaths ?? [])].map((p) => path.resolve(p));
  let timer: NodeJS.Timeout | undefined;
  let pending = new Set<string>();
  const watchers = new Map<string, fs.FSWatcher>();

  const schedule = (abs: string) => {
    pending.add(abs);
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => {
      timer = undefined;
      const changed = [...pending];
      pending = new Set();
      onReload(changed);
    }, debounceMs);
  };

  const handle = (baseDir: string, filename: string | null) => {
    const abs = path.resolve(baseDir, filename ?? '');
    if (isRelevant(abs, targets, imagePaths)) schedule(abs);
  };

  const ensureWatch = (dir: string, recursive: boolean) => {
    const key = `${recursive ? 'R' : 'N'}:${dir}`;
    if (watchers.has(key)) return;
    const w = watchDir(dir, recursive, (filename) => handle(dir, filename));
    if (w) watchers.set(key, w);
  };

  const syncImageParentWatches = () => {
    for (const img of imagePaths) {
      ensureWatch(path.dirname(img), false);
    }
  };

  ensureWatch(targets.deckRoot, true);
  for (const file of [
    targets.deckFile,
    targets.themePath,
    targets.templatePath,
    targets.contractCssPath,
  ]) {
    if (file) ensureWatch(path.dirname(file), false);
  }
  syncImageParentWatches();

  return {
    setImagePaths(paths: string[]) {
      imagePaths = paths.map((p) => path.resolve(p));
      syncImageParentWatches();
    },
    close() {
      if (timer) clearTimeout(timer);
      for (const w of watchers.values()) w.close();
      watchers.clear();
    },
  };
}
