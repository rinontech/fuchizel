// 見本のページ（tests/samples）を、フレームワークごとに並べてビルドし、1つのサーバーで配る。
import { mkdirSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { preview } from 'vite';
import { sample_frameworks } from './frameworks.js';
import { all_or_exit, run_quietly } from './run.js';

const port = 4176;
const root = fileURLToPath(new URL('../', import.meta.url));
/** `/{フレームワーク}/`のように、下の階層に置く。 */
const output = join(root, 'node_modules/.vite/samples');

const commands: Record<(typeof sample_frameworks)[number], string[]> = {
	svelte: ['vite', 'build', '--config', 'tests/samples/svelte/vite.config.ts'],
	react: ['vite', 'build', '--config', 'tests/samples/react/vite.config.ts']
};

rmSync(output, { recursive: true, force: true });
mkdirSync(output, { recursive: true });
await all_or_exit(sample_frameworks.map((framework) => run_quietly(commands[framework])));
const links = sample_frameworks.flatMap((framework) => ['', 'edges.html'].map((page) => `<li><a href="/${framework}/${page}">/${framework}/${page}</a></li>`));
writeFileSync(join(output, 'index.html'), `<!doctype html>\n<html lang="ja"><meta charset="utf-8"><title>Fuchizel</title><ul>${links.join('')}</ul></html>\n`);
// ブラウザーが自動で取りに行く。ないと、検査で404の警告が出る
writeFileSync(join(output, 'favicon.ico'), '');

const server = await preview({ configFile: false, appType: 'mpa', root, build: { outDir: output }, preview: { port, strictPort: true } });
server.printUrls();
