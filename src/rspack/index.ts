import type { Compilation, Compiler } from '@rspack/core';
import fg from 'fast-glob';
import { resolve } from 'pathe';

import { compile, getOutputFileName, normalizeExcludePattern } from '../lib/compiler';
import type { CompilerOptions } from '../lib/types';

const PLUGIN_NAME = 'EjsRspackPlugin';

export interface EjsRspackPluginOptions extends Pick<
  CompilerOptions,
  'data' | 'exclude' | 'minify'
> {
  /** Directory of page templates. Its structure is kept in the output (files starting with `_` are skipped) */
  pages: string;
  /** Directory to watch for changes. Include the partials used by the pages */
  watch: string;
}

/** Compile EJS pages to HTML and add them to the Rspack output */
export class EjsRspackPlugin {
  readonly options: EjsRspackPluginOptions;

  constructor(options: EjsRspackPluginOptions) {
    this.options = options;
  }

  apply(compiler: Compiler): void {
    const { options } = this;

    compiler.hooks.thisCompilation.tap(PLUGIN_NAME, (compilation) => {
      const stage = compiler.rspack.Compilation.PROCESS_ASSETS_STAGE_ADDITIONAL;

      compilation.hooks.processAssets.tapPromise({ name: PLUGIN_NAME, stage }, () =>
        emitPages(compiler, compilation, options),
      );
    });
  }
}

async function emitPages(
  compiler: Compiler,
  compilation: Compilation,
  options: EjsRspackPluginOptions,
): Promise<void> {
  const { exclude = [] } = options;

  compilation.contextDependencies.add(resolve(compiler.context, options.watch));

  const pages = await fg('**/[!_]*.ejs', {
    cwd: resolve(compiler.context, options.pages),
    ignore: exclude.map(normalizeExcludePattern),
  });

  await Promise.all(pages.map((page) => emitPage(page, compiler, compilation, options)));
}

async function emitPage(
  page: string,
  compiler: Compiler,
  compilation: Compilation,
  options: EjsRspackPluginOptions,
): Promise<void> {
  const { data, minify } = options;
  const baseDir = resolve(compiler.context, options.pages);

  // Report errors per page so that one broken page does not drop the others
  try {
    const results = await compile(fg.escapePath(page), { baseDir, data, minify });
    for (const { content } of results) {
      compilation.emitAsset(
        getOutputFileName(page),
        new compiler.rspack.sources.RawSource(content),
      );
    }
  } catch (error) {
    compilation.errors.push(error instanceof Error ? error : new Error(String(error)));
  }
}
