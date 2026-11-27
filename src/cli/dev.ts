import {
  assembleFromPlan,
  clearRemoteThemeCache,
  contractCssPath,
  defaultTemplatePath,
  planAssemble,
} from '../assemble/index.ts';
import type { AssembleDeckOptions, AssemblePlan } from '../assemble/index.ts';
import { DECK_USAGE, HelpDisplayedError, parseDeckArgs } from './args.ts';
import { startDevServer } from './devServer.ts';
import { watchDevSources, type DevWatcher } from './devWatch.ts';
import { printEffectiveConfig } from './printConfig.ts';

function assembleOptsFromArgs(args: ReturnType<typeof parseDeckArgs>): AssembleDeckOptions {
  return {
    ...(args.cwd !== undefined ? { cwd: args.cwd } : {}),
    ...(args.deck !== undefined ? { deck: args.deck } : {}),
    baseDir: '/',
    ...(args.slides ? { slides: args.slides } : {}),
    ...(args.theme ? { theme: args.theme } : {}),
    ...(args.cover ? { cover: args.cover } : {}),
    ...(args.title ? { title: args.title } : {}),
    ...(args.brand ? { brand: args.brand } : {}),
    ...(args.caption ? { caption: args.caption } : {}),
    ...(args.scripts ? { scripts: args.scripts } : {}),
    ...(args.styles ? { styles: args.styles } : {}),
    ...(args.settings ? { settings: args.settings } : {}),
  };
}

/** Start the live preview server; `argv` is flags after the `dev` subcommand. */
export async function runDev(argv: string[]): Promise<void> {
  let args;
  try {
    args = parseDeckArgs(argv);
  } catch (err) {
    if (err instanceof HelpDisplayedError) return;
    console.error((err as Error).message);
    console.error(DECK_USAGE);
    process.exitCode = 1;
    return;
  }

  const opts = assembleOptsFromArgs(args);
  let plan: AssemblePlan = planAssemble(opts);
  printEffectiveConfig(plan, { command: 'dev' });

  const first = await assembleFromPlan(plan);
  first.warnings.forEach((w) => console.warn(w));
  let bakedImagePaths = first.imagePaths;

  let watcher!: DevWatcher;
  const server = await startDevServer({
    assemble: async () => {
      plan = planAssemble(opts);
      const { html, warnings, imagePaths } = await assembleFromPlan(plan);
      warnings.forEach((w) => console.warn(w));
      bakedImagePaths = imagePaths;
      watcher.setImagePaths(imagePaths);
      return html;
    },
  });

  const theme = plan.deck.theme;
  const configPath = plan.deck.configPath;
  watcher = watchDevSources(
    {
      deckRoot: plan.deck.root,
      ...(configPath ? { deckFile: configPath } : {}),
      ...(theme?.kind === 'path' ? { themePath: theme.value } : {}),
      templatePath: defaultTemplatePath(),
      contractCssPath: contractCssPath(),
      imagePaths: bakedImagePaths,
    },
    (changed) => {
      if (configPath && changed.some((p) => p === configPath)) {
        clearRemoteThemeCache();
      }
      server.sendReload();
    },
  );

  console.log(`Local: ${server.url}`);
}
