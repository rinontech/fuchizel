import adapter from '@sveltejs/adapter-static';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

export default defineConfig({
	// 見本のリンク先は存在しないので、リンクはたどらない
	plugins: [sveltekit({ adapter: adapter(), prerender: { crawl: false, entries: ['/'] } })]
});
