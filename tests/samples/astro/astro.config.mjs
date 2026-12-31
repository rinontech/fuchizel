// 見本のページ（Astro）。`bun run preview:samples`が、ここを`--root`にしてビルドする。
import { defineConfig } from 'astro/config';

export default defineConfig({
	srcDir: '.',
	base: '/astro/',
	outDir: '../../../node_modules/.vite/samples/astro',
	cacheDir: '../../../node_modules/.vite/samples_astro',
	build: { format: 'file' }
});
