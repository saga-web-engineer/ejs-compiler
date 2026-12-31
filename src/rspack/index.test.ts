import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';

import { rspack } from '@rspack/core';
import type { Compiler, Stats } from '@rspack/core';
import { dirname, join } from 'pathe';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { EjsRspackPlugin } from './index';
import type { EjsRspackPluginOptions } from './index';

const workspace = { dir: '' };

beforeEach(async function () {
  workspace.dir = await mkdtemp(join(tmpdir(), 'ejs-rspack-plugin-'));
  await write('src/index.js', '');
  await write('templates/_title.ejs', '<h1><%= title %></h1>');
  await write('templates/pages/index.ejs', "<%- include('../_title', { title: 'Home' }) %>");
  await write('templates/pages/work/work1.ejs', '<p>Work 1</p>');
});

afterEach(async function () {
  await rm(workspace.dir, { recursive: true });
});

describe('EjsRspackPlugin', function () {
  it('keeps the directory structure of the pages in the output', async function () {
    const stats = await build();

    expect(stats.hasErrors()).toBe(false);
    expect(await read('dist/index.html')).toBe('<h1>Home</h1>');
    expect(await read('dist/work/work1.html')).toBe('<p>Work 1</p>');
  });

  it('skips files starting with an underscore and excluded files', async function () {
    await write('templates/pages/_draft.ejs', 'draft');
    await write('templates/pages/work/secret.ejs', 'secret');

    const stats = await build({ exclude: ['secret.ejs'] });

    expect(htmlAssets(stats)).toEqual(['index.html', 'work/work1.html']);
  });

  it('passes data and minify to the compiler', async function () {
    await write('templates/pages/index.ejs', '  <p>\n\n  <%= name %></p>');

    await build({ data: { name: 'EJS' }, minify: true });

    expect(await read('dist/index.html')).toBe('<p>\nEJS</p>');
  });

  it('handles page names that contain glob characters', async function () {
    await write('templates/pages/[id].ejs', 'id');

    expect(htmlAssets(await build())).toContain('[id].html');
  });

  it('reports a broken page and still emits the others', async function () {
    await write('templates/pages/index.ejs', '<% missing() %>');

    const stats = await build();

    expect(stats.compilation.errors).toHaveLength(1);
    expect(stats.compilation.errors[0]?.message).toContain('missing is not defined');
    expect(htmlAssets(stats)).toEqual(['work/work1.html']);
  });

  it('rebuilds when a partial changes in watch mode', async function () {
    const compiler = createCompiler();
    compiler.watch({ aggregateTimeout: 20 }, vi.fn());

    try {
      await vi.waitFor(
        async () => expect(await read('dist/index.html')).toBe('<h1>Home</h1>'),
        5000,
      );
      // Leave time for the watcher to start before changing the file
      await new Promise((resolve) => setTimeout(resolve, 300));
      await write('templates/_title.ejs', '<h2><%= title %></h2>');
      await vi.waitFor(
        async () => expect(await read('dist/index.html')).toBe('<h2>Home</h2>'),
        5000,
      );
    } finally {
      await close(compiler);
    }
  }, 15000);
});

function createCompiler(options: Partial<EjsRspackPluginOptions> = {}): Compiler {
  return rspack({
    mode: 'development',
    context: workspace.dir,
    entry: './src/index.js',
    output: { path: join(workspace.dir, 'dist') },
    plugins: [new EjsRspackPlugin({ pages: 'templates/pages', watch: 'templates', ...options })],
  });
}

async function build(options?: Partial<EjsRspackPluginOptions>): Promise<Stats> {
  const compiler = createCompiler(options);
  const stats = await new Promise<Stats>((resolve, reject) => {
    compiler.run((error, result) => (result ? resolve(result) : reject(error)));
  });
  await close(compiler);

  return stats;
}

function close(compiler: Compiler): Promise<void> {
  return new Promise((resolve, reject) => {
    compiler.close((error) => (error ? reject(error) : resolve()));
  });
}

function htmlAssets(stats: Stats): string[] {
  return Object.keys(stats.compilation.assets)
    .filter((name) => name.endsWith('.html'))
    .sort();
}

function read(file: string): Promise<string> {
  return readFile(join(workspace.dir, file), 'utf-8');
}

async function write(file: string, content: string): Promise<void> {
  const path = join(workspace.dir, file);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, content);
}
