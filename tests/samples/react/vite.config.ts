import { resolve } from 'node:path';
import { defineConfig, runnerImport } from 'vite';
import type { PageName } from '../samples.js';

const root = import.meta.dirname;
const modules = resolve(root, '../../../node_modules/.vite');

export default defineConfig({
	root,
	base: '/react/',
	cacheDir: resolve(modules, 'samples_react'),
	// サーバーとブラウザーの食い違いは、開発用のReactでないと知らされない
	define: { 'process.env.NODE_ENV': '"development"' },
	plugins: [
		{
			name: 'server-render',
			async transformIndexHtml(html) {
				const { module } = await runnerImport<typeof import('./server.js')>(resolve(root, 'server.tsx'));
				const page = /data-page="(\w+)"/.exec(html)![1] as PageName;
				// 置き換え後の文字列の`$`が解釈されないように、関数で渡す
				return html.replace('<!--app-->', () => module.render(page));
			}
		}
	],
	build: {
		outDir: resolve(modules, 'samples/react'),
		emptyOutDir: true,
		chunkSizeWarningLimit: Infinity,
		rolldownOptions: { input: ['index.html', 'edges.html'].map((name) => resolve(root, name)) }
	}
});
