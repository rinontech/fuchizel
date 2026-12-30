import vue from '@vitejs/plugin-vue';
import { resolve } from 'node:path';
import { defineConfig, runnerImport } from 'vite';
import { vue_fs } from '../../../scripts/vue_fs.js';
import type { PageName } from '../samples.js';

const root = import.meta.dirname;
const modules = resolve(root, '../../../node_modules/.vite');
const vue_plugin = () => vue({ script: { fs: vue_fs } });

export default defineConfig({
	root,
	base: '/vue/',
	cacheDir: resolve(modules, 'samples_vue'),
	// サーバーとブラウザーの食い違いなどの警告は、開発用のVueでないと知らされない
	define: { 'process.env.NODE_ENV': '"development"' },
	plugins: [
		vue_plugin(),
		{
			name: 'server-render',
			async transformIndexHtml(html) {
				const { module } = await runnerImport<typeof import('./server.js')>(resolve(root, 'server.ts'), { plugins: [vue_plugin()] });
				const page = /data-page="(\w+)"/.exec(html)![1] as PageName;
				const body = await module.render(page);
				// 置き換え後の文字列の`$`が解釈されないように、関数で渡す
				return html.replace('<!--app-->', () => body);
			}
		}
	],
	build: {
		outDir: resolve(modules, 'samples/vue'),
		emptyOutDir: true,
		chunkSizeWarningLimit: Infinity,
		rolldownOptions: { input: ['index.html', 'edges.html'].map((name) => resolve(root, name)) }
	}
});
