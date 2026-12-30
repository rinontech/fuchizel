import { svelte } from '@sveltejs/vite-plugin-svelte';
import { resolve } from 'node:path';
import { defineConfig } from 'vite';

const root = import.meta.dirname;
const modules = resolve(root, '../../../node_modules/.vite');

export default defineConfig({
	root,
	base: '/svelte/',
	cacheDir: resolve(modules, 'samples_svelte'),
	plugins: [svelte({ configFile: false })],
	build: {
		outDir: resolve(modules, 'samples/svelte'),
		emptyOutDir: true,
		chunkSizeWarningLimit: Infinity,
		rolldownOptions: { input: ['index.html', 'edges.html'].map((name) => resolve(root, name)) }
	}
});
