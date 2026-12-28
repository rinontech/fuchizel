import { svelte } from '@sveltejs/vite-plugin-svelte';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = import.meta.dirname;

// Carbonの確認だけに使う。見本ページ（S01）と配布物からは参照しない
export default defineConfig({
	root,
	cacheDir: resolve(root, '../../node_modules/.vite/carbon'),
	plugins: [svelte({ configFile: false })],
	server: { fs: { allow: [resolve(root, '../..')] } },
	build: {
		outDir: resolve(root, '../../node_modules/.vite/carbon_build'),
		emptyOutDir: true,
		chunkSizeWarningLimit: Infinity,
		rolldownOptions: { input: ['index.html', 'web_components.html'].map((name) => resolve(root, name)) }
	}
});
